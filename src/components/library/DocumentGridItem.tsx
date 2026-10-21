import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import {
  MoreVertical,
  Star,
  Lock,
  CheckCircle2,
  Circle,
  BookOpen,
  FileText,
} from 'lucide-react-native';
import { DocumentRecord } from '../../types/document';
import { useGlassTheme } from '../../context/ThemeContext';
import { FORMAT_REGISTRY } from '../../constants/formats';
import { GlassSurface } from '../common/GlassSurface';

interface DocumentGridItemProps {
  document: DocumentRecord;
  onPress: () => void;
  onLongPress: () => void;
  onMenuPress: () => void;
  onToggleFavourite: () => void;
  isSelectionMode: boolean;
  isSelected: boolean;
  onToggleSelect: () => void;
}

const formatSize = (bytes: number): string => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

export const DocumentGridItem = ({
  document,
  onPress,
  onLongPress,
  onMenuPress,
  onToggleFavourite,
  isSelectionMode,
  isSelected,
  onToggleSelect,
}: DocumentGridItemProps) => {
  const { theme, isDark } = useGlassTheme();
  const format = FORMAT_REGISTRY[document.type] || FORMAT_REGISTRY.pdf;

  // Calculate reading progress percentage
  const total = document.totalPages || 1;
  const current = document.lastReadPage || 1;
  const progressPercent = Math.min(100, Math.max(0, Math.round((current / total) * 100)));
  const hasStartedReading = current > 1;

  return (
    <TouchableOpacity
      onPress={isSelectionMode ? onToggleSelect : onPress}
      onLongPress={onLongPress}
      activeOpacity={0.8}
      style={styles.gridCardWrapper}
    >
      <GlassSurface
        borderRadius={16}
        style={[
          styles.surface,
          isSelected && {
            borderColor: theme.colors.accent,
            backgroundColor: isDark ? 'rgba(59, 130, 246, 0.16)' : 'rgba(59, 130, 246, 0.10)',
          },
        ]}
      >
        {/* Book Cover Container */}
        <View style={[styles.bookCover, { backgroundColor: isDark ? '#1E232F' : '#EAEFF8' }]}>
          {/* Simulated Physical Book Spine Line */}
          <View style={[styles.bookSpine, { backgroundColor: format.color }]} />
          <View style={styles.bookSpineShadow} />

          {/* Format Badge */}
          <View style={[styles.formatTag, { backgroundColor: format.color }]}>
            <Text style={styles.formatTagText}>{format.label.toUpperCase()}</Text>
          </View>

          {/* Password Locked Badge */}
          {document.isPasswordProtected && (
            <View style={styles.lockBadge}>
              <Lock size={12} color="#F59E0B" />
            </View>
          )}

          {/* Book Icon Illustration */}
          <View style={styles.coverIllustration}>
            {document.type === 'epub' || document.type === 'pdf' ? (
              <BookOpen size={36} color={format.color} strokeWidth={1.7} />
            ) : (
              <FileText size={36} color={format.color} strokeWidth={1.7} />
            )}
            <Text
              style={[styles.coverPageCount, { color: theme.colors.textMuted }]}
              numberOfLines={1}
            >
              {total > 1 ? `${total} pages` : format.label}
            </Text>
          </View>

          {/* Google Play Books style reading progress bar */}
          {total > 1 && (
            <View style={styles.progressBarBackground}>
              <View
                style={[
                  styles.progressBarFill,
                  {
                    width: `${progressPercent}%`,
                    backgroundColor: hasStartedReading ? theme.colors.accent : 'transparent',
                  },
                ]}
              />
            </View>
          )}

          {/* Selection indicator */}
          {isSelectionMode && (
            <TouchableOpacity
              onPress={onToggleSelect}
              style={styles.selectionOverlay}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              {isSelected ? (
                <CheckCircle2 size={20} color={theme.colors.accent} />
              ) : (
                <Circle size={20} color={theme.colors.textMuted} />
              )}
            </TouchableOpacity>
          )}
        </View>

        {/* Book Details */}
        <View style={styles.infoContainer}>
          <Text
            style={[styles.bookTitle, { color: theme.colors.textPrimary }]}
            numberOfLines={2}
          >
            {document.name}
          </Text>

          <View style={styles.metaRow}>
            <Text style={[styles.metaText, { color: theme.colors.textMuted }]} numberOfLines={1}>
              {hasStartedReading ? `${progressPercent}% read` : formatSize(document.sizeBytes)}
            </Text>

            <View style={styles.actionRow}>
              <TouchableOpacity
                onPress={onToggleFavourite}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                style={styles.iconBtn}
              >
                <Star
                  size={14}
                  color={document.isFavourite ? '#F59E0B' : theme.colors.textMuted}
                  fill={document.isFavourite ? '#F59E0B' : 'transparent'}
                />
              </TouchableOpacity>

              <TouchableOpacity
                onPress={onMenuPress}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                style={styles.iconBtn}
              >
                <MoreVertical size={14} color={theme.colors.textSecondary} />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </GlassSurface>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  gridCardWrapper: {
    flex: 1,
    margin: 6,
    maxWidth: '50%',
  },
  surface: {
    padding: 0,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  bookCover: {
    height: 145,
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    overflow: 'hidden',
  },
  bookSpine: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 6,
  },
  bookSpineShadow: {
    position: 'absolute',
    left: 6,
    top: 0,
    bottom: 0,
    width: 4,
    backgroundColor: 'rgba(0,0,0,0.12)',
  },
  formatTag: {
    position: 'absolute',
    top: 8,
    left: 14,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  formatTagText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  lockBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
    padding: 4,
    borderRadius: 6,
  },
  coverIllustration: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  coverPageCount: {
    fontSize: 11,
    marginTop: 6,
    fontWeight: '500',
  },
  progressBarBackground: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 4,
    backgroundColor: 'rgba(0, 0, 0, 0.08)',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 2,
  },
  selectionOverlay: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: 12,
    padding: 2,
  },
  infoContainer: {
    padding: 10,
  },
  bookTitle: {
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 18,
    minHeight: 36,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
  },
  metaText: {
    fontSize: 11,
    fontWeight: '500',
    flex: 1,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconBtn: {
    padding: 2,
  },
});
