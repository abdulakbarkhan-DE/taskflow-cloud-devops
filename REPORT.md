# TaskFlow: Cloud Computing project implementation record

Status: both independent Azure deployment pipelines are verified. This repository record is supplemented by the technical report and captured execution evidence. The new feature release and real group participation remain pending approval and team input.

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

The hosting target is one isolated Ubuntu VM. Jenkins and GitHub Actions deploy the same application to this target. Jenkins is intended to remain private, accessed through an SSH tunnel. Public HTTP serves only the demonstration application. This is a teaching setup; a production environment should separate the Jenkins controller, build agents, and application, and use HTTPS and authenticated application access.

## Jenkins pipeline

```mermaid
flowchart LR
  A[Checkout] --> B[Install dependencies] --> C[Build]
  C --> D[Test] --> E[Docker build] --> F[Publish to Docker Hub]
  F --> G[Deploy on Azure VM] --> H[Verify public health and version]
```

The Jenkinsfile uses a declarative Pipeline, a timeout, and serialized builds. SCM polling is configured as an automated trigger. Required credentials are dockerhub-username, dockerhub-token, and taskflow-app-url. The intended Jenkins agent requires Node.js, Git, Docker, curl, and narrowly configured permission to invoke the deployment script. The installation and these stages were verified by successful Jenkins build #3.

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

Required GitHub configuration: a production environment; Docker Hub token secret; Docker Hub username, Azure subscription, tenant, client ID, resource group, VM name, and application URL variables. The Azure identity should be scoped to the dedicated project VM, with federation restricted to this repository's production environment. These settings are configured. The custom VM role contains only VM read and Run Command operations. The federated subject includes the immutable owner and repository IDs reported by the actual GitHub OIDC token.

## Containers and recovery

The Dockerfile uses a Node 22 Alpine base, an unprivileged node user, port 3000, and a health check. Containers share a host kernel and package application dependencies, while a VM has its own guest operating system above a hypervisor. The Docker client sends requests to the Docker daemon, which manages images, networks, volumes and containers.

The deployment script pulls an immutable image before replacing the running container. It takes a deployment lock, prepares persistent-volume ownership, starts the candidate, and polls health. If health does not succeed, it logs the failure and attempts to restart the prior image. This is a basic recovery mechanism with downtime, not a zero-downtime strategy. No schema migrations are implemented; rollback assumes persisted data remains compatible.

## Recorded demonstrations

Jenkins build #3 and GitHub Actions run 51811286567 deployed the same Azure VM. A deliberately failing assertion was observed on the demo branch, corrected, and followed by successful CI. The merge-conflict exercise contains both the original conflicting edits and an actual resolution commit. A known-good Jenkins image was redeployed, then the GitHub Actions image restored; the project and three tasks persisted. Five public health checks succeeded, and Azure Monitor returned CPU samples.

## Remaining group work

The completion-rate feature in pull request #5 awaits approval and merge before its Azure release demonstration. Actual collaborator identities, assignments, independent reviews and individual contribution evidence require the team’s participation. These activities must not be fabricated.

## Evidence and submission register

| Item | Verified status |
| --- | --- |
| GitHub URL | https://github.com/abdulakbarkhan-DE/taskflow-cloud-devops created; source and workflow files pushed |
| App source and API tests | Created locally; tests and syntax checks pass |
| Dockerfile | Created; built and executed in CI and on Azure |
| Jenkinsfile | Created; successful Jenkins build #3 verified |
| GitHub workflows | Created; CI and Azure deployment verified |
| Docker Hub image URL | https://hub.docker.com/r/abdulakbarkhande/taskflow |
| Azure public URL | http://20.163.241.221 |
| Required screenshots | Actual successful, failed, Docker Hub, Azure and monitoring screenshots captured in the submission report |
| Architecture and pipeline diagrams | Included above as editable Mermaid diagrams |
| Team contribution details | Team identities and actual participation pending |

Do not replace pending entries with success claims until supported by real execution evidence. Final screenshots must be captured from the actual Jenkins, GitHub Actions and Azure sessions and embedded in the final technical report.

