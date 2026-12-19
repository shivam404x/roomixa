import { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext();

function resolveSystemTheme() {
  if (typeof window === 'undefined') return 'light';
  return window.matchMedia?.('(prefers-color-scheme: dark)')?.matches ? 'dark' : 'light';
}

export function ThemeProvider({ children }) {
  const [themeMode, setThemeMode] = useState(() => {
    const saved = localStorage.getItem('flatmate_theme');
    if (saved === 'dark' || saved === 'light' || saved === 'system') return saved;
    return 'light';
  });

  const [language, setLanguage] = useState(() => {
    const saved = localStorage.getItem('roomixa_lang');
    return saved === 'Hindi' ? 'Hindi' : 'English';
  });

  const theme = themeMode === 'system' ? resolveSystemTheme() : themeMode;

  useEffect(() => {
    const apply = () => {
      const effective = themeMode === 'system' ? resolveSystemTheme() : themeMode;
      document.documentElement.classList.toggle('dark', effective === 'dark');
    };
    apply();
    localStorage.setItem('flatmate_theme', themeMode);

    if (themeMode !== 'system') return undefined;
    const mq = window.matchMedia?.('(prefers-color-scheme: dark)');
    mq?.addEventListener?.('change', apply);
    return () => mq?.removeEventListener?.('change', apply);
  }, [themeMode]);

  useEffect(() => {
    localStorage.setItem('roomixa_lang', language);
  }, [language]);

  const setTheme = (next) => {
    if (next === 'dark' || next === 'light' || next === 'system') {
      setThemeMode(next);
    }
  };

  const toggleTheme = () => setThemeMode((prev) => (prev === 'dark' ? 'light' : 'dark'));

  return (
    <ThemeContext.Provider
      value={{ theme, themeMode, setTheme, toggleTheme, language, setLanguage }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
