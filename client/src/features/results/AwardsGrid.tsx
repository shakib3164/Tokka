import type { MatchAwards } from '@tokka/shared';
import { Eye, ShieldAlert, Zap } from 'lucide-react';
import { Card } from '../../components/Card';

export function AwardsGrid({ awards }: { awards: MatchAwards }) {
  const cards = [
    { title: 'Fastest Hand', icon: <Zap className="w-4 h-4 text-sun-gold-dark" />, entry: awards.fastestHand },
    { title: 'Iron Detective', icon: <Eye className="w-4 h-4 text-leaf-green" />, entry: awards.ironDetective },
    { title: 'Stool Veteran', icon: <ShieldAlert className="w-4 h-4 text-slap-red" />, entry: awards.stoolVeteran },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
      {cards.map((c) => (
        <Card key={c.title} tone="parchment" className="p-3 text-center space-y-1">
          <div className="inline-flex items-center gap-1 text-xs font-display font-bold uppercase text-soil-dark">
            {c.icon} {c.title}
          </div>
          <p className="font-display font-bold text-base truncate">{c.entry?.playerName ?? '—'}</p>
          <p className="font-mono text-xs font-bold text-ink/75">{c.entry?.valueLabel ?? 'No data'}</p>
        </Card>
      ))}
    </div>
  );
}
