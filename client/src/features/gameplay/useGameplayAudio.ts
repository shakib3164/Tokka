import { useEffect, useRef } from 'react';
import { audioEngine } from '../../services/audio';
import { useGameStore } from '../../stores/gameStore';

export function useGameplayAudio() {
  const phase = useGameStore((s) => s.roomState?.phase ?? null);
  const roundNum = useGameStore((s) => s.roomState?.round?.roundNumber ?? 0);
  const victimId = useGameStore((s) => s.roomState?.round?.victimId ?? null);
  const localPlayerId = useGameStore((s) => s.localPlayerId);
  const lastBuzzerGo = useGameStore((s) => s.lastBuzzerGo);
  const lastFalseStart = useGameStore((s) => s.lastFalseStart);
  const lastEmote = useGameStore((s) => s.lastEmote);

  const prevPhaseRef = useRef<string | null>(null);

  useEffect(() => {
    const key = `${phase}:${roundNum}`;
    if (prevPhaseRef.current === key) return;
    prevPhaseRef.current = key;

    if (phase === 'SLAP_ANIMATION') {
      audioEngine.play('footsteps');
    } else if (phase === 'BUZZER_COUNTDOWN') {
      audioEngine.play('countdown_tick');
      const t1 = setTimeout(() => audioEngine.play('countdown_tick'), 1000);
      const t2 = setTimeout(() => audioEngine.play('countdown_tick'), 2000);
      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
      };
    }
  }, [phase, roundNum]);

  useEffect(() => {
    if (lastBuzzerGo && localPlayerId !== victimId) {
      audioEngine.play('buzzer_go');
    }
  }, [lastBuzzerGo, localPlayerId, victimId]);

  useEffect(() => {
    if (lastFalseStart && localPlayerId !== victimId) {
      audioEngine.play('false_start');
    }
  }, [lastFalseStart, localPlayerId, victimId]);

  useEffect(() => {
    if (lastEmote) {
      audioEngine.play('emote_pop');
    }
  }, [lastEmote]);

  return () => audioEngine.play('slap_smack');
}
