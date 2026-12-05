const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');
const request = require('supertest');
const { createApp } = require('../src/app');
const { TaskRepository } = require('../src/db');
const { Metrics } = require('../src/metrics');

function testContext() {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'taskflow-'));
  const db = new TaskRepository(path.join(directory, 'test.db'));
  const metrics = new Metrics();
  return { app: createApp({ db, metrics }), db, directory };
}

test('health check reports the service and database as healthy', async () => {
  const context = testContext();
  const response = await request(context.app).get('/api/health');
  assert.equal(response.status, 200);
  assert.equal(response.body.status, 'ok');
  assert.equal(response.body.database, 'ok');
  context.db.close();
  fs.rmSync(context.directory, { recursive: true, force: true });
});

test('creates, lists, completes and deletes a task', async () => {
  const context = testContext();
  const created = await request(context.app).post('/api/tasks').send({ title: 'Preparar demo', description: 'Mostrar el pipeline' });
  assert.equal(created.status, 201);
  const id = created.body.data.id;
  assert.equal(created.body.data.completed, false);

  const completed = await request(context.app).patch(`/api/tasks/${id}`).send({ completed: true });
  assert.equal(completed.status, 200);
  assert.equal(completed.body.data.completed, true);

  const listed = await request(context.app).get('/api/tasks');
  assert.equal(listed.status, 200);
  assert.equal(listed.body.data.length, 1);

  const deleted = await request(context.app).delete(`/api/tasks/${id}`);
  assert.equal(deleted.status, 204);
  context.db.close();
  fs.rmSync(context.directory, { recursive: true, force: true });
});

test('rejects invalid task titles and exposes Prometheus metrics', async () => {
  const context = testContext();
  const invalid = await request(context.app).post('/api/tasks').send({ title: ' ' });
  assert.equal(invalid.status, 400);
  const metrics = await request(context.app).get('/metrics');
  assert.equal(metrics.status, 200);
  assert.match(metrics.text, /taskflow_requests_total/);
  context.db.close();
  fs.rmSync(context.directory, { recursive: true, force: true });
});

test('filters tasks by status and returns task summary counts', async () => {
  const context = testContext();
  const first = await request(context.app).post('/api/tasks').send({ title: 'Tarea pendiente' });
  const second = await request(context.app).post('/api/tasks').send({ title: 'Tarea completada' });

  await request(context.app).patch(`/api/tasks/${second.body.data.id}`).send({ completed: true });

  const pendingRes = await request(context.app).get('/api/tasks?status=pending');
  assert.equal(pendingRes.status, 200);
  assert.equal(pendingRes.body.data.length, 1);
  assert.equal(pendingRes.body.data[0].title, first.body.data.title);
  assert.deepEqual(pendingRes.body.summary, { total: 2, completed: 1, pending: 1 });

  const completedRes = await request(context.app).get('/api/tasks?status=completed');
  assert.equal(completedRes.status, 200);
  assert.equal(completedRes.body.data.length, 1);
  assert.equal(completedRes.body.data[0].title, second.body.data.title);

  const invalidStatus = await request(context.app).get('/api/tasks?status=unknown');
  assert.equal(invalidStatus.status, 400);

  context.db.close();
  fs.rmSync(context.directory, { recursive: true, force: true });
});