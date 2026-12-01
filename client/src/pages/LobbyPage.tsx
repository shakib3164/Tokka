import { AVATARS } from '@tokka/shared';
import { AvatarPreview } from '../components/AvatarPreview';
import { Badge } from '../components/Badge';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { VolumeControl } from '../components/VolumeControl';

export function LobbyPage() {
  return (
    <main className="min-h-dvh flex flex-col items-center justify-center p-4 gap-4">
      <Card className="w-full max-w-xl flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h1 className="font-display text-3xl font-bold tracking-tight">TOKKA</h1>
            <Badge tone="gold">Courtyard Shell</Badge>
          </div>
          <VolumeControl />
        </div>
        <p className="text-sm font-semibold text-soil-dark">
          Slap fast. Look innocent. Don&apos;t get caught!
        </p>
        <div className="flex flex-wrap gap-2">
          {AVATARS.map((a) => (
            <AvatarPreview key={a.id} avatarId={a.id} size={46} />
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="primary" disabled>
            Create Room (UI-01)
          </Button>
          <Button variant="secondary" disabled>
            Join Room (UI-01)
          </Button>
        </div>
      </Card>
    </main>
  );
}
