import React from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Bookmark, X, ChevronRight, Trash2 } from 'lucide-react-native';
import { DocumentBookmark } from '../../../types/document';
import { useGlassTheme } from '../../../context/ThemeContext';
import { GlassSurface } from '../../common/GlassSurface';

interface BookmarksDrawerProps {
  visible: boolean;
  bookmarks: DocumentBookmark[];
  currentPage: number;
  onSelectPage: (page: number) => void;
  onRemoveBookmark: (id: string) => void;
  onClose: () => void;
}

export const BookmarksDrawer = ({
  visible,
  bookmarks,
  currentPage,
  onSelectPage,
  onRemoveBookmark,
  onClose,
}: BookmarksDrawerProps) => {
  const { theme } = useGlassTheme();
  const insets = useSafeAreaInsets();
  const sortedBookmarks = [...bookmarks].sort((a, b) => a.pageNumber - b.pageNumber);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <TouchableOpacity style={styles.dismissArea} onPress={onClose} />

        <GlassSurface
          borderRadius={theme.radius.xl}
          borderWidth={1}
          style={[styles.drawer, { paddingBottom: Math.max(24, insets.bottom + 12) }]}
          intensity={65}
          elevated
        >
          <View style={styles.header}>
            <View style={styles.titleRow}>
              <Bookmark size={18} color={theme.colors.accent} />
              <Text style={[styles.title, { color: theme.colors.textPrimary }]}>
                Saved Bookmarks ({sortedBookmarks.length})
              </Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn} accessibilityLabel="Close bookmarks">
              <X size={18} color={theme.colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.list} showsVerticalScrollIndicator={false}>
            {sortedBookmarks.length === 0 ? (
              <View style={styles.emptyNotice}>
                <Text style={[styles.emptyText, { color: theme.colors.textSecondary }]}>
                  No saved bookmarks for this PDF yet. Tap the bookmark icon in the header to save the current page.
                </Text>
              </View>
            ) : (
              sortedBookmarks.map((bm) => {
                const isCurrent = bm.pageNumber === currentPage;
                return (
                  <View key={bm.id} style={[styles.itemRow, { borderBottomColor: theme.colors.divider }]}>
                    <TouchableOpacity
                      onPress={() => {
                        onSelectPage(bm.pageNumber);
                        onClose();
                      }}
                      style={styles.itemMain}
                    >
                      <Bookmark
                        size={16}
                        color={isCurrent ? theme.colors.accent : theme.colors.textSecondary}
                        fill={isCurrent ? theme.colors.accent : 'transparent'}
                      />
                      <View style={{ flex: 1 }}>
                        <Text
                          style={[
                            styles.itemTitle,
                            { color: isCurrent ? theme.colors.accent : theme.colors.textPrimary },
                          ]}
                        >
                          {bm.title}
                        </Text>
                        <Text style={[styles.itemSub, { color: theme.colors.textSecondary }]}>
                          Page {bm.pageNumber} • {new Date(bm.createdAt).toLocaleDateString()}
                        </Text>
                      </View>
                      <ChevronRight size={16} color={theme.colors.textMuted} />
                    </TouchableOpacity>

                    <TouchableOpacity
                      onPress={() => onRemoveBookmark(bm.id)}
                      style={styles.delBtn}
                      accessibilityLabel={`Delete bookmark for page ${bm.pageNumber}`}
                    >
                      <Trash2 size={16} color={theme.colors.danger} />
                    </TouchableOpacity>
                  </View>
                );
              })
            )}
          </ScrollView>
        </GlassSurface>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  dismissArea: {
    flex: 1,
  },
  drawer: {
    maxHeight: '60%',
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 32,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
  },
  closeBtn: {
    padding: 6,
  },
  list: {
    marginTop: 4,
  },
  emptyNotice: {
    padding: 24,
    alignItems: 'center',
  },
  emptyText: {
    textAlign: 'center',
    fontSize: 14,
    lineHeight: 20,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.08)',
  },
  itemMain: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  itemTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  itemSub: {
    fontSize: 12,
    marginTop: 2,
  },
  delBtn: {
    padding: 8,
  },
});
