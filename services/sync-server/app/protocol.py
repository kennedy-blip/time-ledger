"""Sync relay protocol — envelope validation, deduplication, ordering and
cursor pagination for the optional self-host relay.

Mirrors src/lib/sync/relayProtocol.js. Both implementations must pass
tests/fixtures/parity/sync-golden-vectors.json exactly.
"""

from __future__ import annotations

import json
import re

MAX_OPERATION_BYTES = 256 * 1024
MAX_BATCH = 500
DEFAULT_LIMIT = 100
MAX_LIMIT = 500

_UUID_RE = re.compile(r"^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$")
_WORKSPACE_RE = re.compile(r"^[a-f0-9-]{36}$")


def is_valid_workspace_id(workspace_id) -> bool:
    return isinstance(workspace_id, str) and bool(_WORKSPACE_RE.match(workspace_id))


def is_valid_operation_id(operation_id) -> bool:
    return isinstance(operation_id, str) and bool(_UUID_RE.match(operation_id))


def validate_operation(op):
    """Returns (valid: bool, error: str | None)."""
    if not isinstance(op, dict):
        return False, "operation must be an object"
    if not is_valid_operation_id(op.get("operationId")):
        return False, "operationId must be a lowercase UUID"
    if not isinstance(op.get("payload"), str):
        return False, "payload must be a string"
    kv = op.get("kdfVersion")
    if not isinstance(kv, int) or isinstance(kv, bool) or kv < 1:
        return False, "kdfVersion must be an integer >= 1"
    cm = op.get("createdAtMs")
    if not isinstance(cm, int) or isinstance(cm, bool) or cm < 0:
        return False, "createdAtMs must be an integer >= 0"
    size = len(json.dumps(op, separators=(",", ":"), ensure_ascii=False).encode("utf-8"))
    if size > MAX_OPERATION_BYTES:
        return False, f"operation exceeds {MAX_OPERATION_BYTES} bytes"
    return True, None


def validate_batch(workspace_id, body):
    """Returns (valid, error, operations)."""
    if not is_valid_workspace_id(workspace_id):
        return False, "workspaceId must match ^[a-f0-9-]{36}$", []
    if not isinstance(body, dict) or not isinstance(body.get("operations"), list):
        return False, "body must contain an operations array", []
    operations = body["operations"]
    if len(operations) > MAX_BATCH:
        return False, f"batch exceeds {MAX_BATCH} operations", []
    for op in operations:
        ok, err = validate_operation(op)
        if not ok:
            return False, err, []
    return True, None, operations


def normalize_limit(raw) -> int:
    n = _to_integer(raw)
    if n is None or n < 1:
        return DEFAULT_LIMIT
    return min(n, MAX_LIMIT)


def normalize_cursor(raw) -> int:
    n = _to_integer(raw)
    if n is None or n < 0:
        return 0
    return n


def _to_integer(raw):
    if raw is None or raw == "" or isinstance(raw, bool):
        return None
    if isinstance(raw, float):
        return int(raw) if raw.is_integer() else None
    if isinstance(raw, int):
        return raw
    s = str(raw).strip()
    if not re.fullmatch(r"[+-]?\d+", s):
        return None
    return int(s)


class RelayStore:
    """SQLite-free in-memory mirror used by golden vectors; the HTTP server
    (storage.py) applies identical rules to sqlite3 rows."""

    def __init__(self):
        self._by_operation_id = {}
        self._ordered = []
        self._next_sequence = 1

    def append(self, operations):
        results = []
        for op in operations:
            oid = op["operationId"]
            if oid in self._by_operation_id:
                results.append({"operationId": oid, "status": "duplicate"})
                continue
            record = {"sequence": self._next_sequence, "operationId": oid, "envelope": op}
            self._next_sequence += 1
            self._by_operation_id[oid] = record
            self._ordered.append(record)
            results.append({"operationId": oid, "status": "stored"})
        return results

    def page(self, after, limit):
        cursor = normalize_cursor(after)
        lim = normalize_limit(limit)
        items = [
            {"sequence": r["sequence"], "operationId": r["operationId"], "envelope": r["envelope"]}
            for r in self._ordered
            if r["sequence"] > cursor
        ][:lim]
        next_cursor = items[-1]["sequence"] if items else cursor
        has_more = any(r["sequence"] > next_cursor for r in self._ordered)
        return {"operations": items, "nextCursor": next_cursor, "hasMore": has_more}
