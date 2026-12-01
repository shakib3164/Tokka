import { describe, expect, it } from 'vitest';
import { createPlayer, createRoomState, reduceRoom } from '../../src/engine/index.js';
import type { RoomState } from '../../src/engine/types.js';

function makeRoom(count = 3): RoomState {
  const host = createPlayer({ id: 'p1', name: 'Anik', avatarId: 'chintu', isHost: true, isBot: false, joinedOrder: 1, sessionToken: 't1' });
  let room = createRoomState('K7M4P', host, 1000);
  const avatars = ['meera', 'raju', 'tara'] as const;
  for (let i = 2; i <= count; i++) {
    const p = createPlayer({
      id: `p${i}`,
      name: `Player${i}`,
      avatarId: avatars[i - 2] ?? 'kabir',
      isHost: false,
      isBot: false,
      joinedOrder: i,
      sessionToken: `t${i}`,
    });
    p.ready = true;
    room = { ...room, players: [...room.players, p], nextJoinOrder: i + 1 };
  }
  return room;
}

describe('gameReducer core round & buzzer rules', () => {
  it('blocks match start with < 3 players or unready humans', () => {
    const small = makeRoom(2);
    const res1 = reduceRoom(small, { type: 'START_MATCH', playerId: 'p1' }, 2000);
    expect(res1.effects).toEqual([{ type: 'emit_error', playerId: 'p1', code: 'NOT_ENOUGH_PLAYERS', message: 'Need at least 3 players.' }]);

    const unready = makeRoom(3);
    unready.players[1]!.ready = false;
    const res2 = reduceRoom(unready, { type: 'START_MATCH', playerId: 'p1' }, 2000);
    expect(res2.effects[0]).toMatchObject({ type: 'emit_error', code: 'PLAYERS_NOT_READY' });
  });

  it('resolves buzzer tie-breaking by first valid buzz and rejects locked-out attackers', () => {
    let state = makeRoom(3);
    state = reduceRoom(state, { type: 'START_MATCH', playerId: 'p1' }, 2000, () => 0).state;
    expect(state.round?.victimId).toBe('p1');

    state = reduceRoom(state, { type: 'TIMER_PHASE_ADVANCE', expectedPhase: 'ROLE_ASSIGN', roundNumber: 1 }, 3500, () => 0).state;
    expect(state.phase).toBe('BUZZER_COUNTDOWN');

    // p2 false starts during countdown
    const fs = reduceRoom(state, { type: 'BUZZ', playerId: 'p2' }, 4000);
    state = fs.state;
    expect(state.round?.lockedOutAttackerIds).toEqual(['p2']);
    expect(fs.effects.some((e) => e.type === 'emit_false_start' && e.playerId === 'p2')).toBe(true);

    state = reduceRoom(state, { type: 'TIMER_PHASE_ADVANCE', expectedPhase: 'BUZZER_COUNTDOWN', roundNumber: 1 }, 7000).state;
    expect(state.phase).toBe('BUZZER_DRAW');

    // Locked-out p2 cannot buzz
    const blocked = reduceRoom(state, { type: 'BUZZ', playerId: 'p2' }, 7100);
    expect(blocked.effects[0]).toMatchObject({ type: 'emit_error', code: 'INVALID_ACTION' });

    // p3 buzzes validly at +250ms
    const win = reduceRoom(state, { type: 'BUZZ', playerId: 'p3' }, 7250);
    expect(win.state.phase).toBe('SLAP_ANIMATION');
    expect(win.state.round?.slapperId).toBe('p3');
    expect(win.state.round?.slapperReactionMs).toBe(250);
  });

  it('picks random attacker when all attackers false-start or buzzer times out', () => {
    let state = makeRoom(3);
    state = reduceRoom(state, { type: 'START_MATCH', playerId: 'p1' }, 2000, () => 0).state;
    state = reduceRoom(state, { type: 'TIMER_PHASE_ADVANCE', expectedPhase: 'ROLE_ASSIGN', roundNumber: 1 }, 3500, () => 0).state;

    state = reduceRoom(state, { type: 'BUZZ', playerId: 'p2' }, 4000).state;
    const allFs = reduceRoom(state, { type: 'BUZZ', playerId: 'p3' }, 4200, () => 0.9);
    expect(allFs.state.phase).toBe('SLAP_ANIMATION');
    expect(allFs.state.round?.slapTriggerReason).toBe('all_false_start');
    expect(allFs.state.round?.slapperId).toBe('p3');

    let timeoutState = makeRoom(3);
    timeoutState = reduceRoom(timeoutState, { type: 'START_MATCH', playerId: 'p1' }, 2000, () => 0).state;
    timeoutState = reduceRoom(timeoutState, { type: 'TIMER_PHASE_ADVANCE', expectedPhase: 'ROLE_ASSIGN', roundNumber: 1 }, 3500, () => 0).state;
    timeoutState = reduceRoom(timeoutState, { type: 'TIMER_PHASE_ADVANCE', expectedPhase: 'BUZZER_COUNTDOWN', roundNumber: 1 }, 7000).state;
    const timedOut = reduceRoom(timeoutState, { type: 'TIMER_PHASE_ADVANCE', expectedPhase: 'BUZZER_DRAW', roundNumber: 1 }, 12000, () => 0);
    expect(timedOut.state.phase).toBe('SLAP_ANIMATION');
    expect(timedOut.state.round?.slapTriggerReason).toBe('timeout');
    expect(timedOut.state.round?.slapperId).toBe('p2');
  });

  it('enforces 1500ms bluff emote cooldown and computes match summary at roundLimit', () => {
    let state = makeRoom(3);
    state = reduceRoom(state, { type: 'UPDATE_SETTINGS', playerId: 'p1', settings: { roundLimit: 5 } }, 1500).state;
    state = reduceRoom(state, { type: 'START_MATCH', playerId: 'p1' }, 2000, () => 0).state;
    state = { ...state, phase: 'GUESS_PHASE', round: { ...state.round!, slapperId: 'p2', slapTriggerReason: 'buzz' } };

    const e1 = reduceRoom(state, { type: 'EMOTE', playerId: 'p2', emote: 'whistle' }, 10000);
    expect(e1.effects[0]).toMatchObject({ type: 'emit_emote', emote: 'whistle' });
    const e2 = reduceRoom(e1.state, { type: 'EMOTE', playerId: 'p2', emote: 'smirk' }, 10500);
    expect(e2.effects[0]).toMatchObject({ type: 'emit_error', code: 'COOLDOWN_ACTIVE' });

    const guessed = reduceRoom(e1.state, { type: 'GUESS', playerId: 'p1', targetPlayerId: 'p2' }, 11000).state;
    expect(guessed.phase).toBe('REVEAL_AND_SWAP');

    const finalState = reduceRoom(
      { ...guessed, round: { ...guessed.round!, roundNumber: 5 } },
      { type: 'TIMER_PHASE_ADVANCE', expectedPhase: 'REVEAL_AND_SWAP', roundNumber: 5 },
      15000,
    ).state;
    expect(finalState.phase).toBe('MATCH_END');
    expect(finalState.matchSummary?.awards.ironDetective?.playerId).toBe('p1');
  });
});
