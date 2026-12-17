"""Interval algebra — overlaps, gaps, invalid intervals.

Intervals are half-open [start, end). Two entries overlap when
    a.start < b.end and b.start < a.end
Mirrors src/lib/time/overlap.js.
"""

from __future__ import annotations


def is_invalid_interval(start_sec: int, end_sec: int) -> bool:
    """end <= start means the merged interval is invalid — flag, never drop."""
    return int(end_sec) <= int(start_sec)


def find_overlaps(entries):
    """Return every overlapping pair, deterministically ordered.

    entries: iterable of dicts with keys id, startSec, endSec.
    Pairs are (a, b) with a.id < b.id lexicographically, and the pair list is
    sorted by (a.id, b.id). Invalid intervals are excluded from pair scanning
    (they are reported separately) to keep pair ordering deterministic.
    """
    valid = [
        {"id": str(e["id"]), "startSec": int(e["startSec"]), "endSec": int(e["endSec"])}
        for e in entries
        if not is_invalid_interval(e["startSec"], e["endSec"])
    ]
    valid.sort(key=lambda e: (e["startSec"], e["id"]))
    pairs = []
    for i in range(len(valid)):
        a = valid[i]
        for j in range(i + 1, len(valid)):
            b = valid[j]
            if b["startSec"] >= a["endSec"]:
                break  # sorted by start; no later entry can start before a ends... but nested? b.start >= a.end means no overlap with a; entries after j have start >= b.start >= a.end -> break is safe
            if a["startSec"] < b["endSec"] and b["startSec"] < a["endSec"]:
                lo, hi = (a, b) if a["id"] <= b["id"] else (b, a)
                pairs.append({"aId": lo["id"], "bId": hi["id"], "a": lo, "b": hi})
    pairs.sort(key=lambda p: (p["aId"], p["bId"]))
    return pairs


def find_invalid(entries):
    """List entries whose interval is invalid (end <= start), ordered by id."""
    out = []
    for e in entries:
        if is_invalid_interval(e["startSec"], e["endSec"]):
            out.append({"id": str(e["id"]), "startSec": int(e["startSec"]), "endSec": int(e["endSec"])})
    out.sort(key=lambda e: e["id"])
    return out


def find_gaps(entries, window_start: int, window_end: int, threshold_seconds: int):
    """Gaps of at least threshold_seconds inside [window_start, window_end).

    Invalid intervals are ignored for occupancy. Returns gap dicts with
    startSec, endSec, seconds — sorted ascending by startSec.
    """
    if int(threshold_seconds) <= 0:
        raise ValueError("threshold_seconds must be >= 1")
    if int(window_end) <= int(window_start):
        return []
    occupied = []
    for e in entries:
        s = int(e["startSec"])
        t = int(e["endSec"])
        if t <= s:
            continue
        if t <= int(window_start) or s >= int(window_end):
            continue
        occupied.append((max(s, int(window_start)), min(t, int(window_end))))
    occupied.sort()
    merged = []
    for s, t in occupied:
        if merged and s <= merged[-1][1]:
            if t > merged[-1][1]:
                merged[-1] = (merged[-1][0], t)
        else:
            merged.append((s, t))
    gaps = []
    cursor = int(window_start)
    for s, t in merged:
        if s - cursor >= int(threshold_seconds):
            gaps.append({"startSec": int(cursor), "endSec": int(s), "seconds": int(s - cursor)})
        cursor = max(cursor, t)
    if int(window_end) - cursor >= int(threshold_seconds):
        gaps.append({"startSec": int(cursor), "endSec": int(window_end), "seconds": int(window_end - cursor)})
    gaps.sort(key=lambda g: g["startSec"])
    return gaps
