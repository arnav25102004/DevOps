# Monitoring stack (Prometheus + Grafana)

Plain-YAML manifests, namespace `monitoring`. No Helm.

- Prometheus (v2.53.0): discovers pods annotated `prometheus.io/scrape: "true"` (StudyTrack, port 3000, `/metrics`). Alert rules: StudyTrackDown, HighErrorRate, HighLatency.
- Grafana (11.1.0): Prometheus datasource and the dashboard "Arnav's StudyTrack - DevOps Dashboard" are provisioned from ConfigMaps.

| Service | URL |
|---|---|
| Prometheus | http://localhost:30090 (targets: /targets, alerts: /alerts) |
| Grafana | http://localhost:30030 (admin / admin, anonymous viewer enabled) |

Deploy:

    kubectl apply -f monitoring/namespace.yaml
    kubectl apply -f monitoring/
