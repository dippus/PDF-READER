import React from 'react';
import { View, StyleSheet } from 'react-native';
import { DocumentRecord } from '../types/document';
import { PDFReader } from '../components/viewers/PDFViewer/PDFReader';
import { DocxReader } from '../components/viewers/OfficeViewer/DocxReader';
import { XlsxReader } from '../components/viewers/OfficeViewer/XlsxReader';
import { EpubReader } from '../components/viewers/EbookViewer/EpubReader';
import { TextViewer } from '../components/viewers/TextViewer/TextViewer';
import { FallbackViewer } from '../components/viewers/FallbackViewer';

interface DocumentViewerScreenProps {
  document: DocumentRecord;
  onBack: () => void;
}

export const DocumentViewerScreen = ({
  document,
  onBack,
}: DocumentViewerScreenProps) => {
  switch (document.type) {
    case 'pdf':
      return <PDFReader document={document} onBack={onBack} />;
    case 'docx':
      return <DocxReader document={document} onBack={onBack} />;
    case 'xlsx':
      return <XlsxReader document={document} onBack={onBack} />;
    case 'epub':
      return <EpubReader document={document} onBack={onBack} />;
    case 'txt':
    case 'md':
    case 'csv':
      return <TextViewer document={document} onBack={onBack} />;
    default:
      return <FallbackViewer document={document} onBack={onBack} />;
  }
};
