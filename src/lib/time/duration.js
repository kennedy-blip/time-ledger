/**
 * duration.js — whole-second durations.
 * Mirror of tools/time_ledger_core/duration.py.
 */

/**
 * Floor sub-second milliseconds to whole UTC seconds.
 * @param {number} ms
 * @returns {number}
 */
export function floorMsToSeconds(ms) {
  return Math.floor(Number(ms) / 1000);
}

/**
 * Duration in whole seconds. Caller validates end > start.
 * @param {number} startUtcSec
 * @param {number} endUtcSec
 * @returns {number}
 */
export function durationSeconds(startUtcSec, endUtcSec) {
  return Number(endUtcSec) - Number(startUtcSec);
}

/**
 * HH:MM:SS (hours unbounded) for a non-negative second count.
 * @param {number} seconds
 * @returns {string}
 */
export function formatDuration(seconds) {
  const s = Math.max(0, Math.floor(Number(seconds)));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

/**
 * H:MM:SS or "Xh Ym" style display helper (compact).
 * @param {number} seconds
 * @returns {string}
 */
export function formatDurationCompact(seconds) {
  const s = Math.max(0, Math.floor(Number(seconds)));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h > 0) return `${h}h ${String(m).padStart(2, '0')}m`;
  if (m > 0) return `${m}m ${String(sec).padStart(2, '0')}s`;
  return `${sec}s`;
}
