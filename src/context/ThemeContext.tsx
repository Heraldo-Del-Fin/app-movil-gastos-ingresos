import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { useColorScheme } from 'react-native';
import { DARK_COLORS, LIGHT_COLORS, ThemeColors } from '../constants/theme';
import { executeFirst, executeRun } from '../database/database';

export type ThemeMode = 'dark' | 'light' | 'system';

interface ThemeContextValue {
  theme: ThemeMode;
  resolvedTheme: 'dark' | 'light';
  colors: ThemeColors;
  isDark: boolean;
  setTheme: (mode: ThemeMode) => Promise<void>;
}

const THEME_META_KEY = 'theme_mode';

const ThemeContext = createContext<ThemeContextValue>({
  theme: 'dark',
  resolvedTheme: 'dark',
  colors: DARK_COLORS,
  isDark: true,
  setTheme: async () => {},
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemColorScheme = useColorScheme();
  const [theme, setThemeState] = useState<ThemeMode>('dark');
  const [loaded, setLoaded] = useState(false);

  // Cargar preferencia persistida
  useEffect(() => {
    async function loadTheme() {
      try {
        const row = await executeFirst<{ value: string }>(
          `SELECT value FROM app_meta WHERE key = ? LIMIT 1`,
          [THEME_META_KEY]
        );
        if (row && (row.value === 'dark' || row.value === 'light' || row.value === 'system')) {
          setThemeState(row.value as ThemeMode);
        }
      } catch {
        // En caso de que la DB aún no esté lista, usa dark
      } finally {
        setLoaded(true);
      }
    }
    loadTheme();
  }, []);

  const setTheme = useCallback(async (mode: ThemeMode) => {
    setThemeState(mode);
    try {
      await executeRun(
        `INSERT OR REPLACE INTO app_meta (key, value) VALUES (?, ?)`,
        [THEME_META_KEY, mode]
      );
    } catch (e) {
      console.warn('Error guardando preferencia de tema:', e);
    }
  }, []);

  const resolvedTheme: 'dark' | 'light' = useMemo(() => {
    if (theme === 'system') {
      return systemColorScheme === 'light' ? 'light' : 'dark';
    }
    return theme;
  }, [theme, systemColorScheme]);

  const colors = useMemo(() => {
    return resolvedTheme === 'light' ? LIGHT_COLORS : DARK_COLORS;
  }, [resolvedTheme]);

  const value = useMemo(
    () => ({
      theme,
      resolvedTheme,
      colors,
      isDark: resolvedTheme === 'dark',
      setTheme,
    }),
    [theme, resolvedTheme, colors, setTheme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme debe usarse dentro de un ThemeProvider');
  }
  return context;
}
