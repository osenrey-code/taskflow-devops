param(
  [string]$Tag = "local"
)

$ErrorActionPreference = "Stop"
$env:TASKFLOW_IMAGE = "taskflow:$Tag"
docker compose build
docker compose up -d
Write-Host "TaskFlow desplegado en http://localhost:3000"
Write-Host "Métricas disponibles en http://localhost:3000/metrics"
Write-Host "Prometheus disponible en http://localhost:9090"
