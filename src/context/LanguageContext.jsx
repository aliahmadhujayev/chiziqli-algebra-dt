import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import uz from '../locales/uz';
import ru from '../locales/ru';
import en from '../locales/en';

const LOCALES = { uz, ru, en };
const LANG_STORAGE_KEY = 'chiziqli-algebra-lang';

function getInitialLang() {
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved && LOCALES[saved]) return saved;
  } catch {
    // ignore storage errors
  }
  return 'uz';
}

const LanguageContext = createContext({
  lang: 'uz',
  setLang: () => {},
  t: (path) => path,
  dict: uz,
});

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(getInitialLang);

  useEffect(() => {
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // ignore storage errors
    }
    if (typeof document !== 'undefined') {
      document.documentElement.lang = lang;
    }
  }, [lang]);

  const value = useMemo(() => {
    const dict = LOCALES[lang] || uz;
    const t = (path, fallback) => {
      const parts = String(path).split('.');
      let cur = dict;
      for (const p of parts) {
        if (cur && Object.prototype.hasOwnProperty.call(cur, p)) {
          cur = cur[p];
        } else {
          cur = undefined;
          break;
        }
      }
      if (cur !== undefined) return cur;

      // Fallback to Uzbek dictionary before returning key
      let fb = uz;
      for (const p of parts) {
        if (fb && Object.prototype.hasOwnProperty.call(fb, p)) {
          fb = fb[p];
        } else {
          return fallback ?? path;
        }
      }
      return fb ?? fallback ?? path;
    };

    return { lang, setLang, t, dict };
  }, [lang]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  return useContext(LanguageContext);
}
