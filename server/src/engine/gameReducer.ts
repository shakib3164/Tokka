import {
  BUZZER_TIMEOUT_MS,
  COUNTDOWN_MS,
  EMOTE_COOLDOWN_MS,
  JITTER_MAX_MS,
  JITTER_MIN_MS,
  MAX_PLAYERS,
  MIN_PLAYERS,
  type ErrorCode,
} from '@tokka/shared';
import {
  createEmptyStats,
  createPlayer,
  enterSlap,
  finishMatch,
  handleDisconnectRemove,
  pickRandomIndex,
  resolveGuess,
  startRound,
} from './roomFactory.js';
import type { EngineAction, EngineResult, InternalPlayer, RoomState } from './types.js';

function err(state: RoomState, playerId: string, code: ErrorCode, message: string): EngineResult {
  return { state, effects: [{ type: 'emit_error', playerId, code, message }] };
}

function isHost(state: RoomState, playerId: string): boolean {
  return state.players.some((p) => p.id === playerId && p.isHost);
}

export function reduceRoom(
  state: RoomState,
  action: EngineAction,
  nowMs: number,
  rng: () => number = Math.random,
): EngineResult {
  switch (action.type) {
    case 'UPDATE_PROFILE': {
      if (state.phase !== 'LOBBY') return err(state, action.playerId, 'INVALID_PHASE', 'Can only edit profile in lobby.');
      const players = state.players.map((p) =>
        p.id === action.playerId ? { ...p, name: action.name ?? p.name, avatarId: action.avatarId ?? p.avatarId } : p,
      );
      return { state: { ...state, players, lastActiveAtMs: nowMs }, effects: [{ type: 'broadcast_state' }] };
    }
    case 'TOGGLE_READY': {
      if (state.phase !== 'LOBBY') return err(state, action.playerId, 'INVALID_PHASE', 'Can only toggle ready in lobby.');
      const players = state.players.map((p) => (p.id === action.playerId ? { ...p, ready: action.ready } : p));
      return { state: { ...state, players, lastActiveAtMs: nowMs }, effects: [{ type: 'broadcast_state' }] };
    }
    case 'UPDATE_SETTINGS': {
      if (state.phase !== 'LOBBY') return err(state, action.playerId, 'INVALID_PHASE', 'Settings locked during match.');
      if (!isHost(state, action.playerId)) return err(state, action.playerId, 'NOT_HOST', 'Only the host can change settings.');
      return { state: { ...state, settings: { ...state.settings, ...action.settings }, lastActiveAtMs: nowMs }, effects: [{ type: 'broadcast_state' }] };
    }
    case 'SYNC_BOTS': {
      if (state.phase !== 'LOBBY') return { state, effects: [] };
      const humans = state.players.filter((p) => !p.isBot);
      const allowed = Math.max(0, Math.min(action.bots.length, MAX_PLAYERS - humans.length));
      let nextOrder = state.nextJoinOrder;
      const bots: InternalPlayer[] = action.bots.slice(0, allowed).map((b) =>
        createPlayer({ id: b.id, name: b.name, avatarId: b.avatarId, isHost: false, isBot: true, joinedOrder: nextOrder++, sessionToken: '' }),
      );
      return { state: { ...state, players: [...humans, ...bots], nextJoinOrder: nextOrder, lastActiveAtMs: nowMs }, effects: [{ type: 'broadcast_state' }] };
    }
    case 'START_MATCH': {
      if (state.phase !== 'LOBBY') return err(state, action.playerId, 'INVALID_PHASE', 'Match already started.');
      if (!isHost(state, action.playerId)) return err(state, action.playerId, 'NOT_HOST', 'Only the host can start.');
      if (state.players.length < MIN_PLAYERS) return err(state, action.playerId, 'NOT_ENOUGH_PLAYERS', 'Need at least 3 players.');
      if (state.players.some((p) => !p.isBot && !p.ready)) return err(state, action.playerId, 'PLAYERS_NOT_READY', 'All human players must be ready.');
      return startRound(state, 1, state.players[pickRandomIndex(state.players.length, rng)]!.id, nowMs);
    }
    case 'END_MATCH': {
      if (!isHost(state, action.playerId)) return err(state, action.playerId, 'NOT_HOST', 'Only the host can end the match.');
      if (state.phase === 'LOBBY' || state.phase === 'MATCH_END') return { state, effects: [] };
      return finishMatch(state, nowMs);
    }
    case 'PLAY_AGAIN': {
      if (state.phase !== 'MATCH_END') return err(state, action.playerId, 'INVALID_PHASE', 'Match has not ended.');
      if (!isHost(state, action.playerId)) return err(state, action.playerId, 'NOT_HOST', 'Only the host can restart.');
      const players = state.players.map((p) => ({ ...p, score: 0, ready: p.isHost || p.isBot, stats: createEmptyStats() }));
      return { state: { ...state, phase: 'LOBBY', players, round: null, nextVictimId: null, matchSummary: null, lastActiveAtMs: nowMs }, effects: [{ type: 'broadcast_state' }] };
    }
    case 'TIMER_PHASE_ADVANCE': {
      const round = state.round;
      if (!round || state.phase !== action.expectedPhase || round.roundNumber !== action.roundNumber) return { state, effects: [] };
      if (state.phase === 'ROLE_ASSIGN') {
        const delayMs = COUNTDOWN_MS + JITTER_MIN_MS + Math.floor(rng() * (JITTER_MAX_MS - JITTER_MIN_MS + 1));
        return {
          state: { ...state, phase: 'BUZZER_COUNTDOWN', round: { ...round, phaseStartedAtMs: nowMs, phaseEndsAtMs: nowMs + delayMs } },
          effects: [{ type: 'broadcast_state' }, { type: 'schedule_phase', delayMs, expectedPhase: 'BUZZER_COUNTDOWN', roundNumber: round.roundNumber }],
        };
      }
      if (state.phase === 'BUZZER_COUNTDOWN') {
        return {
          state: { ...state, phase: 'BUZZER_DRAW', round: { ...round, phaseStartedAtMs: nowMs, phaseEndsAtMs: nowMs + BUZZER_TIMEOUT_MS, buzzerGoAtMs: nowMs } },
          effects: [{ type: 'broadcast_state' }, { type: 'emit_buzzer_go', roundNumber: round.roundNumber, serverTimestampMs: nowMs }, { type: 'schedule_phase', delayMs: BUZZER_TIMEOUT_MS, expectedPhase: 'BUZZER_DRAW', roundNumber: round.roundNumber }],
        };
      }
      if (state.phase === 'BUZZER_DRAW') {
        const attackers = state.players.filter((p) => p.id !== round.victimId);
        const eligible = attackers.filter((p) => !round.lockedOutAttackerIds.includes(p.id));
        const pool = eligible.length > 0 ? eligible : attackers;
        return enterSlap(state, pool[pickRandomIndex(pool.length, rng)]!.id, 'timeout', null, nowMs);
      }
      if (state.phase === 'SLAP_ANIMATION') {
        const guessMs = state.settings.guessDurationSec * 1000;
        return {
          state: { ...state, phase: 'GUESS_PHASE', round: { ...round, phaseStartedAtMs: nowMs, phaseEndsAtMs: nowMs + guessMs } },
          effects: [{ type: 'broadcast_state' }, { type: 'schedule_phase', delayMs: guessMs, expectedPhase: 'GUESS_PHASE', roundNumber: round.roundNumber }],
        };
      }
      if (state.phase === 'GUESS_PHASE') return resolveGuess(state, null, nowMs);
      if (state.phase === 'REVEAL_AND_SWAP') {
        const limit = state.settings.roundLimit;
        if (limit !== null && round.roundNumber >= limit) return finishMatch(state, nowMs);
        return startRound(state, round.roundNumber + 1, state.nextVictimId ?? round.victimId, nowMs);
      }
      return { state, effects: [] };
    }
    case 'BUZZ': {
      const round = state.round;
      if (!round || action.playerId === round.victimId || !state.players.some((p) => p.id === action.playerId)) return err(state, action.playerId, 'INVALID_ACTION', 'Only attackers can buzz.');
      if (round.lockedOutAttackerIds.includes(action.playerId)) return err(state, action.playerId, 'INVALID_ACTION', 'Locked out for this round.');
      if (state.phase === 'BUZZER_COUNTDOWN') {
        const locked = [...round.lockedOutAttackerIds, action.playerId];
        const attackers = state.players.filter((p) => p.id !== round.victimId);
        const next: RoomState = { ...state, round: { ...round, lockedOutAttackerIds: locked }, lastActiveAtMs: nowMs };
        if (locked.length >= attackers.length) {
          const slapped = enterSlap(next, attackers[pickRandomIndex(attackers.length, rng)]!.id, 'all_false_start', null, nowMs);
          return { state: slapped.state, effects: [{ type: 'emit_false_start', roundNumber: round.roundNumber, playerId: action.playerId }, ...slapped.effects] };
        }
        return { state: next, effects: [{ type: 'emit_false_start', roundNumber: round.roundNumber, playerId: action.playerId }, { type: 'broadcast_state' }] };
      }
      if (state.phase === 'BUZZER_DRAW') return enterSlap(state, action.playerId, 'buzz', Math.max(0, nowMs - (round.buzzerGoAtMs ?? nowMs)), nowMs);
      return { state, effects: [] };
    }
    case 'GUESS': {
      const round = state.round;
      if (state.phase !== 'GUESS_PHASE' || !round) return err(state, action.playerId, 'INVALID_PHASE', 'Not in guess phase.');
      if (action.playerId !== round.victimId) return err(state, action.playerId, 'INVALID_ACTION', 'Only the victim can guess.');
      if (!state.players.some((p) => p.id === action.targetPlayerId && p.id !== round.victimId)) return err(state, action.playerId, 'INVALID_ACTION', 'Invalid suspect.');
      return resolveGuess(state, action.targetPlayerId, nowMs);
    }
    case 'EMOTE': {
      const round = state.round;
      if (state.phase !== 'GUESS_PHASE' || !round || action.playerId === round.victimId) return err(state, action.playerId, 'INVALID_ACTION', 'Emotes only allowed for attackers during guess phase.');
      if (nowMs - (state.lastEmoteAtByPlayer[action.playerId] ?? 0) < EMOTE_COOLDOWN_MS) return err(state, action.playerId, 'COOLDOWN_ACTIVE', 'Emote cooldown active.');
      return {
        state: { ...state, lastEmoteAtByPlayer: { ...state.lastEmoteAtByPlayer, [action.playerId]: nowMs }, lastActiveAtMs: nowMs },
        effects: [{ type: 'emit_emote', roundNumber: round.roundNumber, playerId: action.playerId, emote: action.emote, sentAtMs: nowMs }],
      };
    }
    case 'SET_CONNECTED':
      return { state: { ...state, players: state.players.map((p) => (p.id === action.playerId ? { ...p, connected: action.connected } : p)), lastActiveAtMs: nowMs }, effects: [{ type: 'broadcast_state' }] };
    case 'REMOVE_PLAYER':
      return handleDisconnectRemove(state, action.playerId, nowMs, rng);
  }
}
