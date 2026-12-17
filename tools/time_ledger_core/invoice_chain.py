"""Canonical JSON and the tamper-evident invoice hash chain.

Mirrors src/lib/invoice/canonical.js and src/lib/invoice/chain.js.

Canonical JSON rules:
  - object keys sorted lexicographically by UTF-16 code unit (plain str <)
  - integers only for numbers (floats rejected)
  - strings escape: '"' -> '\\"', '\\' -> '\\\\', every code unit outside
    0x20..0x7E -> '\\uXXXX' with lowercase hex, per UTF-16 code unit
    (non-ASCII therefore becomes \\uXXXX escapes, surrogate pairs as two)
  - arrays keep order; booleans and null as usual; no insignificant whitespace

Chain: each audit record carries prevHash. The genesis prevHash is 64 zeros.
recordHash = SHA-256 hex (lowercase) of canonical JSON of the record map
(including prevHash and every other field).
"""

from __future__ import annotations

import hashlib
import json

GENESIS_PREV_HASH = "0" * 64


def canonical_json(value) -> str:
    return _encode(value)


def _encode(value) -> str:
    if value is None:
        return "null"
    if value is True:
        return "true"
    if value is False:
        return "false"
    if isinstance(value, int) and not isinstance(value, bool):
        return str(value)
    if isinstance(value, float):
        raise ValueError("canonical JSON requires integer numbers only")
    if isinstance(value, str):
        return _encode_string(value)
    if isinstance(value, (list, tuple)):
        return "[" + ",".join(_encode(v) for v in value) + "]"
    if isinstance(value, dict):
        parts = []
        for key in sorted(value.keys()):
            if not isinstance(key, str):
                raise ValueError("canonical JSON object keys must be strings")
            parts.append(_encode_string(key) + ":" + _encode(value[key]))
        return "{" + ",".join(parts) + "}"
    raise ValueError(f"unsupported type for canonical JSON: {type(value)!r}")


def _encode_string(s: str) -> str:
    out = ['"']
    for ch in s:
        cp = ord(ch)
        if ch == '"':
            out.append('\\"')
        elif ch == "\\":
            out.append("\\\\")
        elif 0x20 <= cp <= 0x7E:
            out.append(ch)
        else:
            # Per UTF-16 code unit — Python strings are already code points,
            # so emit surrogate pairs explicitly for astral characters.
            if cp > 0xFFFF:
                cp -= 0x10000
                hi = 0xD800 + (cp >> 10)
                lo = 0xDC00 + (cp & 0x3FF)
                out.append("\\u%04x" % hi)
                out.append("\\u%04x" % lo)
            else:
                out.append("\\u%04x" % cp)
    out.append('"')
    return "".join(out)


def validate_integer_only(value, path: str = "$") -> None:
    """Walk a structure and reject floats. Numbers must be integers."""
    if isinstance(value, float):
        raise ValueError(f"non-integer number at {path}")
    if isinstance(value, dict):
        for k, v in value.items():
            validate_integer_only(v, f"{path}.{k}")
    elif isinstance(value, (list, tuple)):
        for i, v in enumerate(value):
            validate_integer_only(v, f"{path}[{i}]")


# Storage-metadata fields excluded from the hashed payload alongside
# recordHash itself (mirrors src/lib/invoice/chain.js NON_CHAIN_FIELDS).
NON_CHAIN_FIELDS = ("recordHash", "id", "kind")


def record_hash(record: dict) -> str:
    """SHA-256 hex digest of the canonical JSON of an audit record.

    The recordHash field and storage metadata (id, kind) are excluded from
    the hashed payload. Every chain field — including prevHash — is hashed.
    """
    payload_map = {k: v for k, v in record.items() if k not in NON_CHAIN_FIELDS}
    validate_integer_only(payload_map)
    payload = canonical_json(payload_map)
    return hashlib.sha256(payload.encode("utf-8")).hexdigest()


def chain_record(record_fields: dict, prev_hash: str | None) -> dict:
    """Build a full audit record: fields + prevHash + recordHash."""
    prev = GENESIS_PREV_HASH if prev_hash is None else prev_hash
    record = dict(record_fields)
    record["prevHash"] = prev
    record["recordHash"] = record_hash(record)
    return record


def verify_chain(records) -> dict:
    """Verify chain continuity. Returns {valid, brokenAtIndex, count}."""
    prev = GENESIS_PREV_HASH
    for idx, rec in enumerate(records):
        if rec.get("prevHash") != prev:
            return {"valid": False, "brokenAtIndex": idx, "count": len(records)}
        expected = record_hash(rec)
        if rec.get("recordHash") != expected:
            return {"valid": False, "brokenAtIndex": idx, "count": len(records)}
        prev = expected
    return {"valid": True, "brokenAtIndex": None, "count": len(records)}
