export type DocumentType =
  | 'pdf'
  | 'docx'
  | 'xlsx'
  | 'pptx'
  | 'txt'
  | 'md'
  | 'csv'
  | 'epub'
  | 'unknown';

export interface Annotation {
  id: string;
  pageNumber: number;
  type: 'highlight' | 'underline' | 'draw' | 'note';
  color: string;
  createdAt: number;
  // For freehand drawing
  paths?: Array<{ x: number; y: number }>;
  // For text highlight/underline
  rects?: Array<{ x: number; y: number; width: number; height: number }>;
  text?: string;
  noteText?: string;
}

export interface DocumentBookmark {
  id: string;
  pageNumber: number;
  title: string;
  createdAt: number;
}

export interface DocumentRecord {
  id: string;
  name: string;
  uri: string;
  type: DocumentType;
  sizeBytes: number;
  modifiedAt: number;
  lastOpenedAt?: number;
  lastReadPage?: number;
  totalPages?: number;
  isFavourite: boolean;
  isRecent: boolean;
  isPasswordProtected?: boolean;
  password?: string;
  annotations?: Annotation[];
  bookmarks?: DocumentBookmark[];
  sourceLocation?: 'internal' | 'imported' | 'sample';
}

export interface FilterOptions {
  type: 'all' | DocumentType;
  searchQuery: string;
  sortBy: 'name' | 'modified' | 'size';
  sortOrder: 'asc' | 'desc';
}
