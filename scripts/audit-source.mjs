#!/usr/bin/env node
/**
 * audit-source.mjs — offline source-composition audit.
 *
 * Scans authored source files (excluding .git, node_modules, dist,
 * android/build, android/app/build, Gradle wrapper jars, lockfiles and
 * binary assets), computes per-language line and byte shares of authored
 * executable source, and writes src/generated/source-audit.json.
 *
 * Also enforces the zero-TypeScript rule and exits non-zero on any hit.
 * Pure Node .mjs, no dependencies.
 */
import { readdirSync, readFileSync, statSync, mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { join, relative, extname } from 'node:path';
import process from 'node:process';

const root = process.cwd();
const outDir = join(root, 'src', 'generated');

const IGNORED_DIRS = new Set([
  '.git',
  'node_modules',
  'dist',
  '.vite',
  '.svelte-kit',
  'coverage',
  'test-results',
  'playwright-report',
  '.gradle',
  '.tmp',
  '.cache',
  'build',
  '.parcel-cache',
  '.turbo'
]);
const IGNORED_DIR_PATTERNS = [/^android\/build$/, /^android\/app\/build$/, /^android\/\.gradle$/];
const IGNORED_FILES = new Set([
  'package-lock.json',
  'yarn.lock',
  'pnpm-lock.yaml',
  'gradle-wrapper.jar',
  'gradlew.bat'
]);
const BINARY_EXTS = new Set([
  '.png',
  '.jpg',
  '.jpeg',
  '.gif',
  '.webp',
  '.ico',
  '.jar',
  '.keystore',
  '.jks',
  '.zip',
  '.apk',
  '.aab',
  '.woff',
  '.woff2',
  '.ttf',
  '.otf',
  '.eot',
  '.mp3',
  '.wav',
  '.ogg'
]);

const LANG_BY_EXT = {
  '.svelte': 'svelte',
  '.js': 'javascript',
  '.mjs': 'javascript',
  '.py': 'python',
  '.kt': 'kotlin',
  '.glsl': 'glsl',
  '.css': 'css'
};
const EXECUTABLE_LANGS = ['svelte', 'javascript', 'python', 'kotlin', 'glsl', 'css'];

const PLANNED_SHARES = {
  svelte: 0.46,
  javascript: 0.28,
  python: 0.13,
  kotlin: 0.07,
  glsl: 0.03,
  css: 0.03
};

const files = [];
const typeScriptHits = [];
const perLang = {};
for (const lang of EXECUTABLE_LANGS) perLang[lang] = { lines: 0, bytes: 0, files: 0 };
const other = { lines: 0, bytes: 0, files: 0 };

function isIgnored(rel) {
  const posix = rel.split('\\').join('/');
  if (IGNORED_DIR_PATTERNS.some((re) => re.test(posix))) return true;
  const base = posix.split('/').pop();
  if (IGNORED_FILES.has(base)) return true;
  return false;
}

function walk(dir) {
  let entries;
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch {
    return;
  }
  for (const entry of entries) {
    const full = join(dir, entry.name);
    const rel = relative(root, full);
    if (entry.isDirectory()) {
      if (IGNORED_DIRS.has(entry.name) && entry.name !== 'build') continue;
      if (isIgnored(rel)) continue;
      walk(full);
      continue;
    }
    if (!entry.isFile()) continue;
    const ext = extname(entry.name).toLowerCase();
    if (BINARY_EXTS.has(ext)) continue;
    if (isIgnored(rel)) continue;
    if (ext === '.ts' || ext === '.tsx' || ext === '.mts' || ext === '.cts' || entry.name.endsWith('.d.ts')) {
      typeScriptHits.push(rel);
      continue;
    }
    if (entry.name === 'tsconfig.json') {
      typeScriptHits.push(rel);
      continue;
    }

    let text;
    try {
      text = readFileSync(full, 'utf8');
    } catch {
      continue;
    }
    if (/lang\s*=\s*["']ts["']/.test(text) && (ext === '.svelte' || ext === '.html')) {
      typeScriptHits.push(rel);
      continue;
    }

    const lines = text.length === 0 ? 0 : text.split(/\r\n|\r|\n/).length;
    const bytes = Buffer.byteLength(text, 'utf8');
    const lang = LANG_BY_EXT[ext] ?? null;
    const record = { path: rel.split('\\').join('/'), language: lang ?? 'other', lines, bytes };
    files.push(record);
    if (lang) {
      perLang[lang].lines += lines;
      perLang[lang].bytes += bytes;
      perLang[lang].files += 1;
    } else {
      other.lines += lines;
      other.bytes += bytes;
      other.files += 1;
    }
  }
}

walk(root);

const totalLines = EXECUTABLE_LANGS.reduce((a, l) => a + perLang[l].lines, 0);
const totalBytes = EXECUTABLE_LANGS.reduce((a, l) => a + perLang[l].bytes, 0);

const actual = {};
for (const lang of EXECUTABLE_LANGS) {
  actual[lang] = {
    files: perLang[lang].files,
    lines: perLang[lang].lines,
    bytes: perLang[lang].bytes,
    lineShare: totalLines === 0 ? 0 : Number((perLang[lang].lines / totalLines).toFixed(4)),
    byteShare: totalBytes === 0 ? 0 : Number((perLang[lang].bytes / totalBytes).toFixed(4))
  };
}

const report = {
  generatedAt: new Date().toISOString(),
  generator: 'scripts/audit-source.mjs',
  totals: {
    executableLines: totalLines,
    executableBytes: totalBytes,
    executableFiles: files.filter((f) => f.language !== 'other').length,
    nonExecutableLines: other.lines,
    nonExecutableBytes: other.bytes,
    nonExecutableFiles: other.files
  },
  plannedShare: PLANNED_SHARES,
  actual,
  typeScript: {
    filesFound: typeScriptHits.length,
    share: 0.0,
    verdict: typeScriptHits.length === 0 ? 'PASS — 0.0% TypeScript' : 'FAIL'
  },
  files
};

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, 'source-audit.json'), JSON.stringify(report, null, 2) + '\n');

if (typeScriptHits.length > 0) {
  console.error('audit-source: TypeScript artifacts found:');
  for (const hit of typeScriptHits) console.error('  - ' + hit);
  process.exit(1);
}

const summary = EXECUTABLE_LANGS.map(
  (l) => `${l}: ${(actual[l].lineShare * 100).toFixed(0)}% lines / ${(actual[l].byteShare * 100).toFixed(0)}% bytes`
).join(', ');
console.log(`audit-source: PASS — 0.0% TypeScript. Executable line shares — ${summary}`);
console.log(`audit-source: wrote src/generated/source-audit.json (${files.length} text files scanned)`);
