import React, { useCallback, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Linking, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Pdf, { PdfRef } from 'react-native-pdf';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Share2,
  ZoomIn,
  ZoomOut,
  Book,
  Type,
  Maximize2,
  Minimize2,
  ExternalLink,
  SkipBack,
  SkipForward,
  Layers,
} from 'lucide-react-native';
import { DocumentRecord } from '../../../types/document';
import { useGlassTheme } from '../../../context/ThemeContext';
import { useDocuments } from '../../../context/DocumentContext';
import { shareFileNative } from '../../../services/fileService';
import { GlassSurface } from '../../common/GlassSurface';
import { PasswordPromptModal } from './PasswordPromptModal';
import { BookModeView } from './BookModeView';
import { BookTypographyModal, BookSettings } from './BookTypographyModal';

interface PDFReaderProps {
  document: DocumentRecord;
  onBack: () => void;
}

export const PDFReader = ({ document, onBack }: PDFReaderProps) => {
  const { theme, isDark } = useGlassTheme();
  const insets = useSafeAreaInsets();
  const {
    updateReadingPosition,
    addBookmark,
    removeBookmark,
    addAnnotation,
    openNextDocument,
    openPrevDocument,
    hasNextDocument,
    hasPrevDocument,
    currentDocumentIndex,
    totalDocumentsCount,
  } = useDocuments();
  const pdfRef = useRef<PdfRef>(null);
  const [currentPage, setCurrentPage] = useState(Math.max(1, document.lastReadPage || 1));
  const [totalPages, setTotalPages] = useState(document.totalPages || 0);
  const [zoomLevel, setZoomLevel] = useState(1.0);
  const [displayScale, setDisplayScale] = useState(1.0);
  const [password, setPassword] = useState<string | undefined>();
  const [passwordPrompt, setPasswordPrompt] = useState(!!document.isPasswordProtected);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Scroll mode: continuous scroll vs page-by-page snap
  const [isPagedMode, setIsPagedMode] = useState(false);

  // Google PDF Clean Mode: Tap anywhere to toggle header and bottom bars
  const [isControlsVisible, setIsControlsVisible] = useState(true);

  // Book Mode / Google E-Book Reading state
  const [readingMode, setReadingMode] = useState<'standard' | 'book'>('standard');
  const [showTypographyModal, setShowTypographyModal] = useState<boolean>(false);
  const [bookSettings, setBookSettings] = useState<BookSettings>({
    fontFamily: 'serif',
    fontSize: 17,
    paperTheme: 'sepia',
    lineSpacing: 'normal',
  });

  const bookmark = useMemo(
    () => document.bookmarks?.find((item) => item.pageNumber === currentPage),
    [document.bookmarks, currentPage]
  );

  const onError = useCallback((cause: unknown) => {
    const message = cause instanceof Error ? cause.message : String(cause);
    if (/password|encrypt|decrypt/i.test(message)) {
      setPasswordPrompt(true);
      setLoading(false);
      return;
    }
    setError(message || 'This PDF could not be opened.');
    setLoading(false);
  }, []);

  const goToPage = (page: number) => {
    if (page >= 1 && page <= (totalPages || 1)) {
      setCurrentPage(page);
      updateReadingPosition(document.id, page);
      pdfRef.current?.setPage(page);
    }
  };

  const handleHighlight = (text: string) => {
    addAnnotation(document.id, {
      id: `ann-${Date.now()}`,
      pageNumber: currentPage,
      type: 'highlight',
      color: '#FFEB3B',
      createdAt: Date.now(),
      text,
    });
  };

  const toggleControls = () => {
    setIsControlsVisible((prev) => !prev);
  };

  const zoomIn = () => {
    setZoomLevel((prev) => {
      const next = Math.min(8.0, Number((prev + 0.5).toFixed(1)));
      setDisplayScale(next);
      return next;
    });
  };

  const zoomOut = () => {
    setZoomLevel((prev) => {
      const next = Math.max(0.5, Number((prev - 0.5).toFixed(1)));
      setDisplayScale(next);
      return next;
    });
  };

  const resetZoom = () => {
    setZoomLevel(1.0);
    setDisplayScale(1.0);
  };

  if (Platform.OS === 'web') {
    return (
      <View style={[styles.container, styles.center, { backgroundColor: theme.colors.background }]}>
        <Text style={[styles.message, { color: theme.colors.textPrimary }]}>
          PDF preview needs the installed mobile app.
        </Text>
        <TouchableOpacity
          onPress={() => Linking.openURL(document.uri)}
          style={[styles.action, { backgroundColor: theme.colors.accent }]}
        >
          <Text style={styles.actionText}>Open PDF</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={onBack} style={styles.back}>
          <Text style={{ color: theme.colors.textSecondary }}>Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: isDark ? '#090D16' : '#E2E8F0' }]}>
      {/* 1. Underlying Edge-to-Edge PDF Reader with Buttery Smooth Scroll */}
      {readingMode === 'book' ? (
        <View style={styles.fullScreenContainer}>
          <BookModeView
            document={document}
            currentPage={currentPage}
            totalPages={totalPages || 1}
            settings={bookSettings}
            onPageChange={goToPage}
            onOpenTypography={() => setShowTypographyModal(true)}
            onToggleBookmark={() =>
              bookmark
                ? removeBookmark(document.id, bookmark.id)
                : addBookmark(document.id, currentPage, `Page ${currentPage}`)
            }
            isBookmarked={!!bookmark}
            onHighlightText={handleHighlight}
          />
        </View>
      ) : (
        <View style={styles.fullScreenContainer}>
          <Pdf
            ref={pdfRef}
            source={{ uri: document.uri, cache: true }}
            scale={zoomLevel}
            minScale={1.0}
            maxScale={8.0}
            spacing={10}
            enableAntialiasing={true}
            enableAnnotationRendering={true}
            showsVerticalScrollIndicator={true}
            enableDoubleTapZoom={true}
            enablePaging={isPagedMode}
            fitPolicy={0}
            onScaleChanged={(s) => setDisplayScale(s)}
            password={password}
            onPageSingleTap={toggleControls}
            onLoadComplete={(pages) => {
              setTotalPages(pages);
              setLoading(false);
              setError('');
              const initial = Math.max(1, document.lastReadPage || 1);
              if (initial > 1) {
                setTimeout(() => pdfRef.current?.setPage(initial), 50);
              }
            }}
            onPageChanged={(page) => {
              setCurrentPage(page);
              updateReadingPosition(document.id, page);
            }}
            onError={onError}
            style={styles.pdf}
          />

          {loading && (
            <View style={styles.overlay}>
              <ActivityIndicator size="large" color={theme.colors.accent} />
              <Text style={[styles.message, { color: theme.colors.textSecondary }]}>Loading PDF…</Text>
            </View>
          )}

          {!!error && (
            <View style={styles.overlay}>
              <Text style={[styles.message, { color: theme.colors.textPrimary }]}>{error}</Text>
              <TouchableOpacity
                onPress={() => shareFileNative(document.uri, document.name)}
                style={[styles.action, { backgroundColor: theme.colors.accent }]}
              >
                <Text style={styles.actionText}>Open with External PDF Viewer</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      )}

      {/* 2. Floating Header (Google PDF Style) - Toggles on tap */}
      {isControlsVisible ? (
        <View
          style={[
            styles.floatingHeaderWrapper,
            { paddingTop: Math.max(10, insets.top) },
          ]}
        >
          <GlassSurface
            borderRadius={16}
            style={styles.floatingHeader}
            intensity={70}
            elevated
          >
            <TouchableOpacity
              onPress={onBack}
              style={styles.icon}
              accessibilityLabel="Back to library"
            >
              <ChevronLeft size={22} color={theme.colors.textPrimary} />
            </TouchableOpacity>

            <View style={styles.titleWrap}>
              <Text numberOfLines={1} style={[styles.title, { color: theme.colors.textPrimary }]}>
                {document.name}
              </Text>
              <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
                Doc {currentDocumentIndex} of {totalDocumentsCount} •{' '}
                {readingMode === 'book'
                  ? `Book Mode • Page ${currentPage} of ${totalPages || 1}`
                  : totalPages
                  ? `Page ${currentPage} of ${totalPages}`
                  : 'PDF'}
              </Text>
            </View>

            {/* Previous Document in Library */}
            <TouchableOpacity
              onPress={openPrevDocument}
              disabled={!hasPrevDocument}
              style={[styles.icon, !hasPrevDocument && { opacity: 0.3 }]}
              accessibilityLabel="Previous Document"
            >
              <SkipBack size={17} color={theme.colors.textPrimary} />
            </TouchableOpacity>

            {/* Next Document in Library */}
            <TouchableOpacity
              onPress={openNextDocument}
              disabled={!hasNextDocument}
              style={[styles.icon, !hasNextDocument && { opacity: 0.3 }]}
              accessibilityLabel="Next Document"
            >
              <SkipForward size={17} color={theme.colors.textPrimary} />
            </TouchableOpacity>

            {/* Clean Mode / Fullscreen Toggle */}
            <TouchableOpacity
              onPress={toggleControls}
              style={styles.icon}
              accessibilityLabel="Clean Reading Mode"
            >
              <Maximize2 size={17} color={theme.colors.textSecondary} />
            </TouchableOpacity>

            {/* Google Book Mode Toggle */}
            <TouchableOpacity
              onPress={() => setReadingMode((m) => (m === 'standard' ? 'book' : 'standard'))}
              style={[
                styles.icon,
                readingMode === 'book' && {
                  backgroundColor: theme.colors.accent,
                  borderRadius: 10,
                },
              ]}
              accessibilityLabel="Toggle Google Book Reading Mode"
            >
              <Book
                size={17}
                color={readingMode === 'book' ? '#FFFFFF' : theme.colors.textSecondary}
              />
            </TouchableOpacity>

            {readingMode === 'book' && (
              <TouchableOpacity
                onPress={() => setShowTypographyModal(true)}
                style={[
                  styles.icon,
                  { backgroundColor: theme.colors.glassSurfaceHover, borderRadius: 10 },
                ]}
                accessibilityLabel="Reading Typography and Themes"
              >
                <Type size={17} color={theme.colors.accent} />
              </TouchableOpacity>
            )}

            <TouchableOpacity
              onPress={() =>
                bookmark
                  ? removeBookmark(document.id, bookmark.id)
                  : addBookmark(document.id, currentPage, `Page ${currentPage}`)
              }
              style={styles.icon}
              accessibilityLabel="Bookmark page"
            >
              <Bookmark
                size={18}
                color={bookmark ? theme.colors.accent : theme.colors.textSecondary}
                fill={bookmark ? theme.colors.accent : 'transparent'}
              />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => shareFileNative(document.uri, document.name)}
              style={styles.icon}
              accessibilityLabel="Open with Google Drive or Share"
            >
              <ExternalLink size={17} color={theme.colors.textSecondary} />
            </TouchableOpacity>
          </GlassSurface>
        </View>
      ) : (
        /* Discreet Floating Mini-Indicator when in Clean Mode */
        <TouchableOpacity
          onPress={toggleControls}
          style={[
            styles.cleanModeTrigger,
            { top: Math.max(14, insets.top) },
          ]}
          activeOpacity={0.7}
          accessibilityLabel="Show document controls"
        >
          <GlassSurface borderRadius={20} style={styles.cleanModeBadge} intensity={55}>
            <Minimize2 size={13} color={theme.colors.textPrimary} />
            <Text style={[styles.cleanModeText, { color: theme.colors.textPrimary }]}>
              {currentPage}/{totalPages || 1} • {Math.round(displayScale * 100)}%
            </Text>
          </GlassSurface>
        </TouchableOpacity>
      )}

      {/* 3. Floating Bottom Controls (Google PDF Style) - Toggles on tap */}
      {isControlsVisible && readingMode === 'standard' && !!totalPages && (
        <View
          style={[
            styles.floatingControlsWrapper,
            { bottom: Math.max(16, insets.bottom + 8) },
          ]}
        >
          <GlassSurface style={styles.controls} borderRadius={18} intensity={70} elevated>
            {/* Quick Prev Document */}
            {hasPrevDocument && (
              <TouchableOpacity
                onPress={openPrevDocument}
                style={styles.control}
                accessibilityLabel="Previous document"
              >
                <SkipBack size={16} color={theme.colors.textPrimary} />
              </TouchableOpacity>
            )}

            {/* Page Step Left */}
            <TouchableOpacity
              disabled={currentPage <= 1}
              onPress={() => goToPage(currentPage - 1)}
              style={styles.control}
            >
              <ChevronLeft size={20} color={currentPage <= 1 ? theme.colors.textMuted : theme.colors.textPrimary} />
            </TouchableOpacity>

            {/* Page Number Indicator */}
            <Text style={[styles.page, { color: theme.colors.textPrimary }]}>
              {currentPage} / {totalPages}
            </Text>

            {/* Page Step Right */}
            <TouchableOpacity
              disabled={currentPage >= totalPages}
              onPress={() => goToPage(currentPage + 1)}
              style={styles.control}
            >
              <ChevronRight size={20} color={currentPage >= totalPages ? theme.colors.textMuted : theme.colors.textPrimary} />
            </TouchableOpacity>

            <View style={[styles.separator, { backgroundColor: theme.colors.divider }]} />

            {/* Deep Zoom Controls */}
            <TouchableOpacity onPress={zoomOut} style={styles.control} accessibilityLabel="Zoom Out">
              <ZoomOut size={17} color={theme.colors.textPrimary} />
            </TouchableOpacity>

            {/* Reset / Scale Badge */}
            <TouchableOpacity onPress={resetZoom} style={styles.zoomBadge} accessibilityLabel="Reset zoom to 100%">
              <Text style={[styles.zoomText, { color: theme.colors.accent }]}>
                {Math.round(displayScale * 100)}%
              </Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={zoomIn} style={styles.control} accessibilityLabel="Zoom In (Up to 1000%)">
              <ZoomIn size={17} color={theme.colors.textPrimary} />
            </TouchableOpacity>

            <View style={[styles.separator, { backgroundColor: theme.colors.divider }]} />

            {/* Continuous Scroll vs Page Snap Mode Toggle */}
            <TouchableOpacity
              onPress={() => setIsPagedMode((prev) => !prev)}
              style={[styles.control, isPagedMode && { backgroundColor: theme.colors.glassSurfaceHover, borderRadius: 8 }]}
              accessibilityLabel={isPagedMode ? 'Switch to Continuous Scroll' : 'Switch to Page Snap'}
            >
              <Layers size={17} color={isPagedMode ? theme.colors.accent : theme.colors.textSecondary} />
            </TouchableOpacity>

            {/* Quick Next Document */}
            {hasNextDocument && (
              <TouchableOpacity
                onPress={openNextDocument}
                style={styles.control}
                accessibilityLabel="Next document"
              >
                <SkipForward size={16} color={theme.colors.accent} />
              </TouchableOpacity>
            )}

            <TouchableOpacity
              onPress={() => shareFileNative(document.uri, document.name)}
              style={styles.control}
              accessibilityLabel="Share PDF"
            >
              <Share2 size={16} color={theme.colors.textPrimary} />
            </TouchableOpacity>
          </GlassSurface>
        </View>
      )}

      {/* Typography & Theme Customization Modal */}
      <BookTypographyModal
        visible={showTypographyModal}
        settings={bookSettings}
        onChangeSettings={setBookSettings}
        onClose={() => setShowTypographyModal(false)}
      />

      <PasswordPromptModal
        visible={passwordPrompt}
        filename={document.name}
        onUnlock={(value) => {
          setPassword(value);
          setPasswordPrompt(false);
          setLoading(true);
          setError('');
          return true;
        }}
        onCancel={() => {
          setPasswordPrompt(false);
          onBack();
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: 'relative',
  },
  fullScreenContainer: {
    ...StyleSheet.absoluteFill,
    backgroundColor: '#000000',
  },
  pdf: {
    flex: 1,
    width: '100%',
    backgroundColor: 'transparent',
  },
  center: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  floatingHeaderWrapper: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 20,
    paddingHorizontal: 10,
  },
  floatingHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 6,
    gap: 4,
  },
  titleWrap: {
    flex: 1,
    minWidth: 0,
    marginHorizontal: 4,
  },
  title: {
    fontSize: 14,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: 11,
    marginTop: 1,
  },
  icon: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cleanModeTrigger: {
    position: 'absolute',
    right: 14,
    zIndex: 25,
  },
  cleanModeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    gap: 6,
  },
  cleanModeText: {
    fontSize: 12,
    fontWeight: '700',
  },
  floatingControlsWrapper: {
    position: 'absolute',
    alignSelf: 'center',
    zIndex: 20,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    gap: 4,
  },
  control: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  page: {
    minWidth: 60,
    textAlign: 'center',
    fontWeight: '700',
    fontSize: 13,
  },
  separator: {
    width: 1,
    height: 20,
    marginHorizontal: 2,
  },
  zoomBadge: {
    paddingHorizontal: 6,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  zoomText: {
    fontSize: 11,
    fontWeight: '700',
  },
  overlay: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    padding: 24,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  message: {
    fontSize: 15,
    textAlign: 'center',
  },
  action: {
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 10,
  },
  actionText: {
    color: '#fff',
    fontWeight: '700',
  },
  back: {
    padding: 12,
  },
});
