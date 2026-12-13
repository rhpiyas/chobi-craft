import { expect, test } from '@playwright/test';

const SCRATCH_DIR =
  '/Users/rhpiyas/.gemini/antigravity/brain/a6c81d8e-31af-44f8-ad01-62ef842e769b/scratch';

test('simulated hand gestures complete a puzzle and handle tracking-loss pause/resume', async ({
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

  // Verify gesture tutorial appears on first play
  const tutorialDialog = page.locator('#arena-tutorial-overlay .tutorial-card');
  await expect(tutorialDialog).toBeVisible();
  await page.screenshot({ path: `${SCRATCH_DIR}/phase8-gesture-tutorial.png` });

  await page.getByRole('button', { name: 'START PUZZLE' }).click();
  await expect(page.locator('#arena-countdown-overlay')).toBeHidden({ timeout: 8000 });

  // Snap first 2 pieces using simulated Right & Left hands
  await page.evaluate(() => {
    const arena = window.__CHOBI_ARENA__;
    const eng = arena.getEngine();
    const { playfieldW, playfieldH } = eng.layout;

    function makeLandmarks(px, py, pinching) {
      const normX = 0.08 + (px / playfieldW) * 0.84;
      const normY = 0.08 + (py / playfieldH) * 0.84;
      const rawX = 1 - normX;
      const lm = Array.from({ length: 21 }, () => ({ x: rawX, y: normY + 0.15, z: 0 }));
      lm[0] = { x: rawX, y: Math.min(0.99, normY + 0.35), z: 0 };
      lm[5] = { x: rawX - 0.04, y: normY + 0.1, z: 0 };
      lm[9] = { x: rawX, y: Math.min(0.95, normY + 0.05), z: 0 };
      lm[8] = { x: rawX, y: normY, z: 0 };
      lm[4] = { x: rawX + (pinching ? 0.02 : 0.22), y: normY, z: 0 };
      return lm;
    }

    function sendSeries(px, py, pinching, frames, handedness) {
      for (let i = 0; i < frames; i += 1) {
        arena.injectHandFrame(makeLandmarks(px, py, pinching), handedness);
      }
    }

    for (let idx = 0; idx < 2; idx += 1) {
      const p = eng.pieces[idx];
      const hand = idx % 2 === 0 ? 'Right' : 'Left';
      const sx = p.x + p.width / 2;
      const sy = p.y + p.height / 2;
      const tx = p.targetX + p.width / 2;
      const ty = p.targetY + p.height / 2;
      sendSeries(sx, sy, false, 12, hand);
      sendSeries(sx, sy, true, 3, hand);
      sendSeries(tx, ty, true, 14, hand);
      sendSeries(tx, ty, false, 3, hand);
    }
  });

  await expect(page.locator('#arena-progress-value')).toHaveText('2 / 4');

  // Verify tracking loss auto-pauses during gameplay and auto-resumes when hand returns
  await page.evaluate(() => {
    const tracker = window.__CHOBI_APP__.handTracker;
    tracker.stopTrackingLoop();
    tracker.detector.processFrame(null, performance.now());
    tracker.emit(tracker.detector.processFrame(null, performance.now() + 1200));
  });
  await expect(page.locator('#arena-tracking-lost-overlay')).toBeVisible();

  await page.evaluate(() => {
    const arena = window.__CHOBI_ARENA__;
    const lm = Array.from({ length: 21 }, () => ({ x: 0.5, y: 0.5, z: 0 }));
    lm[0] = { x: 0.5, y: 0.85, z: 0 };
    lm[9] = { x: 0.5, y: 0.55, z: 0 };
    lm[8] = { x: 0.5, y: 0.4, z: 0 };
    lm[4] = { x: 0.72, y: 0.4, z: 0 };
    arena.injectHandFrame(lm, 'Left');
  });
  await expect(page.locator('#arena-tracking-lost-overlay')).toBeHidden();

  // Snap remaining 2 pieces via simulated gestures
  await page.evaluate(() => {
    const arena = window.__CHOBI_ARENA__;
    const eng = arena.getEngine();
    const { playfieldW, playfieldH } = eng.layout;

    function makeLandmarks(px, py, pinching) {
      const normX = 0.08 + (px / playfieldW) * 0.84;
      const normY = 0.08 + (py / playfieldH) * 0.84;
      const rawX = 1 - normX;
      const lm = Array.from({ length: 21 }, () => ({ x: rawX, y: normY + 0.15, z: 0 }));
      lm[0] = { x: rawX, y: Math.min(0.99, normY + 0.35), z: 0 };
      lm[5] = { x: rawX - 0.04, y: normY + 0.1, z: 0 };
      lm[9] = { x: rawX, y: Math.min(0.95, normY + 0.05), z: 0 };
      lm[8] = { x: rawX, y: normY, z: 0 };
      lm[4] = { x: rawX + (pinching ? 0.02 : 0.22), y: normY, z: 0 };
      return lm;
    }

    function sendSeries(px, py, pinching, frames, handedness) {
      for (let i = 0; i < frames; i += 1) {
        arena.injectHandFrame(makeLandmarks(px, py, pinching), handedness);
      }
    }

    for (let idx = 2; idx < 4; idx += 1) {
      const p = eng.pieces[idx];
      const hand = idx % 2 === 0 ? 'Right' : 'Left';
      const sx = p.x + p.width / 2;
      const sy = p.y + p.height / 2;
      const tx = p.targetX + p.width / 2;
      const ty = p.targetY + p.height / 2;
      sendSeries(sx, sy, false, 12, hand);
      sendSeries(sx, sy, true, 3, hand);
      sendSeries(tx, ty, true, 14, hand);
      sendSeries(tx, ty, false, 3, hand);
    }
  });

  await expect(page.locator('#arena-progress-value')).toHaveText('4 / 4');
  await expect(page.getByRole('heading', { name: 'LEVEL COMPLETE!' })).toBeVisible();
  await page.screenshot({ path: `${SCRATCH_DIR}/phase8-gesture-complete.png` });

  expect(errors).toEqual([]);
});
