# Test Scenarios and Expected Observations

These scenarios are intended for manual demonstration and review. They complement the automated rule tests already present in `backend/tests/`.

| ID | Scenario | Input / action | Expected observation |
|---|---|---|---|
| TS-01 | Service health | Send `GET /health` | API returns an `ok` health response |
| TS-02 | Pipeline status | Send `GET /api/status` | Current status and counters are returned |
| TS-03 | Valid checkout | Publish an event with all required fields and a non-negative numeric amount | Event is eligible for serving while the pipeline is healthy |
| TS-04 | Null amount | Publish an event with `amount: null` | Validation reports `NULL_AMOUNT`; record is quarantined and written to DLQ |
| TS-05 | Negative amount | Publish an event with a negative amount | Validation reports `INVALID_AMOUNT`; record is quarantined and written to DLQ |
| TS-06 | Missing required field | Remove `customer_id` from an event | Validation reports `SCHEMA_DRIFT` |
| TS-07 | Circuit-breaker behavior | Publish enough invalid events to exceed the configured rolling threshold | Pipeline status becomes `PAUSED` and an incident is recorded |
| TS-08 | Manual resume | Send `POST /api/pipeline/resume` | Pipeline status returns to `HEALTHY` and a resume incident is recorded |
| TS-09 | Snapshot creation | Send `POST /api/snapshots` | API returns a snapshot ID and record count |
| TS-10 | Snapshot retrieval | Request `GET /api/time-travel/{snapshot_id}` | API returns the records captured in that snapshot |
| TS-11 | Dashboard connection | Open the frontend while backend is running | Dashboard displays pipeline information from the API/WebSocket |

## Evidence to capture for a project review

- Screenshot of the running dashboard in a healthy state.
- Screenshot of the dashboard after the pipeline pauses.
- API response from `/api/incidents` showing the circuit-breaker incident.
- A small, redacted sample of serving and quarantine output.
- API response showing snapshot creation and retrieval.

Do not include passwords, API keys, personal customer information, or private connection strings in screenshots or committed evidence.
