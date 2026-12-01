import type { Server as HttpServer } from 'node:http';
import type { ClientToServerEvents, GamePhase, ServerToClientEvents } from '@tokka/shared';
import { Server } from 'socket.io';
import { reduceRoom, type EngineAction } from '../engine/index.js';
import { applyEngineEffects } from './broadcaster.js';
import { RoomStore, type ServerRoomRecord } from './roomStore.js';
import { registerSocketHandlers } from './socketHandlers.js';
import { clearGraceTimer, clearPhaseTimer } from './timerManager.js';

export interface SocketServerHandle {
  io: Server<ClientToServerEvents, ServerToClientEvents>;
  store: RoomStore;
  dispatch: (roomCode: string, action: EngineAction) => void;
  close: () => Promise<void>;
}

export function attachSocketServer(
  httpServer: HttpServer,
  options?: { corsOrigin?: string | string[]; onRoomUpdated?: (rec: ServerRoomRecord) => void },
): SocketServerHandle {
  const io = new Server<ClientToServerEvents, ServerToClientEvents>(httpServer, {
    cors: { origin: options?.corsOrigin ?? '*' },
  });
  const store = new RoomStore();
  store.startCleanup();

  const onPhaseAdvance = (roomCode: string) => (expectedPhase: GamePhase, roundNumber: number) => {
    dispatch(roomCode, { type: 'TIMER_PHASE_ADVANCE', expectedPhase, roundNumber });
  };

  const dispatch = (roomCode: string, action: EngineAction): void => {
    const rec = store.rooms.get(roomCode);
    if (!rec) return;
    const prevPhase = rec.state.phase;
    const result = reduceRoom(rec.state, action, Date.now());
    rec.state = result.state;
    if (result.state.phase !== prevPhase && (result.state.phase === 'LOBBY' || result.state.phase === 'MATCH_END')) {
      clearPhaseTimer(rec);
    }
    applyEngineEffects(io, rec, result.effects, onPhaseAdvance(roomCode));
    options?.onRoomUpdated?.(rec);
  };

  const onCleanupPlayer = (roomCode: string, playerId: string): void => {
    const rec = store.rooms.get(roomCode);
    if (!rec) return;
    clearGraceTimer(rec, playerId);
    dispatch(roomCode, { type: 'REMOVE_PLAYER', playerId });
    const updated = store.rooms.get(roomCode);
    if (updated && updated.state.players.every((p) => p.isBot)) {
      store.deleteRoom(roomCode);
    }
  };

  io.on('connection', (socket) => {
    registerSocketHandlers(socket, { store, dispatch, onCleanupPlayer });
  });

  return {
    io,
    store,
    dispatch,
    async close() {
      store.stopCleanup();
      for (const code of [...store.rooms.keys()]) {
        store.deleteRoom(code);
      }
      await new Promise<void>((resolve) => {
        io.close(() => resolve());
      });
    },
  };
}
