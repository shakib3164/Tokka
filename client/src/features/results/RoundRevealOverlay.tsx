import { useEffect, useRef } from 'react';
import { Check, X } from 'lucide-react';
import { AvatarPreview } from '../../components/AvatarPreview';
import { Badge } from '../../components/Badge';
import { Card } from '../../components/Card';
import { useT } from '../../i18n/translations';
import { audioEngine } from '../../services/audio';
import { useGameStore } from '../../stores/gameStore';
import { LiveScoreStrip } from './LiveScoreStrip';

export function RoundRevealOverlay() {
  const room = useGameStore((s) => s.roomState);
  const playedRoundRef = useRef<number>(0);
  const t = useT();

  const round = room?.round;
  const caught = Boolean(round && round.guessedAttackerId && round.guessedAttackerId === round.slapperId);

  useEffect(() => {
    if (!round || playedRoundRef.current === round.roundNumber) return;
    playedRoundRef.current = round.roundNumber;
    audioEngine.play(caught ? 'guess_correct' : 'guess_wrong');
  }, [round, caught]);

  if (!room || !round) return null;

  const slapper = room.players.find((p) => p.id === round.slapperId);
  const victim = room.players.find((p) => p.id === round.victimId);
  const guessed = room.players.find((p) => p.id === round.guessedAttackerId);
  const nextVictim = round.roleSwapped ? slapper : victim;

  return (
    <div className="absolute inset-0 z-20 flex items-center justify-center p-2 sm:p-3 bg-ink/35">
      <Card className="w-full max-w-md max-h-full overflow-y-auto text-center space-y-2.5 shadow-cartoon-lg p-3 sm:p-4">
        <div className="flex justify-center">
          <Badge tone={caught ? 'green' : 'red'}>
            {caught ? t.caughtRedHanded : round.guessedAttackerId ? t.cleanGetaway : t.timesUp}
          </Badge>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="flex flex-col items-center gap-1 p-2 rounded-xl bg-parchment border-2 border-ink">
            <span className="text-[11px] font-bold uppercase tracking-wide text-soil-dark">
              {t.slapperLabel}
            </span>
            <div className="flex items-center gap-1.5 font-display font-bold text-sm sm:text-base">
              {slapper && <AvatarPreview avatarId={slapper.avatarId} size={26} />}
              <span className="truncate max-w-[110px]">{slapper?.name ?? '-'}</span>
            </div>
          </div>

          <div className="flex flex-col items-center gap-1 p-2 rounded-xl bg-parchment border-2 border-ink">
            <span className="text-[11px] font-bold uppercase tracking-wide text-soil-dark">
              {t.guessedLabel}
            </span>
            {guessed ? (
              <div className="flex items-center gap-1.5 font-display font-bold text-sm sm:text-base">
                <AvatarPreview avatarId={guessed.avatarId} size={26} />
                <span className="truncate max-w-[95px]">{guessed.name}</span>
                {caught ? (
                  <Check className="w-4 h-4 text-leaf-green shrink-0 stroke-[3]" />
                ) : (
                  <X className="w-4 h-4 text-slap-red shrink-0 stroke-[3]" />
                )}
              </div>
            ) : (
              <span className="font-display font-bold text-sm text-slap-red">{t.noGuessLabel}</span>
            )}
          </div>
        </div>

        <div className="py-1.5 px-3 rounded-xl bg-sun-gold/25 border-2 border-ink font-display font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5">
          {round.roleSwapped && <Badge tone="plum">{t.roleSwapText}</Badge>}
          <span>
            {t.nextVictimLabel}: {nextVictim?.name ?? '-'}
          </span>
        </div>

        <LiveScoreStrip players={room.players} winnerId={round.roundWinnerId} />
      </Card>
    </div>
  );
}
