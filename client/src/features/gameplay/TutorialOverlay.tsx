import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, Sparkles, X } from 'lucide-react';
import type { GamePhase } from '@tokka/shared';
import { useTutorialT } from '../../i18n/tutorialTranslations';
import { useGameStore } from '../../stores/gameStore';
import { useTutorialStore, type TutorialStepId } from '../../stores/tutorialStore';

interface StepSpec {
  id: TutorialStepId;
  target: string;
  placement: 'top' | 'bottom';
  passive?: boolean;
}

function resolveStep(
  phase: GamePhase,
  isVictim: boolean,
  isLocked: boolean,
  seen: Partial<Record<TutorialStepId, boolean>>,
): StepSpec | null {
  if (phase === 'ROLE_ASSIGN') {
    const id: TutorialStepId = isVictim ? 'victim_role' : 'attacker_role';
    return seen[id] ? null : { id, target: 'role-badge', placement: 'bottom', passive: true };
  }
  if (phase === 'BUZZER_COUNTDOWN') {
    if (isVictim) {
      return seen.victim_wait ? null : { id: 'victim_wait', target: 'victim-wait', placement: 'top', passive: true };
    }
    if (isLocked) {
      return seen.attacker_locked ? null : { id: 'attacker_locked', target: 'role-badge', placement: 'bottom', passive: true };
    }
    return seen.attacker_countdown ? null : { id: 'attacker_countdown', target: 'buzzer-btn', placement: 'top' };
  }
  if (phase === 'BUZZER_DRAW') {
    if (isVictim) {
      return seen.victim_wait ? null : { id: 'victim_wait', target: 'victim-wait', placement: 'top', passive: true };
    }
    if (isLocked) return null;
    return seen.attacker_slap ? null : { id: 'attacker_slap', target: 'buzzer-btn', placement: 'top' };
  }
  if (phase === 'SLAP_ANIMATION') {
    if (isVictim) {
      return seen.victim_wait ? null : { id: 'victim_wait', target: 'victim-wait', placement: 'top', passive: true };
    }
    return seen.attacker_slap_anim ? null : { id: 'attacker_slap_anim', target: 'role-badge', placement: 'bottom', passive: true };
  }
  if (phase === 'GUESS_PHASE') {
    if (isVictim) {
      return seen.victim_guess ? null : { id: 'victim_guess', target: 'guess-buttons', placement: 'top' };
    }
    return seen.attacker_emote ? null : { id: 'attacker_emote', target: 'emote-bar', placement: 'top' };
  }
  if (phase === 'REVEAL_AND_SWAP') {
    return seen.round_reveal ? null : { id: 'round_reveal', target: 'role-badge', placement: 'bottom', passive: true };
  }
  return null;
}

interface TargetRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export function TutorialOverlay() {
  const room = useGameStore((s) => s.roomState);
  const localPlayerId = useGameStore((s) => s.localPlayerId);
  const completed = useTutorialStore((s) => s.completed);
  const seenSteps = useTutorialStore((s) => s.seenSteps);
  const markStepSeen = useTutorialStore((s) => s.markStepSeen);
  const skipTutorial = useTutorialStore((s) => s.skipTutorial);
  const completeTutorial = useTutorialStore((s) => s.completeTutorial);
  const tt = useTutorialT();

  const [rect, setRect] = useState<TargetRect | null>(null);
  const prevStepRef = useRef<TutorialStepId | null>(null);

  const phase = room?.phase;
  const round = room?.round;
  const isVictim = Boolean(round && round.victimId === localPlayerId);
  const isLocked = Boolean(localPlayerId && round?.lockedOutAttackerIds.includes(localPlayerId));

  const step = !completed && phase && round
    ? resolveStep(phase, isVictim, isLocked, seenSteps)
    : null;

  useEffect(() => {
    const prev = prevStepRef.current;
    if (prev && prev !== step?.id) {
      markStepSeen(prev);
    }
    prevStepRef.current = step?.id ?? null;
  }, [step?.id, markStepSeen]);

  useEffect(() => {
    if (completed || !phase || !round) return;
    if (phase === 'MATCH_END') {
      completeTutorial();
    } else if (round.roundNumber >= 3 && seenSteps.round_reveal) {
      completeTutorial();
    } else if (seenSteps.attacker_slap && seenSteps.victim_guess && seenSteps.round_reveal) {
      completeTutorial();
    }
  }, [completed, phase, round, seenSteps, completeTutorial]);

  useEffect(() => {
    if (!step) {
      setRect(null);
      return;
    }

    const measure = () => {
      const el = document.querySelector(`[data-tutorial="${step.target}"]`);
      if (!el) {
        setRect(null);
        return;
      }
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) {
        setRect(null);
        return;
      }
      setRect({ left: r.left, top: r.top, width: r.width, height: r.height });
    };

    const raf = requestAnimationFrame(measure);
    const timer = setTimeout(measure, 60);
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', measure, true);

    const el = document.querySelector(`[data-tutorial="${step.target}"]`);
    const observer = el && typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    if (el && observer) observer.observe(el);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', measure, true);
      observer?.disconnect();
    };
  }, [step]);

  if (completed || !step || !rect) return null;

  const copy = tt.steps[step.id];
  const vw = typeof window !== 'undefined' ? window.innerWidth : 800;
  const cardWidth = Math.min(320, vw - 24);
  const centerX = rect.left + rect.width / 2;
  const cardLeft = Math.max(12, Math.min(vw - cardWidth - 12, centerX - cardWidth / 2));
  const arrowLeft = Math.max(16, Math.min(vw - 44, centerX - 14));
  const isTop = step.placement === 'top';

  return (
    <div className="fixed inset-0 z-40 pointer-events-none" aria-live="polite">
      <div
        className="fixed rounded-2xl border-[3px] border-sun-gold shadow-[0_0_0_4px_rgba(244,162,38,0.4)] animate-pulse pointer-events-none transition-all duration-150"
        style={{
          left: rect.left - 4,
          top: rect.top - 4,
          width: rect.width + 8,
          height: rect.height + 8,
        }}
      />

      <div
        className="fixed pointer-events-none animate-bounce text-sun-gold drop-shadow-[0_2px_0_#2A1B14]"
        style={{
          left: arrowLeft,
          top: isTop ? Math.max(8, rect.top - 36) : rect.top + rect.height + 8,
        }}
      >
        {isTop ? <ArrowDown className="w-7 h-7 stroke-[3]" /> : <ArrowUp className="w-7 h-7 stroke-[3]" />}
      </div>

      <div
        className="fixed bg-sand-cream border-[3px] border-ink rounded-2xl shadow-cartoon-lg p-3 text-ink pointer-events-auto"
        style={{
          width: cardWidth,
          left: cardLeft,
          ...(isTop
            ? { bottom: Math.max(12, window.innerHeight - rect.top + 40) }
            : { top: rect.top + rect.height + 40 }),
        }}
      >
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-display font-bold uppercase bg-sun-gold text-ink border-2 border-ink rounded-full">
            <Sparkles className="w-3 h-3" />
            {tt.badge}
          </span>
          <button
            type="button"
            onClick={skipTutorial}
            className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-display font-bold rounded-lg bg-parchment border-2 border-ink hover:bg-sun-gold/40 active:translate-y-[1px] cursor-pointer transition-all"
          >
            <X className="w-3.5 h-3.5" />
            {tt.skipBtn}
          </button>
        </div>

        <p className="font-display font-bold text-sm leading-snug mb-0.5">{copy.title}</p>
        <p className="text-xs font-semibold text-soil-dark leading-relaxed">{copy.body}</p>

        {step.passive && (
          <div className="mt-2 flex justify-end">
            <button
              type="button"
              onClick={() => markStepSeen(step.id)}
              className="px-2.5 py-1 text-xs font-display font-bold rounded-lg bg-leaf-green text-white border-2 border-ink shadow-cartoon active:translate-y-[1px] cursor-pointer transition-all"
            >
              {tt.gotItBtn}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
