# Arnav's StudyTrack — End-to-End DevOps Mini Project

| Field   | Details         |
|---------|-----------------|
| Name    | Arnav           |
| Course  | MCA             |
| Roll No.| 2547115         |

## Objective

Build a small Node.js/Express study-task tracker and take it through a complete DevOps lifecycle: automated tests and CI/CD with GitHub Actions, containerisation with Docker, orchestration on Kubernetes (2 replicas + HPA), and monitoring with Prometheus and Grafana.

## Architecture

```mermaid
flowchart LR
  Dev[Developer: Arnav] --> GH[GitHub repo]
  GH --> GA[GitHub Actions: test / build / push / deploy]
  GA --> GHCR[(GHCR image)]
  GHCR --> K8s[Kubernetes ns: arnav-devops]
  K8s -->|/metrics| Prom[Prometheus] --> Graf[Grafana]
  User --> SVC[studytrack-svc] --> K8s
```

## Tech stack

Node.js 20, Express, prom-client, Docker (multi-stage, non-root), Kubernetes (Docker Desktop), GitHub Actions, Jenkins (alternative pipeline), Prometheus, Grafana.

## Folder structure

```
devops-mini-project/
├── src/            Express app (app.js, server.js)
├── public/         single-page UI
├── test/           node:test smoke test for /health
├── k8s/            namespace, configmap, deployment, service, hpa
├── monitoring/     Prometheus + Grafana manifests
├── Jenkinsfile     equivalent pipeline
└── Dockerfile      multi-stage, node:20-alpine, non-root
.github/workflows/studytrack-ci-cd.yml   (at the repository root, where GitHub reads workflows)
```

## Endpoints and metrics

`GET /`, `GET /api/tasks`, `POST /api/tasks`, `PATCH /api/tasks/:id`, `GET /health`, `GET /metrics`, `GET /api/info` (owner, roll no, version, pod hostname — shows load balancing across replicas).

Metrics: default prom-client metrics, `http_requests_total`, `http_request_duration_seconds`, `studytrack_tasks_created_total`, `studytrack_tasks_open`.

## Step-by-step: run and deploy

1. Run locally
   ```
   cd devops-mini-project
   npm install
   npm test
   npm start            # http://localhost:3000
   ```
2. Build the image: `docker build -t studytrack:1.1 .`
3. Deploy the app
   ```
   kubectl apply -f k8s/namespace.yaml
   kubectl apply -f k8s/
   kubectl -n arnav-devops rollout status deploy/studytrack
   ```
4. Deploy monitoring: `kubectl apply -f monitoring/`

## Access (port-forward)

On this Docker Desktop multi-node cluster NodePorts are not reachable from the host, so use port-forward:

```
kubectl -n arnav-devops port-forward svc/studytrack-svc 8080:3000     # http://localhost:8080
kubectl -n monitoring port-forward svc/prometheus-svc 9090:9090       # http://localhost:9090
kubectl -n monitoring port-forward svc/grafana-svc 3000:3000          # http://localhost:3000 (admin/admin)
```

## CI/CD stages

Workflow: `.github/workflows/studytrack-ci-cd.yml` (repo root). Runs on push/PR to `main`, `master`, `myrepo-main` when `devops-mini-project/**` changes, and manually via workflow_dispatch.

1. `test` — `npm ci`, `npm test`.
2. `build-push` (push events only) — buildx build, push to `ghcr.io/<owner>/studytrack` tagged with commit SHA and `latest` using `GITHUB_TOKEN`.
3. `deploy` — optional. Skipped unless the repository variable `DEPLOY_ENABLED=true` is set. To enable it, set repo variable `DEPLOY_ENABLED=true` and secret `KUBE_CONFIG` (base64-encoded kubeconfig of a cluster reachable from GitHub runners).

A `Jenkinsfile` with the same stages is included.

## Monitoring

- Prometheus scrapes the StudyTrack pods (via pod annotations on `/metrics`) and itself.
- Alert rules: `StudyTrackDown`, `HighErrorRate`, `HighLatency`.
- Grafana dashboard: "Arnav's StudyTrack - DevOps Dashboard" (request rate, p95 latency, error rate, tasks created/open, pods up, memory, CPU).

## Screenshots

![App](screenshots/app.png)
![Prometheus targets](screenshots/prometheus-targets.png)
![Grafana dashboard](screenshots/grafana-dashboard.png)
![GitHub Actions](screenshots/github-actions.png)

## Conclusion

The project shows a full pipeline from commit to running, monitored workload: tests gate every change, images are built and published automatically, Kubernetes runs replicated and autoscaled pods, and Prometheus/Grafana give visibility with alerting.

## Credits

Scaffolded from scratch by Arnav. Built with Express and prom-client.
