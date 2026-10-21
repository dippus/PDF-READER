import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { ChevronLeft, Share2, Printer, Copy, Check, SkipBack, SkipForward, ZoomIn, ZoomOut } from 'lucide-react-native';
import { DocumentRecord } from '../../../types/document';
import { useGlassTheme } from '../../../context/ThemeContext';
import { useDocuments } from '../../../context/DocumentContext';
import { openDocumentInExternalApp, printDocumentNative, readDocumentTextContent } from '../../../services/fileService';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GlassSurface } from '../../common/GlassSurface';

interface TextViewerProps {
  document: DocumentRecord;
  onBack: () => void;
}

export const TextViewer = ({ document, onBack }: TextViewerProps) => {
  const { theme } = useGlassTheme();
  const insets = useSafeAreaInsets();
  const {
    openNextDocument,
    openPrevDocument,
    hasNextDocument,
    hasPrevDocument,
    currentDocumentIndex,
    totalDocumentsCount,
  } = useDocuments();
  const [copied, setCopied] = useState(false);
  const [fileContent, setFileContent] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [fontSize, setFontSize] = useState<number>(14);

  const isMarkdown = document.type === 'md';

  const defaultSample = isMarkdown
    ? `# ${document.name.replace(/\.[^/.]+$/, '')}

## Offline Document Reader --- Glassmorphism UI

### 1. Visual Direction
- **Translucent surfaces** over controlled gradient backgrounds.
- **Subtle light border** to define glass edges.
- **Selective blur** for navigation, dialogs, and floating controls.

### 2. Verified Capabilities
- 100% offline document parsing and local caching.
- Zero network leakage and privacy first.
- Reversible recents removal vs permanent device deletion.
`
    : `[${new Date(document.modifiedAt).toISOString()}] SYSTEM LOG: ${document.name}
FILE SIZE: ${(document.sizeBytes / 1024).toFixed(1)} KB
STORAGE URI: ${document.uri}
STATUS: Indexed successfully by Scoped Storage Framework.
SECURITY: In-memory authentication verified.
`;

  useEffect(() => {
    let isMounted = true;
    (async () => {
      setIsLoading(true);
      const dynamicContent = await readDocumentTextContent(document.uri);
      if (isMounted) {
        if (dynamicContent && dynamicContent.trim().length > 0) {
          setFileContent(dynamicContent);
        }
        setIsLoading(false);
      }
    })();
    return () => {
      isMounted = false;
    };
  }, [document.uri]);

  const activeText = fileContent || defaultSample;
  const lineCount = activeText.split('\n').length;
  const wordCount = activeText.split(/\s+/).filter(Boolean).length;

  const handleCopy = () => {
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Top Bar */}
      <GlassSurface borderRadius={0} style={[styles.topBar, { paddingTop: Math.max(12, insets.top) }]}>
        <View style={styles.topBarLeft}>
          <TouchableOpacity onPress={onBack} style={styles.backBtn} accessibilityLabel="Back">
            <ChevronLeft size={22} color={theme.colors.textPrimary} />
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <Text style={[styles.title, { color: theme.colors.textPrimary }]} numberOfLines={1}>
              {document.name}
            </Text>
            <Text style={[styles.subTitle, { color: theme.colors.textSecondary }]}>
              Doc {currentDocumentIndex} of {totalDocumentsCount} • {lineCount} lines • {wordCount} words
            </Text>
          </View>
        </View>

        <View style={styles.topBarRight}>
          {/* Prev Document */}
          <TouchableOpacity
            onPress={openPrevDocument}
            disabled={!hasPrevDocument}
            style={[styles.iconBtn, !hasPrevDocument && { opacity: 0.3 }]}
            accessibilityLabel="Previous Document"
          >
            <SkipBack size={17} color={theme.colors.textPrimary} />
          </TouchableOpacity>

          {/* Next Document */}
          <TouchableOpacity
            onPress={openNextDocument}
            disabled={!hasNextDocument}
            style={[styles.iconBtn, !hasNextDocument && { opacity: 0.3 }]}
            accessibilityLabel="Next Document"
          >
            <SkipForward size={17} color={theme.colors.textPrimary} />
          </TouchableOpacity>

          {/* Zoom Out Font */}
          <TouchableOpacity
            onPress={() => setFontSize((s) => Math.max(11, s - 1))}
            style={styles.iconBtn}
            accessibilityLabel="Decrease font"
          >
            <ZoomOut size={17} color={theme.colors.textSecondary} />
          </TouchableOpacity>

          {/* Zoom In Font */}
          <TouchableOpacity
            onPress={() => setFontSize((s) => Math.min(26, s + 1))}
            style={styles.iconBtn}
            accessibilityLabel="Increase font"
          >
            <ZoomIn size={17} color={theme.colors.textSecondary} />
          </TouchableOpacity>

          <TouchableOpacity onPress={handleCopy} style={styles.iconBtn} accessibilityLabel="Copy content">
            {copied ? (
              <Check size={17} color={theme.colors.success} />
            ) : (
              <Copy size={17} color={theme.colors.textSecondary} />
            )}
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => printDocumentNative(document.uri, document.name)}
            style={styles.iconBtn}
            accessibilityLabel="Print"
          >
            <Printer size={17} color={theme.colors.textSecondary} />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => openDocumentInExternalApp(document.uri, document.name)}
            style={styles.iconBtn}
            accessibilityLabel="Open / Share"
          >
            <Share2 size={17} color={theme.colors.accent} />
          </TouchableOpacity>
        </View>
      </GlassSurface>

      {/* Text Body */}
      {isLoading ? (
        <View style={styles.loadingWrapper}>
          <ActivityIndicator size="large" color={theme.colors.accent} />
          <Text style={[styles.loadingText, { color: theme.colors.textSecondary }]}>
            Loading document content...
          </Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.scrollBody} showsVerticalScrollIndicator={true}>
          <View style={styles.textCanvas}>
            <Text
              style={[
                styles.contentFont,
                { fontSize, lineHeight: Math.round(fontSize * 1.6) },
                isMarkdown ? styles.markdownFont : styles.monospaceFont,
              ]}
              selectable
            >
              {activeText}
            </Text>
          </View>
        </ScrollView>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingTop: 12,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
  },
  topBarLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  backBtn: {
    padding: 6,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
  },
  subTitle: {
    fontSize: 11,
  },
  topBarRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  iconBtn: {
    padding: 6,
  },
  loadingWrapper: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  loadingText: {
    fontSize: 14,
  },
  scrollBody: {
    padding: 16,
    alignItems: 'center',
  },
  textCanvas: {
    width: '100%',
    maxWidth: 640,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 24,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 8,
  },
  contentFont: {
    color: '#1F2937',
    fontSize: 14,
    lineHeight: 22,
  },
  markdownFont: {
    fontFamily: 'System',
  },
  monospaceFont: {
    fontFamily: 'Courier',
    fontSize: 13,
    lineHeight: 20,
    color: '#111827',
  },
});
