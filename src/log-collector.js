const fs = require('node:fs');
const path = require('node:path');
const express = require('express');

const port = Number(process.env.PORT || 3100);
const logDirectory = process.env.LOG_DIR || path.join(__dirname, '..', 'logs');
const logFile = path.join(logDirectory, 'taskflow.log');
fs.mkdirSync(logDirectory, { recursive: true });

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '32kb' }));

app.get('/health', (_req, res) => res.json({ status: 'ok', service: 'taskflow-log-collector' }));

app.post('/logs', (req, res) => {
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
    return res.status(400).json({ error: 'El evento debe ser un objeto JSON.' });
  }
  fs.appendFileSync(logFile, `${JSON.stringify(req.body)}\n`, 'utf8');
  return res.status(202).json({ accepted: true });
});

app.get('/logs', (req, res) => {
  const requestedLimit = Number(req.query.limit || 20);
  const limit = Number.isInteger(requestedLimit) ? Math.min(Math.max(requestedLimit, 1), 200) : 20;
  const lines = fs.existsSync(logFile)
    ? fs.readFileSync(logFile, 'utf8').trim().split('\n').filter(Boolean).slice(-limit)
    : [];
  return res.json({ data: lines.map((line) => JSON.parse(line)) });
});

app.listen(port, () => console.log(JSON.stringify({ event: 'log_collector_started', port, logFile })));
