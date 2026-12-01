import crypto from 'node:crypto';
import {
  MAX_PLAYERS,
  emptyPayloadSchema,
  gameEmoteSchema,
  gameGuessSchema,
  roomCreateSchema,
  roomJoinSchema,
  roomToggleReadySchema,
  roomUpdateProfileSchema,
  roomUpdateSettingsSchema,
  type ClientToServerEvents,
  type ErrorCode,
  type RoomAckResponse,
  type ServerToClientEvents,
} from '@tokka/shared';
import type { Socket } from 'socket.io';
import type { z } from 'zod';
import {
  createPlayer,
  createRoomState,
  generateRoomCode,
  projectStateForPlayer,
  type EngineAction,
} from '../engine/index.js';
import type { RoomStore } from './roomStore.js';
import { clearGraceTimer, scheduleGraceTimer } from './timerManager.js';

export type TokkaSocket = Socket<ClientToServerEvents, ServerToClientEvents>;

export interface HandlerContext {
  store: RoomStore;
  dispatch: (roomCode: string, action: EngineAction) => void;
  onCleanupPlayer: (roomCode: string, playerId: string) => void;
}

function sendError(socket: TokkaSocket, code: ErrorCode, message: string): void {
  socket.emit('room:error', { code, message });
}

function parseOrError<T>(socket: TokkaSocket, schema: z.ZodType<T>, raw: unknown): T | null {
  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    sendError(socket, 'INVALID_PAYLOAD', parsed.error.issues[0]?.message ?? 'Invalid payload.');
    return null;
  }
  return parsed.data;
}

function uniqueRoomCode(store: RoomStore): string {
  for (let i = 0; i < 20; i++) {
    const code = generateRoomCode();
    if (!store.rooms.has(code)) return code;
  }
  return generateRoomCode();
}

export function registerSocketHandlers(socket: TokkaSocket, ctx: HandlerContext): void {
  const { store, dispatch } = ctx;

  const dispatchForSocket = (action: (playerId: string) => EngineAction) => {
    const lookup = store.socketIndex.get(socket.id);
    if (!lookup) {
      sendError(socket, 'ROOM_NOT_FOUND', 'You are not in a room.');
      return;
    }
    dispatch(lookup.roomCode, action(lookup.playerId));
  };

  socket.on('room:create', (raw, ack) => {
    const parsed = roomCreateSchema.safeParse(raw);
    if (!parsed.success) {
      const msg = parsed.error.issues[0]?.message ?? 'Invalid payload.';
      ack?.({ ok: false, code: 'INVALID_PAYLOAD', message: msg });
      sendError(socket, 'INVALID_PAYLOAD', msg);
      return;
    }
    const roomCode = uniqueRoomCode(store);
    const playerId = crypto.randomUUID();
    const sessionToken = parsed.data.sessionToken ?? crypto.randomUUID();
    const host = createPlayer({
      id: playerId,
      name: parsed.data.name,
      avatarId: parsed.data.avatarId,
      isHost: true,
      isBot: false,
      joinedOrder: 1,
      sessionToken,
    });
    const state = createRoomState(roomCode, host, Date.now());
    store.createRoom(state, playerId, socket.id);
    void socket.join(roomCode);
    const res: RoomAckResponse = { ok: true, roomCode, playerId, sessionToken };
    ack?.(res);
    socket.emit('room:state', projectStateForPlayer(state, playerId));
  });

  socket.on('room:join', (raw, ack) => {
    const parsed = roomJoinSchema.safeParse(raw);
    if (!parsed.success) {
      const msg = parsed.error.issues[0]?.message ?? 'Invalid payload.';
      ack?.({ ok: false, code: 'INVALID_PAYLOAD', message: msg });
      sendError(socket, 'INVALID_PAYLOAD', msg);
      return;
    }
    const { roomCode, name, avatarId, sessionToken } = parsed.data;
    const rec = store.rooms.get(roomCode);
    if (!rec) {
      ack?.({ ok: false, code: 'ROOM_NOT_FOUND', message: 'Room not found.' });
      sendError(socket, 'ROOM_NOT_FOUND', 'Room not found.');
      return;
    }

    const existing = sessionToken
      ? rec.state.players.find((p) => !p.isBot && p.sessionToken === sessionToken)
      : undefined;

    if (existing) {
      clearGraceTimer(rec, existing.id);
      store.bindSocket(roomCode, existing.id, socket.id);
      void socket.join(roomCode);
      ack?.({ ok: true, roomCode, playerId: existing.id, sessionToken: existing.sessionToken });
      dispatch(roomCode, { type: 'SET_CONNECTED', playerId: existing.id, connected: true });
      return;
    }

    if (rec.state.phase !== 'LOBBY') {
      ack?.({ ok: false, code: 'MATCH_IN_PROGRESS', message: 'Match already in progress.' });
      sendError(socket, 'MATCH_IN_PROGRESS', 'Match already in progress.');
      return;
    }
    if (rec.state.players.length >= MAX_PLAYERS) {
      ack?.({ ok: false, code: 'ROOM_FULL', message: 'Room is full.' });
      sendError(socket, 'ROOM_FULL', 'Room is full.');
      return;
    }

    const playerId = crypto.randomUUID();
    const token = sessionToken ?? crypto.randomUUID();
    const player = createPlayer({
      id: playerId,
      name,
      avatarId,
      isHost: false,
      isBot: false,
      joinedOrder: rec.state.nextJoinOrder,
      sessionToken: token,
    });
    rec.state = {
      ...rec.state,
      players: [...rec.state.players, player],
      nextJoinOrder: rec.state.nextJoinOrder + 1,
      lastActiveAtMs: Date.now(),
    };
    store.bindSocket(roomCode, playerId, socket.id);
    void socket.join(roomCode);
    ack?.({ ok: true, roomCode, playerId, sessionToken: token });
    dispatch(roomCode, { type: 'SET_CONNECTED', playerId, connected: true });
  });

  socket.on('room:leave', (raw) => {
    if (!parseOrError(socket, emptyPayloadSchema, raw)) return;
    const lookup = store.unbindSocket(socket.id);
    if (!lookup) return;
    void socket.leave(lookup.roomCode);
    ctx.onCleanupPlayer(lookup.roomCode, lookup.playerId);
  });

  socket.on('room:update_profile', (raw) => {
    const data = parseOrError(socket, roomUpdateProfileSchema, raw);
    if (data) dispatchForSocket((playerId) => ({ type: 'UPDATE_PROFILE', playerId, ...data }));
  });

  socket.on('room:toggle_ready', (raw) => {
    const data = parseOrError(socket, roomToggleReadySchema, raw);
    if (data) dispatchForSocket((playerId) => ({ type: 'TOGGLE_READY', playerId, ready: data.ready }));
  });

  socket.on('room:update_settings', (raw) => {
    const data = parseOrError(socket, roomUpdateSettingsSchema, raw);
    if (data) dispatchForSocket((playerId) => ({ type: 'UPDATE_SETTINGS', playerId, settings: data }));
  });

  socket.on('room:start_match', (raw) => {
    if (parseOrError(socket, emptyPayloadSchema, raw)) {
      dispatchForSocket((playerId) => ({ type: 'START_MATCH', playerId }));
    }
  });

  socket.on('room:end_match', (raw) => {
    if (parseOrError(socket, emptyPayloadSchema, raw)) {
      dispatchForSocket((playerId) => ({ type: 'END_MATCH', playerId }));
    }
  });

  socket.on('room:play_again', (raw) => {
    if (parseOrError(socket, emptyPayloadSchema, raw)) {
      dispatchForSocket((playerId) => ({ type: 'PLAY_AGAIN', playerId }));
    }
  });

  socket.on('game:buzz', (raw) => {
    if (parseOrError(socket, emptyPayloadSchema, raw)) {
      dispatchForSocket((playerId) => ({ type: 'BUZZ', playerId }));
    }
  });

  socket.on('game:guess', (raw) => {
    const data = parseOrError(socket, gameGuessSchema, raw);
    if (data) dispatchForSocket((playerId) => ({ type: 'GUESS', playerId, targetPlayerId: data.targetPlayerId }));
  });

  socket.on('game:emote', (raw) => {
    const data = parseOrError(socket, gameEmoteSchema, raw);
    if (data) dispatchForSocket((playerId) => ({ type: 'EMOTE', playerId, emote: data.emote }));
  });

  socket.on('disconnect', () => {
    const lookup = store.unbindSocket(socket.id);
    if (!lookup) return;
    const rec = store.rooms.get(lookup.roomCode);
    if (!rec) return;
    dispatch(lookup.roomCode, { type: 'SET_CONNECTED', playerId: lookup.playerId, connected: false });
    scheduleGraceTimer(rec, lookup.playerId, (expiredId) => {
      ctx.onCleanupPlayer(lookup.roomCode, expiredId);
    });
  });
}
