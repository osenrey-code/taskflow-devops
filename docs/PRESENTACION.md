# Guion de presentación y demo

## Diapositiva 1 — Objetivo

Presentar TaskFlow y explicar que el objetivo es demostrar un ciclo DevOps completo para una aplicación web pequeña.

## Diapositiva 2 — Arquitectura

Mostrar navegador, Express, SQLite, Docker y Prometheus. Explicar que el health check y las métricas son parte del producto, no un proceso manual separado.

## Diapositiva 3 — Repositorio y calidad

Enseñar la estructura del repositorio, `package.json`, ESLint y las pruebas `node:test` + Supertest.

## Diapositiva 4 — Pipeline CI/CD

Abrir `.github/workflows/ci-cd.yml`: calidad en Pull Request; imagen Docker y publicación en GHCR cuando el cambio llega a `main`.

## Diapositiva 5 — Contenedores

Ejecutar `docker compose up -d`, enseñar `docker compose ps` y abrir la aplicación. Explicar volumen persistente, healthcheck y usuario no root.

## Diapositiva 6 — Monitoreo

Abrir `/api/health`, `/metrics` y Prometheus. Mostrar los contadores de solicitudes y errores.

## Diapositiva 7 — Demo funcional

1. Crear una tarea.
2. Marcarla como completada.
3. Recargar la página para demostrar persistencia SQLite.
4. Mostrar logs JSON.
5. Consultar métricas.

## Diapositiva 8 — Lecciones y desafíos

- Las pruebas aisladas evitan depender de servicios externos.
- Los contenedores hacen reproducible el entorno.
- El health check detecta fallas de aplicación y base de datos.
- El siguiente paso sería añadir autenticación, alertas gestionadas y un despliegue cloud.

## Presentación individual

La persona que presenta debe explicar el flujo completo: aplicación, pruebas, Docker, GitHub Actions, Prometheus y las decisiones tomadas. Si el profesor exige trabajo grupal, informar previamente que la entrega se completó individualmente por falta de coordinación.
