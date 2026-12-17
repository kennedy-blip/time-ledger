/**
 * crypto.js — encrypted sync envelopes (spec 6.3).
 *
 * - AES-256-GCM per operation payload, fresh random 12-byte IV per envelope.
 * - Key derivation: PBKDF2-SHA-256, random 16-byte salt, 600,000 iterations,
 *   kdfVersion: 1.
 * - Authenticated associated data: workspaceId + operationId + kdfVersion.
 * - The passphrase is never logged or sent to the server.
 * - The sync handoff JSON carries endpoint, workspaceId, salt and kdfVersion
 *   only — never the passphrase or bearer token.
 */

import { canonicalJson } from '../invoice/canonical.js';

export const KDF_VERSION = 1;
export const PBKDF2_ITERATIONS = 600000;
export const SALT_BYTES = 16;
export const IV_BYTES = 12;

/**
 * @param {string} passphrase
 * @param {Uint8Array} salt
 * @returns {Promise<CryptoKey>} AES-GCM key
 */
export async function deriveKey(passphrase, salt) {
  const baseKey = await crypto.subtle.importKey('raw', new TextEncoder().encode(String(passphrase)), 'PBKDF2', false, [
    'deriveKey'
  ]);
  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      hash: 'SHA-256',
      salt,
      iterations: PBKDF2_ITERATIONS
    },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

/**
 * Associated data for an envelope: canonical JSON of
 * { workspaceId, operationId, kdfVersion }.
 */
export function envelopeAad(workspaceId, operationId, kdfVersion = KDF_VERSION) {
  return new TextEncoder().encode(
    canonicalJson({
      workspaceId: String(workspaceId),
      operationId: String(operationId),
      kdfVersion: Number(kdfVersion)
    })
  );
}

/**
 * Encrypt one operation payload into an envelope.
 * @returns {{operationId: string, workspaceId: string, kdfVersion: number, createdAtMs: number, iv: string, payload: string}}
 */
export async function encryptPayload(key, workspaceId, operationId, plaintext, ivBytes, createdAtMs) {
  const iv = ivBytes ?? crypto.getRandomValues(new Uint8Array(IV_BYTES));
  const aad = envelopeAad(workspaceId, operationId);
  const ciphertext = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv, additionalData: aad },
    key,
    new TextEncoder().encode(String(plaintext))
  );
  return {
    operationId: String(operationId),
    workspaceId: String(workspaceId),
    kdfVersion: KDF_VERSION,
    createdAtMs: Number(createdAtMs),
    iv: bytesToBase64(iv),
    payload: bytesToBase64(new Uint8Array(ciphertext))
  };
}

/**
 * Decrypt an envelope payload. Throws on authentication failure.
 */
export async function decryptPayload(key, envelope) {
  const iv = base64ToBytes(envelope.iv);
  const aad = envelopeAad(envelope.workspaceId, envelope.operationId, envelope.kdfVersion);
  const plaintext = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv, additionalData: aad },
    key,
    base64ToBytes(envelope.payload)
  );
  return new TextDecoder().decode(plaintext);
}

export function bytesToBase64(bytes) {
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
}

export function base64ToBytes(b64) {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

/**
 * Build the sync handoff JSON (shareable): endpoint, workspaceId, KDF salt
 * and version. Never the passphrase or bearer token.
 */
export function buildHandoff({ endpoint, workspaceId, salt, kdfVersion = KDF_VERSION }) {
  return {
    format: 'time-ledger-sync-handoff',
    version: 1,
    endpoint: String(endpoint),
    workspaceId: String(workspaceId),
    kdf: {
      name: 'PBKDF2-SHA-256',
      iterations: PBKDF2_ITERATIONS,
      salt: bytesToBase64(salt),
      kdfVersion: Number(kdfVersion)
    }
  };
}
