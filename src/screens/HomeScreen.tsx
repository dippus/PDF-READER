import React, { useState, useMemo } from 'react';
import { View, FlatList, StyleSheet, Text, TouchableOpacity, RefreshControl } from 'react-native';
import { FolderPlus, RefreshCw, SlidersHorizontal } from 'lucide-react-native';
import { DocumentRecord, DocumentType } from '../types/document';
import { useGlassTheme } from '../context/ThemeContext';
import { useDocuments } from '../context/DocumentContext';
import { FORMAT_REGISTRY } from '../constants/formats';
import { shareFileNative, printDocumentNative } from '../services/fileService';
import { GlassHeader } from '../components/common/GlassHeader';
import { GlassSearchBar } from '../components/common/GlassSearchBar';
import { FilterChip } from '../components/common/FilterChip';
import { DocumentListItem } from '../components/library/DocumentListItem';
import { SelectionBar } from '../components/library/SelectionBar';
import { EmptyState } from '../components/common/EmptyState';
import { ActionMenuModal } from '../components/common/ActionMenuModal';
import { ConfirmModal } from '../components/common/ConfirmModal';
import { DetailsModal } from '../components/common/DetailsModal';
import { AppLogo } from '../components/common/AppLogo';

export const HomeScreen = () => {
  const { theme } = useGlassTheme();
  const {
    documents,
    searchQuery,
    setSearchQuery,
    activeFilter,
    setActiveFilter,
    sortBy,
    setSortBy,
    sortOrder,
    setSortOrder,
    isSelectionMode,
    selectedIds,
    toggleSelection,
    selectAll,
    clearSelection,
    openDocument,
    toggleFavourite,
    removeFromRecents,
    deleteFromDevice,
    importDocument,
    bulkDelete,
    bulkShare,
    isScanning,
    rescanDocuments,
  } = useDocuments();

  // Modals state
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

  // Filtered and sorted documents
  const filteredDocuments = useMemo(() => {
    return documents
      .filter((doc) => {
        // Filter by format
        if (activeFilter !== 'all' && doc.type !== activeFilter) {
          return false;
        }
        // Filter by search query
        if (searchQuery.trim().length > 0) {
          const q = searchQuery.toLowerCase();
          return doc.name.toLowerCase().includes(q);
        }
        return true;
      })
      .sort((a, b) => {
        let diff = 0;
        if (sortBy === 'name') {
          diff = a.name.localeCompare(b.name);
        } else if (sortBy === 'size') {
          diff = a.sizeBytes - b.sizeBytes;
        } else {
          diff = (a.modifiedAt || 0) - (b.modifiedAt || 0);
        }
        return sortOrder === 'asc' ? diff : -diff;
      });
  }, [documents, activeFilter, searchQuery, sortBy, sortOrder]);

  const filterOptions: Array<{ type: 'all' | DocumentType; label: string }> = [
    { type: 'all', label: 'All' },
    { type: 'pdf', label: 'PDF' },
    { type: 'docx', label: 'Word' },
    { type: 'xlsx', label: 'Excel' },
    { type: 'pptx', label: 'PowerPoint' },
    { type: 'txt', label: 'Text' },
    { type: 'md', label: 'Markdown' },
    { type: 'epub', label: 'eBook' },
  ];

  const handleSortToggle = () => {
    if (sortBy === 'modified') {
      setSortBy('name');
      setSortOrder('asc');
    } else if (sortBy === 'name') {
      setSortBy('size');
      setSortOrder('desc');
    } else {
      setSortBy('modified');
      setSortOrder('desc');
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Screen Header with AppLogo */}
      <GlassHeader
        title="Offline Documents"
        subtitle={`${documents.length} files available locally`}
        leftElement={<AppLogo size={36} />}
        rightActions={
          <View style={styles.headerActions}>
            <TouchableOpacity
              onPress={rescanDocuments}
              style={[styles.headerIconBtn, { backgroundColor: theme.colors.glassSurfaceHover }]}
            >
              <RefreshCw
                size={18}
                color={theme.colors.textPrimary}
                style={isScanning ? styles.rotating : undefined}
              />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={importDocument}
              style={[styles.headerIconBtn, { backgroundColor: theme.colors.accent }]}
            >
              <FolderPlus size={18} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        }
      />

      {/* Multi-Select Action Bar (Active when selection mode is enabled) */}
      {isSelectionMode && (
        <SelectionBar
          selectedCount={selectedIds.length}
          totalCount={documents.length}
          onSelectAll={selectAll}
          onClear={clearSelection}
          onDelete={bulkDelete}
          onShare={bulkShare}
        />
      )}

      {/* Glass Search Bar */}
      <GlassSearchBar
        value={searchQuery}
        onChangeText={setSearchQuery}
        onFilterPress={handleSortToggle}
      />

      {/* Horizontal Format Filter Chips */}
      <View style={styles.filtersContainer}>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={filterOptions}
          keyExtractor={(item) => item.type}
          contentContainerStyle={styles.filterList}
          renderItem={({ item }) => {
            const count = item.type === 'all'
              ? documents.length
              : documents.filter((d) => d.type === item.type).length;
            const badgeColor = item.type !== 'all' ? FORMAT_REGISTRY[item.type].color : undefined;
            return (
              <FilterChip
                label={item.label}
                isSelected={activeFilter === item.type}
                onPress={() => setActiveFilter(item.type)}
                count={count}
                badgeColor={badgeColor}
              />
            );
          }}
        />
      </View>

      {/* Sort Info Bar */}
      <View style={styles.sortBar}>
        <Text style={[styles.sortText, { color: theme.colors.textSecondary }]}>
          Sorted by: <Text style={{ color: theme.colors.accent, fontWeight: '700' }}>{sortBy.toUpperCase()} ({sortOrder})</Text>
        </Text>
        <Text style={[styles.sortText, { color: theme.colors.textMuted }]}>
          Showing {filteredDocuments.length} files
        </Text>
      </View>

      {/* Documents List */}
      <FlatList
        data={filteredDocuments}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.docList}
        refreshControl={
          <RefreshControl
            refreshing={isScanning}
            onRefresh={rescanDocuments}
            tintColor={theme.colors.accent}
          />
        }
        renderItem={({ item }) => (
          <DocumentListItem
            document={item}
            onPress={() => openDocument(item)}
            onLongPress={() => toggleSelection(item.id)}
            onMenuPress={() => {
              setSelectedDocForMenu(item);
              setShowActionMenu(true);
            }}
            onToggleFavourite={() => toggleFavourite(item.id)}
            isSelectionMode={isSelectionMode}
            isSelected={selectedIds.includes(item.id)}
            onToggleSelect={() => toggleSelection(item.id)}
          />
        )}
        ListEmptyComponent={
          <EmptyState
            title={searchQuery ? 'No Matching Files' : 'No Documents Found'}
            description={
              searchQuery
                ? `No documents found matching "${searchQuery}". Check spelling or try a different filter.`
                : 'Your authorized document library is empty. Open a document from your device to begin reading.'
            }
            actionLabel="Open File from Device"
            onAction={importDocument}
          />
        }
      />

      {/* Overflow Action Menu Sheet */}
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
        onShowDetails={() => {
          setDetailsModalDoc(selectedDocForMenu);
        }}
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

      {/* Confirmation Modal (Strict separation of Delete from Device vs Remove from Recents) */}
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

      {/* Document Properties Details Modal */}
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
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerIconBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rotating: {
    transform: [{ rotate: '45deg' }],
  },
  filtersContainer: {
    marginBottom: 6,
  },
  filterList: {
    paddingHorizontal: 16,
    paddingVertical: 4,
  },
  sortBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginBottom: 8,
  },
  sortText: {
    fontSize: 12,
  },
  docList: {
    paddingBottom: 110,
  },
});
