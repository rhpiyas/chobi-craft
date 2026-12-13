/**
 * Creates a normalized puzzle piece descriptor for a grid cell (row, col).
 */
export function createPuzzlePiece({
  row,
  col,
  rows,
  cols,
  imageWidth,
  imageHeight,
  index,
}) {
  const srcW = imageWidth / cols;
  const srcH = imageHeight / rows;

  return {
    id: `r${row}-c${col}`,
    index,
    row,
    col,
    srcX: col * srcW,
    srcY: row * srcH,
    srcW,
    srcH,
    targetX: 0,
    targetY: 0,
    homeX: 0,
    homeY: 0,
    x: 0,
    y: 0,
    width: 0,
    height: 0,
    locked: false,
    zOrder: index + 1,
    snapGlow: 0,
    errorFlash: 0,
  };
}
