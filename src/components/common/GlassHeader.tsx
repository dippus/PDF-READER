import React, { ReactNode } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { ChevronLeft } from 'lucide-react-native';
import { useGlassTheme } from '../../context/ThemeContext';
import { GlassSurface } from './GlassSurface';

interface GlassHeaderProps {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  leftElement?: ReactNode;
  rightActions?: ReactNode;
}

export const GlassHeader = ({
  title,
  subtitle,
  onBack,
  leftElement,
  rightActions,
}: GlassHeaderProps) => {
  const { theme } = useGlassTheme();

  return (
    <GlassSurface
      borderRadius={0}
      borderWidth={0}
      intensity={45}
      style={[
        styles.container,
        {
          borderBottomWidth: 1,
          borderBottomColor: theme.colors.divider,
        },
      ]}
    >
      <View style={styles.content}>
        <View style={styles.left}>
          {onBack && (
            <TouchableOpacity
              onPress={onBack}
              style={[
                styles.iconButton,
                {
                  backgroundColor: theme.colors.glassSurfaceHover,
                  borderColor: theme.colors.glassBorder,
                },
              ]}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            >
              <ChevronLeft size={22} color={theme.colors.textPrimary} />
            </TouchableOpacity>
          )}
          {leftElement && <View style={styles.leftElementWrapper}>{leftElement}</View>}
          <View style={styles.titleContainer}>
            <Text
              style={[styles.title, { color: theme.colors.textPrimary }]}
              numberOfLines={1}
            >
              {title}
            </Text>
            {subtitle && (
              <Text
                style={[styles.subtitle, { color: theme.colors.textSecondary }]}
                numberOfLines={1}
              >
                {subtitle}
              </Text>
            )}
          </View>
        </View>

        {rightActions && <View style={styles.right}>{rightActions}</View>}
      </View>
    </GlassSurface>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingTop: 7,
    paddingBottom: 8,
    paddingHorizontal: 16,
    zIndex: 10,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconButton: {
    width: 38,
    height: 38,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  leftElementWrapper: {
    marginRight: 12,
  },
  titleContainer: {
    flex: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 11,
    marginTop: 1,
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
});
