import { expect, test } from '@playwright/test';

const SCRATCH_DIR =
  '/Users/rhpiyas/.gemini/antigravity/brain/a6c81d8e-31af-44f8-ad01-62ef842e769b/scratch';

test('puzzle engine renders pieces, supports drag/snap to completion, hint, and restart', async ({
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

  await page.getByRole('button', { name: 'Hint' }).click();
  await expect(page.locator('#arena-feedback-toast')).toBeVisible();
  await page.screenshot({ path: `${SCRATCH_DIR}/phase7-arena-board.png` });

  // Read live piece tray coordinates and target slots from the running canvas engine,
  // then drag each piece via real mouse pointer events to snap all 4 pieces!
  const canvasBox = await page.locator('#puzzle-canvas').boundingBox();
  const pieceRoutes = await page.evaluate(() => {
    const eng = window.__CHOBI_ARENA__.getEngine();
    return eng.pieces.map((p) => {
      const scale = p.trayScale || 1;
      const cx = p.x + p.width / 2;
      const cy = p.y + p.height / 2;
      const tx = p.targetX + p.width / 2;
      const ty = p.targetY + p.height / 2;
      return { id: p.id, startX: cx, startY: cy, endX: tx, endY: ty, scale };
    });
  });

  expect(pieceRoutes).toHaveLength(4);
  for (const route of pieceRoutes) {
    await page.mouse.move(canvasBox.x + route.startX, canvasBox.y + route.startY);
    await page.mouse.down();
    await page.mouse.move(canvasBox.x + route.endX, canvasBox.y + route.endY, { steps: 6 });
    await page.mouse.up();
  }

  await expect(page.locator('#arena-progress-value')).toHaveText('4 / 4');
  await page.screenshot({ path: `${SCRATCH_DIR}/phase7-arena-solved.png` });

  await page.getByRole('button', { name: 'REPLAY' }).click();
  await expect(page.locator('#arena-countdown-overlay')).toBeHidden({ timeout: 8000 });
  await expect(page.locator('#arena-progress-value')).toHaveText('0 / 4');

  expect(errors).toEqual([]);
});
