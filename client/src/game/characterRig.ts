import { AVATARS } from '@tokka/shared';
import { getT } from '../i18n/translations';
import { INK_COLOR, INK_WIDTH } from './constants';
import type { CharacterRenderParams } from './types';

function drawAccessory(ctx: CanvasRenderingContext2D, accessory: string, color: string): void {
  ctx.fillStyle = color;
  ctx.strokeStyle = INK_COLOR;
  ctx.lineWidth = 4;

  if (accessory === 'cap' || accessory === 'backcap') {
    ctx.beginPath();
    ctx.arc(0, -108, 36, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    const brimX = accessory === 'cap' ? 22 : -36;
    ctx.beginPath();
    ctx.roundRect(brimX, -112, 26, 9, 4);
    ctx.fill();
    ctx.stroke();
  } else if (accessory === 'pigtails') {
    for (const sx of [-42, 42]) {
      ctx.beginPath();
      ctx.arc(sx, -88, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  } else if (accessory === 'spikes') {
    ctx.beginPath();
    ctx.moveTo(-24, -120);
    ctx.lineTo(-10, -144);
    ctx.lineTo(2, -122);
    ctx.lineTo(14, -146);
    ctx.lineTo(26, -120);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (accessory === 'glasses') {
    ctx.strokeStyle = INK_COLOR;
    ctx.beginPath();
    ctx.arc(-13, -86, 10, 0, Math.PI * 2);
    ctx.moveTo(-3, -86);
    ctx.lineTo(3, -86);
    ctx.arc(13, -86, 10, 0, Math.PI * 2);
    ctx.stroke();
  } else if (accessory === 'ribbon' || accessory === 'starclip') {
    ctx.beginPath();
    ctx.arc(24, -118, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (accessory === 'headband') {
    ctx.beginPath();
    ctx.roundRect(-36, -112, 72, 12, 5);
    ctx.fill();
    ctx.stroke();
  }
}

export function drawCharacter(ctx: CanvasRenderingContext2D, p: CharacterRenderParams): void {
  const def = AVATARS.find((a) => a.id === p.avatarId) ?? AVATARS[0]!;
  const scale = p.scale ?? 1;
  const bob = p.pose === 'idle' ? Math.sin(p.timeSec * 3.4 + p.x * 0.01) * 4 : p.pose === 'ready' ? 8 : 0;

  ctx.save();
  ctx.translate(p.x, p.y + bob);
  ctx.scale(scale, scale);

  if (p.highlighted) {
    ctx.strokeStyle = '#F4A226';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.ellipse(0, 8, 64, 22, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.fillStyle = 'rgba(42, 27, 20, 0.24)';
  ctx.beginPath();
  ctx.ellipse(0, 6, 48, 15, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = INK_COLOR;
  ctx.lineWidth = INK_WIDTH;

  // Torso
  ctx.fillStyle = def.primaryColor;
  ctx.beginPath();
  ctx.roundRect(-34, -56, 68, 62, 22);
  ctx.fill();
  ctx.stroke();

  // Head
  const headTilt = p.pose === 'flinch' ? 0.28 : 0;
  ctx.save();
  ctx.translate(0, -86);
  ctx.rotate(headTilt);

  ctx.fillStyle = '#F4C794';
  ctx.beginPath();
  ctx.arc(0, 0, 38, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (p.pose === 'blindfolded') {
    ctx.fillStyle = '#E63946';
    ctx.beginPath();
    ctx.roundRect(-39, -12, 78, 22, 6);
    ctx.fill();
    ctx.stroke();
  } else if (p.pose === 'flinch') {
    ctx.beginPath();
    ctx.moveTo(-20, -6);
    ctx.lineTo(-9, -1);
    ctx.lineTo(-20, 4);
    ctx.moveTo(20, -6);
    ctx.lineTo(9, -1);
    ctx.lineTo(20, 4);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 15, 6, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    ctx.fillStyle = INK_COLOR;
    ctx.beginPath();
    ctx.arc(-13, -3, 4.2, 0, Math.PI * 2);
    ctx.arc(13, -3, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, 10, 10, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }
  ctx.restore();

  drawAccessory(ctx, def.accessory, def.secondaryColor);

  if (p.pose === 'locked') {
    ctx.fillStyle = '#5BC0EB';
    ctx.beginPath();
    ctx.arc(36, -110, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Nameplate
  ctx.font = '700 22px "Nunito", sans-serif';
  ctx.textAlign = 'center';
  const label = p.isSelf ? `${p.name} ${getT().youTag}` : p.name;
  const w = Math.max(96, ctx.measureText(label).width + 24);
  ctx.fillStyle = p.isSelf ? '#F4A226' : '#FFF6E6';
  ctx.beginPath();
  ctx.roundRect(-w / 2, 20, w, 32, 10);
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.stroke();
  ctx.fillStyle = INK_COLOR;
  ctx.fillText(label, 0, 43);

  ctx.restore();
}
