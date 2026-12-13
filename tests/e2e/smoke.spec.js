import { expect, test } from '@playwright/test';

const SCRATCH_DIR =
  '/Users/rhpiyas/.gemini/antigravity/brain/a6c81d8e-31af-44f8-ad01-62ef842e769b/scratch';

test('entrance screen renders, animates, toggles sound, and navigates without errors', async ({
  page,
}) => {
  const errors = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      errors.push(`console.error: ${msg.text()}`);
    }
  });
  page.on('pageerror', (err) => {
    errors.push(`pageerror: ${err.message}`);
  });
  page.on('response', (res) => {
    if (res.status() >= 400) {
      errors.push(`HTTP ${res.status()} on ${res.url()}`);
    }
  });

  await page.goto('./');
  await expect(page.getByRole('heading', { name: 'Chobi-Craft' })).toBeVisible();
  await expect(page.getByText('Grab. Move. Create.')).toBeVisible();

  const logo = page.getByAltText('Chobi-Craft puzzle emblem');
  await expect(logo).toBeVisible();
  const logoLoaded = await logo.evaluate((img) => img.complete && img.naturalWidth > 0);
  expect(logoLoaded).toBe(true);

  const hasOverflowDesktop = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth
  );
  expect(hasOverflowDesktop).toBe(false);

  await page.screenshot({ path: `${SCRATCH_DIR}/phase2-entrance-desktop.png` });

  const soundBtn = page.getByRole('button', { name: 'Toggle sound' });
  await expect(soundBtn).toHaveAttribute('aria-pressed', 'true');
  await soundBtn.click();
  await expect(soundBtn).toHaveAttribute('aria-pressed', 'false');

  await page.reload();
  await expect(page.getByRole('button', { name: 'Toggle sound' })).toHaveAttribute(
    'aria-pressed',
    'false'
  );

  await page.getByRole('button', { name: 'GO TO ARENA' }).click();
  await expect(page.locator('#app')).toHaveAttribute('data-screen', 'camera-permission');
  await page.getByRole('button', { name: 'Back' }).click();
  await expect(page.locator('#app')).toHaveAttribute('data-screen', 'entrance');

  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator('.entrance-hero')).toHaveCSS('opacity', '1');
  const hasOverflowMobile = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth
  );
  expect(hasOverflowMobile).toBe(false);
  await page.screenshot({ path: `${SCRATCH_DIR}/phase2-entrance-mobile.png` });

  expect(errors).toEqual([]);
});
