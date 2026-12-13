import { expect, test } from '@playwright/test';

const SCRATCH_DIR =
  '/Users/rhpiyas/.gemini/antigravity/brain/a6c81d8e-31af-44f8-ad01-62ef842e769b/scratch';

test('level selection modal handles locked/unlocked states and countdown before timer starts', async ({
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

  await page.goto('./');
  await page.getByRole('button', { name: 'GO TO ARENA' }).click();
  await page.getByRole('button', { name: 'ENABLE CAMERA' }).click();
  await expect(page.locator('#app')).toHaveAttribute('data-screen', 'level-map', {
    timeout: 20_000,
  });

  // Locked node explanation modal
  await page.locator('.map-node[data-level-id="easy-02"]').click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page.getByText(/Complete Easy Level 1/i)).toBeVisible();
  await expect(page.getByRole('button', { name: 'PLAY' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Back to Map' }).click();

  // Unlocked node modal -> PLAY -> 3, 2, 1, GO! -> timer starts after countdown
  await page.locator('.map-node[data-level-id="easy-01"]').click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText('4 Puzzle Pieces (2×2)')).toBeVisible();
  await expect(dialog).toHaveCSS('opacity', '1');
  await page.screenshot({ path: `${SCRATCH_DIR}/phase5-level-modal.png` });

  await dialog.getByRole('button', { name: 'PLAY' }).click();
  await expect(page.locator('#app')).toHaveAttribute('data-screen', 'game-arena');
  await page.getByRole('button', { name: 'START PUZZLE' }).click();
  await expect(page.locator('#arena-countdown-overlay')).toBeVisible();
  await expect(page.locator('#arena-timer-value')).toHaveText('00:00');
  await page.screenshot({ path: `${SCRATCH_DIR}/phase5-arena-countdown.png` });

  await expect(page.locator('#arena-countdown-overlay')).toBeHidden({ timeout: 8000 });
  await expect(page.locator('#arena-timer-value')).not.toHaveText('00:00', { timeout: 3000 });

  await page.getByRole('button', { name: 'Back to Map' }).click();
  await expect(page.locator('#app')).toHaveAttribute('data-screen', 'level-map');

  expect(errors).toEqual([]);
});
