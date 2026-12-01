import { beforeEach, describe, expect, it, vi } from 'vitest';

const playMock = vi.fn();
const muteMock = vi.fn();
const volumeMock = vi.fn();

vi.mock('howler', () => ({
  Howl: vi.fn().mockImplementation(() => ({ play: playMock })),
  Howler: { mute: muteMock, volume: volumeMock, ctx: { state: 'running', resume: vi.fn() } },
}));

describe('audioEngine (Howler.js)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('plays cues when unmuted and suppresses playback when muted', async () => {
    const { createAudioEngine } = await import('../src/services/audio/audioEngine');
    const engine = createAudioEngine();

    engine.unlock();
    engine.play('slap_smack');
    expect(playMock).toHaveBeenCalledTimes(1);

    engine.setMuted(true);
    expect(muteMock).toHaveBeenCalledWith(true);
    engine.play('buzzer_go');
    expect(playMock).toHaveBeenCalledTimes(1);
  });

  it('clamps master volume between 0 and 1', async () => {
    const { createAudioEngine } = await import('../src/services/audio/audioEngine');
    const engine = createAudioEngine();

    engine.setVolume(1.5);
    expect(engine.getState().volume).toBe(1);
    engine.setVolume(-0.2);
    expect(engine.getState().volume).toBe(0);
    expect(volumeMock).toHaveBeenCalledWith(1);
    expect(volumeMock).toHaveBeenCalledWith(0);
  });
});
