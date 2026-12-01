import { useGameStore } from '../stores/gameStore';
import { drawCharacter } from './characterRig';
import { HITBOX_RADIUS, STAGE_HEIGHT, STAGE_WIDTH, STOOL_POS } from './constants';
import { buildCourtyardBackground } from './courtyardBackground';
import { computeLineupPositions, findHoveredAttacker } from './layoutMath';
import type { CharacterPose, Point, StageHitbox } from './types';

export class StageController {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private bgCanvas: HTMLCanvasElement;
  private rafId = 0;
  private unsubscribe: (() => void) | null = null;
  private hitboxes: StageHitbox[] = [];
  private hoveredId: string | null = null;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.bgCanvas = buildCourtyardBackground();
  }

  start(): void {
    const tick = (nowMs: number) => {
      this.render(nowMs / 1000);
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
    this.unsubscribe = useGameStore.subscribe(() => {
      this.hoveredId = null;
    });
  }

  stop(): void {
    cancelAnimationFrame(this.rafId);
    this.unsubscribe?.();
    this.unsubscribe = null;
  }

  resize(widthCss: number, heightCss: number, dpr: number): void {
    const scale = Math.min(dpr, 2);
    this.canvas.width = Math.max(1, Math.round(widthCss * scale));
    this.canvas.height = Math.max(1, Math.round(heightCss * scale));
  }

  updateHover(point: Point | null): boolean {
    const next = point ? findHoveredAttacker(point, this.hitboxes) : null;
    const changed = next !== this.hoveredId;
    this.hoveredId = next;
    return changed;
  }

  pickAttacker(point: Point): string | null {
    return findHoveredAttacker(point, this.hitboxes);
  }

  private render(timeSec: number): void {
    const { ctx, canvas } = this;
    ctx.save();
    ctx.setTransform(canvas.width / STAGE_WIDTH, 0, 0, canvas.height / STAGE_HEIGHT, 0, 0);
    ctx.drawImage(this.bgCanvas, 0, 0);

    const { roomState, localPlayerId } = useGameStore.getState();
    if (!roomState || !roomState.round) {
      ctx.restore();
      return;
    }

    const { round, phase, players } = roomState;
    const attackers = players.filter((p) => p.id !== round.victimId);
    const victim = players.find((p) => p.id === round.victimId);
    const positions = computeLineupPositions(attackers.length);
    const nextHitboxes: StageHitbox[] = [];

    const isCountdownOrDraw = phase === 'BUZZER_COUNTDOWN' || phase === 'BUZZER_DRAW';
    attackers.forEach((att, idx) => {
      const pos = positions[idx]!;
      const isLocked = round.lockedOutAttackerIds.includes(att.id);
      const pose: CharacterPose = isLocked ? 'locked' : isCountdownOrDraw ? 'ready' : 'idle';
      const canHighlight = phase === 'GUESS_PHASE' && localPlayerId === round.victimId && this.hoveredId === att.id;

      drawCharacter(ctx, {
        x: pos.x,
        y: pos.y,
        avatarId: att.avatarId,
        name: att.name,
        pose,
        timeSec,
        highlighted: canHighlight,
        isSelf: att.id === localPlayerId,
      });

      nextHitboxes.push({ playerId: att.id, x: pos.x, y: pos.y - 44, radius: HITBOX_RADIUS });
    });

    this.hitboxes = nextHitboxes;

    if (victim) {
      const isBlindfolded = phase === 'ROLE_ASSIGN' || isCountdownOrDraw || phase === 'SLAP_ANIMATION';
      drawCharacter(ctx, {
        x: STOOL_POS.x,
        y: STOOL_POS.y - 14,
        scale: 1.15,
        avatarId: victim.avatarId,
        name: victim.name,
        pose: isBlindfolded ? 'blindfolded' : 'idle',
        timeSec,
        isSelf: victim.id === localPlayerId,
      });
    }

    ctx.restore();
  }
}
