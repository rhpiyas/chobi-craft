/**
 * Resolves a relative public asset path against Vite's configured base URL.
 * Ensures assets load cleanly both in local dev and under GitHub Pages subpaths.
 * @param {string} relativePath
 * @returns {string}
 */
export function assetUrl(relativePath) {
  const cleanPath = String(relativePath).replace(/^\/+/, '');
  const base = import.meta.env.BASE_URL || './';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  return `${normalizedBase}${cleanPath}`;
}
