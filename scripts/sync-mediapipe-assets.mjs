import { cp, mkdir, access, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, '..');

const wasmSourceDir = path.join(projectRoot, 'node_modules', '@mediapipe', 'tasks-vision', 'wasm');
const modelsTargetDir = path.join(projectRoot, 'public', 'assets', 'models');
const wasmTargetDir = path.join(modelsTargetDir, 'wasm');
const modelFilePath = path.join(modelsTargetDir, 'hand_landmarker.task');
const MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/latest/hand_landmarker.task';

async function exists(targetPath) {
  try {
    await access(targetPath);
    return true;
  } catch {
    return false;
  }
}

async function syncMediaPipeAssets() {
  await mkdir(wasmTargetDir, { recursive: true });

  if (await exists(wasmSourceDir)) {
    await cp(wasmSourceDir, wasmTargetDir, { recursive: true, force: true });
    console.warn('Copied MediaPipe WASM files to public/assets/models/wasm');
  } else {
    throw new Error(`MediaPipe WASM source directory not found: ${wasmSourceDir}`);
  }

  if (!(await exists(modelFilePath))) {
    const response = await fetch(MODEL_URL);
    if (!response.ok) {
      throw new Error(`Failed to download hand_landmarker.task (${response.status})`);
    }
    const arrayBuffer = await response.arrayBuffer();
    await writeFile(modelFilePath, Buffer.from(arrayBuffer));
    console.warn(`Downloaded hand_landmarker.task (${arrayBuffer.byteLength} bytes)`);
  }
}

syncMediaPipeAssets().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
