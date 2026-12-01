import type {
  AvatarId,
  BluffEmoteId,
  ErrorCode,
  GamePhase,
  MatchSummary,
  Player,
  RoomSettings,
  RoundState,
  ToastLevel,
} from '@tokka/shared';

export interface InternalPlayer extends Player {
  sessionToken: string;
}

export interface RoomState {
  roomCode: string;
  phase: GamePhase;
  settings: RoomSettings;
  players: InternalPlayer[];
  round: RoundState | null;
  nextVictimId: string | null;
  matchSummary: MatchSummary | null;
  lastEmoteAtByPlayer: Record<string, number>;
  lastActiveAtMs: number;
  nextJoinOrder: number;
}

export type EngineAction =
  | { type: 'UPDATE_PROFILE'; playerId: string; name?: string; avatarId?: AvatarId }
  | { type: 'TOGGLE_READY'; playerId: string; ready: boolean }
  | { type: 'UPDATE_SETTINGS'; playerId: string; settings: Partial<RoomSettings> }
  | { type: 'SYNC_BOTS'; bots: Array<{ id: string; name: string; avatarId: AvatarId }> }
  | { type: 'START_MATCH'; playerId: string }
  | { type: 'END_MATCH'; playerId: string }
  | { type: 'PLAY_AGAIN'; playerId: string }
  | { type: 'TIMER_PHASE_ADVANCE'; expectedPhase: GamePhase; roundNumber: number }
  | { type: 'BUZZ'; playerId: string }
  | { type: 'GUESS'; playerId: string; targetPlayerId: string }
  | { type: 'EMOTE'; playerId: string; emote: BluffEmoteId }
  | { type: 'SET_CONNECTED'; playerId: string; connected: boolean }
  | { type: 'REMOVE_PLAYER'; playerId: string };

export type EngineEffect =
  | { type: 'broadcast_state' }
  | { type: 'schedule_phase'; delayMs: number; expectedPhase: GamePhase; roundNumber: number }
  | { type: 'emit_buzzer_go'; roundNumber: number; serverTimestampMs: number }
  | { type: 'emit_false_start'; roundNumber: number; playerId: string }
  | { type: 'emit_slap_impact'; roundNumber: number; slapperId: string; impactAtMs: number }
  | { type: 'emit_emote'; roundNumber: number; playerId: string; emote: BluffEmoteId; sentAtMs: number }
  | { type: 'emit_toast'; level: ToastLevel; message: string }
  | { type: 'emit_error'; playerId: string; code: ErrorCode; message: string };

export interface EngineResult {
  state: RoomState;
  effects: EngineEffect[];
}
