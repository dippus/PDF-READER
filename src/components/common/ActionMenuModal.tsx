import React from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  BookOpen,
  Star,
  Share2,
  Printer,
  Info,
  Clock,
  Trash2,
  X,
} from 'lucide-react-native';
import { DocumentRecord } from '../../types/document';
import { useGlassTheme } from '../../context/ThemeContext';
import { FORMAT_REGISTRY, formatFileSize } from '../../constants/formats';
import { GlassSurface } from './GlassSurface';
import { BlurView } from 'expo-blur';

interface ActionMenuModalProps {
  visible: boolean;
  document: DocumentRecord | null;
  onClose: () => void;
  onOpen: () => void;
  onToggleFavourite: () => void;
  onShare: () => void;
  onPrint: () => void;
  onShowDetails: () => void;
  onRemoveFromRecents: () => void;
  onDeleteFromDevice: () => void;
}

export const ActionMenuModal = ({
  visible,
  document,
  onClose,
  onOpen,
  onToggleFavourite,
  onShare,
  onPrint,
  onShowDetails,
  onRemoveFromRecents,
  onDeleteFromDevice,
}: ActionMenuModalProps) => {
  const { theme } = useGlassTheme();
  const insets = useSafeAreaInsets();

  if (!document) return null;

  const formatMeta = FORMAT_REGISTRY[document.type];

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <BlurView intensity={25} tint="dark" style={StyleSheet.absoluteFill} />
        <TouchableOpacity style={styles.dismissOverlay} onPress={onClose} />

        <GlassSurface
          borderRadius={theme.radius.xl}
          borderWidth={1}
          style={[styles.sheet, { paddingBottom: Math.max(24, insets.bottom + 12) }]}
          intensity={65}
          elevated
        >
          {/* Sheet Handle */}
          <View style={styles.handleContainer}>
            <View
              style={[styles.handle, { backgroundColor: theme.colors.divider }]}
            />
          </View>

          {/* Document Header Preview */}
          <View style={styles.docHeader}>
            <View
              style={[
                styles.typeBadge,
                { backgroundColor: formatMeta.color + '25', borderColor: formatMeta.color },
              ]}
            >
              <Text style={[styles.typeText, { color: formatMeta.color }]}>
                {formatMeta.label}
              </Text>
            </View>

            <View style={styles.docInfo}>
              <Text
                style={[styles.filename, { color: theme.colors.textPrimary }]}
                numberOfLines={1}
              >
                {document.name}
              </Text>
              <Text
                style={[styles.metaText, { color: theme.colors.textSecondary }]}
              >
                {formatFileSize(document.sizeBytes)} • {new Date(document.modifiedAt).toLocaleDateString()}
              </Text>
            </View>

            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <X size={18} color={theme.colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <View style={[styles.separator, { backgroundColor: theme.colors.divider }]} />

          {/* Action List */}
          <View style={styles.actionsList}>
            <TouchableOpacity
              onPress={() => {
                onClose();
                onOpen();
              }}
              style={styles.actionItem}
            >
              <BookOpen size={20} color={theme.colors.accent} />
              <Text style={[styles.actionLabel, { color: theme.colors.textPrimary }]}>
                Open & Read
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => {
                onClose();
                onToggleFavourite();
              }}
              style={styles.actionItem}
            >
              <Star
                size={20}
                color={document.isFavourite ? '#F59E0B' : theme.colors.textSecondary}
                fill={document.isFavourite ? '#F59E0B' : 'transparent'}
              />
              <Text style={[styles.actionLabel, { color: theme.colors.textPrimary }]}>
                {document.isFavourite ? 'Remove from Favourites' : 'Add to Favourites'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => {
                onClose();
                onShare();
              }}
              style={styles.actionItem}
            >
              <Share2 size={20} color={theme.colors.textSecondary} />
              <Text style={[styles.actionLabel, { color: theme.colors.textPrimary }]}>
                Share File
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => {
                onClose();
                onPrint();
              }}
              style={styles.actionItem}
            >
              <Printer size={20} color={theme.colors.textSecondary} />
              <Text style={[styles.actionLabel, { color: theme.colors.textPrimary }]}>
                Print Document
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => {
                onClose();
                onShowDetails();
              }}
              style={styles.actionItem}
            >
              <Info size={20} color={theme.colors.textSecondary} />
              <Text style={[styles.actionLabel, { color: theme.colors.textPrimary }]}>
                File Details
              </Text>
            </TouchableOpacity>

            {document.isRecent && (
              <TouchableOpacity
                onPress={() => {
                  onClose();
                  onRemoveFromRecents();
                }}
                style={styles.actionItem}
              >
                <Clock size={20} color={theme.colors.warning} />
                <Text style={[styles.actionLabel, { color: theme.colors.warning }]}>
                  Remove from Recents
                </Text>
              </TouchableOpacity>
            )}

            <View style={[styles.separator, { backgroundColor: theme.colors.divider }]} />

            <TouchableOpacity
              onPress={() => {
                onClose();
                onDeleteFromDevice();
              }}
              style={styles.actionItem}
            >
              <Trash2 size={20} color={theme.colors.danger} />
              <Text style={[styles.actionLabel, { color: theme.colors.danger, fontWeight: '700' }]}>
                Remove from Library
              </Text>
            </TouchableOpacity>
          </View>
        </GlassSurface>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    justifyContent: 'flex-end',
  },
  dismissOverlay: {
    flex: 1,
  },
  sheet: {
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    paddingHorizontal: 20,
    paddingBottom: 32,
    paddingTop: 12,
  },
  handleContainer: {
    alignItems: 'center',
    paddingVertical: 6,
    marginBottom: 8,
  },
  handle: {
    width: 38,
    height: 4,
    borderRadius: 2,
  },
  docHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  typeBadge: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 8,
    borderWidth: 1,
    marginRight: 12,
  },
  typeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  docInfo: {
    flex: 1,
  },
  filename: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 2,
  },
  metaText: {
    fontSize: 12,
  },
  closeBtn: {
    padding: 6,
  },
  separator: {
    height: 1,
    marginVertical: 10,
  },
  actionsList: {
    gap: 4,
  },
  actionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
    gap: 14,
    borderRadius: 10,
  },
  actionLabel: {
    fontSize: 15,
    fontWeight: '500',
  },
});
