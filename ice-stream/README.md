# Ice Stream: Real-Time Lakehouse Observability

A self-healing data pipeline. Checkout events flow through Kafka and Flink into
Apache Iceberg tables on S3-compatible storage. A rule engine watches the stream,
and a circuit breaker quarantines bad data automatically, with no human needed.

![Dashboard](docs/images/dashboard-open.png)

## Architecture

```mermaid
flowchart LR
  P[Python producer] --> K1[(Kafka: checkout-events)]
  K1 --> F1[Flink SQL] --> R[(Iceberg: checkout_raw)]
  K1 --> G[Guard: rules + circuit breaker]
  G -->|valid, breaker CLOSED| K2[(Kafka: checkout-clean)]
  G -->|invalid or breaker OPEN| K3[(Kafka: checkout-dlq)]
  K2 --> F2[Flink SQL] --> E[(Iceberg: checkout_events)]
  K3 --> F2 --> D[(Iceberg: checkout_dlq)]
  G -->|state changes| K4[(Kafka: breaker-events)]
  K4 --> A[FastAPI WebSocket + incidents] --> UI[React Flow dashboard]
```

## Features
- Producer with configurable throughput, NULL injection and schema-drift injection
- Iceberg lakehouse on S3-compatible storage with a REST catalog, partitioned by date
- Rule engine (YAML thresholds) and a Great Expectations example
- Circuit breaker (CLOSED / OPEN / HALF_OPEN) that trips above a 2% error rate
- Dead Letter Queue Iceberg table with the reason for each rejected record
- Live lineage dashboard; the affected node turns red over WebSockets
- Incident log: why the pipeline paused and when it resumed
- Time travel, rollback and DLQ repair-and-replay with pyiceberg

## Run it
Needs Docker Desktop, Python 3.10+, Node 18+ and Git Bash.

```bash
bash demo.sh                      # containers, Flink jobs, guard, API
cd dashboard && npm install && npm run dev
cd producer && python main.py --eps 200 --null-rate 0.1   # trip the breaker
cd producer && python main.py --eps 200                   # let it recover
```

Create the `warehouse` bucket once at http://localhost:9001 (admin / password).
Add `127.0.0.1 minio` to your hosts file so the Python tools can reach storage.

## Tests
```bash
cd rules-engine && pytest         # unit tests
python e2e_test.py                # end-to-end (needs the stack and guard running)
```

## Project layout
| Folder | Purpose |
|--------|---------|
| producer/ | Mock event generator |
| flink-jobs/sql/ | Flink SQL jobs |
| rules-engine/ | Rules, breaker, guard, API, Iceberg tools |
| dashboard/ | React Flow dashboard |
| infra/ | Docker Compose, Flink image |
| docs/ | Diagrams, ACID audit, rollback demo, screenshots |

## Screenshots
![Recovered](docs/images/dashboard-healthy.png)
![Incident log](docs/images/incident-log.png)