# THIRD PARTY NOTICES

Time Ledger includes the following third-party software. Full license texts ship inside
`node_modules/<package>/LICENSE*` at install time and inside the source bundle of the
Bootstrap Package where applicable.

## Runtime dependencies (shipped in the web app bundle)

| Package          | License | Use                                                        |
| ---------------- | ------- | ---------------------------------------------------------- |
| svelte           | MIT     | UI compiler and runtime (Svelte 5 runes)                   |
| vite             | MIT     | Build tool and dev server (build-time)                     |
| fflate           | MIT     | ZIP creation/extraction for backups and export bundles     |
| qrcode-generator | **MIT** | QR code rendering in the encrypted Sync setup screen       |
| @capacitor/core  | MIT     | Android bridge API (`@capacitor/core` is referenced by the |
|                  |         | native Kotlin plugin; the browser app uses feature         |
|                  |         | detection instead)                                         |

`qrcode-generator` (https://github.com/kazuhikoarase/qrcode-generator) — Copyright (c)
2009 Kazuhiko Arase, MIT License. Permission is hereby granted, free of charge, to any
person obtaining a copy of this software and associated documentation files (the
"Software"), to deal in the Software without restriction... THE SOFTWARE IS PROVIDED
"AS IS", WITHOUT WARRANTY OF ANY KIND.

## Build and test tooling (not shipped)

| Package                      | License    | Use                                          |
| ---------------------------- | ---------- | -------------------------------------------- |
| @capacitor/cli               | MIT        | Android project sync and packaging           |
| @capacitor/android           | MIT        | Android runtime library (Gradle dependency)  |
| @sveltejs/vite-plugin-svelte | MIT        | Vite/Svelte integration                      |
| @playwright/test             | Apache-2.0 | End-to-end and accessibility tests           |
| axe-core                     | MPL-2.0    | Accessibility engine used in E2E checks      |
| vitest                       | MIT        | Unit and integration test runner             |
| fake-indexeddb               | Apache-2.0 | IndexedDB emulation for vault tests          |
| typescript (`tsc`)           | Apache-2.0 | Used ONLY as `tsc --noEmit` inside the       |
|                              |            | anti-TypeScript gate to prove no authored TS |
| pyright                      | MIT        | Python type checking                         |
| prettier                     | MIT        | Formatting                                   |

## Android toolchain (not redistributed by this repository)

- Gradle 8.11.1 (Apache-2.0) — via the Gradle wrapper, downloaded at build time.
- Android Gradle Plugin 8.7.2 (Apache-2.0) — Maven dependency.
- Kotlin 1.9.24 (Apache-2.0) — Maven dependency.
- AndroidX / Material Components (Apache-2.0) — Maven dependencies declared by the
  Capacitor Android library.

## Python standard library

The sync relay (`services/sync-server`) uses only the Python 3.12 standard library
(http.server, sqlite3, hmac, json, urllib). The Python Software Foundation License
Version 2 applies to the interpreter and standard library; this repository's own code
is original.

## No other third-party assets

All icons are inline SVG drawn for this project. All illustrations are CSS/inline SVG.
No remote fonts, no CDN assets, no analytics SDKs.
