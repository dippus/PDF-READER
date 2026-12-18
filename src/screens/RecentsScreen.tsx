import React, { useState, useMemo } from 'react';
import { View, FlatList, StyleSheet, Text, TouchableOpacity } from 'react-native';
import { Clock, Trash2, ArrowRight, BookOpen } from 'lucide-react-native';
import { DocumentRecord } from '../types/document';
import { useGlassTheme } from '../context/ThemeContext';
import { useDocuments } from '../context/DocumentContext';
import { shareFileNative, printDocumentNative } from '../services/fileService';
import { GlassHeader } from '../components/common/GlassHeader';
import { GlassSurface } from '../components/common/GlassSurface';
import { DocumentListItem } from '../components/library/DocumentListItem';
import { EmptyState } from '../components/common/EmptyState';
import { ConfirmModal } from '../components/common/ConfirmModal';
import { ActionMenuModal } from '../components/common/ActionMenuModal';
import { DetailsModal } from '../components/common/DetailsModal';

export const RecentsScreen = () => {
  const { theme } = useGlassTheme();
  const {
    documents,
    openDocument,
    toggleFavourite,
    removeFromRecents,
    deleteFromDevice,
    importDocument,
  } = useDocuments();

  const [selectedDocForMenu, setSelectedDocForMenu] = useState<DocumentRecord | null>(null);
  const [showActionMenu, setShowActionMenu] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [confirmModal, setConfirmModal] = useState<{
    visible: boolean;
    type: 'deleteFromDevice' | 'removeFromRecents';
    doc: DocumentRecord | null;
  }>({
    visible: false,
    type: 'removeFromRecents',
    doc: null,
  });
  const [detailsModalDoc, setDetailsModalDoc] = useState<DocumentRecord | null>(null);

  // Recent files sorted by lastOpenedAt descending
  const recentDocuments = useMemo(() => {
    return documents
      .filter((d) => d.isRecent)
      .sort((a, b) => (b.lastOpenedAt || 0) - (a.lastOpenedAt || 0));
  }, [documents]);

  const mostRecentDoc = recentDocuments.length > 0 ? recentDocuments[0] : null;

  return (
    <View style={styles.container}>
      {/* Header */}
      <GlassHeader
        title="Recent Documents"
        subtitle={`${recentDocuments.length} files opened recently`}
        rightActions={
          recentDocuments.length > 0 ? (
            <TouchableOpacity
              onPress={() => setShowClearConfirm(true)}
              style={[styles.clearBtn, { backgroundColor: theme.colors.glassSurfaceHover }]}
            >
              <Trash2 size={16} color={theme.colors.warning} />
              <Text style={[styles.clearBtnText, { color: theme.colors.warning }]}>Clear</Text>
            </TouchableOpacity>
          ) : undefined
        }
      />

      {/* Continue Reading Card (Highlighting the last opened document) */}
      {mostRecentDoc && (
        <View style={styles.continueSection}>
          <GlassSurface
            borderRadius={theme.radius.xl}
            borderWidth={1}
            style={[
              styles.continueCard,
              {
                borderColor: theme.colors.accent,
                backgroundColor: theme.colors.accent + '15',
              },
            ]}
            intensity={35}
            highlighted
          >
            <View style={styles.continueTop}>
              <View style={[styles.badge, { backgroundColor: theme.colors.accent }]}>
                <BookOpen size={14} color="#FFFFFF" />
                <Text style={styles.badgeText}>CONTINUE READING</Text>
              </View>
              <Text style={[styles.timeAgo, { color: theme.colors.textSecondary }]}>
                {mostRecentDoc.lastOpenedAt
                  ? new Date(mostRecentDoc.lastOpenedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                  : 'Just now'}
              </Text>
            </View>

            <Text style={[styles.continueDocName, { color: theme.colors.textPrimary }]} numberOfLines={1}>
              {mostRecentDoc.name}
            </Text>

            <View style={styles.continueBottom}>
              <Text style={[styles.continueProgress, { color: theme.colors.textSecondary }]} numberOfLines={1}>
                {mostRecentDoc.lastReadPage
                  ? `Resuming at ${mostRecentDoc.type === 'epub' ? 'Chapter' : 'Page'} ${mostRecentDoc.lastReadPage} of ${mostRecentDoc.totalPages || '?'}`
                  : 'Ready to read'}
              </Text>

              <TouchableOpacity
                onPress={() => openDocument(mostRecentDoc)}
                style={[styles.resumeBtn, { backgroundColor: theme.colors.accent }]}
              >
                <Text style={styles.resumeText}>Resume</Text>
                <ArrowRight size={14} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
          </GlassSurface>
        </View>
      )}

      {/* Recents List */}
      <FlatList
        data={recentDocuments}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        renderItem={({ item }) => (
          <DocumentListItem
            document={item}
            onPress={() => openDocument(item)}
            onLongPress={() => {}}
            onMenuPress={() => {
              setSelectedDocForMenu(item);
              setShowActionMenu(true);
            }}
            onToggleFavourite={() => toggleFavourite(item.id)}
            isSelectionMode={false}
            isSelected={false}
            onToggleSelect={() => {}}
          />
        )}
        ListEmptyComponent={
          <EmptyState
            icon={<Clock size={36} color={theme.colors.accent} />}
            title="No Recent Documents"
            description="Documents you open will appear here for fast resuming with your saved page position."
            actionLabel="Open a Document"
            onAction={importDocument}
          />
        }
      />

      {/* Clear Recent History Confirm Modal */}
      <ConfirmModal
        visible={showClearConfirm}
        actionType="clearRecents"
        onConfirm={() => {
          recentDocuments.forEach((doc) => removeFromRecents(doc.id));
        }}
        onCancel={() => setShowClearConfirm(false)}
      />

      {/* Overflow Action Menu */}
      <ActionMenuModal
        visible={showActionMenu}
        document={selectedDocForMenu}
        onClose={() => setShowActionMenu(false)}
        onOpen={() => {
          if (selectedDocForMenu) openDocument(selectedDocForMenu);
        }}
        onToggleFavourite={() => {
          if (selectedDocForMenu) toggleFavourite(selectedDocForMenu.id);
        }}
        onShare={() => {
          if (selectedDocForMenu) shareFileNative(selectedDocForMenu.uri, selectedDocForMenu.name);
        }}
        onPrint={() => {
          if (selectedDocForMenu) printDocumentNative(selectedDocForMenu.uri, selectedDocForMenu.name);
        }}
        onShowDetails={() => setDetailsModalDoc(selectedDocForMenu)}
        onRemoveFromRecents={() => {
          if (selectedDocForMenu) {
            setConfirmModal({
              visible: true,
              type: 'removeFromRecents',
              doc: selectedDocForMenu,
            });
          }
        }}
        onDeleteFromDevice={() => {
          if (selectedDocForMenu) {
            setConfirmModal({
              visible: true,
              type: 'deleteFromDevice',
              doc: selectedDocForMenu,
            });
          }
        }}
      />

      {/* Confirm Modal */}
      <ConfirmModal
        visible={confirmModal.visible}
        actionType={confirmModal.type}
        filename={confirmModal.doc?.name}
        onConfirm={() => {
          if (confirmModal.doc) {
            if (confirmModal.type === 'deleteFromDevice') {
              deleteFromDevice(confirmModal.doc.id);
            } else {
              removeFromRecents(confirmModal.doc.id);
            }
          }
        }}
        onCancel={() => setConfirmModal({ visible: false, type: 'removeFromRecents', doc: null })}
      />

      {/* Details Modal */}
      <DetailsModal
        visible={!!detailsModalDoc}
        document={detailsModalDoc}
        onClose={() => setDetailsModalDoc(null)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  clearBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
  },
  clearBtnText: {
    fontSize: 13,
    fontWeight: '600',
  },
  continueSection: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 4,
  },
  continueCard: {
    padding: 18,
  },
  continueTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 6,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  timeAgo: {
    fontSize: 12,
  },
  continueDocName: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 12,
  },
  continueBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  continueProgress: {
    fontSize: 13,
    flex: 1,
    marginRight: 10,
  },
  resumeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 8,
  },
  resumeText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  listContainer: {
    paddingTop: 8,
    paddingBottom: 110,
  },
});
