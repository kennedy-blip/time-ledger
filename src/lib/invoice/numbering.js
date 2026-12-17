/**
 * numbering.js — invoice numbering: template {prefix}{counter} with a
 * zero-padded counter (width 4–8). Drafts have no number. Numbers are never
 * reused; deleting a draft never frees a number.
 */

export const MIN_WIDTH = 4;
export const MAX_WIDTH = 8;

/**
 * @param {string} prefix
 * @param {number} counter integer >= 1
 * @param {number} width 4..8
 */
export function formatInvoiceNumber(prefix, counter, width) {
  const c = Number(counter);
  const w = Number(width);
  if (!Number.isInteger(c) || c < 1) throw new Error('counter must be an integer >= 1');
  if (!Number.isInteger(w) || w < MIN_WIDTH || w > MAX_WIDTH) {
    throw new Error(`width must be an integer between ${MIN_WIDTH} and ${MAX_WIDTH}`);
  }
  if (!/^[A-Za-z0-9._-]*$/.test(prefix ?? '')) {
    throw new Error('prefix may only contain letters, digits, dot, underscore and dash');
  }
  return `${prefix}${String(c).padStart(w, '0')}`;
}

/**
 * Parse a number back into {prefix, counter} using the known prefix and width.
 * Used by importers; returns null when the number does not match the template.
 */
export function parseInvoiceNumber(number, prefix, width) {
  const n = String(number ?? '');
  const p = String(prefix ?? '');
  if (!n.startsWith(p)) return null;
  const digits = n.slice(p.length);
  const w = Number(width);
  if (digits.length !== w || !/^\d+$/.test(digits)) return null;
  const counter = Number(digits);
  if (counter < 1) return null;
  return { prefix: p, counter, width: w };
}
