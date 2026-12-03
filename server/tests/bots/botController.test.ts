import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BotController } from '../../src/bots/botController.js';
import { createPlayer, createRoomState, reduceRoom, type EngineAction, type RoomState } from '../../src/engine/index.js';

function makeHumanRoom(): RoomState {
  const host = createPlayer({
    id: 'h1',
    name: 'Anik',
    avatarId: 'chintu',
    isHost: true,
    isBot: false,
    joinedOrder: 1,
    sessionToken: 't1',
  });
  return createRoomState('K7M4P', host, 1000);
}

describe('BotController (fake timers)', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('syncs bots in LOBBY without infinite loops and removes them when disabled', () => {
    const ctrl = new BotController(() => 0.5);
    const actions: EngineAction[] = [];
    let state = makeHumanRoom();
    state = { ...state, settings: { ...state.settings, botsEnabled: true, botCount: 2 } };

    const dispatch = (_code: string, action: EngineAction) => {
      actions.push(action);
      state = reduceRoom(state, action, 2000).state;
      ctrl.onRoomUpdated(state, dispatch);
    };

    ctrl.onRoomUpdated(state, dispatch);
    expect(state.players).toHaveLength(3);
    expect(state.players.filter((p) => p.isBot)).toHaveLength(2);
    expect(actions).toHaveLength(1);

    state = { ...state, settings: { ...state.settings, botsEnabled: false } };
    ctrl.onRoomUpdated(state, dispatch);
    expect(state.players).toHaveLength(1);
    ctrl.clearAll();
  });

  it('schedules bot false starts, valid buzzer draws, bot victim guesses, and cleans up timers', () => {
    // rng = 0.05 triggers 8% false start (< 0.08) and 35% bluff emote (< 0.35)
    const ctrl = new BotController(() => 0.05);
    const dispatched: EngineAction[] = [];
    const dispatch = (_code: string, action: EngineAction) => dispatched.push(action);

    let state = makeHumanRoom();
    state = reduceRoom(state, { type: 'SYNC_BOTS', bots: [{ id: 'bot-1', name: 'Bot Babu', avatarId: 'meera' }, { id: 'bot-2', name: 'Bot Mitu', avatarId: 'raju' }] }, 1500).state;
    state = reduceRoom(state, { type: 'START_MATCH', playerId: 'h1' }, 2000, () => 0).state;
    // h1 is victim; bot-1 & bot-2 are attackers
    state = { ...state, phase: 'BUZZER_COUNTDOWN' };
    ctrl.onRoomUpdated(state, dispatch);
    vi.advanceTimersByTime(500);
    expect(dispatched.some((a) => a.type === 'BUZZ' && a.playerId === 'bot-1')).toBe(true);

    dispatched.length = 0;
    state = { ...state, phase: 'BUZZER_DRAW' };
    ctrl.onRoomUpdated(state, dispatch);
    vi.advanceTimersByTime(1000);
    expect(dispatched.some((a) => a.type === 'BUZZ')).toBe(true);

    // Bot as Victim guesses in GUESS_PHASE
    dispatched.length = 0;
    state = { ...state, phase: 'GUESS_PHASE', round: { ...state.round!, victimId: 'bot-1', slapperId: 'h1' } };
    ctrl.onRoomUpdated(state, dispatch);
    vi.advanceTimersByTime(6000);
    expect(dispatched.some((a) => a.type === 'GUESS' && a.playerId === 'bot-1')).toBe(true);
    expect(dispatched.some((a) => a.type === 'EMOTE' && a.playerId === 'bot-2')).toBe(true);

    // Clearing room cancels pending timers cleanly
    dispatched.length = 0;
    state = { ...state, round: { ...state.round!, roundNumber: 2 } };
    ctrl.onRoomUpdated(state, dispatch);
    ctrl.clearRoom('K7M4P');
    vi.advanceTimersByTime(10000);
    expect(dispatched).toHaveLength(0);
  });
});
