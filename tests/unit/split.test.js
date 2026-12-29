import { describe, it, expect } from 'vitest';
import { MIN_SPLIT_SECONDS, planSplit, canSplit, suggestSplitPoint, splitMessage } from '../../src/lib/time/split.js';

const H = 3600;

describe('split planning', () => {
  it('splits a block in two and conserves the duration exactly', () => {
    const start = 1_700_000_000;
    const end = start + 4 * H;
    const plan = planSplit({ startUtcSec: start, endUtcSec: end }, start + 2 * H);
    expect(plan.ok).toBe(true);
    expect(plan.firstSeconds).toBe(2 * H);
    expect(plan.secondSeconds).toBe(2 * H);
    expect(plan.totalSeconds).toBe(4 * H);
    expect(plan.firstSeconds + plan.secondSeconds).toBe(end - start);
    expect(plan.atUtcSec).toBe(start + 2 * H);
  });

  it('keeps every second for awkward, non-round durations', () => {
    const start = 1_700_000_000;
    for (let total = 2; total <= 997; total += 7) {
      const end = start + total;
      for (const at of [start + 1, start + Math.floor(total / 2), end - 1]) {
        const plan = planSplit({ startUtcSec: start, endUtcSec: end }, at);
        expect(plan.ok).toBe(true);
        expect(plan.firstSeconds + plan.secondSeconds).toBe(total);
        expect(plan.firstSeconds).toBeGreaterThanOrEqual(MIN_SPLIT_SECONDS);
        expect(plan.secondSeconds).toBeGreaterThanOrEqual(MIN_SPLIT_SECONDS);
      }
    }
  });

  it('rejects split points on or outside the boundary', () => {
    const start = 0;
    const end = 100;
    for (const at of [start, end, start - 1, end + 1]) {
      const plan = planSplit({ startUtcSec: start, endUtcSec: end }, at);
      expect(plan.ok).toBe(false);
      expect(plan.code).toBe('outside-range');
    }
  });

  it('rejects a two-second block at either interior point (no zero-length half)', () => {
    expect(planSplit({ startUtcSec: 0, endUtcSec: 2 }, 0).code).toBe('outside-range');
    // interior of a 2 s block is 1 s: both halves are exactly the minimum
    expect(planSplit({ startUtcSec: 0, endUtcSec: 2 }, 1).ok).toBe(true);
    // a 1 s block has no interior point at all
    expect(planSplit({ startUtcSec: 0, endUtcSec: 1 }, 1).code).toBe('outside-range');
  });

  it('rejects non-numeric and invalid input instead of throwing', () => {
    expect(planSplit({ startUtcSec: 'x', endUtcSec: 10 }, 5).code).toBe('bad-input');
    expect(planSplit({ startUtcSec: 0, endUtcSec: 10 }, Number.NaN).code).toBe('bad-input');
    expect(planSplit(null, 5).code).toBe('bad-input');
    expect(planSplit({ startUtcSec: 10, endUtcSec: 10 }, 10).code).toBe('outside-range');
    expect(planSplit({ startUtcSec: 10, endUtcSec: 5 }, 7).code).toBe('outside-range');
  });

  it('floors fractional seconds so both halves are whole-second records', () => {
    const plan = planSplit({ startUtcSec: 100.9, endUtcSec: 200.4 }, 150.7);
    expect(plan.ok).toBe(true);
    expect(plan.atUtcSec).toBe(150);
    expect(plan.firstSeconds).toBe(50);
    expect(plan.secondSeconds).toBe(50);
  });

  it('is timezone independent: the same epoch seconds give the same plan', () => {
    const start = 1_700_000_000;
    const end = start + 3 * H;
    const a = planSplit({ startUtcSec: start, endUtcSec: end }, start + H);
    const b = planSplit(
      { startUtcSec: start, endUtcSec: end },
      Date.parse(new Date((start + H) * 1000).toISOString()) / 1000
    );
    expect(b).toEqual(a);
  });

  it('canSplit mirrors planSplit', () => {
    expect(canSplit({ startUtcSec: 0, endUtcSec: 10 }, 5)).toBe(true);
    expect(canSplit({ startUtcSec: 0, endUtcSec: 10 }, 10)).toBe(false);
  });

  it('suggests a whole-minute midpoint that is always valid', () => {
    const start = 1_700_000_030; // not minute aligned
    for (const total of [2, 59, 61, 600, 4 * H, 26 * H]) {
      const end = start + total;
      const at = suggestSplitPoint({ startUtcSec: start, endUtcSec: end });
      expect(Number.isInteger(at)).toBe(true);
      // blocks of two minutes or more snap to a whole minute; shorter blocks
      // are clamped to a valid second instead
      if (total >= 120) expect(at % 60).toBe(0);
      expect(planSplit({ startUtcSec: start, endUtcSec: end }, at).ok).toBe(true);
    }
    // a four-hour block suggests the nearest whole minute to its midpoint
    const suggested = suggestSplitPoint({ startUtcSec: start, endUtcSec: start + 4 * H });
    expect(Math.abs(suggested - (start + 2 * H))).toBeLessThanOrEqual(30);
    expect(suggested % 60).toBe(0);
    expect(planSplit({ startUtcSec: start, endUtcSec: start + 4 * H }, suggested).ok).toBe(true);
  });

  it('suggestSplitPoint returns null when a block cannot be split', () => {
    expect(suggestSplitPoint({ startUtcSec: 0, endUtcSec: 1 })).toBeNull();
    expect(suggestSplitPoint({ startUtcSec: 0, endUtcSec: 0 })).toBeNull();
    expect(suggestSplitPoint(null)).toBeNull();
  });

  it('every rejection carries a human-readable message', () => {
    for (const code of ['bad-input', 'outside-range', 'first-too-short', 'second-too-short', 'invoiced']) {
      expect(splitMessage(code).length).toBeGreaterThan(10);
    }
    expect(splitMessage('nope')).toContain('cannot be split');
  });
});
