import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback, useMemo } from 'react';
import { DocumentRecord, DocumentType, Annotation } from '../types/document';
import {
  pickDocumentsFromSystem,
  importDocumentFromUri,
  scanStorageDirectory,
  shareFileNative,
} from '../services/fileService';
import {
  saveDocumentsToStorage,
  loadDocumentsFromStorage,
  saveAuthorizedFolderUri,
  loadAuthorizedFolderUri,
} from '../services/storageService';

interface DocumentContextType {
  documents: DocumentRecord[];
  activeDocument: DocumentRecord | null;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  activeFilter: 'all' | DocumentType;
  setActiveFilter: (filter: 'all' | DocumentType) => void;
  sortBy: 'name' | 'modified' | 'size';
  setSortBy: (sort: 'name' | 'modified' | 'size') => void;
  sortOrder: 'asc' | 'desc';
  setSortOrder: (order: 'asc' | 'desc') => void;
  
  // Selection
  isSelectionMode: boolean;
  selectedIds: string[];
  toggleSelection: (id: string) => void;
  selectAll: () => void;
  clearSelection: () => void;
  
  // Document Actions
  openDocument: (doc: DocumentRecord) => void;
  closeDocument: () => void;
  openNextDocument: () => void;
  openPrevDocument: () => void;
  hasNextDocument: boolean;
  hasPrevDocument: boolean;
  currentDocumentIndex: number;
  totalDocumentsCount: number;
  openDocumentFromExternalUri: (uri: string) => Promise<DocumentRecord | null>;
  toggleFavourite: (id: string) => void;
  removeFromRecents: (id: string) => void;
  deleteFromDevice: (id: string) => Promise<boolean>;
  updateReadingPosition: (id: string, page: number, totalPages?: number) => void;
  addAnnotation: (docId: string, annotation: Annotation) => void;
  removeAnnotation: (docId: string, annotationId: string) => void;
  addBookmark: (docId: string, pageNumber: number, title?: string) => void;
  removeBookmark: (docId: string, bookmarkId: string) => void;
  importDocument: () => Promise<DocumentRecord | null>;
  clearAllDocuments: () => Promise<void>;
  
  // Bulk Actions
  bulkDelete: () => Promise<void>;
  bulkShare: () => Promise<void>;
  
  // Scanning & Persistence Status
  isScanning: boolean;
  isLoadedFromStorage: boolean;
  authorizedFolderUri: string | null;
  rescanDocuments: () => Promise<void>;
}

const DocumentContext = createContext<DocumentContextType | undefined>(undefined);

export const DocumentProvider = ({ children }: { children: ReactNode }) => {
  const [documents, setDocuments] = useState<DocumentRecord[]>([]);
  const [isLoadedFromStorage, setIsLoadedFromStorage] = useState<boolean>(false);
  const [activeDocument, setActiveDocument] = useState<DocumentRecord | null>(null);
  const [authorizedFolderUri, setAuthorizedFolderUri] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeFilter, setActiveFilter] = useState<'all' | DocumentType>('all');
  const [sortBy, setSortBy] = useState<'name' | 'modified' | 'size'>('modified');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const isSelectionMode = selectedIds.length > 0;
  const [isScanning, setIsScanning] = useState<boolean>(false);

  // 1. Instant Load from Persistent Storage & Deferred Non-Blocking Auto-Sync
  useEffect(() => {
    let isMounted = true;
    let timerHandle: ReturnType<typeof setTimeout> | undefined;
    (async () => {
      try {
        const stored = await loadDocumentsFromStorage();
        if (isMounted && stored && Array.isArray(stored)) {
          const realDocs = stored.filter(
            (d) =>
              d.sourceLocation !== 'sample' &&
              !d.id.startsWith('sample-') &&
              !d.uri.startsWith('file://sample/')
          );
          setDocuments(realDocs);
        }
      } catch (e) {
        console.warn('Initial storage load error:', e);
      } finally {
        if (isMounted) setIsLoadedFromStorage(true);
      }

      if (!isMounted) return;
      // Non-blocking deferred background sync (does not delay app launch or freeze JS thread)
      timerHandle = setTimeout(async () => {
        if (!isMounted) return;
        try {
          const savedSafUri = await loadAuthorizedFolderUri();
          if (isMounted) setAuthorizedFolderUri(savedSafUri);
          const { documents: scanned } = await scanStorageDirectory(savedSafUri, false);
          if (isMounted && scanned && scanned.length > 0) {
            setDocuments((prev) => {
              const existingUris = new Set(prev.map((d) => d.uri));
              const newItems = scanned.filter((d) => !existingUris.has(d.uri));
              return newItems.length > 0 ? [...prev, ...newItems] : prev;
            });
          }
        } catch (e) {
          console.warn('Deferred sync error:', e);
        }
      }, 1200);
    })();

    return () => {
      isMounted = false;
      if (timerHandle) clearTimeout(timerHandle);
    };
  }, []);

  // 2. Auto-save documents whenever state changes (after initial load)
  useEffect(() => {
    if (isLoadedFromStorage) {
      saveDocumentsToStorage(documents);
    }
  }, [documents, isLoadedFromStorage]);

  const openDocument = useCallback((doc: DocumentRecord) => {
    setDocuments((prev) =>
      prev.map((item) =>
        item.id === doc.id
          ? { ...item, lastOpenedAt: Date.now(), isRecent: true }
          : item
      )
    );
    setActiveDocument({ ...doc, lastOpenedAt: Date.now(), isRecent: true });
  }, []);

  const closeDocument = useCallback(() => {
    setActiveDocument(null);
  }, []);

  const currentPool = useMemo(() => {
    if (!activeDocument) return documents;
    const sameTypeDocs = documents.filter((d: DocumentRecord) => d.type === activeDocument.type);
    return sameTypeDocs.length > 1 ? sameTypeDocs : documents;
  }, [activeDocument, documents]);

  const currentIndex = activeDocument ? currentPool.findIndex((d: DocumentRecord) => d.id === activeDocument.id) : -1;
  const hasNextDocument = currentIndex >= 0 && currentIndex < currentPool.length - 1;
  const hasPrevDocument = currentIndex > 0;
  const currentDocumentIndex = currentIndex >= 0 ? currentIndex + 1 : 1;
  const totalDocumentsCount = currentPool.length;

  const openNextDocument = useCallback(() => {
    if (activeDocument) {
      const idx = currentPool.findIndex((d: DocumentRecord) => d.id === activeDocument.id);
      if (idx >= 0 && idx < currentPool.length - 1) {
        openDocument(currentPool[idx + 1]);
      }
    }
  }, [activeDocument, currentPool, openDocument]);

  const openPrevDocument = useCallback(() => {
    if (activeDocument) {
      const idx = currentPool.findIndex((d: DocumentRecord) => d.id === activeDocument.id);
      if (idx > 0) {
        openDocument(currentPool[idx - 1]);
      }
    }
  }, [activeDocument, currentPool, openDocument]);

  const openDocumentFromExternalUri = useCallback(async (uri: string): Promise<DocumentRecord | null> => {
    try {
      const doc = await importDocumentFromUri(uri);
      if (doc) {
        setDocuments((prev) => {
          const filtered = prev.filter((d) => d.uri !== doc.uri);
          return [doc, ...filtered];
        });
        openDocument(doc);
        return doc;
      }
      return null;
    } catch (e) {
      console.warn('Failed to open document from external uri:', e);
      return null;
    }
  }, [openDocument]);

  const toggleFavourite = useCallback((id: string) => {
    setDocuments((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, isFavourite: !item.isFavourite } : item
      )
    );
    setActiveDocument((prev) =>
      prev && prev.id === id ? { ...prev, isFavourite: !prev.isFavourite } : prev
    );
  }, []);

  const removeFromRecents = useCallback((id: string) => {
    setDocuments((prev) =>
      prev.map((item) => (item.id === id ? { ...item, isRecent: false } : item))
    );
  }, []);

  const deleteFromDevice = useCallback(async (id: string): Promise<boolean> => {
    setDocuments((prev) => prev.filter((item) => item.id !== id));
    if (activeDocument && activeDocument.id === id) {
      setActiveDocument(null);
    }
    setSelectedIds((prev) => prev.filter((selId) => selId !== id));
    return true;
  }, [activeDocument]);

  const updateReadingPosition = useCallback((id: string, page: number, totalPages?: number) => {
    setDocuments((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              lastReadPage: page,
              ...(totalPages !== undefined ? { totalPages } : {}),
            }
          : item
      )
    );
    setActiveDocument((prev) =>
      prev && prev.id === id
        ? {
            ...prev,
            lastReadPage: page,
            ...(totalPages !== undefined ? { totalPages } : {}),
          }
        : prev
    );
  }, []);

  const addAnnotation = useCallback((docId: string, annotation: Annotation) => {
    setDocuments((prev) =>
      prev.map((item) => {
        if (item.id !== docId) return item;
        const current = item.annotations || [];
        return { ...item, annotations: [...current, annotation] };
      })
    );
    setActiveDocument((prev) => {
      if (!prev || prev.id !== docId) return prev;
      const current = prev.annotations || [];
      return { ...prev, annotations: [...current, annotation] };
    });
  }, []);

  const removeAnnotation = useCallback((docId: string, annotationId: string) => {
    setDocuments((prev) =>
      prev.map((item) => {
        if (item.id !== docId) return item;
        return {
          ...item,
          annotations: (item.annotations || []).filter((a) => a.id !== annotationId),
        };
      })
    );
    setActiveDocument((prev) => {
      if (!prev || prev.id !== docId) return prev;
      return {
        ...prev,
        annotations: (prev.annotations || []).filter((a) => a.id !== annotationId),
      };
    });
  }, []);

  const addBookmark = useCallback((docId: string, pageNumber: number, title?: string) => {
    const newBookmark = {
      id: `bm-${Date.now()}`,
      pageNumber,
      title: title || `Page ${pageNumber}`,
      createdAt: Date.now(),
    };
    setDocuments((prev) =>
      prev.map((item) => {
        if (item.id !== docId) return item;
        return { ...item, bookmarks: [...(item.bookmarks || []), newBookmark] };
      })
    );
    setActiveDocument((prev) => {
      if (!prev || prev.id !== docId) return prev;
      return { ...prev, bookmarks: [...(prev.bookmarks || []), newBookmark] };
    });
  }, []);

  const removeBookmark = useCallback((docId: string, bookmarkId: string) => {
    setDocuments((prev) =>
      prev.map((item) => {
        if (item.id !== docId) return item;
        return {
          ...item,
          bookmarks: (item.bookmarks || []).filter((b) => b.id !== bookmarkId),
        };
      })
    );
    setActiveDocument((prev) => {
      if (!prev || prev.id !== docId) return prev;
      return {
        ...prev,
        bookmarks: (prev.bookmarks || []).filter((b) => b.id !== bookmarkId),
      };
    });
  }, []);

  const importDocument = useCallback(async (): Promise<DocumentRecord | null> => {
    const pickedDocs = await pickDocumentsFromSystem();
    if (pickedDocs.length > 0) {
      setDocuments((prev) => {
        const existingUris = new Set(prev.map((d) => d.uri));
        const newItems = pickedDocs.filter((d) => !existingUris.has(d.uri));
        return [...newItems, ...prev];
      });
      openDocument(pickedDocs[0]);
      return pickedDocs[0];
    }
    return null;
  }, [openDocument]);

  const clearAllDocuments = useCallback(async () => {
    setDocuments([]);
    setActiveDocument(null);
    setSelectedIds([]);
    await saveDocumentsToStorage([]);
  }, []);

  const toggleSelection = useCallback((id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  }, []);

  const selectAll = useCallback(() => {
    setSelectedIds(documents.map((d) => d.id));
  }, [documents]);

  const clearSelection = useCallback(() => {
    setSelectedIds([]);
  }, []);

  const bulkDelete = useCallback(async () => {
    setDocuments((prev) => prev.filter((doc) => !selectedIds.includes(doc.id)));
    setActiveDocument((prev) => (prev && selectedIds.includes(prev.id) ? null : prev));
    setSelectedIds([]);
  }, [selectedIds]);

  const bulkShare = useCallback(async () => {
    if (selectedIds.length === 0) return;
    const firstDoc = documents.find((d) => d.id === selectedIds[0]);
    if (firstDoc) {
      await shareFileNative(firstDoc.uri, firstDoc.name);
    }
    setSelectedIds([]);
  }, [selectedIds, documents]);

  const rescanDocuments = useCallback(async () => {
    setIsScanning(true);
    try {
      const currentSaf = authorizedFolderUri || (await loadAuthorizedFolderUri());
      const { documents: scanned, authorizedUri } = await scanStorageDirectory(currentSaf, true);
      if (authorizedUri && authorizedUri !== authorizedFolderUri) {
        setAuthorizedFolderUri(authorizedUri);
        await saveAuthorizedFolderUri(authorizedUri);
      }
      if (scanned && scanned.length > 0) {
        setDocuments((prev) => {
          const prevMap = new Map(prev.map((d) => [d.uri, d]));
          const merged = [...prev];
          for (const item of scanned) {
            if (!prevMap.has(item.uri)) {
              merged.push(item);
            }
          }
          return merged;
        });
      }
    } catch (err) {
      console.warn('Rescan error:', err);
    } finally {
      setIsScanning(false);
    }
  }, [authorizedFolderUri]);

  return (
    <DocumentContext.Provider
      value={{
        documents,
        activeDocument,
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
        closeDocument,
        openNextDocument,
        openPrevDocument,
        hasNextDocument,
        hasPrevDocument,
        currentDocumentIndex,
        totalDocumentsCount,
        openDocumentFromExternalUri,
        toggleFavourite,
        removeFromRecents,
        deleteFromDevice,
        updateReadingPosition,
        addAnnotation,
        removeAnnotation,
        addBookmark,
        removeBookmark,
        importDocument,
        clearAllDocuments,
        bulkDelete,
        bulkShare,
        isScanning,
        isLoadedFromStorage,
        authorizedFolderUri,
        rescanDocuments,
      }}
    >
      {children}
    </DocumentContext.Provider>
  );
};

export const useDocuments = (): DocumentContextType => {
  const context = useContext(DocumentContext);
  if (!context) {
    throw new Error('useDocuments must be used within a DocumentProvider');
  }
  return context;
};
