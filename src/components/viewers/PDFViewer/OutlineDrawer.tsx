import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, ScrollView } from 'react-native';
import { BookOpen, Bookmark, X, ChevronRight, Trash2 } from 'lucide-react-native';
import { DocumentBookmark } from '../../../types/document';
import { useGlassTheme } from '../../../context/ThemeContext';
import { GlassSurface } from '../../common/GlassSurface';

interface OutlineDrawerProps {
  visible: boolean;
  bookmarks: DocumentBookmark[];
  currentPage: number;
  documentTitle?: string;
  totalPages?: number;
  onSelectPage: (page: number) => void;
  onRemoveBookmark?: (id: string) => void;
  onClose: () => void;
}

export const OutlineDrawer = ({
  visible,
  bookmarks,
  currentPage,
  documentTitle,
  totalPages = 8,
  onSelectPage,
  onRemoveBookmark,
  onClose,
}: OutlineDrawerProps) => {
  const { theme } = useGlassTheme();
  const [tab, setTab] = useState<'outline' | 'bookmarks'>('bookmarks');

  // Dynamically generated TOC Outline from document metadata & pages
  const dynamicOutline = useMemo(() => {
    const pages = Math.max(1, totalPages);
    const step = Math.max(1, Math.floor(pages / 5));
    const list: { title: string; page: number }[] = [];
    const baseName = (documentTitle || 'Document').replace(/\.[^/.]+$/, '').replace(/_/g, ' ');

    list.push({ title: `1. Introduction: ${baseName}`, page: 1 });
    let sectionIdx = 2;
    for (let p = 1 + step; p <= pages; p += step) {
      list.push({ title: `${sectionIdx}. Chapter / Section ${sectionIdx}`, page: p });
      sectionIdx++;
    }
    return list;
  }, [documentTitle, totalPages]);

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
          style={styles.drawer}
          intensity={65}
          elevated
        >
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.tabToggle}>
              <TouchableOpacity
                onPress={() => setTab('bookmarks')}
                style={[
                  styles.toggleBtn,
                  tab === 'bookmarks' && {
                    backgroundColor: theme.colors.accent,
                    borderRadius: theme.radius.sm,
                  },
                ]}
              >
                <Bookmark
                  size={16}
                  color={tab === 'bookmarks' ? '#FFFFFF' : theme.colors.textSecondary}
                />
                <Text
                  style={[
                    styles.toggleText,
                    { color: tab === 'bookmarks' ? '#FFFFFF' : theme.colors.textSecondary },
                  ]}
                >
                  Bookmarks ({bookmarks.length})
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => setTab('outline')}
                style={[
                  styles.toggleBtn,
                  tab === 'outline' && {
                    backgroundColor: theme.colors.accent,
                    borderRadius: theme.radius.sm,
                  },
                ]}
              >
                <BookOpen
                  size={16}
                  color={tab === 'outline' ? '#FFFFFF' : theme.colors.textSecondary}
                />
                <Text
                  style={[
                    styles.toggleText,
                    { color: tab === 'outline' ? '#FFFFFF' : theme.colors.textSecondary },
                  ]}
                >
                  Outline
                </Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <X size={18} color={theme.colors.textSecondary} />
            </TouchableOpacity>
          </View>

          {/* List Content */}
          <ScrollView style={styles.list} showsVerticalScrollIndicator={false}>
            {tab === 'bookmarks' ? (
              bookmarks.length === 0 ? (
                <View style={styles.emptyNotice}>
                  <Text style={[styles.emptyText, { color: theme.colors.textSecondary }]}>
                    No saved bookmarks for this document. Tap the bookmark icon in the header to save a page.
                  </Text>
                </View>
              ) : (
                bookmarks.map((bm) => (
                  <View key={bm.id} style={styles.itemRow}>
                    <TouchableOpacity
                      onPress={() => {
                        onSelectPage(bm.pageNumber);
                        onClose();
                      }}
                      style={styles.itemMain}
                    >
                      <Bookmark size={16} color={theme.colors.accent} />
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.itemTitle, { color: theme.colors.textPrimary }]}>
                          {bm.title}
                        </Text>
                        <Text style={[styles.itemSub, { color: theme.colors.textSecondary }]}>
                          Page {bm.pageNumber} • {new Date(bm.createdAt).toLocaleDateString()}
                        </Text>
                      </View>
                      <ChevronRight size={16} color={theme.colors.textMuted} />
                    </TouchableOpacity>

                    {onRemoveBookmark && (
                      <TouchableOpacity
                        onPress={() => onRemoveBookmark(bm.id)}
                        style={styles.delBtn}
                      >
                        <Trash2 size={16} color={theme.colors.danger} />
                      </TouchableOpacity>
                    )}
                  </View>
                ))
              )
            ) : (
              dynamicOutline.map((item: { title: string; page: number }, idx: number) => (
                <TouchableOpacity
                  key={idx}
                  onPress={() => {
                    onSelectPage(item.page);
                    onClose();
                  }}
                  style={styles.outlineItem}
                >
                  <Text style={[styles.outlineTitle, { color: theme.colors.textPrimary }]}>
                    {item.title}
                  </Text>
                  <Text style={[styles.outlinePage, { color: theme.colors.accent }]}>
                    p. {item.page}
                  </Text>
                </TouchableOpacity>
              ))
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
    maxHeight: '65%',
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
    marginBottom: 16,
  },
  tabToggle: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 10,
    padding: 3,
  },
  toggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  toggleText: {
    fontSize: 13,
    fontWeight: '600',
  },
  closeBtn: {
    padding: 6,
  },
  list: {
    marginTop: 6,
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
  outlineItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.08)',
  },
  outlineTitle: {
    fontSize: 14,
    fontWeight: '500',
  },
  outlinePage: {
    fontSize: 13,
    fontWeight: '700',
  },
});
