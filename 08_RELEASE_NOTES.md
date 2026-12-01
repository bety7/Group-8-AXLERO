# Release Notes

## Demo MVP — repository submission pack

### Included capabilities

- Synthetic e-commerce checkout event generation.
- Kafka-compatible ingestion using Redpanda.
- Python validation for required fields, null amounts, and invalid amounts.
- Quarantine and dead-letter output for rejected records.
- Configurable bad-record threshold and circuit-breaker pause behavior.
- FastAPI status, event, incident, resume, snapshot, and time-travel endpoints.
- React-based lineage and observability dashboard.
- Docker Compose setup for a local demonstration.

### Known scope boundaries

- The runnable backend uses a Python consumer; Apache Flink is a target integration.
- The local storage demonstration uses JSONL files; it is not an Apache Iceberg table implementation.
- The local demo does not provide production authentication or role-based access controls.
- Operational hardening, deployment automation, and production-scale testing remain future work.

### Suggested next release goals

1. Add integration tests covering broker-to-backend processing.
2. Add metrics export and alerting.
3. Add authenticated operator actions.
4. Implement and validate the Flink/Iceberg target architecture.
5. Add deployment and recovery documentation for a non-local environment.
