import { useEffect, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { audioStub } from '../services/audio/audioStub';
import type { AudioService } from '../services/audio/audioTypes';

export function VolumeControl({ service = audioStub, compact = false }: { service?: AudioService; compact?: boolean }) {
  const [audio, setAudio] = useState(() => service.getState());

  useEffect(() => service.subscribe(setAudio), [service]);

  return (
    <div className="inline-flex items-center gap-2">
      <button
        type="button"
        onClick={() => {
          service.unlock();
          service.setMuted(!audio.muted);
        }}
        aria-label={audio.muted ? 'Unmute audio' : 'Mute audio'}
        className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl border-[3px] border-ink bg-parchment shadow-cartoon transition-all hover:bg-sun-gold/40 active:translate-y-[2px] active:shadow-cartoon-pressed cursor-pointer"
      >
        {audio.muted ? <VolumeX className="w-5 h-5 text-slap-red" /> : <Volume2 className="w-5 h-5" />}
      </button>
      {!compact && (
        <input
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={audio.muted ? 0 : audio.volume}
          onChange={(e) => {
            service.unlock();
            const val = Number(e.target.value);
            if (audio.muted && val > 0) service.setMuted(false);
            service.setVolume(val);
          }}
          aria-label="Master volume"
          className="w-24 accent-sun-gold cursor-pointer"
        />
      )}
    </div>
  );
}
