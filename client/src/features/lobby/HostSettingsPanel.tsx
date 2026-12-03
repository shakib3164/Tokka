import {
  GUESS_DURATION_OPTIONS,
  MAX_PLAYERS,
  ROUND_LIMIT_OPTIONS,
  type GuessDurationSec,
  type RoomSettings,
  type RoundLimit,
} from '@tokka/shared';
import { Bot } from 'lucide-react';
import { Card } from '../../components/Card';
import { useT } from '../../i18n/translations';
import { socketService } from '../../services/socket';

interface HostSettingsPanelProps {
  settings: RoomSettings;
  isHost: boolean;
  humanCount: number;
}

export function HostSettingsPanel({ settings, isHost, humanCount }: HostSettingsPanelProps) {
  const maxBots = Math.max(0, MAX_PLAYERS - humanCount);
  const t = useT();

  const pillCls = (active: boolean) =>
    `min-h-[44px] px-3 rounded-xl border-2 border-ink font-display font-bold text-sm cursor-pointer transition-all active:translate-y-[2px] disabled:opacity-50 ${
      active ? 'bg-sun-gold text-ink shadow-cartoon active:shadow-cartoon-pressed' : 'bg-sand-cream text-ink/80 hover:bg-sun-gold/40'
    }`;

  return (
    <Card tone="parchment" className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h3 className="font-display text-lg font-bold">{t.matchSettings}</h3>
        {!isHost && <span className="text-xs font-bold text-soil-dark">{t.hostControls}</span>}
      </div>

      <div className="space-y-1">
        <span className="text-xs font-bold uppercase text-soil-dark">{t.rounds}</span>
        <div className="flex flex-wrap gap-2">
          {ROUND_LIMIT_OPTIONS.map((opt: RoundLimit) => (
            <button
              key={String(opt)}
              type="button"
              disabled={!isHost}
              onClick={() => socketService.updateSettings({ roundLimit: opt })}
              className={pillCls(settings.roundLimit === opt)}
            >
              {opt === null ? t.endless : opt}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-1">
        <span className="text-xs font-bold uppercase text-soil-dark">{t.guessTimer}</span>
        <div className="flex flex-wrap gap-2">
          {GUESS_DURATION_OPTIONS.map((sec: GuessDurationSec) => (
            <button
              key={sec}
              type="button"
              disabled={!isHost}
              onClick={() => socketService.updateSettings({ guessDurationSec: sec })}
              className={pillCls(settings.guessDurationSec === sec)}
            >
              {sec}s
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 pt-1 border-t-2 border-ink/15">
        <span className="inline-flex items-center gap-1.5 font-display font-bold text-sm">
          <Bot className="w-4 h-4" /> {t.fillBots}
        </span>
        <button
          type="button"
          disabled={!isHost}
          onClick={() => {
            const nextEnabled = !settings.botsEnabled;
            const nextCount = nextEnabled ? Math.max(1, settings.botCount || Math.max(1, 3 - humanCount)) : settings.botCount;
            socketService.updateSettings({ botsEnabled: nextEnabled, botCount: Math.min(maxBots, nextCount) });
          }}
          className={pillCls(settings.botsEnabled)}
        >
          {settings.botsEnabled ? t.on : t.off}
        </button>
      </div>

      {settings.botsEnabled && (
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold uppercase text-soil-dark">{t.botCount}</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={!isHost || settings.botCount <= 0}
              onClick={() => socketService.updateSettings({ botCount: Math.max(0, settings.botCount - 1) })}
              className={pillCls(false)}
            >
              -
            </button>
            <span className="font-mono font-bold w-6 text-center">{settings.botCount}</span>
            <button
              type="button"
              disabled={!isHost || settings.botCount >= maxBots}
              onClick={() => socketService.updateSettings({ botCount: Math.min(maxBots, settings.botCount + 1) })}
              className={pillCls(false)}
            >
              +
            </button>
          </div>
        </div>
      )}
    </Card>
  );
}
