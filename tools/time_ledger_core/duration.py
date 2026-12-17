"""Duration, local-day bucketing and week-start algorithms.

All values are integer seconds. Mirrors src/lib/time/bucketing.js and
src/lib/time/duration.js.

Formulas (spec 4.8):
    localSeconds = utcSeconds + offsetMinutes * 60
    dayIndex     = floor(localSeconds / 86400)
    dow          = (dayIndex + 4) mod 7        (Sunday = 0)
    weekStartDay = dayIndex - ((dow - weekStart + 7) mod 7)
"""

from __future__ import annotations

DAY_SECONDS = 86400


def duration_seconds(start_utc_sec: int, end_utc_sec: int) -> int:
    """Return end - start in whole seconds. Caller validates end > start."""
    return int(end_utc_sec) - int(start_utc_sec)


def floor_ms_to_seconds(ms: int) -> int:
    """Sub-second values are floored to whole UTC seconds."""
    return int(ms) // 1000


def local_seconds(utc_seconds: int, offset_minutes: int) -> int:
    return int(utc_seconds) + int(offset_minutes) * 60


def day_index(utc_seconds: int, offset_minutes: int) -> int:
    """Day index in local-epoch-shifted space (floor division)."""
    ls = local_seconds(utc_seconds, offset_minutes)
    # Python // is floor division; matches floor(ls / 86400) for negatives too.
    return ls // DAY_SECONDS


def day_of_week(day_idx: int) -> int:
    """0 = Sunday ... 6 = Saturday."""
    return (int(day_idx) + 4) % 7


def week_start_index(day_idx: int, week_start: int) -> int:
    """week_start: 0 = Sunday, 1 = Monday."""
    dow = day_of_week(day_idx)
    return int(day_idx) - ((dow - int(week_start) + 7) % 7)


def date_from_day_index(day_idx: int) -> str:
    """ISO date (YYYY-MM-DD) of a local day index (local-epoch-shifted space)."""
    import datetime as _dt

    epoch = _dt.date(1970, 1, 1)
    return (epoch + _dt.timedelta(days=int(day_idx))).isoformat()


def split_entry_across_local_days(start_utc_sec: int, end_utc_sec: int, offset_minutes: int):
    """Deterministically split [start, end) at local-day boundaries.

    Returns a list of dicts {startSec, endSec, dayIndex} in ascending order.
    Zero- and negative-length inputs yield no segments (invalid intervals are
    flagged elsewhere; they are never silently dropped from the vault).
    """
    start = int(start_utc_sec)
    end = int(end_utc_sec)
    if end <= start:
        return []
    off = int(offset_minutes)
    first_idx = day_index(start, off)
    last_idx = day_index(end - 1, off)
    segments = []
    for idx in range(first_idx, last_idx + 1):
        # Local day boundaries converted back to UTC seconds.
        day_start_local = idx * DAY_SECONDS
        seg_start = max(start, day_start_local - off * 60)
        seg_end = min(end, day_start_local + DAY_SECONDS - off * 60)
        if seg_end > seg_start:
            segments.append({"startSec": int(seg_start), "endSec": int(seg_end), "dayIndex": int(idx)})
    return segments


def week_day_indices(week_start_day: int):
    """The 7 local day indices of a week beginning at week_start_day."""
    return [int(week_start_day) + i for i in range(7)]
