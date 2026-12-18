import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { X, CheckSquare, Trash2, Share2 } from 'lucide-react-native';
import { useGlassTheme } from '../../context/ThemeContext';
import { GlassSurface } from '../common/GlassSurface';

interface SelectionBarProps {
  selectedCount: number;
  totalCount: number;
  onSelectAll: () => void;
  onClear: () => void;
  onDelete: () => void;
  onShare: () => void;
}

export const SelectionBar = ({
  selectedCount,
  totalCount,
  onSelectAll,
  onClear,
  onDelete,
  onShare,
}: SelectionBarProps) => {
  const { theme } = useGlassTheme();

  return (
    <View style={styles.container}>
      <GlassSurface
        borderRadius={theme.radius.xl}
        borderWidth={1}
        style={styles.surface}
        intensity={50}
        elevated
      >
        <TouchableOpacity
          onPress={onClear}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          style={styles.clearBtn}
        >
          <X size={18} color={theme.colors.textPrimary} />
        </TouchableOpacity>

        <Text style={[styles.countText, { color: theme.colors.textPrimary }]}>
          {selectedCount} selected
        </Text>

        <View style={styles.actions}>
          <TouchableOpacity
            onPress={selectedCount === totalCount && totalCount > 0 ? onClear : onSelectAll}
            style={styles.actionBtn}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <CheckSquare size={18} color={theme.colors.accent} />
            <Text style={[styles.actionLabel, { color: theme.colors.accent }]}>
              {selectedCount === totalCount && totalCount > 0 ? 'Deselect All' : 'Select All'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={onShare}
            style={styles.iconAction}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Share2 size={18} color={theme.colors.textPrimary} />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={onDelete}
            style={[styles.iconAction, { backgroundColor: theme.colors.danger + '22' }]}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Trash2 size={18} color={theme.colors.danger} />
          </TouchableOpacity>
        </View>
      </GlassSurface>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 16,
    marginVertical: 8,
  },
  surface: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  clearBtn: {
    padding: 4,
    marginRight: 8,
  },
  countText: {
    fontSize: 14,
    fontWeight: '700',
    flex: 1,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  actionLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  iconAction: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
