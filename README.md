# TaskFlow Cloud DevOps

TaskFlow is a small task management web application for the Cloud Computing semester project. Three modules provide project creation, task lifecycle management, and an overview dashboard. Task search and priority labels support day-to-day planning.

## Run and test

Requires Node.js 22 or newer. There are no third-party runtime dependencies.

```sh
npm ci
npm test
npm run build
npm start
```

Open http://localhost:3000. Data is stored in `data/store.json`. Set `PORT`, `DATA_FILE`, and `RELEASE_VERSION` through environment variables. The `/health` endpoint reports availability and release identity.

## Docker

```sh
docker build -t taskflow:local .
docker run -d --name taskflow -p 3000:3000 -v taskflow-data:/app/data taskflow:local
docker logs taskflow
docker stop taskflow
docker rm taskflow
```

The image runs as an unprivileged user. A named volume preserves data when the container is recreated. This educational single-instance application has no user authentication; use synthetic demonstration data only. JSON persistence is intended for one process, not multiple replicas.

## Submission status

Local application tests and syntax checks pass. External pipeline execution, registry publication, Azure deployment, collaboration evidence, and report screenshots must be verified before claiming completion. See project report for captured evidence and remaining requirements.
