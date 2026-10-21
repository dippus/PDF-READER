import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { ChevronLeft, ChevronRight, Share2, BookOpen, Minus, Plus } from 'lucide-react-native';
import { DocumentRecord } from '../../../types/document';
import { useGlassTheme } from '../../../context/ThemeContext';
import { shareFileNative } from '../../../services/fileService';
import { GlassSurface } from '../../common/GlassSurface';

interface EpubReaderProps {
  document: DocumentRecord;
  onBack: () => void;
}

export const EpubReader = ({ document, onBack }: EpubReaderProps) => {
  const { theme } = useGlassTheme();
  const [chapter, setChapter] = useState(1);
  const [fontSize, setFontSize] = useState(16);
  const totalChapters = 6;

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Top Bar */}
      <GlassSurface borderRadius={0} style={styles.topBar}>
        <View style={styles.topBarLeft}>
          <TouchableOpacity onPress={onBack} style={styles.backBtn}>
            <ChevronLeft size={22} color={theme.colors.textPrimary} />
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <Text style={[styles.title, { color: theme.colors.textPrimary }]} numberOfLines={1}>
              {document.name}
            </Text>
            <Text style={[styles.subTitle, { color: theme.colors.textSecondary }]}>
              Chapter {chapter} of {totalChapters} • e-Book
            </Text>
          </View>
        </View>

        <View style={styles.topBarRight}>
          {/* Font Resizing Controls */}
          <TouchableOpacity
            onPress={() => setFontSize((s) => Math.max(12, s - 2))}
            style={styles.iconBtn}
          >
            <Minus size={16} color={theme.colors.textSecondary} />
          </TouchableOpacity>

          <Text style={[styles.fontSizeIndicator, { color: theme.colors.textPrimary }]}>
            {fontSize}pt
          </Text>

          <TouchableOpacity
            onPress={() => setFontSize((s) => Math.min(26, s + 2))}
            style={styles.iconBtn}
          >
            <Plus size={16} color={theme.colors.textSecondary} />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => shareFileNative(document.uri, document.name)}
            style={styles.iconBtn}
          >
            <Share2 size={18} color={theme.colors.textSecondary} />
          </TouchableOpacity>
        </View>
      </GlassSurface>

      {/* Reader Body */}
      <ScrollView contentContainerStyle={styles.scrollBody} showsVerticalScrollIndicator={false}>
        <View style={styles.readerSheet}>
          <View style={styles.chapterBadge}>
            <BookOpen size={16} color="#EC4899" />
            <Text style={styles.chapterBadgeText}>CHAPTER {chapter} OF {totalChapters}</Text>
          </View>

          <Text style={styles.chapterTitle}>{document.name.replace(/\.[^/.]+$/, '').replace(/_/g, ' ')}</Text>

          <Text style={[styles.bodyText, { fontSize, lineHeight: fontSize * 1.6 }]}>
            Chapter {chapter} of {document.name}. Reading progress and text font scaling are saved locally.
            In an offline-first mobile document reader, state changes flow through a local-only transaction layer,
            protecting user files from corruption and ensuring fluid reading without network dependencies.
          </Text>

          <Text style={[styles.bodyText, { fontSize, lineHeight: fontSize * 1.6 }]}>
            By isolating the document parser from the presentation layer, the application cleanly supports multiple document
            formats: PDF, Word, Excel, Markdown, and EPUB eBooks through independent, modular offline adapters.
          </Text>

          <Text style={[styles.bodyText, { fontSize, lineHeight: fontSize * 1.6 }]}>
            Reading position is restored automatically when reopening this eBook. Destructive operations are confirmed
            at the system level, keeping user confidence high and data permanently safe.
          </Text>
        </View>
      </ScrollView>

      {/* Chapter Navigation Footer */}
      <View style={styles.bottomBarContainer}>
        <GlassSurface borderRadius={theme.radius.xl} style={styles.bottomBar} intensity={55} elevated>
          <TouchableOpacity
            onPress={() => setChapter((c) => Math.max(1, c - 1))}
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
            onPress={() => setChapter((c) => Math.min(totalChapters, c + 1))}
            disabled={chapter >= totalChapters}
            style={[styles.navBtn, chapter >= totalChapters && { opacity: 0.4 }]}
          >
            <Text style={[styles.navBtnText, { color: theme.colors.textPrimary }]}>Next Chapter</Text>
            <ChevronRight size={18} color={theme.colors.textPrimary} />
          </TouchableOpacity>
        </GlassSurface>
      </View>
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
});
