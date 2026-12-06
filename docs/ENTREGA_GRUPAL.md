# Hoja de entrega grupal

## Proyecto

- Nombre: TaskFlow — Pipeline DevOps completo
- Repositorio: https://github.com/osenrey-code/taskflow-devops
- Rama final: `main`
- Integrantes: responsable principal del repositorio y Jayson John Bueno Vásquez (2022-1738)
- Modalidad: entrega grupal con participación documentada

## Participación de Jayson

Jayson realizó mejoras funcionales y pruebas en la rama local `feature/mejoras-y-pruebas`:

- Filtro de tareas por estado.
- Resumen/contador de tareas.
- Pruebas para filtro y resumen.
- Actualización del README.

La evidencia disponible muestra la rama, los commits, la ejecución de Docker y los contenedores saludables. El Pull Request hacia `main` debe completarse antes de la entrega final si se solicita evidencia remota del aporte.

## Requisitos cubiertos

| Requisito | Evidencia |
|---|---|
| Repositorio Git | GitHub con historial y README |
| Pipeline CI/CD | `.github/workflows/ci-cd.yml` |
| Contenedores Docker | `Dockerfile` y `docker-compose.yml` |
| Pruebas automatizadas | ESLint, pruebas unitarias y pruebas de integración |
| Base de datos | SQLite integrado en Node.js |
| Health check | `http://localhost:3000/api/health` |
| Métricas | `http://localhost:3000/metrics` |
| Monitoreo | Prometheus en `http://localhost:9090` |
| Logs | Colector central en `http://localhost:3100/logs` |
| Alertas | `TaskFlowDown` y `TaskFlowHighErrorRate` |
| Documentación | README, pipeline, operaciones y presentación |
| Presentación | `TaskFlow_DevOps_Presentacion_Grupal_Final.pptx` |

## Nota al profesor

La práctica comenzó con coordinación grupal. Jayson John Bueno Vásquez confirmó y evidenció su participación mediante mejoras funcionales, pruebas y documentación. Por ese motivo se actualiza la entrega para reconocer formalmente su aporte.
