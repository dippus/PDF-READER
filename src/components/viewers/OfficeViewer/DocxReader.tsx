import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { ChevronLeft, Printer, FileText, ZoomIn, ZoomOut, ExternalLink } from 'lucide-react-native';
import { DocumentRecord } from '../../../types/document';
import { formatFileSize } from '../../../constants/formats';
import { useGlassTheme } from '../../../context/ThemeContext';
import { useDocuments } from '../../../context/DocumentContext';
import { openDocumentInExternalApp, printDocumentNative } from '../../../services/fileService';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { parseDocxText } from '../../../services/documentParser';
import { GlassSurface } from '../../common/GlassSurface';

interface DocxReaderProps {
  document: DocumentRecord;
  onBack: () => void;
}

export const DocxReader = ({ document, onBack }: DocxReaderProps) => {
  const { theme, isDark } = useGlassTheme();
  const insets = useSafeAreaInsets();
  const { currentDocumentIndex, totalDocumentsCount } = useDocuments();
  const [extractedText, setExtractedText] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [parseError, setParseError] = useState<string | null>(null);
  const [fontSize, setFontSize] = useState<number>(15);

  const cleanDocTitle = document.name.replace(/\.[^/.]+$/, '').replace(/_/g, ' ');

  useEffect(() => {
    let isMounted = true;
    (async () => {
      if (!/\.docx$/i.test(document.name)) {
        if (isMounted) {
          setParseError('Legacy Word formats (.doc, .rtf, .odt) require an external Word/Office app.');
          setIsLoading(false);
        }
        return;
      }
      setIsLoading(true);
      try {
        const text = await parseDocxText(document.uri);
        if (isMounted) setExtractedText(text);
      } catch (error) {
        if (isMounted) setParseError(error instanceof Error ? error.message : 'Could not read this Word file.');
      } finally {
        if (isMounted) setIsLoading(false);
      }
    })();
    return () => {
      isMounted = false;
    };
  }, [document.uri, document.name]);

  const paragraphs = extractedText ? extractedText.split('\n\n').filter(Boolean) : [];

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
              Doc {currentDocumentIndex} of {totalDocumentsCount} • Word Document
            </Text>
          </View>
        </View>

        <View style={styles.topBarRight}>
          {/* Zoom Out Font */}
          <TouchableOpacity
            onPress={() => setFontSize((s) => Math.max(12, s - 2))}
            style={styles.iconBtn}
            accessibilityLabel="Zoom text out"
          >
            <ZoomOut size={17} color={theme.colors.textSecondary} />
          </TouchableOpacity>

          {/* Zoom In Font */}
          <TouchableOpacity
            onPress={() => setFontSize((s) => Math.min(28, s + 2))}
            style={styles.iconBtn}
            accessibilityLabel="Zoom text in"
          >
            <ZoomIn size={17} color={theme.colors.textSecondary} />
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
            accessibilityLabel="Open with Microsoft Word"
          >
            <ExternalLink size={17} color={theme.colors.accent} />
          </TouchableOpacity>
        </View>
      </GlassSurface>

      {/* Document Reading View */}
      {isLoading ? (
        <View style={styles.loadingWrapper}>
          <ActivityIndicator size="large" color={theme.colors.accent} />
          <Text style={[styles.loadingText, { color: theme.colors.textSecondary }]}>
            Loading Word document structure...
          </Text>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: Math.max(24, insets.bottom + 16) },
          ]}
          showsVerticalScrollIndicator={true}
        >
          <View
            style={[
              styles.docPage,
              { backgroundColor: isDark ? '#131A2B' : '#FFFFFF' },
            ]}
          >
            <View style={styles.docHeaderBadge}>
              <FileText size={16} color={isDark ? '#60A5FA' : '#2563EB'} />
              <Text style={[styles.docHeaderText, { color: isDark ? '#60A5FA' : '#2563EB' }]}>
                WORD DOCUMENT (.DOCX)
              </Text>
            </View>

            <Text style={[styles.heading1, { color: isDark ? '#F1F5F9' : '#1E293B' }]}>
              {cleanDocTitle}
            </Text>
            <Text style={[styles.metaLine, { color: isDark ? '#94A3B8' : '#64748B' }]}>
              Modified: {new Date(document.modifiedAt).toLocaleDateString()} • Size: {formatFileSize(document.sizeBytes)} • {paragraphs.length} paragraphs
            </Text>

            {/* 1-Tap Original View Button */}
            <TouchableOpacity
              onPress={() => openDocumentInExternalApp(document.uri, document.name)}
              style={[
                styles.openExternalBanner,
                {
                  backgroundColor: isDark ? 'rgba(59, 130, 246, 0.16)' : '#EFF6FF',
                  borderColor: isDark ? 'rgba(96, 165, 250, 0.35)' : '#BFDBFE',
                },
              ]}
              activeOpacity={0.8}
            >
              <ExternalLink size={15} color={isDark ? '#60A5FA' : '#2563EB'} />
              <Text style={[styles.openExternalBannerText, { color: isDark ? '#93C5FD' : '#1D4ED8' }]}>
                Open in Microsoft Word / Office App
              </Text>
            </TouchableOpacity>

            <View style={[styles.divider, { backgroundColor: isDark ? '#263248' : '#E2E8F0' }]} />

            {paragraphs.length > 0 ? (
              paragraphs.map((p, pIdx) => (
                <Text
                  key={pIdx}
                  style={[
                    styles.paragraph,
                    {
                      color: isDark ? '#CBD5E1' : '#334155',
                      fontSize,
                      lineHeight: Math.round(fontSize * 1.6),
                    },
                  ]}
                  selectable
                >
                  {p}
                </Text>
              ))
            ) : (
              <View style={styles.emptyCard}>
                <Text style={[styles.paragraph, { color: isDark ? '#CBD5E1' : '#334155' }]}>
                  {parseError || 'This Word document contains complex binary formatting.'}
                </Text>
                <TouchableOpacity
                  onPress={() => openDocumentInExternalApp(document.uri, document.name)}
                  style={[styles.primaryActionBtn, { backgroundColor: '#2563EB' }]}
                >
                  <Text style={styles.primaryActionText}>Open in Microsoft Word / Docs</Text>
                </TouchableOpacity>
              </View>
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
    marginRight: 8,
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
    gap: 4,
  },
  iconBtn: {
    padding: 8,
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
  scrollContent: {
    padding: 16,
    alignItems: 'center',
  },
  docPage: {
    width: '100%',
    maxWidth: 620,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 28,
    shadowColor: '#000000',
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 4,
  },
  docHeaderBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 16,
  },
  docHeaderText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#2563EB',
    letterSpacing: 0.5,
  },
  heading1: {
    fontSize: 22,
    fontWeight: '800',
    color: '#1E293B',
    marginBottom: 4,
  },
  metaLine: {
    fontSize: 12,
    color: '#64748B',
    marginBottom: 16,
  },
  divider: {
    height: 1,
    backgroundColor: '#E2E8F0',
    marginBottom: 16,
  },
  heading2: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1E293B',
    marginTop: 14,
    marginBottom: 8,
  },
  paragraph: {
    fontSize: 14,
    lineHeight: 22,
    color: '#334155',
    marginBottom: 12,
  },
  bulletList: {
    gap: 6,
    marginBottom: 14,
    paddingLeft: 8,
  },
  bulletItem: {
    fontSize: 14,
    lineHeight: 20,
    color: '#334155',
  },
  openExternalBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 8,
    marginBottom: 16,
  },
  openExternalBannerText: {
    color: '#1D4ED8',
    fontSize: 13,
    fontWeight: '700',
  },
  emptyCard: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  primaryActionBtn: {
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 8,
    marginTop: 12,
  },
  primaryActionText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
  },
});
