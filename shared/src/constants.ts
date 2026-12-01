export const TOKKA_VERSION = '0.1.0';

export const MIN_PLAYERS = 3;
export const MAX_PLAYERS = 8;
export const ROOM_CODE_LENGTH = 5;
export const ROOM_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const PLAYER_NAME_MIN = 2;
export const PLAYER_NAME_MAX = 16;

export const ROLE_ASSIGN_MS = 1500;
export const COUNTDOWN_MS = 3000;
export const JITTER_MIN_MS = 400;
export const JITTER_MAX_MS = 1400;
export const BUZZER_TIMEOUT_MS = 5000;
export const ALL_FALSE_START_BEAT_MS = 400;
export const SLAP_ANIMATION_MS = 1800;
export const SLAP_IMPACT_OFFSET_MS = 680;
export const REVEAL_MS = 4000;
export const RECONNECT_GRACE_MS = 10000;
export const EMOTE_COOLDOWN_MS = 1500;
export const IDLE_ROOM_TTL_MS = 1800000;

export const ROUND_LIMIT_OPTIONS = [5, 10, 15, null] as const;
export const GUESS_DURATION_OPTIONS = [10, 15, 20] as const;

export const AVATAR_IDS = [
  'chintu',
  'meera',
  'raju',
  'tara',
  'kabir',
  'nina',
  'golu',
  'zoya',
] as const;

export type AvatarId = (typeof AVATAR_IDS)[number];

export interface AvatarDefinition {
  id: AvatarId;
  label: string;
  primaryColor: string;
  secondaryColor: string;
  accessory: string;
}

export const AVATARS: readonly AvatarDefinition[] = [
  { id: 'chintu', label: 'Chintu', primaryColor: '#F4A226', secondaryColor: '#E63946', accessory: 'cap' },
  { id: 'meera', label: 'Meera', primaryColor: '#2A9D8F', secondaryColor: '#FBE6C2', accessory: 'pigtails' },
  { id: 'raju', label: 'Raju', primaryColor: '#E9C46A', secondaryColor: '#5C3A21', accessory: 'spikes' },
  { id: 'tara', label: 'Tara', primaryColor: '#B5446E', secondaryColor: '#FFE8B6', accessory: 'glasses' },
  { id: 'kabir', label: 'Kabir', primaryColor: '#4F9D4A', secondaryColor: '#2A1B14', accessory: 'backcap' },
  { id: 'nina', label: 'Nina', primaryColor: '#F26A4B', secondaryColor: '#FFF6E6', accessory: 'ribbon' },
  { id: 'golu', label: 'Golu', primaryColor: '#457B9D', secondaryColor: '#F4A226', accessory: 'headband' },
  { id: 'zoya', label: 'Zoya', primaryColor: '#7B4B94', secondaryColor: '#FFD166', accessory: 'starclip' },
];

export const BLUFF_EMOTES = ['whistle', 'sweat', 'point', 'smirk'] as const;

export const DEFAULT_ROOM_SETTINGS = {
  roundLimit: 10 as 5 | 10 | 15 | null,
  guessDurationSec: 15 as 10 | 15 | 20,
  botsEnabled: false,
  botCount: 0,
};
