/**
 * backoff.js — persisted exponential backoff for the sync client.
 *
 * base 2 s, doubling, capped at 15 minutes, jitter in [0.5x, 1.0x] of the
 * computed delay. Retry-After (seconds) is honored when present but still
 * capped at 15 minutes. Queued operations are never discarded after
 * authentication, network, decryption or server errors.
 */

export const BASE_DELAY_MS = 2000;
export const MAX_DELAY_MS = 15 * 60 * 1000;

/**
 * Deterministic given `random()` (injectable for tests).
 * @param {number} attempt 1-based consecutive failure count
 * @param {number|null} retryAfterMs server-provided Retry-After in ms (null if absent)
 * @param {() => number} random returns [0, 1)
 */
export function computeBackoffMs(attempt, retryAfterMs = null, random = Math.random) {
  const n = Math.max(1, Math.floor(Number(attempt)));
  let delay = BASE_DELAY_MS * Math.pow(2, n - 1);
  if (delay > MAX_DELAY_MS) delay = MAX_DELAY_MS;
  // Jitter in [0.5x, 1.0x] of the computed delay.
  const jittered = delay * (0.5 + 0.5 * random());
  let result = jittered;
  if (retryAfterMs !== null && retryAfterMs !== undefined && Number.isFinite(Number(retryAfterMs))) {
    const ra = Math.max(0, Number(retryAfterMs));
    result = ra; // Retry-After is honored when present…
  }
  if (result > MAX_DELAY_MS) result = MAX_DELAY_MS; // …still capped at 15 minutes
  return Math.round(result);
}

/**
 * Parse a Retry-After header value (delta-seconds form) to milliseconds.
 * Returns null when absent or unparseable.
 */
export function parseRetryAfterMs(headerValue) {
  if (headerValue === null || headerValue === undefined || headerValue === '') return null;
  const s = String(headerValue).trim();
  if (!/^\d+$/.test(s)) return null; // HTTP-date form is not used by the relay
  return Number(s) * 1000;
}
