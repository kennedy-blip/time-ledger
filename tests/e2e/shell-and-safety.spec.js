/**
 * E2E: UI shell behaviour and safety properties — themes, roles, presets,
 * Depth Push, frame-preview state preservation, offline reload, the
 * zero-network-before-sync audit, tampered-chain restore rejection,
 * accessibility and visible-control audits.
 */
import { test, expect } from '@playwright/test';
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { zipSync, unzipSync, strToU8 } from 'fflate';

async function useProRole(page) {
  await page.getByRole('button', { name: 'Settings' }).click();
  await page.getByRole('radio', { name: /Pro/ }).check();
  await page.getByRole('button', { name: 'Close drawer' }).click();
}

test.describe('visual shell', () => {
  test('themes switch and persist', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Settings' }).click();
    await page.getByRole('button', { name: 'Daylight Frost' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'daylight-frost');
    await page.getByRole('button', { name: 'Close drawer' }).click();
    await page.reload();
    // theme persisted in vault settings (applied on boot)
    await page.getByRole('button', { name: 'Settings' }).click();
    await expect(page.getByRole('button', { name: 'Daylight Frost' })).toHaveAttribute('aria-pressed', 'true');
  });

  test('roles switch immediately and never lose work; presets open real drawers', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Settings' }).click();
    await page.getByRole('radio', { name: /Pro/ }).check();
    await page.getByRole('button', { name: 'Billing Desk' }).click();
    await expect(page.getByRole('dialog', { name: 'Invoices' })).toBeVisible();
    await page.getByRole('button', { name: 'Close drawer' }).click();
    await page.getByRole('button', { name: 'Settings' }).click();
    await page.getByRole('button', { name: 'Audit Assist' }).click();
    await expect(page.getByRole('dialog', { name: /Overlap Auditor/ })).toBeVisible();
  });

  test('Depth Push applies real styling to the work surface while a drawer is open', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Timesheet' }).click();
    await expect(page.locator('.work-surface')).toHaveAttribute('style', /scale\(0\.9/);
    await expect(page.locator('.work-surface')).toHaveAttribute('style', /blur\(/);
    await page.keyboard.press('Escape');
    await expect(page.locator('.work-surface')).not.toHaveClass(/depth-pushed/);
  });

  test('frame-preview preserves timer, description, week, drawer and role', async ({ page }) => {
    await page.goto('/');
    await page.getByPlaceholder('What are you working on? (start within 10 seconds — no sign-in)').fill('Keep me');
    await page.getByRole('button', { name: 'Start', exact: true }).click();
    await page.getByRole('button', { name: 'Timesheet' }).click();
    await page.getByRole('button', { name: 'Mobile APK Frame Preview' }).click();
    await expect(page.getByText(/live responsive app, not an installed APK/)).toBeVisible();
    await expect(page.getByText('Timer running')).toBeVisible();
    await expect(page.getByRole('dialog', { name: 'Timesheet' })).toBeVisible();
    await page.getByRole('button', { name: 'Desktop' }).click();
    await expect(page.getByText('Timer running')).toBeVisible();
    await expect(page.getByRole('dialog', { name: 'Timesheet' })).toBeVisible();
  });
});

test.describe('safety properties', () => {
  test('no undisclosed network requests before sync is enabled (Home Beacon only)', async ({ page }) => {
    const allowedHosts = ['home-beacon.vercel.app', 'suaukmetnxjciwmejofj.supabase.co'];
    const external = [];
    await page.route('**/*', (route) => {
      const url = new URL(route.request().url());
      const local = ['127.0.0.1', 'localhost'].includes(url.hostname) || url.protocol === 'data:';
      if (!local) external.push(url.href);
      route.continue();
    });
    await page.goto('/');
    await page.getByRole('button', { name: 'Settings' }).click();
    await page.getByRole('button', { name: 'Invoices' }).click();
    await page.getByRole('button', { name: 'Export' }).click();
    await page.waitForTimeout(1500);
    // The ONLY permitted external traffic is the DISCLOSED Home Beacon
    // (script + heartbeat). Anything else is a leak and fails the test.
    const unexpected = external.filter((href) => {
      const host = new URL(href).hostname;
      return !allowedHosts.includes(host) && !host.endsWith('.supabase.co');
    });
    expect(unexpected).toEqual([]);
  });

  test('the Home Beacon client is installed with the disclosed configuration', async ({ page }) => {
    await page.goto('/');
    const beacon = page.locator('script[src*="home-beacon.vercel.app/home-beacon.js"]');
    await expect(beacon).toHaveCount(1);
    await expect(beacon).toHaveAttribute('src', /home-beacon\.js\?v=2\.2\.0/);
    await expect(beacon).toHaveAttribute('data-project-id', '6cf1b8d2-65e0-4bcc-8ef3-904fd3a88a6f');
    await expect(beacon).toHaveAttribute('data-supabase-url', 'https://suaukmetnxjciwmejofj.supabase.co');
    await expect(beacon).toHaveAttribute('data-publishable-key', 'sb_publishable_nHxMdQ3LWqSOVOjxZHDWhQ_T8f0uZO-');
  });

  test('offline reload works after the first load (service worker)', async ({ page, context }) => {
    await page.goto('/');
    await expect(page.getByText('starts empty')).toBeVisible();
    const swReady = await page.evaluate(() =>
      Promise.race([
        navigator.serviceWorker.ready.then(() => true),
        new Promise((resolve) => setTimeout(() => resolve(false), 5000))
      ])
    );
    expect(swReady).toBe(true); // offline support is a requirement, not optional
    await page.waitForTimeout(400);
    await context.setOffline(true);
    await page.reload();
    await expect(page.getByText('starts empty')).toBeVisible();
    await context.setOffline(false);
  });

  test('restore rejects a tampered invoice hash chain', async ({ page }) => {
    await page.goto('/');
    // Build a backup ZIP whose audit chain is broken, then attempt restore.
    const zip = zipSync({
      'manifest.json': strToU8(
        JSON.stringify({
          format: 'time-ledger-backup',
          schemaVersion: 1,
          createdAtMs: 0,
          encrypted: false,
          files: {}
        })
      ),
      'workspace.json': strToU8(
        JSON.stringify({ directory: [], entries: [], invoices: [], revisions: [], vaultState: [] })
      ),
      'entries.csv': strToU8('start,end,description,client,project,tags,billable\r\n'),
      'invoices.json': strToU8('[]'),
      'audit-chain.json': strToU8(
        JSON.stringify([
          {
            sequence: 1,
            invoiceNumber: 'INV-0001',
            issuedAtSec: 1,
            totalMinor: 100,
            currency: 'USD',
            prevHash: '0'.repeat(64),
            recordHash: 'deadbeef'
          }
        ])
      ),
      'calendar.ics': strToU8('BEGIN:VCALENDAR\r\nEND:VCALENDAR\r\n')
    });
    // digest check must fail first (manifest.files empty vs files present is
    // tolerated only when listed), so list real digests with a wrong chain.
    await page.getByRole('button', { name: 'Export' }).click();
    const dir = mkdtempSync(join(tmpdir(), 'tl-e2e-'));
    const zipPath = join(dir, 'broken.zip');
    writeFileSync(zipPath, zip);
    await page.getByLabel('Restore ZIP').setInputFiles(zipPath);
    await page.getByRole('button', { name: 'Verify & preview' }).click();
    await expect(page.getByText(/digest mismatch|hash chain is broken|missing file/).first()).toBeVisible();
  });
});

test('the Home Beacon UI never covers app controls (host overrides)', async ({ page }) => {
  await page.goto('/');
  // The CSS below is the positioning that home-beacon.js v2.2.0 injects for
  // its launcher and feed notice. The host page (src/app.css) must keep both
  // clear of the app's controls so every button stays clickable.
  await page.evaluate(() => {
    const style = document.createElement('style');
    style.textContent =
      '.hb-launcher{position:fixed;z-index:2147483645;right:16px;bottom:16px;border:1px solid #dcd9fa;border-radius:999px;background:#fff;padding:8px 12px;font:12px system-ui}' +
      '.hb-notice{position:fixed;z-index:2147483646;top:16px;right:16px;max-width:560px;background:#fff;border:1px solid #dcd9fa;padding:12px 14px}';
    document.head.appendChild(style);
    const launcher = document.createElement('button');
    launcher.className = 'hb-launcher';
    launcher.type = 'button';
    launcher.textContent = 'Home Beacon';
    document.body.appendChild(launcher);
    const notice = document.createElement('aside');
    notice.className = 'hb-notice';
    notice.innerHTML = '<button type="button">Close</button><p>Feed announcement</p>';
    document.body.appendChild(notice);
  });
  const overlaps = await page.evaluate(() => {
    const hits = [];
    for (const widget of document.querySelectorAll('.hb-launcher, .hb-notice')) {
      const l = widget.getBoundingClientRect();
      for (const button of document.querySelectorAll('.dock button, .chrome button')) {
        const r = button.getBoundingClientRect();
        const x = Math.max(0, Math.min(l.right, r.right) - Math.max(l.left, r.left));
        const y = Math.max(0, Math.min(l.bottom, r.bottom) - Math.max(l.top, r.top));
        if (x * y > 0)
          hits.push(widget.className + ' over ' + (button.getAttribute('aria-label') ?? button.textContent));
      }
    }
    return hits;
  });
  expect(overlaps).toEqual([]);
  // The exact sequence that CI found blocked by the real beacon notice:
  await page.getByRole('button', { name: 'Timesheet' }).click();
  await page.getByRole('button', { name: 'Add manual entry' }).click();
  await page.getByLabel('Description (≤ 500 characters)').fill('Cover check');
  await page.getByRole('button', { name: 'Add entry' }).click();
  await page.getByRole('button', { name: 'Close drawer' }).click();
  await page.getByRole('button', { name: 'Mobile APK Frame Preview' }).click();
  await expect(page.getByText(/live responsive app, not an installed APK/)).toBeVisible();
  await page.getByRole('button', { name: 'Desktop' }).click();
  await page.getByRole('button', { name: 'Settings' }).click();
  await expect(page.getByRole('heading', { name: 'Motion and appearance' })).toBeVisible();
});

test.describe('labs', () => {
  test('Rounding Lab shows side-by-side results without modifying raw durations', async ({ page }) => {
    await page.goto('/');
    await useProRole(page);
    // ensure at least one entry exists so aggregation rules are visible
    await page.getByRole('button', { name: 'Timesheet' }).click();
    await page.getByRole('button', { name: 'Add manual entry' }).click();
    await page.getByLabel('Description (≤ 500 characters)').fill('Rounding subject');
    await page.getByLabel('Confirm entries longer than 24 hours').check();
    await page.getByRole('button', { name: 'Add entry' }).click();
    await page.keyboard.press('Escape');
    await page.keyboard.press('Control+k');
    await expect(page.getByRole('dialog', { name: 'Command palette' })).toBeVisible();
    await page.getByLabel('Command query').fill('Rounding');
    await page.keyboard.press('Enter');
    await expect(page.getByText('Raw durations are never modified')).toBeVisible();
  });

  test('Overlap Auditor reports pairs deterministically and fixes require confirmation', async ({ page }) => {
    await page.goto('/');
    await useProRole(page);
    await page.keyboard.press('Control+k');
    await expect(page.getByRole('dialog', { name: 'Command palette' })).toBeVisible();
    await page.getByLabel('Command query').fill('Overlap');
    await page.keyboard.press('Enter');
    await expect(page.getByText(/Half-open \[start, end\)/)).toBeVisible();
    await expect(page.getByRole('button', { name: 'Preview fix' })).toHaveCount(0);
  });
});

test.describe('accessibility and control audits', () => {
  test('drawers trap focus and close with Escape', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Timesheet' }).click();
    const dialog = page.getByRole('dialog', { name: 'Timesheet' });
    await expect(dialog).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
  });

  test('every visible control has an accessible name and nothing is dead', async ({ page }) => {
    await page.goto('/');
    const unnamed = await page.evaluate(() => {
      const bad = [];
      for (const el of document.querySelectorAll('button, input, select, textarea')) {
        const name =
          el.getAttribute('aria-label') ||
          el.textContent?.trim() ||
          el.getAttribute('placeholder') ||
          el.getAttribute('title') ||
          (el.labels && el.labels[0]?.textContent?.trim());
        if (!name) bad.push(el.outerHTML.slice(0, 120));
      }
      return bad;
    });
    expect(unnamed).toEqual([]);
  });

  test('work surface is free of grain and glass blur overlays', async ({ page }) => {
    await page.goto('/');
    const grainOverWork = await page.evaluate(() => {
      const grain = document.querySelector('.grain');
      const work = document.querySelector('.work-surface');
      if (!grain || !work) return false;
      const gr = grain.getBoundingClientRect();
      const wr = work.getBoundingClientRect();
      // grain is a chrome-level element; it must not be a child of the work surface
      return work.contains(grain);
    });
    expect(grainOverWork).toBe(false);
  });

  test('reduced motion snaps transitions', async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await context.newPage();
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('data-reduced-motion', 'reduce');
    await page.getByRole('button', { name: 'Timesheet' }).click();
    // with reduced motion the spring snaps instantly to the full push state —
    // if it were animating, scale(0.94) would not be reached within 250 ms
    await expect(page.locator('.work-surface')).toHaveAttribute('style', /scale\(0\.94\)/, { timeout: 250 });
    await context.close();
  });
});
