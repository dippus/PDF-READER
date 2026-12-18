import React, { ReactNode } from 'react';
import { View, StyleSheet, useWindowDimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useGlassTheme } from '../../context/ThemeContext';

interface GlassBackgroundProps {
  children: ReactNode;
}

export const GlassBackground = ({ children }: GlassBackgroundProps) => {
  const { theme, isDark } = useGlassTheme();
  const { width, height } = useWindowDimensions();

  const orbSize = width * 1.05;
  const smallOrbSize = width * 0.85;

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View
        style={[
          styles.orb,
          {
            width: orbSize,
            height: orbSize,
            borderRadius: orbSize / 2,
            top: -width * 0.28,
            right: -width * 0.28,
          },
        ]}
        pointerEvents="none"
      >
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

      <View
        style={[
          styles.orb,
          {
            width: orbSize,
            height: orbSize,
            borderRadius: orbSize / 2,
            top: height * 0.28,
            left: -width * 0.35,
          },
        ]}
        pointerEvents="none"
      >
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

      <View
        style={[
          styles.orb,
          {
            width: orbSize,
            height: orbSize,
            borderRadius: orbSize / 2,
            bottom: -width * 0.22,
            right: -width * 0.22,
          },
        ]}
        pointerEvents="none"
      >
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

      <View
        style={[
          styles.orb,
          {
            width: smallOrbSize,
            height: smallOrbSize,
            borderRadius: smallOrbSize / 2,
            top: height * 0.50,
            right: -width * 0.40,
          },
        ]}
        pointerEvents="none"
      >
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
    overflow: 'hidden',
  },
  gradientOrb: {
    width: '100%',
    height: '100%',
  },
});
