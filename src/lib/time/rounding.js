/**
 * rounding.js — duration rounding rules (invoice-generation setting only).
 * Mirror of tools/time_ledger_core/rounding.py.
 *
 * Raw durations are never modified. Rounding is applied at invoice generation
 * and the chosen rule is recorded on each issued invoice.
 *
 * For non-negative integer s and unit U seconds:
 *   Up      = -((-s) div U) * U   (ceiling)
 *   Nearest = ((s + U div 2) div U) * U   (half-up)
 *   Down    = (s div U) * U   (floor)
 */

export const RULES = /** @type {const} */ (['none', 'up', 'nearest', 'down']);
export const UNITS_MINUTES = /** @type {const} */ ([1, 5, 6, 10, 15, 30]);

/**
 * @param {number} s non-negative integer seconds
 * @param {'none'|'up'|'nearest'|'down'} rule
 * @param {number} unitSeconds positive integer
 */
export function roundSeconds(s, rule, unitSeconds) {
  const sec = Number(s);
  if (!Number.isInteger(sec) || sec < 0) throw new Error('roundSeconds expects a non-negative integer');
  const u = Number(unitSeconds);
  if (!Number.isInteger(u) || u <= 0) throw new Error('unitSeconds must be a positive integer');
  switch (rule) {
    case 'none':
      return sec;
    case 'up':
      return Math.ceil(sec / u) * u;
    case 'nearest':
      return Math.floor((sec + Math.floor(u / 2)) / u) * u;
    case 'down':
      return Math.floor(sec / u) * u;
    default:
      throw new Error(`unknown rounding rule: ${rule}`);
  }
}

/**
 * Round candidate durations for a set of entries without touching raw data.
 * @param {Array<{id:string,projectId?:string|null,startSec:number,endSec:number,localDay?:number}>} entries
 * @param {'none'|'up'|'nearest'|'down'} rule
 * @param {number} unitSeconds
 * @param {'per-entry'|'per-project-day'} scope
 */
export function roundEntries(entries, rule, unitSeconds, scope = 'per-entry') {
  const list = entries.map((e) => ({ ...e }));
  let rawTotal = 0;
  const lines = [];
  if (scope === 'per-entry') {
    for (const e of list) {
      let raw = Number(e.endSec) - Number(e.startSec);
      if (raw < 0) raw = 0;
      rawTotal += raw;
      const rounded = roundSeconds(raw, rule, unitSeconds);
      lines.push({
        id: String(e.id),
        projectId: e.projectId ?? null,
        localDay: e.localDay ?? null,
        rawSeconds: raw,
        roundedSeconds: rounded
      });
    }
  } else if (scope === 'per-project-day') {
    const buckets = new Map();
    for (const e of list) {
      let raw = Number(e.endSec) - Number(e.startSec);
      if (raw < 0) raw = 0;
      const key = `${e.projectId ?? ''}\u0000${e.localDay ?? ''}`;
      if (!buckets.has(key)) {
        buckets.set(key, { projectId: e.projectId ?? null, localDay: e.localDay ?? null, rawSeconds: 0, ids: [] });
      }
      const b = buckets.get(key);
      b.rawSeconds += raw;
      b.ids.push(String(e.id));
      rawTotal += raw;
    }
    for (const b of buckets.values()) {
      const rounded = roundSeconds(b.rawSeconds, rule, unitSeconds);
      lines.push({
        id: [...b.ids].sort().join(','),
        projectId: b.projectId,
        localDay: b.localDay,
        rawSeconds: b.rawSeconds,
        roundedSeconds: rounded
      });
    }
  } else {
    throw new Error(`unknown rounding scope: ${scope}`);
  }
  const totalRounded = lines.reduce((a, l) => a + l.roundedSeconds, 0);
  return { lines, totalRawSeconds: rawTotal, totalRoundedSeconds: totalRounded };
}
