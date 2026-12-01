# Project Review Presentation Script

## 1. Introduction

"This project is an Ice Stream Lakehouse Observability prototype. It demonstrates how checkout events can be monitored while they move through a streaming data pipeline, so that invalid data can be identified and isolated before it reaches the serving output."

## 2. Problem statement

"In a data pipeline, missing fields, null values, invalid amounts, and schema changes can reduce trust in downstream analytics. The project demonstrates real-time validation, quarantine, incident tracking, and a circuit breaker that pauses serving when the configured bad-data rate is exceeded."

## 3. Architecture explanation

"A Python producer generates checkout events and publishes them to Redpanda. The Python backend consumes the events and applies validation rules. Accepted records are written to the serving output. Rejected records are written to quarantine and the dead-letter output. FastAPI exposes status and incident information to the React dashboard."

## 4. Demonstration

1. Start the application with `docker compose up --build`.
2. Open the dashboard at `http://localhost:5173`.
3. Generate mostly valid records using `python producer/generate_events.py --count 200 --bad-rate 0.01`.
4. Show the healthy pipeline and serving output.
5. Generate a higher error rate using `python producer/generate_events.py --count 300 --bad-rate 0.10`.
6. Show the quarantine/DLQ outputs and inspect the incident endpoint.
7. Resume the pipeline and create a snapshot.
8. Retrieve the snapshot using its returned ID.

## 5. Technology scope clarification

"The runnable prototype uses Redpanda, a Python consumer, FastAPI, React, and local JSONL snapshots. Apache Flink and Apache Iceberg are the target lakehouse technologies documented for future production integration; they are not represented as running components in this local MVP."

## 6. Conclusion

"The prototype demonstrates event ingestion, data-quality checks, quarantine, circuit-breaker behavior, operational visibility, and local snapshot retrieval. The next phase is to harden the system and implement the Flink and Iceberg target architecture."
