"""Sync relay tests — envelope validation, deduplication, ordering, cursor
pagination, auth and CORS. These must agree with the JavaScript mirror via
tests/fixtures/parity/sync-golden-vectors.json."""

from __future__ import annotations

import json
import os
import sys
import unittest
import urllib.request
import urllib.error

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))

from app import protocol  # noqa: E402
from app.main import make_server  # noqa: E402
from app.storage import RelayStorage  # noqa: E402

WS = "0f1e2d3c-4b5a-6978-8796-a5b4c3d2e1f0"
OP1 = "0a1b2c3d-4e5f-6071-8293-a4b5c6d7e8f9"
OP2 = "1a1b2c3d-4e5f-6071-8293-a4b5c6d7e8f9"


def op(op_id, payload="opaque"):
    return {"operationId": op_id, "payload": payload, "kdfVersion": 1, "createdAtMs": 1}


class ProtocolTests(unittest.TestCase):
    def test_workspace_id(self):
        self.assertTrue(protocol.is_valid_workspace_id(WS))
        self.assertFalse(protocol.is_valid_workspace_id("NOT-A-UUID"))
        self.assertFalse(protocol.is_valid_workspace_id(WS.upper()))

    def test_operation_id_lowercase_uuid(self):
        self.assertTrue(protocol.is_valid_operation_id(OP1))
        self.assertFalse(protocol.is_valid_operation_id(OP1.upper()))

    def test_batch_limits(self):
        ok, err, _ = protocol.validate_batch(WS, {"operations": [op(OP1) for _ in range(501)]})
        self.assertFalse(ok)
        self.assertIn("500", err)

    def test_oversize_operation(self):
        big = op(OP1, payload="A" * (256 * 1024))
        ok, err, _ = protocol.validate_batch(WS, {"operations": [big]})
        self.assertFalse(ok)
        self.assertIn("262144", err)

    def test_limit_normalization(self):
        self.assertEqual(protocol.normalize_limit(None), 100)
        self.assertEqual(protocol.normalize_limit(600), 500)
        self.assertEqual(protocol.normalize_limit("42"), 42)
        self.assertEqual(protocol.normalize_limit(3.5), 100)

    def test_cursor_normalization(self):
        self.assertEqual(protocol.normalize_cursor(None), 0)
        self.assertEqual(protocol.normalize_cursor("7"), 7)
        self.assertEqual(protocol.normalize_cursor(-5), 0)
        self.assertEqual(protocol.normalize_cursor("abc"), 0)


class StorageTests(unittest.TestCase):
    def test_dedup_and_ordering(self):
        store = RelayStorage()
        r = store.append(WS, [op(OP1), op(OP2), op(OP1)])
        self.assertEqual([x["status"] for x in r], ["stored", "stored", "duplicate"])
        page = store.page(WS, 0, 100)
        self.assertEqual([o["sequence"] for o in page["operations"]], [1, 2])
        self.assertFalse(page["hasMore"])

    def test_cursor_pagination(self):
        store = RelayStorage()
        store.append(WS, [op(OP1), op(OP2), op("2a1b2c3d-4e5f-6071-8293-a4b5c6d7e8f9")])
        p1 = store.page(WS, 0, 2)
        self.assertEqual([o["sequence"] for o in p1["operations"]], [1, 2])
        self.assertEqual(p1["nextCursor"], 2)
        self.assertTrue(p1["hasMore"])
        p2 = store.page(WS, 2, 2)
        self.assertEqual([o["sequence"] for o in p2["operations"]], [3])
        self.assertFalse(p2["hasMore"])

    def test_sequence_starts_at_one(self):
        store = RelayStorage()
        store.append(WS, [op(OP1)])
        page = store.page(WS, 0, 10)
        self.assertEqual(page["operations"][0]["sequence"], 1)


class HttpTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.server = make_server("127.0.0.1", 0, token="secret", origins=["https://app.example"])
        cls.port = cls.server.server_address[1]
        import threading

        cls.thread = threading.Thread(target=cls.server.serve_forever, daemon=True)
        cls.thread.start()
        cls.base = f"http://127.0.0.1:{cls.port}"

    @classmethod
    def tearDownClass(cls):
        cls.server.shutdown()

    def _req(self, method, path, body=None, token="secret", headers=None):
        data = json.dumps(body).encode() if body is not None else None
        req = urllib.request.Request(self.base + path, data=data, method=method)
        req.add_header("Authorization", f"Bearer {token}")
        for k, v in (headers or {}).items():
            req.add_header(k, v)
        try:
            with urllib.request.urlopen(req) as resp:
                return resp.status, json.loads(resp.read().decode())
        except urllib.error.HTTPError as e:
            return e.code, json.loads(e.read().decode() or "{}")

    def test_health(self):
        status, body = self._req("GET", "/health")
        self.assertEqual(status, 200)
        self.assertTrue(body["ok"])

    def test_post_and_get_roundtrip(self):
        status, body = self._req("POST", f"/v1/workspaces/{WS}/operations", {"operations": [op(OP1)]})
        self.assertEqual(status, 200)
        self.assertEqual(body["results"][0]["status"], "stored")
        status, body = self._req("GET", f"/v1/workspaces/{WS}/operations?after=0&limit=10")
        self.assertEqual(status, 200)
        self.assertGreaterEqual(len(body["operations"]), 1)

    def test_bad_token_rejected(self):
        status, _ = self._req("POST", f"/v1/workspaces/{WS}/operations", {"operations": [op(OP2)]}, token="wrong")
        self.assertEqual(status, 401)

    def test_invalid_workspace_rejected(self):
        status, body = self._req("POST", "/v1/workspaces/XXX/operations", {"operations": []})
        self.assertEqual(status, 404)

    def test_cors_restricted(self):
        req = urllib.request.Request(self.base + "/health", method="OPTIONS")
        req.add_header("Origin", "https://evil.example")
        with urllib.request.urlopen(req) as resp:
            self.assertIsNone(resp.headers.get("Access-Control-Allow-Origin"))
        req = urllib.request.Request(self.base + "/health", method="OPTIONS")
        req.add_header("Origin", "https://app.example")
        with urllib.request.urlopen(req) as resp:
            self.assertEqual(resp.headers.get("Access-Control-Allow-Origin"), "https://app.example")


if __name__ == "__main__":
    unittest.main()
