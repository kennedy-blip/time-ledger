/**
 * prepare-sw.mjs — post-build service-worker precache injection.
 *
 * Rewrites dist/sw.js so the precache list contains every hashed asset in the
 * build. This is what makes "works offline after the first load" real: the
 * service worker installs with the complete asset graph already cached.
 */
import { readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const dist = new URL('../dist/', import.meta.url).pathname;
const swPath = join(dist, 'sw.js');

const files = new Set(['/', '/index.html', '/manifest.webmanifest', '/icons/icon.svg']);

function walk(dir) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) {
      walk(full);
    } else {
      const rel = '/' + relative(dist, full).split('\\').join('/');
      // never precache the service worker itself, source maps, or downloadable
      // artifacts (the APK hub files are fetched on demand)
      if (rel !== '/sw.js' && !rel.endsWith('.map') && !rel.startsWith('/apk-hub')) files.add(rel);
    }
  }
}

walk(dist);

const sw = readFileSync(swPath, 'utf8');
const list = [...files]
  .sort()
  .map((f) => `  ${JSON.stringify(f)}`)
  .join(',\n');
const marker = '// __PRECACHE_LIST__ is replaced at build time by scripts/prepare-sw.mjs with';
const re = /const SHELL = \[[\s\S]*?\];/;
if (!re.test(sw)) {
  console.error('prepare-sw: FAIL — const SHELL = [...] not found in dist/sw.js');
  process.exit(1);
}
const updated = sw.replace(re, `const SHELL = [\n${list}\n];`);
writeFileSync(swPath, updated);
console.log(`prepare-sw: injected ${files.size} precache entries into dist/sw.js (marker: ${sw.includes(marker)})`);
