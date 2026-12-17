"""RFC 5545 iCalendar writer — escaping and 75-octet line folding.

Mirrors src/lib/ics/ics.js. Text escaping per RFC 5545 §3.3.11:
backslash, semicolon, comma and newlines are escaped. Lines are folded so
that each output line is at most 75 octets (UTF-8), and folding never splits
a multi-octet UTF-8 character. Continuation lines begin with a single space.
"""

from __future__ import annotations

PRODUCT_ID = "-//TIME-LEDGER//EN"
CAL_VERSION = "2.0"


def escape_text(value: str) -> str:
    out = []
    for ch in value:
        if ch == "\\":
            out.append("\\\\")
        elif ch == ";":
            out.append("\\;")
        elif ch == ",":
            out.append("\\,")
        elif ch == "\r":
            out.append("\\n")
        elif ch == "\n":
            out.append("\\n")
        else:
            out.append(ch)
    return "".join(out)


def fold_line(line: str) -> list:
    """Fold one content line to <= 75 octets per physical line (UTF-8 safe)."""
    raw = line.encode("utf-8")
    if len(raw) <= 75:
        return [line]
    parts = []
    # First line: 75 octets; continuation lines: 74 octets + leading space.
    limit = 75
    idx = 0
    first = True
    while idx < len(raw):
        end = min(idx + limit, len(raw))
        # Never split a UTF-8 character: back off while we are mid-sequence
        # (byte 0b10xxxxxx means continuation).
        while end > idx and end < len(raw) and (raw[end] & 0xC0) == 0x80:
            end -= 1
        chunk = raw[idx:end].decode("utf-8")
        if first:
            parts.append(chunk)
            first = False
        else:
            parts.append(" " + chunk)
        idx = end
        limit = 74
    return parts


def format_utc(utc_seconds: int) -> str:
    """Basic UTC timestamp YYYYMMDDTHHMMSSZ from integer UTC seconds."""
    import datetime as _dt

    dt = _dt.datetime(1970, 1, 1, tzinfo=_dt.timezone.utc) + _dt.timedelta(seconds=int(utc_seconds))
    return dt.strftime("%Y%m%dT%H%M%SZ")


def build_ics(events) -> str:
    """events: iterable of dicts with id, startSec, endSec, description, summary?"""
    lines = [
        "BEGIN:VCALENDAR",
        "VERSION:" + CAL_VERSION,
        "PRODID:" + PRODUCT_ID,
        "CALSCALE:GREGORIAN",
    ]
    for ev in events:
        uid = f"{ev['id']}@time-ledger.local"
        summary = escape_text(ev.get("summary") or ev.get("description") or "(no description)")
        description = escape_text(ev.get("description") or "")
        lines.append("BEGIN:VEVENT")
        lines.append("UID:" + uid)
        lines.append("DTSTAMP:" + format_utc(ev.get("dtstampSec", ev["startSec"])))
        lines.append("DTSTART:" + format_utc(ev["startSec"]))
        lines.append("DTEND:" + format_utc(ev["endSec"]))
        lines.append("SUMMARY:" + summary)
        lines.append("DESCRIPTION:" + description)
        lines.append("END:VEVENT")
    lines.append("END:VCALENDAR")

    folded = []
    for line in lines:
        folded.extend(fold_line(line))
    return "\r\n".join(folded) + "\r\n"
