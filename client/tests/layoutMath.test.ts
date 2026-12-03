import { describe, expect, it } from 'vitest';
import { STAGE_WIDTH } from '../src/game/constants';
import { computeLineupPositions, findHoveredAttacker, getCompactRowCounts, toLogicalPoint } from '../src/game/layoutMath';

describe('1080p courtyard layoutMath', () => {
  it('computes symmetric lineup positions within 1920x1080 bounds for 2..7 attackers', () => {
    for (let count = 2; count <= 7; count++) {
      const pts = computeLineupPositions(count);
      expect(pts).toHaveLength(count);
      expect(pts[0]!.x).toBeGreaterThan(100);
      expect(pts[count - 1]!.x).toBeLessThan(STAGE_WIDTH - 100);
      expect(pts[0]!.x + pts[count - 1]!.x).toBe(STAGE_WIDTH);
    }
  });

  it('maps DOM pointer coordinates to 1920x1080 logical space and hit-tests attackers', () => {
    const pt = toLogicalPoint(480, 270, { left: 0, top: 0, width: 960, height: 540 });
    expect(pt).toEqual({ x: 960, y: 540 });

    const hit = findHoveredAttacker(pt, [
      { playerId: 'a1', x: 500, y: 540, radius: 92 },
      { playerId: 'a2', x: 950, y: 535, radius: 92 },
    ]);
    expect(hit).toBe('a2');
  });

  it('splits attackers into curved rows of max 3 on narrow phone screens', () => {
    expect(getCompactRowCounts(2)).toEqual([2]);
    expect(getCompactRowCounts(3)).toEqual([3]);
    expect(getCompactRowCounts(4)).toEqual([2, 2]);
    expect(getCompactRowCounts(5)).toEqual([3, 2]);
    expect(getCompactRowCounts(6)).toEqual([3, 3]);
    expect(getCompactRowCounts(7)).toEqual([3, 2, 2]);
    expect(computeLineupPositions(7, true)).toHaveLength(7);
  });
});
