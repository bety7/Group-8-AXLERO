# Project Glossary

| Term | Meaning in this project |
|---|---|
| Event stream | A continuous sequence of checkout records published by the producer |
| Redpanda | Kafka API-compatible broker used by the local demo |
| Producer | Python script that creates and publishes sample checkout events |
| Consumer | Backend component that reads events from the broker |
| Data quality | Checks that determine whether an event has acceptable fields and values |
| Schema drift | A change or omission in the expected event structure |
| Quarantine | Storage area for records that should not enter the serving output |
| Dead-letter queue (DLQ) | Separate destination for rejected records that need inspection or replay handling |
| Circuit breaker | Control that pauses serving when the observed bad-data rate crosses a threshold |
| Observability | Visibility into pipeline status, metrics, events, and incidents |
| Data lineage | Representation of how data moves between pipeline stages |
| Snapshot | Point-in-time copy of the current serving output in the local demo |
| Time travel | Reading a previously created snapshot rather than only the latest serving output |
| Apache Flink | Target stream-processing technology identified in the project brief |
| Apache Iceberg | Target table format identified for the lakehouse architecture |
| JSONL | JSON Lines format, with one JSON object per line; used for local demo files |
