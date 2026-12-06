const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

class TaskRepository {
  constructor(filePath = path.join(process.env.DATA_DIR || path.join(__dirname, '..', 'data'), 'taskflow.db')) {
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    this.db = new DatabaseSync(filePath);
    this.db.exec('PRAGMA journal_mode = WAL');
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS tasks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        description TEXT NOT NULL DEFAULT '',
        completed INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      )
    `);
  }

  ping() {
    return this.db.prepare('SELECT 1 AS ok').get().ok === 1;
  }

  list() {
    return this.db.prepare('SELECT * FROM tasks ORDER BY completed ASC, id DESC').all().map(normalize);
  }

  listByStatus(status = 'all') {
    const allTasks = this.list();
    if (status === 'pending') return allTasks.filter((task) => !task.completed);
    if (status === 'completed') return allTasks.filter((task) => task.completed);
    return allTasks;
  }

  summary() {
    const allTasks = this.list();
    const completed = allTasks.filter((task) => task.completed).length;
    const total = allTasks.length;
    return {
      total,
      completed,
      pending: total - completed
    };
  }

  get(id) {
    const row = this.db.prepare('SELECT * FROM tasks WHERE id = ?').get(id);
    return row ? normalize(row) : null;
  }

  create({ title, description = '' }) {
    const now = new Date().toISOString();
    const result = this.db.prepare(
      'INSERT INTO tasks (title, description, created_at, updated_at) VALUES (?, ?, ?, ?)'
    ).run(title, description, now, now);
    return this.get(Number(result.lastInsertRowid));
  }

  update(id, values) {
    const current = this.get(id);
    if (!current) return null;
    const next = {
      title: values.title ?? current.title,
      description: values.description ?? current.description,
      completed: values.completed ?? current.completed
    };
    const now = new Date().toISOString();
    this.db.prepare(
      'UPDATE tasks SET title = ?, description = ?, completed = ?, updated_at = ? WHERE id = ?'
    ).run(next.title, next.description, next.completed ? 1 : 0, now, id);
    return this.get(id);
  }

  delete(id) {
    return Number(this.db.prepare('DELETE FROM tasks WHERE id = ?').run(id).changes) > 0;
  }

  close() {
    this.db.close();
  }
}

function normalize(row) {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    completed: Boolean(row.completed),
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

module.exports = { TaskRepository };