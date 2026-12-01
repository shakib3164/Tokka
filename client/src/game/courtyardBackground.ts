import { INK_COLOR, INK_WIDTH, STAGE_HEIGHT, STAGE_WIDTH, STOOL_POS } from './constants';

const PEBBLES: Array<[number, number, number, number]> = [
  [210, 650, 14, 7], [380, 740, 11, 6], [520, 920, 16, 8], [760, 620, 10, 5],
  [1140, 640, 13, 6], [1420, 880, 15, 7], [1690, 710, 12, 6], [1540, 600, 9, 5],
];

const GRASS_X = [120, 260, 510, 1410, 1680, 1810];

export function drawWoodenStool(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  ctx.save();
  ctx.fillStyle = 'rgba(42, 27, 20, 0.22)';
  ctx.beginPath();
  ctx.ellipse(x, y + 66, 120, 24, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = INK_COLOR;
  ctx.lineWidth = INK_WIDTH;
  ctx.fillStyle = '#6E3F22';
  for (const lx of [-68, 52]) {
    ctx.beginPath();
    ctx.roundRect(x + lx, y + 8, 18, 54, 6);
    ctx.fill();
    ctx.stroke();
  }

  ctx.fillStyle = '#8C5230';
  ctx.beginPath();
  ctx.roundRect(x - 95, y - 10, 190, 28, 10);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function buildCourtyardBackground(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = STAGE_WIDTH;
  canvas.height = STAGE_HEIGHT;
  const ctx = canvas.getContext('2d')!;

  // Golden-hour sky
  const sky = ctx.createLinearGradient(0, 0, 0, 390);
  sky.addColorStop(0, '#FBE6C2');
  sky.addColorStop(1, '#F4C78D');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, STAGE_WIDTH, 390);

  // Distant leafy trees peeking over courtyard wall
  ctx.fillStyle = '#588142';
  for (const [tx, ty, tr] of [[240, 240, 95], [340, 210, 110], [1560, 220, 115], [1680, 250, 90]] as const) {
    ctx.beginPath();
    ctx.arc(tx, ty, tr, 0, Math.PI * 2);
    ctx.fill();
  }

  // Mud-plaster courtyard wall + terracotta cap
  ctx.fillStyle = '#D99B66';
  ctx.fillRect(0, 265, STAGE_WIDTH, 130);
  ctx.fillStyle = '#B55336';
  ctx.fillRect(0, 252, STAGE_WIDTH, 22);
  ctx.strokeStyle = INK_COLOR;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 274);
  ctx.lineTo(STAGE_WIDTH, 274);
  ctx.moveTo(0, 395);
  ctx.lineTo(STAGE_WIDTH, 395);
  ctx.stroke();

  // Layered warm soil ground
  const soil = ctx.createLinearGradient(0, 395, 0, STAGE_HEIGHT);
  soil.addColorStop(0, '#C98A55');
  soil.addColorStop(1, '#B3723F');
  ctx.fillStyle = soil;
  ctx.fillRect(0, 395, STAGE_WIDTH, STAGE_HEIGHT - 395);

  // Subtle soil patches & swept-dirt arcs
  ctx.fillStyle = 'rgba(158, 95, 48, 0.28)';
  ctx.beginPath();
  ctx.ellipse(960, 740, 560, 190, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(140, 82, 48, 0.35)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(960, 680, 420, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();

  // Smooth pebbles
  ctx.fillStyle = '#876A58';
  for (const [px, py, rx, ry] of PEBBLES) {
    ctx.beginPath();
    ctx.ellipse(px, py, rx, ry, 0.15, 0, Math.PI * 2);
    ctx.fill();
  }

  // Grass tufts along wall base
  ctx.fillStyle = '#6A994E';
  for (const gx of GRASS_X) {
    ctx.beginPath();
    ctx.moveTo(gx - 18, 398);
    ctx.lineTo(gx - 8, 366);
    ctx.lineTo(gx, 392);
    ctx.lineTo(gx + 10, 362);
    ctx.lineTo(gx + 20, 398);
    ctx.closePath();
    ctx.fill();
  }

  drawWoodenStool(ctx, STOOL_POS.x, STOOL_POS.y);
  return canvas;
}
