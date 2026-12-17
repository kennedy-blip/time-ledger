/**
 * bucketing.js — UTC/offset local-day bucketing, week starts, midnight splits.
 * Mirror of tools/time_ledger_core/duration.py.
 *
 * localSeconds = utcSeconds + offsetMinutes * 60
 * dayIndex     = floor(localSeconds / 86400)
 * dow          = (dayIndex + 4) mod 7        (Sunday = 0)
 * weekStartDay = dayIndex - ((dow - weekStart + 7) mod 7)
 */

export const DAY_SECONDS = 86400;

/** @param {number} utcSeconds @param {number} offsetMinutes */
export function localSeconds(utcSeconds, offsetMinutes) {
  return Number(utcSeconds) + Number(offsetMinutes) * 60;
}

/** @param {number} utcSeconds @param {number} offsetMinutes */
export function dayIndex(utcSeconds, offsetMinutes) {
  return Math.floor(localSeconds(utcSeconds, offsetMinutes) / DAY_SECONDS);
}

/** 0 = Sunday ... 6 = Saturday. @param {number} dayIdx */
export function dayOfWeek(dayIdx) {
  return (((Number(dayIdx) + 4) % 7) + 7) % 7;
}

/** @param {number} dayIdx @param {number} weekStart 0=Sunday, 1=Monday */
export function weekStartIndex(dayIdx, weekStart) {
  const dow = dayOfWeek(dayIdx);
  return Number(dayIdx) - ((((dow - Number(weekStart)) % 7) + 7) % 7);
}

/** ISO date (YYYY-MM-DD) of a local day index. @param {number} dayIdx */
export function dateFromDayIndex(dayIdx) {
  const ms = Number(dayIdx) * DAY_SECONDS * 1000;
  return new Date(ms).toISOString().slice(0, 10);
}

/** Day index for an ISO date (YYYY-MM-DD) in local-epoch-shifted space. */
export function dayIndexFromDate(isoDate) {
  const ms = Date.parse(`${isoDate}T00:00:00Z`);
  return Math.floor(ms / (DAY_SECONDS * 1000));
}

/**
 * Deterministically split [start, end) at local-day boundaries.
 * @returns {Array<{startSec:number,endSec:number,dayIndex:number}>}
 */
export function splitEntryAcrossLocalDays(startUtcSec, endUtcSec, offsetMinutes) {
  const start = Number(startUtcSec);
  const end = Number(endUtcSec);
  if (end <= start) return [];
  const off = Number(offsetMinutes);
  const firstIdx = dayIndex(start, off);
  const lastIdx = dayIndex(end - 1, off);
  const segments = [];
  for (let idx = firstIdx; idx <= lastIdx; idx++) {
    const dayStartLocal = idx * DAY_SECONDS;
    const segStart = Math.max(start, dayStartLocal - off * 60);
    const segEnd = Math.min(end, dayStartLocal + DAY_SECONDS - off * 60);
    if (segEnd > segStart) {
      segments.push({ startSec: segStart, endSec: segEnd, dayIndex: idx });
    }
  }
  return segments;
}

/** The 7 local day indices of a week beginning at week_start_day. */
export function weekDayIndices(weekStartDay) {
  return [0, 1, 2, 3, 4, 5, 6].map((i) => Number(weekStartDay) + i);
}

/**
 * Fixed UTC offset in minutes supplied by the browser through Intl at render
 * time (spec 4.3). Not stored on entries; entries carry their creation offset.
 */
export function currentUtcOffsetMinutes(when = Date.now()) {
  const date = new Date(when);
  const utc = new Date(date.getTime() + date.getTimezoneOffset() * 60000);
  const local = new Date(when);
  return Math.round((local.getTime() - utc.getTime()) / 60000);
}
