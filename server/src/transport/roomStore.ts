import { IDLE_ROOM_TTL_MS } from '@tokka/shared';
import type { RoomState } from '../engine/index.js';

export interface ServerRoomRecord {
  state: RoomState;
  socketsByPlayerId: Map<string, string>;
  phaseTimer: ReturnType<typeof setTimeout> | null;
  graceTimers: Map<string, ReturnType<typeof setTimeout>>;
}

export interface SocketLookup {
  roomCode: string;
  playerId: string;
}

export class RoomStore {
  readonly rooms = new Map<string, ServerRoomRecord>();
  readonly socketIndex = new Map<string, SocketLookup>();
  private cleanupTimer: ReturnType<typeof setInterval> | null = null;

  startCleanup(onEvict?: (roomCode: string) => void): void {
    if (this.cleanupTimer) return;
    this.cleanupTimer = setInterval(() => {
      const now = Date.now();
      for (const [code, rec] of this.rooms.entries()) {
        if (now - rec.state.lastActiveAtMs > IDLE_ROOM_TTL_MS) {
          this.deleteRoom(code);
          onEvict?.(code);
        }
      }
    }, 60_000);
    this.cleanupTimer.unref();
  }

  stopCleanup(): void {
    if (this.cleanupTimer) {
      clearInterval(this.cleanupTimer);
      this.cleanupTimer = null;
    }
  }

  createRoom(state: RoomState, hostId: string, hostSocketId: string): ServerRoomRecord {
    const rec: ServerRoomRecord = {
      state,
      socketsByPlayerId: new Map([[hostId, hostSocketId]]),
      phaseTimer: null,
      graceTimers: new Map(),
    };
    this.rooms.set(state.roomCode, rec);
    this.socketIndex.set(hostSocketId, { roomCode: state.roomCode, playerId: hostId });
    return rec;
  }

  bindSocket(roomCode: string, playerId: string, socketId: string): void {
    const rec = this.rooms.get(roomCode);
    if (!rec) return;
    const prevSocketId = rec.socketsByPlayerId.get(playerId);
    if (prevSocketId && prevSocketId !== socketId) {
      this.socketIndex.delete(prevSocketId);
    }
    rec.socketsByPlayerId.set(playerId, socketId);
    this.socketIndex.set(socketId, { roomCode, playerId });
  }

  unbindSocket(socketId: string): SocketLookup | null {
    const lookup = this.socketIndex.get(socketId) ?? null;
    if (!lookup) return null;
    this.socketIndex.delete(socketId);
    const rec = this.rooms.get(lookup.roomCode);
    if (rec && rec.socketsByPlayerId.get(lookup.playerId) === socketId) {
      rec.socketsByPlayerId.delete(lookup.playerId);
    }
    return lookup;
  }

  deleteRoom(roomCode: string): void {
    const rec = this.rooms.get(roomCode);
    if (!rec) return;
    if (rec.phaseTimer) clearTimeout(rec.phaseTimer);
    for (const timer of rec.graceTimers.values()) clearTimeout(timer);
    for (const sockId of rec.socketsByPlayerId.values()) this.socketIndex.delete(sockId);
    this.rooms.delete(roomCode);
  }
}
