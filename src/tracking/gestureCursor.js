const HAND_CONNECTIONS = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [17, 18], [18, 19], [19, 20],
  [0, 17],
];

/**
 * Draws a mirrored hand skeleton onto the preview canvas matching the mirrored webcam video.
 * @param {HTMLCanvasElement} canvas
 * @param {ReturnType<import('./gestureDetector.js').GestureDetector['processFrame']>} frame
 */
export function drawHandSkeletonOverlay(canvas, frame) {
  if (!canvas) {
    return;
  }
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return;
  }

  const width = canvas.width;
  const height = canvas.height;
  ctx.clearRect(0, 0, width, height);

  if (!frame?.hasHand || !Array.isArray(frame.landmarks)) {
    return;
  }

  const landmarks = frame.landmarks;
  const toPoint = (lm) => ({
    x: (1 - lm.x) * width,
    y: lm.y * height,
  });

  ctx.lineWidth = 2.5;
  ctx.strokeStyle = frame.isPinching ? '#fde047' : '#38bdf8';
  ctx.lineCap = 'round';

  for (const [startIdx, endIdx] of HAND_CONNECTIONS) {
    const a = landmarks[startIdx];
    const b = landmarks[endIdx];
    if (!a || !b) {
      continue;
    }
    const pa = toPoint(a);
    const pb = toPoint(b);
    ctx.beginPath();
    ctx.moveTo(pa.x, pa.y);
    ctx.lineTo(pb.x, pb.y);
    ctx.stroke();
  }

  // Highlight pinch span between thumb tip (4) and index tip (8).
  const thumb = toPoint(landmarks[4]);
  const index = toPoint(landmarks[8]);
  ctx.beginPath();
  ctx.strokeStyle = frame.isPinching ? '#22c55e' : '#f472b6';
  ctx.lineWidth = frame.isPinching ? 4 : 2;
  ctx.setLineDash(frame.isPinching ? [] : [4, 4]);
  ctx.moveTo(thumb.x, thumb.y);
  ctx.lineTo(index.x, index.y);
  ctx.stroke();
  ctx.setLineDash([]);

  for (let i = 0; i < landmarks.length; i += 1) {
    const pt = toPoint(landmarks[i]);
    const isKey = i === 0 || i === 4 || i === 8;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, isKey ? 5 : 2.8, 0, Math.PI * 2);
    ctx.fillStyle = i === 4 || i === 8 ? (frame.isPinching ? '#22c55e' : '#fde047') : '#ffffff';
    ctx.fill();
    if (isKey) {
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = '#0f172a';
      ctx.stroke();
    }
  }
}
