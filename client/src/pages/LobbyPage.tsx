import { LandingPanel } from '../features/lobby/LandingPanel';
import { TopBar } from '../features/lobby/TopBar';
import { WaitingRoomPanel } from '../features/lobby/WaitingRoomPanel';
import { useT } from '../i18n/translations';
import { useGameStore } from '../stores/gameStore';

export function LobbyPage() {
  const roomState = useGameStore((s) => s.roomState);
  const localPlayerId = useGameStore((s) => s.localPlayerId);
  const t = useT();

  return (
    <main className={`min-h-dvh flex flex-col items-center p-4 gap-5 ${roomState ? 'justify-start pt-4 sm:pt-8' : 'justify-center'}`}>
      <TopBar />
      {!roomState ? (
        <>
          <p className="font-display text-lg font-bold text-center text-ink/90">{t.tagline}</p>
          <LandingPanel />
        </>
      ) : (
        <WaitingRoomPanel room={roomState} localPlayerId={localPlayerId} />
      )}
    </main>
  );
}
