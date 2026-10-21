import React, { ReactNode } from 'react';
import { StyleSheet, View, ViewStyle, StyleProp, Platform } from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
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
  const { theme, isDark, lowPerformanceFallback } = useGlassTheme();

  const radius = borderRadius !== undefined ? borderRadius : theme.radius.lg;
  const blurIntensity = intensity !== undefined ? intensity : theme.blur.intensity;

  const borderColor = highlighted
    ? theme.colors.glassBorderStrong
    : elevated
    ? (isDark ? 'rgba(255, 255, 255, 0.22)' : 'rgba(255, 255, 255, 0.85)')
    : theme.colors.glassBorder;

  const shadowStyle: ViewStyle = elevated
    ? {
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: isDark ? 0.38 : 0.10,
        shadowRadius: 18,
        elevation: 8,
      }
    : {
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: isDark ? 0.22 : 0.06,
        shadowRadius: 10,
        elevation: 3,
      };

  const containerStyle: ViewStyle = {
    borderRadius: radius,
    borderWidth,
    borderColor,
    overflow: 'hidden',
    ...shadowStyle,
  };

  // Fallback for Web or low performance mode
  if (Platform.OS === 'web' || lowPerformanceFallback || !theme.blur.enabled) {
    return (
      <View
        style={[
          containerStyle,
          {
            backgroundColor: elevated
              ? theme.colors.backgroundElevated
              : theme.colors.glassSurfaceHover,
          },
          Platform.OS === 'web' && ({
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
          } as any),
          style,
        ]}
      >
        {/* Specular Highlight */}
        <LinearGradient
          colors={
            isDark
              ? ['rgba(255, 255, 255, 0.12)', 'rgba(255, 255, 255, 0.0)']
              : ['rgba(255, 255, 255, 0.40)', 'rgba(255, 255, 255, 0.0)']
          }
          style={styles.specular}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
        />
        {children}
      </View>
    );
  }

  return (
    <View style={[containerStyle, style]}>
      {/* 1. Underlying Frosted Blur Layer */}
      <BlurView
        intensity={blurIntensity}
        tint={theme.blur.tint}
        style={StyleSheet.absoluteFill}
      />

      {/* 2. Glass Face Diagonal Gradient Reflection */}
      <LinearGradient
        colors={
          isDark
            ? elevated
              ? ['rgba(255, 255, 255, 0.14)', 'rgba(255, 255, 255, 0.03)']
              : ['rgba(255, 255, 255, 0.09)', 'rgba(255, 255, 255, 0.02)']
            : elevated
              ? ['rgba(255, 255, 255, 0.88)', 'rgba(255, 255, 255, 0.65)']
              : ['rgba(255, 255, 255, 0.75)', 'rgba(255, 255, 255, 0.48)']
        }
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      {/* 3. Top Specular Glass Reflection Edge */}
      <LinearGradient
        colors={
          isDark
            ? ['rgba(255, 255, 255, 0.28)', 'rgba(255, 255, 255, 0.0)']
            : ['rgba(255, 255, 255, 0.85)', 'rgba(255, 255, 255, 0.0)']
        }
        style={styles.specular}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
      />

      {/* 4. Glass Surface Content */}
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  specular: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 18,
    pointerEvents: 'none',
  },
});
