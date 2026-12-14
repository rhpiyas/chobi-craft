import { expect, test } from '@playwright/test';

function attachErrorCollector(page) {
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
  return errors;
}

async function assertCameraAndTrackingLive(page) {
  await expect(page.locator('#arena-tracking-badge')).toHaveText('Hand Tracking Active', {
    timeout: 12_000,
  });

  await expect
    .poll(
      async () =>
        page.evaluate(() => {
          const video = document.querySelector('#arena-cam-video');
          const tracker = window.__CHOBI_APP__?.handTracker;
          const stream = video?.srcObject;
          const tracks = stream?.getVideoTracks?.() || [];
          return {
            hasVideoEl: Boolean(video),
            hasSrcObject: Boolean(stream),
            trackReadyState: tracks[0]?.readyState || null,
            videoReadyState: video?.readyState ?? 0,
            hasDimensions: (video?.videoWidth ?? 0) > 0 && (video?.videoHeight ?? 0) > 0,
            videoPlaying: video ? !video.paused : false,
            trackerRunning: Boolean(tracker?.isRunning),
            hasModel: Boolean(tracker?.handLandmarker),
            videoSynced: tracker?.videoElement === video,
            streamSynced: tracker?.stream === stream,
            rafActive: tracker?.rafId !== null && tracker?.rafId !== undefined,
          };
        }),
      { timeout: 12_000 }
    )
    .toEqual({
      hasVideoEl: true,
      hasSrcObject: true,
      trackReadyState: 'live',
      videoReadyState: 4,
      hasDimensions: true,
      videoPlaying: true,
      trackerRunning: true,
      hasModel: true,
      videoSynced: true,
      streamSynced: true,
      rafActive: true,
    });
}

async function assertCameraStoppedOnMap(page) {
  await expect(page.locator('#app')).toHaveAttribute('data-screen', 'level-map');
  await expect
    .poll(() =>
      page.evaluate(() => {
        const tracker = window.__CHOBI_APP__?.handTracker;
        return {
          hasStream: Boolean(tracker?.stream),
          isRunning: Boolean(tracker?.isRunning),
        };
      })
    )
    .toEqual({ hasStream: false, isRunning: false });
}

async function enterMapWithCamera(page) {
  await page.goto('./');
  await page.getByRole('button', { name: 'GO TO ARENA' }).click();
  await page.getByRole('button', { name: 'ENABLE CAMERA' }).click();
  await expect(page.locator('#app')).toHaveAttribute('data-screen', 'level-map', {
    timeout: 20_000,
  });
}

async function solveCurrentLevelViaGestures(page, { pieceLimit = Infinity } = {}) {
  await page.evaluate((limit) => {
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

    const targets = eng.pieces.filter((p) => !p.locked).slice(0, limit);
    targets.forEach((p, idx) => {
      const hand = idx % 2 === 0 ? 'Right' : 'Left';
      const sx = p.x + p.width / 2;
      const sy = p.y + p.height / 2;
      const tx = p.targetX + p.width / 2;
      const ty = p.targetY + p.height / 2;
      sendSeries(sx, sy, false, 12, hand);
      sendSeries(sx, sy, true, 3, hand);
      sendSeries(tx, ty, true, 14, hand);
      sendSeries(tx, ty, false, 3, hand);
    });
  }, pieceLimit);
}

function seedProgressScript(opts) {
  const ids = [];
  for (const diff of ['easy', 'medium', 'hard']) {
    for (let i = 1; i <= 10; i += 1) {
      ids.push(`${diff}-${String(i).padStart(2, '0')}`);
    }
  }
  const levels = {};
  ids.forEach((id, idx) => {
    const completed = idx < opts.unlockedUpToIndex;
    levels[id] = {
      unlocked: idx <= opts.unlockedUpToIndex,
      completed,
      bestScore: completed ? 1800 : 0,
      bestTime: completed ? 22 : null,
      stars: completed ? 3 : 0,
    };
  });
  localStorage.setItem(
    'chobi_craft_save_v1',
    JSON.stringify({
      version: 1,
      currentRegion: opts.currentRegion,
      tutorialCompleted: true,
      settings: { musicEnabled: true, sfxEnabled: true, musicVolume: 0.45, sfxVolume: 0.7 },
      levels,
    })
  );
}

test('consecutive NEXT LEVEL transitions (Easy 1 -> Easy 2 -> Easy 3) preserve live camera, frames, and gesture tracking', async ({
  page,
}) => {
  const errors = attachErrorCollector(page);
  await enterMapWithCamera(page);

  // Easy Level 1
  await page.locator('.map-node[data-level-id="easy-01"]').click();
  await page.getByRole('button', { name: 'PLAY' }).click();
  await page.getByRole('button', { name: 'START PUZZLE' }).click();
  await expect(page.locator('#arena-countdown-overlay')).toBeHidden({ timeout: 8000 });
  await assertCameraAndTrackingLive(page);
  await solveCurrentLevelViaGestures(page);

  // Transition 1: Easy 1 -> Easy 2 via NEXT LEVEL
  let dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: 'NEXT LEVEL' }).click();
  await expect(page.locator('.arena-level-name')).toHaveText('Whiskers the Cat');
  await expect(page.locator('#arena-countdown-overlay')).toBeHidden({ timeout: 8000 });
  await assertCameraAndTrackingLive(page);
  await expect(page.locator('#arena-progress-value')).toHaveText('0 / 4');

  // Solve Easy 2 with hand gestures to confirm tracking & gesture detector state reset cleanly
  await solveCurrentLevelViaGestures(page);

  // Transition 2: Easy 2 -> Easy 3 via NEXT LEVEL
  dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: 'NEXT LEVEL' }).click();
  await expect(page.locator('.arena-level-name')).toHaveText('Meadow Flutter');
  await expect(page.locator('#arena-countdown-overlay')).toBeHidden({ timeout: 8000 });
  await assertCameraAndTrackingLive(page);

  // Snap 1 piece on Easy 3 via gesture to verify full interactivity
  await solveCurrentLevelViaGestures(page, { pieceLimit: 1 });
  await expect(page.locator('#arena-progress-value')).toHaveText('1 / 4');

  expect(errors).toEqual([]);
});

test('cross-region NEXT LEVEL transition Easy 10 -> Medium 1 keeps camera and tracking live', async ({
  page,
}) => {
  const errors = attachErrorCollector(page);
  await page.addInitScript(seedProgressScript, {
    unlockedUpToIndex: 9,
    currentRegion: 'easy',
  });
  await enterMapWithCamera(page);

  await page.locator('.map-node[data-level-id="easy-10"]').click();
  await page.getByRole('button', { name: 'PLAY' }).click();
  await expect(page.locator('#arena-countdown-overlay')).toBeHidden({ timeout: 8000 });
  await assertCameraAndTrackingLive(page);
  await solveCurrentLevelViaGestures(page);

  // Easy 10 -> Medium 1
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: 'NEXT LEVEL' }).click();
  await expect(page.locator('.arena-level-name')).toHaveText('Emerald Woods');
  await expect(page.locator('#arena-countdown-overlay')).toBeHidden({ timeout: 8000 });
  await assertCameraAndTrackingLive(page);
  await solveCurrentLevelViaGestures(page, { pieceLimit: 1 });
  await expect(page.locator('#arena-progress-value')).toHaveText('1 / 9');

  expect(errors).toEqual([]);
});

test('cross-region NEXT LEVEL transition Medium 10 -> Hard 1 keeps camera and tracking live', async ({
  page,
}) => {
  const errors = attachErrorCollector(page);
  await page.addInitScript(seedProgressScript, {
    unlockedUpToIndex: 19,
    currentRegion: 'medium',
  });
  await enterMapWithCamera(page);

  await page.locator('.map-node[data-level-id="medium-10"]').click();
  await page.getByRole('button', { name: 'PLAY' }).click();
  await expect(page.locator('#arena-countdown-overlay')).toBeHidden({ timeout: 8000 });
  await assertCameraAndTrackingLive(page);
  await solveCurrentLevelViaGestures(page);

  // Medium 10 -> Hard 1
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: 'NEXT LEVEL' }).click();
  await expect(page.locator('.arena-level-name')).toHaveText('Royal Bastion');
  await expect(page.locator('#arena-countdown-overlay')).toBeHidden({ timeout: 8000 });
  await assertCameraAndTrackingLive(page);
  await solveCurrentLevelViaGestures(page, { pieceLimit: 1 });
  await expect(page.locator('#arena-progress-value')).toHaveText('1 / 16');

  expect(errors).toEqual([]);
});

test('Victory Replay, Gameplay Restart, and Back to Map -> Play preserve camera & tracking lifecycle', async ({
  page,
}) => {
  const errors = attachErrorCollector(page);
  await page.addInitScript(seedProgressScript, {
    unlockedUpToIndex: 0,
    currentRegion: 'easy',
  });
  await enterMapWithCamera(page);

  await page.locator('.map-node[data-level-id="easy-01"]').click();
  await page.getByRole('button', { name: 'PLAY' }).click();
  await expect(page.locator('#arena-countdown-overlay')).toBeHidden({ timeout: 8000 });
  await assertCameraAndTrackingLive(page);

  // Solve -> Victory modal -> REPLAY
  await solveCurrentLevelViaGestures(page);
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: 'REPLAY' }).click();
  await expect(page.locator('#arena-countdown-overlay')).toBeHidden({ timeout: 8000 });
  await expect(page.locator('#arena-progress-value')).toHaveText('0 / 4');
  await assertCameraAndTrackingLive(page);

  // Snap 1 piece -> Gameplay Restart button
  await solveCurrentLevelViaGestures(page, { pieceLimit: 1 });
  await expect(page.locator('#arena-progress-value')).toHaveText('1 / 4');
  await page.getByRole('button', { name: 'Restart' }).click();
  await expect(page.locator('#arena-countdown-overlay')).toBeHidden({ timeout: 8000 });
  await expect(page.locator('#arena-progress-value')).toHaveText('0 / 4');
  await assertCameraAndTrackingLive(page);

  // Back to Map -> verify camera stopped cleanly -> PLAY again -> verify camera restarts cleanly
  await page.getByRole('button', { name: 'Back to Map' }).click();
  await assertCameraStoppedOnMap(page);

  await page.locator('.map-node[data-level-id="easy-01"]').click();
  await page.getByRole('button', { name: 'PLAY' }).click();
  await expect(page.locator('#arena-countdown-overlay')).toBeHidden({ timeout: 8000 });
  await assertCameraAndTrackingLive(page);

  expect(errors).toEqual([]);
});

test('Arena handles camera permission denied with Retry recovery and hand tracking lost -> recovery cleanly', async ({
  page,
}) => {
  const errors = attachErrorCollector(page);
  await page.addInitScript(seedProgressScript, {
    unlockedUpToIndex: 0,
    currentRegion: 'easy',
  });
  await enterMapWithCamera(page);

  // Inject camera denial before launching level from Map
  await page.evaluate(() => {
    window.__ORIG_GET_USER_MEDIA__ = navigator.mediaDevices.getUserMedia.bind(
      navigator.mediaDevices
    );
    navigator.mediaDevices.getUserMedia = async () => {
      const err = new Error('Camera denied by user');
      err.name = 'NotAllowedError';
      throw err;
    };
  });

  await page.locator('.map-node[data-level-id="easy-01"]').click();
  await page.getByRole('button', { name: 'PLAY' }).click();

  // Retry overlay must appear cleanly instead of silently failing or starting countdown
  const errorOverlay = page.locator('#arena-camera-error-overlay');
  await expect(errorOverlay).toBeVisible();
  await expect(page.locator('#arena-countdown-overlay')).toBeHidden();
  await expect(page.locator('#arena-cam-retry-btn')).toBeVisible();

  // Restore permission and click RETRY CAMERA
  await page.evaluate(() => {
    navigator.mediaDevices.getUserMedia = window.__ORIG_GET_USER_MEDIA__;
  });
  await page.locator('#arena-cam-retry-btn').click();
  await expect(errorOverlay).toBeHidden();
  await expect(page.locator('#arena-countdown-overlay')).toBeHidden({ timeout: 8000 });
  await assertCameraAndTrackingLive(page);

  // Establish a tracked hand frame first, then trigger hand tracking lost and verify pause -> recovery
  await page.evaluate(() => {
    const arena = window.__CHOBI_ARENA__;
    const tracker = window.__CHOBI_APP__.handTracker;
    const lm = Array.from({ length: 21 }, () => ({ x: 0.5, y: 0.5, z: 0 }));
    lm[0] = { x: 0.5, y: 0.85, z: 0 };
    lm[9] = { x: 0.5, y: 0.55, z: 0 };
    lm[8] = { x: 0.5, y: 0.4, z: 0 };
    lm[4] = { x: 0.72, y: 0.4, z: 0 };
    arena.injectHandFrame(lm, 'Right');
    tracker.stopTrackingLoop();
    tracker.detector.processFrame(null, performance.now());
    tracker.emit(tracker.detector.processFrame(null, performance.now() + 1200));
  });
  await expect(page.locator('#arena-tracking-lost-overlay')).toBeVisible();

  // Re-establish hand frame -> resumes gameplay cleanly
  await page.evaluate(() => {
    const arena = window.__CHOBI_ARENA__;
    const lm = Array.from({ length: 21 }, () => ({ x: 0.5, y: 0.5, z: 0 }));
    lm[0] = { x: 0.5, y: 0.85, z: 0 };
    lm[9] = { x: 0.5, y: 0.55, z: 0 };
    lm[8] = { x: 0.5, y: 0.4, z: 0 };
    lm[4] = { x: 0.72, y: 0.4, z: 0 };
    arena.injectHandFrame(lm, 'Right');
  });
  await expect(page.locator('#arena-tracking-lost-overlay')).toBeHidden();

  await solveCurrentLevelViaGestures(page);
  await expect(page.getByRole('dialog')).toBeVisible();

  expect(errors).toEqual([]);
});

test('lost-hand fallback resumes time and carries mouse controls into Next Level', async ({ page }) => {
  await enterMapWithCamera(page);
  await page.locator('.map-node[data-level-id="easy-01"]').click();
  await page.getByRole('button', { name: 'PLAY' }).click();
  await page.getByRole('button', { name: 'START PUZZLE' }).click();
  await expect(page.locator('#arena-countdown-overlay')).toBeHidden();
  await solveCurrentLevelViaGestures(page, { pieceLimit: 1 });
  const elapsed = () => page.evaluate(() => window.__CHOBI_ARENA__.getElapsedMs());
  await page.evaluate(() => {
    const tracker = window.__CHOBI_APP__.handTracker;
    tracker.stopTrackingLoop();
    tracker.emit(tracker.detector.processFrame(null, performance.now() + 1200));
  });
  await expect(page.locator('#arena-tracking-lost-overlay')).toBeVisible();
  const paused = await elapsed();
  await page.locator('#tracking-resume-fallback-btn').click();
  await expect.poll(elapsed).toBeGreaterThan(paused + 200);
  const box = await page.locator('#puzzle-canvas').boundingBox();
  const pieces = await page.evaluate(() =>
    window.__CHOBI_ARENA__.getEngine().pieces.filter((piece) => !piece.locked)
  );
  for (const p of pieces) {
    await page.mouse.move(box.x + p.x + p.width / 2, box.y + p.y + p.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + p.targetX + p.width / 2, box.y + p.targetY + p.height / 2);
    await page.mouse.up();
  }
  await page.getByRole('button', { name: 'NEXT LEVEL' }).click();
  await expect(page.locator('#arena-tracking-badge')).toHaveText('Mouse / Touch Ready');
  expect(await page.evaluate(() => window.__CHOBI_APP__.handTracker.stream)).toBeNull();
});

test('artwork retry and webcam reconnection keep the round playable', async ({ page }) => {
  await enterMapWithCamera(page);
  await page.locator('.map-node[data-level-id="easy-01"]').click();
  const image = '**/puzzles/easy/level-01.webp';
  await page.route(image, (route) => route.abort());
  await page.getByRole('button', { name: 'PLAY' }).click();
  await expect(page.getByRole('button', { name: 'RETRY PUZZLE' })).toBeVisible();
  await page.unroute(image);
  await page.getByRole('button', { name: 'RETRY PUZZLE' }).click();
  await page.getByRole('button', { name: 'START PUZZLE' }).click();
  await expect(page.locator('#arena-countdown-overlay')).toBeHidden();
  await solveCurrentLevelViaGestures(page, { pieceLimit: 1 });
  await page.evaluate(() => window.__CHOBI_APP__.handTracker.stream.getVideoTracks()[0].stop());
  await expect(page.locator('#arena-camera-error-overlay')).toBeVisible();
  const elapsed = () => page.evaluate(() => window.__CHOBI_ARENA__.getElapsedMs());
  const paused = await elapsed();
  await page.getByRole('button', { name: 'RETRY CAMERA' }).click();
  await assertCameraAndTrackingLive(page);
  await expect(page.locator('#arena-countdown-overlay')).toBeHidden();
  await expect(page.locator('#arena-progress-value')).toHaveText('1 / 4');
  await expect.poll(elapsed).toBeGreaterThan(paused + 200);
});
