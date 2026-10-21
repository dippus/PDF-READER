import React from 'react';
import { Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useGlassTheme } from '../../context/ThemeContext';
import { GlassSurface } from './GlassSurface';

interface FilterChipProps {
  label: string;
  isSelected: boolean;
  onPress: () => void;
  count?: number;
  badgeColor?: string;
}

export const FilterChip = ({
  label,
  isSelected,
  onPress,
  count,
  badgeColor,
}: FilterChipProps) => {
  const { theme } = useGlassTheme();

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.7} style={styles.container}>
      <GlassSurface
        borderRadius={theme.radius.full}
        borderWidth={1}
        style={[
          styles.surface,
          {
            borderColor: isSelected ? theme.colors.accent : theme.colors.glassBorder,
            backgroundColor: isSelected
              ? theme.colors.accent + '28' // 16% accent tint
              : theme.colors.glassSurface,
          },
        ]}
      >
        {badgeColor && (
          <GlassSurface
            borderRadius={4}
            borderWidth={0}
            style={[styles.dot, { backgroundColor: badgeColor }]}
          />
        )}
        <Text
          style={[
            styles.text,
            {
              color: isSelected ? theme.colors.accent : theme.colors.textSecondary,
              fontWeight: isSelected ? '700' : '500',
            },
          ]}
        >
          {label}
        </Text>
        {count !== undefined && (
          <Text
            style={[
              styles.count,
              {
                color: isSelected ? theme.colors.accent : theme.colors.textMuted,
              },
            ]}
          >
            {count}
          </Text>
        )}
      </GlassSurface>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    marginRight: 8,
  },
  surface: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 7,
    paddingHorizontal: 14,
    gap: 6,
  },
  dot: {
    width: 7,
    height: 7,
  },
  text: {
    fontSize: 13,
  },
  count: {
    fontSize: 11,
    marginLeft: 2,
  },
});
