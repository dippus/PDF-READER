import React from 'react';
import { View, TextInput, StyleSheet, TouchableOpacity, Text } from 'react-native';
import { Search, ChevronUp, ChevronDown, X } from 'lucide-react-native';
import { useGlassTheme } from '../../../context/ThemeContext';
import { GlassSurface } from '../../common/GlassSurface';

interface PDFSearchOverlayProps {
  visible: boolean;
  searchQuery: string;
  onChangeQuery: (query: string) => void;
  currentMatch: number;
  totalMatches: number;
  onNextMatch: () => void;
  onPrevMatch: () => void;
  onClose: () => void;
}

export const PDFSearchOverlay = ({
  visible,
  searchQuery,
  onChangeQuery,
  currentMatch,
  totalMatches,
  onNextMatch,
  onPrevMatch,
  onClose,
}: PDFSearchOverlayProps) => {
  const { theme } = useGlassTheme();

  if (!visible) return null;

  return (
    <View style={styles.container}>
      <GlassSurface
        borderRadius={theme.radius.xl}
        borderWidth={1}
        style={styles.surface}
        intensity={60}
        elevated
      >
        <Search size={18} color={theme.colors.textSecondary} style={{ marginRight: 8 }} />
        <TextInput
          value={searchQuery}
          onChangeText={onChangeQuery}
          placeholder="Search in document..."
          placeholderTextColor={theme.colors.textMuted}
          style={[styles.input, { color: theme.colors.textPrimary }]}
          autoFocus
        />

        {searchQuery.length > 0 && (
          <Text style={[styles.matchText, { color: theme.colors.textSecondary }]}>
            {totalMatches > 0 ? `${currentMatch}/${totalMatches}` : '0 results'}
          </Text>
        )}

        <View style={styles.actionGroup}>
          <TouchableOpacity
            onPress={onPrevMatch}
            disabled={totalMatches === 0}
            style={styles.navBtn}
          >
            <ChevronUp
              size={18}
              color={totalMatches > 0 ? theme.colors.textPrimary : theme.colors.textMuted}
            />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={onNextMatch}
            disabled={totalMatches === 0}
            style={styles.navBtn}
          >
            <ChevronDown
              size={18}
              color={totalMatches > 0 ? theme.colors.textPrimary : theme.colors.textMuted}
            />
          </TouchableOpacity>

          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <X size={18} color={theme.colors.textSecondary} />
          </TouchableOpacity>
        </View>
      </GlassSurface>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 60,
    left: 16,
    right: 16,
    zIndex: 90,
  },
  surface: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    height: 48,
  },
  input: {
    flex: 1,
    height: '100%',
    fontSize: 14,
  },
  matchText: {
    fontSize: 12,
    marginRight: 8,
  },
  actionGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  navBtn: {
    padding: 6,
  },
  closeBtn: {
    padding: 6,
    marginLeft: 4,
  },
});
