import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { ChevronLeft, Printer, Presentation, ExternalLink, SkipBack, SkipForward, ZoomIn, ZoomOut } from 'lucide-react-native';
import { DocumentRecord } from '../../../types/document';
import { useGlassTheme } from '../../../context/ThemeContext';
import { useDocuments } from '../../../context/DocumentContext';
import { openDocumentInExternalApp, printDocumentNative } from '../../../services/fileService';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { parsePptxSlides } from '../../../services/documentParser';
import { GlassSurface } from '../../common/GlassSurface';

interface PptxReaderProps {
  document: DocumentRecord;
  onBack: () => void;
}

export const PptxReader = ({ document, onBack }: PptxReaderProps) => {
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
  const [slides, setSlides] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [parseError, setParseError] = useState<string | null>(null);
  const [fontSize, setFontSize] = useState<number>(14);

  const cleanDocTitle = document.name.replace(/\.[^/.]+$/, '').replace(/_/g, ' ');

  useEffect(() => {
    let isMounted = true;
    (async () => {
      if (!/\.(pptx|ppsx)$/i.test(document.name)) {
        if (isMounted) {
          setParseError('Legacy presentation formats (.ppt, .odp, .key) require an external presentation app.');
          setIsLoading(false);
        }
        return;
      }
      setIsLoading(true);
      try {
        const parsedSlides = await parsePptxSlides(document.uri);
        if (isMounted) {
          setSlides(parsedSlides);
        }
      } catch (error) {
        if (isMounted) setParseError(error instanceof Error ? error.message : 'Could not read this presentation.');
      } finally {
        if (isMounted) setIsLoading(false);
      }
    })();
    return () => {
      isMounted = false;
    };
  }, [document.uri, document.name]);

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
              Doc {currentDocumentIndex} of {totalDocumentsCount} • {slides.length} slides • Presentation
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

          {/* Zoom Out Slide Text */}
          <TouchableOpacity
            onPress={() => setFontSize((s) => Math.max(12, s - 2))}
            style={styles.iconBtn}
            accessibilityLabel="Zoom text out"
          >
            <ZoomOut size={17} color={theme.colors.textSecondary} />
          </TouchableOpacity>

          {/* Zoom In Slide Text */}
          <TouchableOpacity
            onPress={() => setFontSize((s) => Math.min(24, s + 2))}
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
            accessibilityLabel="Open with PowerPoint"
          >
            <ExternalLink size={17} color={theme.colors.accent} />
          </TouchableOpacity>
        </View>
      </GlassSurface>

      {/* Presentation Reading View */}
      {isLoading ? (
        <View style={styles.loadingWrapper}>
          <ActivityIndicator size="large" color={theme.colors.accent} />
          <Text style={[styles.loadingText, { color: theme.colors.textSecondary }]}>
            Loading presentation slides...
          </Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={true}>
          {/* Hero Slide Card */}
          <View style={[styles.slideCard, { backgroundColor: theme.colors.glassSurface, borderColor: theme.colors.glassBorder }]}>
            <View style={styles.slideHeader}>
              <View style={[styles.badge, { backgroundColor: '#F97316' + '20', borderColor: '#F97316' }]}>
                <Presentation size={14} color="#F97316" />
                <Text style={[styles.badgeText, { color: '#F97316' }]}>POWERPOINT SLIDES</Text>
              </View>
              <Text style={[styles.slideIndex, { color: theme.colors.textSecondary }]}>{slides.length} slides</Text>
            </View>

            <Text style={[styles.slideTitle, { color: theme.colors.textPrimary }]}>{cleanDocTitle}</Text>
            <Text style={[styles.slideMeta, { color: theme.colors.textSecondary }]}>
              File Size: {(document.sizeBytes / 1024).toFixed(1)} KB • Modified: {new Date(document.modifiedAt).toLocaleDateString()}
            </Text>

            <View style={styles.actionRow}>
              <TouchableOpacity
                onPress={() => openDocumentInExternalApp(document.uri, document.name)}
                style={[styles.primaryActionBtn, { backgroundColor: theme.colors.accent }]}
              >
                <ExternalLink size={16} color="#FFFFFF" style={{ marginRight: 6 }} />
                <Text style={styles.primaryActionBtnText}>Open with PowerPoint / WPS</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Individual Slide Cards */}
          {slides.length > 0 ? (
            slides.map((slideText, index) => (
              <View
                key={index}
                style={[
                  styles.contentCard,
                  { backgroundColor: theme.colors.glassSurface, borderColor: theme.colors.glassBorder },
                ]}
              >
                <View style={styles.slideHeader}>
                  <Text style={[styles.sectionHeading, { color: theme.colors.accent }]}>
                    Slide {index + 1}
                  </Text>
                  <Text style={[styles.slideIndex, { color: theme.colors.textMuted }]}>
                    {index + 1} / {slides.length}
                  </Text>
                </View>

                {slideText.split('\n').filter(Boolean).map((line, lIdx) => (
                  <Text
                    key={lIdx}
                    style={[
                      styles.extractedText,
                      { color: theme.colors.textPrimary, fontSize, lineHeight: Math.round(fontSize * 1.5) },
                      lIdx === 0 && { fontWeight: '700', fontSize: fontSize + 2 },
                    ]}
                    selectable
                  >
                    {lIdx > 0 ? `• ${line}` : line}
                  </Text>
                ))}
              </View>
            ))
          ) : (
            <View style={[styles.contentCard, { backgroundColor: theme.colors.glassSurface, borderColor: theme.colors.glassBorder }]}>
              <View style={styles.infoBox}>
                <Text style={[styles.infoTitle, { color: theme.colors.textPrimary }]}>
                  {parseError || 'This presentation contains no readable slide text.'}
                </Text>
                <Text style={[styles.infoDesc, { color: theme.colors.textSecondary }]}>
                  Open with PowerPoint or WPS Office to view layout, animations, and graphics.
                </Text>
              </View>
            </View>
          )}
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
    fontSize: 13,
  },
  scrollContent: {
    padding: 16,
    gap: 16,
  },
  slideCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 20,
    gap: 12,
  },
  slideHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  slideIndex: {
    fontSize: 12,
    fontWeight: '600',
  },
  slideTitle: {
    fontSize: 20,
    fontWeight: '800',
    marginTop: 6,
  },
  slideMeta: {
    fontSize: 12,
  },
  actionRow: {
    flexDirection: 'column',
    gap: 10,
    marginTop: 8,
  },
  primaryActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 10,
  },
  primaryActionBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
  secondaryActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 11,
    paddingHorizontal: 16,
    borderRadius: 10,
    borderWidth: 1,
  },
  secondaryActionBtnText: {
    fontWeight: '600',
    fontSize: 13,
  },
  contentCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 20,
    gap: 12,
  },
  sectionHeading: {
    fontSize: 16,
    fontWeight: '700',
  },
  extractedText: {
    fontSize: 14,
    lineHeight: 22,
  },
  infoBox: {
    gap: 6,
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  infoDesc: {
    fontSize: 13,
    lineHeight: 20,
  },
});
