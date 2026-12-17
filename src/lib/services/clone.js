/**
 * clone.js — convert Svelte $state proxies into plain, structured-cloneable
 * data. IndexedDB `put` and Worker `postMessage` both use the structured clone
 * algorithm, which REJECTS Proxies ("could not be cloned"). Everything in the
 * vault is JSON-safe (numbers, strings, booleans, null, arrays, plain objects),
 * so a JSON round-trip is exact for our records.
 */

/**
 * @template T
 * @param {T} value
 * @returns {T} a plain deep copy with no reactive proxies
 */
export function plain(value) {
  return JSON.parse(JSON.stringify(value ?? null));
}
