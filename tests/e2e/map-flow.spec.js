import { expect, test } from '@playwright/test';

const SCRATCH_DIR =
  '/Users/rhpiyas/.gemini/antigravity/brain/a6c81d8e-31af-44f8-ad01-62ef842e769b/scratch';

test('adventure map displays all 3 regions, 30 winding nodes, stars, and settings', async ({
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

  await page.addInitScript(() => {
    const save = {
      version: 1,
      currentRegion: 'easy',
      tutorialCompleted: true,
      settings: { musicEnabled: true, sfxEnabled: true, musicVolume: 0.45, sfxVolume: 0.7 },
      levels: {
        'easy-01': { unlocked: true, completed: true, bestScore: 1650, bestTime: 16, stars: 3 },
        'easy-02': { unlocked: true, completed: true, bestScore: 1320, bestTime: 24, stars: 2 },
        'easy-03': { unlocked: true, completed: false, bestScore: 0, bestTime: null, stars: 0 },
      },
    };
    localStorage.setItem('chobi_craft_save_v1', JSON.stringify(save));
  });

  await page.goto('./');
  await page.getByRole('button', { name: 'GO TO ARENA' }).click();
  await page.getByRole('button', { name: 'ENABLE CAMERA' }).click();
  await expect(page.locator('#app')).toHaveAttribute('data-screen', 'level-map', {
    timeout: 20_000,
  });

  await expect(page.locator('.map-region')).toHaveCount(3);
  await expect(page.locator('.map-node')).toHaveCount(30);
  await expect(page.locator('#total-stars-value')).toHaveText('5 / 90');
  await expect(page.locator('.map-node[data-level-id="easy-03"]')).toHaveClass(/map-node--current/);
  await expect(page.locator('.map-node[data-level-id="easy-04"]')).toHaveClass(/map-node--locked/);

  const hasOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth
  );
  expect(hasOverflow).toBe(false);

  await page.screenshot({ path: `${SCRATCH_DIR}/phase4-map-meadow.png` });

  await page.getByRole('button', { name: 'Mystic Forest' }).click();
  await page.waitForTimeout(450);
  await page.screenshot({ path: `${SCRATCH_DIR}/phase4-map-forest.png` });

  await page.getByRole('button', { name: 'Crystal Kingdom' }).click();
  await page.waitForTimeout(450);
  await page.screenshot({ path: `${SCRATCH_DIR}/phase4-map-crystal.png` });

  await page.getByRole('button', { name: 'Open settings' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.getByRole('button', { name: 'RESET PROGRESS' }).click();
  await page.getByRole('button', { name: 'Yes, Reset' }).click();

  await expect(page.locator('#total-stars-value')).toHaveText('0 / 90');
  await expect(page.locator('.map-node[data-level-id="easy-01"]')).toHaveClass(/map-node--current/);
  await expect(page.locator('.map-node[data-level-id="easy-02"]')).toHaveClass(/map-node--locked/);

  expect(errors).toEqual([]);
});
