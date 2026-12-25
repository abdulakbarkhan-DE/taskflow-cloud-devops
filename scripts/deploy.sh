#!/usr/bin/env bash
set -euo pipefail
image=${1:?Usage: deploy.sh dockerhub-user/taskflow:immutable-tag}
# Run on the isolated project VM with Docker installed.
# Serializes deployments from Jenkins and GitHub Actions to the same target.
exec 9>/opt/taskflow/deploy.lock
flock 9
docker pull "$image"
previous=$(docker inspect --format '{{.Config.Image}}' taskflow 2>/dev/null || true)
docker volume create taskflow-data >/dev/null
# Prepare the named volume for the image's unprivileged node user.
docker run --rm --user root -v taskflow-data:/data "$image" chown 1000:1000 /data
docker rm -f taskflow >/dev/null 2>&1 || true
docker run -d --name taskflow --restart unless-stopped -p 80:3000 -v taskflow-data:/app/data -e RELEASE_VERSION="${image##*:}" "$image"
for attempt in $(seq 1 30); do
 if docker exec taskflow node -e 'fetch("http://127.0.0.1:3000/health").then(async r=>{if(!r.ok)process.exit(1);console.log(await r.text())}).catch(()=>process.exit(1))'; then
   mkdir -p /opt/taskflow
   printf '%s\n' "$previous" > /opt/taskflow/previous-image
   printf '%s\n' "$image" > /opt/taskflow/current-image
   printf "Deployed %s\n" "$image"
   exit 0
 fi
 sleep 2
done
docker logs --tail 80 taskflow
docker rm -f taskflow
if [ -n "$previous" ]; then
 docker run -d --name taskflow --restart unless-stopped -p 80:3000 -v taskflow-data:/app/data "$previous"
fi
exit 1
