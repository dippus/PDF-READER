import React, { useState, useEffect, useMemo } from 'react';
import { Platform, View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { ChevronLeft, Share2, Printer, Copy, Check, SkipBack, SkipForward, ZoomIn, ZoomOut, ExternalLink } from 'lucide-react-native';
import { DocumentRecord } from '../../../types/document';
import { useGlassTheme } from '../../../context/ThemeContext';
import { useDocuments } from '../../../context/DocumentContext';
import {
  copyTextToClipboard,
  openDocumentInExternalApp,
  printDocumentNative,
  readDocumentTextContent,
} from '../../../services/fileService';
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
  const [readFailed, setReadFailed] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [fontSize, setFontSize] = useState<number>(14);
  const [charLimit, setCharLimit] = useState<number>(200000);

  const isMarkdown = document.type === 'md';
  const isJson = /\.json$/i.test(document.name);

  useEffect(() => {
    let isMounted = true;
    (async () => {
      setIsLoading(true);
      setReadFailed(false);
      const dynamicContent = await readDocumentTextContent(document.uri);
      if (isMounted) {
        if (dynamicContent !== null) {
          setFileContent(dynamicContent);
        } else {
          setFileContent(null);
          setReadFailed(true);
        }
        setIsLoading(false);
      }
    })();
    return () => {
      isMounted = false;
    };
  }, [document.uri]);

  const activeText = useMemo(() => {
    if (fileContent === null) return '';
    if (isJson) {
      try {
        return JSON.stringify(JSON.parse(fileContent), null, 2);
      } catch {
        return fileContent;
      }
    }
    return fileContent;
  }, [fileContent, isJson]);

  const isTruncated = activeText.length > charLimit;
  const displayedText = isTruncated ? activeText.slice(0, charLimit) : activeText;
  const lineCount = activeText ? activeText.split('\n').length : 0;
  const wordCount = activeText ? activeText.split(/\s+/).filter(Boolean).length : 0;

  const handleCopy = async () => {
    if (!activeText) return;
    const ok = await copyTextToClipboard(activeText);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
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
          <TouchableOpacity
            onPress={openPrevDocument}
            disabled={!hasPrevDocument}
            style={[styles.iconBtn, !hasPrevDocument && { opacity: 0.3 }]}
            accessibilityLabel="Previous Document"
          >
            <SkipBack size={17} color={theme.colors.textPrimary} />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={openNextDocument}
            disabled={!hasNextDocument}
            style={[styles.iconBtn, !hasNextDocument && { opacity: 0.3 }]}
            accessibilityLabel="Next Document"
          >
            <SkipForward size={17} color={theme.colors.textPrimary} />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setFontSize((s) => Math.max(11, s - 1))}
            style={styles.iconBtn}
            accessibilityLabel="Decrease font"
          >
            <ZoomOut size={17} color={theme.colors.textSecondary} />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setFontSize((s) => Math.min(26, s + 1))}
            style={styles.iconBtn}
            accessibilityLabel="Increase font"
          >
            <ZoomIn size={17} color={theme.colors.textSecondary} />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleCopy}
            disabled={!activeText}
            style={[styles.iconBtn, !activeText && { opacity: 0.3 }]}
            accessibilityLabel="Copy content"
          >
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

      {isLoading ? (
        <View style={styles.loadingWrapper}>
          <ActivityIndicator size="large" color={theme.colors.accent} />
          <Text style={[styles.loadingText, { color: theme.colors.textSecondary }]}>
            Loading document content...
          </Text>
        </View>
      ) : readFailed ? (
        <View style={styles.errorState}>
          <Text style={[styles.errorTitle, { color: theme.colors.textPrimary }]}>
            Could not read this text file
          </Text>
          <Text style={[styles.errorSub, { color: theme.colors.textSecondary }]}>
            The file may have been moved, use an unsupported encoding, or require another app.
          </Text>
          <TouchableOpacity
            onPress={() => openDocumentInExternalApp(document.uri, document.name)}
            style={[styles.externalBtn, { backgroundColor: theme.colors.accent }]}
          >
            <ExternalLink size={16} color="#FFFFFF" />
            <Text style={styles.externalBtnText}>Open with External App</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView contentContainerStyle={[styles.scrollBody, { paddingBottom: Math.max(24, insets.bottom + 12) }]} showsVerticalScrollIndicator={true}>
          <View style={styles.textCanvas}>
            <Text
              style={[
                styles.contentFont,
                { fontSize, lineHeight: Math.round(fontSize * 1.6) },
                isMarkdown ? styles.markdownFont : styles.monospaceFont,
              ]}
              selectable
            >
              {displayedText.length > 0 ? displayedText : '(This file is empty)'}
            </Text>
            {isTruncated && (
              <TouchableOpacity
                onPress={() => setCharLimit((prev) => prev + 200000)}
                style={[styles.loadMoreBtn, { backgroundColor: theme.colors.accent }]}
              >
                <Text style={styles.loadMoreText}>
                  Showing first {displayedText.length.toLocaleString()} of {activeText.length.toLocaleString()} chars — Load More
                </Text>
              </TouchableOpacity>
            )}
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
  errorState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 28,
    gap: 10,
  },
  errorTitle: {
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
  },
  errorSub: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
  },
  externalBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 10,
    marginTop: 8,
  },
  externalBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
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
    fontFamily: Platform.select({ ios: 'Menlo', android: 'monospace', default: 'monospace' }),
    fontSize: 13,
    lineHeight: 20,
    color: '#111827',
  },
  loadMoreBtn: {
    marginTop: 16,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  loadMoreText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
});
