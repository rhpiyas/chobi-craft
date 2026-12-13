import { GESTURE_CONFIG } from '../data/gameConfig.js';

/**
 * Returns the visual bounding rectangle of a piece on the playfield canvas.
 * Tray pieces use their tray scale so 4, 6, 9, and 16 pieces never overlap.
 */
export function getPieceRenderRect(piece, isHeld = false) {
  const scale = piece.locked || isHeld || piece.onBoard ? 1 : piece.trayScale || 1;
  const w = piece.width * scale;
  const h = piece.height * scale;
  const cx = piece.x + piece.width / 2;
  const cy = piece.y + piece.height / 2;
  return {
    x: cx - w / 2,
    y: cy - h / 2,
    width: w,
    height: h,
  };
}

/**
 * Returns the top-most unlocked piece containing point (px, py), with optional padding
 * to make finger-pinch grabbing forgiving and accurate.
 */
export function hitTestPiece(pieces, px, py, hitPadding = 8) {
  let best = null;
  let bestZ = -Infinity;

  for (const piece of pieces) {
    if (piece.locked) {
      continue;
    }
    const rect = getPieceRenderRect(piece, false);
    const insideX = px >= rect.x - hitPadding && px <= rect.x + rect.width + hitPadding;
    const insideY = py >= rect.y - hitPadding && py <= rect.y + rect.height + hitPadding;
    if (insideX && insideY && piece.zOrder >= bestZ) {
      best = piece;
      bestZ = piece.zOrder;
    }
  }
  return best;
}

/**
 * Checks whether an unlocked piece center is within snap threshold of its target slot center.
 */
export function isWithinSnapThreshold(piece, snapRatio = GESTURE_CONFIG.snapDistanceRatio) {
  if (!piece || piece.locked) {
    return false;
  }
  const currCx = piece.x + piece.width / 2;
  const currCy = piece.y + piece.height / 2;
  const targetCx = piece.targetX + piece.width / 2;
  const targetCy = piece.targetY + piece.height / 2;
  const distance = Math.hypot(currCx - targetCx, currCy - targetCy);
  const threshold = Math.max(24, Math.min(piece.width, piece.height) * snapRatio);
  return distance <= threshold;
}

/**
 * Clamps a piece's center-mapped coordinates strictly inside the playable canvas area
 * using its active rendered dimensions.
 */
export function clampPieceToPlayfield(
  piece,
  playfieldWidth,
  playfieldHeight,
  margin = 6,
  isHeld = false
) {
  const scale = piece.locked || isHeld || piece.onBoard ? 1 : piece.trayScale || 1;
  const halfDiffW = (piece.width * (1 - scale)) / 2;
  const halfDiffH = (piece.height * (1 - scale)) / 2;
  const minX = margin - halfDiffW;
  const maxX = Math.max(minX, playfieldWidth - piece.width + halfDiffW - margin);
  const minY = margin - halfDiffH;
  const maxY = Math.max(minY, playfieldHeight - piece.height + halfDiffH - margin);
  piece.x = Math.max(minX, Math.min(maxX, piece.x));
  piece.y = Math.max(minY, Math.min(maxY, piece.y));
}
