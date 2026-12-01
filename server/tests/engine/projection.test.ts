import { describe, expect, it } from 'vitest';
import { createPlayer, createRoomState, projectStateForPlayer, reduceRoom } from '../../src/engine/index.js';
import type { GamePhase } from '@tokka/shared';

describe('Victim anti-cheat state projection', () => {
  it('redacts slapperId, slapperReactionMs, slapTriggerReason, and lockedOutAttackerIds from Victim before REVEAL_AND_SWAP', () => {
    const p1 = createPlayer({ id: 'victim-1', name: 'Anik', avatarId: 'chintu', isHost: true, isBot: false, joinedOrder: 1, sessionToken: 'secret-tok-1' });
    const p2 = createPlayer({ id: 'att-2', name: 'Sara', avatarId: 'meera', isHost: false, isBot: false, joinedOrder: 2, sessionToken: 'secret-tok-2' });
    const p3 = createPlayer({ id: 'att-3', name: 'Kabir', avatarId: 'kabir', isHost: false, isBot: false, joinedOrder: 3, sessionToken: 'secret-tok-3' });
    p2.ready = true;
    p3.ready = true;

    let state = createRoomState('K7M4P', p1, 1000);
    state = { ...state, players: [p1, p2, p3], nextJoinOrder: 4 };
    state = reduceRoom(state, { type: 'START_MATCH', playerId: 'victim-1' }, 2000, () => 0).state;

    const preRevealPhases: GamePhase[] = ['ROLE_ASSIGN', 'BUZZER_COUNTDOWN', 'BUZZER_DRAW', 'SLAP_ANIMATION', 'GUESS_PHASE'];
    for (const phase of preRevealPhases) {
      const testState = {
        ...state,
        phase,
        round: {
          ...state.round!,
          victimId: 'victim-1',
          slapperId: 'att-2',
          slapTriggerReason: 'buzz' as const,
          slapperReactionMs: 310,
          lockedOutAttackerIds: ['att-3'],
        },
      };

      const victimView = projectStateForPlayer(testState, 'victim-1');
      expect(victimView.round?.slapperId).toBeNull();
      expect(victimView.round?.slapTriggerReason).toBeNull();
      expect(victimView.round?.slapperReactionMs).toBeNull();
      expect(victimView.round?.lockedOutAttackerIds).toEqual([]);
      expect(JSON.stringify(victimView.round)).not.toContain('att-2');
      expect(JSON.stringify(victimView.round)).not.toContain('att-3');
      expect(JSON.stringify(victimView)).not.toContain('secret-tok');

      const attackerView = projectStateForPlayer(testState, 'att-3');
      expect(attackerView.round?.slapperId).toBe('att-2');
      expect(attackerView.round?.lockedOutAttackerIds).toEqual(['att-3']);
    }

    const revealView = projectStateForPlayer(
      { ...state, phase: 'REVEAL_AND_SWAP', round: { ...state.round!, slapperId: 'att-2', lockedOutAttackerIds: ['att-3'] } },
      'victim-1',
    );
    expect(revealView.round?.slapperId).toBe('att-2');
    expect(revealView.round?.lockedOutAttackerIds).toEqual(['att-3']);
  });
});
