import type { AvatarId } from './constants.js';

export type BluffEmoteId = 'whistle' | 'sweat' | 'point' | 'smirk';
export type RoundLimit = 5 | 10 | 15 | null;
export type GuessDurationSec = 10 | 15 | 20;

export type GamePhase =
  | 'LOBBY'
  | 'ROLE_ASSIGN'
  | 'BUZZER_COUNTDOWN'
  | 'BUZZER_DRAW'
  | 'SLAP_ANIMATION'
  | 'GUESS_PHASE'
  | 'REVEAL_AND_SWAP'
  | 'MATCH_END';

export type SlapTriggerReason = 'buzz' | 'all_false_start' | 'timeout';
export type ToastLevel = 'info' | 'warning' | 'success';

export type ErrorCode =
  | 'INVALID_PAYLOAD'
  | 'ROOM_NOT_FOUND'
  | 'ROOM_FULL'
  | 'MATCH_IN_PROGRESS'
  | 'NOT_HOST'
  | 'INVALID_PHASE'
  | 'NOT_ENOUGH_PLAYERS'
  | 'PLAYERS_NOT_READY'
  | 'INVALID_ACTION'
  | 'COOLDOWN_ACTIVE';

export interface RoomSettings {
  roundLimit: RoundLimit;
  guessDurationSec: GuessDurationSec;
  botsEnabled: boolean;
  botCount: number;
}

export interface PlayerStats {
  successfulSlaps: number;
  correctGuesses: number;
  consecutiveVictimRounds: number;
  maxVictimStreak: number;
  buzzCount: number;
  totalReactionMs: number;
}

export interface Player {
  id: string;
  name: string;
  avatarId: AvatarId;
  isHost: boolean;
  isBot: boolean;
  ready: boolean;
  connected: boolean;
  score: number;
  joinedOrder: number;
  stats: PlayerStats;
}

export interface RoundState {
  roundNumber: number;
  victimId: string;
  slapperId: string | null;
  slapTriggerReason: SlapTriggerReason | null;
  slapperReactionMs: number | null;
  lockedOutAttackerIds: string[];
  guessedAttackerId: string | null;
  roleSwapped: boolean;
  roundWinnerId: string | null;
  phaseStartedAtMs: number;
  phaseEndsAtMs: number | null;
  buzzerGoAtMs: number | null;
}

export type ProjectedRoundState = RoundState;

export interface AwardEntry {
  playerId: string;
  playerName: string;
  valueLabel: string;
}

export interface MatchAwards {
  fastestHand: AwardEntry | null;
  ironDetective: AwardEntry | null;
  stoolVeteran: AwardEntry | null;
}

export interface RankedPlayer {
  playerId: string;
  name: string;
  avatarId: AvatarId;
  score: number;
  rank: number;
}

export interface MatchSummary {
  rankedPlayers: RankedPlayer[];
  awards: MatchAwards;
}

export interface ProjectedRoomState {
  roomCode: string;
  phase: GamePhase;
  settings: RoomSettings;
  players: Player[];
  round: ProjectedRoundState | null;
  matchSummary: MatchSummary | null;
}
