import { HITBOX_RADIUS, STAGE_HEIGHT, STAGE_WIDTH, STOOL_POS } from './constants';
import type { Point, StageHitbox } from './types';

export function getCompactRowCounts(count: number): number[] {
  switch (count) {
    case 0: return [];
    case 1: return [1];
    case 2: return [2];
    case 3: return [3];
    case 4: return [2, 2];
    case 5: return [3, 2];
    case 6: return [3, 3];
    case 7: return [3, 2, 2];
    default: {
      const rows: number[] = [];
      for (let rem = count; rem > 0; rem -= 3) rows.push(Math.min(3, rem));
      return rows;
    }
  }
}

function buildArcRow(rowCount: number, centerY: number, radiusX: number, radiusY: number, edgeAngle: number): Point[] {
  if (rowCount === 1) return [{ x: STOOL_POS.x, y: Math.round(centerY - radiusY) }];
  const startAngle = -(Math.PI - edgeAngle);
  const endAngle = -edgeAngle;
  return Array.from({ length: rowCount }, (_, i) => {
    const angle = startAngle + (i / (rowCount - 1)) * (endAngle - startAngle);
    return {
      x: Math.round(STOOL_POS.x + Math.cos(angle) * radiusX),
      y: Math.round(centerY + Math.sin(angle) * radiusY),
    };
  });
}

export function computeLineupPositions(count: number, compactRows = false): Point[] {
  if (count <= 0) return [];
  if (count === 1) return [{ x: STOOL_POS.x, y: STOOL_POS.y - 310 }];

  if (compactRows && count > 3) {
    const rows = getCompactRowCounts(count);
    return rows.flatMap((rowCount, rowIdx) =>
      buildArcRow(
        rowCount,
        STOOL_POS.y - 80 - rowIdx * 142,
        rowCount >= 3 ? 310 : 210,
        rowCount >= 3 ? 215 : 195,
        rowCount >= 3 ? 0.22 * Math.PI : 0.28 * Math.PI,
      ),
    );
  }

  // Single semi-circular arc surrounding the back of the victim's stool
  const radiusX = Math.min(470, 260 + (count - 2) * 42);
  const radiusY = Math.min(300, 235 + (count - 2) * 14);
  const edgeAngle = count <= 3 ? 0.24 * Math.PI : 0.14 * Math.PI;
  return buildArcRow(count, STOOL_POS.y - 78, radiusX, radiusY, edgeAngle);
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
