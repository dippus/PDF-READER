import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { ChevronLeft, ChevronRight, Share2, BookOpen, Minus, Plus } from 'lucide-react-native';
import { DocumentRecord } from '../../../types/document';
import { useGlassTheme } from '../../../context/ThemeContext';
import { useDocuments } from '../../../context/DocumentContext';
import { shareFileNative } from '../../../services/fileService';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GlassSurface } from '../../common/GlassSurface';
import { parseEpubChapters } from '../../../services/documentParser';

interface EpubReaderProps {
  document: DocumentRecord;
  onBack: () => void;
}

export const EpubReader = ({ document, onBack }: EpubReaderProps) => {
  const { theme, isDark } = useGlassTheme();
  const insets = useSafeAreaInsets();
  const { updateReadingPosition, currentDocumentIndex, totalDocumentsCount } = useDocuments();
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView> | null>(null);
  const isSupportedEpub = /\.epub$/i.test(document.name);
  const initialChapter = Math.max(1, document.lastReadPage || 1);
  const initialChapterRef = useRef(initialChapter);
  const [chapter, setChapter] = useState(initialChapter);
  const [fontSize, setFontSize] = useState(16);
  const [chapters, setChapters] = useState<string[]>([]);
  const [loading, setLoading] = useState(isSupportedEpub);
  const [error, setError] = useState<string | null>(
    isSupportedEpub
      ? null
      : 'Only .epub files can be viewed inline. Use Share to open .mobi/.azw files in an eBook app'
  );
  const totalChapters = chapters.length;

  useEffect(() => {
    if (!isSupportedEpub) return;
    let mounted = true;
    parseEpubChapters(document.uri)
      .then((result) => {
        if (mounted) {
          setChapters(result);
          const restored = Math.max(1, Math.min(result.length, initialChapterRef.current));
          setChapter(restored);
          updateReadingPosition(document.id, restored, result.length);
        }
      })
      .catch((cause) => {
        if (mounted) setError(cause instanceof Error ? cause.message : 'Could not read this eBook.');
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [document.uri, document.id, isSupportedEpub, updateReadingPosition]);

  const goToChapter = (next: number) => {
    if (totalChapters <= 0) return;
    const clamped = Math.max(1, Math.min(totalChapters, next));
    setChapter(clamped);
    updateReadingPosition(document.id, clamped, totalChapters);
    scrollRef.current?.scrollTo({ y: 0, animated: false });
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
              Doc {currentDocumentIndex} of {totalDocumentsCount} • Ch. {chapter}/{totalChapters} • e-Book
            </Text>
          </View>
        </View>

        <View style={styles.topBarRight}>
          {/* Font Resizing Controls */}
          <TouchableOpacity
            onPress={() => setFontSize((s) => Math.max(12, s - 2))}
            style={styles.iconBtn}
            accessibilityLabel="Decrease font size"
          >
            <Minus size={16} color={theme.colors.textSecondary} />
          </TouchableOpacity>

          <Text style={[styles.fontSizeIndicator, { color: theme.colors.textPrimary }]}>
            {fontSize}pt
          </Text>

          <TouchableOpacity
            onPress={() => setFontSize((s) => Math.min(28, s + 2))}
            style={styles.iconBtn}
            accessibilityLabel="Increase font size"
          >
            <Plus size={16} color={theme.colors.textSecondary} />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => shareFileNative(document.uri, document.name)}
            style={styles.iconBtn}
            accessibilityLabel="Share eBook"
          >
            <Share2 size={18} color={theme.colors.textSecondary} />
          </TouchableOpacity>
        </View>
      </GlassSurface>

      {/* Reader Body */}
      {loading ? (
        <View style={styles.loading}>
          <ActivityIndicator color={theme.colors.accent} />
          <Text style={{ color: theme.colors.textSecondary }}>Reading eBook…</Text>
        </View>
      ) : error ? (
        <View style={styles.loading}>
          <Text style={{ color: theme.colors.textPrimary, textAlign: 'center', lineHeight: 20 }}>
            {error}
          </Text>
          <TouchableOpacity
            onPress={() => shareFileNative(document.uri, document.name)}
            style={[styles.errorShareBtn, { backgroundColor: theme.colors.accent }]}
          >
            <Share2 size={16} color="#FFFFFF" />
            <Text style={styles.errorShareText}>Open / Share eBook</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={[
            styles.scrollBody,
            { paddingBottom: Math.max(108, insets.bottom + 88) },
          ]}
          showsVerticalScrollIndicator={false}
        >
          <View
            style={[
              styles.readerSheet,
              { backgroundColor: isDark ? '#131A2B' : '#FCFAF7' },
            ]}
          >
            <View style={styles.chapterBadge}>
              <BookOpen size={16} color="#EC4899" />
              <Text style={styles.chapterBadgeText}>CHAPTER {chapter} OF {totalChapters}</Text>
            </View>

            <Text style={[styles.chapterTitle, { color: isDark ? '#F1F5F9' : '#292524' }]}>
              {document.name.replace(/\.[^/.]+$/, '').replace(/_/g, ' ')}
            </Text>

            <Text
              selectable
              style={[
                styles.bodyText,
                {
                  color: isDark ? '#CBD5E1' : '#44403C',
                  fontSize,
                  lineHeight: Math.round(fontSize * 1.6),
                },
              ]}
            >
              {chapters[chapter - 1]}
            </Text>
          </View>
        </ScrollView>
      )}

      {/* Chapter Navigation Footer */}
      {!loading && !error && totalChapters > 0 && (
        <View style={[styles.bottomBarContainer, { bottom: Math.max(16, insets.bottom + 8) }]}>
          <GlassSurface borderRadius={theme.radius.xl} style={styles.bottomBar} intensity={55} elevated>
            <TouchableOpacity
              onPress={() => goToChapter(chapter - 1)}
              disabled={chapter <= 1}
              style={[styles.navBtn, chapter <= 1 && { opacity: 0.4 }]}
            >
              <ChevronLeft size={18} color={theme.colors.textPrimary} />
              <Text style={[styles.navBtnText, { color: theme.colors.textPrimary }]}>Prev Chapter</Text>
            </TouchableOpacity>

            <Text style={[styles.progressText, { color: theme.colors.accent }]}>
              {Math.round((chapter / totalChapters) * 100)}% Finished
            </Text>

            <TouchableOpacity
              onPress={() => goToChapter(chapter + 1)}
              disabled={chapter >= totalChapters}
              style={[styles.navBtn, chapter >= totalChapters && { opacity: 0.4 }]}
            >
              <Text style={[styles.navBtnText, { color: theme.colors.textPrimary }]}>Next Chapter</Text>
              <ChevronRight size={18} color={theme.colors.textPrimary} />
            </TouchableOpacity>
          </GlassSurface>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 12 },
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
  fontSizeIndicator: {
    fontSize: 12,
    fontWeight: '600',
  },
  scrollBody: {
    padding: 16,
    paddingBottom: 100,
    alignItems: 'center',
  },
  readerSheet: {
    width: '100%',
    maxWidth: 600,
    backgroundColor: '#FCFAF7', // Warm reading page background
    borderRadius: 8,
    padding: 28,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 6,
  },
  chapterBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 12,
  },
  chapterBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#EC4899',
    letterSpacing: 0.5,
  },
  chapterTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#292524',
    marginBottom: 20,
    lineHeight: 28,
  },
  bodyText: {
    color: '#44403C',
    marginBottom: 18,
  },
  bottomBarContainer: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    alignItems: 'center',
  },
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    paddingHorizontal: 16,
    width: '100%',
    maxWidth: 440,
  },
  navBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  navBtnText: {
    fontSize: 13,
    fontWeight: '600',
  },
  progressText: {
    fontSize: 12,
    fontWeight: '700',
  },
  errorShareBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 10,
    marginTop: 6,
  },
  errorShareText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
});
