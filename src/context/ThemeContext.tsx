import React, { createContext, useContext, useState, useMemo, useEffect, useRef, ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import { GlassTheme, ThemeMode } from '../types/theme';
import { darkTheme, lightTheme } from '../constants/theme';
import { saveThemePreferences, loadThemePreferences } from '../services/storageService';

interface ThemeContextType {
  theme: GlassTheme;
  themeMode: ThemeMode;
  setThemeMode: (mode: ThemeMode) => void;
  isDark: boolean;
  lowPerformanceFallback: boolean;
  setLowPerformanceFallback: (fallback: boolean) => void;
  reduceMotion: boolean;
  setReduceMotion: (reduce: boolean) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const systemScheme = useColorScheme();
  const [themeMode, setThemeModeState] = useState<ThemeMode>('dark');
  const [lowPerformanceFallback, setLowPerformanceFallbackState] = useState<boolean>(false);
  const [reduceMotion, setReduceMotionState] = useState<boolean>(false);
  const prefsRef = useRef({ themeMode: 'dark' as ThemeMode, lowPerformanceFallback: false, reduceMotion: false });

  // Load preferences from persistent storage on mount
  useEffect(() => {
    (async () => {
      const prefs = await loadThemePreferences();
      if (prefs) {
        const nextMode = prefs.themeMode || 'dark';
        const nextFallback = prefs.lowPerformanceFallback ?? false;
        const nextReduce = prefs.reduceMotion ?? false;
        prefsRef.current = {
          themeMode: nextMode,
          lowPerformanceFallback: nextFallback,
          reduceMotion: nextReduce,
        };
        setThemeModeState(nextMode);
        setLowPerformanceFallbackState(nextFallback);
        setReduceMotionState(nextReduce);
      }
    })();
  }, []);

  // Save changes using latest ref so rapid toggles do not overwrite each other
  const setThemeMode = (mode: ThemeMode) => {
    prefsRef.current = { ...prefsRef.current, themeMode: mode };
    setThemeModeState(mode);
    void saveThemePreferences(prefsRef.current);
  };

  const setLowPerformanceFallback = (fallback: boolean) => {
    prefsRef.current = { ...prefsRef.current, lowPerformanceFallback: fallback };
    setLowPerformanceFallbackState(fallback);
    void saveThemePreferences(prefsRef.current);
  };

  const setReduceMotion = (reduce: boolean) => {
    prefsRef.current = { ...prefsRef.current, reduceMotion: reduce };
    setReduceMotionState(reduce);
    void saveThemePreferences(prefsRef.current);
  };

  const isDark = useMemo(() => {
    if (themeMode === 'system') {
      return systemScheme === 'dark';
    }
    return themeMode === 'dark';
  }, [themeMode, systemScheme]);

  const theme: GlassTheme = useMemo(() => {
    const baseTheme = isDark ? { ...darkTheme } : { ...lightTheme };
    if (lowPerformanceFallback) {
      baseTheme.blur = {
        ...baseTheme.blur,
        enabled: false,
      };
    }
    return baseTheme;
  }, [isDark, lowPerformanceFallback]);

  return (
    <ThemeContext.Provider
      value={{
        theme,
        themeMode,
        setThemeMode,
        isDark,
        lowPerformanceFallback,
        setLowPerformanceFallback,
        reduceMotion,
        setReduceMotion,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useGlassTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useGlassTheme must be used within a ThemeProvider');
  }
  return context;
};
