import { create } from 'zustand';

const STORAGE_KEY = 'tokka_tutorial_done';

function readDone(): boolean {
  try {
    return typeof window !== 'undefined' && window.localStorage.getItem(STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function writeDone(done: boolean): void {
  try {
    if (typeof window === 'undefined') return;
    if (done) {
      window.localStorage.setItem(STORAGE_KEY, '1');
    } else {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // Ignore storage quota or private-browsing errors
  }
}

export type TutorialStepId =
  | 'attacker_role'
  | 'attacker_countdown'
  | 'attacker_slap'
  | 'attacker_locked'
  | 'attacker_slap_anim'
  | 'attacker_emote'
  | 'victim_role'
  | 'victim_wait'
  | 'victim_guess'
  | 'round_reveal';

interface TutorialStoreState {
  completed: boolean;
  seenSteps: Partial<Record<TutorialStepId, boolean>>;
  markStepSeen: (stepId: TutorialStepId) => void;
  skipTutorial: () => void;
  completeTutorial: () => void;
  resetTutorial: () => void;
}

export const useTutorialStore = create<TutorialStoreState>((set) => ({
  completed: readDone(),
  seenSteps: {},
  markStepSeen: (stepId) =>
    set((s) => (s.seenSteps[stepId] ? s : { seenSteps: { ...s.seenSteps, [stepId]: true } })),
  skipTutorial: () => {
    writeDone(true);
    set({ completed: true });
  },
  completeTutorial: () => {
    writeDone(true);
    set({ completed: true });
  },
  resetTutorial: () => {
    writeDone(false);
    set({ completed: false, seenSteps: {} });
  },
}));
