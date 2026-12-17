/**
 * exporter.js — export orchestration for entries CSV (RFC 4180 with
 * injection protection), workspace JSON, and calendar ICS (RFC 5545).
 * Format honesty: no XLSX, ODS or app-generated PDF; no import/export of
 * other time-tracking, accounting or payroll products in 1.0.0.
 */

import { writeCsv, parseCsv } from '../csv/csv.js';
import { buildIcs } from '../ics/ics.js';
import { liveEntries } from './entries.js';

export function entriesToCsv(entries) {
  const live = liveEntries(entries);
  return writeCsv(
    live.map((e) => [
      new Date(e.startUtcSec * 1000).toISOString(),
      new Date(e.endUtcSec * 1000).toISOString(),
      e.description ?? '',
      e.clientId ?? '',
      e.projectId ?? '',
      (e.tags ?? []).join(';'),
      e.billable ? 'yes' : 'no'
    ]),
    ['start', 'end', 'description', 'clientId', 'projectId', 'tags', 'billable']
  );
}

export function entriesToIcs(entries) {
  const live = liveEntries(entries);
  return buildIcs(
    live.map((e) => ({
      id: e.id,
      startSec: e.startUtcSec,
      endSec: e.endUtcSec,
      description: e.description ?? '',
      summary: e.description ?? '',
      dtstampSec: e.startUtcSec
    }))
  );
}

export function workspaceToJson(dump) {
  return JSON.stringify({ format: 'time-ledger-workspace', version: 1, ...dump }, null, 2);
}

export const IMPORT_LIMIT_BYTES = 10 * 1024 * 1024;

/**
 * Parse a CSV time-entry import with preview: row counts, per-row errors.
 * Columns: start, end (ISO 8601 with explicit offset), description,
 * client, project, tags, billable. Overlaps are reported, not rejected.
 */
export function parseEntriesCsv(text) {
  if (text.length > IMPORT_LIMIT_BYTES) {
    throw new Error(`import exceeds the ${IMPORT_LIMIT_BYTES / 1024 / 1024} MB limit`);
  }
  const { rows, errors } = parseCsv(text);
  const perRowErrors = [...errors.map((e) => ({ row: e.row, message: e.message }))];
  const out = [];
  let skipped = 0;
  rows.forEach((row, i) => {
    if (i === 0 && row[0]?.toLowerCase() === 'start') return; // header
    const [start, end, description, client, project, tags, billable] = row;
    const startMs = Date.parse(start);
    const endMs = Date.parse(end);
    if (!Number.isFinite(startMs) || !Number.isFinite(endMs)) {
      perRowErrors.push({ row: i + 1, message: `unparseable start/end: ${start} / ${end}` });
      skipped += 1;
      return;
    }
    if (!/[Zz]|[+-]\d{2}:\d{2}$/.test(start) || !/[Zz]|[+-]\d{2}:\d{2}$/.test(end)) {
      perRowErrors.push({ row: i + 1, message: 'start/end must be ISO 8601 with explicit offset' });
      skipped += 1;
      return;
    }
    const startUtcSec = Math.floor(startMs / 1000);
    const endUtcSec = Math.floor(endMs / 1000);
    if (endUtcSec <= startUtcSec) {
      perRowErrors.push({ row: i + 1, message: 'end must be after start' });
      skipped += 1;
      return;
    }
    out.push({
      description: description ?? '',
      startUtcSec,
      endUtcSec,
      clientName: client ?? '',
      projectName: project ?? '',
      tags: (tags ?? '')
        .split(/[;,]/)
        .map((t) => t.trim())
        .filter(Boolean),
      billable: (billable ?? '').toLowerCase() === 'yes'
    });
  });

  // Overlaps are reported, not rejected.
  const overlaps = [];
  for (let i = 0; i < out.length; i++) {
    for (let j = i + 1; j < out.length; j++) {
      const a = out[i];
      const b = out[j];
      if (a.startUtcSec < b.endUtcSec && b.startUtcSec < a.endUtcSec) {
        overlaps.push([i + 1, j + 1]);
      }
    }
  }

  return {
    rows: out,
    rowCount: out.length,
    skipped,
    errors: perRowErrors,
    overlaps
  };
}

/** Trigger a browser download (web fallback; native uses SAF). */
export function downloadText(text, filename, mime) {
  const blob = new Blob([text], { type: mime });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
}
