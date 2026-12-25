# TaskFlow: Cloud Computing project implementation record

Status: implementation in progress. This document records verified work and planned infrastructure. It is not yet a completed deployment report.

## Application and verified local behavior

TaskFlow provides three functional modules: projects, tasks, and an overview dashboard. Users create a project, add tasks with priorities, move tasks between To do, In progress and Done, search task titles, and delete tasks. The dashboard counts projects, open tasks, and completed tasks.

Node.js 22 serves the interface and a JSON API without third-party runtime dependencies. Project and task records persist to a JSON file, written through a temporary file and atomic rename. A Docker volume is intended to preserve this file across container replacement. The design supports one process and synthetic teaching data. Authentication, multi-user authorization, concurrent writers, and high availability are outside this implementation's scope.

The local automated integration test passed. It exercises health, empty project validation, project creation, rejection of tasks without a project, task creation, rejection of invalid status changes, successful status updates, persistence to disk, deletion, unknown-path rejection, and response security headers. Server and browser JavaScript syntax checks also passed. A restricted-environment socket error was resolved by running the same integration test with permission to bind a local test server; it is not an intentional application failure demonstration.

## Intended system architecture

```mermaid
flowchart LR
  Developer --> GitHub[GitHub repository]
  GitHub --> Jenkins[Jenkins on Azure VM]
  GitHub --> Actions[GitHub Actions runner]
  Jenkins --> Hub[Docker Hub immutable images]
  Actions --> Hub
  Actions --> OIDC[Azure OIDC authentication]
  OIDC --> RunCommand[VM Run Command]
  RunCommand --> Deploy[Serialized deployment script]
  Jenkins --> Deploy
  Hub --> Deploy
  Deploy --> App[TaskFlow container on same VM]
  App --> Volume[Persistent Docker volume]
  User[Browser] --> App
```

The intended hosting target is one isolated Ubuntu VM. Jenkins and GitHub Actions deploy the same application to this target. Jenkins is intended to remain private, accessed through an SSH tunnel. Public HTTP serves only the demonstration application. This is a teaching setup; a production environment should separate the Jenkins controller, build agents, and application, and use HTTPS and authenticated application access.

## Jenkins pipeline

```mermaid
flowchart LR
  A[Checkout] --> B[Install dependencies] --> C[Build]
  C --> D[Test] --> E[Docker build] --> F[Publish to Docker Hub]
  F --> G[Deploy on Azure VM] --> H[Verify public health and version]
```

The Jenkinsfile uses a declarative Pipeline, timestamps, a timeout, and serialized builds. SCM polling is configured as an automated trigger. Required credentials are dockerhub-username, dockerhub-token, and taskflow-app-url. The intended Jenkins agent requires Node.js, Git, Docker, curl, and narrowly configured permission to invoke the deployment script. These requirements have not yet been provisioned or tested on Jenkins.

A Jenkins controller schedules jobs and holds configuration; agents execute build work. A Pipeline stores stages as version-controlled code, whereas a Freestyle project primarily stores job configuration in Jenkins. The demonstration should show the actual stage view and logs once execution is configured.

## GitHub Actions pipeline

```mermaid
flowchart LR
  A[Push or pull request] --> B[Install, build and test]
  B --> C[Build container and smoke-test]
  C --> D[Successful main push]
  D --> E[Retest exact commit]
  E --> F[Build and publish immutable image]
  F --> G[Azure login with OIDC]
  G --> H[Run deployment on same VM]
  H --> I[Verify public health and release]
```

The CI workflow validates pushes and pull requests. The deployment workflow follows successful main-branch push CI, or an explicit manual run. It checks out the tested commit, repeats validation, publishes a commit-tagged Docker image, authenticates through Azure OIDC, invokes the VM deployment script, and verifies the public release identity. Pull requests do not publish or deploy. The production environment and deployment concurrency group serialize Actions deployments; the VM lock serializes deployments across both CI systems.

Required GitHub configuration: a production environment; Docker Hub token secret; Docker Hub username, Azure subscription, tenant, client ID, resource group, VM name, and application URL variables. The Azure identity should be scoped to the dedicated project VM, with federation restricted to this repository's production environment. These credentials and role assignments are pending approval and provisioning.

## Containers and recovery

The Dockerfile uses a Node 22 Alpine base, an unprivileged node user, port 3000, and a health check. Containers share a host kernel and package application dependencies, while a VM has its own guest operating system above a hypervisor. The Docker client sends requests to the Docker daemon, which manages images, networks, volumes and containers.

The deployment script pulls an immutable image before replacing the running container. It takes a deployment lock, prepares persistent-volume ownership, starts the candidate, and polls health. If health does not succeed, it logs the failure and attempts to restart the prior image. This is a basic recovery mechanism with downtime, not a zero-downtime strategy. No schema migrations are implemented; rollback assumes persisted data remains compatible.

## Demonstrations still to execute

1. A successful Jenkins build and Azure deployment, with stage-view and public-application screenshots.
2. A successful GitHub Actions build and deployment to the same target, with execution screenshots.
3. A deliberately failing test on a demonstration branch, failed pipeline logs, and a fix followed by a successful run.
4. A new feature delivered through a pull request and verified on Azure.
5. Redeployment of a known-good immutable image, followed by public availability verification.
6. Container logs, deployment logs, Azure Monitor inspection, and a repeatable basic availability check.
7. Git clone, fetch, pull, branching, switching, and a simulated merge conflict with recorded resolution.
8. GitHub Issues and Project tracking, actual team assignments, independent review, and meaningful teammate contributions.

## Evidence and submission register

| Item | Verified status |
| --- | --- |
| GitHub URL | https://github.com/abdulakbarkhan-DE/taskflow-cloud-devops created; source push pending CLI authorization |
| App source and API tests | Created locally; tests and syntax checks pass |
| Dockerfile | Created; container build and execution pending Docker environment |
| Jenkinsfile | Created; Jenkins installation and execution pending |
| GitHub workflows | Created; remote execution pending |
| Docker Hub image URL | Not yet available; account and publication pending |
| Azure public URL | Not yet available; VM provisioning pending |
| Required screenshots | Not yet captured; must show actual executions |
| Architecture and pipeline diagrams | Included above as editable Mermaid diagrams |
| Team contribution details | Team identities and actual participation pending |

Do not replace pending entries with success claims until supported by real execution evidence. Final screenshots must be captured from the actual Jenkins, GitHub Actions and Azure sessions and embedded in the final technical report.

