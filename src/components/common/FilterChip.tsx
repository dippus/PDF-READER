import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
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
          isSelected && {
            borderColor: theme.colors.accent,
            backgroundColor: theme.colors.accent + '24',
          },
        ]}
        intensity={isSelected ? 45 : 30}
        highlighted={isSelected}
      >
        {badgeColor && (
          <View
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
    marginRight: 7,
  },
  surface: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 12,
    gap: 5,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  text: {
    fontSize: 13,
  },
  count: {
    fontSize: 11,
    marginLeft: 2,
  },
});
