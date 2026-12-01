import { z } from 'zod';
import {
  AVATAR_IDS,
  BLUFF_EMOTES,
  MAX_PLAYERS,
  PLAYER_NAME_MAX,
  PLAYER_NAME_MIN,
  ROOM_CODE_ALPHABET,
  ROOM_CODE_LENGTH,
} from './constants.js';

const roomCodeRegex = new RegExp(`^[${ROOM_CODE_ALPHABET}]{${ROOM_CODE_LENGTH}}$`);

export const avatarIdSchema = z.enum(AVATAR_IDS);
export const bluffEmoteSchema = z.enum(BLUFF_EMOTES);

export const playerNameSchema = z
  .string()
  .trim()
  .min(PLAYER_NAME_MIN)
  .max(PLAYER_NAME_MAX);

export const roomCodeSchema = z
  .string()
  .trim()
  .transform((val) => val.toUpperCase())
  .pipe(z.string().regex(roomCodeRegex));

export const sessionTokenSchema = z.string().min(8).max(128);
export const emptyPayloadSchema = z.object({}).strict();

export const roomCreateSchema = z.object({
  name: playerNameSchema,
  avatarId: avatarIdSchema,
  sessionToken: sessionTokenSchema.optional(),
});

export const roomJoinSchema = z.object({
  roomCode: roomCodeSchema,
  name: playerNameSchema,
  avatarId: avatarIdSchema,
  sessionToken: sessionTokenSchema.optional(),
});

export const roomUpdateProfileSchema = z
  .object({
    name: playerNameSchema.optional(),
    avatarId: avatarIdSchema.optional(),
  })
  .refine((val) => val.name !== undefined || val.avatarId !== undefined, {
    message: 'At least one profile field is required',
  });

export const roomToggleReadySchema = z.object({
  ready: z.boolean(),
});

export const roomUpdateSettingsSchema = z.object({
  roundLimit: z.union([z.literal(5), z.literal(10), z.literal(15), z.null()]).optional(),
  guessDurationSec: z.union([z.literal(10), z.literal(15), z.literal(20)]).optional(),
  botsEnabled: z.boolean().optional(),
  botCount: z.number().int().min(0).max(MAX_PLAYERS - 1).optional(),
});

export const gameGuessSchema = z.object({
  targetPlayerId: z.string().min(1).max(64),
});

export const gameEmoteSchema = z.object({
  emote: bluffEmoteSchema,
});

export type RoomCreatePayload = z.infer<typeof roomCreateSchema>;
export type RoomJoinPayload = z.infer<typeof roomJoinSchema>;
export type RoomUpdateProfilePayload = z.infer<typeof roomUpdateProfileSchema>;
export type RoomToggleReadyPayload = z.infer<typeof roomToggleReadySchema>;
export type RoomUpdateSettingsPayload = z.infer<typeof roomUpdateSettingsSchema>;
export type GameGuessPayload = z.infer<typeof gameGuessSchema>;
export type GameEmotePayload = z.infer<typeof gameEmoteSchema>;
export type EmptyPayload = z.infer<typeof emptyPayloadSchema>;
