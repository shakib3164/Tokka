import { RECONNECT_GRACE_MS, type GamePhase } from '@tokka/shared';
import type { ServerRoomRecord } from './roomStore.js';

export function clearPhaseTimer(rec: ServerRoomRecord): void {
  if (rec.phaseTimer) {
    clearTimeout(rec.phaseTimer);
    rec.phaseTimer = null;
  }
}

export function schedulePhaseTimer(
  rec: ServerRoomRecord,
  delayMs: number,
  expectedPhase: GamePhase,
  roundNumber: number,
  onFire: (expectedPhase: GamePhase, roundNumber: number) => void,
): void {
  clearPhaseTimer(rec);
  rec.phaseTimer = setTimeout(() => {
    rec.phaseTimer = null;
    onFire(expectedPhase, roundNumber);
  }, delayMs);
}

export function clearGraceTimer(rec: ServerRoomRecord, playerId: string): void {
  const existing = rec.graceTimers.get(playerId);
  if (existing) {
    clearTimeout(existing);
    rec.graceTimers.delete(playerId);
  }
}

export function scheduleGraceTimer(
  rec: ServerRoomRecord,
  playerId: string,
  onExpire: (playerId: string) => void,
): void {
  clearGraceTimer(rec, playerId);
  const timer = setTimeout(() => {
    rec.graceTimers.delete(playerId);
    onExpire(playerId);
  }, RECONNECT_GRACE_MS);
  rec.graceTimers.set(playerId, timer);
}
