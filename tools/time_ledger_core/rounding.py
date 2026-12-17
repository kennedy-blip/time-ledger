"""Rounding rules for durations (invoice-generation setting).

Raw durations are never modified. Mirrors src/lib/time/rounding.js.

For a non-negative integer s and unit U (seconds):
    Up (ceiling):      -((-s) // U) * U
    Nearest (half-up): ((s + U // 2) // U) * U
    Down (floor):      (s // U) * U

A zero-second entry remains zero for every rule.
"""

from __future__ import annotations

RULES = ("none", "up", "nearest", "down")
UNITS_MINUTES = (1, 5, 6, 10, 15, 30)


def round_seconds(s: int, rule: str, unit_seconds: int) -> int:
    s = int(s)
    if s < 0:
        raise ValueError("round_seconds expects a non-negative integer")
    u = int(unit_seconds)
    if u <= 0:
        raise ValueError("unit_seconds must be a positive integer")
    if rule == "none":
        return s
    if rule == "up":
        return -((-s) // u) * u
    if rule == "nearest":
        return ((s + u // 2) // u) * u
    if rule == "down":
        return (s // u) * u
    raise ValueError(f"unknown rounding rule: {rule!r}")


def round_entries(entries, rule: str, unit_seconds: int, scope: str = "per-entry"):
    """Round durations for a set of entries.

    entries: iterable of dicts with keys id, projectId (nullable), startSec,
             endSec and localDay (int day index) — see overlap/duration helpers.

    scope:
      "per-entry"      — round each entry duration individually.
      "per-project-day" — aggregate raw seconds per (projectId, localDay),
                          round once per aggregate bucket.

    Returns {"lines": [...], "totalRawSeconds": int, "totalRoundedSeconds": int}.
    Raw durations are never modified; this computes display/invoice candidates.
    """
    entries = [dict(e) for e in entries]
    raw_total = 0
    lines = []
    if scope == "per-entry":
        for e in entries:
            raw = int(e["endSec"]) - int(e["startSec"])
            if raw < 0:
                raw = 0
            raw_total += raw
            rounded = round_seconds(raw, rule, unit_seconds)
            lines.append({
                "id": e["id"],
                "projectId": e.get("projectId"),
                "localDay": e.get("localDay"),
                "rawSeconds": int(raw),
                "roundedSeconds": int(rounded),
            })
    elif scope == "per-project-day":
        buckets = {}
        order = []
        for e in entries:
            raw = int(e["endSec"]) - int(e["startSec"])
            if raw < 0:
                raw = 0
            key = (e.get("projectId"), e.get("localDay"))
            if key not in buckets:
                buckets[key] = {"projectId": key[0], "localDay": key[1], "rawSeconds": 0, "ids": []}
                order.append(key)
            buckets[key]["rawSeconds"] += int(raw)
            buckets[key]["ids"].append(e["id"])
            raw_total += int(raw)
        for key in order:
            b = buckets[key]
            rounded = round_seconds(b["rawSeconds"], rule, unit_seconds)
            lines.append({
                "id": ",".join(sorted(b["ids"])),
                "projectId": b["projectId"],
                "localDay": b["localDay"],
                "rawSeconds": int(b["rawSeconds"]),
                "roundedSeconds": int(rounded),
            })
    else:
        raise ValueError(f"unknown rounding scope: {scope!r}")

    total_rounded = sum(line["roundedSeconds"] for line in lines)
    return {
        "lines": lines,
        "totalRawSeconds": int(raw_total),
        "totalRoundedSeconds": int(total_rounded),
    }
