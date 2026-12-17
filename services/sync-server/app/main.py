"""HTTP relay for TIME-LEDGER sync — Python 3.12 standard library only.

Endpoints:
    GET  /health
    POST /v1/workspaces/{workspaceId}/operations
    GET  /v1/workspaces/{workspaceId}/operations?after=<cursor>&limit=<n>

Requirements implemented here:
    - workspaceId ^[a-f0-9-]{36}$, operationId lowercase UUID, envelope shape,
      per-operation size <= 256 KiB, batch <= 500, limit default 100 max 500
      are validated BEFORE writing.
    - Only opaque envelopes are stored. Dedup by operationId; each envelope
      returns "stored" or "duplicate".
    - Cursors are integer sequence numbers starting at 1, monotonic.
    - Bearer tokens are compared with hmac.compare_digest.
    - Parameterized SQL only (see storage.py).
    - CORS is restricted to explicitly configured origins.

Public deployment REQUIRES a reverse proxy with TLS termination. See README.
"""

from __future__ import annotations

import argparse
import hmac
import json
import os
import re
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

from .protocol import (
    DEFAULT_LIMIT,
    MAX_BATCH,
    MAX_LIMIT,
    MAX_OPERATION_BYTES,
    is_valid_workspace_id,
    normalize_cursor,
    normalize_limit,
    validate_batch,
)
from .storage import RelayStorage

WORKSPACE_PATH = re.compile(r"^/v1/workspaces/([a-f0-9-]{36})/operations$")


class RelayHandler(BaseHTTPRequestHandler):
    server_version = "TimeLedgerRelay/1.0"
    storage: RelayStorage = None  # set by make_server
    auth_token: str = ""
    allowed_origins: list[str] = []

    def _cors(self) -> str | None:
        origin = self.headers.get("Origin")
        if origin and origin in self.allowed_origins:
            return origin
        return None

    def _send_json(self, status: int, body: dict, extra_headers: dict | None = None) -> None:
        payload = json.dumps(body, separators=(",", ":")).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(payload)))
        self.send_header("X-Content-Type-Options", "nosniff")
        cors_origin = self._cors()
        if cors_origin:
            self.send_header("Access-Control-Allow-Origin", cors_origin)
            self.send_header("Vary", "Origin")
        for key, value in (extra_headers or {}).items():
            self.send_header(key, value)
        self.end_headers()
        self.wfile.write(payload)

    def _auth_ok(self) -> bool:
        if not self.auth_token:
            return True  # auth disabled only when no token is configured
        header = self.headers.get("Authorization", "")
        if not header.startswith("Bearer "):
            return False
        presented = header[len("Bearer "):]
        return hmac.compare_digest(presented, self.auth_token)

    def do_OPTIONS(self) -> None:  # noqa: N802
        cors_origin = self._cors()
        self.send_response(204)
        if cors_origin:
            self.send_header("Access-Control-Allow-Origin", cors_origin)
            self.send_header("Vary", "Origin")
            self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
            self.send_header("Access-Control-Allow-Headers", "Authorization, Content-Type")
        self.send_header("Content-Length", "0")
        self.end_headers()

    def do_GET(self) -> None:  # noqa: N802
        if self.path == "/health":
            self._send_json(200, {"ok": True, "service": "time-ledger-relay", "version": 1})
            return
        if self.path.startswith("/v1/workspaces/"):
            self._handle_get_operations()
            return
        self._send_json(404, {"error": "not found"})

    def do_POST(self) -> None:  # noqa: N802
        if self.path.startswith("/v1/workspaces/"):
            self._handle_post_operations()
            return
        self._send_json(404, {"error": "not found"})

    def _handle_post_operations(self) -> None:
        match = WORKSPACE_PATH.match(self.path)
        if not match:
            self._send_json(404, {"error": "not found"})
            return
        workspace_id = match.group(1)
        if not self._auth_ok():
            self._send_json(401, {"error": "unauthorized"})
            return
        length = int(self.headers.get("Content-Length", "0") or 0)
        # Batch of 500 ops at 256 KiB each is the absolute cap.
        if length > MAX_OPERATION_BYTES * MAX_BATCH:
            self._send_json(413, {"error": "request too large"})
            return
        raw = self.rfile.read(length) if length else b""
        try:
            body = json.loads(raw.decode("utf-8") or "{}")
        except (UnicodeDecodeError, json.JSONDecodeError):
            self._send_json(400, {"error": "invalid JSON body"})
            return
        ok, error, operations = validate_batch(workspace_id, body)
        if not ok:
            self._send_json(400, {"error": error})
            return
        results = self.storage.append(workspace_id, operations)
        self._send_json(200, {"results": results})

    def _handle_get_operations(self) -> None:
        path_only = self.path.split("?", 1)[0]
        match = WORKSPACE_PATH.match(path_only)
        if not match:
            self._send_json(404, {"error": "not found"})
            return
        workspace_id = match.group(1)
        if not is_valid_workspace_id(workspace_id):
            self._send_json(400, {"error": "workspaceId must match ^[a-f0-9-]{36}$"})
            return
        if not self._auth_ok():
            self._send_json(401, {"error": "unauthorized"})
            return
        query = {}
        if "?" in self.path:
            for part in self.path.split("?", 1)[1].split("&"):
                if "=" in part:
                    k, v = part.split("=", 1)
                    query[k] = v
        after = normalize_cursor(query.get("after"))
        limit = normalize_limit(query.get("limit"))
        page = self.storage.page(workspace_id, after, limit)
        self._send_json(200, page)

    def log_message(self, fmt: str, *args) -> None:  # quiet by default
        if os.environ.get("RELAY_VERBOSE"):
            super().log_message(fmt, *args)


def make_server(host: str, port: int, token: str = "", origins: list[str] | None = None) -> ThreadingHTTPServer:
    storage = RelayStorage(os.environ.get("RELAY_DB", ":memory:"))
    handler = type("BoundRelayHandler", (RelayHandler,), {
        "storage": storage,
        "auth_token": token,
        "allowed_origins": origins or [],
    })
    return ThreadingHTTPServer((host, port), handler)


def main() -> None:
    parser = argparse.ArgumentParser(description="TIME-LEDGER sync relay")
    parser.add_argument("--host", default="127.0.0.1")
    parser.add_argument("--port", type=int, default=8787)
    parser.add_argument("--token", default=os.environ.get("RELAY_TOKEN", ""))
    parser.add_argument("--origins", default=os.environ.get("RELAY_ORIGINS", ""),
                        help="comma-separated allowed CORS origins (empty disables CORS)")
    args = parser.parse_args()
    origins = [o.strip() for o in args.origins.split(",") if o.strip()]
    server = make_server(args.host, args.port, args.token, origins)
    print(f"time-ledger relay listening on {args.host}:{args.port} (CORS origins: {origins or 'none'})")
    if not args.token:
        print("WARNING: no bearer token configured — do NOT expose this relay publicly without one")
    print("NOTE: public deployment requires a reverse proxy with TLS termination")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        server.shutdown()


if __name__ == "__main__":
    main()
