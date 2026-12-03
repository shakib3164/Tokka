import { AvatarPreview } from '../components/AvatarPreview';
import { Badge } from '../components/Badge';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { LanguageToggle } from '../components/LanguageToggle';
import { VolumeControl } from '../components/VolumeControl';
import { AwardsGrid } from '../features/results/AwardsGrid';
import { PodiumView } from '../features/results/PodiumView';
import { useT } from '../i18n/translations';
import { audioEngine } from '../services/audio';
import { socketService } from '../services/socket';
import { useGameStore } from '../stores/gameStore';

export function MatchSummaryPage() {
  const room = useGameStore((s) => s.roomState);
  const localPlayerId = useGameStore((s) => s.localPlayerId);
  const t = useT();
  if (!room || !room.matchSummary) return null;

  const { rankedPlayers, awards } = room.matchSummary;
  const isHost = Boolean(room.players.find((p) => p.id === localPlayerId)?.isHost);

  return (
    <main className="min-h-dvh flex flex-col items-center justify-center p-4 gap-4">
      <div className="w-full max-w-2xl flex items-center justify-between">
        <Badge tone="gold">{t.matchComplete}</Badge>
        <div className="flex items-center gap-2">
          <LanguageToggle />
          <VolumeControl service={audioEngine} compact />
        </div>
      </div>

      <Card className="w-full max-w-2xl space-y-5">
        <h1 className="font-display text-3xl font-bold text-center">{t.courtyardChampions}</h1>
        <PodiumView ranked={rankedPlayers} />
        <AwardsGrid awards={awards} />

        <div className="space-y-1.5 pt-2 border-t-2 border-ink/15">
          {rankedPlayers.map((p) => (
            <div key={p.playerId} className="flex items-center justify-between px-3 py-1.5 rounded-xl bg-parchment border-2 border-ink text-sm font-bold">
              <div className="flex items-center gap-2">
                <span className="font-mono w-5">#{p.rank}</span>
                <AvatarPreview avatarId={p.avatarId} size={28} />
                <span>{p.name}</span>
              </div>
              <span className="font-mono">{p.score} {t.pts}</span>
            </div>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-2 pt-2">
          {isHost ? (
            <Button variant="primary" size="lg" className="w-full sm:flex-1" onClick={() => socketService.playAgain()}>
              {t.playAgain}
            </Button>
          ) : (
            <span className="font-bold text-sm text-soil-dark sm:flex-1 text-center">
              {t.waitingHostPlayAgain}
            </span>
          )}
          <Button variant="secondary" className="w-full sm:w-auto" onClick={() => socketService.leaveRoom()}>
            {t.leaveRoom}
          </Button>
        </div>
      </Card>
    </main>
  );
}
