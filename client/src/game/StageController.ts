import type { BluffEmoteId } from '@tokka/shared';
import { getT } from '../i18n/translations';
import { useGameStore } from '../stores/gameStore';
import { drawCharacter } from './characterRig';
import { HITBOX_RADIUS, STAGE_HEIGHT, STAGE_WIDTH, STOOL_POS } from './constants';
import { buildCourtyardBackground, drawWoodenStool } from './courtyardBackground';
import { EMOTE_LIFETIME_MS, drawEmoteBubble } from './emoteBubbles';
import { computeLineupPositions, findHoveredAttacker } from './layoutMath';
import { ParticlePool, drawComicBurst, drawDizzyStars } from './particles';
import { computeSlapFrame, drawOpenHandSlap, type SlapFrameState } from './slapAnimator';
import type { CharacterPose, Point, StageHitbox } from './types';
import { drawTurnaroundWipe, drawVictimBlindfoldPov } from './victimPovRenderer';

export class StageController {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private bgCanvas: HTMLCanvasElement;
  private particles = new ParticlePool();
  private rafId = 0;
  private unsubscribe: (() => void) | null = null;
  private hitboxes: StageHitbox[] = [];
  private hoveredId: string | null = null;
  private lastPhase = '';
  private lastRound = 0;
  private phaseEnteredAt = 0;
  private guessEnteredAt = 0;
  private lastTickAt = 0;
  private impactFiredRound = 0;
  private activeEmotes = new Map<string, { emote: BluffEmoteId; at: number }>();
  private onImpact?: () => void;

  constructor(canvas: HTMLCanvasElement, onImpact?: () => void) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.bgCanvas = buildCourtyardBackground();
    this.onImpact = onImpact;
  }

  start(): void {
    const tick = (nowMs: number) => {
      this.render(nowMs);
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
    this.unsubscribe = useGameStore.subscribe((state, prev) => {
      this.hoveredId = null;
      if (state.lastEmote && state.lastEmote !== prev.lastEmote) {
        this.activeEmotes.set(state.lastEmote.playerId, {
          emote: state.lastEmote.emote,
          at: performance.now(),
        });
      }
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

  clientToStage(clientX: number, clientY: number, rect: { left: number; top: number; width: number; height: number }): Point {
    const { scale, tx, ty } = this.getSceneTransform();
    if (rect.width <= 0 || rect.height <= 0) return { x: 0, y: 0 };
    const cx = ((clientX - rect.left) / rect.width) * this.canvas.width;
    const cy = ((clientY - rect.top) / rect.height) * this.canvas.height;
    return { x: (cx - tx) / scale, y: (cy - ty) / scale };
  }

  private isCompactLayout(): boolean {
    return this.canvas.width < this.canvas.height * 1.1;
  }

  private getSceneTransform(): { scale: number; tx: number; ty: number } {
    const cw = this.canvas.width;
    const ch = this.canvas.height;
    const players = useGameStore.getState().roomState?.players ?? [];
    const attackerCount = Math.max(2, players.length - 1);
    const compact = this.isCompactLayout();
    const neededWidth = compact ? 980 : attackerCount <= 4 ? 1180 : 1340;
    const scale = Math.min(cw / neededWidth, ch / STAGE_HEIGHT);
    return {
      scale,
      tx: (cw - STAGE_WIDTH * scale) / 2,
      ty: (ch - STAGE_HEIGHT * scale) / 2,
    };
  }

  private drawCoverBackground(): void {
    const { ctx, canvas } = this;
    const bgScale = Math.max(canvas.width / STAGE_WIDTH, canvas.height / STAGE_HEIGHT);
    const bx = (canvas.width - STAGE_WIDTH * bgScale) / 2;
    const by = (canvas.height - STAGE_HEIGHT * bgScale) / 2;
    ctx.setTransform(bgScale, 0, 0, bgScale, bx, by);
    ctx.drawImage(this.bgCanvas, 0, 0);
  }

  private render(nowMs: number): void {
    const dtSec = this.lastTickAt > 0 ? Math.min(0.05, (nowMs - this.lastTickAt) / 1000) : 0.016;
    this.lastTickAt = nowMs;
    const timeSec = nowMs / 1000;

    const { roomState, localPlayerId } = useGameStore.getState();
    const { ctx } = this;
    const { scale, tx, ty } = this.getSceneTransform();
    ctx.save();

    if (!roomState || !roomState.round) {
      this.drawCoverBackground();
      ctx.restore();
      return;
    }

    const { round, phase, players } = roomState;
    if (phase !== this.lastPhase || round.roundNumber !== this.lastRound) {
      this.lastPhase = phase;
      this.lastRound = round.roundNumber;
      this.phaseEnteredAt = nowMs;
      if (phase === 'GUESS_PHASE') this.guessEnteredAt = nowMs;
      if (phase === 'ROLE_ASSIGN') this.particles.clear();
    }

    const slapElapsed = nowMs - this.phaseEnteredAt;
    const victim = players.find((p) => p.id === round.victimId);
    const attackers = players.filter((p) => p.id !== round.victimId);
    const positions = computeLineupPositions(attackers.length, this.isCompactLayout());
    const viewerIsVictim = localPlayerId === round.victimId;

    let slapFrame: SlapFrameState | null = null;
    if (phase === 'SLAP_ANIMATION') {
      const slapperIdx = attackers.findIndex((a) => a.id === round.slapperId);
      const startPos = slapperIdx >= 0 ? positions[slapperIdx]! : { x: 960, y: 540 };
      slapFrame = computeSlapFrame(slapElapsed, startPos, STOOL_POS);
      if (slapElapsed >= 680 && this.impactFiredRound !== round.roundNumber) {
        this.impactFiredRound = round.roundNumber;
        this.particles.emitDust(STOOL_POS.x, STOOL_POS.y + 40, 8);
        this.onImpact?.();
      }
      if (!viewerIsVictim && slapFrame.isSprinting && Math.random() < 0.35) {
        this.particles.emitDust(slapFrame.attackerPos.x, slapFrame.attackerPos.y + 10, 1);
      }
    }

    const shakeX = slapFrame && slapFrame.shakePx > 0.2 ? (Math.random() - 0.5) * slapFrame.shakePx * 2 : 0;
    const shakeY = slapFrame && slapFrame.shakePx > 0.2 ? (Math.random() - 0.5) * slapFrame.shakePx * 2 : 0;

    this.drawCoverBackground();
    ctx.setTransform(scale, 0, 0, scale, tx + shakeX * scale, ty + shakeY * scale);

    const blindfolded = phase === 'ROLE_ASSIGN' || phase === 'BUZZER_COUNTDOWN' || phase === 'BUZZER_DRAW' || phase === 'SLAP_ANIMATION';
    if (viewerIsVictim && blindfolded && victim) {
      this.hitboxes = [];
      drawVictimBlindfoldPov(ctx, victim, slapFrame, timeSec, true);
      this.particles.updateAndDraw(ctx, dtSec);
      ctx.restore();
      return;
    }

    const nextHitboxes: StageHitbox[] = [];
    const isReadyPhase = phase === 'BUZZER_COUNTDOWN' || phase === 'BUZZER_DRAW';

    const drawItems = attackers.map((att, idx) => {
      const basePos = positions[idx]!;
      const activeSlap = phase === 'SLAP_ANIMATION' && att.id === round.slapperId ? slapFrame : null;
      const drawPos = activeSlap ? activeSlap.attackerPos : basePos;
      nextHitboxes.push({ playerId: att.id, x: basePos.x, y: basePos.y - 44, radius: HITBOX_RADIUS });
      return { att, activeSlap, drawPos };
    });

    // Draw back-to-front so front-row attackers naturally overlap back-row attackers
    drawItems.sort((a, b) => a.drawPos.y - b.drawPos.y);

    for (const { att, activeSlap, drawPos } of drawItems) {
      const pose: CharacterPose = round.lockedOutAttackerIds.includes(att.id)
        ? 'locked'
        : activeSlap && activeSlap.isSprinting
          ? 'sprint'
          : isReadyPhase
            ? 'ready'
            : 'idle';

      drawCharacter(ctx, {
        x: drawPos.x,
        y: drawPos.y,
        avatarId: att.avatarId,
        name: att.name,
        pose,
        timeSec,
        highlighted:
          (phase === 'GUESS_PHASE' && viewerIsVictim && this.hoveredId === att.id) ||
          (phase === 'REVEAL_AND_SWAP' && att.id === round.slapperId),
        isSelf: att.id === localPlayerId,
      });

      if (activeSlap) drawOpenHandSlap(ctx, drawPos.x, drawPos.y, activeSlap);

      const emoteEntry = this.activeEmotes.get(att.id);
      if (emoteEntry) {
        const age = nowMs - emoteEntry.at;
        if (age <= EMOTE_LIFETIME_MS) drawEmoteBubble(ctx, drawPos.x, drawPos.y, emoteEntry.emote, age);
        else this.activeEmotes.delete(att.id);
      }
    }

    this.hitboxes = nextHitboxes;

    drawWoodenStool(ctx, STOOL_POS.x, STOOL_POS.y);

    if (victim) {
      const flinching = Boolean(slapFrame && slapFrame.victimFlinch > 0.15);
      drawCharacter(ctx, {
        x: STOOL_POS.x + (flinching ? 16 : 0),
        y: STOOL_POS.y - 14,
        scale: 1.15,
        avatarId: victim.avatarId,
        name: victim.name,
        pose: flinching ? 'flinch' : blindfolded ? 'blindfolded' : 'idle',
        timeSec,
        isSelf: victim.id === localPlayerId,
      });
      if (slapFrame) {
        drawComicBurst(ctx, STOOL_POS.x + 40, STOOL_POS.y - 130, slapFrame.impactIntensity, getT().tokkaBurst);
        drawDizzyStars(ctx, STOOL_POS.x, STOOL_POS.y - 155, timeSec, slapFrame.victimFlinch);
      }
    }

    this.particles.updateAndDraw(ctx, dtSec);
    if (viewerIsVictim && phase === 'GUESS_PHASE') {
      drawTurnaroundWipe(ctx, nowMs - this.guessEnteredAt);
    }
    ctx.restore();
  }
}
