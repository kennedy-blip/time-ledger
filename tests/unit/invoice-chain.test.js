import { describe, it, expect } from 'vitest';
import { canonicalJson, validateIntegerOnly } from '../../src/lib/invoice/canonical.js';
import { chainRecord, recordHash, verifyChain, GENESIS_PREV_HASH, appendChain } from '../../src/lib/invoice/chain.js';
import { formatInvoiceNumber, parseInvoiceNumber } from '../../src/lib/invoice/numbering.js';
import { buildInvoiceHtml, escapeHtml } from '../../src/lib/invoice/printHtml.js';

describe('canonical JSON', () => {
  it('sorts keys by UTF-16 code unit', () => {
    expect(canonicalJson({ b: 1, a: 2 })).toBe('{"a":2,"b":1}');
    expect(canonicalJson({ z: { y: 1, x: [3, 2] }, a: null })).toBe('{"a":null,"z":{"x":[3,2],"y":1}}');
  });

  it('escapes control chars, quotes and non-ASCII as lowercase \\uXXXX per UTF-16 unit', () => {
    expect(canonicalJson({ s: 'a"b\\c' })).toBe('{"s":"a\\"b\\\\c"}');
    expect(canonicalJson({ s: '\u0000\u000a\u001f' })).toBe('{"s":"\\u0000\\u000a\\u001f"}');
    expect(canonicalJson({ s: '\u00e9\u00fc' })).toBe('{"s":"\\u00e9\\u00fc"}');
    expect(canonicalJson({ s: '\ud834\udd1e' })).toBe('{"s":"\\ud834\\udd1e"}');
    expect(canonicalJson({ s: '\u007f' })).toBe('{"s":"\\u007f"}');
    expect(canonicalJson({ s: 'a b' })).toBe('{"s":"a b"}');
  });

  it('rejects floats', () => {
    expect(() => canonicalJson({ x: 1.5 })).toThrow();
    expect(() => validateIntegerOnly({ deep: { x: 1.5 } })).toThrow();
    expect(() => validateIntegerOnly({ ok: [1, 2, 3] })).not.toThrow();
  });
});

describe('invoice hash chain', () => {
  it('produces the golden genesis and second hashes', async () => {
    const r1 = await chainRecord(
      { sequence: 1, invoiceNumber: 'INV-0001', issuedAtSec: 1000000, totalMinor: 12500, currency: 'USD' },
      null
    );
    expect(r1.prevHash).toBe(GENESIS_PREV_HASH);
    expect(r1.recordHash).toBe('038ffc1cef20309c113b5ba7324c31acf6dd560346c795b566b1de195df8c440');
    const r2 = await chainRecord(
      { sequence: 2, invoiceNumber: 'INV-0002', issuedAtSec: 2000000, totalMinor: -5400, currency: 'KES' },
      r1.recordHash
    );
    expect(r2.recordHash).toBe('66a06e43480aab9e337fa4700c1f250bead066fec54aa11003e3d39da36d6f31');
  });

  it('verifies continuity and detects tampering', async () => {
    const r1 = await chainRecord({ sequence: 1, totalMinor: 100 }, null);
    const r2 = await appendChain(r1, { sequence: 2, totalMinor: 200 });
    expect((await verifyChain([r1, r2])).valid).toBe(true);
    expect((await verifyChain([])).valid).toBe(true);

    const tampered = structuredClone(r2);
    tampered.totalMinor = 999;
    const res = await verifyChain([r1, tampered]);
    expect(res.valid).toBe(false);
    expect(res.brokenAtIndex).toBe(1);

    const prevTampered = structuredClone(r2);
    prevTampered.prevHash = '0'.repeat(63) + '1';
    expect((await verifyChain([r1, prevTampered])).brokenAtIndex).toBe(1);
  });

  it('recordHash excludes only the recordHash field', async () => {
    const rec = { a: 1, prevHash: GENESIS_PREV_HASH, recordHash: 'zzz' };
    expect(await recordHash(rec)).toBe(await recordHash({ a: 1, prevHash: GENESIS_PREV_HASH }));
  });
});

describe('numbering', () => {
  it('formats {prefix}{counter} with zero padding width 4–8', () => {
    expect(formatInvoiceNumber('INV-', 7, 4)).toBe('INV-0007');
    expect(formatInvoiceNumber('', 123456, 8)).toBe('00123456');
    expect(() => formatInvoiceNumber('INV-', 1, 3)).toThrow();
    expect(() => formatInvoiceNumber('INV-', 1, 9)).toThrow();
    expect(() => formatInvoiceNumber('INV#', 1, 4)).toThrow();
    expect(() => formatInvoiceNumber('INV-', 0, 4)).toThrow();
  });

  it('parses numbers back', () => {
    expect(parseInvoiceNumber('INV-0042', 'INV-', 4)).toEqual({ prefix: 'INV-', counter: 42, width: 4 });
    expect(parseInvoiceNumber('OTHER-0042', 'INV-', 4)).toBeNull();
    expect(parseInvoiceNumber('INV-42', 'INV-', 4)).toBeNull();
  });
});

describe('print HTML', () => {
  it('escapes all interpolated text', () => {
    expect(escapeHtml('<script>"x"&\'y\'</script>')).toBe('&lt;script&gt;&quot;x&quot;&amp;&#39;y&#39;&lt;/script&gt;');
    const html = buildInvoiceHtml(
      {
        status: 'draft',
        number: null,
        currency: 'USD',
        lines: [
          { description: '<b>evil</b>', day: '2024-01-01', billedSeconds: 60, rateMinorPerHour: 100, amountMinor: 100 }
        ],
        totals: { subtotalMinor: 100, discountMinor: 0, taxes: [], totalMinor: 100 }
      },
      { name: 'A & B <C>' }
    );
    expect(html).not.toContain('<b>evil</b>');
    expect(html).toContain('&lt;b&gt;evil&lt;/b&gt;');
    expect(html).toContain('A &amp; B &lt;C&gt;');
    expect(html).toContain('does not provide tax advice');
    expect(html).toContain('browser or system print dialog');
  });
});
