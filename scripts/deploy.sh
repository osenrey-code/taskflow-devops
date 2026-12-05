#!/usr/bin/env bash
set -euo pipefail
TAG="${1:-local}"
export TASKFLOW_IMAGE="taskflow:${TAG}"
docker compose build
docker compose up -d
echo "TaskFlow desplegado en http://localhost:3000"
echo "Métricas disponibles en http://localhost:3000/metrics"
echo "Prometheus disponible en http://localhost:9090"
