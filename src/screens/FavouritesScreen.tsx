import React, { useState, useMemo } from 'react';
import { View, FlatList, StyleSheet } from 'react-native';
import { Star } from 'lucide-react-native';
import { DocumentRecord } from '../types/document';
import { useDocuments } from '../context/DocumentContext';
import { shareFileNative, printDocumentNative } from '../services/fileService';
import { GlassHeader } from '../components/common/GlassHeader';
import { DocumentListItem } from '../components/library/DocumentListItem';
import { EmptyState } from '../components/common/EmptyState';
import { ActionMenuModal } from '../components/common/ActionMenuModal';
import { ConfirmModal } from '../components/common/ConfirmModal';
import { DetailsModal } from '../components/common/DetailsModal';

export const FavouritesScreen = () => {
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
  const [confirmModal, setConfirmModal] = useState<{
    visible: boolean;
    type: 'deleteFromDevice' | 'removeFromRecents';
    doc: DocumentRecord | null;
  }>({
    visible: false,
    type: 'deleteFromDevice',
    doc: null,
  });
  const [detailsModalDoc, setDetailsModalDoc] = useState<DocumentRecord | null>(null);

  const favouriteDocuments = useMemo(() => {
    return documents.filter((d) => d.isFavourite);
  }, [documents]);

  return (
    <View style={styles.container}>
      <GlassHeader
        title="Favourites"
        subtitle={`${favouriteDocuments.length} pinned files`}
      />

      <FlatList
        data={favouriteDocuments}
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
            icon={<Star size={36} color="#F59E0B" fill="#F59E0B" />}
            title="No Favourites Added"
            description="Star your most important documents from the home or viewer screens to access them quickly here."
            actionLabel="Explore Documents"
            onAction={importDocument}
          />
        }
      />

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
        onCancel={() => setConfirmModal({ visible: false, type: 'deleteFromDevice', doc: null })}
      />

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
  listContainer: {
    paddingTop: 12,
    paddingBottom: 110,
  },
});
