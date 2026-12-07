// src/utils/tileRenderer.js
import { ELEVATOR_COLS, GRID_COLS, GRID_ROWS } from '../data/strata';

export const TILE_SIZE = 32;

function tileHash(x, y, seed = 1) {
  const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453123;
  return n - Math.floor(n);
}

export function drawStratumMap(ctx, stratum, time) {
  const { palette, pattern } = stratum;

  const bgGrad = ctx.createLinearGradient(0, 0, 0, GRID_ROWS * TILE_SIZE);
  bgGrad.addColorStop(0, palette.bgTop);
  bgGrad.addColorStop(1, palette.bgBottom);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, GRID_COLS * TILE_SIZE, GRID_ROWS * TILE_SIZE);

  // Drifting pixel clouds on the Surface
  if (pattern === 'sky') {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.38)';
    for (let i = 0; i < 5; i++) {
      const cx = ((i * 220 + time * 12) % (GRID_COLS * TILE_SIZE + 120)) - 60;
      const cy = 22 + (i % 2) * 18;
      ctx.fillRect(cx, cy, 52, 12);
      ctx.fillRect(cx + 12, cy - 6, 28, 6);
    }
  }

  for (let row = 0; row < GRID_ROWS; row++) {
    for (let col = 0; col < GRID_COLS; col++) {
      const px = col * TILE_SIZE;
      const py = row * TILE_SIZE;
      const isElevator = ELEVATOR_COLS.includes(col);
      const isBorderWall =
        row === 0 ||
        row === GRID_ROWS - 1 ||
        col === 0 ||
        col === GRID_COLS - 1;

      if (isElevator) {
        drawElevatorShaftTile(ctx, px, py, col, row, stratum, time);
        continue;
      }

      if (isBorderWall) {
        if (pattern === 'sky' && row < 3) continue;
        drawWallTile(ctx, px, py, col, row, stratum);
        continue;
      }

      if (pattern === 'sky' && row < 3) continue;

      drawFloorTile(ctx, px, py, col, row, stratum, time);
    }
  }
}

function drawWallTile(ctx, px, py, col, row, stratum) {
  const { palette } = stratum;
  ctx.fillStyle = palette.wall;
  ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

  const h = tileHash(col, row, 3);
  ctx.fillStyle = palette.floorAlt;
  ctx.fillRect(px + 2, py + 2, TILE_SIZE - 4, 4);

  if (h > 0.45) {
    ctx.fillStyle = palette.accent;
    ctx.globalAlpha = 0.22;
    ctx.fillRect(px + 6, py + 12, 10, 4);
    ctx.fillRect(px + 14, py + 20, 8, 4);
    ctx.globalAlpha = 1.0;
  }
}

function drawFloorTile(ctx, px, py, col, row, stratum, time) {
  const { palette, pattern } = stratum;
  const h = tileHash(col, row, 7);

  ctx.fillStyle = (col + row) % 2 === 0 ? palette.floor : palette.floorAlt;
  ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

  ctx.fillStyle = 'rgba(0, 0, 0, 0.14)';
  ctx.fillRect(px, py + TILE_SIZE - 2, TILE_SIZE, 2);
  ctx.fillRect(px + TILE_SIZE - 2, py, 2, TILE_SIZE);

  switch (pattern) {
    case 'sky': {
      if (row === 3) {
        ctx.fillStyle = '#84cc16';
        ctx.fillRect(px, py, TILE_SIZE, 6);
      }
      if (h > 0.8) {
        ctx.fillStyle = h > 0.9 ? '#fef08a' : '#f472b6';
        ctx.fillRect(px + 12, py + 12, 4, 4);
        ctx.fillStyle = '#bef264';
        ctx.fillRect(px + 12, py + 16, 4, 4);
      }
      break;
    }
    case 'granite': {
      if (h > 0.84) {
        ctx.fillStyle = '#d4d4d8';
        ctx.fillRect(px + 8, py + 8, 12, 12);
        ctx.fillStyle = '#52525b';
        ctx.fillRect(px + 10, py + 10, 8, 8);
        ctx.fillStyle = '#e4e4e7';
        ctx.fillRect(px + 12, py + 12, 4, 4);
      } else if (h > 0.4) {
        ctx.fillStyle = 'rgba(255,255,255,0.12)';
        ctx.fillRect(px + 6, py + 18, 4, 4);
        ctx.fillRect(px + 20, py + 8, 4, 4);
      }
      break;
    }
    case 'basalt': {
      if (h > 0.76) {
        ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
        ctx.fillRect(px + 4, py + 14, 16, 3);
        ctx.fillRect(px + 16, py + 17, 10, 3);
      }
      break;
    }
    case 'asthenosphere': {
      if (h > 0.72) {
        const pulse = 0.55 + 0.45 * Math.sin(time * 3.5 + col + row);
        ctx.fillStyle = `rgba(251, 146, 60, ${pulse.toFixed(2)})`;
        ctx.fillRect(px + 4, py + 10, 20, 4);
        ctx.fillStyle = `rgba(254, 240, 138, ${(pulse * 0.9).toFixed(2)})`;
        ctx.fillRect(px + 8, py + 11, 10, 2);
      }
      break;
    }
    case 'perovskite': {
      if (h > 0.68) {
        ctx.strokeStyle = 'rgba(251, 113, 133, 0.35)';
        ctx.lineWidth = 2;
        ctx.strokeRect(px + 6, py + 6, TILE_SIZE - 12, TILE_SIZE - 12);
      }
      break;
    }
    case 'outer_core': {
      const wave = Math.sin(time * 2.5 + col * 0.6 + row * 0.4);
      if (wave > 0.25) {
        ctx.fillStyle = 'rgba(254, 243, 199, 0.28)';
        ctx.fillRect(px + 4, py + 12, 24, 4);
      }
      break;
    }
    case 'inner_core': {
      const shimmer = 0.2 + 0.25 * Math.sin(time * 4 + col * 1.3 - row);
      ctx.fillStyle = `rgba(255, 255, 255, ${shimmer.toFixed(2)})`;
      ctx.fillRect(px + 6, py + 6, 8, 8);
      ctx.fillRect(px + 18, py + 18, 8, 8);
      break;
    }
    default:
      break;
  }
}

function drawElevatorShaftTile(ctx, px, py, col, row, stratum, time) {
  ctx.fillStyle = '#090d16';
  ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

  ctx.fillStyle = '#334155';
  if (col === ELEVATOR_COLS[0]) {
    ctx.fillRect(px, py, 5, TILE_SIZE);
  }
  if (col === ELEVATOR_COLS[ELEVATOR_COLS.length - 1]) {
    ctx.fillRect(px + TILE_SIZE - 5, py, 5, TILE_SIZE);
  }

  if (col === ELEVATOR_COLS[1]) {
    const offset = (time * 24) % 16;
    ctx.fillStyle = stratum.palette.accent;
    ctx.globalAlpha = 0.45;
    ctx.fillRect(px + 10, py + offset, 12, 3);
    ctx.fillRect(px + 13, py + offset + 3, 6, 3);
    ctx.globalAlpha = 1.0;
  }

  ctx.fillStyle = 'rgba(148, 163, 184, 0.16)';
  ctx.fillRect(px + 4, py + 14, TILE_SIZE - 8, 4);
}

function drawPixelAvatarStation(ctx, cx, cy, time) {
  const bob = Math.sin(time * 2.8) * 2;

  // Holographic base pad
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(cx - 18, cy + 8, 36, 10);
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2;
  ctx.strokeRect(cx - 18, cy + 8, 36, 10);

  // Legs
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(cx - 8, cy + 1 - bob, 6, 9);
  ctx.fillRect(cx + 2, cy + 1 - bob, 6, 9);

  // Jacket / Hoodie
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(cx - 10, cy - 12 - bob, 20, 14);
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(cx - 2, cy - 12 - bob, 4, 14);

  // Head
  ctx.fillStyle = '#d99b66';
  ctx.fillRect(cx - 8, cy - 25 - bob, 16, 13);

  // Hair
  ctx.fillStyle = '#090a0f';
  ctx.fillRect(cx - 9, cy - 28 - bob, 18, 6);
  ctx.fillRect(cx - 9, cy - 24 - bob, 3, 6);
  ctx.fillRect(cx + 6, cy - 24 - bob, 3, 6);

  // Glasses & Eyes
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(cx - 6, cy - 20 - bob, 5, 4);
  ctx.fillRect(cx + 1, cy - 20 - bob, 5, 4);
  ctx.fillRect(cx - 1, cy - 19 - bob, 2, 2);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(cx - 5, cy - 19 - bob, 3, 2);
  ctx.fillRect(cx + 2, cy - 19 - bob, 3, 2);
}

function drawCustomLandmarkSprite(ctx, type, cx, cy, accent, time) {
  const bob = Math.sin(time * 3.0) * 3;

  // Heavy dark pedestal base with bright trim
  ctx.fillStyle = '#090a0f';
  ctx.fillRect(cx - 22, cy + 8, 44, 14);
  ctx.fillStyle = '#334155';
  ctx.fillRect(cx - 20, cy + 10, 40, 10);
  ctx.fillStyle = accent;
  ctx.fillRect(cx - 18, cy + 8, 36, 3);

  switch (type) {
    case 'radio': {
      ctx.fillStyle = '#090a0f';
      ctx.fillRect(cx - 6, cy - 10, 12, 18);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(cx - 4, cy - 8, 8, 16);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(cx - 16, cy - 24 + bob, 32, 14);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(cx - 12, cy - 22 + bob, 24, 8);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(cx - 2, cy - 34 + bob, 4, 12);
      ctx.fillRect(cx - 5, cy - 36 + bob, 10, 4);
      break;
    }

    case 'crystal': {
      ctx.fillStyle = '#090a0f';
      ctx.fillRect(cx - 18, cy - 32 + bob, 36, 38);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(cx - 15, cy - 29 + bob, 30, 32);
      for (let i = 0; i < 3; i++) {
        const by = cy - 25 + i * 10 + bob;
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(cx - 12, by, 24, 7);
        ctx.fillStyle = i === 1 ? '#38bdf8' : '#22c55e';
        ctx.fillRect(cx - 9, by + 2, 4, 3);
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(cx - 2, by + 2, 11, 3);
      }
      break;
    }

    case 'fossil': {
      ctx.fillStyle = '#090a0f';
      ctx.fillRect(cx - 18, cy - 30 + bob, 36, 34);
      ctx.fillStyle = '#eab308';
      ctx.fillRect(cx - 15, cy - 27 + bob, 30, 28);
      ctx.fillStyle = '#713f12';
      ctx.fillRect(cx - 11, cy - 23 + bob, 22, 20);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(cx - 7, cy - 19 + bob, 14, 12);
      ctx.fillStyle = '#854d0e';
      ctx.fillRect(cx - 3, cy - 15 + bob, 6, 6);
      break;
    }

    case 'well-log':
    case 'anvil': {
      ctx.fillStyle = '#090a0f';
      ctx.fillRect(cx - 16, cy - 36 + bob, 32, 42);
      ctx.fillStyle = '#f97316';
      ctx.fillRect(cx - 12, cy - 12 + bob, 24, 16);
      ctx.fillRect(cx - 8, cy - 24 + bob, 16, 12);
      ctx.fillRect(cx - 4, cy - 34 + bob, 8, 10);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(cx - 2, cy - 32 + bob, 4, 34);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(cx - 6, cy - 18 + bob, 12, 4);
      break;
    }

    case 'shrine': {
      ctx.fillStyle = '#090a0f';
      ctx.fillRect(cx - 18, cy - 34 + bob, 36, 38);
      ctx.fillStyle = '#7c2d12';
      ctx.fillRect(cx - 15, cy - 31 + bob, 30, 32);
      ctx.fillStyle = '#fb923c';
      ctx.fillRect(cx - 10, cy - 25 + bob, 20, 20);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(cx - 5, cy - 20 + bob, 10, 10);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(cx - 13, cy - 28 + bob, 5, 5);
      ctx.fillRect(cx + 8, cy - 28 + bob, 5, 5);
      ctx.fillRect(cx - 13, cy - 7 + bob, 5, 5);
      ctx.fillRect(cx + 8, cy - 7 + bob, 5, 5);
      break;
    }

    case 'python-lib': {
      ctx.fillStyle = '#090a0f';
      ctx.fillRect(cx - 18, cy - 30 + bob, 36, 34);
      ctx.fillStyle = '#2563eb';
      ctx.fillRect(cx - 15, cy - 27 + bob, 15, 28);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(cx, cy - 27 + bob, 15, 28);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(cx - 11, cy - 21 + bob, 8, 3);
      ctx.fillRect(cx - 11, cy - 14 + bob, 8, 3);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(cx + 3, cy - 18 + bob, 8, 3);
      ctx.fillRect(cx + 3, cy - 11 + bob, 8, 3);
      break;
    }

    case 'forge': {
      ctx.fillStyle = '#090a0f';
      ctx.fillRect(cx - 20, cy - 26 + bob, 40, 30);
      ctx.fillStyle = '#475569';
      ctx.fillRect(cx - 18, cy - 23 + bob, 36, 12);
      ctx.fillRect(cx - 10, cy - 11 + bob, 20, 12);
      ctx.fillStyle = '#fb923c';
      ctx.fillRect(cx - 16, cy - 23 + bob, 32, 4);
      break;
    }

    case 'dynamo': {
      ctx.fillStyle = '#090a0f';
      ctx.fillRect(cx - 18, cy - 34 + bob, 36, 38);
      ctx.fillStyle = '#b45309';
      ctx.fillRect(cx - 14, cy - 30 + bob, 28, 30);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(cx - 16, cy - 26 + bob, 32, 5);
      ctx.fillRect(cx - 16, cy - 16 + bob, 32, 5);
      ctx.fillRect(cx - 16, cy - 6 + bob, 32, 5);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(cx - 4, cy - 30 + bob, 8, 30);
      break;
    }

    case 'university': {
      ctx.fillStyle = '#090a0f';
      ctx.fillRect(cx - 20, cy - 34 + bob, 40, 38);
      ctx.fillStyle = '#fb7185';
      ctx.fillRect(cx - 18, cy - 31 + bob, 36, 7);
      ctx.fillRect(cx - 12, cy - 36 + bob, 24, 5);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(cx - 15, cy - 23 + bob, 6, 22);
      ctx.fillRect(cx - 3, cy - 23 + bob, 6, 22);
      ctx.fillRect(cx + 9, cy - 23 + bob, 6, 22);
      break;
    }

    case 'tablet': {
      ctx.fillStyle = '#090a0f';
      ctx.fillRect(cx - 16, cy - 32 + bob, 32, 36);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(cx - 13, cy - 29 + bob, 26, 30);
      ctx.fillStyle = '#fda4af';
      ctx.fillRect(cx - 9, cy - 23 + bob, 18, 4);
      ctx.fillRect(cx - 9, cy - 15 + bob, 14, 4);
      ctx.fillRect(cx - 9, cy - 7 + bob, 18, 4);
      break;
    }

    case 'beacon': {
      ctx.fillStyle = '#090a0f';
      ctx.fillRect(cx - 16, cy - 34 + bob, 32, 38);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(cx - 12, cy - 30 + bob, 24, 16);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(cx - 8, cy - 27 + bob, 6, 10);
      ctx.fillStyle = '#d97706';
      ctx.fillRect(cx - 4, cy - 14 + bob, 8, 10);
      ctx.fillRect(cx - 10, cy - 4 + bob, 20, 5);
      break;
    }

    case 'core-crystal':
    default: {
      ctx.fillStyle = '#090a0f';
      ctx.fillRect(cx - 20, cy - 38 + bob, 40, 42);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(cx - 16, cy - 34 + bob, 32, 34);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(cx - 11, cy - 29 + bob, 22, 24);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(cx - 6, cy - 24 + bob, 12, 14);
      break;
    }
  }
}

function drawInteractPrompt(ctx, cx, cy) {
  const width = 94;
  const height = 20;
  const x = cx - width / 2;
  const y = cy - height / 2;

  ctx.fillStyle = '#090a0f';
  ctx.fillRect(x, y, width, height);
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, width, height);

  ctx.fillStyle = '#fef08a';
  ctx.font = 'bold 10px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('[E] INSPECT', cx, cy + 1);
}

export function drawLandmarks(ctx, stratum, playerPos, time) {
  stratum.landmarks.forEach((lm) => {
    const cx = lm.x * TILE_SIZE + TILE_SIZE / 2;
    const cy = lm.y * TILE_SIZE + TILE_SIZE / 2;
    const bob = Math.sin(time * 3.0 + lm.x) * 3;

    // Bright radial beacon aura
    const auraRadius = 38 + Math.sin(time * 4) * 5;
    const grad = ctx.createRadialGradient(cx, cy - 8, 4, cx, cy - 8, auraRadius);
    grad.addColorStop(0, stratum.palette.glow);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy - 8, auraRadius, 0, Math.PI * 2);
    ctx.fill();

    if (lm.type === 'avatar') {
      drawPixelAvatarStation(ctx, cx, cy, time);
    } else {
      drawCustomLandmarkSprite(ctx, lm.type, cx, cy, stratum.palette.accent, time);
    }

    // Always-visible crisp label badge above every sprite
    const labelText = lm.label;
    ctx.font = 'bold 9px "JetBrains Mono", monospace';
    const textW = ctx.measureText(labelText).width + 12;
    const labelY = cy - (lm.type === 'avatar' ? 46 : 48) + bob;

    ctx.fillStyle = 'rgba(9, 10, 15, 0.9)';
    ctx.fillRect(cx - textW / 2, labelY - 8, textW, 15);
    ctx.strokeStyle = stratum.palette.accent;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(cx - textW / 2, labelY - 8, textW, 15);

    ctx.fillStyle = '#f8fafc';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(labelText, cx, labelY);

    // Interactive [E] prompt when player walks close
    const dist = Math.hypot(playerPos.x - lm.x, playerPos.y - lm.y);
    if (dist <= 2.4) {
      drawInteractPrompt(ctx, cx, labelY - 18);
    }
  });
}

export function drawExplorer(ctx, playerPos, direction, speedRatio, time, isSubterranean = false) {
  const px = playerPos.x * TILE_SIZE;
  const py = playerPos.y * TILE_SIZE;
  const isMoving = speedRatio > 0.08;

  // 1. SURFACE MODE: Explorer walking on foot
  if (!isSubterranean) {
    const walkBob = isMoving ? Math.abs(Math.sin(time * 15)) * 2.5 * speedRatio : 0;
    const legOffset = isMoving ? Math.sin(time * 15) * 3 * speedRatio : 0;

    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.fillRect(px + 6, py + 26, 20, 5);

    ctx.fillStyle = '#1e293b';
    ctx.fillRect(px + 8, py + 22 - Math.max(0, legOffset), 6, 6);
    ctx.fillRect(px + 18, py + 22 + Math.min(0, legOffset), 6, 6);

    ctx.fillStyle = '#ea580c';
    ctx.fillRect(px + 7, py + 12 - walkBob, 18, 11);
    ctx.fillStyle = '#fdba74';
    ctx.fillRect(px + 10, py + 13 - walkBob, 3, 9);
    ctx.fillRect(px + 19, py + 13 - walkBob, 3, 9);

    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(px + 7, py + 2 - walkBob, 18, 11);

    ctx.fillStyle = '#0284c7';
    if (direction === 'up') {
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(px + 9, py + 4 - walkBob, 14, 7);
    } else if (direction === 'left') {
      ctx.fillRect(px + 7, py + 5 - walkBob, 10, 5);
    } else if (direction === 'right') {
      ctx.fillRect(px + 15, py + 5 - walkBob, 10, 5);
    } else {
      ctx.fillRect(px + 9, py + 5 - walkBob, 14, 5);
    }

    ctx.fillStyle = '#fef08a';
    const lampX =
      direction === 'left' ? px + 6 : direction === 'right' ? px + 22 : px + 14;
    ctx.fillRect(lampX, py + 1 - walkBob, 4, 3);
    return;
  }

  // 2. UNDERGROUND MODE: Explorer riding the 16-Bit Geothermal Go-Kart
  const engineIdleVib = Math.sin(time * 38) * (isMoving ? 1.1 : 0.45);
  const wheelSpin = isMoving ? Math.floor(time * 24) % 2 : 0;

  ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
  ctx.fillRect(px + 2, py + 27, 28, 5);

  if (isMoving) {
    const puff = (time * 18) % 8;
    ctx.fillStyle = 'rgba(251, 191, 36, 0.75)';
    if (direction === 'right') {
      ctx.fillRect(px - 2 - puff, py + 20, 4, 4);
    } else if (direction === 'left') {
      ctx.fillRect(px + 30 + puff, py + 20, 4, 4);
    } else if (direction === 'down') {
      ctx.fillRect(px + 14, py + 2 - puff, 4, 4);
    } else {
      ctx.fillRect(px + 14, py + 28 + puff, 4, 4);
    }
  }

  ctx.fillStyle = '#334155';
  ctx.fillRect(px + 6, py + 9 + engineIdleVib, 20, 4);

  ctx.fillStyle = '#ea580c';
  ctx.fillRect(px + 9, py + 10 + engineIdleVib, 14, 8);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(px + 9, py + 2 + engineIdleVib, 14, 9);

  ctx.fillStyle = '#0284c7';
  if (direction === 'up') {
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(px + 11, py + 3 + engineIdleVib, 10, 6);
  } else if (direction === 'left') {
    ctx.fillRect(px + 9, py + 4 + engineIdleVib, 8, 4);
  } else if (direction === 'right') {
    ctx.fillRect(px + 15, py + 4 + engineIdleVib, 8, 4);
  } else {
    ctx.fillRect(px + 11, py + 4 + engineIdleVib, 10, 4);
  }

  ctx.fillStyle = '#090a0f';
  ctx.fillRect(px + 2, py + 16 + engineIdleVib, 28, 10);
  ctx.fillStyle = '#f97316';
  ctx.fillRect(px + 3, py + 17 + engineIdleVib, 26, 8);
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(px + 5, py + 19 + engineIdleVib, 22, 3);
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(px + 2, py + 22 + engineIdleVib, 28, 3);

  const drawWheel = (wx, wy) => {
    ctx.fillStyle = '#090a0f';
    ctx.fillRect(wx, wy, 7, 7);
    ctx.fillStyle = '#475569';
    ctx.fillRect(wx + 2, wy + 2 + wheelSpin, 3, 2);
  };

  drawWheel(px + 2, py + 22);
  drawWheel(px + 23, py + 22);
  if (direction === 'up' || direction === 'down') {
    drawWheel(px + 3, py + 15);
    drawWheel(px + 22, py + 15);
  }

  ctx.fillStyle = '#fef08a';
  if (direction === 'left') {
    ctx.fillRect(px + 1, py + 18 + engineIdleVib, 3, 4);
  } else if (direction === 'right') {
    ctx.fillRect(px + 28, py + 18 + engineIdleVib, 3, 4);
  } else if (direction === 'down') {
    ctx.fillRect(px + 5, py + 23 + engineIdleVib, 4, 3);
    ctx.fillRect(px + 23, py + 23 + engineIdleVib, 4, 3);
  }
}

export function drawHeadlampLighting(ctx, stratum, playerPos, canvasWidth, canvasHeight) {
  if (stratum.darknessAlpha <= 0) return;

  const cx = playerPos.x * TILE_SIZE + TILE_SIZE / 2;
  const cy = playerPos.y * TILE_SIZE + TILE_SIZE / 2;
  const radius = stratum.headlampRadius;

  const grad = ctx.createRadialGradient(cx, cy, radius * 0.25, cx, cy, radius);
  grad.addColorStop(0, 'rgba(9, 10, 15, 0)');
  grad.addColorStop(0.65, `rgba(9, 10, 15, ${(stratum.darknessAlpha * 0.55).toFixed(2)})`);
  grad.addColorStop(1, `rgba(9, 10, 15, ${stratum.darknessAlpha.toFixed(2)})`);

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);
}