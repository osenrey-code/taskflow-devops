# TaskFlow — Proyecto DevOps completo

TaskFlow es una aplicación web sencilla para gestionar tareas. Su objetivo académico es demostrar un flujo DevOps completo y reproducible: repositorio Git, integración continua, pruebas, análisis estático, contenedores, despliegue y monitoreo.

## 1. Arquitectura

```text
Navegador ──HTTP──> Express + frontend estático ──> SQLite
                          │
                          ├── /api/health  (health check)
                          └── /metrics     (Prometheus)
                                      │
                              Prometheus en Docker
                              