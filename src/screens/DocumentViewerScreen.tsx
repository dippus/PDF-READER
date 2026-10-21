import React from 'react';
import { DocumentRecord } from '../types/document';
import { PDFReader } from '../components/viewers/PDFViewer/PDFReader';
import { DocxReader } from '../components/viewers/OfficeViewer/DocxReader';
import { XlsxReader } from '../components/viewers/OfficeViewer/XlsxReader';
import { EpubReader } from '../components/viewers/EbookViewer/EpubReader';
import { TextViewer } from '../components/viewers/TextViewer/TextViewer';
import { PptxReader } from '../components/viewers/OfficeViewer/PptxReader';
import { FallbackViewer } from '../components/viewers/FallbackViewer';
import { ErrorBoundary } from '../components/common/ErrorBoundary';

interface DocumentViewerScreenProps {
  document: DocumentRecord;
  onBack: () => void;
}

export const DocumentViewerScreen = ({
  document,
  onBack,
}: DocumentViewerScreenProps) => {
  const renderViewer = () => {
    switch (document.type) {
      case 'pdf':
        return <PDFReader key={document.id} document={document} onBack={onBack} />;
      case 'docx':
        return <DocxReader key={document.id} document={document} onBack={onBack} />;
      case 'xlsx':
        return <XlsxReader key={document.id} document={document} onBack={onBack} />;
      case 'pptx':
        return <PptxReader key={document.id} document={document} onBack={onBack} />;
      case 'epub':
        return <EpubReader key={document.id} document={document} onBack={onBack} />;
      case 'txt':
      case 'md':
      case 'csv':
        return <TextViewer key={document.id} document={document} onBack={onBack} />;
      default:
        return <FallbackViewer key={document.id} document={document} onBack={onBack} />;
    }
  };

  return (
    <ErrorBoundary
      title="Document Error"
      description={`Could not display "${document.name}". Tap reload or return to library.`}
      onReset={onBack}
    >
      {renderViewer()}
    </ErrorBoundary>
  );
};
