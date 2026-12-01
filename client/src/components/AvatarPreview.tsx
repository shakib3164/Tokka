import { AVATARS, type AvatarId } from '@tokka/shared';

export function AvatarPreview({ avatarId, size = 44 }: { avatarId: AvatarId; size?: number }) {
  const def = AVATARS.find((a) => a.id === avatarId) ?? AVATARS[0]!;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      aria-label={def.label}
      className="shrink-0 rounded-full border-[3px] border-ink bg-sand-cream"
    >
      <circle cx="24" cy="39" r="14" fill={def.primaryColor} stroke="#2A1B14" strokeWidth="3" />
      <circle cx="24" cy="21" r="11" fill="#F4C794" stroke="#2A1B14" strokeWidth="3" />
      <path d="M13 18 Q24 6 35 18 Z" fill={def.secondaryColor} stroke="#2A1B14" strokeWidth="2.5" />
      <circle cx="20" cy="21" r="2" fill="#2A1B14" />
      <circle cx="28" cy="21" r="2" fill="#2A1B14" />
      <path d="M20 26 Q24 29 28 26" fill="none" stroke="#2A1B14" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}
