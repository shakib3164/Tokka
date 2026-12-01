import { create } from 'zustand';
import type { BluffEmoteId, ErrorCode, ProjectedRoomState, ToastLevel } from '@tokka/shared';

export type ConnectionStatus = 'disconnected' | 'connecting' | 'connected';

export interface ToastItem {
  id: string;
  level: ToastLevel;
  message: string;
}

export interface EmoteEvent {
  roundNumber: number;
  playerId: string;
  emote: BluffEmoteId;
  sentAtMs: number;
}

export interface SlapImpactEvent {
  roundNumber: number;
  slapperId: string | null;
  impactAtMs: number;
}

export interface FalseStartEvent {
  roundNumber: number;
  playerId: string;
}

export interface BuzzerGoEvent {
  roundNumber: number;
  serverTimestampMs: number;
}

interface GameStoreState {
  roomState: ProjectedRoomState | null;
  localPlayerId: string | null;
  connectionStatus: ConnectionStatus;
  lastEmote: EmoteEvent | null;
  lastSlapImpact: SlapImpactEvent | null;
  lastFalseStart: FalseStartEvent | null;
  lastBuzzerGo: BuzzerGoEvent | null;
  toasts: ToastItem[];
  lastError: { code: ErrorCode; message: string } | null;
  setConnectionStatus: (status: ConnectionStatus) => void;
  setSession: (localPlayerId: string | null, roomState: ProjectedRoomState | null) => void;
  setRoomState: (roomState: ProjectedRoomState | null) => void;
  setLastEmote: (event: EmoteEvent | null) => void;
  setLastSlapImpact: (event: SlapImpactEvent | null) => void;
  setLastFalseStart: (event: FalseStartEvent | null) => void;
  setLastBuzzerGo: (event: BuzzerGoEvent | null) => void;
  pushToast: (toast: ToastItem) => void;
  dismissToast: (id: string) => void;
  setError: (err: { code: ErrorCode; message: string } | null) => void;
  resetRoom: () => void;
}

export const useGameStore = create<GameStoreState>((set) => ({
  roomState: null,
  localPlayerId: null,
  connectionStatus: 'disconnected',
  lastEmote: null,
  lastSlapImpact: null,
  lastFalseStart: null,
  lastBuzzerGo: null,
  toasts: [],
  lastError: null,

  setConnectionStatus: (connectionStatus) => set({ connectionStatus }),
  setSession: (localPlayerId, roomState) => set({ localPlayerId, roomState }),
  setRoomState: (roomState) => set({ roomState }),
  setLastEmote: (lastEmote) => set({ lastEmote }),
  setLastSlapImpact: (lastSlapImpact) => set({ lastSlapImpact }),
  setLastFalseStart: (lastFalseStart) => set({ lastFalseStart }),
  setLastBuzzerGo: (lastBuzzerGo) => set({ lastBuzzerGo }),
  pushToast: (toast) => set((s) => ({ toasts: [...s.toasts.slice(-3), toast] })),
  dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
  setError: (lastError) => set({ lastError }),
  resetRoom: () =>
    set({
      roomState: null,
      localPlayerId: null,
      lastEmote: null,
      lastSlapImpact: null,
      lastFalseStart: null,
      lastBuzzerGo: null,
      lastError: null,
    }),
}));
