import { expect, test } from '@playwright/test';

const SCRATCH_DIR =
  '/Users/rhpiyas/.gemini/antigravity/brain/a6c81d8e-31af-44f8-ad01-62ef842e769b/scratch';

test('camera permission flow loads local MediaPipe Hand Landmarker and transitions cleanly', async ({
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
  await page.getByRole('button', { name: 'GO TO ARENA' }).click();
  await expect(page.locator('#app')).toHaveAttribute('data-screen', 'camera-permission');
  await expect(page.locator('.camera-card')).toHaveCSS('opacity', '1');
  await page.screenshot({ path: `${SCRATCH_DIR}/phase3-camera-prompt.png` });

  await page.getByRole('button', { name: 'ENABLE CAMERA' }).click();

  // Wait for camera + local MediaPipe model initialization to finish and verify preview/map.
  await expect(page.locator('#app')).toHaveAttribute('data-screen', 'level-map', {
    timeout: 20_000,
  });

  // Verify camera stream was stopped when leaving setup for the Adventure Map.
  const hasLiveStream = await page.evaluate(() => Boolean(window.__CHOBI_APP__?.handTracker?.stream));
  expect(hasLiveStream).toBe(false);
  expect(errors).toEqual([]);
});

test('camera permission errors show Retry, Back, and Mouse/Touch fallback safely', async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: {
        getUserMedia: async () => {
          const err = new Error('Permission denied by user');
          err.name = 'NotAllowedError';
          throw err;
        },
      },
    });
  });

  await page.goto('./');
  await page.getByRole('button', { name: 'GO TO ARENA' }).click();
  await page.getByRole('button', { name: 'ENABLE CAMERA' }).click();

  await expect(page.getByRole('alert')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Camera Permission Needed' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'RETRY CAMERA' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'BACK' })).toBeVisible();
  await page.screenshot({ path: `${SCRATCH_DIR}/phase3-camera-error.png` });

  await page.getByRole('button', { name: 'PLAY WITH MOUSE / TOUCH' }).click();
  await expect(page.locator('#app')).toHaveAttribute('data-screen', 'level-map');
});
