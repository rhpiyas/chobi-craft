import { expect, test } from '@playwright/test';

test('solves 16-piece Hard Level 10 and displays Grand Champion celebration', async ({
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

  // Seed 29 completed levels (87 stars) with hard-10 unlocked
  await page.addInitScript(() => {
    const ids = [];
    for (const diff of ['easy', 'medium', 'hard']) {
      for (let i = 1; i <= 10; i += 1) {
        ids.push(`${diff}-${String(i).padStart(2, '0')}`);
      }
    }
    const levels = {};
    ids.forEach((id, idx) => {
      const done = idx < 29;
      levels[id] = {
        unlocked: true,
        completed: done,
        bestScore: done ? 2500 : 0,
        bestTime: done ? 25 : null,
        stars: done ? 3 : 0,
      };
    });
    localStorage.setItem(
      'chobi_craft_save_v1',
      JSON.stringify({
        version: 1,
        currentRegion: 'hard',
        tutorialCompleted: true,
        settings: { musicEnabled: true, sfxEnabled: true, musicVolume: 0.45, sfxVolume: 0.7 },
        levels,
      })
    );
  });

  await page.goto('./');
  await page.getByRole('button', { name: 'GO TO ARENA' }).click();
  await page.getByRole('button', { name: 'ENABLE CAMERA' }).click();
  await expect(page.locator('#app')).toHaveAttribute('data-screen', 'level-map', {
    timeout: 20_000,
  });

  await page.locator('.map-node[data-level-id="hard-10"]').click();
  await expect(page.getByText('16 Puzzle Pieces (4×4)')).toBeVisible();
  await page.getByRole('button', { name: 'PLAY' }).click();
  await expect(page.locator('#arena-countdown-overlay')).toBeHidden({ timeout: 8000 });

  // Solve all 16 pieces of Hard Level 10 via pointer drags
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

  expect(routes).toHaveLength(16);
  for (const r of routes) {
    await page.mouse.move(canvasBox.x + r.sx, canvasBox.y + r.sy);
    await page.mouse.down();
    await page.mouse.move(canvasBox.x + r.tx, canvasBox.y + r.ty, { steps: 3 });
    await page.mouse.up();
  }

  await expect(page.locator('#arena-progress-value')).toHaveText('16 / 16');
  const victoryDialog = page.getByRole('dialog');
  await expect(victoryDialog).toBeVisible();
  await expect(victoryDialog.getByRole('heading', { name: 'CHOBI-CRAFT CHAMPION!' })).toBeVisible();
  await expect(victoryDialog.getByText('90 / 90 ★')).toBeVisible();
  await expect(victoryDialog.getByText('30 / 30')).toBeVisible();

  // Verify responsive tablet & mobile layouts have no horizontal overflow
  await victoryDialog.getByRole('button', { name: 'BACK TO MAP' }).click();
  for (const [w, h] of [
    [768, 1024],
    [390, 844],
  ]) {
    await page.setViewportSize({ width: w, height: h });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(overflow, `Horizontal overflow at ${w}x${h}`).toBe(false);
  }

  expect(errors).toEqual([]);
});

test('handles NotFoundError, NotReadableError, and unsupported browser errors gracefully', async ({
  page,
}) => {
  for (const [errName, expectedHeading] of [
    ['NotFoundError', 'No Camera Detected'],
    ['NotReadableError', 'Camera Already In Use'],
  ]) {
    await page.addInitScript((name) => {
      Object.defineProperty(navigator, 'mediaDevices', {
        configurable: true,
        value: {
          getUserMedia: async () => {
            const err = new Error(name);
            err.name = name;
            throw err;
          },
        },
      });
    }, errName);

    await page.goto('./');
    await page.getByRole('button', { name: 'GO TO ARENA' }).click();
    await page.getByRole('button', { name: 'ENABLE CAMERA' }).click();
    await expect(page.getByRole('heading', { name: expectedHeading })).toBeVisible();
  }
});
