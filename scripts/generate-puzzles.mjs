import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Resvg } from '@resvg/resvg-js';
import sharp from 'sharp';
import { buildEasyScenes } from './artwork/scenesEasy.mjs';
import { buildMediumScenes } from './artwork/scenesMedium.mjs';
import { buildHardScenes } from './artwork/scenesHard.mjs';
import { CANVAS_H, CANVAS_W } from './artwork/svgPrimitives.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, '..');

async function writePuzzleGroup(difficulty, scenes) {
  const outDir = path.join(projectRoot, 'public', 'assets', 'puzzles', difficulty);
  await mkdir(outDir, { recursive: true });

  for (let i = 0; i < scenes.length; i += 1) {
    const levelNum = String(i + 1).padStart(2, '0');
    const outFile = path.join(outDir, `level-${levelNum}.webp`);
    const resvg = new Resvg(scenes[i], {
      fitTo: { mode: 'width', value: CANVAS_W },
    });
    const pngBuffer = resvg.render().asPng();
    const info = await sharp(pngBuffer)
      .resize(CANVAS_W, CANVAS_H)
      .webp({ quality: 88 })
      .toFile(outFile);

    if (info.width !== CANVAS_W || info.height !== CANVAS_H || info.size < 1024) {
      throw new Error(`Invalid generated artwork ${outFile}: ${JSON.stringify(info)}`);
    }
  }
}

async function generateAllPuzzles() {
  const easy = buildEasyScenes();
  const medium = buildMediumScenes();
  const hard = buildHardScenes();

  await writePuzzleGroup('easy', easy);
  await writePuzzleGroup('medium', medium);
  await writePuzzleGroup('hard', hard);

  console.warn(
    `Generated ${easy.length + medium.length + hard.length} cartoon puzzle WebP artworks (${CANVAS_W}x${CANVAS_H}).`
  );
}

generateAllPuzzles().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
