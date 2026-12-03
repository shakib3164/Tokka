import { AVATAR_IDS, type AvatarId } from '@tokka/shared';

const BOT_NAMES = [
  'Bot Rohan',
  'Bot Shafayat',
  'Bot Zayed',
  'Bot Ayon',
  'Bot Priom',
  'Bot Jawad',
  'Bot Sakib',
  'Bot Aunty',
] as const;

export interface BotConfig {
  id: string;
  name: string;
  avatarId: AvatarId;
}

export function buildBotConfigs(count: number, usedAvatars: readonly AvatarId[]): BotConfig[] {
  const taken = new Set<AvatarId>(usedAvatars);
  const available = AVATAR_IDS.filter((id) => !taken.has(id));
  const out: BotConfig[] = [];

  for (let i = 0; i < count; i++) {
    const avatarId = available[i] ?? AVATAR_IDS[i % AVATAR_IDS.length]!;
    out.push({
      id: `bot-${i + 1}`,
      name: BOT_NAMES[i % BOT_NAMES.length]!,
      avatarId,
    });
  }
  return out;
}
