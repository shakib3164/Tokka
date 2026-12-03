import { AttackerBuzzerHud } from '../features/gameplay/AttackerBuzzerHud';
import { BluffEmoteBar } from '../features/gameplay/BluffEmoteBar';
import { GameHeaderHud } from '../features/gameplay/GameHeaderHud';
import { TutorialOverlay } from '../features/gameplay/TutorialOverlay';
import { VictimGuessHud } from '../features/gameplay/VictimGuessHud';
import { useGameplayAudio } from '../features/gameplay/useGameplayAudio';
import { RoundRevealOverlay } from '../features/results/RoundRevealOverlay';
import { CanvasStage } from '../game/CanvasStage';
import { useT } from '../i18n/translations';
import { socketService } from '../services/socket';
import { useGameStore } from '../stores/gameStore';

export function GameStagePage() {
  const room = useGameStore((s) => s.roomState);
  const localPlayerId = useGameStore((s) => s.localPlayerId);
  const onStageImpact = useGameplayAudio();
  const t = useT();

  if (!room || !room.round) return null;

  const isVictim = room.round.victimId === localPlayerId;
  const canGuessOnCanvas = isVictim && room.phase === 'GUESS_PHASE';

  return (
    <main className="h-dvh flex flex-col items-center justify-between p-2 sm:p-4 gap-2 overflow-hidden">
      <GameHeaderHud />

      <div className="relative w-full max-w-5xl flex-1 flex items-center justify-center min-h-0">
        <CanvasStage
          interactive={canGuessOnCanvas}
          onSelectAttacker={(id) => {
            if (canGuessOnCanvas) socketService.guess(id);
          }}
          onStageImpact={onStageImpact}
        />
        {room.phase === 'REVEAL_AND_SWAP' && <RoundRevealOverlay />}
      </div>

      <section className="w-full max-w-5xl px-3 py-2 rounded-2xl bg-sand-cream/95 border-[3px] border-ink shadow-cartoon">
        {room.phase === 'REVEAL_AND_SWAP' ? (
          <p className="text-center font-display font-bold text-sm py-2">{t.nextRoundSoon}</p>
        ) : isVictim ? (
          <VictimGuessHud />
        ) : room.phase === 'GUESS_PHASE' ? (
          <BluffEmoteBar />
        ) : (
          <AttackerBuzzerHud />
        )}
      </section>
      <TutorialOverlay />
    </main>
  );
}
