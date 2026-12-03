import { describe, expect, it } from 'vitest';
import { computeSlapFrame } from '../src/game/slapAnimator';

describe('slapAnimator timeline', () => {
  const start = { x: 400, y: 540 };
  const target = { x: 960, y: 818 };

  it('progresses cleanly through sprint, windup, impact, flinch_retreat, and settle', () => {
    const s0 = computeSlapFrame(0, start, target);
    expect(s0.subPhase).toBe('sprint');
    expect(s0.attackerPos).toEqual(start);

    const windup = computeSlapFrame(550, start, target);
    expect(windup.subPhase).toBe('windup');
    expect(windup.handRaise).toBeGreaterThan(0);

    const impact = computeSlapFrame(720, start, target);
    expect(impact.subPhase).toBe('impact');
    expect(impact.impactIntensity).toBeGreaterThan(0.7);
    expect(impact.shakePx).toBeGreaterThan(5);
    expect(impact.victimFlinch).toBeGreaterThan(0);

    const retreat = computeSlapFrame(1100, start, target);
    expect(retreat.subPhase).toBe('flinch_retreat');
    expect(retreat.isSprinting).toBe(true);

    const end = computeSlapFrame(1800, start, target);
    expect(end.subPhase).toBe('settle');
    expect(end.attackerPos).toEqual(start);
    expect(end.victimFlinch).toBe(0);
  });
});
