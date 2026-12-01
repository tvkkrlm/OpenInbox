import { expect, test } from '@playwright/test';

// The support-only fork must expose exactly one first-run mailbox. This smoke test deliberately
// stops before account creation: no real Cloudflare account, DNS change, or mailbox is touched.
test('setup is locked to support@tvk-karimangalam.com', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('Welcome to OpenInbox')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Continue' })).toBeEnabled({ timeout: 30_000 });
  await page.getByRole('button', { name: 'Continue' }).click();

  await expect(page.getByRole('heading', { name: 'Create the support inbox owner account' })).toBeVisible();
  await expect(page.getByText('This creates the only OpenInbox account and the only address: support@tvk-karimangalam.com.')).toBeVisible();

  const domain = page.locator('#zone');
  await expect(domain).toHaveValue('zone_tvk');
  await expect(domain.locator('option')).toHaveCount(1);
  await expect(domain.locator('option')).toHaveText(['tvk-karimangalam.com']);

  const localPart = page.locator('#local');
  await expect(localPart).toHaveValue('support');
  await expect(localPart).toHaveAttribute('readonly', '');

  await expect(page.getByText('tvk-karimangalam.com does not receive mail yet. OpenInbox will set it up.')).toBeVisible();
});
