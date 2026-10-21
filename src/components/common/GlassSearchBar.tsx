import React from 'react';
import { View, TextInput, StyleSheet, TouchableOpacity } from 'react-native';
import { Search, X, SlidersHorizontal } from 'lucide-react-native';
import { useGlassTheme } from '../../context/ThemeContext';
import { GlassSurface } from './GlassSurface';

interface GlassSearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  onFilterPress?: () => void;
  showFilterButton?: boolean;
}

export const GlassSearchBar = ({
  value,
  onChangeText,
  placeholder = 'Search by filename or title...',
  onFilterPress,
  showFilterButton = true,
}: GlassSearchBarProps) => {
  const { theme } = useGlassTheme();

  return (
    <View style={styles.container}>
      <GlassSurface
        borderRadius={theme.radius.xl}
        style={styles.searchSurface}
        intensity={40}
      >
        <Search size={18} color={theme.colors.textSecondary} style={styles.icon} />
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={theme.colors.textMuted}
          style={[
            styles.input,
            {
              color: theme.colors.textPrimary,
            },
          ]}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="search"
        />
        {value.length > 0 && (
          <TouchableOpacity
            onPress={() => onChangeText('')}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            style={styles.clearBtn}
          >
            <X size={16} color={theme.colors.textSecondary} />
          </TouchableOpacity>
        )}
      </GlassSurface>

      {showFilterButton && onFilterPress && (
        <TouchableOpacity onPress={onFilterPress} activeOpacity={0.8}>
          <GlassSurface
            borderRadius={theme.radius.xl}
            style={styles.filterBtn}
            intensity={40}
          >
            <SlidersHorizontal size={18} color={theme.colors.accent} />
          </GlassSurface>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginHorizontal: 16,
    marginTop: 6,
    marginBottom: 8,
  },
  searchSurface: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    height: 46,
  },
  icon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    height: '100%',
    fontSize: 14,
  },
  clearBtn: {
    padding: 4,
  },
  filterBtn: {
    width: 46,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
