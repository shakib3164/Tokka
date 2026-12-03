import { INK_COLOR } from './constants';
import type { Point } from './types';

export type SlapSubPhase = 'sprint' | 'windup' | 'impact' | 'flinch_retreat' | 'settle';

export interface SlapFrameState {
  subPhase: SlapSubPhase;
  attackerPos: Point;
  handRaise: number;
  handSwing: number;
  impactIntensity: number;
  victimFlinch: number;
  shakePx: number;
  isSprinting: boolean;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * Math.max(0, Math.min(1, t));
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

export function computeSlapFrame(elapsedMs: number, startPos: Point, targetPos: Point): SlapFrameState {
  const strikeSpot: Point = { x: targetPos.x - 115, y: targetPos.y - 16 };
  const ms = Math.max(0, Math.min(1800, elapsedMs));

  if (ms < 420) {
    const t = clamp01(ms / 420);
    return {
      subPhase: 'sprint',
      attackerPos: { x: lerp(startPos.x, strikeSpot.x, t), y: lerp(startPos.y, strikeSpot.y, t) },
      handRaise: 0,
      handSwing: 0,
      impactIntensity: 0,
      victimFlinch: 0,
      shakePx: 0,
      isSprinting: true,
    };
  }
  if (ms < 680) {
    const t = clamp01((ms - 420) / 260);
    return {
      subPhase: 'windup',
      attackerPos: strikeSpot,
      handRaise: t,
      handSwing: 0,
      impactIntensity: 0,
      victimFlinch: 0,
      shakePx: 0,
      isSprinting: false,
    };
  }
  if (ms < 820) {
    const t = clamp01((ms - 680) / 140);
    return {
      subPhase: 'impact',
      attackerPos: strikeSpot,
      handRaise: 1 - t * 0.4,
      handSwing: t,
      impactIntensity: 1 - t * 0.25,
      victimFlinch: t,
      shakePx: lerp(12, 6, t),
      isSprinting: false,
    };
  }
  if (ms < 1350) {
    const t = clamp01((ms - 820) / 530);
    return {
      subPhase: 'flinch_retreat',
      attackerPos: { x: lerp(strikeSpot.x, startPos.x, t), y: lerp(strikeSpot.y, startPos.y, t) },
      handRaise: 0,
      handSwing: 0,
      impactIntensity: clamp01(1 - t * 2.2),
      victimFlinch: 1 - t * 0.55,
      shakePx: lerp(6, 0, clamp01(t * 2.5)),
      isSprinting: true,
    };
  }
  const t = clamp01((ms - 1350) / 450);
  return {
    subPhase: 'settle',
    attackerPos: startPos,
    handRaise: 0,
    handSwing: 0,
    impactIntensity: 0,
    victimFlinch: (1 - t) * 0.45,
    shakePx: 0,
    isSprinting: false,
  };
}

export function drawOpenHandSlap(ctx: CanvasRenderingContext2D, x: number, y: number, frame: SlapFrameState): void {
  if (frame.handRaise <= 0.02 && frame.handSwing <= 0.02) return;
  const angle = -0.9 * frame.handRaise + 1.8 * frame.handSwing;

  ctx.save();
  ctx.translate(x + 30, y - 70);
  ctx.rotate(angle);
  ctx.fillStyle = '#F4C794';
  ctx.strokeStyle = INK_COLOR;
  ctx.lineWidth = 4.5;

  // Oversized open palm + fingers
  ctx.beginPath();
  ctx.roundRect(-18, -58, 36, 44, 14);
  ctx.fill();
  ctx.stroke();

  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.roundRect(i * 7 - 3, -82 + Math.abs(i) * 4, 7, 26, 4);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}
