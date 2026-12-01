import { describe, expect, it } from 'vitest';
import {
  emptyPayloadSchema,
  gameEmoteSchema,
  gameGuessSchema,
  roomCreateSchema,
  roomJoinSchema,
  roomToggleReadySchema,
  roomUpdateProfileSchema,
  roomUpdateSettingsSchema,
} from '../src/schemas.js';

describe('Tokka Zod payload schemas', () => {
  it('validates and trims room:create payloads', () => {
    const parsed = roomCreateSchema.parse({ name: '  Anik  ', avatarId: 'chintu' });
    expect(parsed.name).toBe('Anik');
    expect(parsed.avatarId).toBe('chintu');

    expect(roomCreateSchema.safeParse({ name: 'A', avatarId: 'chintu' }).success).toBe(false);
    expect(roomCreateSchema.safeParse({ name: 'A'.repeat(17), avatarId: 'chintu' }).success).toBe(false);
    expect(roomCreateSchema.safeParse({ name: 'Anik', avatarId: 'unknown' }).success).toBe(false);
  });

  it('normalizes room codes and rejects ambiguous characters (0/O/1/I)', () => {
    const ok = roomJoinSchema.parse({ roomCode: ' k7m4p ', name: 'Sara', avatarId: 'meera' });
    expect(ok.roomCode).toBe('K7M4P');

    expect(roomJoinSchema.safeParse({ roomCode: 'K7M4O', name: 'Sara', avatarId: 'meera' }).success).toBe(false);
    expect(roomJoinSchema.safeParse({ roomCode: 'K7M41', name: 'Sara', avatarId: 'meera' }).success).toBe(false);
    expect(roomJoinSchema.safeParse({ roomCode: 'K7M4', name: 'Sara', avatarId: 'meera' }).success).toBe(false);
  });

  it('validates room profile, ready, and settings updates', () => {
    expect(roomUpdateProfileSchema.safeParse({}).success).toBe(false);
    expect(roomUpdateProfileSchema.safeParse({ name: 'Kabir' }).success).toBe(true);
    expect(roomToggleReadySchema.safeParse({ ready: true }).success).toBe(true);

    expect(
      roomUpdateSettingsSchema.safeParse({ roundLimit: null, guessDurationSec: 20, botsEnabled: true, botCount: 3 })
        .success,
    ).toBe(true);
    expect(roomUpdateSettingsSchema.safeParse({ roundLimit: 7 }).success).toBe(false);
    expect(roomUpdateSettingsSchema.safeParse({ guessDurationSec: 30 }).success).toBe(false);
    expect(roomUpdateSettingsSchema.safeParse({ botCount: 8 }).success).toBe(false);
  });

  it('validates game guess, bluff emote, and strict empty payloads', () => {
    expect(gameGuessSchema.safeParse({ targetPlayerId: 'p-2' }).success).toBe(true);
    expect(gameGuessSchema.safeParse({ targetPlayerId: '' }).success).toBe(false);

    expect(gameEmoteSchema.safeParse({ emote: 'whistle' }).success).toBe(true);
    expect(gameEmoteSchema.safeParse({ emote: 'dance' }).success).toBe(false);

    expect(emptyPayloadSchema.safeParse({}).success).toBe(true);
    expect(emptyPayloadSchema.safeParse({ extra: 1 }).success).toBe(false);
  });
});
