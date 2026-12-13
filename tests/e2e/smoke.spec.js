import { expect, test } from '@playwright/test';

test('renders Chobi-Craft shell without console errors or 404s', async ({ page }) => {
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
  expect(errors).toEqual([]);
});
