#!/usr/bin/env node
/**
 * prepare-apk-hub.mjs — builds the honest APK hub artifacts.
 *
 * Runs on every build (pure Node + fflate; never Python/Java/Gradle):
 *   - creates a VALID Bootstrap Package ZIP with source, configuration and
 *     native build instructions (never a fake APK or APK-like bytes)
 *   - computes the Bootstrap Package's REAL SHA-256 from its actual bytes
 *   - writes apk-hub-manifest.json with real values only
 *
 * If scripts/verify-apk.sh has verified an APK into apk-hub/, its real
 * SHA-256 and signing state are included. No URL, checksum or signing state
 * is ever invented.
 */
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { createHash } from 'node:crypto';
import { zipSync, strToU8 } from 'fflate';

const root = process.cwd();
const outDirs = [join(root, 'public', 'apk-hub'), join(root, 'dist', 'apk-hub')];

const SOURCE_ENTRIES = [
  'package.json',
  'vite.config.js',
  'svelte.config.js',
  'jsconfig.json',
  'capacitor.config.json',
  'vercel.json',
  'index.html',
  'README.md',
  'THIRD_PARTY_NOTICES.md',
  'android/app/src/main/AndroidManifest.xml',
  'android/app/src/main/kotlin/com/timeledger/app/MainActivity.kt',
  'android/app/src/main/kotlin/com/timeledger/app/DocumentIOPlugin.kt',
  'android/app/src/main/kotlin/com/timeledger/app/DocumentStreamHelper.kt',
  'android/app/src/main/res/xml/file_paths.xml',
  'android/build.gradle',
  'android/app/build.gradle',
  'android/gradle.properties',
  'android/settings.gradle',
  'android/gradle/wrapper/gradle-wrapper.properties',
  'android/gradlew',
  '.github/workflows/build-and-bundle-apk.yml',
  'scripts/verify-apk.sh'
];

const BUILD_INSTRUCTIONS = `TIME-LEDGER — Bootstrap Package
===============================

Bootstrap Package — install the CI build for the native app
Not an installable APK.

This ZIP contains source, configuration and native build instructions for
TIME-LEDGER (Android application ID com.timeledger.app). It is NOT an APK
and cannot be installed on a device.

Building the native Android app (CI or local toolchain):

  1. Node 22:  npm ci
  2. Web app:  npm run build
  3. Sync:     npx cap sync android
  4. Gradle:   cd android && ./gradlew --no-daemon testDebugUnitTest assembleDebug
  5. Verify:   bash scripts/verify-apk.sh android/app/build/outputs/apk/debug/app-debug.apk

The CI workflow .github/workflows/build-and-bundle-apk.yml performs these
steps and uploads the verified debug APK, its manifest and checksum as CI
artifacts (labelled debug unless real release-signing secrets are configured).

The APK hub in the app always shows real artifact URLs, real SHA-256 values
and real CI artifacts only.
`;

function walk(dir, files = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (['node_modules', 'dist', '.git', 'build', '.gradle'].includes(entry.name)) continue;
      walk(full, files);
    } else if (entry.isFile()) {
      files.push(full);
    }
  }
  return files;
}

function sha256Hex(bytes) {
  return createHash('sha256').update(bytes).digest('hex');
}

const files = { 'BUILD-INSTRUCTIONS.txt': strToU8(BUILD_INSTRUCTIONS) };
let included = 0;
for (const rel of SOURCE_ENTRIES) {
  const full = join(root, rel);
  if (existsSync(full)) {
    files[rel] = new Uint8Array(readFileSync(full));
    included += 1;
  }
}
// Include the pure-algorithm cores (Python + JS mirrors) — useful for CI bootstrapping.
for (const sub of ['tools', 'services/sync-server', 'tests/fixtures/parity', 'scripts']) {
  const dir = join(root, sub);
  if (!existsSync(dir)) continue;
  for (const full of walk(dir)) {
    const rel = relative(root, full).split('\\').join('/');
    if (rel.includes('node_modules') || rel.endsWith('.apk')) continue;
    if (statSync(full).size > 512 * 1024) continue;
    if (!files[rel]) {
      files[rel] = new Uint8Array(readFileSync(full));
      included += 1;
    }
  }
}

const zip = zipSync(files, { level: 6 });
const zipName = 'time-ledger-bootstrap-package.zip';
const zipSha = sha256Hex(Buffer.from(zip));

// Real verified APK (only when scripts/verify-apk.sh has placed one).
let apkManifest = null;
const apkDir = join(root, 'public', 'apk-hub');
if (existsSync(apkDir)) {
  const apks = readdirSync(apkDir).filter((f) => f.endsWith('.apk'));
  if (apks.length > 0) {
    const apkBytes = readFileSync(join(apkDir, apks[0]));
    const metaPath = join(apkDir, apks[0] + '.meta.json');
    let signing = 'debug';
    if (existsSync(metaPath)) {
      try {
        signing = JSON.parse(readFileSync(metaPath, 'utf8')).signing ?? 'debug';
      } catch {
        /* default debug */
      }
    }
    apkManifest = {
      filename: apks[0],
      sha256: sha256Hex(Buffer.from(apkBytes)),
      sizeBytes: apkBytes.length,
      signing,
      applicationId: 'com.timeledger.app',
      verifiedBy: 'scripts/verify-apk.sh'
    };
  }
}

const manifest = {
  format: 'time-ledger-apk-hub',
  schemaVersion: 1,
  generatedAt: new Date().toISOString(),
  bootstrapPackage: {
    label: 'Bootstrap Package — install the CI build for the native app',
    notice: 'Not an installable APK.',
    filename: zipName,
    sha256: zipSha,
    sizeBytes: zip.length,
    sourceFiles: included
  },
  apk: apkManifest
};

for (const outDir of outDirs) {
  if (outDir.endsWith(join('dist', 'apk-hub')) && !existsSync(join(root, 'dist'))) continue;
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, zipName), zip);
}
const publicDir = join(root, 'public');
mkdirSync(publicDir, { recursive: true });
writeFileSync(join(publicDir, 'apk-hub-manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
if (existsSync(join(root, 'dist'))) {
  writeFileSync(join(root, 'dist', 'apk-hub-manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
}

console.log(`prepare-apk-hub: Bootstrap Package ${zipName} (${zip.length} bytes, ${included} source files)`);
console.log(`prepare-apk-hub: SHA-256 ${zipSha}`);
if (apkManifest) {
  console.log(
    `prepare-apk-hub: verified APK ${apkManifest.filename} (${apkManifest.signing}) SHA-256 ${apkManifest.sha256}`
  );
} else {
  console.log('prepare-apk-hub: no verified APK bundled — hub will offer the Bootstrap Package only');
}
