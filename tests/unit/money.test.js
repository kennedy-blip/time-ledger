import { describe, it, expect } from 'vitest';
import {
  lineAmountMinor,
  roundBps,
  computeTotals,
  formatFixedDecimal,
  MoneyRangeError,
  MAX_SAFE_MINOR
} from '../../src/lib/money/money.js';

describe('money arithmetic', () => {
  it('line amounts at every half-unit boundary', () => {
    expect(lineAmountMinor(3600, 10000)).toBe(10000);
    expect(lineAmountMinor(1800, 1)).toBe(1);
    expect(lineAmountMinor(1799, 1)).toBe(0);
    expect(lineAmountMinor(1800, 3)).toBe(2);
    expect(lineAmountMinor(0, 10000)).toBe(0);
    expect(lineAmountMinor(1, 10000)).toBe(3);
    expect(lineAmountMinor(86400, 1000000)).toBe(24000000);
  });

  it('uses BigInt for products beyond 2^53-1', () => {
    expect(lineAmountMinor(2 ** 34, 2 ** 30)).toBe(5124095576030431);
  });

  it('rejects out-of-range results', () => {
    expect(() => lineAmountMinor(2 ** 40, 2 ** 30)).toThrow(MoneyRangeError);
  });

  it('rejects negative seconds or rates', () => {
    expect(() => lineAmountMinor(-1, 100)).toThrow();
    expect(() => lineAmountMinor(10, -1)).toThrow();
  });

  it('bps rounding is half-up and symmetric for negatives', () => {
    expect(roundBps(1, 5000)).toBe(1);
    expect(roundBps(3, 5000)).toBe(2);
    expect(roundBps(-3, 5000)).toBe(-2);
    expect(roundBps(10000, 5000)).toBe(5000);
    expect(roundBps(12345, 1250)).toBe(1543);
  });

  it('totals: discount clamp and non-compounding taxes', () => {
    const totals = computeTotals([10000, 2500], 1000, [2000, 500]);
    expect(totals).toEqual({
      subtotalMinor: 12500,
      discountMinor: 1250,
      taxableBaseMinor: 11250,
      taxes: [
        { bps: 2000, amountMinor: 2250 },
        { bps: 500, amountMinor: 563 }
      ],
      totalMinor: 14063
    });
    const clamped = computeTotals([1000], 10000, []);
    expect(clamped.totalMinor).toBe(0);
  });

  it('credit notes round symmetrically', () => {
    const credit = computeTotals([-5000], 1000, [2000]);
    expect(credit.discountMinor).toBe(-500);
    expect(credit.taxes[0].amountMinor).toBe(-900);
    expect(credit.totalMinor).toBe(-5400);
  });

  it('fixed-decimal strings are locale-independent', () => {
    expect(formatFixedDecimal(12345, 2)).toBe('123.45');
    expect(formatFixedDecimal(-5, 2)).toBe('-0.05');
    expect(formatFixedDecimal(7, 0)).toBe('7');
    expect(formatFixedDecimal(-7, 0)).toBe('-7');
    expect(formatFixedDecimal(5, 3)).toBe('0.005');
    expect(formatFixedDecimal(0, 2)).toBe('0.00');
    expect(formatFixedDecimal(-100, 2)).toBe('-1.00');
    expect(formatFixedDecimal(0, 0)).toBe('0');
  });

  it('safe range is 2^53-1 minor units', () => {
    expect(MAX_SAFE_MINOR).toBe(2 ** 53 - 1);
  });
});
