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
```

Tecnologías: Node.js 22, Express, SQLite integrado en Node (`node:sqlite`), HTML/CSS/JavaScript, Docker Compose, GitHub Actions y Prometheus.

## 2. Ejecución local

Requisitos: Node.js 20+, npm y, para el despliegue completo, Docker Desktop.

```bash
npm install
npm run validate
npm start
```

Abrir <http://localhost:3000>. La base de datos se crea en `data/taskflow.db`.

## 3. Despliegue con Docker

En Windows PowerShell:

```powershell
.\scripts\deploy.ps1
```

En Linux/macOS:

```bash
chmod +x scripts/deploy.sh
./scripts/deploy.sh
```

Servicios disponibles:

- Aplicación: <http://localhost:3000>
- Health check: <http://localhost:3000/api/health>
- Métricas: <http://localhost:3000/metrics>
- Prometheus: <http://localhost:9090>

Para detenerlos: `docker compose down`. Los datos persisten en el volumen `taskflow-data`.

## 4. API

| Método | Ruta | Uso |
|---|---|---|
| GET | `/api/health` | Estado de aplicación y base de datos |
| GET | `/api/tasks` | Lista de tareas |
| POST | `/api/tasks` | Crea `{ "title": "...", "description": "..." }` |
| PATCH | `/api/tasks/:id` | Actualiza título, descripción o `completed` |
| DELETE | `/api/tasks/:id` | Elimina una tarea |
| GET | `/metrics` | Métricas en formato Prometheus |

## 5. Pipeline CI/CD

El workflow `.github/workflows/ci-cd.yml` se ejecuta en cada Pull Request y push a `main`:

1. Descarga el repositorio y configura Node.js 22.
2. Ejecuta `npm ci` para instalar dependencias reproducibles.
3. Ejecuta ESLint, pruebas unitarias y pruebas de integración con `npm run validate`.
4. Construye la imagen Docker.
5. En `main`, publica la imagen en GitHub Container Registry con tags por commit y `latest`.
6. Levanta un entorno Docker temporal, verifica los health checks de la aplicación, del colector de logs y de Prometheus, y lo destruye al terminar.

También se incluye un `Jenkinsfile` equivalente para una instalación Jenkins con Docker disponible.

## 6. Pruebas y calidad

```bash
npm run lint  # análisis estático
npm test      # pruebas unitarias e integración HTTP
npm run validate
```

Las pruebas cubren health check, CRUD, validación de entrada y exposición de métricas.

## 7. Monitoreo y operación

- Los logs se emiten como JSON a stdout y también se envían al colector central `taskflow-log-collector`.
- El colector conserva los eventos en el volumen `taskflow-logs` y permite consultarlos en `/logs`.
- `/api/health` permite configurar un monitor de disponibilidad.
- `/metrics` expone solicitudes, errores, uptime y respuestas por código HTTP.
- Prometheus hace scraping cada 15 segundos mediante `monitoring/prometheus.yml`.
- Prometheus carga alertas para caída del servicio y aumento de errores desde `monitoring/alerts.yml`.
- El contenedor tiene healthcheck y política `restart: unless-stopped`.

Consulta el runbook en [`docs/OPERACIONES.md`](docs/OPERACIONES.md) y la explicación del pipeline en [`docs/PIPELINE.md`](docs/PIPELINE.md).

## 8. Demo y evaluación

La guía de presentación está en [`docs/PRESENTACION.md`](docs/PRESENTACION.md). La demo recomendada dura 5–7 minutos: mostrar un cambio, ejecutar pruebas, levantar Compose, crear/completar una tarea, consultar health y métricas, y explicar el flujo CI/CD.

## 9. Participación del equipo

- Responsable principal del repositorio: desarrollo base, Docker, CI/CD, monitoreo y documentación.
- Jayson John Bueno Vásquez (2022-1738): mejoras funcionales y pruebas.
  - Filtro de tareas por estado.
  - Resumen/contador de tareas.
  - Pruebas para las nuevas funcionalidades.
  - Actualización del README.

Ambos integrantes deben poder explicar el flujo completo y revisar el código antes de entregar.

## 10. Modalidad de entrega

La entrega se presenta como trabajo con participación de dos integrantes. Se conserva la evidencia de la rama local `feature/mejoras-y-pruebas`, sus commits, las pruebas y la ejecución de Docker. El Pull Request debe quedar asociado al repositorio antes del cierre definitivo si el profesor requiere evidencia GitHub de cada aporte.
