#!/usr/bin/env bash
set -euo pipefail
export DEBIAN_FRONTEND=noninteractive
apt-get update
apt-get install -y docker.io git curl
systemctl enable --now docker
mkdir -p /opt/taskflow
install -m 755 /tmp/taskflow-deploy.sh /opt/taskflow/deploy.sh
# Jenkins dashboard is bound only to the VM loopback interface.
docker build -t taskflow-jenkins:local /tmp/taskflow-jenkins
docker volume create taskflow-jenkins-home
docker run -d --name jenkins --restart unless-stopped \
 -p 127.0.0.1:8080:8080 \
 --group-add "$(stat -c '%g' /var/run/docker.sock)" \
 -v /var/run/docker.sock:/var/run/docker.sock \
 -v taskflow-jenkins-home:/var/jenkins_home \
 -v /opt/taskflow:/opt/taskflow \
 -v /opt/taskflow-secrets:/run/project-secrets:ro \
 -e JAVA_OPTS='-Djenkins.install.runSetupWizard=false -Xmx1024m' \
 taskflow-jenkins:local
