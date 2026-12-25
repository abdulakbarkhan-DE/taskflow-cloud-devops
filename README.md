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

## Verified project results

- Jenkins build #3 successfully deployed and verified the Azure application.
- GitHub Actions deployment run [51811286567](https://github.com/abdulakbarkhan-DE/taskflow-cloud-devops/actions/runs/51811286567) succeeded after correcting the OIDC subject.
- Registry: https://hub.docker.com/r/abdulakbarkhande/taskflow
- Azure app: http://20.163.241.221 (start the project VM before a demonstration).
- A controlled failed test and its correction are recorded in pull request #4.
- Recovery through known-good image redeployment preserved the demo project and tasks.
- Azure Monitor CPU and public availability checks were demonstrated.
- [Project board](https://github.com/users/abdulakbarkhan-DE/projects/1) tracks repository issues.

The completion-rate feature is prepared in pull request #5 and awaits review approval. Actual team member identities, contributions and independent reviews must be supplied by the team. Do not claim those group activities are complete until the evidence exists.

The same Azure VM hosts both pipeline targets. It is stopped after demonstration evidence is captured to conserve resources. Jenkins is private and accessed through an SSH tunnel. Deployment credentials belong in GitHub encrypted secrets and Jenkins credentials, never in source files.
