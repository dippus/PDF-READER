import { GlassColorTokens, GlassTheme } from '../types/theme';

export const darkColors: GlassColorTokens = {
  background: '#090D16',
  backgroundElevated: '#111827',
  glassSurface: 'rgba(255, 255, 255, 0.07)',
  glassSurfaceHover: 'rgba(255, 255, 255, 0.12)',
  glassBorder: 'rgba(255, 255, 255, 0.15)',
  glassBorderStrong: 'rgba(255, 255, 255, 0.30)',
  textPrimary: '#F8FAFC',
  textSecondary: '#94A3B8',
  textMuted: '#64748B',
  accent: '#38BDF8',
  accentSecondary: '#A78BFA',
  success: '#34D399',
  warning: '#FBBF24',
  danger: '#F87171',
  divider: 'rgba(255, 255, 255, 0.08)',
};

export const lightColors: GlassColorTokens = {
  background: '#EDF2F7',
  backgroundElevated: '#FFFFFF',
  glassSurface: 'rgba(255, 255, 255, 0.65)',
  glassSurfaceHover: 'rgba(255, 255, 255, 0.85)',
  glassBorder: 'rgba(255, 255, 255, 0.75)',
  glassBorderStrong: 'rgba(148, 163, 184, 0.35)',
  textPrimary: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#94A3B8',
  accent: '#0284C7',
  accentSecondary: '#7C3AED',
  success: '#059669',
  warning: '#D97706',
  danger: '#DC2626',
  divider: 'rgba(148, 163, 184, 0.15)',
};

const commonDimensions = {
  radius: {
    sm: 8,
    md: 14,
    lg: 20,
    xl: 24,
    full: 9999,
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 14,
    lg: 20,
    xl: 26,
    xxl: 36,
  },
};

export const darkTheme: GlassTheme = {
  mode: 'dark',
  colors: darkColors,
  blur: {
    enabled: true,
    intensity: 45,
    tint: 'dark',
  },
  ...commonDimensions,
};

export const lightTheme: GlassTheme = {
  mode: 'light',
  colors: lightColors,
  blur: {
    enabled: true,
    intensity: 35,
    tint: 'light',
  },
  ...commonDimensions,
};
