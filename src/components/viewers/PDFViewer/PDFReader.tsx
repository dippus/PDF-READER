import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Linking,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import Pdf, { PdfRef } from 'react-native-pdf';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Bookmark,
  BookMarked,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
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
import { BookmarksDrawer } from './BookmarksDrawer';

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
    openNextDocument,
    openPrevDocument,
    hasNextDocument,
    hasPrevDocument,
    currentDocumentIndex,
    totalDocumentsCount,
  } = useDocuments();
  const pdfRef = useRef<PdfRef>(null);
  const hasAttemptedPasswordRef = useRef(false);
  const restoreTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [currentPage, setCurrentPage] = useState(Math.max(1, document.lastReadPage || 1));
  const [totalPages, setTotalPages] = useState(document.totalPages || 0);
  const [zoomLevel, setZoomLevel] = useState(1.0);
  const [displayScale, setDisplayScale] = useState(1.0);
  const [password, setPassword] = useState<string | undefined>();
  const [passwordPrompt, setPasswordPrompt] = useState(!!document.isPasswordProtected);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isPagedMode, setIsPagedMode] = useState(false);
  const [isControlsVisible, setIsControlsVisible] = useState(true);
  const [showBookmarksDrawer, setShowBookmarksDrawer] = useState(false);
  const [showPageJumpModal, setShowPageJumpModal] = useState(false);
  const [pageJumpInput, setPageJumpInput] = useState('');

  const bookmark = useMemo(
    () => document.bookmarks?.find((item) => item.pageNumber === currentPage),
    [document.bookmarks, currentPage]
  );

  const onError = useCallback((cause: unknown) => {
    const message = cause instanceof Error ? cause.message : String(cause);
    if (/password|encrypt|decrypt/i.test(message)) {
      setPasswordError(
        hasAttemptedPasswordRef.current ? 'Incorrect password. Please try again.' : null
      );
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
      updateReadingPosition(document.id, page, totalPages || undefined);
      pdfRef.current?.setPage(page);
    }
  };

  const toggleControls = () => {
    setIsControlsVisible((prev) => !prev);
  };

  useEffect(() => {
    return () => {
      if (restoreTimerRef.current) clearTimeout(restoreTimerRef.current);
    };
  }, []);

  const applyZoom = (target: number) => {
    const clamped = Math.max(0.5, Math.min(5.0, Number(target.toFixed(1))));
    // Force native PdfView scale prop change when user pinch-zoomed away from zoomLevel
    setZoomLevel((prev) => (prev === clamped ? clamped + 0.001 : clamped));
    setDisplayScale(clamped);
  };

  const zoomIn = () => applyZoom(displayScale + 0.5);
  const zoomOut = () => applyZoom(displayScale - 0.5);
  const resetZoom = () => applyZoom(1.0);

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
      <View
        style={[
          styles.fullScreenContainer,
          { backgroundColor: isDark ? '#090D16' : '#E2E8F0' },
        ]}
      >
        <Pdf
          ref={pdfRef}
          source={{ uri: document.uri, cache: true }}
          scale={zoomLevel}
          minScale={0.5}
          maxScale={5.0}
          spacing={10}
          enableAntialiasing={true}
          enableAnnotationRendering={true}
          showsVerticalScrollIndicator={true}
          enableDoubleTapZoom={true}
          enablePaging={isPagedMode}
          fitPolicy={0}
          onScaleChanged={(s) => {
            if (Math.abs(s - displayScale) > 0.01) {
              setDisplayScale(s);
            }
          }}
          password={password}
          onPageSingleTap={toggleControls}
          onLoadComplete={(pages) => {
            setTotalPages(pages);
            setLoading(false);
            setError('');
            setPasswordError(null);
            const initial = Math.max(1, Math.min(pages, document.lastReadPage || 1));
            updateReadingPosition(document.id, initial, pages);
            if (initial > 1) {
              if (restoreTimerRef.current) clearTimeout(restoreTimerRef.current);
              restoreTimerRef.current = setTimeout(() => pdfRef.current?.setPage(initial), 50);
            }
          }}
          onPageChanged={(page, pagesCount) => {
            const resolvedTotal = pagesCount || totalPages;
            if (pagesCount && pagesCount !== totalPages) {
              setTotalPages(pagesCount);
            }
            setCurrentPage(page);
            updateReadingPosition(document.id, page, resolvedTotal || undefined);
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
            <Text style={[styles.message, { color: '#FFFFFF' }]}>{error}</Text>
            <TouchableOpacity
              onPress={() => shareFileNative(document.uri, document.name)}
              style={[styles.action, { backgroundColor: theme.colors.accent }]}
            >
              <Text style={styles.actionText}>Open with External PDF Viewer</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={onBack} style={styles.back}>
              <Text style={{ color: '#E2E8F0', fontWeight: '600' }}>Back to Library</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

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
              <Text numberOfLines={1} style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
                Doc {currentDocumentIndex} of {totalDocumentsCount} •{' '}
                {totalPages ? `Page ${currentPage} of ${totalPages}` : 'PDF'}
              </Text>
            </View>

            <TouchableOpacity
              onPress={toggleControls}
              style={styles.icon}
              accessibilityLabel="Clean Reading Mode"
            >
              <Maximize2 size={17} color={theme.colors.textSecondary} />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setShowBookmarksDrawer(true)}
              style={styles.icon}
              accessibilityLabel="View saved bookmarks"
            >
              <BookMarked
                size={18}
                color={(document.bookmarks?.length || 0) > 0 ? theme.colors.accent : theme.colors.textSecondary}
              />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() =>
                bookmark
                  ? removeBookmark(document.id, bookmark.id)
                  : addBookmark(document.id, currentPage, `Page ${currentPage}`)
              }
              style={styles.icon}
              accessibilityLabel="Toggle bookmark on current page"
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
              accessibilityLabel="Open with external app or share"
            >
              <ExternalLink size={17} color={theme.colors.textSecondary} />
            </TouchableOpacity>
          </GlassSurface>
        </View>
      ) : (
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

      {isControlsVisible && !!totalPages && (
        <View
          style={[
            styles.floatingControlsWrapper,
            { bottom: Math.max(16, insets.bottom + 8) },
          ]}
        >
          <GlassSurface style={styles.controls} borderRadius={18} intensity={70} elevated>
            {hasPrevDocument && (
              <TouchableOpacity
                onPress={openPrevDocument}
                style={styles.control}
                accessibilityLabel="Previous document"
              >
                <SkipBack size={16} color={theme.colors.textPrimary} />
              </TouchableOpacity>
            )}

            <TouchableOpacity
              disabled={currentPage <= 1}
              onPress={() => goToPage(currentPage - 1)}
              style={styles.control}
              accessibilityLabel="Previous page"
            >
              <ChevronLeft size={20} color={currentPage <= 1 ? theme.colors.textMuted : theme.colors.textPrimary} />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => {
                setPageJumpInput(String(currentPage));
                setShowPageJumpModal(true);
              }}
              accessibilityLabel="Jump to page number"
            >
              <Text style={[styles.page, { color: theme.colors.textPrimary }]}>
                {currentPage} / {totalPages}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              disabled={currentPage >= totalPages}
              onPress={() => goToPage(currentPage + 1)}
              style={styles.control}
              accessibilityLabel="Next page"
            >
              <ChevronRight size={20} color={currentPage >= totalPages ? theme.colors.textMuted : theme.colors.textPrimary} />
            </TouchableOpacity>

            <View style={[styles.separator, { backgroundColor: theme.colors.divider }]} />

            <TouchableOpacity onPress={zoomOut} style={styles.control} accessibilityLabel="Zoom Out">
              <ZoomOut size={17} color={theme.colors.textPrimary} />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={resetZoom}
              style={[styles.zoomBadge, { backgroundColor: theme.colors.glassSurfaceHover }]}
              accessibilityLabel="Reset zoom to 100%"
            >
              <Text style={[styles.zoomText, { color: theme.colors.accent }]}>
                {Math.round(displayScale * 100)}%
              </Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={zoomIn} style={styles.control} accessibilityLabel="Zoom In">
              <ZoomIn size={17} color={theme.colors.textPrimary} />
            </TouchableOpacity>

            <View style={[styles.separator, { backgroundColor: theme.colors.divider }]} />

            <TouchableOpacity
              onPress={() => setIsPagedMode((prev) => !prev)}
              style={[styles.control, isPagedMode && { backgroundColor: theme.colors.glassSurfaceHover, borderRadius: 8 }]}
              accessibilityLabel={isPagedMode ? 'Switch to Continuous Scroll' : 'Switch to Page Snap'}
            >
              <Layers size={17} color={isPagedMode ? theme.colors.accent : theme.colors.textSecondary} />
            </TouchableOpacity>

            {hasNextDocument && (
              <TouchableOpacity
                onPress={openNextDocument}
                style={styles.control}
                accessibilityLabel="Next document"
              >
                <SkipForward size={16} color={theme.colors.accent} />
              </TouchableOpacity>
            )}
          </GlassSurface>
        </View>
      )}

      <BookmarksDrawer
        visible={showBookmarksDrawer}
        bookmarks={document.bookmarks || []}
        currentPage={currentPage}
        onSelectPage={goToPage}
        onRemoveBookmark={(bmId) => removeBookmark(document.id, bmId)}
        onClose={() => setShowBookmarksDrawer(false)}
      />

      <Modal
        visible={showPageJumpModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowPageJumpModal(false)}
      >
        <View style={styles.jumpBackdrop}>
          <GlassSurface
            borderRadius={18}
            style={styles.jumpCard}
            intensity={70}
            elevated
          >
            <Text style={[styles.jumpTitle, { color: theme.colors.textPrimary }]}>
              Go to Page (1 - {totalPages || 1})
            </Text>
            <TextInput
              value={pageJumpInput}
              onChangeText={(t) => setPageJumpInput(t.replace(/\D/g, ''))}
              keyboardType="number-pad"
              returnKeyType="go"
              onSubmitEditing={() => {
                const target = parseInt(pageJumpInput, 10);
                if (Number.isFinite(target) && target >= 1 && target <= (totalPages || 1)) {
                  goToPage(target);
                }
                setShowPageJumpModal(false);
              }}
              placeholder={`1 - ${totalPages || 1}`}
              placeholderTextColor={theme.colors.textMuted}
              autoFocus
              style={[
                styles.jumpInput,
                {
                  color: theme.colors.textPrimary,
                  borderColor: theme.colors.glassBorder,
                },
              ]}
            />
            <View style={styles.jumpActions}>
              <TouchableOpacity
                onPress={() => setShowPageJumpModal(false)}
                style={[styles.jumpBtn, { borderColor: theme.colors.glassBorder, borderWidth: 1 }]}
              >
                <Text style={{ color: theme.colors.textPrimary, fontWeight: '600' }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  const target = parseInt(pageJumpInput, 10);
                  if (Number.isFinite(target) && target >= 1 && target <= (totalPages || 1)) {
                    goToPage(target);
                  }
                  setShowPageJumpModal(false);
                }}
                style={[styles.jumpBtn, { backgroundColor: theme.colors.accent }]}
              >
                <Text style={{ color: '#FFFFFF', fontWeight: '700' }}>Go</Text>
              </TouchableOpacity>
            </View>
          </GlassSurface>
        </View>
      </Modal>

      <PasswordPromptModal
        visible={passwordPrompt}
        filename={document.name}
        externalError={passwordError}
        onUnlock={(value) => {
          hasAttemptedPasswordRef.current = true;
          setPasswordError(null);
          setPassword(value);
          setPasswordPrompt(false);
          setLoading(true);
          setError('');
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
    paddingHorizontal: 8,
    maxWidth: '100%',
    zIndex: 20,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 5,
    gap: 2,
  },
  control: {
    width: 30,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  page: {
    minWidth: 46,
    textAlign: 'center',
    fontWeight: '700',
    fontSize: 12,
  },
  separator: {
    width: 1,
    height: 18,
    marginHorizontal: 2,
  },
  zoomBadge: {
    paddingHorizontal: 5,
    paddingVertical: 4,
    borderRadius: 8,
  },
  zoomText: {
    fontSize: 10,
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
  jumpBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  jumpCard: {
    width: '100%',
    maxWidth: 300,
    padding: 20,
    gap: 12,
  },
  jumpTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  jumpInput: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
  },
  jumpActions: {
    flexDirection: 'row',
    gap: 10,
  },
  jumpBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
});
