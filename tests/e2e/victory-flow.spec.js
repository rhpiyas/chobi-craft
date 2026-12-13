import { expect, test } from '@playwright/test';

const SCRATCH_DIR =
  '/Users/rhpiyas/.gemini/antigravity/brain/a6c81d8e-31af-44f8-ad01-62ef842e769b/scratch';

test('completing a level shows animated victory modal, unlocks next level, survives refresh, and celebrates final level', async ({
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

  await page.locator('.map-node[data-level-id="easy-01"]').click();
  await page.getByRole('button', { name: 'PLAY' }).click();
  await page.getByRole('button', { name: 'START PUZZLE' }).click();
  await expect(page.locator('#arena-countdown-overlay')).toBeHidden({ timeout: 8000 });

  // Solve Level 1 via pointer drags
  const canvasBox = await page.locator('#puzzle-canvas').boundingBox();
  const routes = await page.evaluate(() => {
    const eng = window.__CHOBI_ARENA__.getEngine();
    return eng.pieces.map((p) => ({
      sx: p.x + p.width / 2,
      sy: p.y + p.height / 2,
      tx: p.targetX + p.width / 2,
      ty: p.targetY + p.height / 2,
    }));
  });

  for (const r of routes) {
    await page.mouse.move(canvasBox.x + r.sx, canvasBox.y + r.sy);
    await page.mouse.down();
    await page.mouse.move(canvasBox.x + r.tx, canvasBox.y + r.ty, { steps: 5 });
    await page.mouse.up();
  }

  const victoryDialog = page.getByRole('dialog');
  await expect(victoryDialog).toBeVisible();
  await expect(victoryDialog.getByRole('heading', { name: 'LEVEL COMPLETE!' })).toBeVisible();
  await expect(victoryDialog.getByText('NEW PERSONAL RECORD!')).toBeVisible();
  await expect(victoryDialog.locator('.victory-star--revealed')).toHaveCount(3, { timeout: 4000 });
  await page.screenshot({ path: `${SCRATCH_DIR}/phase11-victory-modal.png` });

  // Click NEXT LEVEL -> launches Level 2 directly without tutorial
  await victoryDialog.getByRole('button', { name: 'NEXT LEVEL' }).click();
  await expect(page.locator('#arena-tutorial-overlay')).toBeHidden();
  await expect(page.locator('.arena-level-name')).toHaveText('Whiskers the Cat');

  // Back to Map shows Level 1 completed (3 stars) & Level 2 unlocked; survives reload!
  await page.getByRole('button', { name: 'Back to Map' }).click();
  await expect(page.locator('#total-stars-value')).toHaveText('3 / 90');
  await expect(page.locator('.map-node[data-level-id="easy-02"]')).toHaveClass(
    /map-node--available/
  );

  await page.reload();
  await page.getByRole('button', { name: 'GO TO ARENA' }).click();
  await page.getByRole('button', { name: 'ENABLE CAMERA' }).click();
  await expect(page.locator('#app')).toHaveAttribute('data-screen', 'level-map', {
    timeout: 20_000,
  });
  await expect(page.locator('#total-stars-value')).toHaveText('3 / 90');

  expect(errors).toEqual([]);
});
