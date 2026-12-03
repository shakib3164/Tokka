import { AvatarPreview } from '../../components/AvatarPreview';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { useT } from '../../i18n/translations';
import { socketService } from '../../services/socket';
import { useGameStore } from '../../stores/gameStore';

export function VictimGuessHud() {
  const room = useGameStore((s) => s.roomState);
  const t = useT();
  if (!room || !room.round) return null;

  const { phase, round, players } = room;
  if (phase !== 'GUESS_PHASE') {
    return (
      <div data-tutorial="victim-wait" className="flex flex-col items-center gap-1 py-2 text-center">
        <Badge tone="red">{t.blindfolded}</Badge>
        <p className="font-display font-bold text-base">{t.listenClosely}</p>
      </div>
    );
  }

  const suspects = players.filter((p) => p.id !== round.victimId);
  return (
    <div className="flex flex-col items-center gap-2">
      <span className="font-display font-bold text-sm uppercase text-ink">{t.tapSuspect}</span>
      <div data-tutorial="guess-buttons" className="flex flex-wrap justify-center gap-1.5 sm:gap-2 max-h-[24dvh] overflow-y-auto py-0.5">
        {suspects.map((s) => (
          <Button key={s.id} variant="primary" size="sm" onClick={() => socketService.guess(s.id)}>
            <AvatarPreview avatarId={s.avatarId} size={26} />
            <span>{s.name}</span>
          </Button>
        ))}
      </div>
    </div>
  );
}
