const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');
const { TaskRepository } = require('../src/db');
const { Metrics } = require('../src/metrics');

test('TaskRepository performs isolated CRUD operations', () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'taskflow-unit-'));
  const repository = new TaskRepository(path.join(directory, 'unit.db'));

  const created = repository.create({ title: 'Prueba unitaria', description: 'Persistencia' });
  assert.equal(created.title, 'Prueba unitaria');
  assert.equal(created.completed, false);
  assert.equal(repository.list().length, 1);

  const updated = repository.update(created.id, { completed: true });
  assert.equal(updated.completed, true);
  assert.equal(repository.delete(created.id), true);
  assert.equal(repository.get(created.id), null);

  repository.close();
  fs.rmSync(directory, { recursive: true, force: true });
});

test('Metrics records requests, errors and Prometheus labels', () => {
  const metrics = new Metrics();
  metrics.record('GET', 200, 4);
  metrics.record('POST', 500, 12);

  const exposition = metrics.toPrometheus();
  assert.match(exposition, /taskflow_requests_total 2/);
  assert.match(exposition, /taskflow_errors_total 1/);
  assert.match(exposition, /taskflow_requests_by_method_total\{method="POST"\} 1/);
  assert.match(exposition, /taskflow_responses_by_status_total\{status="500"\} 1/);
});
