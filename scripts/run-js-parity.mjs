#!/usr/bin/env node
/**
 * run-js-parity.mjs — runs the pure ES2024 mirrors against the shared golden
 * vectors, compares every computed result with tests/fixtures/parity/
 * expected-output.json, and writes real counts into
 * src/generated/parity-report.json.
 *
 * Usage:
 *   node scripts/run-js-parity.mjs            # verify
 *   node scripts/run-js-parity.mjs --write    # regenerate expected-output.json
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import process from 'node:process';

import { durationSeconds, floorMsToSeconds } from '../src/lib/time/duration.js';
import {
  dayIndex,
  dayOfWeek,
  weekStartIndex,
  dateFromDayIndex,
  splitEntryAcrossLocalDays
} from '../src/lib/time/bucketing.js';
import { roundSeconds, roundEntries } from '../src/lib/time/rounding.js';
import {
  lineAmountMinor,
  roundBps,
  computeTotals,
  formatFixedDecimal,
  MoneyRangeError
} from '../src/lib/money/money.js';
import { findOverlaps, findInvalid, findGaps } from '../src/lib/time/overlap.js';
import { canonicalJson, validateIntegerOnly } from '../src/lib/invoice/canonical.js';
import { chainRecord, recordHash, verifyChain, GENESIS_PREV_HASH } from '../src/lib/invoice/chain.js';
import { escapeText, foldLine, formatUtc, buildIcs } from '../src/lib/ics/ics.js';
import { escapeCsvCell, writeCsv, parseCsv } from '../src/lib/csv/csv.js';
import { validateBatch, normalizeLimit, normalizeCursor, RelayStoreMirror } from '../src/lib/sync/relayProtocol.js';

const FIXTURES = join(process.cwd(), 'tests', 'fixtures', 'parity');
const DOMAINS = {
  duration: 'duration-golden-vectors.json',
  rounding: 'rounding-golden-vectors.json',
  money: 'money-golden-vectors.json',
  overlap: 'overlap-golden-vectors.json',
  invoiceChain: 'invoice-chain-golden-vectors.json',
  icsCsv: 'ics-csv-golden-vectors.json',
  sync: 'sync-golden-vectors.json'
};

function expandRepeats(value) {
  if (Array.isArray(value)) return value.map(expandRepeats);
  if (value && typeof value === 'object') {
    if ('$repeat' in value && typeof value.count === 'number') {
      const base = expandRepeats(value.$repeat);
      const count = value.count;
      if (typeof base === 'string') return base.repeat(count);
      return Array.from({ length: count }, () => base);
    }
    const out = {};
    for (const [k, v] of Object.entries(value)) out[k] = expandRepeats(v);
    return out;
  }
  return value;
}

function canonicalCompare(a, b) {
  return canonicalJson(normalize(a)) === canonicalJson(normalize(b));
}

function normalize(v) {
  if (Array.isArray(v)) return v.map(normalize);
  if (v && typeof v === 'object') {
    const out = {};
    for (const k of Object.keys(v).sort()) out[k] = normalize(v[k]);
    return out;
  }
  return v;
}

function computeDuration(v) {
  const segs = splitEntryAcrossLocalDays(v.startUtcSec, v.endUtcSec, v.offsetMinutes);
  const idx = dayIndex(v.startUtcSec, v.offsetMinutes);
  return {
    durationSec: durationSeconds(v.startUtcSec, v.endUtcSec),
    segments: segs,
    startDayIndex: idx,
    startDayOfWeek: dayOfWeek(idx),
    weekStartDay: weekStartIndex(idx, v.weekStart),
    weekStartDate: dateFromDayIndex(weekStartIndex(idx, v.weekStart)),
    segmentDates: segs.map((s) => dateFromDayIndex(s.dayIndex))
  };
}

function computeRounding(v) {
  if (v.kind === 'single') {
    return { roundedSeconds: roundSeconds(v.seconds, v.rule, v.unitSeconds) };
  }
  return roundEntries(v.entries, v.rule, v.unitSeconds, v.scope);
}

function computeMoney(v) {
  try {
    switch (v.kind) {
      case 'line':
        return { amountMinor: lineAmountMinor(v.seconds, v.rateMinorPerHour) };
      case 'bps':
        return { roundedMinor: roundBps(v.baseMinor, v.bps) };
      case 'totals':
        return computeTotals(v.lineAmounts, v.discountBps, v.taxBpsList);
      case 'fixed':
        return { text: formatFixedDecimal(v.minor, v.exponent) };
      default:
        throw new Error(`unknown money vector kind ${v.kind}`);
    }
  } catch (e) {
    if (e instanceof MoneyRangeError) return { error: 'MoneyRangeError' };
    return { error: 'ValueError' };
  }
}

function computeOverlap(v) {
  const pairs = findOverlaps(v.entries);
  const inv = findInvalid(v.entries);
  const gaps = findGaps(v.entries, v.window[0], v.window[1], v.gapThresholdSec);
  return {
    overlaps: pairs.map((p) => [p.aId, p.bId]),
    invalid: inv.map((i) => [i.id, i.startSec, i.endSec]),
    gaps: gaps.map((g) => [g.startSec, g.endSec, g.seconds])
  };
}

async function computeInvoiceChain(v, builtRecords) {
  switch (v.kind) {
    case 'canonical': {
      try {
        validateIntegerOnly(v.value);
        return { json: canonicalJson(v.value) };
      } catch {
        return { error: 'ValueError' };
      }
    }
    case 'chain': {
      const rec = await chainRecord(v.fields, v.prevHash);
      builtRecords[v.name] = rec;
      return { recordHash: rec.recordHash };
    }
    case 'verify': {
      const records = v.records ?? (v.recordsRef ?? []).map((ref) => builtRecords[ref]);
      const res = await verifyChain(records);
      return { valid: res.valid, brokenAtIndex: res.brokenAtIndex, count: res.count };
    }
    case 'verify-tamper': {
      const records = (v.recordsRef ?? []).map((ref) => structuredClone(builtRecords[ref]));
      const t = v.tamper;
      records[t.index][t.field] = t.value;
      const res = await verifyChain(records);
      return { valid: res.valid, brokenAtIndex: res.brokenAtIndex, count: res.count };
    }
    default:
      throw new Error(`unknown invoiceChain vector kind ${v.kind}`);
  }
}

function computeIcsCsv(v) {
  switch (v.kind) {
    case 'ics-escape':
      return { text: escapeText(v.input) };
    case 'ics-fold':
      return { lines: foldLine(v.input) };
    case 'ics-utc':
      return { text: formatUtc(v.input) };
    case 'ics-build':
      return { text: buildIcs(v.events) };
    case 'csv-cell':
      return { text: escapeCsvCell(v.input) };
    case 'csv-write':
      return { text: writeCsv(v.rows, v.header) };
    case 'csv-parse':
      return parseCsv(v.input);
    default:
      throw new Error(`unknown icsCsv vector kind ${v.kind}`);
  }
}

function computeSync(v) {
  switch (v.kind) {
    case 'batch': {
      const workspaceId = v.workspaceId;
      const body = expandRepeats(v.body);
      const res = validateBatch(workspaceId, body);
      return { valid: res.valid, error: res.error, operationCount: res.operations.length };
    }
    case 'limits': {
      return v.cases.map((c) => ({
        limit: normalizeLimit(c.input),
        cursor: normalizeCursor(c.input)
      }));
    }
    case 'store': {
      const store = new RelayStoreMirror();
      const statuses = store.append(v.append).map((r) => r.status);
      const pages = v.pages.map((p) => {
        const res = store.page(p.after, p.limit);
        return {
          sequences: res.operations.map((o) => o.sequence),
          nextCursor: res.nextCursor,
          hasMore: res.hasMore
        };
      });
      return { statuses, count: store.ordered.length, pages };
    }
    default:
      throw new Error(`unknown sync vector kind ${v.kind}`);
  }
}

/** The shape compared against v.expect (store vectors compare head only). */
function comparableResult(domain, v, got) {
  if (domain === 'sync' && v.kind === 'store') {
    return { statuses: got.statuses, count: got.count };
  }
  return got;
}

const WRITE = process.argv.includes('--write');
const results = {};
let passed = 0;
let failed = 0;
const failures = [];

for (const [domain, file] of Object.entries(DOMAINS)) {
  const spec = JSON.parse(readFileSync(join(FIXTURES, file), 'utf8'));
  results[domain] = {};
  const builtRecords = {};
  for (const v of spec.vectors) {
    let got;
    switch (domain) {
      case 'duration':
        got = computeDuration(v);
        break;
      case 'rounding':
        got = computeRounding(v);
        break;
      case 'money':
        got = computeMoney(v);
        break;
      case 'overlap':
        got = computeOverlap(v);
        break;
      case 'invoiceChain':
        got = await computeInvoiceChain(v, builtRecords);
        break;
      case 'icsCsv':
        got = computeIcsCsv(v);
        break;
      case 'sync':
        got = computeSync(v);
        break;
      default:
        throw new Error(`unknown domain ${domain}`);
    }
    results[domain][v.name] = got;
    const ok = canonicalCompare(comparableResult(domain, v, got), v.expect ?? got);
    if (ok) passed += 1;
    else {
      failed += 1;
      failures.push({ domain, name: v.name, got, expect: v.expect });
    }
    // limit-cases vectors carry per-case expects
    if (domain === 'sync' && v.kind === 'limits') {
      const caseOk = v.cases.every((c, i) => got[i].limit === c.expectLimit && got[i].cursor === c.expectCursor);
      if (!caseOk) {
        failed += 1;
        passed -= 1;
        failures.push({ domain, name: v.name + '/cases', got, expect: v.cases });
      }
    }
    if (domain === 'sync' && v.kind === 'store') {
      const pageOk = v.pages.every((p, i) => canonicalCompare(got.pages[i], p.expect));
      const headOk = canonicalCompare({ statuses: got.statuses, count: got.count }, v.expect);
      if (!pageOk || !headOk) {
        failed += 1;
        passed -= 1;
        failures.push({ domain, name: v.name + '/pages', got, expect: v.expect });
      }
    }
  }
}

const expectedPath = join(FIXTURES, 'expected-output.json');
if (WRITE) {
  writeFileSync(expectedPath, JSON.stringify(results, null, 2) + '\n');
  console.log(`run-js-parity: wrote ${expectedPath} (${passed} vectors)`);
} else if (existsSync(expectedPath)) {
  const expected = JSON.parse(readFileSync(expectedPath, 'utf8'));
  for (const [domain, byName] of Object.entries(results)) {
    for (const [name, got] of Object.entries(byName)) {
      const want = expected[domain]?.[name];
      if (want === undefined) {
        failures.push({ domain, name, got, expect: 'MISSING in expected-output.json' });
        failed += 1;
        passed -= 1;
      } else if (!canonicalCompare(got, want)) {
        failures.push({ domain, name: name + ' (vs expected-output.json)', got, expect: want });
        failed += 1;
        passed -= 1;
      }
    }
  }
} else {
  console.error('run-js-parity: expected-output.json missing — run tools/parity_check.py --write first');
  process.exit(1);
}

// Merge real counts into src/generated/parity-report.json.
const reportPath = join(process.cwd(), 'src', 'generated', 'parity-report.json');
mkdirSync(join(process.cwd(), 'src', 'generated'), { recursive: true });
let report = { generatedAt: new Date().toISOString() };
if (existsSync(reportPath)) {
  try {
    report = JSON.parse(readFileSync(reportPath, 'utf8'));
  } catch {
    /* rebuild */
  }
}
report.generatedAt = new Date().toISOString();
report.javascript = { vectorsRun: passed + failed, passed, failed, runner: 'scripts/run-js-parity.mjs' };
if (!report.python) {
  report.python = { status: 'Python parity not run in this build environment', vectorsRun: 0, passed: 0, failed: 0 };
}
writeFileSync(reportPath, JSON.stringify(report, null, 2) + '\n');

if (failed > 0) {
  console.error(`run-js-parity: FAIL — ${failed} mismatches (${passed} passed)`);
  for (const f of failures.slice(0, 20)) {
    console.error(`  - ${f.domain}/${f.name}`);
    console.error(`      got:    ${JSON.stringify(f.got)}`);
    console.error(`      expect: ${JSON.stringify(f.expect)}`);
  }
  process.exit(1);
}
console.log(`run-js-parity: PASS — ${passed} vectors matched expected-output.json exactly.`);
