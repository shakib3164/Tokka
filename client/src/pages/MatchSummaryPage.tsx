import { Badge } from '../components/Badge';
import { Card } from '../components/Card';

export function MatchSummaryPage() {
  return (
    <main className="min-h-dvh flex items-center justify-center p-4">
      <Card className="w-full max-w-xl text-center space-y-2">
        <Badge tone="green">MATCH_END</Badge>
        <h2 className="font-display text-2xl font-bold">Match Summary Shell (UI-03)</h2>
      </Card>
    </main>
  );
}
