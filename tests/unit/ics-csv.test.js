import { describe, it, expect } from 'vitest';
import { escapeText, foldLine, formatUtc, buildIcs } from '../../src/lib/ics/ics.js';
import { escapeCsvCell, writeCsv, parseCsv, needsInjectionGuard } from '../../src/lib/csv/csv.js';

describe('ICS writer', () => {
  it('escapes , ; \\ and newlines per RFC 5545', () => {
    expect(escapeText('a,b;c\\d')).toBe('a\\,b\\;c\\\\d');
    // CR and LF each become \n, so "b\r\nc" is "b\n\nc"
    expect(escapeText('a\nb\r\nc')).toBe('a\\nb\\n\\nc');
    expect(escapeText('a\nb')).toBe('a\\nb');
  });

  it('folds at 75 octets without splitting UTF-8 characters', () => {
    const ascii = 'X'.repeat(77) + 'YYYYY';
    const folded = foldLine(ascii);
    expect(folded[0]).toBe('X'.repeat(75));
    expect(folded[1]).toBe(' XXYYYYY');
    for (const line of folded) {
      expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75);
    }
    const utf8 = '\u00e9'.repeat(50);
    const parts = foldLine(utf8);
    expect(new TextEncoder().encode(parts[0]).length).toBe(74);
    expect(parts.length).toBe(2);
  });

  it('formats UTC basic timestamps', () => {
    expect(formatUtc(0)).toBe('19700101T000000Z');
    expect(formatUtc(1700000000)).toBe('20231114T221320Z');
  });

  it('builds a calendar with proper UIDs and CRLF endings', () => {
    const out = buildIcs([
      { id: 'e-1', startSec: 0, endSec: 3600, description: 'Design, review; final', dtstampSec: 0 }
    ]);
    expect(out).toContain('UID:e-1@time-ledger.local');
    expect(out).toContain('DTSTART:19700101T000000Z');
    expect(out).toContain('DTEND:19700101T010000Z');
    expect(out).toContain('SUMMARY:Design\\, review\\; final');
    expect(out.startsWith('BEGIN:VCALENDAR\r\n')).toBe(true);
    expect(out.endsWith('END:VCALENDAR\r\n')).toBe(true);
  });
});

describe('CSV reader/writer', () => {
  it('protects against spreadsheet injection', () => {
    expect(needsInjectionGuard('=SUM(A1)')).toBe(true);
    expect(escapeCsvCell('=SUM(A1)')).toBe("'=SUM(A1)");
    expect(escapeCsvCell('+cmd')).toBe("'+cmd");
    expect(escapeCsvCell('-5')).toBe("'-5");
    expect(escapeCsvCell('@SUM(A1)')).toBe("'@SUM(A1)");
    expect(escapeCsvCell('\tcmd')).toBe("'\tcmd");
  });

  it('quotes per RFC 4180 and doubles quotes', () => {
    expect(escapeCsvCell('a,b')).toBe('"a,b"');
    expect(escapeCsvCell('he said "hi"')).toBe('"he said ""hi"""');
    expect(escapeCsvCell('line1\nline2')).toBe('"line1\nline2"');
    expect(escapeCsvCell('plain text')).toBe('plain text');
  });

  it('writes rows with CRLF endings', () => {
    const csv = writeCsv([['2024-01-01', '=hack', 'a,b']], ['start', 'description', 'amount']);
    expect(csv).toBe('start,description,amount\r\n2024-01-01,\'=hack,"a,b"\r\n');
  });

  it('parses quoted newlines, doubled quotes and reports malformed rows', () => {
    const ok = parseCsv('a,"b\nc",d\r\ne,f,g\r\n');
    expect(ok.rows).toEqual([
      ['a', 'b\nc', 'd'],
      ['e', 'f', 'g']
    ]);
    expect(ok.errors).toEqual([]);

    const quotes = parseCsv('"he said ""hi""",x\r\n');
    expect(quotes.rows).toEqual([['he said "hi"', 'x']]);

    const bad = parseCsv('a,"unclosed\r\n');
    expect(bad.errors).toEqual([{ row: 1, column: 2, message: 'unterminated quoted field' }]);

    const lf = parseCsv('a,b\nc,d\n');
    expect(lf.rows).toEqual([
      ['a', 'b'],
      ['c', 'd']
    ]);
  });
});
