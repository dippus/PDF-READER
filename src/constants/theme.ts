import { GlassColorTokens, GlassTheme } from '../types/theme';

export const darkColors: GlassColorTokens = {
  background: '#08111F',
  backgroundElevated: '#101D31',
  glassSurface: 'rgba(23, 42, 68, 0.66)',
  glassSurfaceHover: 'rgba(32, 58, 92, 0.75)',
  glassBorder: 'rgba(220, 235, 255, 0.18)',
  glassBorderStrong: 'rgba(220, 235, 255, 0.32)',
  textPrimary: '#F4F7FF',
  textSecondary: '#B6C3D8',
  textMuted: '#7A8C9E',
  accent: '#68A7FF',
  accentSecondary: '#A58BFF',
  success: '#54D6A0',
  warning: '#FFC66D',
  danger: '#FF6978',
  divider: 'rgba(190, 210, 240, 0.16)',
};

export const lightColors: GlassColorTokens = {
  background: '#F3F6FC',
  backgroundElevated: '#FFFFFF',
  glassSurface: 'rgba(255, 255, 255, 0.75)',
  glassSurfaceHover: 'rgba(255, 255, 255, 0.88)',
  glassBorder: 'rgba(65, 91, 130, 0.14)',
  glassBorderStrong: 'rgba(65, 91, 130, 0.28)',
  textPrimary: '#172033',
  textSecondary: '#59677D',
  textMuted: '#8D9CB0',
  accent: '#1769E8',
  accentSecondary: '#7056D8',
  success: '#16865C',
  warning: '#9A5A00',
  danger: '#C92C42',
  divider: 'rgba(40, 55, 80, 0.12)',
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
