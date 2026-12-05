# Documentación del pipeline

## Flujo

```text
Pull Request / push
        │
        ▼
Checkout + Node 22
        │
        ▼
npm ci ──> ESLint ──> pruebas HTTP
        │                  │
        └────── si pasa ───┘
                           ▼
                    docker build
                           │
                 push a GHCR solo en main
                           │
              deploy-smoke con Docker Compose
                           │
                  health checks y limpieza
```

## Decisiones técnicas

1. `npm ci` evita que el pipeline resuelva versiones distintas a las fijadas en `package-lock.json`.
2. Las pruebas unitarias usan SQLite temporal y las pruebas de integración ejercitan la API HTTP completa, así que no dependen de una base de datos externa.
3. La imagen usa una etapa de dependencias y ejecuta el proceso como usuario no root.
4. El despliegue local está automatizado con `scripts/deploy.ps1` o `scripts/deploy.sh`.
5. GitHub Actions ejecuta un despliegue temporal de validación con Docker Compose y verifica aplicación, logs y Prometheus.
6. La publicación en GHCR ocurre únicamente después de calidad y pruebas exitosas.

## Configuración de GitHub

1. Crear un repositorio y subir este directorio.
2. Conservar la acción `GITHUB_TOKEN` con permiso de escritura de paquetes, ya declarada en el workflow.
3. Crear una Pull Request para demostrar el job de calidad.
4. Hacer merge a `main` para demostrar la construcción y publicación de la imagen.

## Evidencias para la entrega

- Captura del workflow verde.
- Salida de `npm run validate`.
- Salida de `docker compose ps` mostrando aplicación y Prometheus.
- Salida de `docker compose ps` mostrando también el colector de logs.
- Consulta de `http://localhost:3100/logs` con eventos JSON centralizados.
- Pantalla de TaskFlow funcionando.
- Respuesta de `/api/health` y consulta de `/metrics`.
