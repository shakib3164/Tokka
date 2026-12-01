import type { AudioService, AudioState } from './audioTypes';

let state: AudioState = { muted: false, volume: 0.8, unlocked: false };
const listeners = new Set<(next: AudioState) => void>();

function notify() {
  for (const fn of listeners) fn(state);
}

export const audioStub: AudioService = {
  play() {},
  setMuted(muted: boolean) {
    state = { ...state, muted };
    notify();
  },
  setVolume(volume: number) {
    state = { ...state, volume: Math.max(0, Math.min(1, volume)) };
    notify();
  },
  unlock() {
    if (!state.unlocked) {
      state = { ...state, unlocked: true };
      notify();
    }
  },
  getState: () => state,
  subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
};
