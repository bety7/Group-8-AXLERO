import asyncio
import json
import threading
import time
import traceback
from collections import Counter
from contextlib import asynccontextmanager

from confluent_kafka import Consumer
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware

import incidents

clients: set = set()
current = {"state": "CLOSED", "error_rate": 0.0}
_cache = {"at": 0, "data": None}


async def broadcast(message: dict):
    dead = []
    for ws in list(clients):
        try:
            await ws.send_json(message)
        except Exception:
            dead.append(ws)
    for ws in dead:
        clients.discard(ws)


def handle_event(event: dict):
    if event.get("type") != "breaker":
        return
    current["state"] = event["to"]
    current["error_rate"] = event.get("error_rate", 0.0)
    if event["from"] == "CLOSED" and event["to"] == "OPEN":
        incidents.open_incident(event["at"], event.get("error_rate", 0.0), event.get("reason", ""))
    elif event["to"] == "CLOSED":
        incidents.close_incident(event["at"])


def kafka_loop(loop):
    consumer = Consumer({
        "bootstrap.servers": "localhost:9092",
        "group.id": "ice-api",
        "auto.offset.reset": "latest",
    })
    consumer.subscribe(["breaker-events"])
    while True:
        msg = consumer.poll(1.0)
        if msg is None or msg.error():
            continue
        try:
            event = json.loads(msg.value())
        except json.JSONDecodeError:
            continue
        handle_event(event)
        asyncio.run_coroutine_threadsafe(broadcast(event), loop)


@asynccontextmanager
async def lifespan(app: FastAPI):
    incidents.init()
    loop = asyncio.get_running_loop()
    threading.Thread(target=kafka_loop, args=(loop,), daemon=True).start()
    yield


app = FastAPI(title="Ice Stream API", lifespan=lifespan)
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])


@app.get("/health")
def health():
    return {"ok": True, "breaker": current}


@app.get("/incidents")
def get_incidents():
    return incidents.list_incidents()


def _read(name, column):
    """Returns (values, snapshot_count, error_text)."""
    try:
        from iceberg_tools.common import get_catalog
        t = get_catalog().load_table(name)
        values = t.scan(selected_fields=(column,)).to_arrow().column(column).to_pylist()
        return values, len(t.snapshots()), None
    except Exception as exc:
        traceback.print_exc()
        return None, None, f"{type(exc).__name__}: {str(exc)[:250]}"


@app.get("/stats")
def stats():
    if _cache["data"] and time.time() - _cache["at"] < 10:
        return _cache["data"]
    out = {"tables": {}, "dlq_reasons": [], "errors": {}}
    for key, name, col in [
        ("raw", "ecommerce.checkout_raw", "order_id"),
        ("clean", "ecommerce.checkout_events", "order_id"),
        ("dlq", "ecommerce.checkout_dlq", "error_reason"),
    ]:
        values, snaps, err = _read(name, col)
        out["tables"][key] = {"rows": None if values is None else len(values), "snapshots": snaps}
        if err:
            out["errors"][key] = err
        if key == "dlq" and values:
            counts = Counter(str(v or "unknown").split(",")[0] for v in values)
            out["dlq_reasons"] = [{"reason": r, "count": c} for r, c in counts.most_common(6)]
    _cache.update(at=time.time(), data=out)
    return out


@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    clients.add(websocket)
    await websocket.send_json({"type": "snapshot", **current})
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        clients.discard(websocket)