import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { DocumentRecord, DocumentType, Annotation } from '../types/document';
import { SAMPLE_DOCUMENTS } from '../constants/sampleData';
import { pickDocumentFromSystem, shareFileNative } from '../services/fileService';
import { saveDocumentsToStorage, loadDocumentsFromStorage } from '../services/storageService';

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
  toggleFavourite: (id: string) => void;
  removeFromRecents: (id: string) => void;
  deleteFromDevice: (id: string) => Promise<boolean>;
  updateReadingPosition: (id: string, page: number) => void;
  addAnnotation: (docId: string, annotation: Annotation) => void;
  removeAnnotation: (docId: string, annotationId: string) => void;
  addBookmark: (docId: string, pageNumber: number, title?: string) => void;
  removeBookmark: (docId: string, bookmarkId: string) => void;
  importDocument: () => Promise<DocumentRecord | null>;
  resetToSampleCorpus: () => Promise<void>;
  
  // Bulk Actions
  bulkDelete: () => Promise<void>;
  bulkShare: () => Promise<void>;
  
  // Scanning & Persistence Status
  isScanning: boolean;
  isLoadedFromStorage: boolean;
  rescanDocuments: () => Promise<void>;
}

const DocumentContext = createContext<DocumentContextType | undefined>(undefined);

export const DocumentProvider = ({ children }: { children: ReactNode }) => {
  const [documents, setDocuments] = useState<DocumentRecord[]>(SAMPLE_DOCUMENTS);
  const [isLoadedFromStorage, setIsLoadedFromStorage] = useState<boolean>(false);
  const [activeDocument, setActiveDocument] = useState<DocumentRecord | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeFilter, setActiveFilter] = useState<'all' | DocumentType>('all');
  const [sortBy, setSortBy] = useState<'name' | 'modified' | 'size'>('modified');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const isSelectionMode = selectedIds.length > 0;
  const [isScanning, setIsScanning] = useState<boolean>(false);

  // 1. Initial Load from Persistent Storage
  useEffect(() => {
    (async () => {
      const stored = await loadDocumentsFromStorage();
      if (stored && Array.isArray(stored) && stored.length > 0) {
        setDocuments(stored);
      } else {
        // First run: save sample documents
        await saveDocumentsToStorage(SAMPLE_DOCUMENTS);
      }
      setIsLoadedFromStorage(true);
    })();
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

  const updateReadingPosition = useCallback((id: string, page: number) => {
    setDocuments((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, lastReadPage: page } : item
      )
    );
    setActiveDocument((prev) =>
      prev && prev.id === id ? { ...prev, lastReadPage: page } : prev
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
    const doc = await pickDocumentFromSystem();
    if (doc) {
      setDocuments((prev) => [doc, ...prev]);
      return doc;
    }
    return null;
  }, []);

  const resetToSampleCorpus = useCallback(async () => {
    setDocuments(SAMPLE_DOCUMENTS);
    await saveDocumentsToStorage(SAMPLE_DOCUMENTS);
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
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setIsScanning(false);
  }, []);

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
        toggleFavourite,
        removeFromRecents,
        deleteFromDevice,
        updateReadingPosition,
        addAnnotation,
        removeAnnotation,
        addBookmark,
        removeBookmark,
        importDocument,
        resetToSampleCorpus,
        bulkDelete,
        bulkShare,
        isScanning,
        isLoadedFromStorage,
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
