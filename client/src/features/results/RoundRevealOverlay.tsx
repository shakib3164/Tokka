import { useEffect, useRef } from 'react';
import { Badge } from '../../components/Badge';
import { Card } from '../../components/Card';
import { audioEngine } from '../../services/audio';
import { useGameStore } from '../../stores/gameStore';
import { LiveScoreStrip } from './LiveScoreStrip';

export function RoundRevealOverlay() {
  const room = useGameStore((s) => s.roomState);
  const playedRoundRef = useRef<number>(0);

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
    <div className="absolute inset-0 z-20 flex items-end sm:items-center justify-center p-3 bg-ink/35">
      <Card className="w-full max-w-lg text-center space-y-3 shadow-cartoon-lg">
        <div className="flex justify-center">
          <Badge tone={caught ? 'green' : 'red'}>
            {caught ? 'CAUGHT RED-HANDED!' : round.guessedAttackerId ? 'CLEAN GETAWAY!' : "TIME'S UP!"}
          </Badge>
        </div>

        <p className="font-display text-xl font-bold">
          {slapper?.name ?? 'Someone'} slapped {victim?.name ?? 'Victim'}!
        </p>

        <p className="text-sm font-bold text-soil-dark">
          {guessed ? `${victim?.name ?? 'Victim'} guessed ${guessed.name}.` : `${victim?.name ?? 'Victim'} ran out of time!`}
        </p>

        <div className="py-1.5 px-3 rounded-xl bg-parchment border-2 border-ink font-display font-bold text-sm">
          {round.roleSwapped
            ? `ROLE SWAP! ${slapper?.name ?? 'Slapper'} is the new Victim!`
            : `${victim?.name ?? 'Victim'} stays on the stool!`}
        </div>

        <LiveScoreStrip players={room.players} winnerId={round.roundWinnerId} />
      </Card>
    </div>
  );
}
