pipeline {
  agent any
  stages {
    stage('Instalar dependencias') { steps { sh 'npm ci' } }
    stage('Calidad y pruebas') { steps { sh 'npm run validate' } }
    stage('Construir imagen') { steps { sh 'docker build -t taskflow:${BUILD_NUMBER} .' } }
    stage('Desplegar demo') { when { branch 'main' } steps { sh 'TASKFLOW_IMAGE=taskflow:${BUILD_NUMBER} docker compose up -d' } }
  }
  post { always { echo 'Pipeline finalizado. Revisar el estado del despliegue.' } }
}
