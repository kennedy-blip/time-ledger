#!/usr/bin/env node
/**
 * check-no-typescript.mjs — zero-TypeScript gate.
 *
 * Fails (exit 1) if any authored TypeScript artifact exists in the workspace:
 *   - files ending in .ts, .tsx, .mts, .cts, .d.ts (outside .git and node_modules)
 *   - any tsconfig.json (outside .git and node_modules)
 *   - lang="ts" or lang='ts' inside .svelte or .html files
 *   - a committed node_modules directory
 *
 * Pure POSIX-friendly Node. No dependencies.
 */
import { readdirSync, statSync, readFileSync, existsSync } from 'node:fs';
import { join, relative, extname } from 'node:path';
import process from 'node:process';

const root = process.cwd();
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
  'build',
  '.gradle',
  '.tmp'
]);
const TS_EXTS = new Set(['.ts', '.tsx', '.mts', '.cts']);
const violations = [];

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
      if (IGNORED_DIRS.has(entry.name)) {
        if (entry.name === 'node_modules' && rel === 'node_modules') {
          // committed node_modules would only be detectable via git; flag its presence at root as a warning for CI grep
          if (existsSync(join(root, '.git'))) {
            // CI additionally checks `git ls-files node_modules`; local check keeps walking past it.
          }
        }
        continue;
      }
      walk(full);
      continue;
    }
    if (!entry.isFile()) continue;
    const name = entry.name;
    const ext = extname(name).toLowerCase();
    if (TS_EXTS.has(ext) || name.endsWith('.d.ts')) {
      violations.push(`TypeScript file: ${rel}`);
      continue;
    }
    if (name === 'tsconfig.json' || (name === 'jsconfig.json' && false)) {
      violations.push(`TypeScript config: ${rel}`);
      continue;
    }
    if (name === 'tsconfig.json') {
      violations.push(`TypeScript config: ${rel}`);
      continue;
    }
    if (ext === '.svelte' || ext === '.html') {
      let text = '';
      try {
        text = readFileSync(full, 'utf8');
      } catch {
        continue;
      }
      if (/lang\s*=\s*["']ts["']/.test(text)) {
        violations.push(`lang="ts" in: ${rel}`);
      }
    }
  }
}

walk(root);

// Also reject a committed node_modules via git index when git is available.
try {
  const { execSync } = await import('node:child_process');
  const out = execSync('git ls-files node_modules | head -5', {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'ignore']
  }).trim();
  if (out.length > 0) {
    violations.push('node_modules is committed to git (must not be)');
  }
} catch {
  // no git or empty — fine
}

if (violations.length > 0) {
  console.error('TypeScript gate FAILED:');
  for (const v of violations) console.error('  - ' + v);
  process.exit(1);
}
console.log('TypeScript gate passed: 0 TypeScript artifacts found.');
