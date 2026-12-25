pipeline {
  agent any
  options { timestamps(); disableConcurrentBuilds(); timeout(time: 25, unit: 'MINUTES') }
  triggers { pollSCM('H/2 * * * *') }
  environment {
    DOCKERHUB_USERNAME = credentials('dockerhub-username')
    APP_URL = credentials('taskflow-app-url')
  }
  stages {
    stage('Source Code Checkout') { steps { checkout scm; script { env.IMAGE = "${env.DOCKERHUB_USERNAME}/taskflow:jenkins-${sh(script: 'git rev-parse HEAD', returnStdout:true).trim()}" } } }
    stage('Dependency Installation') { steps { sh 'npm ci' } }
    stage('Build') { steps { sh 'npm run build' } }
    stage('Testing') { steps { sh 'npm test' } }
    stage('Docker Build') { steps { sh 'docker build -t "$IMAGE" .' } }
    stage('Image Publishing') {
      steps {
        withCredentials([string(credentialsId:'dockerhub-token',variable:'REGISTRY_TOKEN')]) {
          sh '''
            set +x
            export DOCKER_CONFIG=$(mktemp -d)
            trap 'rm -rf "$DOCKER_CONFIG"' EXIT
            printf '%s' "$REGISTRY_TOKEN" | docker login --username "$DOCKERHUB_USERNAME" --password-stdin
            docker push "$IMAGE"
          '''
        }
      }
    }
    stage('Deployment') { steps { sh 'sudo /opt/taskflow/deploy.sh "$IMAGE"' } }
    stage('Verification') { steps { sh 'curl --fail --retry 8 --retry-delay 5 "$APP_URL/health" > health.json; grep -F "${IMAGE##*:}" health.json' } }
  }
  post { always { archiveArtifacts artifacts:'health.json', allowEmptyArchive:true } }
}
