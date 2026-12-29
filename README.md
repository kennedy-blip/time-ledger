# Time Ledger

**Offline-first time tracker, timesheet and invoice studio.** Runs entirely in your
browser (Svelte 5 + Vite — your workspace data never leaves the device), builds to
Vercel as a PWA, and ships a Capacitor Android project (`com.timeledger.app`, v1.0.0)
with a full Gradle wrapper.

> **Scope disclaimers — read these.** Time Ledger is a personal productivity tool.
> It **does not provide tax advice** or legal advice, does not perform payroll,
> and does not generate PDFs itself — invoices are printed through your browser or
> system print dialog ("Save as PDF"). Reports and totals are informational; you are
> responsible for how you use them. The clock is yours: we warn when it drifts, we do
> not "fix" it. Nothing here is accounting software.

---

## What it does

- **Timer in under 10 seconds** — no sign-in, no onboarding. Reload-safe (absolute
  UTC timestamps, resumed on boot), with overlap warnings and "are you sure?" on stop.
- **Timesheet** with worker-backed search (`tag:`, `text:`, `billable:yes` …), bulk
  actions with real undo toasts, inline editing and manual entry with full validation.
- **Split a block in two** — one click in the Timesheet splits a logged entry at a chosen
  local date/time (the default is the nearest whole minute to its midpoint). Both halves
  keep the description, client, project, tags, billable flag and notes; durations are
  conserved to the second and the change is written as ordinary reversible revisions, so
  undo and sync keep working. Entries already frozen on an issued invoice are refused —
  credit the invoice instead of silently changing invoiced amounts.
- **Rounding Lab** — every rounding rule side-by-side; raw durations are never modified.
- **Overlap Auditor & Gap Finder** — half-open `[start, end)` intervals, ±5 min slack,
  deterministic reports, reviewable auto-fix plans.
- **Invoices** — drafts freeze into SHA-256 hash-chained audit records on issue. No
  voids: corrections are **credit notes** with negative lines referencing the original
  number. Sequence numbers never skip or reuse.
- **Focus Sessions** — configurable timers with ambient sound (Darkroom Amber keeps
  the 615–625 nm red-light claim; other themes play plain generated tones).
- **Exports** — CSV (spreadsheet-injection protected), JSON, ICS (RFC 5545, real UIDs),
  print-HTML, and ZIP backups (optionally AES-GCM + PBKDF2 encrypted).
- **Backup & restore** — path-traversal-safe, digest-verified, atomic. A tampered
  invoice hash chain **refuses to restore**.
- **Clock Sanity Monitor** — monotonic-vs-wall drift detector with event history.
- **Hardware Gatekeeper** — live probes for timers, crypto, storage, audio, vibration,
  share, printing, file access and connectivity. Honest states: `ACTIVE`,
  `SIMULATOR ACTIVE` or `RESTRICTED` — no pretending.
- **Admin Inspector** — computed diagnostic values only. Nothing hidden from you.
- **Desktop ⇄ Mobile APK Frame Preview** — real state preservation (timer, drawer,
  week, draft, role): the mobile frame shows the same live app, not a screenshot.
- **Four themes** (Dark Obsidian, Daylight Frost, Darkroom Amber, Eco Glass), gooey SVG
  dock, Depth Push drawers (scale 0.94, radius 28px, blur 8px) with a real
  `prefers-reduced-motion` path and a Motion Intensity slider that drives actual
  transition durations.
- **Presentation roles** — Standard / Pro / Admin simplify or reveal screens without
  deleting any capability. Five assist presets open real drawers.
- **Optional encrypted sync** — off by default. Zero **sync** requests happen until you
  configure a relay and enable sync. Payloads are ECDH + PBKDF2 + AES-GCM envelopes;
  a single conflict feeds a two-replica merge lab. A **Synthetic Week** generator
  (`SIMULATOR ACTIVE`) exists for testing and saves only on explicit click.

- **Home Beacon (disclosed heartbeat)** — the page loads one third-party script,
  `home-beacon.js` from `home-beacon.vercel.app`, which reports page activity to the
  operator's own Supabase project using a _publishable_ key. It never receives your
  workspace data (entries, invoices, vault — all IndexedDB, all local). It is the
  only network call the app makes before you enable sync, and it fails silently
  offline. Listed in `THIRD_PARTY_NOTICES.md`; the Content-Security-Policy allows
  exactly this one external script origin and nothing else.

## Architecture honesty

- **0.0% authored TypeScript.** Only `.js`, `.mjs`, `.svelte`, `.json`, `.html`, `.css`,
  `.py`, `.kt`, `.sh`, `.yml`. The CI gate runs `tsc --noEmit` over the source with
  `allowJs: true` and _fails the build if any TypeScript appears_.
- **Exactly five IndexedDB stores** in one database: `directory`, `entries`,
  `invoices`, `revisions`, `vaultState`. No `localStorage` for workspace data.
- **Every Python algorithm is mirrored in pure ES2024 JS** with identical golden-vector
  results: duration parse/bucket, rounding, money (half-up cents), overlap, invoice
  hash chain, ICS generation, CSV safety and the sync relay protocol. 125 golden
  vectors in `tools/fixtures/parity/` run against both implementations on every build.
- **Language mix** (by lines of source, measured — see `src/generated/source-audit.json`
  produced at build time): Svelte and JavaScript dominate; Python 3.12 serves the
  offline algorithms and relay; Kotlin serves the Android document plugin.

## Repository layout

```
src/                    Svelte 5 web app (runes, no TypeScript)
  lib/                  mirrored algorithms, services, IndexedDB vault
  components/ screens/  UI, incl. the 11 screens
tools/time_ledger_core/ Python 3.12 reference implementation + golden vectors
services/sync-server/   Python stdlib relay (optional; TLS reverse proxy required)
android/                Capacitor Android project (Gradle 8.11.1 wrapper included)
scripts/                gates: TS check, source audit, parity, APK hub, APK verify
tests/                  unit (vitest + python), integration, e2e (Playwright + axe)
```

## Development

```bash
npm ci                 # or npm install
npm run dev            # Vite dev server
npm run check          # format + type-safety gate + audit + parity + vitest
npm run test:python    # Python unit tests (core + relay)
npm run test:e2e       # Playwright E2E + accessibility (needs npx playwright install)
npm run build          # TS gate + audit + APK hub + production build
```

## APK builds and the "APK Hub"

This repository never fabricates binaries. `npm run apk-hub` produces a **Bootstrap
Package** — a ZIP of the complete, buildable Android project (Gradle wrapper, Kotlin
plugin, manifests) labelled _"Bootstrap Package — install the CI build for the native
app"_ and **"Not an installable APK."**, with its real SHA-256 and a "Verify Checksum"
control that recomputes the digest in your browser.

The installable APK is built only by CI (`.github/workflows/build-and-bundle-apk.yml`).
When an artifact exists, `scripts/verify-apk.sh` checks `apksigner verify` and that
`aapt dump badging` reports `com.timeledger.app`, then publishes the file, its real
SHA-256, size and signing certificate fingerprint to `public/apk-hub/`. Until then
the hub shows the honest empty state. All download URLs are real artifact URLs.

## The relay is not a public API by default

`services/sync-server` is a reference implementation (Python 3.12 standard library).
Binding it to a public network requires a TLS reverse proxy in front — see
`services/sync-server/README.md`. No hosted relay is implied.

## CI

- `build-and-test.yml` — the anti-TypeScript gate runs **before any dependency
  install**, then format/audit, golden-vector parity on both languages, unit and
  integration tests, and the production build. CI runs Python **only** for parity and
  relay tests; the Vercel build is Node 22 only.
- `build-and-bundle-apk.yml` — the same gate, then Gradle + `scripts/verify-apk.sh`,
  publishing the APK as a workflow artifact and (on the main branch) to the hub.

## License

Source code: MIT (see `LICENSE`). Third-party notices: `THIRD_PARTY_NOTICES.md`.
