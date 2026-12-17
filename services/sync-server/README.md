# TIME-LEDGER sync relay (optional, self-host)

Python 3.12 **standard library only** (`http.server.ThreadingHTTPServer`,
`sqlite3`, `hmac`, `json`, `urllib`). Sync is optional and off by default in
the app; this relay is only needed when you explicitly enable sync.

## Endpoints

| Method | Path                                                               | Purpose                            |
| ------ | ------------------------------------------------------------------ | ---------------------------------- |
| GET    | `/health`                                                          | liveness probe                     |
| POST   | `/v1/workspaces/{workspaceId}/operations`                          | append a batch of opaque envelopes |
| GET    | `/v1/workspaces/{workspaceId}/operations?after=<cursor>&limit=<n>` | cursor pagination                  |

## Protocol rules (mirrored in `src/lib/sync/relayProtocol.js`)

- `workspaceId` must match `^[a-f0-9-]{36}$`; `operationId` must be a lowercase UUID.
- Envelope shape: `{operationId, payload, kdfVersion, createdAtMs}` — the
  relay stores **opaque envelopes only** and never sees entry descriptions,
  clients, rates or amounts.
- Per-operation serialized size ≤ 256 KiB; batch size ≤ 500; `limit` defaults
  to 100 and is capped at 500. All validated before writing.
- Deduplication by `operationId`; each envelope reports `stored` or `duplicate`.
- Cursors are integer sequence numbers starting at 1, increasing monotonically.
- Bearer tokens are compared with `hmac.compare_digest`.
- Parameterized SQL only. CORS is restricted to explicitly configured origins
  (`--origins` / `RELAY_ORIGINS`).

Python and JavaScript must pass `tests/fixtures/parity/sync-golden-vectors.json`
exactly.

## Run

```bash
python3 -m app.main --host 127.0.0.1 --port 8787 --token "change-me" \
  --origins "https://your-app.example"
```

## Operational limits — read before deploying

**Public deployment requires a reverse proxy with TLS termination** (nginx,
Caddy, …). The relay speaks plain HTTP and performs no TLS itself. Without a
proxy you would expose bearer tokens and unencrypted transport.

Additional operational notes:

- The SQLite file (`RELAY_DB`, default in-memory) holds only opaque envelopes;
  size it for `500 × 256 KiB` per batch worst case and back it up like any
  database.
- The relay does **not** implement rate limiting — put your own limits in the
  reverse proxy.
- Clients authenticate with one bearer token per deployment (`--token` /
  `RELAY_TOKEN`). Running without a token prints a warning and is only
  suitable for loopback development.
- The app's encryption (AES-256-GCM, PBKDF2-SHA-256) is end-to-end: a
  compromised relay can observe workspaceId, operationId, payload sizes and
  timing — never plaintext entry data.

## Tests

```bash
python3 -m unittest discover -s tests -v
```
