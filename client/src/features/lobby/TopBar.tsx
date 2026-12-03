import { useState } from 'react';
import { HelpCircle, Settings } from 'lucide-react';
import { LanguageToggle } from '../../components/LanguageToggle';
import { VolumeControl } from '../../components/VolumeControl';
import { useT } from '../../i18n/translations';
import { audioEngine } from '../../services/audio';
import { HowToPlayModal } from '../../components/HowToPlayModal';
import { SettingsModal } from './SettingsModal';

export function TopBar() {
  const [rulesOpen, setRulesOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const t = useT();

  return (
    <>
      <header className="w-full max-w-4xl flex items-center justify-between gap-2">
        <div className="flex items-baseline gap-2">
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">{t.brandTitle}</h1>
          <span className="hidden sm:inline text-xs font-bold uppercase tracking-wider text-soil-dark">
            {t.brandSubtitle}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <LanguageToggle />
          <button
            type="button"
            onClick={() => setRulesOpen(true)}
            aria-label={t.rulesBtn}
            className="min-w-[44px] min-h-[44px] px-3 inline-flex items-center gap-1.5 rounded-xl border-[3px] border-ink bg-parchment shadow-cartoon font-display font-bold text-sm cursor-pointer transition-all hover:bg-sun-gold/40 active:translate-y-[2px] active:shadow-cartoon-pressed"
          >
            <HelpCircle className="w-4 h-4" />
            <span className="hidden sm:inline">{t.rulesBtn}</span>
          </button>
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            aria-label={t.settingsLabel}
            className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl border-[3px] border-ink bg-parchment shadow-cartoon cursor-pointer transition-all hover:bg-sun-gold/40 active:translate-y-[2px] active:shadow-cartoon-pressed"
          >
            <Settings className="w-4 h-4" />
          </button>
          <VolumeControl service={audioEngine} compact />
        </div>
      </header>
      <HowToPlayModal open={rulesOpen} onClose={() => setRulesOpen(false)} />
      <SettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </>
  );
}
