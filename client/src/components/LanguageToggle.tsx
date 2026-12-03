import { Languages } from 'lucide-react';
import { useLanguageStore } from '../stores/languageStore';

export function LanguageToggle() {
  const lang = useLanguageStore((s) => s.lang);
  const toggleLang = useLanguageStore((s) => s.toggleLang);

  return (
    <button
      type="button"
      onClick={toggleLang}
      aria-label={lang === 'en' ? 'Switch to Bangla' : 'Switch to English'}
      className="min-w-[44px] min-h-[44px] px-2.5 inline-flex items-center justify-center gap-1.5 rounded-xl border-[3px] border-ink bg-parchment shadow-cartoon font-display font-bold text-xs sm:text-sm cursor-pointer hover:bg-sun-gold/40"
    >
      <Languages className="w-4 h-4 shrink-0" />
      <span>{lang === 'en' ? 'বাংলা' : 'EN'}</span>
    </button>
  );
}
