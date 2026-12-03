import { useEffect, useState } from 'react';
import { BLUFF_EMOTES, EMOTE_COOLDOWN_MS, type BluffEmoteId } from '@tokka/shared';
import { Button } from '../../components/Button';
import { socketService } from '../../services/socket';

const EMOTE_LABELS: Record<BluffEmoteId, string> = {
  whistle: '♪ Whistle',
  sweat: '💧 Sweat',
  point: '👉 Point',
  smirk: '😏 Smirk',
};

export function BluffEmoteBar() {
  const [cooldownUntil, setCooldownUntil] = useState(0);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const onCooldown = nowMs < cooldownUntil;

  useEffect(() => {
    if (!onCooldown) return;
    const id = setInterval(() => setNowMs(Date.now()), 100);
    return () => clearInterval(id);
  }, [onCooldown]);

  const trigger = (emote: BluffEmoteId) => {
    if (Date.now() < cooldownUntil) return;
    socketService.sendEmote(emote);
    const now = Date.now();
    setNowMs(now);
    setCooldownUntil(now + EMOTE_COOLDOWN_MS);
  };

  return (
    <div className="flex flex-col items-center gap-1.5">
      <span className="text-xs font-bold uppercase text-soil-dark">Act Innocent (Bluff Emotes)</span>
      <div className="flex flex-wrap justify-center gap-2">
        {BLUFF_EMOTES.map((emote) => (
          <Button
            key={emote}
            variant="secondary"
            size="sm"
            disabled={onCooldown}
            onClick={() => trigger(emote)}
          >
            {EMOTE_LABELS[emote]}
          </Button>
        ))}
      </div>
    </div>
  );
}
