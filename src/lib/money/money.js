/**
 * money.js — integer-only minor-unit arithmetic.
 * Mirror of tools/time_ledger_core/money.py.
 *
 * BigInt is used for every product that can exceed 2^53 - 1; results are
 * range-checked before conversion back to Number.
 */

export const MAX_SAFE_MINOR = Number.MAX_SAFE_INTEGER; // 2^53 - 1

export class MoneyRangeError extends Error {
  constructor(message) {
    super(message);
    this.name = 'MoneyRangeError';
  }
}

/**
 * @param {bigint|number} x
 * @param {string} what
 */
function checkSafe(x, what = 'amount') {
  const big = typeof x === 'bigint' ? x : BigInt(Math.trunc(Number(x)));
  const limit = BigInt(MAX_SAFE_MINOR);
  if (big > limit || big < -limit) {
    throw new MoneyRangeError(`${what} ${big} exceeds the safe range |x| <= ${MAX_SAFE_MINOR} minor units`);
  }
  return Number(big);
}

/**
 * Line amount in minor units for seconds >= 0 and rate >= 0:
 *   amount = (seconds * rate + 1800) div 3600
 * @param {number} seconds @param {number} rateMinorPerHour
 */
export function lineAmountMinor(seconds, rateMinorPerHour) {
  const s = Number(seconds);
  const r = Number(rateMinorPerHour);
  if (!Number.isInteger(s) || s < 0) throw new Error('seconds must be >= 0');
  if (!Number.isInteger(r) || r < 0) throw new Error('rate_minor_per_hour must be >= 0');
  const amount = (BigInt(s) * BigInt(r) + 1800n) / 3600n; // floor division, non-negative
  return checkSafe(amount, 'line amount');
}

/**
 * Basis-point rounding, half-up, symmetric for negative bases:
 * non-negative: (base * bps + 5000) div 10000
 * negative:     -(((-base) * bps + 5000) div 10000)
 * @param {number} baseMinor @param {number} bps
 */
export function roundBps(baseMinor, bps) {
  const base = BigInt(Math.trunc(Number(baseMinor)));
  const b = Number(bps);
  if (!Number.isInteger(b) || b < 0) throw new Error('bps must be >= 0');
  const bigB = BigInt(b);
  let value;
  if (base >= 0n) {
    value = (base * bigB + 5000n) / 10000n;
  } else {
    value = -((-base * bigB + 5000n) / 10000n);
  }
  return checkSafe(value, 'rounded amount');
}

/**
 * Totals: subtotal = Σ lines; discount = clamp(roundBps(subtotal, discountBps))
 * so the discounted subtotal is never negative-positive-flipped;
 * tax_i = roundBps(taxableBase, bps_i) (non-compounding);
 * total = taxableBase + Σ tax_i.
 *
 * @param {number[]} lineAmounts
 * @param {number} discountBps
 * @param {number[]} taxBpsList up to two tax lines enforced by the invoice layer
 */
export function computeTotals(lineAmounts, discountBps, taxBpsList) {
  const amounts = lineAmounts.map((a) => checkSafe(BigInt(Math.trunc(Number(a))), 'line amount'));
  let subtotalBig = 0n;
  for (const a of amounts) subtotalBig += BigInt(a);
  checkSafe(subtotalBig, 'subtotal');
  let discount = roundBps(Number(subtotalBig), discountBps);
  const subtotal = Number(subtotalBig);
  if (subtotal >= 0) {
    if (discount > subtotal) discount = subtotal;
  } else {
    if (discount < subtotal) discount = subtotal;
  }
  const taxableBase = subtotal - discount;
  const taxes = [];
  for (const bps of taxBpsList) {
    const tax = roundBps(taxableBase, bps);
    taxes.push({ bps: Number(bps), amountMinor: tax });
    checkSafe(BigInt(tax), 'tax');
  }
  const total = taxableBase + taxes.reduce((a, t) => a + t.amountMinor, 0);
  checkSafe(BigInt(total), 'total');
  return {
    subtotalMinor: subtotal,
    discountMinor: discount,
    taxableBaseMinor: taxableBase,
    taxes,
    totalMinor: total
  };
}

/**
 * Locale-independent fixed-decimal string.
 * sign + integer part + decimal point + fractional digits equal to the
 * currency exponent (no decimal point when exponent is 0), zero-padded.
 * @param {number} minor @param {number} exponent
 */
export function formatFixedDecimal(minor, exponent) {
  const value = Math.trunc(Number(minor));
  const exp = Number(exponent);
  if (!Number.isInteger(exp) || exp < 0) throw new Error('exponent must be >= 0');
  const sign = value < 0 ? '-' : '';
  let digits = String(Math.abs(value));
  if (exp === 0) return sign + digits;
  if (digits.length <= exp) digits = digits.padStart(exp + 1, '0');
  const intPart = digits.slice(0, digits.length - exp);
  const fracPart = digits.slice(digits.length - exp);
  return `${sign}${intPart}.${fracPart}`;
}
