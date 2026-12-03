import { useEffect, useState } from 'react';
import { Hand } from 'lucide-react';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { useT } from '../../i18n/translations';
import { socketService } from '../../services/socket';
import { useGameStore } from '../../stores/gameStore';

export function AttackerBuzzerHud() {
  const room = useGameStore((s) => s.roomState);
  const localPlayerId = useGameStore((s) => s.localPlayerId);
  const [countdownStep, setCountdownStep] = useState<number>(3);
  const t = useT();

  const phase = room?.phase;
  const round = room?.round;
  const isLocked = Boolean(localPlayerId && round?.lockedOutAttackerIds.includes(localPlayerId));

  useEffect(() => {
    if (phase !== 'BUZZER_COUNTDOWN') return;
    setCountdownStep(3);
    const t1 = setTimeout(() => setCountdownStep(2), 1000);
    const t2 = setTimeout(() => setCountdownStep(1), 2000);
    const t3 = setTimeout(() => setCountdownStep(0), 3000);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [phase, round?.roundNumber]);

  useEffect(() => {
    if (phase !== 'BUZZER_COUNTDOWN' && phase !== 'BUZZER_DRAW') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code !== 'Space' || e.repeat || isLocked) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      e.preventDefault();
      socketService.buzz();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, isLocked]);

  if (!round) return null;

  if (phase === 'ROLE_ASSIGN') {
    const victim = room.players.find((p) => p.id === round.victimId);
    return (
      <div className="text-center font-display text-lg font-bold py-3">
        {victim?.name ?? t.victimRole} {t.takingStool}
      </div>
    );
  }

  if (phase === 'SLAP_ANIMATION') {
    const slapper = room.players.find((p) => p.id === round.slapperId);
    const isMe = round.slapperId === localPlayerId;
    return (
      <div className="flex items-center justify-center gap-2 py-3">
        <Badge tone={isMe ? 'green' : 'gold'}>
          {isMe ? t.youLandedSlap : `${slapper?.name ?? ''} ${t.landedSlap}`}
        </Badge>
      </div>
    );
  }

  if (isLocked) {
    return (
      <div className="flex items-center justify-center py-3">
        <Badge tone="red">{t.falseStartLocked}</Badge>
      </div>
    );
  }

  const isGo = phase === 'BUZZER_DRAW';
  return (
    <Button
      variant={isGo ? 'danger' : 'primary'}
      size="xl"
      className={`w-full max-w-md mx-auto ${isGo ? 'animate-pulse' : ''}`}
      onClick={() => socketService.buzz()}
    >
      <Hand className="w-7 h-7" />
      {isGo ? t.slapNowBtn : countdownStep > 0 ? `${t.waitPrefix} ${countdownStep}` : t.steadyBtn}
    </Button>
  );
}
