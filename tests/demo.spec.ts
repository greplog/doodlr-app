import { test, expect, type Page } from '@playwright/test';
import { isDemo, seedDemo, STORAGE_KEY } from '../src/model';

const nav = (page: Page, name: string) => page.getByRole('navigation', { name: 'Main navigation' }).getByRole('button', { name, exact: true });
const childRow = (page: Page, name: string) => page.locator('.attendance-row').filter({ has: page.getByRole('heading', { name, exact: true }) });
const feeRow = (page: Page, name: string) => page.locator('.fee-row').filter({ has: page.getByRole('heading', { name, exact: true }) });

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('add, search, edit and persist a fictional child, then reset', async ({ page }) => {
  await page.getByRole('button', { name: 'Add child', exact: true }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Full name').fill('Alex Blossom');
  await dialog.getByLabel('Group', { exact: true }).fill('Star seeds');
  await dialog.getByLabel('Guardian name').fill('Sam Blossom');
  await dialog.getByLabel('Fictional contact label').fill('DEMO-009');
  await dialog.getByLabel('Authorised pickup names').fill('Sam Blossom, Robin Blossom');
  await dialog.getByRole('button', { name: 'Save record' }).click();
  await expect(dialog).toHaveCount(0);
  await expect(page.locator('.stat-card').filter({ hasText: 'Little explorers' }).locator('.stat-value')).toHaveText('9');
  await nav(page, 'Children').click();
  await page.getByRole('textbox', { name: 'Search children' }).fill('Alex');
  await expect(page.locator('.record-card')).toHaveCount(1);
  await page.getByRole('button', { name: 'Edit record' }).click();
  await page.getByLabel('Full name').fill('Alex Star');
  await page.getByRole('button', { name: 'Save record' }).click();
  await page.reload();
  await nav(page, 'Children').click();
  await page.getByRole('textbox', { name: 'Search children' }).fill('Sam Blossom');
  await expect(page.getByRole('heading', { name: 'Alex Star' })).toBeVisible();
  await page.getByRole('button', { name: 'Reset demo', exact: true }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Reset demo', exact: true }).click();
  await expect(page.locator('.stat-card').filter({ hasText: 'Little explorers' }).locator('.stat-value')).toHaveText('8');
  await page.reload();
  await nav(page, 'Children').click();
  await page.getByRole('textbox', { name: 'Search children' }).fill('Alex');
  await expect(page.getByText('No matching records.', { exact: false })).toBeVisible();
});

test('attendance updates counts and pickup rejects unauthorised names', async ({ page }) => {
  await nav(page, 'Attendance').click();
  const mia = childRow(page, 'Mia D’Souza');
  await mia.getByRole('button', { name: 'Absent', exact: true }).click();
  await expect(page.locator('.attendance-totals')).toContainText('1 absent');
  await mia.getByRole('button', { name: 'Check in', exact: true }).click();
  await expect(page.locator('.attendance-totals')).toContainText('6 present');
  await expect(mia.getByRole('button', { name: 'Absent', exact: true })).toBeDisabled();
  await mia.getByRole('button', { name: 'Pick up', exact: true }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Person collecting').selectOption('__not-authorised__');
  await dialog.getByRole('checkbox').check();
  await dialog.getByRole('button', { name: 'Confirm demo pickup' }).click();
  await expect(dialog.getByRole('alert')).toContainText('Pickup blocked');
  await expect(page.locator('.attendance-totals')).toContainText('6 currently checked in');
  await dialog.getByLabel('Person collecting').selectOption('Tara D’Souza');
  await dialog.getByRole('button', { name: 'Confirm demo pickup' }).click();
  await expect(mia).toContainText('Picked up');
  await expect(mia).toContainText('With Tara D’Souza');
  await expect(page.locator('.attendance-totals')).toContainText('5 currently checked in');
  await page.reload();
  await nav(page, 'Attendance').click();
  await expect(childRow(page, 'Mia D’Souza')).toContainText('With Tara D’Souza');
  await nav(page, 'Dashboard').click();
  await expect(page.locator('.stat-card').filter({ hasText: 'Here today' }).locator('.stat-value')).toHaveText('6');
});

test('partial payment, overpayment prevention, receipt download and full settlement', async ({ page }) => {
  await nav(page, 'Fees').click();
  const isha = feeRow(page, 'Isha Rao');
  await isha.getByRole('button', { name: 'Record payment' }).click();
  await page.getByLabel('Amount (₹)').fill('600.50');
  await page.getByLabel('Recorded payment method').selectOption('UPI');
  await page.getByRole('button', { name: 'Record demo payment' }).click();
  const receipt = page.getByRole('dialog');
  await expect(receipt).toContainText('₹600.5');
  const downloadPromise = page.waitForEvent('download');
  await receipt.getByRole('button', { name: 'Download demo receipt' }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toMatch(/^DEMO-.*\.txt$/);
  await receipt.getByRole('button', { name: 'Close dialog' }).click();
  await expect(isha).toContainText('₹1,199.5');
  await isha.getByRole('button', { name: 'Record payment' }).click();
  await page.getByLabel('Amount (₹)').fill('2000');
  await page.getByRole('button', { name: 'Record demo payment' }).click();
  await expect(page.getByRole('dialog')).toContainText('Record a demo payment');
  expect(await page.getByLabel('Amount (₹)').evaluate((input: HTMLInputElement) => input.validity.rangeOverflow)).toBe(true);
  await page.getByLabel('Amount (₹)').fill('1199.50');
  await page.getByRole('button', { name: 'Record demo payment' }).click();
  await page.getByRole('button', { name: 'Close dialog' }).click();
  await expect(isha).toContainText('All settled');
  await expect(isha.getByRole('button', { name: 'Record payment' })).toHaveCount(0);
  await page.reload();
  await nav(page, 'Fees').click();
  await expect(feeRow(page, 'Isha Rao')).toContainText('All settled');
  await expect(page.locator('.fee-overview')).toContainText('₹7,800');
});

test('compose a notice and diary entry, with persistence and type-appropriate navigation', async ({ page }) => {
  await page.getByRole('button', { name: 'Write a notice', exact: true }).click();
  await page.getByLabel('Title', { exact: true }).fill('Story time tomorrow');
  await page.getByRole('combobox', { name: 'Audience', exact: true }).selectOption('Sunflowers');
  await page.getByLabel('Announcement', { exact: true }).fill('Bring a fictional favourite book. No real messages are sent.');
  await page.getByRole('button', { name: 'Post to demo board' }).click();
  await nav(page, 'Notice board').click();
  await expect(page.getByRole('heading', { name: 'Story time tomorrow' })).toBeVisible();
  await nav(page, 'Care diary').click();
  await page.getByRole('button', { name: 'Add diary note' }).click();
  await page.getByRole('combobox', { name: 'Child', exact: true }).selectOption('c1');
  await page.getByRole('combobox', { name: 'Little moment', exact: true }).selectOption('Nap');
  await page.getByLabel('Diary note').fill('A cosy 30-minute fictional nap.');
  await page.getByRole('button', { name: 'Save diary note' }).click();
  await expect(page.getByText('A cosy 30-minute fictional nap.')).toBeVisible();
  await page.reload();
  await nav(page, 'Care diary').click();
  await expect(page.getByText('A cosy 30-minute fictional nap.')).toBeVisible();
  await page.getByLabel('Centre type', { exact: true }).selectOption('Chess school');
  await expect(page.getByRole('heading', { name: 'Hello, Sunny Meadow' })).toBeVisible();
  await expect(nav(page, 'Care diary')).toHaveCount(0);
  await nav(page, 'Students').click();
  await expect(page.getByRole('button', { name: 'Add student' })).toBeVisible();
  await nav(page, 'Attendance').click();
  await expect(page.getByRole('button', { name: 'Check in', exact: true })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Pick up', exact: true })).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Your batch register' })).toBeVisible();
});

test('edit a fee plan and recalculate dues without changing payment records', async ({ page }) => {
  await nav(page, 'Fees').click();
  await page.getByRole('button', { name: 'Half-day dreamers', exact: false }).click();
  await page.getByLabel('Monthly institution fee (₹)').fill('2000');
  await page.getByRole('button', { name: 'Save fee plan' }).click();
  await expect(feeRow(page, 'Isha Rao')).toContainText('₹2,000');
  await expect(feeRow(page, 'Anaya Das')).toContainText('₹200');
  await expect(page.locator('.receipt-row')).toHaveCount(4);
  await expect(page.locator('.fee-overview')).toContainText('₹10,200');
});

test('invalid saved data is not silently overwritten; reset recovers', async ({ page }) => {
  await page.evaluate(key => localStorage.setItem(key, '{"version":1,"children":[{"name":"bad"}]}'), STORAGE_KEY);
  await page.reload();
  await expect(page.getByRole('alert')).toContainText('could not be loaded');
  expect(await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY)).toBe('{"version":1,"children":[{"name":"bad"}]}');
  await page.getByRole('button', { name: 'Reset fictional demo' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Reset demo' }).click();
  await expect(page.getByRole('heading', { name: 'Hello, Sunny Meadow' })).toBeVisible();
});

test('storage failure is visible, while changes continue in memory', async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => { throw new DOMException('Demo quota exhausted', 'QuotaExceededError'); };
  });
  await page.reload();
  await expect(page.getByRole('alert')).toContainText('Changes could not be saved');
  await nav(page, 'Attendance').click();
  await childRow(page, 'Arjun Sen').getByRole('button', { name: 'Present', exact: true }).click();
  await expect(page.locator('.attendance-totals')).toContainText('6 present');
  await expect(page.getByRole('alert')).toContainText('may be lost on reload');
});

test('keyboard dialog dismissal, responsive pages and screenshots', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1100 });
  await page.getByRole('button', { name: 'Add child', exact: true }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => !!document.activeElement?.closest('dialog'))).toBe(true);
  }
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Add child', exact: true })).toBeFocused();
  await page.getByRole('heading', { name: 'Hello, Sunny Meadow' }).click();
  await page.screenshot({ path: 'test-results/doodlr-desktop.png', fullPage: true });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: 'test-results/doodlr-mobile.png', fullPage: true });
  for (const name of ['Dashboard', 'Children', 'Attendance', 'Fees', 'Notice board', 'Care diary']) {
    await nav(page, name).click();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  }
  await page.setViewportSize({ width: 320, height: 720 });
  for (const name of ['Dashboard', 'Attendance', 'Fees', 'Children']) {
    await nav(page, name).click();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  }
  await page.getByRole('button', { name: 'How this works' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Reset demo' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Reset demo' }).click();
  await expect(page.getByRole('heading', { name: 'Hello, Sunny Meadow' })).toBeVisible();
});

test('saved data validator rejects broken references, negative payments and malformed pickup records', () => {
  const demo = seedDemo();
  expect(isDemo(demo)).toBe(true);
  expect(isDemo({ ...demo, payments: [{ ...demo.payments[0], amount: -10 }] })).toBe(false);
  expect(isDemo({ ...demo, payments: [{ ...demo.payments[0], childId: 'missing' }] })).toBe(false);
  expect(isDemo({ ...demo, children: [{ ...demo.children[0], planId: 'missing' }] })).toBe(false);
  expect(isDemo({ ...demo, attendance: [{ childId: 'c1', date: '2026-12-20', status: 'present', checkOut: new Date().toISOString() }] })).toBe(false);
  expect(isDemo({ ...demo, children: [...demo.children, demo.children[0]] })).toBe(false);
});
