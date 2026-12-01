import { Badge } from '../components/Badge';
import { Card } from '../components/Card';
import { useGameStore } from '../stores/gameStore';

export function GameStagePage() {
  const phase = useGameStore((s) => s.roomState?.phase ?? 'ROLE_ASSIGN');
  return (
    <main className="min-h-dvh flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl text-center space-y-2">
        <Badge tone="red">{phase}</Badge>
        <h2 className="font-display text-2xl font-bold">Game Stage Shell (GFX-01 / UI-02)</h2>
      </Card>
    </main>
  );
}
