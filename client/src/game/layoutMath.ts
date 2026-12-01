import { HITBOX_RADIUS, LINEUP_ARC_DROP, LINEUP_BASE_Y, STAGE_HEIGHT, STAGE_WIDTH } from './constants';
import type { Point, StageHitbox } from './types';

export function computeLineupPositions(count: number): Point[] {
  if (count <= 0) return [];
  if (count === 1) return [{ x: STAGE_WIDTH / 2, y: LINEUP_BASE_Y }];

  const usableWidth = Math.min(1440, 300 + (count - 1) * 210);
  const startX = (STAGE_WIDTH - usableWidth) / 2;
  const stepX = usableWidth / (count - 1);

  return Array.from({ length: count }, (_, i) => {
    const t = (i / (count - 1)) * 2 - 1; // -1..1
    const arcY = LINEUP_BASE_Y + (1 - t * t) * -LINEUP_ARC_DROP;
    return { x: Math.round(startX + i * stepX), y: Math.round(arcY) };
  });
}

export function toLogicalPoint(
  clientX: number,
  clientY: number,
  rect: { left: number; top: number; width: number; height: number },
): Point {
  if (rect.width <= 0 || rect.height <= 0) return { x: 0, y: 0 };
  return {
    x: ((clientX - rect.left) / rect.width) * STAGE_WIDTH,
    y: ((clientY - rect.top) / rect.height) * STAGE_HEIGHT,
  };
}

export function findHoveredAttacker(point: Point, hitboxes: readonly StageHitbox[]): string | null {
  let closestId: string | null = null;
  let bestDistSq = HITBOX_RADIUS * HITBOX_RADIUS;
  for (const box of hitboxes) {
    const dx = point.x - box.x;
    const dy = point.y - box.y;
    const distSq = dx * dx + dy * dy;
    const maxR = box.radius * box.radius;
    if (distSq <= maxR && distSq <= bestDistSq) {
      bestDistSq = distSq;
      closestId = box.playerId;
    }
  }
  return closestId;
}
