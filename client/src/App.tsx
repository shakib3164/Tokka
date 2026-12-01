import { ToastContainer } from './components/ToastContainer';
import { GameStagePage } from './pages/GameStagePage';
import { LobbyPage } from './pages/LobbyPage';
import { MatchSummaryPage } from './pages/MatchSummaryPage';
import { useGameStore } from './stores/gameStore';

export function App() {
  const phase = useGameStore((s) => s.roomState?.phase ?? null);

  let view = <LobbyPage />;
  if (phase === 'MATCH_END') {
    view = <MatchSummaryPage />;
  } else if (phase && phase !== 'LOBBY') {
    view = <GameStagePage />;
  }

  return (
    <>
      <ToastContainer />
      {view}
    </>
  );
}
