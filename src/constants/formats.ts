import type { DocumentType } from '../types/document';

export interface FormatMeta {
  type: DocumentType;
  label: string;
  extensions: string[];
  color: string;
  lightColor: string;
  category: 'primary' | 'office' | 'text' | 'ebook';
  isRenderSupportedOffline: boolean;
  canAnnotate: boolean;
}

export const FORMAT_REGISTRY: Record<DocumentType, FormatMeta> = {
  pdf: {
    type: 'pdf',
    label: 'PDF',
    extensions: ['.pdf'],
    color: '#FF5E62',
    lightColor: '#D9383C',
    category: 'primary',
    isRenderSupportedOffline: true,
    canAnnotate: true,
  },
  docx: {
    type: 'docx',
    label: 'Word',
    extensions: ['.docx', '.doc', '.odt', '.rtf'],
    color: '#3B82F6',
    lightColor: '#1D4ED8',
    category: 'office',
    isRenderSupportedOffline: true,
    canAnnotate: false,
  },
  xlsx: {
    type: 'xlsx',
    label: 'Excel',
    extensions: ['.xlsx', '.xlsm', '.xls', '.ods'],
    color: '#10B981',
    lightColor: '#059669',
    category: 'office',
    isRenderSupportedOffline: true,
    canAnnotate: false,
  },
  pptx: {
    type: 'pptx',
    label: 'PowerPoint',
    extensions: ['.pptx', '.ppt', '.ppsx', '.odp', '.key'],
    color: '#F97316',
    lightColor: '#EA580C',
    category: 'office',
    isRenderSupportedOffline: true,
    canAnnotate: false,
  },
  txt: {
    type: 'txt',
    label: 'Text',
    extensions: [
      '.txt', '.log', '.json', '.xml', '.html', '.htm',
      '.ini', '.conf', '.yaml', '.yml', '.ics', '.vcf',
      '.eml', '.geojson', '.kml'
    ],
    color: '#8B5CF6',
    lightColor: '#6D28D9',
    category: 'text',
    isRenderSupportedOffline: true,
    canAnnotate: false,
  },
  md: {
    type: 'md',
    label: 'Markdown',
    extensions: ['.md', '.markdown'],
    color: '#06B6D4',
    lightColor: '#0891B2',
    category: 'text',
    isRenderSupportedOffline: true,
    canAnnotate: false,
  },
  csv: {
    type: 'csv',
    label: 'CSV',
    extensions: ['.csv', '.tsv'],
    color: '#14B8A6',
    lightColor: '#0D9488',
    category: 'text',
    isRenderSupportedOffline: true,
    canAnnotate: false,
  },
  epub: {
    type: 'epub',
    label: 'eBook',
    extensions: ['.epub', '.mobi', '.azw'],
    color: '#EC4899',
    lightColor: '#DB2777',
    category: 'ebook',
    isRenderSupportedOffline: true,
    canAnnotate: false,
  },
  unknown: {
    type: 'unknown',
    label: 'Document',
    extensions: [],
    color: '#6B7280',
    lightColor: '#4B5563',
    category: 'primary',
    isRenderSupportedOffline: false,
    canAnnotate: false,
  },
};

export const getFormatFromFilename = (filename: string): DocumentType => {
  const lower = filename.toLowerCase();
  for (const [type, meta] of Object.entries(FORMAT_REGISTRY)) {
    if (meta.extensions.some((ext) => lower.endsWith(ext))) {
      return type as DocumentType;
    }
  }
  return 'unknown';
};

export const formatFileSize = (bytes: number): string => {
  if (!Number.isFinite(bytes) || bytes < 0) return '0 B';
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};
