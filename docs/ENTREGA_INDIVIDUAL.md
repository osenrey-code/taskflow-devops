# Hoja de entrega — versión anterior

> Este archivo corresponde a la versión individual inicial. Para entregar después de incorporar a Jayson, utiliza `docs/ENTREGA_GRUPAL.md`.

## Proyecto

- Nombre: TaskFlow — Pipeline DevOps completo
- Repositorio: https://github.com/osenrey-code/taskflow-devops
- Rama final: `main`
- Commit final de implementación: `565a155`
- Modalidad: entrega individual por falta de coordinación del equipo

## Requisitos cubiertos

| Requisito | Evidencia |
|---|---|
| Repositorio Git | GitHub con historial y README |
| Pipeline CI/CD | `.github/workflows/ci-cd.yml` |
| Contenedores Docker | `Dockerfile` y `docker-compose.yml` |
| Pruebas automatizadas | ESLint + 3 pruebas HTTP exitosas |
| Base de datos | SQLite integrado en Node.js |
| Health check | `http://localhost:3000/api/health` |
| Métricas | `http://localhost:3000/metrics` |
| Monitoreo | Prometheus en `http://localhost:9090` |
| Alertas | `TaskFlowDown` y `TaskFlowHighErrorRate` |
| Documentación | README, pipeline, operaciones y presentación |
| Presentación | `TaskFlow_DevOps_Presentacion_Individual.pptx` |

## Verificaciones realizadas

- `npm run validate`: correcto.
- `docker compose config`: correcto.
- `docker compose up -d`: correcto.
- `taskflow-app`: `healthy`.
- Health de aplicación: `ok`.
- Target Prometheus: `up`.
- Reglas Prometheus cargadas: 2.
- GitHub Actions: ejecución final exitosa en el commit `565a155`.

## Guion corto para la demo

1. Mostrar el repositorio y el workflow verde en GitHub Actions.
2. Ejecutar `npm run validate`.
3. Mostrar `docker compose ps`.
4. Abrir `http://localhost:3000` y crear una tarea.
5. Consultar health, métricas y Prometheus.
6. Abrir `/alerts` en Prometheus para demostrar las reglas.

## Nota académica

Informar al profesor que la práctica se completó individualmente porque los otros integrantes no respondieron a los mensajes de coordinación. Conservar capturas de esa coordinación si la institución solicita justificar el cambio de modalidad.
