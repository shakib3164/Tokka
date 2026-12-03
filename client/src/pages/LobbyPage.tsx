import { LandingPanel } from '../features/lobby/LandingPanel';
import { TopBar } from '../features/lobby/TopBar';
import { WaitingRoomPanel } from '../features/lobby/WaitingRoomPanel';
import { useGameStore } from '../stores/gameStore';

export function LobbyPage() {
  const roomState = useGameStore((s) => s.roomState);
  const localPlayerId = useGameStore((s) => s.localPlayerId);

  return (
    <main className="min-h-dvh flex flex-col items-center justify-center p-4 gap-5">
      <TopBar />
      {!roomState ? (
        <>
          <p className="font-display text-lg font-bold text-center text-ink/90">
            Slap fast. Look innocent. Don&apos;t get caught!
          </p>
          <LandingPanel />
        </>
      ) : (
        <WaitingRoomPanel room={roomState} localPlayerId={localPlayerId} />
      )}
    </main>
  );
}
