FROM docker:cli AS dockercli
FROM node:22-bookworm-slim AS nodejs
FROM jenkins/jenkins:lts-jdk21
USER root
COPY --from=dockercli /usr/local/bin/docker /usr/local/bin/docker
COPY --from=nodejs /usr/local/bin/node /usr/local/bin/node
COPY --from=nodejs /usr/local/lib/node_modules /usr/local/lib/node_modules
RUN ln -s /usr/local/lib/node_modules/npm/bin/npm-cli.js /usr/local/bin/npm && ln -s /usr/local/lib/node_modules/npm/bin/npx-cli.js /usr/local/bin/npx && apt-get update && apt-get install -y --no-install-recommends sudo curl util-linux && rm -rf /var/lib/apt/lists/* && echo 'jenkins ALL=(root) NOPASSWD: /opt/taskflow/deploy.sh *' > /etc/sudoers.d/taskflow && chmod 440 /etc/sudoers.d/taskflow
RUN jenkins-plugin-cli --plugins workflow-aggregator git credentials-binding pipeline-stage-view
COPY init.groovy /usr/share/jenkins/ref/init.groovy.d/taskflow.groovy
USER jenkins
