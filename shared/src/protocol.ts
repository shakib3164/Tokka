import type {
  RoomCreatePayload,
  RoomJoinPayload,
  RoomToggleReadyPayload,
  RoomUpdateProfilePayload,
  RoomUpdateSettingsPayload,
  GameGuessPayload,
  GameEmotePayload,
  EmptyPayload,
} from './schemas.js';
import type { BluffEmoteId, ErrorCode, ProjectedRoomState, ToastLevel } from './types.js';

export type RoomAckResponse =
  | { ok: true; roomCode: string; playerId: string; sessionToken: string }
  | { ok: false; code: ErrorCode; message: string };

export interface ClientToServerEvents {
  'room:create': (payload: RoomCreatePayload, ack?: (res: RoomAckResponse) => void) => void;
  'room:join': (payload: RoomJoinPayload, ack?: (res: RoomAckResponse) => void) => void;
  'room:leave': (payload: EmptyPayload) => void;
  'room:update_profile': (payload: RoomUpdateProfilePayload) => void;
  'room:toggle_ready': (payload: RoomToggleReadyPayload) => void;
  'room:update_settings': (payload: RoomUpdateSettingsPayload) => void;
  'room:start_match': (payload: EmptyPayload) => void;
  'room:end_match': (payload: EmptyPayload) => void;
  'room:play_again': (payload: EmptyPayload) => void;
  'game:buzz': (payload: EmptyPayload) => void;
  'game:guess': (payload: GameGuessPayload) => void;
  'game:emote': (payload: GameEmotePayload) => void;
}

export interface ServerToClientEvents {
  'room:state': (state: ProjectedRoomState) => void;
  'game:buzzer_go': (payload: { roundNumber: number; serverTimestampMs: number }) => void;
  'game:false_start': (payload: { roundNumber: number; playerId: string }) => void;
  'game:slap_impact': (payload: {
    roundNumber: number;
    slapperId: string | null;
    impactAtMs: number;
  }) => void;
  'game:emote_broadcast': (payload: {
    roundNumber: number;
    playerId: string;
    emote: BluffEmoteId;
    sentAtMs: number;
  }) => void;
  'room:toast': (payload: { id: string; level: ToastLevel; message: string }) => void;
  'room:error': (payload: { code: ErrorCode; message: string }) => void;
}
