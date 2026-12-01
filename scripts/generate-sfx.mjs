import fs from 'node:fs';
import path from 'node:path';

const SAMPLE_RATE = 22050;
const OUT_DIR = path.resolve('client/public/sfx');

function writeWav(filename, samples) {
  const dataSize = samples.length * 2;
  const buf = Buffer.alloc(44 + dataSize);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + dataSize, 4);
  buf.write('WAVEfmt ', 8);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(SAMPLE_RATE, 24);
  buf.writeUInt32LE(SAMPLE_RATE * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(dataSize, 40);
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    buf.writeInt16LE(Math.round(s * 32767), 44 + i * 2);
  }
  fs.writeFileSync(path.join(OUT_DIR, filename), buf);
}

function synth(sec, fn) {
  const len = Math.floor(SAMPLE_RATE * sec);
  const out = new Float32Array(len);
  for (let i = 0; i < len; i++) out[i] = fn(i / SAMPLE_RATE, i / len);
  return out;
}

fs.mkdirSync(OUT_DIR, { recursive: true });

writeWav('countdown-tick.wav', synth(0.09, (t, p) => Math.sin(2 * Math.PI * 660 * t) * Math.exp(-p * 6) * 0.55));
writeWav('buzzer-go.wav', synth(0.18, (t, p) => Math.sin(2 * Math.PI * (p < 0.5 ? 880 : 1320) * t) * (1 - p) * 0.6));
writeWav('false-start.wav', synth(0.22, (t, p) => Math.sin(2 * Math.PI * (190 - 60 * p) * t) * (1 - p) * 0.55));
writeWav('footsteps.wav', synth(0.26, (t) => {
  const local = (t * 11) % 1;
  return local < 0.35 ? (Math.random() * 2 - 1) * Math.exp(-local * 14) * 0.4 : 0;
}));
writeWav('slap-smack.wav', synth(0.2, (t, p) => {
  const crack = (Math.random() * 2 - 1) * Math.exp(-p * 16) * 0.75;
  const thump = Math.sin(2 * Math.PI * (240 - 170 * p) * t) * Math.exp(-p * 9) * 0.65;
  return crack + thump;
}));
writeWav('emote-pop.wav', synth(0.11, (t, p) => Math.sin(2 * Math.PI * (520 + 400 * p) * t) * (1 - p) * 0.45));
writeWav('guess-correct.wav', synth(0.32, (t, p) => {
  const f = p < 0.33 ? 523.25 : p < 0.66 ? 659.25 : 783.99;
  return Math.sin(2 * Math.PI * f * t) * (1 - p * 0.7) * 0.55;
}));
writeWav('guess-wrong.wav', synth(0.32, (t, p) => Math.sin(2 * Math.PI * (392 - 125 * p) * t) * (1 - p * 0.6) * 0.5));

console.log('Generated 8 SFX clips in client/public/sfx/');
