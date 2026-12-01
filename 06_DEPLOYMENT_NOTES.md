# Deployment Notes

## Current deployment model

The repository currently targets a local Docker Compose demonstration with three services:

1. Redpanda as the Kafka-compatible message broker.
2. A Python backend that consumes checkout events, validates them, exposes FastAPI endpoints, and streams status over WebSockets.
3. A React frontend for the observability dashboard.

The backend writes demo outputs to a mounted local `data/` directory. The current implementation should be described as a prototype/MVP, not as a production-hardened lakehouse deployment.

## Production-readiness work still required

- Deploy Apache Flink jobs for durable, scalable stream processing.
- Configure Apache Iceberg tables, a catalog, and durable object storage.
- Define schema evolution and compatibility policies.
- Add authentication and authorization for operator endpoints.
- Restrict CORS to approved frontend origins.
- Add structured logging, metrics, alerting, and health/readiness probes.
- Define retention, backup, recovery, and replay procedures.
- Store credentials in a secret manager rather than source control.
- Add integration tests and load tests against the deployed broker and storage stack.
- Define CI checks and a controlled release process.

## Environment configuration

The backend currently reads these environment variables:

| Variable | Current default | Purpose |
|---|---|---|
| `KAFKA_BOOTSTRAP_SERVERS` | `redpanda:9092` in Compose; `localhost:9092` in app code | Broker address |
| `KAFKA_TOPIC` | `checkout-events` | Input topic |
| `BAD_RATE_THRESHOLD` | `0.02` | Bad-record rate threshold |
| `WINDOW_SIZE` | `100` | Intended rolling-window size; confirm state implementation before changing |
| `DATA_DIR` | `/app/data` in Compose | Local demo output directory |

Before deploying outside a local environment, review all defaults and network exposure.
