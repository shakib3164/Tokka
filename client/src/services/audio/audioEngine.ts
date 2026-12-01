import { Howl, Howler } from 'howler';
import type { AudioCue, AudioService, AudioState } from './audioTypes';

const MUTED_KEY = 'tokka_muted';
const VOLUME_KEY = 'tokka_volume';

const CUE_FILES: Record<AudioCue, string> = {
  countdown_tick: '/sfx/countdown-tick.wav',
  buzzer_go: '/sfx/buzzer-go.wav',
  false_start: '/sfx/false-start.wav',
  footsteps: '/sfx/footsteps.wav',
  slap_smack: '/sfx/slap-smack.wav',
  emote_pop: '/sfx/emote-pop.wav',
  guess_correct: '/sfx/guess-correct.wav',
  guess_wrong: '/sfx/guess-wrong.wav',
};

function safeGet(key: string): string | null {
  try {
    return typeof localStorage !== 'undefined' ? localStorage.getItem(key) : null;
  } catch {
    return null;
  }
}

function safeSet(key: string, value: string): void {
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem(key, value);
  } catch {
    // Ignore storage quota/security errors
  }
}

export function createAudioEngine(): AudioService {
  const savedVol = Number(safeGet(VOLUME_KEY));
  let state: AudioState = {
    muted: safeGet(MUTED_KEY) === 'true',
    volume: Number.isFinite(savedVol) && safeGet(VOLUME_KEY) !== null ? Math.max(0, Math.min(1, savedVol)) : 0.8,
    unlocked: false,
  };

  const listeners = new Set<(next: AudioState) => void>();
  let howls: Partial<Record<AudioCue, Howl>> | null = null;

  const syncHowler = () => {
    Howler.mute(state.muted);
    Howler.volume(state.volume);
  };

  const ensureLoaded = () => {
    if (howls) return howls;
    howls = {};
    for (const [cue, src] of Object.entries(CUE_FILES) as Array<[AudioCue, string]>) {
      howls[cue] = new Howl({ src: [src], preload: true, volume: 1 });
    }
    syncHowler();
    return howls;
  };

  const notify = () => {
    for (const fn of listeners) fn(state);
  };

  return {
    play(cue: AudioCue) {
      if (state.muted) return;
      const bank = ensureLoaded();
      bank[cue]?.play();
    },
    setMuted(muted: boolean) {
      state = { ...state, muted };
      safeSet(MUTED_KEY, String(muted));
      syncHowler();
      notify();
    },
    setVolume(volume: number) {
      const clamped = Math.max(0, Math.min(1, volume));
      state = { ...state, volume: clamped };
      safeSet(VOLUME_KEY, String(clamped));
      syncHowler();
      notify();
    },
    unlock() {
      ensureLoaded();
      if (Howler.ctx && Howler.ctx.state === 'suspended') {
        void Howler.ctx.resume();
      }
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
}

export const audioEngine = createAudioEngine();
