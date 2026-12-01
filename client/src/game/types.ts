import type { AvatarId } from '@tokka/shared';

export interface Point {
  x: number;
  y: number;
}

export type CharacterPose = 'idle' | 'ready' | 'locked' | 'blindfolded' | 'flinch' | 'sprint';

export interface CharacterRenderParams {
  x: number;
  y: number;
  scale?: number;
  avatarId: AvatarId;
  name: string;
  pose: CharacterPose;
  timeSec: number;
  highlighted?: boolean;
  isSelf?: boolean;
}

export interface StageHitbox {
  playerId: string;
  x: number;
  y: number;
  radius: number;
}
