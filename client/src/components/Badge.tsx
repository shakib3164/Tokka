import type { ReactNode } from 'react';

type BadgeTone = 'gold' | 'red' | 'green' | 'teal' | 'plum' | 'neutral';

const TONE_CLS: Record<BadgeTone, string> = {
  gold: 'bg-sun-gold text-ink',
  red: 'bg-slap-red text-white',
  green: 'bg-leaf-green text-white',
  teal: 'bg-sky-teal text-white',
  plum: 'bg-plum-accent text-white',
  neutral: 'bg-parchment text-ink',
};

export function Badge({ tone = 'neutral', children, className = '' }: { tone?: BadgeTone; children: ReactNode; className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 text-xs font-display font-bold uppercase tracking-wide border-2 border-ink rounded-full ${TONE_CLS[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
