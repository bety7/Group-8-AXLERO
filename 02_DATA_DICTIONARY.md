# Data Dictionary

## Checkout event

The event generator creates checkout records with the following fields. The validation rules currently require the six fields listed below.

| Field | Expected meaning | Example | Validation in current code |
|---|---|---|---|
| `event_id` | Unique identifier for an emitted event | UUID string | Required field |
| `order_id` | Identifier of the checkout/order | `ORD-100123` | Required and must not be empty |
| `event_time` | Event creation time in UTC | ISO-8601 timestamp | Required field |
| `amount` | Checkout amount | `249.50` | Required; must not be null, numeric, or negative |
| `currency` | Currency code for the amount | `INR` | Required field |
| `customer_id` | Customer identifier | `CUST-4321` | Required field |

The generator can intentionally create three kinds of bad records: null amount, negative amount, and a missing `customer_id` accompanied by an unexpected field.

## Processing outcomes

| Destination / status | Meaning |
|---|---|
| `data/serving.jsonl` | Valid records accepted while the pipeline is not paused |
| `data/quarantine.jsonl` | Invalid records and otherwise-valid records withheld while the circuit breaker is paused |
| `data/dlq.jsonl` | Invalid records written to the dead-letter file by the current processing logic |
| `data/incidents.jsonl` | Recorded pipeline incidents |
| `data/snapshots/` | Point-in-time copies of the serving JSONL file and snapshot metadata |

## Validation error labels

- `SCHEMA_DRIFT`: one or more required keys are missing.
- `NULL_AMOUNT`: amount is null.
- `INVALID_AMOUNT`: amount is non-numeric or negative.
- `NULL_ORDER_ID`: order ID is empty or missing.
- `PIPELINE_PAUSED`: a record was withheld because the circuit breaker was open.

A record can have more than one validation error. These names describe the current Python rules; they are not a formal external schema contract.
