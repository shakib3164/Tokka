import { describe, expect, it } from 'vitest';
import { createPlayer, createRoomState, reduceRoom } from '../../src/engine/index.js';
import type { RoomState } from '../../src/engine/types.js';

function makeActiveRoom(count = 4): RoomState {
  const host = createPlayer({ id: 'p1', name: 'Anik', avatarId: 'chintu', isHost: true, isBot: false, joinedOrder: 1, sessionToken: 't1' });
  let room = createRoomState('K7M4P', host, 1000);
  for (let i = 2; i <= count; i++) {
    const p = createPlayer({ id: `p${i}`, name: `P${i}`, avatarId: 'meera', isHost: false, isBot: false, joinedOrder: i, sessionToken: `t${i}` });
    p.ready = true;
    room = { ...room, players: [...room.players, p], nextJoinOrder: i + 1 };
  }
  room = reduceRoom(room, { type: 'START_MATCH', playerId: 'p1' }, 2000, () => 0).state;
  return {
    ...room,
    phase: 'GUESS_PHASE',
    round: { ...room.round!, slapperId: 'p2', slapTriggerReason: 'buzz' },
  };
}

describe('Role swap, disconnect recovery & host migration', () => {
  it('swaps Victim and Slapper on right guess, and keeps Victim on stool on wrong guess', () => {
    const s1 = makeActiveRoom(3);
    const right = reduceRoom(s1, { type: 'GUESS', playerId: 'p1', targetPlayerId: 'p2' }, 5000).state;
    expect(right.players.find((p) => p.id === 'p1')?.score).toBe(1);
    expect(right.round?.roleSwapped).toBe(true);
    expect(right.nextVictimId).toBe('p2');

    const nextRound = reduceRoom(right, { type: 'TIMER_PHASE_ADVANCE', expectedPhase: 'REVEAL_AND_SWAP', roundNumber: 1 }, 9000).state;
    expect(nextRound.round?.victimId).toBe('p2');

    const s2 = makeActiveRoom(3);
    const wrong = reduceRoom(s2, { type: 'GUESS', playerId: 'p1', targetPlayerId: 'p3' }, 5000).state;
    expect(wrong.players.find((p) => p.id === 'p2')?.score).toBe(1);
    expect(wrong.round?.roleSwapped).toBe(false);
    expect(wrong.nextVictimId).toBe('p1');
  });

  it('migrates host to earliest human and restarts round if Victim or Slapper leaves with >= 3 remaining', () => {
    const s = makeActiveRoom(4);
    const afterHostVictimLeaves = reduceRoom(s, { type: 'REMOVE_PLAYER', playerId: 'p1' }, 6000, () => 0);
    expect(afterHostVictimLeaves.state.phase).toBe('ROLE_ASSIGN');
    expect(afterHostVictimLeaves.state.players.find((p) => p.id === 'p2')?.isHost).toBe(true);
    expect(afterHostVictimLeaves.state.round?.victimId).toBe('p2');
    expect(afterHostVictimLeaves.effects.some((e) => e.type === 'emit_toast')).toBe(true);
  });

  it('returns room to LOBBY if remaining players drop below 3', () => {
    const s = makeActiveRoom(3);
    const dropped = reduceRoom(s, { type: 'REMOVE_PLAYER', playerId: 'p3' }, 6000);
    expect(dropped.state.phase).toBe('LOBBY');
    expect(dropped.state.round).toBeNull();
  });
});
