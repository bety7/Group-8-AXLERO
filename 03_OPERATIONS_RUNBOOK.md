# Operations Runbook

This runbook describes how to operate the local Ice Stream demo. Run commands from the repository root.

## Start the services

```bash
docker compose up --build
```

Wait for the Redpanda, backend, and frontend containers to start. Then check:

- Dashboard: `http://localhost:5173`
- API health: `http://localhost:8000/health`
- API documentation: `http://localhost:8000/docs`

## Generate a low-error stream

In a second terminal, install the producer requirements if needed and run:

```bash
pip install -r producer/requirements.txt
python producer/generate_events.py --count 200 --bad-rate 0.01
```

Inspect `http://localhost:8000/api/status` and the serving output under `data/`.

## Demonstrate data-quality incidents

```bash
python producer/generate_events.py --count 300 --bad-rate 0.10
```

Inspect `/api/status`, `/api/incidents`, `data/quarantine.jsonl`, and `data/dlq.jsonl`. The circuit breaker uses the configured threshold and rolling window; the exact observed result depends on the generated sequence and current process state.

## Resume and snapshot

```bash
curl -X POST http://localhost:8000/api/pipeline/resume
curl -X POST http://localhost:8000/api/snapshots
curl http://localhost:8000/api/snapshots
```

Use the returned `snapshot_id` with `GET /api/time-travel/{snapshot_id}`.

## Stop services

```bash
docker compose down
```

To remove the Redpanda demo volume as well:

```bash
docker compose down -v
```

This removes broker-persisted demo data. Treat it as a destructive cleanup action.
