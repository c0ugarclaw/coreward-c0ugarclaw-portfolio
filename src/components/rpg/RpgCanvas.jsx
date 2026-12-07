// src/components/rpg/RpgCanvas.jsx
import React, { useEffect, useRef, useState } from 'react';
import { ELEVATOR_COLS, GRID_COLS, GRID_ROWS, STRATA, interpolateTelemetry } from '../../data/strata';
import {
  TILE_SIZE,
  drawExplorer,
  drawHeadlampLighting,
  drawLandmarks,
  drawStratumMap,
} from '../../utils/tileRenderer';
import { retroAudio } from '../../utils/audio';

const CANVAS_WIDTH = GRID_COLS * TILE_SIZE; // 1024px
const CANVAS_HEIGHT = GRID_ROWS * TILE_SIZE; // 512px
const MAX_SPEED = 6.2; // Max tiles per second on foot
const ACCEL = 42.0; // Smooth acceleration curve
const FRICTION = 28.0; // Smooth deceleration curve

export default function RpgCanvas({
  activeStratumIndex,
  onStratumChange,
  onTelemetryUpdate,
  onInspectLandmark,
  isModalOpen,
}) {
  const canvasRef = useRef(null);
  const [nearbyLandmark, setNearbyLandmark] = useState(null);

  const simRef = useRef({
    player: { x: 13, y: 8 },
    vel: { x: 0, y: 0 },
    targetTile: null,
    direction: 'down',
    keys: {},
    stepTimer: 0,
    currentIdx: activeStratumIndex,
    transition: {
      active: false,
      fromIdx: activeStratumIndex,
      toIdx: activeStratumIndex,
      progress: 0,
      direction: 1,
    },
    particles: Array.from({ length: 34 }, () => ({
      x: Math.random() * CANVAS_WIDTH,
      y: Math.random() * CANVAS_HEIGHT,
      size: Math.random() > 0.65 ? 3 : 2,
      speedY: -8 - Math.random() * 18,
      driftX: (Math.random() - 0.5) * 12,
      phase: Math.random() * Math.PI * 2,
    })),
  });

  useEffect(() => {
    const sim = simRef.current;
    if (sim.currentIdx !== activeStratumIndex && !sim.transition.active) {
      startStratumTransition(activeStratumIndex);
    }
  }, [activeStratumIndex]);

  function startStratumTransition(nextIdx) {
    const sim = simRef.current;
    const clampedIdx = Math.max(0, Math.min(STRATA.length - 1, nextIdx));
    if (clampedIdx === sim.currentIdx) return;

    const descending = clampedIdx > sim.currentIdx;
    retroAudio.playElevator(descending);

    sim.targetTile = null;
    sim.vel = { x: 0, y: 0 };
    sim.transition = {
      active: true,
      fromIdx: sim.currentIdx,
      toIdx: clampedIdx,
      progress: 0,
      direction: descending ? 1 : -1,
    };
  }

  function isWalkable(tx, ty, stratum) {
    const col = Math.round(tx);
    const row = Math.round(ty);

    if (col <= 0 || col >= GRID_COLS - 1) return false;
    if (row <= 0 || row >= GRID_ROWS - 1) {
      return ELEVATOR_COLS.includes(col);
    }
    if (stratum.pattern === 'sky' && row < 3 && !ELEVATOR_COLS.includes(col)) {
      return false;
    }
    return true;
  }

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (isModalOpen) return;
      const key = e.key.toLowerCase();
      simRef.current.keys[key] = true;

      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) {
        e.preventDefault();
      }

      if (key === 'e' || key === 'enter') {
        const sim = simRef.current;
        const stratum = STRATA[sim.currentIdx];
        const found = stratum.landmarks.find(
          (lm) => Math.hypot(sim.player.x - lm.x, sim.player.y - lm.y) <= 2.4
        );
        if (found) {
          retroAudio.playInspect();
          onInspectLandmark(found);
        }
      }

      if (key >= '1' && key <= '7') {
        const target = parseInt(key, 10) - 1;
        if (target !== simRef.current.currentIdx) {
          onStratumChange(target);
        }
      }
    };

    const handleKeyUp = (e) => {
      simRef.current.keys[e.key.toLowerCase()] = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [isModalOpen, onInspectLandmark, onStratumChange]);

  const handleCanvasClick = (e) => {
    if (isModalOpen) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = CANVAS_WIDTH / rect.width;
    const scaleY = CANVAS_HEIGHT / rect.height;
    const clickX = ((e.clientX - rect.left) * scaleX) / TILE_SIZE;
    const clickY = ((e.clientY - rect.top) * scaleY) / TILE_SIZE;

    const sim = simRef.current;
    const stratum = STRATA[sim.currentIdx];

    const clickedLandmark = stratum.landmarks.find(
      (lm) => Math.hypot(clickX - (lm.x + 0.5), clickY - (lm.y + 0.5)) <= 1.5
    );

    if (clickedLandmark) {
      const distToPlayer = Math.hypot(
        sim.player.x - clickedLandmark.x,
        sim.player.y - clickedLandmark.y
      );
      if (distToPlayer <= 2.4) {
        retroAudio.playInspect();
        onInspectLandmark(clickedLandmark);
        return;
      }
    }

    const destX = Math.max(1, Math.min(GRID_COLS - 2, clickX - 0.5));
    const destY = Math.max(1, Math.min(GRID_ROWS - 2, clickY - 0.5));
    if (isWalkable(destX, destY, stratum)) {
      sim.targetTile = { x: destX, y: destY };
      retroAudio.playBlip(380, 0.03);
    }
  };

  useEffect(() => {
    let animationFrameId;
    let lastTimestamp = performance.now();
    let elapsedTime = 0;

    const renderLoop = (now) => {
      const dt = Math.min(0.05, (now - lastTimestamp) / 1000);
      lastTimestamp = now;
      elapsedTime += dt;

      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      ctx.imageSmoothingEnabled = false;

      const sim = simRef.current;

      // 1. Elevator Transition
      if (sim.transition.active) {
        sim.transition.progress += dt * 1.75;
        const t = Math.min(1, sim.transition.progress);
        const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

        const startIdx = sim.transition.fromIdx;
        const endIdx = sim.transition.toIdx;
        const blendedStep = startIdx + (endIdx - startIdx) * eased;
        const baseIdx = Math.floor(blendedStep);
        const frac = blendedStep - baseIdx;
        onTelemetryUpdate(interpolateTelemetry(baseIdx, frac));

        const offsetY = eased * CANVAS_HEIGHT * sim.transition.direction;
        ctx.save();
        ctx.translate(0, -offsetY);
        drawStratumMap(ctx, STRATA[startIdx], elapsedTime);
        ctx.restore();

        ctx.save();
        ctx.translate(0, CANVAS_HEIGHT * sim.transition.direction - offsetY);
        drawStratumMap(ctx, STRATA[endIdx], elapsedTime);
        ctx.restore();

        sim.player.x = 16;
        sim.player.y = 8;
        drawExplorer(ctx, sim.player, 'down', 0, elapsedTime, endIdx > 0);

        if (t >= 1) {
          sim.transition.active = false;
          sim.currentIdx = endIdx;
          onStratumChange(endIdx);
          onTelemetryUpdate(interpolateTelemetry(endIdx, 0));
        }

        animationFrameId = requestAnimationFrame(renderLoop);
        return;
      }

      // 2. Smooth Velocity-Damped Movement (Go-Kart speed boost underground)
      const activeStratum = STRATA[sim.currentIdx];
      const isSubterranean = sim.currentIdx > 0;
      const activeMaxSpeed = isSubterranean ? MAX_SPEED * 1.32 : MAX_SPEED;

      let inputX = 0;
      let inputY = 0;

      if (!isModalOpen) {
        if (sim.keys['w'] || sim.keys['arrowup']) inputY -= 1;
        if (sim.keys['s'] || sim.keys['arrowdown']) inputY += 1;
        if (sim.keys['a'] || sim.keys['arrowleft']) inputX -= 1;
        if (sim.keys['d'] || sim.keys['arrowright']) inputX += 1;

        if (inputX !== 0 || inputY !== 0) {
          sim.targetTile = null;
        } else if (sim.targetTile) {
          const tx = sim.targetTile.x - sim.player.x;
          const ty = sim.targetTile.y - sim.player.y;
          const dist = Math.hypot(tx, ty);
          if (dist < 0.08) {
            sim.player.x = sim.targetTile.x;
            sim.player.y = sim.targetTile.y;
            sim.targetTile = null;
          } else {
            const arriveFactor = Math.min(1, dist * 2.5);
            inputX = (tx / dist) * arriveFactor;
            inputY = (ty / dist) * arriveFactor;
          }
        }
      }

      const inputLen = Math.hypot(inputX, inputY);
      if (inputLen > 1) {
        inputX /= inputLen;
        inputY /= inputLen;
      }

      const targetVx = inputX * activeMaxSpeed;
      const targetVy = inputY * activeMaxSpeed;
      const rate = inputLen > 0.01 ? ACCEL : FRICTION;
      const blend = 1 - Math.exp(-rate * dt);

      sim.vel.x += (targetVx - sim.vel.x) * blend;
      sim.vel.y += (targetVy - sim.vel.y) * blend;

      const currentSpeed = Math.hypot(sim.vel.x, sim.vel.y);
      if (currentSpeed > 0.03) {
        if (Math.abs(sim.vel.x) > Math.abs(sim.vel.y)) {
          sim.direction = sim.vel.x < 0 ? 'left' : 'right';
        } else {
          sim.direction = sim.vel.y < 0 ? 'up' : 'down';
        }

        const nextX = sim.player.x + sim.vel.x * dt;
        const nextY = sim.player.y + sim.vel.y * dt;

        if (isWalkable(nextX, sim.player.y, activeStratum)) {
          sim.player.x = nextX;
        } else {
          sim.vel.x = 0;
        }

        if (isWalkable(sim.player.x, nextY, activeStratum)) {
          sim.player.y = nextY;
        } else {
          sim.vel.y = 0;
        }

        sim.stepTimer += dt * (currentSpeed / activeMaxSpeed);
        if (sim.stepTimer >= 0.24) {
          sim.stepTimer = 0;
          retroAudio.playStep();
        }

        const col = Math.round(sim.player.x);
        if (ELEVATOR_COLS.includes(col)) {
          if (sim.player.y <= 0.65 && sim.currentIdx > 0) {
            sim.player.y = GRID_ROWS - 2.2;
            onStratumChange(sim.currentIdx - 1);
          } else if (sim.player.y >= GRID_ROWS - 1.65 && sim.currentIdx < STRATA.length - 1) {
            sim.player.y = 1.6;
            onStratumChange(sim.currentIdx + 1);
          }
        }
      } else {
        sim.vel.x = 0;
        sim.vel.y = 0;
      }

      // 3. Render World Layers
      ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
      drawStratumMap(ctx, activeStratum, elapsedTime);

      if (sim.targetTile) {
        const rx = sim.targetTile.x * TILE_SIZE + TILE_SIZE / 2;
        const ry = sim.targetTile.y * TILE_SIZE + TILE_SIZE / 2;
        ctx.strokeStyle = activeStratum.palette.accent;
        ctx.lineWidth = 2;
        ctx.strokeRect(rx - 6, ry - 6, 12, 12);
      }

      drawLandmarks(ctx, activeStratum, sim.player, elapsedTime);
      drawExplorer(
        ctx,
        sim.player,
        sim.direction,
        currentSpeed / activeMaxSpeed,
        elapsedTime,
        isSubterranean
      );

      ctx.fillStyle = activeStratum.palette.particle;
      sim.particles.forEach((p) => {
        p.y += p.speedY * dt;
        p.x += Math.sin(elapsedTime * 1.5 + p.phase) * p.driftX * dt;
        if (p.y < 0) p.y = CANVAS_HEIGHT;
        if (p.x < 0) p.x = CANVAS_WIDTH;
        if (p.x > CANVAS_WIDTH) p.x = 0;
        ctx.globalAlpha = 0.45;
        ctx.fillRect(p.x, p.y, p.size, p.size);
      });
      ctx.globalAlpha = 1.0;

      drawHeadlampLighting(ctx, activeStratum, sim.player, CANVAS_WIDTH, CANVAS_HEIGHT);

      const closest =
        activeStratum.landmarks.find(
          (lm) => Math.hypot(sim.player.x - lm.x, sim.player.y - lm.y) <= 2.4
        ) || null;
      setNearbyLandmark((prev) => (prev?.id === closest?.id ? prev : closest));

      animationFrameId = requestAnimationFrame(renderLoop);
    };

    animationFrameId = requestAnimationFrame(renderLoop);
    return () => cancelAnimationFrame(animationFrameId);
  }, [isModalOpen, onStratumChange, onTelemetryUpdate]);

  return (
    <div className="relative flex w-full flex-col items-center justify-center py-2">
      {/* Large RPG Viewport Frame sized to fit cleanly beside the right DepthGauge */}
      <div className="pixel-panel relative w-full max-w-5xl overflow-hidden bg-slate-950">
        <canvas
          ref={canvasRef}
          width={CANVAS_WIDTH}
          height={CANVAS_HEIGHT}
          onClick={handleCanvasClick}
          className="block aspect-2/1 w-full cursor-pointer select-none"
        />

        <div className="crt-scanlines pointer-events-none absolute inset-0 opacity-30" />

        {/* Bottom-Left Controls Hint */}
        <div className="pointer-events-none absolute bottom-2.5 left-3 hidden items-center gap-2 border border-slate-700/80 bg-slate-950/85 px-2.5 py-1 text-[10px] text-slate-300 sm:flex">
          <span className="font-bold text-amber-300">WASD / CLICK</span> Move
          <span className="text-slate-600">|</span>
          <span className="font-bold text-amber-300">SHAFT / 1-7</span> Elevator
          <span className="text-slate-600">|</span>
          <span className="font-bold text-amber-300">E</span> Inspect
        </div>

        {/* Proximity Action Button */}
        {nearbyLandmark && !isModalOpen && (
          <button
            type="button"
            onClick={() => {
              retroAudio.playInspect();
              onInspectLandmark(nearbyLandmark);
            }}
            className="pixel-btn absolute bottom-3 right-3 border-2 border-amber-400 bg-slate-950/95 px-3 py-2 text-[10px] text-amber-300"
          >
            [E] {nearbyLandmark.label}
          </button>
        )}
      </div>
    </div>
  );
}