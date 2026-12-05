const path = require('node:path');
const express = require('express');
const { TaskRepository } = require('./db');
const { Metrics } = require('./metrics');
const logger = require('./logger');

function createApp({ db = new TaskRepository(), metrics = new Metrics() } = {}) {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '10kb' }));

  app.use((req, res, next) => {
    const started = Date.now();
    res.on('finish', () => {
      const durationMs = Date.now() - started;
      metrics.record(req.method, res.statusCode, durationMs);
      logger.info('http_request', { method: req.method, path: req.path, status: res.statusCode, durationMs });
    });
    next();
  });

  app.get('/api/health', (_req, res) => {
    const database = db.ping();
    res.status(database ? 200 : 503).json({
      status: database ? 'ok' : 'degraded',
      service: 'taskflow',
      database: database ? 'ok' : 'error',
      timestamp: new Date().toISOString()
    });
  });

  app.get('/metrics', (_req, res) => {
    res.type('text/plain').send(metrics.toPrometheus());
  });

  app.get('/api/tasks', (req, res) => {
    const status = req.query.status === undefined ? 'all' : String(req.query.status);
    if (!['all', 'pending', 'completed'].includes(status)) {
      return res.status(400).json({ error: 'El parámetro status debe ser all, pending o completed.' });
    }
    return res.json({
      data: db.listByStatus(status),
      summary: db.summary()
    });
  });

  app.post('/api/tasks', (req, res) => {
    const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
    const description = typeof req.body?.description === 'string' ? req.body.description.trim() : '';
    if (!title || title.length > 120) return res.status(400).json({ error: 'El título es obligatorio y debe tener hasta 120 caracteres.' });
    return res.status(201).json({ data: db.create({ title, description }) });
  });

  app.patch('/api/tasks/:id', (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) return res.status(400).json({ error: 'Identificador inválido.' });
    const values = {};
    if (req.body?.title !== undefined) {
      if (typeof req.body.title !== 'string' || !req.body.title.trim() || req.body.title.trim().length > 120) {
        return res.status(400).json({ error: 'El título no es válido.' });
      }
      values.title = req.body.title.trim();
    }
    if (req.body?.description !== undefined) values.description = String(req.body.description).trim();
    if (req.body?.completed !== undefined) {
      if (typeof req.body.completed !== 'boolean') return res.status(400).json({ error: 'completed debe ser booleano.' });
      values.completed = req.body.completed;
    }
    const task = db.update(id, values);
    return task ? res.json({ data: task }) : res.status(404).json({ error: 'Tarea no encontrada.' });
  });

  app.delete('/api/tasks/:id', (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) return res.status(400).json({ error: 'Identificador inválido.' });
    return db.delete(id) ? res.status(204).send() : res.status(404).json({ error: 'Tarea no encontrada.' });
  });

  app.use(express.static(path.join(__dirname, '..', 'public')));
  app.use((_req, res) => res.status(404).json({ error: 'Recurso no encontrado.' }));
  app.use((error, _req, res, _next) => {
    logger.error('application_error', { message: error.message });
    res.status(500).json({ error: 'Error interno del servidor.' });
  });
  return app;
}

module.exports = { createApp };