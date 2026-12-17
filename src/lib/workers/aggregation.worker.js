/**
 * aggregation.worker.js — heavy aggregation: overlap detection, gap finding
 * and the Rounding Lab matrix run off the main thread. Pure computation on
 * posted plain data; the worker never touches the vault.
 */

import { findOverlaps, findInvalid, findGaps } from '../time/overlap.js';
import { roundEntries, RULES, UNITS_MINUTES } from '../time/rounding.js';
import { splitEntryAcrossLocalDays, dayIndex } from '../time/bucketing.js';

if (typeof self !== 'undefined' && typeof self.postMessage === 'function') {
  self.onmessage = (event) => {
    const { type, id, payload } = event.data ?? {};
    try {
      switch (type) {
        case 'overlaps': {
          const entries = payload.entries ?? [];
          const overlaps = findOverlaps(entries);
          const invalid = findInvalid(entries);
          self.postMessage({ type, id, result: { overlaps, invalid } });
          break;
        }
        case 'gaps': {
          const entries = payload.entries ?? [];
          const gaps = findGaps(entries, payload.windowStartSec, payload.windowEndSec, payload.thresholdSec);
          self.postMessage({ type, id, result: { gaps } });
          break;
        }
        case 'roundingMatrix': {
          // Same entries under every rule/unit side by side.
          const entries = payload.entries ?? [];
          const matrix = [];
          for (const rule of RULES) {
            for (const unitMinutes of UNITS_MINUTES) {
              for (const scope of ['per-entry', 'per-project-day']) {
                const res = roundEntries(entries, rule, unitMinutes * 60, scope);
                matrix.push({ rule, unitMinutes, scope, ...res });
              }
            }
          }
          self.postMessage({ type, id, result: { matrix } });
          break;
        }
        case 'timesheetAgg': {
          // Split entries across local days and aggregate per day.
          const entries = payload.entries ?? [];
          const offsetMinutes = payload.offsetMinutes ?? 0;
          const perDay = new Map();
          const perProject = new Map();
          let total = 0;
          for (const e of entries) {
            const segs = splitEntryAcrossLocalDays(e.startUtcSec, e.endUtcSec, offsetMinutes);
            for (const seg of segs) {
              const seconds = seg.endSec - seg.startSec;
              total += seconds;
              perDay.set(seg.dayIndex, (perDay.get(seg.dayIndex) ?? 0) + seconds);
              const pkey = e.projectId ?? '';
              if (!perProject.has(pkey)) {
                perProject.set(pkey, { projectId: e.projectId ?? null, totalSeconds: 0, perDay: new Map() });
              }
              const p = perProject.get(pkey);
              p.totalSeconds += seconds;
              p.perDay.set(seg.dayIndex, (p.perDay.get(seg.dayIndex) ?? 0) + seconds);
            }
          }
          self.postMessage({
            type,
            id,
            result: {
              total,
              perDay: [...perDay.entries()],
              perProject: [...perProject.entries()].map(([k, v]) => ({
                projectId: v.projectId,
                totalSeconds: v.totalSeconds,
                perDay: [...v.perDay.entries()]
              }))
            }
          });
          break;
        }
        case 'dayIndex': {
          self.postMessage({
            type,
            id,
            result: { dayIndex: dayIndex(payload.utcSeconds, payload.offsetMinutes) }
          });
          break;
        }
        default:
          self.postMessage({ type, id, error: `unknown aggregation type ${type}` });
      }
    } catch (e) {
      self.postMessage({ type, id, error: String(e?.message ?? e) });
    }
  };
}
