/**
 * ics.js — RFC 5545 iCalendar writer.
 * Mirror of tools/time_ledger_core/ics.py.
 *
 * Text escaping: \ ; , and newlines. 75-octet line folding (UTF-8 safe —
 * never splits a multi-octet character). Continuation lines start with one
 * space. UID values are `<entryId>@time-ledger.local`. DTSTART/DTEND in UTC.
 */

export const PRODUCT_ID = '-//TIME-LEDGER//EN';
export const CAL_VERSION = '2.0';

/**
 * RFC 5545 §3.3.11 text escaping.
 * @param {string} value
 */
export function escapeText(value) {
  let out = '';
  for (const ch of String(value)) {
    if (ch === '\\') out += '\\\\';
    else if (ch === ';') out += '\\;';
    else if (ch === ',') out += '\\,';
    else if (ch === '\r' || ch === '\n') out += '\\n';
    else out += ch;
  }
  return out;
}

/**
 * Fold one content line to <= 75 octets per physical line (UTF-8 safe).
 * @param {string} line
 * @returns {string[]}
 */
export function foldLine(line) {
  const raw = new TextEncoder().encode(line);
  if (raw.length <= 75) return [line];
  const parts = [];
  let limit = 75;
  let idx = 0;
  let first = true;
  while (idx < raw.length) {
    let end = Math.min(idx + limit, raw.length);
    while (end > idx && end < raw.length && (raw[end] & 0xc0) === 0x80) end -= 1;
    const chunk = new TextDecoder().decode(raw.slice(idx, end));
    parts.push(first ? chunk : ' ' + chunk);
    first = false;
    idx = end;
    limit = 74;
  }
  return parts;
}

/**
 * Basic UTC timestamp YYYYMMDDTHHMMSSZ from integer UTC seconds.
 * @param {number} utcSeconds
 */
export function formatUtc(utcSeconds) {
  const d = new Date(Number(utcSeconds) * 1000);
  const p = (n) => String(n).padStart(2, '0');
  return (
    `${d.getUTCFullYear()}${p(d.getUTCMonth() + 1)}${p(d.getUTCDate())}` +
    `T${p(d.getUTCHours())}${p(d.getUTCMinutes())}${p(d.getUTCSeconds())}Z`
  );
}

/**
 * Build a full VCALENDAR document for a list of entry events.
 * @param {Array<{id:string,startSec:number,endSec:number,description?:string,summary?:string,dtstampSec?:number}>} events
 * @returns {string}
 */
export function buildIcs(events) {
  const lines = ['BEGIN:VCALENDAR', `VERSION:${CAL_VERSION}`, `PRODID:${PRODUCT_ID}`, 'CALSCALE:GREGORIAN'];
  for (const ev of events) {
    const uid = `${ev.id}@time-ledger.local`;
    const summary = escapeText(ev.summary || ev.description || '(no description)');
    const description = escapeText(ev.description || '');
    lines.push('BEGIN:VEVENT');
    lines.push(`UID:${uid}`);
    lines.push(`DTSTAMP:${formatUtc(ev.dtstampSec ?? ev.startSec)}`);
    lines.push(`DTSTART:${formatUtc(ev.startSec)}`);
    lines.push(`DTEND:${formatUtc(ev.endSec)}`);
    lines.push(`SUMMARY:${summary}`);
    lines.push(`DESCRIPTION:${description}`);
    lines.push('END:VEVENT');
  }
  lines.push('END:VCALENDAR');

  const folded = [];
  for (const line of lines) folded.push(...foldLine(line));
  return folded.join('\r\n') + '\r\n';
}
