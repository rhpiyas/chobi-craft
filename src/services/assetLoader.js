import { assetUrl } from '../utils/assetUrl.js';

const imageCache = new Map();

/**
 * Preloads and caches an HTMLImageElement for a local puzzle artwork path.
 * @param {string} relativePath
 * @returns {Promise<HTMLImageElement>}
 */
export function loadPuzzleImage(relativePath) {
  const url = assetUrl(relativePath);
  if (imageCache.has(url)) {
    return imageCache.get(url);
  }

  const promise = new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = () => {
      imageCache.delete(url);
      reject(new Error(`Failed to load puzzle artwork: ${url}`));
    };
    img.src = url;
  });

  imageCache.set(url, promise);
  return promise;
}
