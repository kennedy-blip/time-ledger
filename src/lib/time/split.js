/**
 * split.js — deterministic planner for splitting one logged block into two.
 *
 * Intervals are half-open `[start, end)` in whole UTC seconds. A split point
 * must fall strictly inside the interval and leave at least one second on each
 * side, so `first + second === end - start` exactly: splitting never loses,
 * never invents and never re-rounds a second of tracked time.
 *
 * Pure functions only — no clocks, no storage, no timezone. The screen turns
 * local date/time input into epoch seconds before calling in.
 */

export const MIN_SPLIT_SECONDS = 1;

/** Human-readable explanations, keyed by machine code (shared by UI + service). */
export const SPLIT_MESSAGES = {
  'bad-input': 'The split point must be a whole epoch second.',
  'outside-range': 'The split point must fall strictly inside the entry.',
  'first-too-short': 'The first half would be shorter than 1 second.',
  'second-too-short': 'The second half would be shorter than 1 second.',
  invoiced: 'This entry is already on an issued invoice and cannot be split — issue a credit note instead.'
};

/**
 * @param {string} code
 * @returns {string}
 */
export function splitMessage(code) {
  return SPLIT_MESSAGES[code] ?? 'The entry cannot be split.';
}

/**
 * @param {{startUtcSec:number, endUtcSec:number}} interval
 * @param {number} atUtcSec
 * @returns {{ok:true, atUtcSec:number, firstSeconds:number, secondSeconds:number, totalSeconds:number}
 *          | {ok:false, code:string, message:string}}
 */
export function planSplit(interval, atUtcSec) {
  const start = Math.floor(Number(interval?.startUtcSec));
  const end = Math.floor(Number(interval?.endUtcSec));
  const at = Math.floor(Number(atUtcSec));
  if (!Number.isFinite(start) || !Number.isFinite(end) || !Number.isFinite(at)) {
    return { ok: false, code: 'bad-input', message: splitMessage('bad-input') };
  }
  if (end <= start) {
    return { ok: false, code: 'outside-range', message: splitMessage('outside-range') };
  }
  if (at <= start || at >= end) {
    return { ok: false, code: 'outside-range', message: splitMessage('outside-range') };
  }
  const firstSeconds = at - start;
  const secondSeconds = end - at;
  if (firstSeconds < MIN_SPLIT_SECONDS) {
    return { ok: false, code: 'first-too-short', message: splitMessage('first-too-short') };
  }
  if (secondSeconds < MIN_SPLIT_SECONDS) {
    return { ok: false, code: 'second-too-short', message: splitMessage('second-too-short') };
  }
  return {
    ok: true,
    atUtcSec: at,
    firstSeconds,
    secondSeconds,
    totalSeconds: end - start
  };
}

/**
 * Convenience predicate for the UI.
 * @param {{startUtcSec:number, endUtcSec:number}} interval
 * @param {number} atUtcSec
 * @returns {boolean}
 */
export function canSplit(interval, atUtcSec) {
  return planSplit(interval, atUtcSec).ok;
}

/**
 * Suggested split point: the midpoint of the block, snapped to the nearest
 * whole minute and clamped so both halves stay valid. Returns `null` when the
 * block is too short to split at all (fewer than two seconds).
 *
 * @param {{startUtcSec:number, endUtcSec:number}} interval
 * @returns {number|null}
 */
export function suggestSplitPoint(interval) {
  const start = Math.floor(Number(interval?.startUtcSec));
  const end = Math.floor(Number(interval?.endUtcSec));
  if (!Number.isFinite(start) || !Number.isFinite(end)) return null;
  if (end - start < 2 * MIN_SPLIT_SECONDS) return null;
  const mid = start + Math.floor((end - start) / 2);
  const snapped = Math.round(mid / 60) * 60;
  return Math.min(end - MIN_SPLIT_SECONDS, Math.max(start + MIN_SPLIT_SECONDS, snapped));
}
