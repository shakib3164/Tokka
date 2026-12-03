import { useEffect, useState } from 'react';
import { Flag } from 'lucide-react';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { LanguageToggle } from '../../components/LanguageToggle';
import { VolumeControl } from '../../components/VolumeControl';
import { useT } from '../../i18n/translations';
import { audioEngine } from '../../services/audio';
import { socketService } from '../../services/socket';
import { useGameStore } from '../../stores/gameStore';

export function GameHeaderHud() {
  const room = useGameStore((s) => s.roomState);
  const localPlayerId = useGameStore((s) => s.localPlayerId);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const t = useT();

  const endsAt = room?.round?.phaseEndsAtMs ?? null;
  useEffect(() => {
    if (!endsAt) return;
    setNowMs(Date.now());
    const id = setInterval(() => setNowMs(Date.now()), 200);
    return () => clearInterval(id);
  }, [endsAt]);

  if (!room || !room.round) return null;

  const isVictim = room.round.victimId === localPlayerId;
  const me = room.players.find((p) => p.id === localPlayerId);
  const secLeft = endsAt ? Math.max(0, Math.ceil((endsAt - nowMs) / 1000)) : null;
  const totalLabel = room.settings.roundLimit === null ? '∞' : room.settings.roundLimit;

  return (
    <header className="w-full max-w-5xl min-h-[44px] flex flex-wrap items-center justify-between gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-2xl bg-sand-cream border-[3px] border-ink shadow-cartoon">
      <div className="flex items-center gap-2">
        <span className="font-display font-bold text-lg">{t.brandTitle}</span>
        <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-lg bg-parchment border-2 border-ink">
          {room.roomCode}
        </span>
        <span className="text-xs font-bold text-soil-dark">
          {t.roundLabel} {room.round.roundNumber}/{totalLabel}
        </span>
      </div>

      <div className="flex items-center gap-2">
        <Badge tone={isVictim ? 'red' : 'teal'}>{isVictim ? t.victimRole : t.attackerRole}</Badge>
        {me && <Badge tone="gold">{me.score} {t.pts}</Badge>}
        {secLeft !== null && (
          <span className="font-mono tabular-nums text-sm font-bold px-2.5 py-0.5 rounded-lg bg-parchment border-2 border-ink">
            {secLeft}s
          </span>
        )}
      </div>

      <div className="flex items-center gap-2">
        <LanguageToggle />
        {me?.isHost && (
          <Button variant="secondary" size="sm" onClick={() => socketService.endMatch()}>
            <Flag className="w-3.5 h-3.5" /> {t.endBtn}
          </Button>
        )}
        <VolumeControl service={audioEngine} compact />
      </div>
    </header>
  );
}
