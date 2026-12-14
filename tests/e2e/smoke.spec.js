import { expect, test } from '@playwright/test';

const SCRATCH_DIR = 'test-results/entrance';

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

test('the player guide opens all topics without camera access or progress changes', async ({ page }) => {
  await page.addInitScript(() => {
    window.cameraRequests = 0;
    navigator.mediaDevices.getUserMedia = async () => {
      window.cameraRequests++;
      throw new Error('Guide must not start capture');
    };
  });
  await page.goto('./');
  const before = await page.evaluate(() => localStorage.getItem('chobi_craft_save_v1'));
  const button = (name) => page.getByRole('button', { name, exact: true });
  const dialog = page.getByRole('dialog');
  await button('Menu').click();
  for (const title of ['How to Play', 'FAQ', "What's New", 'About the Developer', 'Contact',
    'Report a Bug', 'Privacy Policy', 'Terms & Conditions', 'Credits']) {
    await dialog.getByRole('button', { name: title, exact: true }).click();
    await expect(dialog).toHaveAccessibleName(title);
    if (title === 'Report a Bug') {
      await expect(dialog.getByRole('link')).toHaveAttribute('href', /chobi-craft\/issues\/new\?body=/);
    }
    await button('Back to menu').click();
  }
  await page.keyboard.press('Escape');
  await expect(button('Menu')).toBeFocused();
  expect(await page.evaluate(() => window.cameraRequests)).toBe(0);
  expect(await page.evaluate(() => localStorage.getItem('chobi_craft_save_v1'))).toBe(before);
  for (const [width, height] of [[320, 568], [390, 844], [844, 390], [1280, 800]]) {
    await page.setViewportSize({ width, height });
    await button('Privacy').click();
    await expect(dialog).toHaveAccessibleName('Privacy Policy');
    await expect(dialog.getByRole('link').last()).toBeVisible();
    expect(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
    await button('Close').click();
    await button('Help').click();
    await expect(dialog).toHaveAccessibleName('How to Play');
    await page.keyboard.press('Escape');
    await expect(button('Help')).toBeFocused();
  }
  await button('GO TO ARENA').click();
  await expect(page.locator('#app')).toHaveAttribute('data-screen', 'camera-permission');
});
