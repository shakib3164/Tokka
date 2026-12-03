import { useLanguageStore } from '../stores/languageStore';

export function LanguageToggle() {
  const lang = useLanguageStore((s) => s.lang);
  const toggleLang = useLanguageStore((s) => s.toggleLang);

  return (
    <button
      type="button"
      onClick={toggleLang}
      aria-label={lang === 'en' ? 'Switch to Bangla' : 'Switch to English'}
      className="min-w-[44px] min-h-[44px] px-3 inline-flex items-center justify-center rounded-xl border-[3px] border-ink bg-parchment shadow-cartoon font-display font-bold text-xs sm:text-sm cursor-pointer transition-all hover:bg-sun-gold/40 active:translate-y-[2px] active:shadow-cartoon-pressed"
    >
      <span>{lang === 'en' ? 'বাংলা' : 'EN'}</span>
    </button>
  );
}
