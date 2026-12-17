/**
 * csv.js — RFC 4180 reader/writer with spreadsheet-injection protection.
 * Mirror of tools/time_ledger_core/csv_safety.py.
 *
 * Writer: fields containing , " CR or LF are quoted; quotes doubled. Text
 * cells beginning with '=', '+', '-', '@', tab or CR are prefixed with a
 * single quote (documented side effect: literal negative numbers too).
 * Reader: CRLF/LF/CR terminators, embedded newlines in quoted fields,
 * doubled quotes. Malformed rows are reported, never thrown.
 */

export const INJECTION_PREFIXES = ['=', '+', '-', '@', '\t', '\r'];

/**
 * @param {string} value
 */
export function needsInjectionGuard(value) {
  return INJECTION_PREFIXES.some((p) => value.startsWith(p));
}

/**
 * @param {unknown} value
 * @returns {string}
 */
export function escapeCsvCell(value) {
  if (value === null || value === undefined) return '';
  let s = String(value);
  if (needsInjectionGuard(s)) s = "'" + s;
  if (/[",\r\n]/.test(s)) return '"' + s.replaceAll('"', '""') + '"';
  return s;
}

/**
 * @param {Array<Array<unknown>>} rows
 * @param {Array<unknown>|null} header
 * @returns {string}
 */
export function writeCsv(rows, header = null) {
  const outLines = [];
  if (header) outLines.push(header.map(escapeCsvCell).join(','));
  for (const row of rows) outLines.push(row.map(escapeCsvCell).join(','));
  return outLines.join('\r\n') + '\r\n';
}

/**
 * @param {string} text
 * @returns {{rows: string[][], errors: Array<{row:number,column:number,message:string}>}}
 */
export function parseCsv(text) {
  const rows = [];
  const errors = [];
  let src = String(text);
  if (src.startsWith('\ufeff')) src = src.slice(1);
  let row = [];
  let field = [];
  let inQuotes = false;
  let fieldHadQuotes = false;
  let i = 0;
  let rowNo = 1;
  let colNo = 1;
  const n = src.length;
  while (i < n) {
    const ch = src[i];
    if (inQuotes) {
      if (ch === '"') {
        if (i + 1 < n && src[i + 1] === '"') {
          field.push('"');
          i += 2;
          continue;
        }
        inQuotes = false;
        i += 1;
        continue;
      }
      field.push(ch);
      i += 1;
      continue;
    }
    if (ch === '"') {
      if (field.length > 0) errors.push({ row: rowNo, column: colNo, message: 'quote in unquoted field' });
      inQuotes = true;
      fieldHadQuotes = true;
      i += 1;
      continue;
    }
    if (ch === ',') {
      row.push(field.join(''));
      field = [];
      fieldHadQuotes = false;
      colNo += 1;
      i += 1;
      continue;
    }
    if (ch === '\r' || ch === '\n') {
      if (ch === '\r' && i + 1 < n && src[i + 1] === '\n') i += 2;
      else i += 1;
      row.push(field.join(''));
      field = [];
      fieldHadQuotes = false;
      if (row.length === 1 && row[0] === '' && i >= n) {
        row = [];
      } else {
        rows.push(row);
      }
      row = [];
      colNo = 1;
      rowNo += 1;
      continue;
    }
    if (fieldHadQuotes) {
      errors.push({ row: rowNo, column: colNo, message: 'text after closing quote' });
      fieldHadQuotes = false;
    }
    field.push(ch);
    i += 1;
  }
  if (inQuotes) errors.push({ row: rowNo, column: colNo, message: 'unterminated quoted field' });
  if (field.length > 0 || row.length > 0) {
    row.push(field.join(''));
    rows.push(row);
  }
  return { rows, errors };
}
