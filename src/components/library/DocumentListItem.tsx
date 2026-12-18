import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import {
  MoreVertical,
  Star,
  Lock,
  CheckCircle2,
  Circle,
  FileText,
  Folder,
} from 'lucide-react-native';
import { DocumentRecord } from '../../types/document';
import { useGlassTheme } from '../../context/ThemeContext';
import { FORMAT_REGISTRY } from '../../constants/formats';
import { GlassSurface } from '../common/GlassSurface';

const formatSize = (bytes: number): string => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const getParentFolder = (uri: string): string => {
  try {
    const decoded = decodeURIComponent(uri);
    const clean = decoded.replace(/\?.*$/, '');
    const parts = clean.split(/[\\/]/).filter(Boolean);
    if (parts.length >= 2) {
      const parent = parts[parts.length - 2];
      const cleanParent = parent.replace(/^.*%3A|^.*:/, '').trim();
      const lower = cleanParent.toLowerCase();
      if (cleanParent && !['0', 'emulated', 'storage', 'file', 'content', 'items', 'cache', 'files'].includes(lower)) {
        return cleanParent;
      }
    }
  } catch {}
  return '';
};

interface DocumentListItemProps {
  document: DocumentRecord;
  onPress: () => void;
  onLongPress: () => void;
  onMenuPress: () => void;
  onToggleFavourite: () => void;
  isSelectionMode: boolean;
  isSelected: boolean;
  onToggleSelect: () => void;
}

export const DocumentListItem = ({
  document,
  onPress,
  onLongPress,
  onMenuPress,
  onToggleFavourite,
  isSelectionMode,
  isSelected,
  onToggleSelect,
}: DocumentListItemProps) => {
  const { theme, isDark } = useGlassTheme();
  const format = FORMAT_REGISTRY[document.type];
  const parentFolder = getParentFolder(document.uri);

  return (
    <TouchableOpacity
      onPress={isSelectionMode ? onToggleSelect : onPress}
      onLongPress={onLongPress}
      activeOpacity={0.7}
      style={styles.wrapper}
    >
      <GlassSurface
        borderRadius={18}
        style={[
          styles.surface,
          isSelected && {
            borderColor: theme.colors.accent,
            backgroundColor: theme.colors.accent + '22',
          },
        ]}
        intensity={35}
        highlighted={isSelected}
      >
        {/* Selection Checkbox */}
        {isSelectionMode && (
          <TouchableOpacity
            onPress={onToggleSelect}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            style={styles.checkBtn}
          >
            {isSelected ? (
              <CheckCircle2 size={22} color={theme.colors.accent} fill={theme.colors.accent + '30'} />
            ) : (
              <Circle size={22} color={theme.colors.textSecondary} />
            )}
          </TouchableOpacity>
        )}

        {/* File Type Icon Badge */}
        <View
          style={[
            styles.typeBadge,
            {
              backgroundColor: format.color + '18',
              borderColor: format.color + '55',
            },
          ]}
        >
          <FileText size={20} color={format.color} />
          <Text style={[styles.badgeText, { color: format.color }]}>
            {format.label}
          </Text>
        </View>

        {/* Document Details */}
        <View style={styles.infoCol}>
          <View style={styles.nameRow}>
            <Text
              style={[styles.filename, { color: theme.colors.textPrimary }]}
              numberOfLines={1}
            >
              {document.name}
            </Text>
            {document.isPasswordProtected && (
              <Lock size={14} color={theme.colors.warning} style={styles.lockIcon} />
            )}
          </View>

          <View style={styles.metaRow}>
            <Text style={[styles.metaText, { color: theme.colors.textSecondary }]}>
              {formatSize(document.sizeBytes)}
            </Text>
            <Text style={[styles.dot, { color: theme.colors.textMuted }]}>•</Text>
            <Text style={[styles.metaText, { color: theme.colors.textSecondary }]}>
              {new Date(document.modifiedAt).toLocaleDateString()}
            </Text>
            {document.totalPages !== undefined && (
              <>
                <Text style={[styles.dot, { color: theme.colors.textMuted }]}>•</Text>
                <Text style={[styles.metaText, { color: theme.colors.accent }]}>
                  {document.lastReadPage ? `p. ${document.lastReadPage}/${document.totalPages}` : `${document.totalPages} p.`}
                </Text>
              </>
            )}
            {parentFolder ? (
              <>
                <Text style={[styles.dot, { color: theme.colors.textMuted }]}>•</Text>
                <View
                  style={[
                    styles.folderBadge,
                    {
                      backgroundColor: isDark
                        ? 'rgba(56, 189, 248, 0.12)'
                        : 'rgba(2, 132, 199, 0.08)',
                      borderColor: isDark
                        ? 'rgba(56, 189, 248, 0.28)'
                        : 'rgba(2, 132, 199, 0.20)',
                    },
                  ]}
                >
                  <Folder size={10} color={theme.colors.accent} style={{ marginRight: 3 }} />
                  <Text
                    style={[styles.folderText, { color: theme.colors.accent }]}
                    numberOfLines={1}
                  >
                    {parentFolder}
                  </Text>
                </View>
              </>
            ) : null}
          </View>
        </View>

        {/* Right Action Icons */}
        {!isSelectionMode && (
          <View style={styles.actionsRight}>
            <TouchableOpacity
              onPress={onToggleFavourite}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              style={styles.actionBtn}
            >
              <Star
                size={18}
                color={document.isFavourite ? '#F59E0B' : theme.colors.textMuted}
                fill={document.isFavourite ? '#F59E0B' : 'transparent'}
              />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={onMenuPress}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              style={styles.actionBtn}
            >
              <MoreVertical size={18} color={theme.colors.textSecondary} />
            </TouchableOpacity>
          </View>
        )}
      </GlassSurface>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    marginHorizontal: 16,
    marginBottom: 8,
  },
  surface: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  checkBtn: {
    marginRight: 10,
  },
  typeBadge: {
    width: 44,
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    paddingHorizontal: 2,
  },
  badgeText: {
    fontSize: 9,
    fontWeight: '800',
    marginTop: 2,
    letterSpacing: -0.2,
  },
  infoCol: {
    flex: 1,
    justifyContent: 'center',
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  filename: {
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
  },
  lockIcon: {
    marginLeft: 6,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  metaText: {
    fontSize: 12,
  },
  dot: {
    marginHorizontal: 5,
    fontSize: 10,
  },
  actionsRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginLeft: 8,
  },
  actionBtn: {
    padding: 6,
  },
  folderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    maxWidth: 120,
  },
  folderBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 2,
    paddingHorizontal: 6,
    borderRadius: 6,
    borderWidth: 1,
    maxWidth: 130,
  },
  folderText: {
    fontSize: 10,
    fontWeight: '700',
  },
});
