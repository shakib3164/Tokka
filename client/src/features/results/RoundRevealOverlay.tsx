import { useEffect, useRef } from 'react';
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

  return (
    <div className="absolute inset-0 z-20 flex items-center justify-center p-2 sm:p-3 bg-ink/35">
      <Card className="w-full max-w-lg max-h-full overflow-y-auto text-center space-y-2 sm:space-y-3 shadow-cartoon-lg p-3 sm:p-4">
        <div className="flex justify-center">
          <Badge tone={caught ? 'green' : 'red'}>
            {caught ? t.caughtRedHanded : round.guessedAttackerId ? t.cleanGetaway : t.timesUp}
          </Badge>
        </div>

        <p className="font-display text-xl font-bold">
          {slapper?.name ?? ''} {t.slappedText} {victim?.name ?? ''}!
        </p>

        <p className="text-sm font-bold text-soil-dark">
          {guessed
            ? `${victim?.name ?? ''} ${t.guessedText} ${guessed.name}।`
            : `${victim?.name ?? ''} ${t.ranOutOfTime}`}
        </p>

        <div className="py-1.5 px-3 rounded-xl bg-parchment border-2 border-ink font-display font-bold text-sm">
          {round.roleSwapped
            ? `${t.roleSwapText} ${slapper?.name ?? ''} — ${t.victimRole}!`
            : `${victim?.name ?? ''} ${t.staysOnStoolText}`}
        </div>

        <LiveScoreStrip players={room.players} winnerId={round.roundWinnerId} />
      </Card>
    </div>
  );
}
