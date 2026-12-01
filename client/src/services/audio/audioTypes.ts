export type AudioCue =
  | 'countdown_tick'
  | 'buzzer_go'
  | 'false_start'
  | 'footsteps'
  | 'slap_smack'
  | 'emote_pop'
  | 'guess_correct'
  | 'guess_wrong';

export interface AudioState {
  muted: boolean;
  volume: number;
  unlocked: boolean;
}

export interface AudioService {
  play: (cue: AudioCue) => void;
  setMuted: (muted: boolean) => void;
  setVolume: (volume: number) => void;
  unlock: () => void;
  getState: () => AudioState;
  subscribe: (listener: (state: AudioState) => void) => () => void;
}
