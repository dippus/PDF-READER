import React, { ReactNode } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useGlassTheme } from '../../context/ThemeContext';

interface GlassBackgroundProps {
  children: ReactNode;
}

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

export const GlassBackground = ({ children }: GlassBackgroundProps) => {
  const { theme, isDark } = useGlassTheme();

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Ambient Glow Orb 1 - Top Right (Electric Azure & Cyan) */}
      <View style={[styles.orb, styles.orbTopRight]} pointerEvents="none">
        <LinearGradient
          colors={
            isDark
              ? ['rgba(14, 165, 233, 0.35)', 'rgba(59, 130, 246, 0.15)', 'transparent']
              : ['rgba(14, 165, 233, 0.22)', 'rgba(59, 130, 246, 0.08)', 'transparent']
          }
          style={styles.gradientOrb}
          start={{ x: 0.3, y: 0.1 }}
          end={{ x: 1, y: 1 }}
        />
      </View>

      {/* Ambient Glow Orb 2 - Center Left (Vibrant Violet & Fuchsia) */}
      <View style={[styles.orb, styles.orbCenterLeft]} pointerEvents="none">
        <LinearGradient
          colors={
            isDark
              ? ['rgba(168, 85, 247, 0.30)', 'rgba(236, 72, 153, 0.12)', 'transparent']
              : ['rgba(168, 85, 247, 0.18)', 'rgba(236, 72, 153, 0.06)', 'transparent']
          }
          style={styles.gradientOrb}
          start={{ x: 0.1, y: 0.2 }}
          end={{ x: 0.9, y: 0.9 }}
        />
      </View>

      {/* Ambient Glow Orb 3 - Bottom Right (Emerald Mint & Neon Aqua) */}
      <View style={[styles.orb, styles.orbBottomRight]} pointerEvents="none">
        <LinearGradient
          colors={
            isDark
              ? ['rgba(16, 185, 129, 0.26)', 'rgba(6, 182, 212, 0.10)', 'transparent']
              : ['rgba(16, 185, 129, 0.16)', 'rgba(6, 182, 212, 0.05)', 'transparent']
          }
          style={styles.gradientOrb}
          start={{ x: 0.4, y: 0.2 }}
          end={{ x: 1, y: 1 }}
        />
      </View>

      {/* Ambient Glow Orb 4 - Subtle Warm Accent (Sunset Amber) */}
      <View style={[styles.orb, styles.orbCenterRight]} pointerEvents="none">
        <LinearGradient
          colors={
            isDark
              ? ['rgba(245, 158, 11, 0.12)', 'rgba(244, 63, 94, 0.04)', 'transparent']
              : ['rgba(245, 158, 11, 0.08)', 'rgba(244, 63, 94, 0.02)', 'transparent']
          }
          style={styles.gradientOrb}
          start={{ x: 0.8, y: 0.2 }}
          end={{ x: 0.2, y: 0.8 }}
        />
      </View>

      {/* Foreground Application Content */}
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    overflow: 'hidden',
  },
  orb: {
    position: 'absolute',
    width: SCREEN_WIDTH * 1.05,
    height: SCREEN_WIDTH * 1.05,
    borderRadius: (SCREEN_WIDTH * 1.05) / 2,
    overflow: 'hidden',
  },
  orbTopRight: {
    top: -SCREEN_WIDTH * 0.28,
    right: -SCREEN_WIDTH * 0.28,
  },
  orbCenterLeft: {
    top: SCREEN_HEIGHT * 0.28,
    left: -SCREEN_WIDTH * 0.35,
  },
  orbBottomRight: {
    bottom: -SCREEN_WIDTH * 0.22,
    right: -SCREEN_WIDTH * 0.22,
  },
  orbCenterRight: {
    top: SCREEN_HEIGHT * 0.50,
    right: -SCREEN_WIDTH * 0.40,
    width: SCREEN_WIDTH * 0.85,
    height: SCREEN_WIDTH * 0.85,
    borderRadius: (SCREEN_WIDTH * 0.85) / 2,
  },
  gradientOrb: {
    width: '100%',
    height: '100%',
  },
});
