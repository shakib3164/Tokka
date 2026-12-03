import type {
  AvatarId,
  BluffEmoteId,
  ClientToServerEvents,
  RoomAckResponse,
  RoomSettings,
  ServerToClientEvents,
} from '@tokka/shared';
import { io, type Socket } from 'socket.io-client';
import { useGameStore } from '../../stores/gameStore';
import { audioEngine } from '../audio';
import { clearStoredSession, loadStoredSession, saveStoredSession } from './sessionStorage';

type TokkaClientSocket = Socket<ServerToClientEvents, ClientToServerEvents>;

function resolveServerUrl(): string {
  const envUrl = import.meta.env.VITE_SERVER_URL as string | undefined;
  if (envUrl) return envUrl;
  if (import.meta.env.DEV) return 'http://localhost:3001';
  return window.location.origin;
}

class SocketService {
  private socket: TokkaClientSocket | null = null;
  private visibilityHandler: (() => void) | null = null;

  connect(): void {
    if (this.socket) return;
    const store = useGameStore.getState();
    store.setConnectionStatus('connecting');

    const socket: TokkaClientSocket = io(resolveServerUrl(), { autoConnect: true });
    this.socket = socket;

    if (typeof document !== 'undefined' && !this.visibilityHandler) {
      this.visibilityHandler = () => {
        if (document.visibilityState === 'visible' && this.socket?.disconnected) {
          this.socket.connect();
        }
      };
      document.addEventListener('visibilitychange', this.visibilityHandler);
    }

    socket.on('connect', () => {
      useGameStore.getState().setConnectionStatus('connected');
      const saved = loadStoredSession();
      if (saved) {
        socket.emit(
          'room:join',
          { roomCode: saved.roomCode, name: saved.name, avatarId: saved.avatarId, sessionToken: saved.sessionToken },
          (res) => {
            if (res.ok) {
              useGameStore.getState().setSession(res.playerId, useGameStore.getState().roomState);
            } else {
              clearStoredSession();
              useGameStore.getState().resetRoom();
            }
          },
        );
      }
    });

    socket.on('disconnect', () => useGameStore.getState().setConnectionStatus('disconnected'));
    socket.on('room:state', (state) => {
      const s = useGameStore.getState();
      const saved = loadStoredSession();
      if (!s.localPlayerId && saved) s.setSession(saved.playerId, state);
      else s.setRoomState(state);
    });
    socket.on('room:toast', (toast) => useGameStore.getState().pushToast(toast));
    socket.on('room:error', (err) => {
      useGameStore.getState().setError(err);
      useGameStore.getState().pushToast({ id: String(Date.now()), level: 'warning', message: err.message });
    });
    socket.on('game:buzzer_go', (p) => useGameStore.getState().setLastBuzzerGo(p));
    socket.on('game:false_start', (p) => useGameStore.getState().setLastFalseStart(p));
    socket.on('game:slap_impact', (p) => useGameStore.getState().setLastSlapImpact(p));
    socket.on('game:emote_broadcast', (p) => useGameStore.getState().setLastEmote(p));
  }

  disconnect(): void {
    if (typeof document !== 'undefined' && this.visibilityHandler) {
      document.removeEventListener('visibilitychange', this.visibilityHandler);
      this.visibilityHandler = null;
    }
    this.socket?.disconnect();
    this.socket = null;
  }

  createRoom(name: string, avatarId: AvatarId): Promise<RoomAckResponse> {
    audioEngine.unlock();
    this.connect();
    return new Promise((resolve) => {
      this.socket?.emit('room:create', { name, avatarId }, (res) => {
        if (res.ok) {
          saveStoredSession({ roomCode: res.roomCode, playerId: res.playerId, sessionToken: res.sessionToken, name, avatarId });
          useGameStore.getState().setSession(res.playerId, useGameStore.getState().roomState);
          useGameStore.getState().setError(null);
        }
        resolve(res);
      });
    });
  }

  joinRoom(roomCode: string, name: string, avatarId: AvatarId): Promise<RoomAckResponse> {
    audioEngine.unlock();
    this.connect();
    const saved = loadStoredSession();
    const sessionToken = saved?.roomCode === roomCode.toUpperCase() ? saved.sessionToken : undefined;
    return new Promise((resolve) => {
      this.socket?.emit('room:join', { roomCode, name, avatarId, sessionToken }, (res) => {
        if (res.ok) {
          saveStoredSession({ roomCode: res.roomCode, playerId: res.playerId, sessionToken: res.sessionToken, name, avatarId });
          useGameStore.getState().setSession(res.playerId, useGameStore.getState().roomState);
          useGameStore.getState().setError(null);
        }
        resolve(res);
      });
    });
  }

  leaveRoom(): void {
    clearStoredSession();
    this.socket?.emit('room:leave', {});
    useGameStore.getState().resetRoom();
  }

  updateProfile(payload: { name?: string; avatarId?: AvatarId }): void {
    audioEngine.unlock();
    this.socket?.emit('room:update_profile', payload);
  }

  toggleReady(ready: boolean): void {
    audioEngine.unlock();
    this.socket?.emit('room:toggle_ready', { ready });
  }

  updateSettings(settings: Partial<RoomSettings>): void {
    this.socket?.emit('room:update_settings', settings);
  }

  startMatch(): void {
    audioEngine.unlock();
    this.socket?.emit('room:start_match', {});
  }

  endMatch(): void {
    this.socket?.emit('room:end_match', {});
  }

  playAgain(): void {
    audioEngine.unlock();
    this.socket?.emit('room:play_again', {});
  }

  buzz(): void {
    audioEngine.unlock();
    this.socket?.emit('game:buzz', {});
  }

  guess(targetPlayerId: string): void {
    audioEngine.unlock();
    this.socket?.emit('game:guess', { targetPlayerId });
  }

  sendEmote(emote: BluffEmoteId): void {
    audioEngine.unlock();
    this.socket?.emit('game:emote', { emote });
  }
}

export const socketService = new SocketService();
