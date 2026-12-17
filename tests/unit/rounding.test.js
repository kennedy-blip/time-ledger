import { describe, it, expect } from 'vitest';
import { roundSeconds, roundEntries, RULES, UNITS_MINUTES } from '../../src/lib/time/rounding.js';

describe('rounding rules', () => {
  it('zero-second entries remain zero for every rule and unit', () => {
    for (const rule of RULES) {
      for (const m of UNITS_MINUTES) {
        expect(roundSeconds(0, rule, m * 60)).toBe(0);
      }
    }
  });

  it('up (ceiling)', () => {
    expect(roundSeconds(61, 'up', 60)).toBe(120);
    expect(roundSeconds(60, 'up', 60)).toBe(60);
    expect(roundSeconds(1, 'up', 60)).toBe(60);
  });

  it('nearest (half-up) boundaries', () => {
    expect(roundSeconds(30, 'nearest', 60)).toBe(60);
    expect(roundSeconds(29, 'nearest', 60)).toBe(0);
    expect(roundSeconds(3, 'nearest', 6)).toBe(6);
    expect(roundSeconds(2, 'nearest', 6)).toBe(0);
    expect(roundSeconds(450, 'nearest', 900)).toBe(900);
    expect(roundSeconds(449, 'nearest', 900)).toBe(0);
  });

  it('down (floor)', () => {
    expect(roundSeconds(61, 'down', 60)).toBe(60);
    expect(roundSeconds(59, 'down', 60)).toBe(0);
    expect(roundSeconds(8, 'down', 15)).toBe(0);
  });

  it('rejects invalid inputs', () => {
    expect(() => roundSeconds(-1, 'up', 60)).toThrow();
    expect(() => roundSeconds(1, 'up', 0)).toThrow();
    expect(() => roundSeconds(1, 'bogus', 60)).toThrow();
  });

  it('per-entry and per-project-day aggregation differ', () => {
    const entries = [
      { id: 'A', projectId: 'P', localDay: 0, startSec: 0, endSec: 40 },
      { id: 'B', projectId: 'P', localDay: 0, startSec: 0, endSec: 35 }
    ];
    const perEntry = roundEntries(entries, 'nearest', 60, 'per-entry');
    expect(perEntry.totalRoundedSeconds).toBe(120);
    const perDay = roundEntries(entries, 'nearest', 60, 'per-project-day');
    expect(perDay.totalRoundedSeconds).toBe(60);
    expect(perDay.lines[0].id).toBe('A,B');
    expect(perDay.totalRawSeconds).toBe(75);
  });

  it('never modifies raw durations', () => {
    const entries = [{ id: 'A', projectId: null, localDay: 0, startSec: 0, endSec: 40 }];
    roundEntries(entries, 'up', 60, 'per-entry');
    expect(entries[0]).toEqual({ id: 'A', projectId: null, localDay: 0, startSec: 0, endSec: 40 });
  });
});
