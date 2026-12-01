# Requirements Traceability Matrix

This document maps the goals described in the Ice Stream project repository to the current demo implementation.

| Requirement / goal | Evidence in the current repository | Verification approach | Current status |
|---|---|---|---|
| Generate checkout events | `producer/generate_events.py` | Run the producer and inspect broker activity | Implemented in the demo |
| Ingest events through a Kafka-compatible broker | Redpanda service in `docker-compose.yml`; Kafka consumer in `backend/app/main.py` | Start Compose stack and publish events | Implemented in the demo |
| Validate required event fields | `backend/app/rules.py` | Run `backend/tests/test_rules.py` | Implemented |
| Detect null and negative amounts | `validate_event()` in `backend/app/rules.py` | Submit events containing these values | Implemented |
| Quarantine invalid events | `process_event()` in `backend/app/main.py` | Inspect `data/quarantine.jsonl` | Implemented |
| Write rejected events to a dead-letter file | `process_event()` in `backend/app/main.py` | Inspect `data/dlq.jsonl` | Implemented |
| Pause serving when the rolling bad-data rate crosses its threshold | `process_event()` and `BAD_RATE_THRESHOLD` | Generate deliberately faulty events and inspect `/api/status` | Implemented in the demo; verify with a fresh run |
| Expose pipeline status and incidents | FastAPI routes in `backend/app/main.py` | Visit `/api/status` and `/api/incidents` | Implemented |
| Display pipeline lineage and status | React frontend in `frontend/src/` | Open the dashboard while the stack is running | Implemented in the demo |
| Provide point-in-time local snapshots | Snapshot routes in `backend/app/main.py` | Create a snapshot and query `/api/time-travel/{snapshot_id}` | Implemented using local JSONL files |
| Use Apache Flink for stream processing | Target architecture described in `README.md` and `lakehouse/README.md` | Requires a Flink deployment and job | Future production integration; not the current Python consumer |
| Use Apache Iceberg tables | Target architecture described in `README.md` and `lakehouse/README.md` | Requires a catalog, object storage, and Iceberg tables | Future production integration; local demo uses JSONL |

## Scope note

The current repository is an executable MVP. Redpanda is used as the Kafka-compatible broker, the stream consumer and rules engine are Python, and local JSONL files provide the demo storage and snapshots. Apache Flink and Apache Iceberg are target-stack directions, not capabilities to claim as already deployed by this MVP.
