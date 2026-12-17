/**
 * canonical.js — deterministic canonical JSON for the invoice hash chain.
 * Mirror of tools/time_ledger_core/invoice_chain.py.
 *
 * Rules:
 *  - object keys sorted lexicographically by UTF-16 code unit
 *  - integers only (floats rejected)
 *  - strings: '"' -> '\"', '\' -> '\\', every UTF-16 code unit outside
 *    0x20..0x7E -> '\uXXXX' lowercase hex (per UTF-16 code unit)
 *  - arrays keep order; no insignificant whitespace
 */

/**
 * @param {unknown} value
 * @returns {string}
 */
export function canonicalJson(value) {
  return encode(value);
}

function encode(value) {
  if (value === null) return 'null';
  if (value === true) return 'true';
  if (value === false) return 'false';
  if (typeof value === 'number') {
    if (!Number.isInteger(value)) throw new Error('canonical JSON requires integer numbers only');
    return String(value);
  }
  if (typeof value === 'bigint') return String(value);
  if (typeof value === 'string') return encodeString(value);
  if (Array.isArray(value)) return '[' + value.map(encode).join(',') + ']';
  if (typeof value === 'object') {
    const keys = Object.keys(value).sort();
    const parts = keys.map((k) => encodeString(k) + ':' + encode(value[k]));
    return '{' + parts.join(',') + '}';
  }
  throw new Error(`unsupported type for canonical JSON: ${typeof value}`);
}

function encodeString(s) {
  let out = '"';
  for (let i = 0; i < s.length; i++) {
    const cc = s.charCodeAt(i);
    const ch = s[i];
    if (ch === '"') out += '\\"';
    else if (ch === '\\') out += '\\\\';
    else if (cc >= 0x20 && cc <= 0x7e) out += ch;
    else out += '\\u' + cc.toString(16).padStart(4, '0');
  }
  return out + '"';
}

/**
 * Walk a structure and reject non-integer numbers.
 * @param {unknown} value
 * @param {string} path
 */
export function validateIntegerOnly(value, path = '$') {
  if (typeof value === 'number' && !Number.isInteger(value)) {
    throw new Error(`non-integer number at ${path}`);
  }
  if (Array.isArray(value)) {
    value.forEach((v, i) => validateIntegerOnly(v, `${path}[${i}]`));
  } else if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) validateIntegerOnly(v, `${path}.${k}`);
  }
}
