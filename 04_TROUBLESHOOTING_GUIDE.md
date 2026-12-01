# Troubleshooting Guide

## Docker command is unavailable

Install and start Docker Desktop, then verify that the Docker engine is running:

```bash
docker --version
docker compose version
```

## Dashboard or API does not open

1. Check container status with `docker compose ps`.
2. Review service logs with `docker compose logs backend`, `docker compose logs frontend`, or `docker compose logs redpanda`.
3. Confirm that ports 5173 and 8000 are not already used by another application.
4. Retry after the backend and broker report that they are ready.

## Producer cannot connect to the broker

Start the stack first with `docker compose up --build`. When running the producer from the host machine, its default broker address is `localhost:9092`. Inside the Compose network, services use the broker hostname `redpanda:9092`.

## No events appear in the dashboard

1. Confirm that the producer completed and printed its sent-event count.
2. Confirm that the topic name matches `KAFKA_TOPIC` in the backend configuration (default: `checkout-events`).
3. Check backend logs for consumer or JSON decoding errors.
4. Check `/api/status` and `/api/events`.

## Pipeline is paused

A pause is expected when the observed bad-record rate exceeds `BAD_RATE_THRESHOLD`. Inspect `/api/incidents` and the quarantine output before resuming. Resume through the dashboard or:

```bash
curl -X POST http://localhost:8000/api/pipeline/resume
```

## Demo files appear missing

The local JSONL outputs are runtime data under `data/`. They are created as events are processed. The repository may initially contain only a `.gitkeep` file in that directory.
