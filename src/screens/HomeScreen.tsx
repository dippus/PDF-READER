import React, { useState, useMemo, useCallback } from 'react';
import { View, FlatList, StyleSheet, Text, TouchableOpacity, RefreshControl } from 'react-native';
import { FolderPlus, RefreshCw, LayoutGrid, List } from 'lucide-react-native';
import { DocumentRecord, DocumentType } from '../types/document';
import { useGlassTheme } from '../context/ThemeContext';
import { useDocuments } from '../context/DocumentContext';
import { FORMAT_REGISTRY } from '../constants/formats';
import { shareFileNative, printDocumentNative } from '../services/fileService';
import { GlassHeader } from '../components/common/GlassHeader';
import { GlassSearchBar } from '../components/common/GlassSearchBar';
import { FilterChip } from '../components/common/FilterChip';
import { DocumentListItem } from '../components/library/DocumentListItem';
import { DocumentGridItem } from '../components/library/DocumentGridItem';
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
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');

  // Helper: Strictly allow only eBook formats (EPUB) and PDFs with 'book' in their filename
  const isEbookDocument = useCallback((doc: DocumentRecord): boolean => {
    if (doc.type === 'epub') return true;
    if (doc.type === 'pdf') {
      const name = (doc.name || '').toLowerCase();
      return name.includes('book') || name.includes('ebook');
    }
    return false;
  }, []);

  // Filtered and sorted documents
  const filteredDocuments = useMemo(() => {
    return documents
      .filter((doc) => {
        // Filter by format or eBook category
        if (activeFilter !== 'all') {
          if (activeFilter === 'epub') {
            if (!isEbookDocument(doc)) return false;
          } else if (doc.type !== activeFilter) {
            return false;
          }
        }

        // Safe Search Filter (searches filename, folder, extension without throwing URIError)
        if (searchQuery.trim().length > 0) {
          const q = searchQuery.toLowerCase().trim();
          let decodedUri = '';
          try {
            decodedUri = decodeURIComponent(doc.uri).toLowerCase();
          } catch {
            decodedUri = (doc.uri || '').toLowerCase();
          }
          const nameMatch = (doc.name || '').toLowerCase().includes(q);
          const uriMatch = decodedUri.includes(q);
          const typeMatch = (doc.type || '').toLowerCase().includes(q);
          return nameMatch || uriMatch || typeMatch;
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
  }, [documents, activeFilter, searchQuery, sortBy, sortOrder, isEbookDocument]);

  const filterOptions: { type: 'all' | DocumentType; label: string }[] = [
    { type: 'all', label: 'All' },
    { type: 'pdf', label: 'PDF' },
    { type: 'epub', label: 'eBook' },
    { type: 'docx', label: 'Word' },
    { type: 'xlsx', label: 'Excel' },
    { type: 'csv', label: 'CSV' },
    { type: 'pptx', label: 'PowerPoint' },
    { type: 'txt', label: 'Text' },
    { type: 'md', label: 'Markdown' },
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
    <View style={styles.container}>
      {/* Documents List */}
      <FlatList
        key={viewMode}
        data={filteredDocuments}
        numColumns={viewMode === 'grid' ? 2 : 1}
        columnWrapperStyle={viewMode === 'grid' ? styles.gridColumnWrapper : undefined}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.docList}
        ListHeaderComponent={
          <>
            <GlassHeader
              title="Offline Documents"
              subtitle={`${documents.length} files available locally`}
              leftElement={<AppLogo size={32} />}
              rightActions={
                <View style={styles.headerActions}>
                  <TouchableOpacity
                    onPress={rescanDocuments}
                    accessibilityLabel="Refresh document library"
                    style={[styles.headerIconBtn, { backgroundColor: theme.colors.glassSurfaceHover }]}
                  >
                    <RefreshCw size={17} color={theme.colors.textPrimary} style={isScanning ? styles.rotating : undefined} />
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={importDocument}
                    accessibilityLabel="Import a document"
                    style={[styles.headerIconBtn, { backgroundColor: theme.colors.accent }]}
                  >
                    <FolderPlus size={17} color="#FFFFFF" />
                  </TouchableOpacity>
                </View>
              }
            />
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
            <GlassSearchBar value={searchQuery} onChangeText={setSearchQuery} onFilterPress={handleSortToggle} />
            <View style={styles.filtersContainer}>
              <FlatList
                horizontal
                showsHorizontalScrollIndicator={false}
                data={filterOptions}
                keyExtractor={(item) => item.type}
                contentContainerStyle={styles.filterList}
                renderItem={({ item }) => {
                  const count =
                    item.type === 'all'
                      ? documents.length
                      : item.type === 'epub'
                      ? documents.filter(isEbookDocument).length
                      : documents.filter((d) => d.type === item.type).length;
                  const badgeColor = item.type !== 'all' ? FORMAT_REGISTRY[item.type].color : undefined;
                  return <FilterChip label={item.label} isSelected={activeFilter === item.type} onPress={() => setActiveFilter(item.type)} count={count} badgeColor={badgeColor} />;
                }}
              />
            </View>
            <View style={styles.sortBar}>
              <TouchableOpacity onPress={handleSortToggle} style={styles.sortToggleBtn}>
                <Text style={[styles.sortText, { color: theme.colors.textSecondary }]}>
                  Sort: <Text style={{ color: theme.colors.accent, fontWeight: '700' }}>{sortBy.toUpperCase()} · {sortOrder === 'asc' ? '↑' : '↓'}</Text>
                </Text>
              </TouchableOpacity>

              <View style={styles.viewModeRow}>
                <Text style={[styles.sortText, { color: theme.colors.textMuted, marginRight: 8 }]}>
                  {filteredDocuments.length} files
                </Text>

                <View
                  style={[
                    styles.toggleGroup,
                    {
                      backgroundColor: theme.colors.glassSurface,
                      borderColor: theme.colors.glassBorder,
                    },
                  ]}
                >
                  <TouchableOpacity
                    onPress={() => setViewMode('list')}
                    style={[
                      styles.viewToggleBtn,
                      viewMode === 'list' && { backgroundColor: theme.colors.accent },
                    ]}
                    accessibilityLabel="List view"
                  >
                    <List size={13} color={viewMode === 'list' ? '#FFFFFF' : theme.colors.textSecondary} />
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => setViewMode('grid')}
                    style={[
                      styles.viewToggleBtn,
                      viewMode === 'grid' && { backgroundColor: theme.colors.accent },
                    ]}
                    accessibilityLabel="Grid bookshelf view"
                  >
                    <LayoutGrid size={13} color={viewMode === 'grid' ? '#FFFFFF' : theme.colors.textSecondary} />
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </>
        }
        refreshControl={
          <RefreshControl
            refreshing={isScanning}
            onRefresh={rescanDocuments}
            tintColor={theme.colors.accent}
          />
        }
        renderItem={({ item }) =>
          viewMode === 'grid' ? (
            <DocumentGridItem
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
          ) : (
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
          )
        }
        ListEmptyComponent={
          <EmptyState
            title={searchQuery ? 'No Matching Files' : 'No Documents Found'}
            description={
              searchQuery
                ? `No documents found matching "${searchQuery}". Check spelling or try a different filter.`
                : 'Your document library is currently empty. Scan your device storage folders (Downloads/Documents) or select files directly.'
            }
            actionLabel={searchQuery ? 'Clear Search' : '1-Click Scan All Phone Storage'}
            onAction={searchQuery ? () => setSearchQuery('') : rescanDocuments}
            secondaryActionLabel={searchQuery ? undefined : 'Pick Files Directly'}
            onSecondaryAction={searchQuery ? undefined : importDocument}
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
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 8,
  },
  sortToggleBtn: {
    paddingVertical: 4,
  },
  sortText: {
    fontSize: 12,
  },
  viewModeRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  toggleGroup: {
    flexDirection: 'row',
    borderRadius: 8,
    padding: 2,
    borderWidth: 1,
  },
  viewToggleBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  gridColumnWrapper: {
    paddingHorizontal: 12,
    justifyContent: 'space-between',
  },
  docList: {
    paddingBottom: 110,
  },
});
