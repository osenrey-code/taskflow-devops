class Metrics {
  constructor() {
    this.startedAt = Date.now();
    this.requests = 0;
    this.errors = 0;
    this.byMethod = new Map();
    this.byStatus = new Map();
    this.lastRequestAt = null;
  }

  record(method, status, durationMs) {
    this.requests += 1;
    if (status >= 500) this.errors += 1;
    this.byMethod.set(method, (this.byMethod.get(method) || 0) + 1);
    this.byStatus.set(status, (this.byStatus.get(status) || 0) + 1);
    this.lastRequestAt = new Date().toISOString();
    return durationMs;
  }

  toPrometheus() {
    const lines = [
      '# HELP taskflow_requests_total Total de solicitudes HTTP recibidas.',
      '# TYPE taskflow_requests_total counter',
      `taskflow_requests_total ${this.requests}`,
      '# HELP taskflow_errors_total Total de respuestas 5xx.',
      '# TYPE taskflow_errors_total counter',
      `taskflow_errors_total ${this.errors}`,
      '# HELP taskflow_uptime_seconds Tiempo de actividad del proceso.',
      '# TYPE taskflow_uptime_seconds gauge',
      `taskflow_uptime_seconds ${Math.floor((Date.now() - this.startedAt) / 1000)}`
    ];
    for (const [method, count] of this.byMethod) lines.push(`taskflow_requests_by_method_total{method="${method}"} ${count}`);
    for (const [status, count] of this.byStatus) lines.push(`taskflow_responses_by_status_total{status="${status}"} ${count}`);
    return `${lines.join('\n')}\n`;
  }
}

module.exports = { Metrics };
