export type ThemeMode = 'dark' | 'light' | 'system';

export interface GlassColorTokens {
  background: string;
  backgroundElevated: string;
  glassSurface: string;
  glassSurfaceHover: string;
  glassBorder: string;
  glassBorderStrong: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  accent: string;
  accentSecondary: string;
  success: string;
  warning: string;
  danger: string;
  divider: string;
}

export interface GlassTheme {
  mode: 'dark' | 'light';
  colors: GlassColorTokens;
  blur: {
    enabled: boolean;
    intensity: number; // 0 to 100
    tint: 'dark' | 'light' | 'default';
  };
  radius: {
    sm: number;
    md: number;
    lg: number;
    xl: number;
    full: number;
  };
  spacing: {
    xs: number;
    sm: number;
    md: number;
    lg: number;
    xl: number;
    xxl: number;
  };
}
