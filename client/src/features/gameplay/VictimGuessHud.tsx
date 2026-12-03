import { AvatarPreview } from '../../components/AvatarPreview';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { socketService } from '../../services/socket';
import { useGameStore } from '../../stores/gameStore';

export function VictimGuessHud() {
  const room = useGameStore((s) => s.roomState);
  if (!room || !room.round) return null;

  const { phase, round, players } = room;
  if (phase !== 'GUESS_PHASE') {
    return (
      <div className="flex flex-col items-center gap-1 py-2 text-center">
        <Badge tone="red">BLINDFOLDED</Badge>
        <p className="font-display font-bold text-base">Listen closely... someone is sneaking up!</p>
      </div>
    );
  }

  const suspects = players.filter((p) => p.id !== round.victimId);
  return (
    <div className="flex flex-col items-center gap-2">
      <span className="font-display font-bold text-sm uppercase text-ink">
        Tap a suspect on stage or choose below:
      </span>
      <div className="flex flex-wrap justify-center gap-2">
        {suspects.map((s) => (
          <Button
            key={s.id}
            variant="primary"
            size="sm"
            onClick={() => socketService.guess(s.id)}
          >
            <AvatarPreview avatarId={s.avatarId} size={26} />
            <span>{s.name}</span>
          </Button>
        ))}
      </div>
    </div>
  );
}
