function emit(level, event, fields = {}) {
  const entry = {
    timestamp: new Date().toISOString(),
    level,
    event,
    ...fields
  };
  const serialized = JSON.stringify(entry);
  const output = level === 'error' ? console.error : console.log;
  output(serialized);

  const collectorUrl = process.env.LOG_COLLECTOR_URL;
  if (collectorUrl && typeof fetch === 'function') {
    void fetch(collectorUrl, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: serialized
    }).catch(() => undefined);
  }
}

function info(event, fields) {
  emit('info', event, fields);
}

function error(event, fields) {
  emit('error', event, fields);
}

module.exports = { info, error };
