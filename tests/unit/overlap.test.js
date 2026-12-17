import { describe, it, expect } from 'vitest';
import { findOverlaps, findInvalid, findGaps, isInvalidInterval, proposeTrimFix } from '../../src/lib/time/overlap.js';

describe('interval algebra', () => {
  it('half-open adjacency is not an overlap', () => {
    expect(
      findOverlaps([
        { id: 'a', startSec: 0, endSec: 10 },
        { id: 'b', startSec: 10, endSec: 20 }
      ])
    ).toEqual([]);
  });

  it('nested and identical intervals overlap', () => {
    const nested = findOverlaps([
      { id: 'a', startSec: 0, endSec: 100 },
      { id: 'b', startSec: 20, endSec: 30 }
    ]);
    expect(nested.map((p) => [p.aId, p.bId])).toEqual([['a', 'b']]);
    const identical = findOverlaps([
      { id: 'a', startSec: 5, endSec: 10 },
      { id: 'b', startSec: 5, endSec: 10 }
    ]);
    expect(identical.map((p) => [p.aId, p.bId])).toEqual([['a', 'b']]);
  });

  it('pair ordering is deterministic by entry ID', () => {
    const pairs = findOverlaps([
      { id: 'c', startSec: 0, endSec: 10 },
      { id: 'a', startSec: 0, endSec: 10 },
      { id: 'b', startSec: 0, endSec: 10 }
    ]);
    expect(pairs.map((p) => [p.aId, p.bId])).toEqual([
      ['a', 'b'],
      ['a', 'c'],
      ['b', 'c']
    ]);
  });

  it('invalid intervals are flagged, never dropped', () => {
    expect(isInvalidInterval(10, 10)).toBe(true);
    expect(isInvalidInterval(20, 15)).toBe(true);
    expect(isInvalidInterval(0, 1)).toBe(false);
    const invalid = findInvalid([
      { id: 'y', startSec: 20, endSec: 15 },
      { id: 'x', startSec: 10, endSec: 10 }
    ]);
    expect(invalid.map((i) => i.id)).toEqual(['x', 'y']);
  });

  it('gap detection with threshold (inclusive)', () => {
    const entries = [
      { id: 'e1', startSec: 10, endSec: 20 },
      { id: 'e2', startSec: 30, endSec: 50 }
    ];
    expect(findGaps(entries, 0, 100, 10)).toEqual([
      { startSec: 0, endSec: 10, seconds: 10 },
      { startSec: 20, endSec: 30, seconds: 10 },
      { startSec: 50, endSec: 100, seconds: 50 }
    ]);
    expect(findGaps(entries, 0, 100, 11)).toEqual([{ startSec: 50, endSec: 100, seconds: 50 }]);
    expect(findGaps([{ id: 'e', startSec: 50, endSec: 100 }], 0, 100, 50)).toEqual([
      { startSec: 0, endSec: 50, seconds: 50 }
    ]);
  });

  it('gap occupancy merges overlapping intervals and clamps to the window', () => {
    const merged = findGaps(
      [
        { id: 'e1', startSec: 0, endSec: 20 },
        { id: 'e2', startSec: 15, endSec: 30 }
      ],
      0,
      40,
      5
    );
    expect(merged).toEqual([{ startSec: 30, endSec: 40, seconds: 10 }]);
    const clamped = findGaps(
      [
        { id: 'a', startSec: -50, endSec: 5 },
        { id: 'b', startSec: 15, endSec: 25 }
      ],
      0,
      20,
      5
    );
    expect(clamped).toEqual([{ startSec: 5, endSec: 15, seconds: 10 }]);
  });

  it('proposes a trim fix preview', () => {
    const pairs = findOverlaps([
      { id: 'a', startSec: 0, endSec: 30 },
      { id: 'b', startSec: 10, endSec: 50 }
    ]);
    const fix = proposeTrimFix(pairs[0]);
    expect(fix.kind).toBe('trim');
    expect(fix.trimEntryId).toBe('b');
    expect(fix.toStartSec).toBe(30);
    expect(fix.previewText).toContain('Trim b');
  });
});
