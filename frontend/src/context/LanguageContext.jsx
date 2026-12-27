import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { translations } from '../i18n/translations.js';

const STORAGE_KEY = 'rds_language';

const LanguageContext = createContext({
  language: 'en',
  setLanguage: () => {},
  t: (key) => key,
});

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved === 'hinglish' ? 'hinglish' : 'en';
    } catch {
      return 'en';
    }
  });

  const setLanguage = useCallback((nextLang) => {
    const normalized = nextLang === 'hinglish' ? 'hinglish' : 'en';
    setLanguageState(normalized);
    try {
      localStorage.setItem(STORAGE_KEY, normalized);
    } catch {
      // Ignore storage failures in private browsing
    }
  }, []);

  const t = useCallback(
    (key, vars = {}) => {
      const dict = translations[language] || translations.en;
      let text = dict[key] ?? translations.en[key] ?? key;
      for (const [varKey, varVal] of Object.entries(vars)) {
        text = text.replaceAll(`{${varKey}}`, String(varVal ?? ''));
      }
      return text;
    },
    [language]
  );

  const value = useMemo(
    () => ({ language, setLanguage, t }),
    [language, setLanguage, t]
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
