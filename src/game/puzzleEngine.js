import {
  clampPieceToPlayfield,
  getPieceRenderRect,
  hitTestPiece,
  isWithinSnapThreshold,
} from './collision.js';
import { createPuzzlePiece } from './puzzlePiece.js';

/**
 * Shuffles an array copy using Fisher-Yates, ensuring non-identity order when length > 1.
 */
export function shuffleIndices(count, randomFn = Math.random) {
  const arr = Array.from({ length: count }, (_, idx) => idx);
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(randomFn() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  if (count > 1 && arr.every((val, idx) => val === idx)) {
    [arr[0], arr[1]] = [arr[1], arr[0]];
  }
  return arr;
}

/**
 * Computes responsive 4:3 board rect and non-overlapping surrounding tray slots.
 * Guarantees all 4, 6, 9, and 16 piece puzzles fit cleanly without tray overlap.
 */
export function computePlayfieldLayout(playfieldW, playfieldH, rows, cols) {
  const safeW = Math.max(320, playfieldW);
  const safeH = Math.max(320, playfieldH);
  const count = rows * cols;
  const isWide = safeW >= 740;

  let boardW;
  let boardH;
  let boardX;
  let boardY;
  let trayBounds;

  if (isWide) {
    const maxBoardW = safeW * 0.54;
    const maxBoardH = safeH * 0.84;
    boardW = Math.min(maxBoardW, (maxBoardH * 4) / 3);
    boardH = (boardW * 3) / 4;
    boardX = Math.round((safeW * 0.57 - boardW) / 2);
    boardY = Math.round((safeH - boardH) / 2);
    trayBounds = {
      x: Math.round(safeW * 0.59),
      y: 16,
      width: Math.max(180, Math.round(safeW * 0.39)),
      height: Math.max(240, safeH - 32),
    };
  } else {
    const maxBoardW = safeW * 0.9;
    const maxBoardH = safeH * 0.48;
    boardW = Math.min(maxBoardW, (maxBoardH * 4) / 3);
    boardH = (boardW * 3) / 4;
    boardX = Math.round((safeW - boardW) / 2);
    boardY = 12;
    const trayTop = boardY + boardH + 14;
    trayBounds = {
      x: 12,
      y: trayTop,
      width: safeW - 24,
      height: Math.max(150, safeH - trayTop - 12),
    };
  }

  const pieceW = boardW / cols;
  const pieceH = boardH / rows;

  const trayCols = isWide
    ? count <= 6
      ? 2
      : count <= 9
        ? 3
        : 4
    : count <= 6
      ? 3
      : 4;
  const trayRows = Math.ceil(count / trayCols);
  const cellW = trayBounds.width / trayCols;
  const cellH = trayBounds.height / trayRows;

  const trayScale = Math.min(0.95, (cellW - 14) / pieceW, (cellH - 14) / pieceH);

  const traySlots = [];
  for (let i = 0; i < count; i += 1) {
    const tRow = Math.floor(i / trayCols);
    const tCol = i % trayCols;
    const slotCenterX = trayBounds.x + (tCol + 0.5) * cellW;
    const slotCenterY = trayBounds.y + (tRow + 0.5) * cellH;
    traySlots.push({
      x: slotCenterX - pieceW / 2,
      y: slotCenterY - pieceH / 2,
      trayScale,
    });
  }

  return {
    playfieldW: safeW,
    playfieldH: safeH,
    board: { x: boardX, y: boardY, width: boardW, height: boardH },
    pieceW,
    pieceH,
    trayBounds,
    traySlots,
  };
}

/**
 * Reusable puzzle generation, layout, drag-drop, snap, and Canvas rendering engine.
 */
export class PuzzleEngine {
  constructor({ level, image, playfieldWidth, playfieldHeight, randomFn = Math.random }) {
    this.level = level;
    this.image = image;
    this.randomFn = randomFn;
    this.pieces = [];
    this.layout = null;
    this.topZ = 10;
    this.activePieceId = null;
    this.dragOffsetX = 0;
    this.dragOffsetY = 0;
    this.hoveredPieceId = null;
    this.hintPieceId = null;
    this.hintTimer = 0;
    this.particles = [];

    this.#initPieces();
    this.resize(playfieldWidth, playfieldHeight, true);
  }

  #initPieces() {
    const { rows, cols } = this.level;
    const imgW = this.image?.naturalWidth || this.image?.width || 960;
    const imgH = this.image?.naturalHeight || this.image?.height || 720;
    const count = rows * cols;
    const slotOrder = shuffleIndices(count, this.randomFn);

    this.pieces = [];
    let idx = 0;
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const piece = createPuzzlePiece({
          row: r,
          col: c,
          rows,
          cols,
          imageWidth: imgW,
          imageHeight: imgH,
          index: idx,
        });
        piece.traySlotIndex = slotOrder[idx];
        piece.onBoard = false;
        this.pieces.push(piece);
        idx += 1;
      }
    }
    this.topZ = count + 1;
  }

  resize(playfieldWidth, playfieldHeight, resetUnlockedToTray = false) {
    const prevLayout = this.layout;
    const nextLayout = computePlayfieldLayout(
      playfieldWidth,
      playfieldHeight,
      this.level.rows,
      this.level.cols
    );
    this.layout = nextLayout;

    for (const piece of this.pieces) {
      const slot = nextLayout.traySlots[piece.traySlotIndex];
      piece.width = nextLayout.pieceW;
      piece.height = nextLayout.pieceH;
      piece.trayScale = slot.trayScale;
      piece.targetX = nextLayout.board.x + piece.col * nextLayout.pieceW;
      piece.targetY = nextLayout.board.y + piece.row * nextLayout.pieceH;
      piece.homeX = slot.x;
      piece.homeY = slot.y;

      if (piece.locked) {
        piece.x = piece.targetX;
        piece.y = piece.targetY;
      } else if (resetUnlockedToTray || !prevLayout || !piece.onBoard) {
        piece.x = piece.homeX;
        piece.y = piece.homeY;
        piece.onBoard = false;
      } else {
        const relX = piece.x / Math.max(1, prevLayout.playfieldW);
        const relY = piece.y / Math.max(1, prevLayout.playfieldH);
        piece.x = relX * nextLayout.playfieldW;
        piece.y = relY * nextLayout.playfieldH;
      }
      clampPieceToPlayfield(piece, nextLayout.playfieldW, nextLayout.playfieldH);
    }
  }

  reset() {
    this.activePieceId = null;
    this.hoveredPieceId = null;
    this.hintPieceId = null;
    this.hintTimer = 0;
    this.particles = [];
    this.#initPieces();
    this.resize(this.layout.playfieldW, this.layout.playfieldH, true);
  }

  getPlacedCount() {
    return this.pieces.filter((p) => p.locked).length;
  }

  isComplete() {
    return this.pieces.length > 0 && this.pieces.every((p) => p.locked);
  }

  getPieceById(id) {
    return this.pieces.find((p) => p.id === id) || null;
  }

  updateHover(px, py) {
    if (this.activePieceId) {
      this.hoveredPieceId = this.activePieceId;
      return this.getPieceById(this.activePieceId);
    }
    const piece = hitTestPiece(this.pieces, px, py);
    this.hoveredPieceId = piece ? piece.id : null;
    return piece;
  }

  grabAt(px, py) {
    if (this.activePieceId) {
      return this.getPieceById(this.activePieceId);
    }
    const piece = hitTestPiece(this.pieces, px, py);
    if (!piece) {
      return null;
    }
    this.topZ += 1;
    piece.zOrder = this.topZ;
    this.activePieceId = piece.id;
    // Center grabbed piece under cursor smoothly so full-size grab feels intuitive.
    this.dragOffsetX = piece.width / 2;
    this.dragOffsetY = piece.height / 2;
    piece.x = px - this.dragOffsetX;
    piece.y = py - this.dragOffsetY;
    clampPieceToPlayfield(piece, this.layout.playfieldW, this.layout.playfieldH, 6, true);
    return piece;
  }

  dragTo(px, py) {
    if (!this.activePieceId) {
      return null;
    }
    const piece = this.getPieceById(this.activePieceId);
    if (!piece || piece.locked) {
      this.activePieceId = null;
      return null;
    }
    piece.x = px - this.dragOffsetX;
    piece.y = py - this.dragOffsetY;
    clampPieceToPlayfield(piece, this.layout.playfieldW, this.layout.playfieldH, 6, true);
    return piece;
  }

  releaseActive() {
    if (!this.activePieceId) {
      return { outcome: 'none', piece: null };
    }
    const piece = this.getPieceById(this.activePieceId);
    this.activePieceId = null;

    if (!piece || piece.locked) {
      return { outcome: 'none', piece: null };
    }

    if (isWithinSnapThreshold(piece)) {
      piece.x = piece.targetX;
      piece.y = piece.targetY;
      piece.locked = true;
      piece.onBoard = true;
      piece.snapGlow = 1;
      this.#spawnSnapParticles(piece.targetX + piece.width / 2, piece.targetY + piece.height / 2);
      return { outcome: 'snapped', piece, completed: this.isComplete() };
    }

    const inBoard =
      piece.x + piece.width / 2 >= this.layout.board.x &&
      piece.x + piece.width / 2 <= this.layout.board.x + this.layout.board.width &&
      piece.y + piece.height / 2 >= this.layout.board.y &&
      piece.y + piece.height / 2 <= this.layout.board.y + this.layout.board.height;

    if (inBoard) {
      piece.errorFlash = 1;
    }

    // Return smoothly to its clean tray slot so pieces never stack or cover the board.
    piece.onBoard = false;
    piece.x = piece.homeX;
    piece.y = piece.homeY;
    clampPieceToPlayfield(piece, this.layout.playfieldW, this.layout.playfieldH);
    return { outcome: inBoard ? 'incorrect' : 'released', piece };
  }

  triggerHint() {
    const candidate = this.pieces.find((p) => !p.locked);
    if (!candidate) {
      return null;
    }
    this.hintPieceId = candidate.id;
    this.hintTimer = 2.6;
    return candidate;
  }

  stepAnimations(dtSeconds) {
    if (this.hintTimer > 0) {
      this.hintTimer = Math.max(0, this.hintTimer - dtSeconds);
      if (this.hintTimer === 0) {
        this.hintPieceId = null;
      }
    }

    for (const piece of this.pieces) {
      if (piece.snapGlow > 0) {
        piece.snapGlow = Math.max(0, piece.snapGlow - dtSeconds * 1.8);
      }
      if (piece.errorFlash > 0) {
        piece.errorFlash = Math.max(0, piece.errorFlash - dtSeconds * 2.2);
      }
    }

    for (let i = this.particles.length - 1; i >= 0; i -= 1) {
      const p = this.particles[i];
      p.x += p.vx * dtSeconds;
      p.y += p.vy * dtSeconds;
      p.life -= dtSeconds * 1.7;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
      }
    }
  }

  #spawnSnapParticles(cx, cy) {
    const colors = ['#fde047', '#38bdf8', '#6ee7b7', '#f472b6'];
    for (let i = 0; i < 14; i += 1) {
      const angle = (Math.PI * 2 * i) / 14;
      const speed = 55 + (i % 3) * 35;
      this.particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: 3.5 + (i % 3),
        color: colors[i % colors.length],
        life: 1,
      });
    }
  }

  render(ctx, cursorState = null) {
    if (!ctx || !this.layout) {
      return;
    }
    const { playfieldW, playfieldH, board, trayBounds, pieceW, pieceH } = this.layout;
    ctx.clearRect(0, 0, playfieldW, playfieldH);

    // Tray Background Zone
    ctx.save();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.5)';
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, trayBounds.x, trayBounds.y, trayBounds.width, trayBounds.height, 18);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Main Assembly Board Backdrop + Faint Guide Image
    ctx.save();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.55)';
    ctx.lineWidth = 3;
    drawRoundedRect(ctx, board.x - 4, board.y - 4, board.width + 8, board.height + 8, 16);
    ctx.fill();
    ctx.stroke();

    if (this.image) {
      ctx.globalAlpha = 0.16;
      ctx.drawImage(this.image, board.x, board.y, board.width, board.height);
      ctx.globalAlpha = 1;
    }

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
    ctx.lineWidth = 1.5;
    for (let r = 0; r < this.level.rows; r += 1) {
      for (let c = 0; c < this.level.cols; c += 1) {
        ctx.strokeRect(board.x + c * pieceW, board.y + r * pieceH, pieceW, pieceH);
      }
    }
    ctx.restore();

    // Locked Pieces First
    for (const piece of this.pieces) {
      if (piece.locked) {
        this.#drawPiece(ctx, piece, false, false);
      }
    }

    // Hint Target Highlight
    if (this.hintPieceId && this.hintTimer > 0) {
      const hintPiece = this.getPieceById(this.hintPieceId);
      if (hintPiece && !hintPiece.locked) {
        const hintRect = getPieceRenderRect(hintPiece, hintPiece.id === this.activePieceId);
        ctx.save();
        const pulse = 0.5 + 0.5 * Math.sin(performance.now() * 0.012);
        ctx.strokeStyle = `rgba(253, 224, 71, ${0.55 + pulse * 0.45})`;
        ctx.lineWidth = 4;
        ctx.setLineDash([8, 6]);
        ctx.strokeRect(hintPiece.targetX + 2, hintPiece.targetY + 2, hintPiece.width - 4, hintPiece.height - 4);
        ctx.strokeRect(hintRect.x - 4, hintRect.y - 4, hintRect.width + 8, hintRect.height + 8);
        ctx.restore();
      }
    }

    // Unlocked Pieces Sorted by Z-Order
    const unlocked = this.pieces
      .filter((p) => !p.locked)
      .sort((a, b) => a.zOrder - b.zOrder);

    for (const piece of unlocked) {
      const isHeld = piece.id === this.activePieceId;
      const isHovered = piece.id === this.hoveredPieceId;
      this.#drawPiece(ctx, piece, isHovered, isHeld);
    }

    // Snap Sparkle Particles
    for (const p of this.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Hand / Pointer Gesture Cursor
    if (cursorState?.visible) {
      ctx.save();
      const { x, y, isPinching } = cursorState;
      ctx.beginPath();
      ctx.arc(x, y, isPinching ? 14 : 18, 0, Math.PI * 2);
      ctx.fillStyle = isPinching ? 'rgba(34, 197, 94, 0.32)' : 'rgba(56, 189, 248, 0.25)';
      ctx.fill();
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = isPinching ? '#fde047' : '#38bdf8';
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(x, y, 5, 0, Math.PI * 2);
      ctx.fillStyle = isPinching ? '#fde047' : '#ffffff';
      ctx.fill();
      ctx.restore();
    }
  }

  #drawPiece(ctx, piece, isHovered, isHeld) {
    const rect = getPieceRenderRect(piece, isHeld);
    ctx.save();
    const cx = rect.x + rect.width / 2;
    const cy = rect.y + rect.height / 2;
    const scale = isHeld ? 1.06 : 1;

    ctx.translate(cx, cy);
    ctx.scale(scale, scale);

    if (!piece.locked) {
      ctx.shadowColor = isHeld ? 'rgba(253, 224, 71, 0.65)' : 'rgba(2, 6, 23, 0.55)';
      ctx.shadowBlur = isHeld ? 22 : 10;
      ctx.shadowOffsetY = isHeld ? 10 : 5;
    }

    const halfW = rect.width / 2;
    const halfH = rect.height / 2;

    if (this.image) {
      ctx.drawImage(
        this.image,
        piece.srcX,
        piece.srcY,
        piece.srcW,
        piece.srcH,
        -halfW,
        -halfH,
        rect.width,
        rect.height
      );
    } else {
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(-halfW, -halfH, rect.width, rect.height);
    }

    ctx.shadowColor = 'transparent';
    if (piece.errorFlash > 0) {
      ctx.fillStyle = `rgba(244, 63, 94, ${0.42 * piece.errorFlash})`;
      ctx.fillRect(-halfW, -halfH, rect.width, rect.height);
    }
    if (piece.snapGlow > 0) {
      ctx.strokeStyle = `rgba(253, 224, 71, ${piece.snapGlow})`;
      ctx.lineWidth = 5;
      ctx.strokeRect(-halfW, -halfH, rect.width, rect.height);
    }

    if (!piece.locked) {
      ctx.strokeStyle = isHeld ? '#fde047' : isHovered ? '#7dd3fc' : 'rgba(255, 255, 255, 0.72)';
      ctx.lineWidth = isHeld ? 4 : isHovered ? 3 : 2;
      ctx.strokeRect(-halfW, -halfH, rect.width, rect.height);
    }
    ctx.restore();
  }
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}
