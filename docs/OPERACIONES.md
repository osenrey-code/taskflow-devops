# Manual de operaciones

## Arranque y parada

```bash
docker compose up -d
docker compose ps
docker compose logs -f taskflow
docker compose down
```

## Diagnóstico rápido

1. Abrir `http://localhost:3000/api/health`.
2. Ejecutar `docker compose ps` y verificar que el estado sea healthy.
3. Revisar `docker compose logs --tail=100 taskflow`.
4. Consultar `http://localhost:3000/metrics`.
5. Revisar el objetivo `taskflow` en `http://localhost:9090/targets`.
6. Revisar las alertas cargadas en `http://localhost:9090/alerts`.

## Alertas simples sugeridas

El proyecto ya incluye reglas Prometheus en `monitoring/alerts.yml`:

- `TaskFlowDown`: el target `taskflow` permanece caído durante un minuto.
- `TaskFlowHighErrorRate`: los errores 5xx superan 0.05 por segundo durante dos minutos.

Prometheus muestra el estado en `http://localhost:9090/alerts`. Para enviar notificaciones por correo, Slack u otro canal habría que añadir Alertmanager.

## Backup y rollback

El volumen `taskflow-data` contiene SQLite. Para una demo, detener el servicio antes de copiarlo. En PowerShell puede utilizarse `docker run` con un volumen de destino; en Linux/macOS:

```bash
docker compose stop taskflow
docker run --rm -v taskflow-devops_taskflow-data:/from -v "$PWD":/to alpine tar czf /to/taskflow-data.tgz -C /from .
docker compose start taskflow
```

Para volver a una imagen anterior, establecer la etiqueta deseada:

```bash
TASKFLOW_IMAGE=ghcr.io/ORGANIZACION/REPOSITORIO:sha-XXXX docker compose up -d
```

## Logs

Cada solicitud genera un evento JSON con método, ruta, código HTTP y duración. Esto permite enviarlo sin cambios a Loki, ELK, CloudWatch o cualquier colector compatible con stdout.
