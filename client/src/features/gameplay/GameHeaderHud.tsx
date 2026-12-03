import { useEffect, useState } from 'react';
import { Flag, HelpCircle } from 'lucide-react';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { HowToPlayModal } from '../../components/HowToPlayModal';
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
  const [howToOpen, setHowToOpen] = useState(false);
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
    <>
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
        <span data-tutorial="role-badge" className="inline-flex">
          <Badge tone={isVictim ? 'red' : 'teal'}>{isVictim ? t.victimRole : t.attackerRole}</Badge>
        </span>
        {me && <Badge tone="gold">{me.score} {t.pts}</Badge>}
        {secLeft !== null && (
          <span className="font-mono tabular-nums text-sm font-bold px-2.5 py-0.5 rounded-lg bg-parchment border-2 border-ink">
            {secLeft}s
          </span>
        )}
      </div>

      <div className="flex items-center gap-2">
        <LanguageToggle />
        <button
          type="button"
          onClick={() => setHowToOpen(true)}
          aria-label={t.rulesBtn}
          className="min-w-[40px] min-h-[40px] px-2.5 inline-flex items-center justify-center gap-1.5 rounded-xl border-[3px] border-ink bg-parchment shadow-cartoon font-display font-bold text-xs cursor-pointer transition-all hover:bg-sun-gold/40 active:translate-y-[2px] active:shadow-cartoon-pressed"
        >
          <HelpCircle className="w-4 h-4" />
          <span className="hidden sm:inline">{t.rulesBtn}</span>
        </button>
        {me?.isHost && (
          <Button variant="secondary" size="sm" onClick={() => socketService.endMatch()}>
            <Flag className="w-3.5 h-3.5" /> {t.endBtn}
          </Button>
        )}
        <VolumeControl service={audioEngine} compact />
      </div>
    </header>
    <HowToPlayModal open={howToOpen} onClose={() => setHowToOpen(false)} allowTutorialReplay />
    </>
  );
}
