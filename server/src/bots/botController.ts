import { BLUFF_EMOTES, MAX_PLAYERS, type GamePhase } from '@tokka/shared';
import type { EngineAction, RoomState } from '../engine/index.js';
import { buildBotConfigs } from './botNames.js';

interface RoomBotTimers {
  lastPhaseKey: string;
  timers: Array<ReturnType<typeof setTimeout>>;
}

export class BotController {
  private rooms = new Map<string, RoomBotTimers>();
  private rng: () => number;

  constructor(rng: () => number = Math.random) {
    this.rng = rng;
  }

  private randRange(minMs: number, maxMs: number): number {
    return Math.round(minMs + this.rng() * (maxMs - minMs));
  }

  private schedule(roomCode: string, delayMs: number, fn: () => void): void {
    const entry = this.rooms.get(roomCode);
    if (!entry) return;
    const t = setTimeout(fn, delayMs);
    entry.timers.push(t);
  }

  clearRoom(roomCode: string): void {
    const entry = this.rooms.get(roomCode);
    if (!entry) return;
    for (const t of entry.timers) clearTimeout(t);
    this.rooms.delete(roomCode);
  }

  clearAll(): void {
    for (const code of [...this.rooms.keys()]) this.clearRoom(code);
  }

  onRoomUpdated(state: RoomState, dispatch: (roomCode: string, action: EngineAction) => void): void {
    const code = state.roomCode;
    const humans = state.players.filter((p) => !p.isBot);
    const currentBots = state.players.filter((p) => p.isBot);

    if (state.phase === 'LOBBY') {
      const desiredCount = state.settings.botsEnabled
        ? Math.max(0, Math.min(state.settings.botCount, MAX_PLAYERS - humans.length))
        : 0;
      if (currentBots.length !== desiredCount) {
        const bots = buildBotConfigs(desiredCount, humans.map((h) => h.avatarId));
        dispatch(code, { type: 'SYNC_BOTS', bots });
        return;
      }
      this.clearRoom(code);
      return;
    }

    if (state.phase === 'MATCH_END' || !state.round) {
      this.clearRoom(code);
      return;
    }

    const phaseKey = `${state.phase}:${state.round.roundNumber}`;
    const existing = this.rooms.get(code);
    if (existing?.lastPhaseKey === phaseKey) return;

    this.clearRoom(code);
    this.rooms.set(code, { lastPhaseKey: phaseKey, timers: [] });
    this.schedulePhaseActions(state, dispatch);
  }

  private schedulePhaseActions(
    state: RoomState,
    dispatch: (roomCode: string, action: EngineAction) => void,
  ): void {
    const round = state.round;
    if (!round) return;
    const code = state.roomCode;
    const phase: GamePhase = state.phase;
    const botAttackers = state.players.filter((p) => p.isBot && p.id !== round.victimId);

    if (phase === 'BUZZER_COUNTDOWN') {
      for (const bot of botAttackers) {
        if (this.rng() < 0.08) {
          this.schedule(code, this.randRange(150, 400), () => dispatch(code, { type: 'BUZZ', playerId: bot.id }));
        }
      }
    } else if (phase === 'BUZZER_DRAW') {
      for (const bot of botAttackers) {
        if (!round.lockedOutAttackerIds.includes(bot.id)) {
          this.schedule(code, this.randRange(320, 950), () => dispatch(code, { type: 'BUZZ', playerId: bot.id }));
        }
      }
    } else if (phase === 'GUESS_PHASE') {
      const victim = state.players.find((p) => p.id === round.victimId);
      const attackers = state.players.filter((p) => p.id !== round.victimId);
      if (victim?.isBot && attackers.length > 0) {
        const target = attackers[Math.min(attackers.length - 1, Math.floor(this.rng() * attackers.length))]!;
        this.schedule(code, this.randRange(2000, 5500), () =>
          dispatch(code, { type: 'GUESS', playerId: victim.id, targetPlayerId: target.id }),
        );
      }
      for (const bot of botAttackers) {
        if (this.rng() < 0.35) {
          const emote = BLUFF_EMOTES[Math.min(BLUFF_EMOTES.length - 1, Math.floor(this.rng() * BLUFF_EMOTES.length))]!;
          this.schedule(code, this.randRange(1500, 6000), () =>
            dispatch(code, { type: 'EMOTE', playerId: bot.id, emote }),
          );
        }
      }
    }
  }
}
