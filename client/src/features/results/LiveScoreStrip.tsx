import type { Player } from '@tokka/shared';
import { AvatarPreview } from '../../components/AvatarPreview';
import { Badge } from '../../components/Badge';

export function LiveScoreStrip({ players, winnerId }: { players: Player[]; winnerId: string | null }) {
  const sorted = [...players].sort((a, b) => b.score - a.score);

  return (
    <div className="flex flex-wrap justify-center gap-2">
      {sorted.map((p) => {
        const won = p.id === winnerId;
        return (
          <div
            key={p.id}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl border-2 border-ink text-xs font-bold ${
              won ? 'bg-sun-gold shadow-cartoon' : 'bg-parchment'
            }`}
          >
            <AvatarPreview avatarId={p.avatarId} size={22} />
            <span>{p.name}:</span>
            <span className="font-mono">{p.score}</span>
            {won && <Badge tone="green">+1</Badge>}
          </div>
        );
      })}
    </div>
  );
}
