import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  durationSeconds,
  floorMsToSeconds,
  formatDuration,
  formatDurationCompact
} from '../../src/lib/time/duration.js';
import {
  dayIndex,
  dayOfWeek,
  weekStartIndex,
  dateFromDayIndex,
  splitEntryAcrossLocalDays
} from '../../src/lib/time/bucketing.js';

const spec = JSON.parse(readFileSync('tests/fixtures/parity/duration-golden-vectors.json', 'utf8'));

describe('duration and bucketing golden vectors', () => {
  for (const v of spec.vectors) {
    it(`matches ${v.name}`, () => {
      const segs = splitEntryAcrossLocalDays(v.startUtcSec, v.endUtcSec, v.offsetMinutes);
      const idx = dayIndex(v.startUtcSec, v.offsetMinutes);
      expect({
        durationSec: durationSeconds(v.startUtcSec, v.endUtcSec),
        segments: segs,
        startDayIndex: idx,
        startDayOfWeek: dayOfWeek(idx),
        weekStartDay: weekStartIndex(idx, v.weekStart),
        weekStartDate: dateFromDayIndex(weekStartIndex(idx, v.weekStart)),
        segmentDates: segs.map((s) => dateFromDayIndex(s.dayIndex))
      }).toEqual(v.expect);
    });
  }

  it('floors sub-second milliseconds', () => {
    expect(floorMsToSeconds(1500)).toBe(1);
    expect(floorMsToSeconds(999)).toBe(0);
  });

  it('formats durations', () => {
    expect(formatDuration(3661)).toBe('01:01:01');
    expect(formatDurationCompact(3661)).toBe('1h 01m');
    expect(formatDurationCompact(65)).toBe('1m 05s');
    expect(formatDurationCompact(5)).toBe('5s');
  });
});
