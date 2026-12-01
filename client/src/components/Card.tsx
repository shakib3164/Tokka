import type { HTMLAttributes } from 'react';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  tone?: 'cream' | 'parchment';
}

export function Card({ tone = 'cream', className = '', ...rest }: CardProps) {
  const bg = tone === 'parchment' ? 'bg-parchment' : 'bg-sand-cream';
  return (
    <div
      className={`${bg} border-[3px] border-ink rounded-2xl shadow-cartoon p-4 ${className}`}
      {...rest}
    />
  );
}
