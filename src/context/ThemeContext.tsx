import React, { createContext, useContext, useState, useMemo, useEffect, ReactNode } from 'react';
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
  const [isLoaded, setIsLoaded] = useState<boolean>(false);

  // Load preferences from persistent storage on mount
  useEffect(() => {
    (async () => {
      const prefs = await loadThemePreferences();
      if (prefs) {
        if (prefs.themeMode) setThemeModeState(prefs.themeMode);
        if (prefs.lowPerformanceFallback !== undefined) setLowPerformanceFallbackState(prefs.lowPerformanceFallback);
        if (prefs.reduceMotion !== undefined) setReduceMotionState(prefs.reduceMotion);
      }
      setIsLoaded(true);
    })();
  }, []);

  // Save changes
  const setThemeMode = (mode: ThemeMode) => {
    setThemeModeState(mode);
    saveThemePreferences({
      themeMode: mode,
      lowPerformanceFallback,
      reduceMotion,
    });
  };

  const setLowPerformanceFallback = (fallback: boolean) => {
    setLowPerformanceFallbackState(fallback);
    saveThemePreferences({
      themeMode,
      lowPerformanceFallback: fallback,
      reduceMotion,
    });
  };

  const setReduceMotion = (reduce: boolean) => {
    setReduceMotionState(reduce);
    saveThemePreferences({
      themeMode,
      lowPerformanceFallback,
      reduceMotion: reduce,
    });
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
