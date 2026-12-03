import { INK_COLOR } from './constants';

interface DustParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  life: number;
  maxLife: number;
  color: string;
}

const MAX_PARTICLES = 40;
const SOIL_COLORS = ['#9E5F30', '#C98A55', '#E6B88A'] as const;

export class ParticlePool {
  private items: DustParticle[] = [];

  emitDust(x: number, y: number, count = 4): void {
    for (let i = 0; i < count; i++) {
      if (this.items.length >= MAX_PARTICLES) this.items.shift();
      this.items.push({
        x: x + (Math.random() - 0.5) * 32,
        y: y + (Math.random() - 0.5) * 14,
        vx: (Math.random() - 0.5) * 140,
        vy: -40 - Math.random() * 80,
        radius: 10 + Math.random() * 14,
        life: 0,
        maxLife: 0.35 + Math.random() * 0.25,
        color: SOIL_COLORS[i % SOIL_COLORS.length]!,
      });
    }
  }

  updateAndDraw(ctx: CanvasRenderingContext2D, dtSec: number): void {
    for (let i = this.items.length - 1; i >= 0; i--) {
      const p = this.items[i]!;
      p.life += dtSec;
      if (p.life >= p.maxLife) {
        this.items.splice(i, 1);
        continue;
      }
      p.x += p.vx * dtSec;
      p.y += p.vy * dtSec;
      const alpha = 1 - p.life / p.maxLife;
      ctx.save();
      ctx.globalAlpha = alpha * 0.75;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius * (0.8 + (p.life / p.maxLife) * 0.6), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  clear(): void {
    this.items = [];
  }
}

export function drawComicBurst(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  intensity: number,
  label = 'TOKKA!',
): void {
  if (intensity <= 0.01) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(0.6 + intensity * 0.65, 0.6 + intensity * 0.65);
  ctx.globalAlpha = Math.min(1, intensity * 1.4);

  const spikes = 10;
  ctx.fillStyle = '#F4A226';
  ctx.strokeStyle = INK_COLOR;
  ctx.lineWidth = 5;
  ctx.beginPath();
  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 === 0 ? 112 : 58;
    const a = (i * Math.PI) / spikes;
    if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.font = '800 38px "Fredoka", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#E63946';
  ctx.strokeText(label, 0, 2);
  ctx.fillText(label, 0, 2);
  ctx.restore();
}

export function drawDizzyStars(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  timeSec: number,
  alpha: number,
): void {
  if (alpha <= 0.02) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#FFD166';
  ctx.strokeStyle = INK_COLOR;
  ctx.lineWidth = 3;

  for (let i = 0; i < 3; i++) {
    const angle = timeSec * 5 + (i * Math.PI * 2) / 3;
    const sx = x + Math.cos(angle) * 58;
    const sy = y + Math.sin(angle) * 16;
    ctx.beginPath();
    ctx.arc(sx, sy, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}
