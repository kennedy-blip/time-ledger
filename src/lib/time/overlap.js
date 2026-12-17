/**
 * overlap.js — half-open interval algebra.
 * Mirror of tools/time_ledger_core/overlap.py.
 *
 * Intervals are [start, end). Two entries overlap when
 *   a.start < b.end and b.start < a.end
 * Half-open adjacency ([a,b) + [b,c)) is NOT an overlap.
 */

/**
 * @param {number} startSec @param {number} endSec
 */
export function isInvalidInterval(startSec, endSec) {
  return Number(endSec) <= Number(startSec);
}

/**
 * Every overlapping pair, ordered deterministically by (aId, bId) where
 * aId < bId lexicographically.
 * @param {Array<{id:string|number,startSec:number,endSec:number}>} entries
 */
export function findOverlaps(entries) {
  const valid = entries
    .filter((e) => !isInvalidInterval(e.startSec, e.endSec))
    .map((e) => ({ id: String(e.id), startSec: Number(e.startSec), endSec: Number(e.endSec) }))
    .sort((a, b) => a.startSec - b.startSec || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  const pairs = [];
  for (let i = 0; i < valid.length; i++) {
    const a = valid[i];
    for (let j = i + 1; j < valid.length; j++) {
      const b = valid[j];
      if (b.startSec >= a.endSec) break;
      if (a.startSec < b.endSec && b.startSec < a.endSec) {
        const [lo, hi] = a.id <= b.id ? [a, b] : [b, a];
        pairs.push({ aId: lo.id, bId: hi.id, a: lo, b: hi });
      }
    }
  }
  pairs.sort((p, q) => (p.aId < q.aId ? -1 : p.aId > q.aId ? 1 : p.bId < q.bId ? -1 : p.bId > q.bId ? 1 : 0));
  return pairs;
}

/**
 * Entries whose merged interval is invalid (end <= start), ordered by id.
 * Never silently dropped.
 */
export function findInvalid(entries) {
  return entries
    .filter((e) => isInvalidInterval(e.startSec, e.endSec))
    .map((e) => ({ id: String(e.id), startSec: Number(e.startSec), endSec: Number(e.endSec) }))
    .sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
}

/**
 * Gaps of at least thresholdSeconds inside [windowStart, windowEnd).
 * @param {Array<{id:string|number,startSec:number,endSec:number}>} entries
 * @param {number} windowStart @param {number} windowEnd @param {number} thresholdSeconds
 */
export function findGaps(entries, windowStart, windowEnd, thresholdSeconds) {
  const threshold = Number(thresholdSeconds);
  if (!Number.isInteger(threshold) || threshold <= 0) throw new Error('thresholdSeconds must be >= 1');
  const ws = Number(windowStart);
  const we = Number(windowEnd);
  if (we <= ws) return [];
  const occupied = [];
  for (const e of entries) {
    const s = Number(e.startSec);
    const t = Number(e.endSec);
    if (t <= s) continue;
    if (t <= ws || s >= we) continue;
    occupied.push([Math.max(s, ws), Math.min(t, we)]);
  }
  occupied.sort((x, y) => x[0] - y[0]);
  const merged = [];
  for (const [s, t] of occupied) {
    if (merged.length > 0 && s <= merged[merged.length - 1][1]) {
      if (t > merged[merged.length - 1][1]) merged[merged.length - 1][1] = t;
    } else {
      merged.push([s, t]);
    }
  }
  const gaps = [];
  let cursor = ws;
  for (const [s, t] of merged) {
    if (s - cursor >= threshold) gaps.push({ startSec: cursor, endSec: s, seconds: s - cursor });
    cursor = Math.max(cursor, t);
  }
  if (we - cursor >= threshold) gaps.push({ startSec: cursor, endSec: we, seconds: we - cursor });
  gaps.sort((a, b) => a.startSec - b.startSec);
  return gaps;
}

/**
 * Proposed fix preview: trim the later-starting entry to remove an overlap.
 * Returns a preview object; applying requires explicit confirmation and is
 * recorded as a reversible operation.
 */
export function proposeTrimFix(pair) {
  const { a, b } = pair;
  // Trim the entry that starts later so it begins when the earlier one ends.
  const [first, second] = a.startSec <= b.startSec ? [a, b] : [b, a];
  const newStart = first.endSec;
  return {
    kind: 'trim',
    trimEntryId: second.id,
    fromStartSec: second.startSec,
    toStartSec: newStart,
    keepsEntryId: first.id,
    previewText: `Trim ${second.id} to start at ${newStart} (was ${second.startSec})`
  };
}
