import React, { ReactNode } from 'react';
import { StyleSheet, View, ViewStyle, StyleProp, Platform } from 'react-native';
import { BlurView } from 'expo-blur';
import { useGlassTheme } from '../../context/ThemeContext';

interface GlassSurfaceProps {
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
  intensity?: number;
  borderRadius?: number;
  borderWidth?: number;
  elevated?: boolean;
  highlighted?: boolean;
}

export const GlassSurface = ({
  children,
  style,
  intensity,
  borderRadius,
  borderWidth = 1,
  elevated = false,
  highlighted = false,
}: GlassSurfaceProps) => {
  const { theme, lowPerformanceFallback } = useGlassTheme();

  const radius = borderRadius !== undefined ? borderRadius : theme.radius.lg;
  const blurIntensity = intensity !== undefined ? intensity : theme.blur.intensity;

  const containerStyle: ViewStyle = {
    borderRadius: radius,
    borderWidth,
    borderColor: highlighted ? theme.colors.glassBorderStrong : theme.colors.glassBorder,
    backgroundColor: lowPerformanceFallback || !theme.blur.enabled
      ? elevated ? theme.colors.backgroundElevated : theme.colors.glassSurfaceHover
      : theme.colors.glassSurface,
    overflow: 'hidden',
  };

  // On Web or if blur is disabled / low performance, render optimized View
  if (Platform.OS === 'web' || lowPerformanceFallback || !theme.blur.enabled) {
    return (
      <View
        style={[
          containerStyle,
          Platform.OS === 'web' && {
            // Native web glassmorphic backdrop filter
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
          } as any,
          style,
        ]}
      >
        {children}
      </View>
    );
  }

  return (
    <View style={[containerStyle, style]}>
      <BlurView
        intensity={blurIntensity}
        tint={theme.blur.tint}
        style={StyleSheet.absoluteFill}
      />
      {children}
    </View>
  );
};
