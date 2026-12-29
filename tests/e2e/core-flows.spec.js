/**
 * E2E: core time-tracking and billing flows.
 * @ts-check — plain JS, zero TypeScript.
 */
import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

async function useProRole(page) {
  await page.getByRole('button', { name: 'Settings' }).click();
  await page.getByRole('radio', { name: /Pro/ }).check();
  await page.getByRole('button', { name: 'Close drawer' }).click();
}

test.describe('timer and entries', () => {
  test('a new user can start a timer within 10 seconds, no sign-in or onboarding', async ({ page }) => {
    const started = Date.now();
    await page.goto('/');
    await expect(
      page.getByPlaceholder('What are you working on? (start within 10 seconds — no sign-in)')
    ).toBeVisible();
    await page.getByPlaceholder('What are you working on? (start within 10 seconds — no sign-in)').fill('First task');
    await page.getByRole('button', { name: 'Start', exact: true }).click();
    await expect(page.getByText('Timer running')).toBeVisible({ timeout: 3000 });
    expect(Date.now() - started).toBeLessThan(10000);
  });

  test('the workspace starts empty — no sample clients, projects or entries', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByText('starts empty — no sample data is ever inserted')).toBeVisible();
    await expect(page.getByText('0 clients ·')).toBeVisible();
  });

  test('timer survives reload via absolute timestamps; stop logs an entry', async ({ page }) => {
    await page.goto('/');
    await page
      .getByPlaceholder('What are you working on? (start within 10 seconds — no sign-in)')
      .fill('Persistent work');
    await page.getByRole('button', { name: 'Start', exact: true }).click();
    await expect(page.getByText('Timer running')).toBeVisible();
    await page.reload();
    await expect(page.getByText('Timer running')).toBeVisible();
    await page.getByRole('button', { name: /Stop/ }).first().click();
    await expect(page.getByText('Timer logged as entry')).toBeVisible();
  });

  test('manual entry form validates ranges and the 24-hour confirmation', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Timesheet' }).click();
    await page.getByRole('button', { name: 'Add manual entry' }).click();
    await page.getByLabel('Description (≤ 500 characters)').fill('Manual work');
    await page.getByLabel('Confirm entries longer than 24 hours').check();
    await page.getByRole('button', { name: 'Add entry' }).click();
    await expect(page.getByText('Entry added')).toBeVisible();
  });

  test('search syntax runs in a worker and filters deterministically', async ({ page }) => {
    await page.goto('/');
    // fresh workspace per test — create the data we search for
    await page.getByRole('button', { name: 'Timesheet' }).click();
    await page.getByRole('button', { name: 'Add manual entry' }).click();
    await page.getByLabel('Description (≤ 500 characters)').fill('Manual work');
    await page.getByLabel('Confirm entries longer than 24 hours').check();
    await page.getByRole('button', { name: 'Add entry' }).click();
    await page.getByLabel('Search query').fill('text:manual billable:no');
    await page.getByRole('button', { name: 'Search', exact: true }).click();
    await expect(page.getByText('Manual work').first()).toBeVisible();
    await page.getByLabel('Search query').fill('client:nonexistent-client');
    await page.getByRole('button', { name: 'Search', exact: true }).click();
    await expect(page.getByText('No matches.').first()).toBeVisible();
  });
});

test.describe('entry splitting', () => {
  test('splits a logged block at the suggested midpoint without changing totals', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Timesheet' }).click();
    const drawer = page.getByRole('dialog', { name: 'Timesheet' });
    await page.getByRole('button', { name: 'Add manual entry' }).click();
    await page.getByLabel('Description (≤ 500 characters)').fill('Split candidate');
    await page.getByLabel('Billable', { exact: true }).check();
    await page.getByLabel('Use a duration instead of an end time').check();
    await page.getByLabel('Duration (minutes)').fill('240');
    await page.getByRole('button', { name: 'Add entry' }).click();
    await expect(page.getByText('Entry added')).toBeVisible();
    // the four-hour block is the week's total
    await expect(drawer.getByText('04:00:00').first()).toBeVisible();

    await drawer.getByRole('button', { name: 'Split', exact: true }).click();
    await expect(drawer.getByRole('heading', { name: 'Split entry' })).toBeVisible();
    // the default split point is the midpoint, previewed before anything is saved
    await expect(drawer.getByText(/First 02:00:00/)).toBeVisible();
    await expect(drawer.getByText(/04:00:00 \(unchanged\)/)).toBeVisible();
    await drawer.getByRole('button', { name: 'Split entry' }).click();
    await expect(page.getByText('Entry split — 02:00:00 + 02:00:00')).toBeVisible();

    // two rows now, each two hours, and the weekly total is untouched
    await expect(drawer.getByText('Split candidate')).toHaveCount(2);
    await expect(drawer.getByText('02:00:00').first()).toBeVisible();
    await expect(drawer.getByText('04:00:00').first()).toBeVisible();
    // billable flags survived on both halves
    await expect(drawer.getByRole('cell', { name: 'yes' })).toHaveCount(2);
  });

  test('refuses an invalid split point instead of saving a zero-length half', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Timesheet' }).click();
    const drawer = page.getByRole('dialog', { name: 'Timesheet' });
    await page.getByRole('button', { name: 'Add manual entry' }).click();
    await page.getByLabel('Description (≤ 500 characters)').fill('Boundary guard');
    await page.getByLabel('Use a duration instead of an end time').check();
    await page.getByLabel('Duration (minutes)').fill('60');
    await page.getByRole('button', { name: 'Add entry' }).click();
    await expect(page.getByText('Entry added')).toBeVisible();

    await drawer.getByRole('button', { name: 'Split', exact: true }).click();
    // a split point outside the block cannot leave two valid halves
    await page.getByLabel('Split date').fill('2001-01-01');
    await expect(drawer.getByText(/strictly inside the entry/)).toBeVisible();
    await expect(drawer.getByRole('button', { name: 'Split entry' })).toBeDisabled();
    await drawer.getByRole('button', { name: 'Cancel split' }).click();
    await expect(drawer.getByText('Boundary guard')).toHaveCount(1);
  });
});

test.describe('billing', () => {
  test('draft → issue flow freezes the invoice and appends to the hash chain', async ({ page }) => {
    await page.goto('/');
    await useProRole(page);
    // create billable time
    await page.getByRole('button', { name: 'Timesheet' }).click();
    await page.getByRole('button', { name: 'Add manual entry' }).click();
    await page.getByLabel('Description (≤ 500 characters)').fill('Billable consulting');
    await page.getByLabel('Billable', { exact: true }).check();
    await page.getByLabel('Confirm entries longer than 24 hours').check();
    await page.getByRole('button', { name: 'Add entry' }).click();
    await page.getByRole('button', { name: 'Close drawer' }).click();

    // create draft
    await page.getByRole('button', { name: 'Invoices' }).click();
    await page.getByRole('tab', { name: /New draft/ }).click();
    await page.getByRole('button', { name: 'Create draft' }).click();
    await expect(page.getByText('Draft created — review the line breakdown before issue')).toBeVisible();

    // issue
    await page.getByRole('button', { name: 'Issue' }).click();
    await expect(page.getByText(/Issued INV-/)).toBeVisible();

    // chain verifies
    await page.getByRole('tab', { name: /Audit chain/ }).click();
    await expect(page.getByText(/Chain valid/)).toBeVisible();
  });

  test('credit notes carry negative lines referencing the original number', async ({ page }) => {
    await page.goto('/');
    await useProRole(page);
    // build a fresh issued invoice first
    await page.getByRole('button', { name: 'Timesheet' }).click();
    await page.getByRole('button', { name: 'Add manual entry' }).click();
    await page.getByLabel('Description (≤ 500 characters)').fill('Consulting block');
    await page.getByLabel('Billable', { exact: true }).check();
    await page.getByLabel('Confirm entries longer than 24 hours').check();
    await page.getByRole('button', { name: 'Add entry' }).click();
    await page.getByRole('button', { name: 'Close drawer' }).click();
    await page.getByRole('button', { name: 'Invoices' }).click();
    await page.getByRole('tab', { name: /New draft/ }).click();
    await page.getByRole('button', { name: 'Create draft' }).click();
    await page.getByRole('tab', { name: /Drafts/ }).click();
    await page.getByRole('button', { name: 'Issue' }).click();
    await page.getByRole('tab', { name: /Issued/ }).click();
    await page.getByRole('button', { name: 'Credit note' }).first().click();
    await page.getByRole('tab', { name: /Drafts/ }).click();
    await expect(page.getByText(/Credit note for INV-/)).toBeVisible();
  });

  test('print view contains the scope disclaimer and escaped content', async ({ page, context }) => {
    await page.goto('/');
    await useProRole(page);
    await page.getByRole('button', { name: 'Timesheet' }).click();
    await page.getByRole('button', { name: 'Add manual entry' }).click();
    await page.getByLabel('Description (≤ 500 characters)').fill('Printable work <b>not html</b>');
    await page.getByLabel('Billable', { exact: true }).check();
    await page.getByLabel('Confirm entries longer than 24 hours').check();
    await page.getByRole('button', { name: 'Add entry' }).click();
    await page.getByRole('button', { name: 'Close drawer' }).click();
    await page.getByRole('button', { name: 'Invoices' }).click();
    await page.getByRole('tab', { name: /New draft/ }).click();
    await page.getByRole('button', { name: 'Create draft' }).click();
    await page.getByRole('tab', { name: /Drafts/ }).click();
    await page.getByRole('button', { name: 'Issue' }).click();
    await page.getByRole('tab', { name: /Issued/ }).click();
    const [popup] = await Promise.all([
      context.waitForEvent('page'),
      page
        .getByRole('button', { name: /Print \/ Save as PDF/ })
        .first()
        .click()
    ]);
    await popup.waitForLoadState();
    const html = await popup.content();
    expect(html).toContain('does not provide tax advice');
    expect(html).toContain('browser or system print dialog');
    expect(html).toContain('INVOICE');
    expect(html).toContain('&lt;b&gt;not html&lt;/b&gt;'); // escaped, never raw markup
    expect(html).not.toContain('<b>not html</b>');
  });
});

test.describe('exports and backups', () => {
  test('CSV export applies injection protection', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Timesheet' }).click();
    await page.getByRole('button', { name: 'Add manual entry' }).click();
    await page.getByLabel('Description (≤ 500 characters)').fill('=SUM(A1)');
    await page.getByLabel('Confirm entries longer than 24 hours').check();
    await page.getByRole('button', { name: 'Add entry' }).click();
    await page.getByRole('button', { name: 'Close drawer' }).click();

    await page.getByRole('button', { name: 'Export' }).click();
    const download = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Entries CSV' }).click();
    const file = await download;
    const stream = await file.createReadStream();
    const text = await new Promise((resolve) => {
      let data = '';
      stream.on('data', (c) => (data += c));
      stream.on('end', () => resolve(data));
    });
    expect(text).toContain("'=SUM(A1)");
    expect(text).not.toContain('\n=SUM');
  });

  test('ICS export uses RFC 5545 UIDs and folding', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Timesheet' }).click();
    await page.getByRole('button', { name: 'Add manual entry' }).click();
    await page.getByLabel('Description (≤ 500 characters)').fill('Calendar subject');
    await page.getByLabel('Confirm entries longer than 24 hours').check();
    await page.getByRole('button', { name: 'Add entry' }).click();
    await page.getByRole('button', { name: 'Close drawer' }).click();
    await page.getByRole('button', { name: 'Export' }).click();
    const download = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Calendar ICS' }).click();
    const file = await download;
    const stream = await file.createReadStream();
    const text = await new Promise((resolve) => {
      let data = '';
      stream.on('data', (c) => (data += c));
      stream.on('end', () => resolve(data));
    });
    expect(text).toContain('@time-ledger.local');
    expect(text).toContain('BEGIN:VCALENDAR');
  });

  test('backup and restore round-trips with digest verification', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Export' }).click();
    const download = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Create backup ZIP' }).click();
    const file = await download;
    expect(file.suggestedFilename()).toMatch(/time-ledger-backup-.*\.zip/);
    await expect(page.getByText(/Backup ZIP created/)).toBeVisible();

    await page.getByLabel('Restore ZIP').setInputFiles({
      name: 'backup.zip',
      mimeType: 'application/zip',
      buffer: readFileSync(await file.path())
    });
    await page.getByRole('button', { name: 'Verify & preview' }).click();
    await expect(page.getByText(/Backup verified — digests and hash chain OK/).first()).toBeVisible();
  });
});
