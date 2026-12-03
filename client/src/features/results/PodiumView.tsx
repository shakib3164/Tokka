import type { RankedPlayer } from '@tokka/shared';
import { Trophy } from 'lucide-react';
import { AvatarPreview } from '../../components/AvatarPreview';
import { Badge } from '../../components/Badge';
import { useT } from '../../i18n/translations';

const HEIGHTS: Record<number, string> = {
  1: 'h-28 bg-sun-gold',
  2: 'h-20 bg-parchment',
  3: 'h-16 bg-soil-warm/70',
};

export function PodiumView({ ranked }: { ranked: RankedPlayer[] }) {
  const t = useT();
  const top3 = ranked.slice(0, 3);
  const displayOrder = [top3[1], top3[0], top3[2]].filter((p): p is RankedPlayer => Boolean(p));

  return (
    <div className="flex items-end justify-center gap-2 sm:gap-3 pt-4 w-full">
      {displayOrder.map((p) => {
        const barCls = HEIGHTS[p.rank] ?? 'h-14 bg-parchment';
        return (
          <div key={p.playerId} className="flex flex-col items-center gap-1.5 flex-1 max-w-[128px] min-w-0">
            <AvatarPreview avatarId={p.avatarId} size={p.rank === 1 ? 62 : 50} />
            <span className="font-display font-bold text-sm truncate max-w-full">{p.name}</span>
            <Badge tone={p.rank === 1 ? 'gold' : 'neutral'}>{p.score} {t.pts}</Badge>
            <div className={`w-full ${barCls} rounded-t-xl border-[3px] border-ink shadow-cartoon flex items-center justify-center font-display font-bold text-xl`}>
              {p.rank === 1 ? <Trophy className="w-6 h-6" /> : `#${p.rank}`}
            </div>
          </div>
        );
      })}
    </div>
  );
}
