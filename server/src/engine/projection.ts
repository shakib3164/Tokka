import type { Player, ProjectedRoomState, ProjectedRoundState } from '@tokka/shared';
import type { InternalPlayer, RoomState } from './types.js';

function toPublicPlayer(p: InternalPlayer): Player {
  return {
    id: p.id,
    name: p.name,
    avatarId: p.avatarId,
    isHost: p.isHost,
    isBot: p.isBot,
    ready: p.ready,
    connected: p.connected,
    score: p.score,
    joinedOrder: p.joinedOrder,
    stats: { ...p.stats },
  };
}

export function projectStateForPlayer(
  state: RoomState,
  viewerPlayerId: string,
): ProjectedRoomState {
  const isRevealOrLater = state.phase === 'REVEAL_AND_SWAP' || state.phase === 'MATCH_END';
  const isVictim = state.round?.victimId === viewerPlayerId;
  const shouldRedact = Boolean(isVictim && !isRevealOrLater);

  let round: ProjectedRoundState | null = null;
  if (state.round) {
    round = {
      ...state.round,
      slapperId: shouldRedact ? null : state.round.slapperId,
      slapTriggerReason: shouldRedact ? null : state.round.slapTriggerReason,
      slapperReactionMs: shouldRedact ? null : state.round.slapperReactionMs,
      lockedOutAttackerIds: shouldRedact ? [] : [...state.round.lockedOutAttackerIds],
    };
  }

  return {
    roomCode: state.roomCode,
    phase: state.phase,
    settings: { ...state.settings },
    players: state.players.map(toPublicPlayer),
    round,
    matchSummary: state.matchSummary,
  };
}
