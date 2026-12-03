import {
  DEFAULT_ROOM_SETTINGS,
  MIN_PLAYERS,
  REVEAL_MS,
  ROLE_ASSIGN_MS,
  ROOM_CODE_ALPHABET,
  ROOM_CODE_LENGTH,
  SLAP_ANIMATION_MS,
  SLAP_IMPACT_OFFSET_MS,
  type AvatarId,
  type PlayerStats,
  type SlapTriggerReason,
} from '@tokka/shared';
import { computeMatchSummary } from './matchSummary.js';
import type { EngineEffect, EngineResult, InternalPlayer, RoomState } from './types.js';

export function pickRandomIndex(length: number, rng: () => number): number {
  return Math.min(length - 1, Math.floor(rng() * length));
}

export function generateRoomCode(rng: () => number = Math.random): string {
  let code = '';
  for (let i = 0; i < ROOM_CODE_LENGTH; i++) {
    code += ROOM_CODE_ALPHABET[pickRandomIndex(ROOM_CODE_ALPHABET.length, rng)];
  }
  return code;
}

export function createEmptyStats(): PlayerStats {
  return {
    successfulSlaps: 0,
    correctGuesses: 0,
    consecutiveVictimRounds: 0,
    maxVictimStreak: 0,
    buzzCount: 0,
    totalReactionMs: 0,
  };
}

export function createPlayer(params: {
  id: string;
  name: string;
  avatarId: AvatarId;
  isHost: boolean;
  isBot: boolean;
  joinedOrder: number;
  sessionToken: string;
}): InternalPlayer {
  return {
    id: params.id,
    name: params.name,
    avatarId: params.avatarId,
    isHost: params.isHost,
    isBot: params.isBot,
    ready: params.isHost || params.isBot,
    connected: true,
    score: 0,
    joinedOrder: params.joinedOrder,
    stats: createEmptyStats(),
    sessionToken: params.sessionToken,
  };
}

export function createRoomState(roomCode: string, host: InternalPlayer, nowMs: number): RoomState {
  return {
    roomCode,
    phase: 'LOBBY',
    settings: { ...DEFAULT_ROOM_SETTINGS },
    players: [host],
    round: null,
    nextVictimId: null,
    matchSummary: null,
    lastEmoteAtByPlayer: {},
    lastActiveAtMs: nowMs,
    nextJoinOrder: host.joinedOrder + 1,
  };
}

export function startRound(state: RoomState, roundNumber: number, victimId: string, nowMs: number): EngineResult {
  return {
    state: {
      ...state,
      phase: 'ROLE_ASSIGN',
      nextVictimId: null,
      matchSummary: null,
      lastActiveAtMs: nowMs,
      round: {
        roundNumber,
        victimId,
        slapperId: null,
        slapTriggerReason: null,
        slapperReactionMs: null,
        lockedOutAttackerIds: [],
        guessedAttackerId: null,
        roleSwapped: false,
        roundWinnerId: null,
        phaseStartedAtMs: nowMs,
        phaseEndsAtMs: nowMs + ROLE_ASSIGN_MS,
        buzzerGoAtMs: null,
      },
    },
    effects: [
      { type: 'broadcast_state' },
      { type: 'schedule_phase', delayMs: ROLE_ASSIGN_MS, expectedPhase: 'ROLE_ASSIGN', roundNumber },
    ],
  };
}

export function enterSlap(
  state: RoomState,
  slapperId: string,
  reason: SlapTriggerReason,
  reactionMs: number | null,
  nowMs: number,
): EngineResult {
  const round = state.round!;
  const players = state.players.map((p) =>
    p.id === slapperId && reactionMs !== null
      ? { ...p, stats: { ...p.stats, buzzCount: p.stats.buzzCount + 1, totalReactionMs: p.stats.totalReactionMs + reactionMs } }
      : p,
  );
  return {
    state: {
      ...state,
      phase: 'SLAP_ANIMATION',
      players,
      lastActiveAtMs: nowMs,
      round: { ...round, slapperId, slapTriggerReason: reason, slapperReactionMs: reactionMs, phaseStartedAtMs: nowMs, phaseEndsAtMs: nowMs + SLAP_ANIMATION_MS },
    },
    effects: [
      { type: 'broadcast_state' },
      { type: 'emit_slap_impact', roundNumber: round.roundNumber, slapperId, impactAtMs: nowMs + SLAP_IMPACT_OFFSET_MS },
      { type: 'schedule_phase', delayMs: SLAP_ANIMATION_MS, expectedPhase: 'SLAP_ANIMATION', roundNumber: round.roundNumber },
    ],
  };
}

export function resolveGuess(state: RoomState, targetPlayerId: string | null, nowMs: number): EngineResult {
  const round = state.round!;
  const caught = targetPlayerId !== null && targetPlayerId === round.slapperId;
  const winnerId = caught ? round.victimId : round.slapperId;
  const nextVictimId = caught && round.slapperId ? round.slapperId : round.victimId;
  const players = state.players.map((p) => {
    const isVictim = p.id === round.victimId;
    const streak = isVictim ? (caught ? 0 : p.stats.consecutiveVictimRounds + 1) : 0;
    return {
      ...p,
      score: p.id === winnerId ? p.score + 1 : p.score,
      stats: {
        ...p.stats,
        correctGuesses: isVictim && caught ? p.stats.correctGuesses + 1 : p.stats.correctGuesses,
        successfulSlaps: !caught && p.id === round.slapperId ? p.stats.successfulSlaps + 1 : p.stats.successfulSlaps,
        consecutiveVictimRounds: streak,
        maxVictimStreak: Math.max(p.stats.maxVictimStreak, streak),
      },
    };
  });
  const revealDurationMs = REVEAL_MS + 1000;
  return {
    state: {
      ...state,
      phase: 'REVEAL_AND_SWAP',
      players,
      nextVictimId,
      lastActiveAtMs: nowMs,
      round: { ...round, guessedAttackerId: targetPlayerId, roleSwapped: caught, roundWinnerId: winnerId, phaseStartedAtMs: nowMs, phaseEndsAtMs: nowMs + revealDurationMs },
    },
    effects: [
      { type: 'broadcast_state' },
      { type: 'schedule_phase', delayMs: revealDurationMs, expectedPhase: 'REVEAL_AND_SWAP', roundNumber: round.roundNumber },
    ],
  };
}

export function finishMatch(state: RoomState, nowMs: number): EngineResult {
  return {
    state: { ...state, phase: 'MATCH_END', nextVictimId: null, matchSummary: computeMatchSummary(state.players), lastActiveAtMs: nowMs },
    effects: [{ type: 'broadcast_state' }],
  };
}

export function handleDisconnectRemove(state: RoomState, playerId: string, nowMs: number, rng: () => number): EngineResult {
  const removed = state.players.find((p) => p.id === playerId);
  if (!removed) return { state, effects: [] };
  let remaining = state.players.filter((p) => p.id !== playerId);
  const effects: EngineEffect[] = [];

  if (removed.isHost && remaining.some((p) => !p.isBot)) {
    const humans = remaining.filter((p) => !p.isBot).sort((a, b) => a.joinedOrder - b.joinedOrder);
    const newHostId = humans[0]!.id;
    remaining = remaining.map((p) => ({ ...p, isHost: p.id === newHostId, ready: p.id === newHostId ? true : p.ready }));
    effects.push({ type: 'emit_toast', level: 'info', message: `${humans[0]!.name} is now the host.` });
  }
  if (state.phase !== 'LOBBY' && state.phase !== 'MATCH_END') {
    if (remaining.length < MIN_PLAYERS) {
      effects.push({ type: 'emit_toast', level: 'warning', message: 'Not enough players — returned to lobby.' });
      return {
        state: { ...state, phase: 'LOBBY', players: remaining, round: null, nextVictimId: null, lastActiveAtMs: nowMs },
        effects: [...effects, { type: 'broadcast_state' }],
      };
    }
    const wasVictim = state.round?.victimId === playerId;
    const wasSlapper = state.round?.slapperId === playerId && state.phase !== 'REVEAL_AND_SWAP';
    if (wasVictim || wasSlapper) {
      const nextVictim = wasVictim ? remaining[pickRandomIndex(remaining.length, rng)]!.id : state.round!.victimId;
      effects.push({ type: 'emit_toast', level: 'warning', message: `${removed.name} disconnected — restarting round.` });
      const restarted = startRound({ ...state, players: remaining }, state.round!.roundNumber, nextVictim, nowMs);
      return { state: restarted.state, effects: [...effects, ...restarted.effects] };
    }
  }
  return { state: { ...state, players: remaining, lastActiveAtMs: nowMs }, effects: [...effects, { type: 'broadcast_state' }] };
}
