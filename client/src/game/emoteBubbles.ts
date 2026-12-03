import type { BluffEmoteId } from '@tokka/shared';
import { INK_COLOR } from './constants';

const EMOTE_DISPLAY: Record<BluffEmoteId, { icon: string; bg: string }> = {
  whistle: { icon: '♪~', bg: '#FFF6E6' },
  sweat: { icon: '💧', bg: '#E0F4FF' },
  point: { icon: '👉', bg: '#FFE8B6' },
  smirk: { icon: '😏', bg: '#F7E7CE' },
};

export const EMOTE_LIFETIME_MS = 1600;

export function drawEmoteBubble(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  emote: BluffEmoteId,
  ageMs: number,
): void {
  if (ageMs < 0 || ageMs > EMOTE_LIFETIME_MS) return;
  const t = ageMs / EMOTE_LIFETIME_MS;
  const popScale = t < 0.15 ? 0.6 + (t / 0.15) * 0.45 : 1;
  const alpha = t > 0.75 ? 1 - (t - 0.75) / 0.25 : 1;
  const { icon, bg } = EMOTE_DISPLAY[emote];

  ctx.save();
  ctx.translate(x, y - 160 - t * 18);
  ctx.scale(popScale, popScale);
  ctx.globalAlpha = alpha;

  ctx.fillStyle = bg;
  ctx.strokeStyle = INK_COLOR;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(-42, -32, 84, 52, 16);
  ctx.fill();
  ctx.stroke();

  ctx.font = '700 28px "Fredoka", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = INK_COLOR;
  ctx.fillText(icon, 0, -5);
  ctx.restore();
}
