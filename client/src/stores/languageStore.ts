import { create } from 'zustand';

export type AppLanguage = 'en' | 'bn';
const LANG_KEY = 'tokka_lang';

function loadInitialLang(): AppLanguage {
  try {
    return typeof localStorage !== 'undefined' && localStorage.getItem(LANG_KEY) === 'bn' ? 'bn' : 'en';
  } catch {
    return 'en';
  }
}

interface LanguageState {
  lang: AppLanguage;
  setLang: (lang: AppLanguage) => void;
  toggleLang: () => void;
}

export const useLanguageStore = create<LanguageState>((set, get) => ({
  lang: loadInitialLang(),
  setLang: (lang) => {
    try {
      if (typeof localStorage !== 'undefined') localStorage.setItem(LANG_KEY, lang);
    } catch {
      // Ignore storage errors
    }
    set({ lang });
  },
  toggleLang: () => {
    get().setLang(get().lang === 'en' ? 'bn' : 'en');
  },
}));
