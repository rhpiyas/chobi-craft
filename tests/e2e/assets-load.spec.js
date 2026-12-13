import { expect, test } from '@playwright/test';
import { LEVELS } from '../../src/data/levels.js';

test('all 30 local cartoon puzzle artworks load cleanly in the browser', async ({ page }) => {
  await page.goto('./');
  const results = await page.evaluate(async (paths) => {
    return Promise.all(
      paths.map(
        (relPath) =>
          new Promise((resolve) => {
            const img = new Image();
            img.onload = () =>
              resolve({ path: relPath, ok: img.naturalWidth === 960 && img.naturalHeight === 720 });
            img.onerror = () => resolve({ path: relPath, ok: false });
            img.src = `./${relPath}`;
          })
      )
    );
  }, LEVELS.map((l) => l.imagePath));

  expect(results).toHaveLength(30);
  for (const item of results) {
    expect(item.ok, `Asset failed to load cleanly: ${item.path}`).toBe(true);
  }
});
