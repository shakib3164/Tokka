import type { Player } from '@tokka/shared';
import { getT } from '../i18n/translations';
import { drawCharacter } from './characterRig';
import { STAGE_HEIGHT, STAGE_WIDTH, STOOL_POS } from './constants';
import { drawComicBurst, drawDizzyStars } from './particles';
import type { SlapFrameState } from './slapAnimator';

export function drawVictimBlindfoldPov(
  ctx: CanvasRenderingContext2D,
  victim: Player,
  frame: SlapFrameState | null,
  timeSec: number,
  isSelf: boolean,
): void {
  const flinching = Boolean(frame && frame.victimFlinch > 0.15);

  // Victim centered on stool — zero Attackers drawn!
  drawCharacter(ctx, {
    x: STOOL_POS.x + (flinching ? 18 : 0),
    y: STOOL_POS.y - 14,
    scale: 1.35,
    avatarId: victim.avatarId,
    name: victim.name,
    pose: flinching ? 'flinch' : 'blindfolded',
    timeSec,
    isSelf,
  });

  if (frame) {
    drawComicBurst(ctx, STOOL_POS.x + 85, STOOL_POS.y - 165, frame.impactIntensity, getT().whackBurst);
    drawDizzyStars(ctx, STOOL_POS.x, STOOL_POS.y - 185, timeSec, frame.victimFlinch);
  }

  // Blindfold edge vignette
  const grad = ctx.createRadialGradient(
    STAGE_WIDTH / 2,
    STAGE_HEIGHT / 2,
    340,
    STAGE_WIDTH / 2,
    STAGE_HEIGHT / 2,
    1020,
  );
  grad.addColorStop(0, 'rgba(42, 27, 20, 0)');
  grad.addColorStop(1, 'rgba(42, 27, 20, 0.58)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, STAGE_WIDTH, STAGE_HEIGHT);
}

export function drawTurnaroundWipe(ctx: CanvasRenderingContext2D, elapsedMs: number): void {
  if (elapsedMs < 0 || elapsedMs > 300) return;
  const alpha = 1 - elapsedMs / 300;
  ctx.save();
  ctx.fillStyle = `rgba(251, 230, 194, ${alpha * 0.75})`;
  ctx.fillRect(0, 0, STAGE_WIDTH, STAGE_HEIGHT);
  ctx.restore();
}
