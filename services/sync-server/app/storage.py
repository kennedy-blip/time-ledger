"""SQLite storage for opaque sync envelopes.

Only opaque envelopes are stored — the relay never sees entry descriptions,
clients, rates or amounts. Deduplication is by operationId; cursors are
integer sequence numbers starting at 1 and increasing monotonically.
Parameterized SQL only.
"""

from __future__ import annotations

import json
import sqlite3
import threading

_SCHEMA = """
CREATE TABLE IF NOT EXISTS envelopes (
    sequence INTEGER PRIMARY KEY AUTOINCREMENT,
    workspace_id TEXT NOT NULL,
    operation_id TEXT NOT NULL,
    envelope_json TEXT NOT NULL,
    created_at_ms INTEGER NOT NULL DEFAULT 0
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_envelopes_op ON envelopes (operation_id);
CREATE INDEX IF NOT EXISTS idx_envelopes_ws_seq ON envelopes (workspace_id, sequence);
"""


class RelayStorage:
    def __init__(self, path: str = ":memory:"):
        self._lock = threading.Lock()
        self._conn = sqlite3.connect(path, check_same_thread=False)
        self._conn.executescript(_SCHEMA)
        self._conn.commit()

    def append(self, workspace_id: str, operations: list[dict]) -> list[dict]:
        """Insert envelopes; deduplicate by operationId. Returns statuses."""
        results = []
        with self._lock:
            for op in operations:
                operation_id = op["operationId"]
                row = self._conn.execute(
                    "SELECT sequence FROM envelopes WHERE operation_id = ?",
                    (operation_id,),
                ).fetchone()
                if row is not None:
                    results.append({"operationId": operation_id, "status": "duplicate", "sequence": row[0]})
                    continue
                cur = self._conn.execute(
                    "INSERT INTO envelopes (workspace_id, operation_id, envelope_json, created_at_ms) "
                    "VALUES (?, ?, ?, ?)",
                    (
                        workspace_id,
                        operation_id,
                        json.dumps(op, separators=(",", ":"), ensure_ascii=False),
                        int(op.get("createdAtMs", 0)),
                    ),
                )
                results.append({"operationId": operation_id, "status": "stored", "sequence": cur.lastrowid})
            self._conn.commit()
        return results

    def page(self, workspace_id: str, after: int, limit: int) -> dict:
        """Integer cursor pagination: records with sequence > after."""
        with self._lock:
            rows = self._conn.execute(
                "SELECT sequence, operation_id, envelope_json FROM envelopes "
                "WHERE workspace_id = ? AND sequence > ? ORDER BY sequence ASC LIMIT ?",
                (workspace_id, int(after), int(limit)),
            ).fetchall()
        operations = [
            {"sequence": r[0], "operationId": r[1], "envelope": json.loads(r[2])}
            for r in rows
        ]
        next_cursor = operations[-1]["sequence"] if operations else int(after)
        with self._lock:
            more = self._conn.execute(
                "SELECT COUNT(*) FROM envelopes WHERE workspace_id = ? AND sequence > ?",
                (workspace_id, next_cursor),
            ).fetchone()[0]
        return {"operations": operations, "nextCursor": next_cursor, "hasMore": more > 0}

    def close(self) -> None:
        with self._lock:
            self._conn.close()
