import { access, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { LEVELS } from '../src/data/levels.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, '..');

describe('Local cartoon puzzle assets', () => {
  it('provides 30 unique valid 960x720 WebP artworks matching level configs', async () => {
    const seen = new Set();
    for (const level of LEVELS) {
      const fullPath = path.join(projectRoot, 'public', level.imagePath);
      await access(fullPath);
      const fileStat = await stat(fullPath);
      expect(fileStat.size).toBeGreaterThan(1024);

      const meta = await sharp(fullPath).metadata();
      expect(meta.format).toBe('webp');
      expect(meta.width).toBe(960);
      expect(meta.height).toBe(720);

      expect(seen.has(level.imagePath)).toBe(false);
      seen.add(level.imagePath);
    }
    expect(seen.size).toBe(30);
  });
});
