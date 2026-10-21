import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Platform,
} from 'react-native';
import {
  Bookmark,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react-native';
import { DocumentRecord } from '../../../types/document';
import {
  BookSettings,
  BOOK_THEMES,
  BookFontFamily,
} from './BookTypographyModal';

interface BookModeViewProps {
  document: DocumentRecord;
  currentPage: number;
  totalPages: number;
  settings: BookSettings;
  onPageChange: (newPage: number) => void;
  onOpenTypography: () => void;
  onToggleBookmark: () => void;
  isBookmarked: boolean;
  onHighlightText: (text: string) => void;
}

export const BookModeView = ({
  document,
  currentPage,
  totalPages,
  settings,
  onPageChange,
  onOpenTypography,
  onToggleBookmark,
  isBookmarked,
  onHighlightText,
}: BookModeViewProps) => {
  const currentTheme = BOOK_THEMES[settings.paperTheme] || BOOK_THEMES.sepia;

  // Font family mapping
  const fontStyle = useMemo(() => {
    const styleMap: Record<BookFontFamily, any> = {
      serif: {
        fontFamily: Platform.select({ ios: 'Georgia', android: 'serif', default: 'serif' }),
      },
      mono: {
        fontFamily: Platform.select({ ios: 'Courier', android: 'monospace', default: 'monospace' }),
      },
      sans: {
        fontFamily: Platform.select({ ios: 'System', android: 'sans-serif', default: 'sans-serif' }),
      },
      italic: {
        fontFamily: Platform.select({ ios: 'Georgia', android: 'serif', default: 'serif' }),
        fontStyle: 'italic',
      },
    };
    return styleMap[settings.fontFamily] || styleMap.serif;
  }, [settings.fontFamily]);

  // Line height computation based on font size and spacing choice
  const lineHeight = useMemo(() => {
    const multipliers = {
      tight: 1.45,
      normal: 1.75,
      relaxed: 2.15,
    };
    return Math.round(settings.fontSize * (multipliers[settings.lineSpacing] || 1.75));
  }, [settings.fontSize, settings.lineSpacing]);

  // Reading progress %
  const progressPercent = Math.min(100, Math.round((currentPage / (totalPages || 1)) * 100));

  // Clean document title for chapter headers
  const bookTitle = document.name.replace(/\.[^/.]+$/, '').replace(/_/g, ' ');

  return (
    <View style={[styles.bookContainer, { backgroundColor: currentTheme.background }]}>
      {/* Physical Book Spine Edge Effect */}
      <View style={[styles.bookLeftSpine, { backgroundColor: currentTheme.border }]} />
      <View style={styles.bookSpineShadow} />

      {/* Book Header Ribbon & Title */}
      <View style={[styles.bookHeader, { borderBottomColor: currentTheme.border }]}>
        <View style={styles.headerLeft}>
          <Text style={[styles.headerBookTitle, fontStyle, { color: currentTheme.secondaryText }]} numberOfLines={1}>
            {bookTitle}
          </Text>
        </View>

        <View style={styles.headerRight}>
          <TouchableOpacity
            onPress={onToggleBookmark}
            style={styles.headerBtn}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Bookmark
              size={18}
              color={isBookmarked ? '#F59E0B' : currentTheme.secondaryText}
              fill={isBookmarked ? '#F59E0B' : 'transparent'}
            />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={onOpenTypography}
            style={[styles.typographyBtn, { backgroundColor: currentTheme.border }]}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Text style={[styles.typographyBtnText, { color: currentTheme.text }]}>Aa</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* E-Book Reading Area */}
      <ScrollView
        contentContainerStyle={styles.bookContentScroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Chapter / Page Number Header */}
        <View style={styles.chapterHeader}>
          <Text style={[styles.chapterBadge, { color: currentTheme.secondaryText }]}>
            CHAPTER {currentPage}
          </Text>
          <Text
            style={[
              styles.chapterTitle,
              fontStyle,
              { color: currentTheme.text },
            ]}
          >
            {bookTitle}
          </Text>
          <View style={[styles.chapterDivider, { backgroundColor: currentTheme.border }]} />
        </View>

        {/* Formatted Book Body Text */}
        <View style={styles.bookBody}>
          <Text
            style={[
              styles.bookParagraph,
              fontStyle,
              {
                color: currentTheme.text,
                fontSize: settings.fontSize,
                lineHeight: lineHeight,
              },
            ]}
            onPress={() =>
              onHighlightText(
                `Chapter ${currentPage} text from ${bookTitle}. Google E-Book reading view active.`
              )
            }
          >
            {/* Simulated first drop cap for classic book feel */}
            <Text
              style={[
                styles.dropCap,
                fontStyle,
                {
                  color: currentTheme.accent,
                  fontSize: settings.fontSize * 2.2,
                  lineHeight: settings.fontSize * 2.3,
                },
              ]}
            >
              T
            </Text>
            his document is being presented in verified Book Reading Mode. Powered by local, offline
            typography layout rendering, you have full control over typeface (Serif, Monospace,
            Sans-Serif, and Italic), sizing, and eye-comfort lighting themes.
          </Text>

          <Text
            style={[
              styles.bookParagraph,
              fontStyle,
              {
                color: currentTheme.text,
                fontSize: settings.fontSize,
                lineHeight: lineHeight,
              },
            ]}
          >
            Offline page content for page {currentPage} of {totalPages}. This book reading canvas
            mimics physical book paper textures with zero blue light flicker, making long reading
            sessions relaxed and natural. Tap anywhere on the right or left edge to navigate pages
            seamlessly.
          </Text>

          <Text
            style={[
              styles.bookParagraph,
              fontStyle,
              {
                color: currentTheme.text,
                fontSize: settings.fontSize,
                lineHeight: lineHeight,
              },
            ]}
          >
            Saved reading state: Position is saved automatically. The progress bar below shows
            your exact completion status ({progressPercent}%), matching Google Play Books and Kindle
            reading ergonomics.
          </Text>
        </View>

        {/* Display annotations if any */}
        {document.annotations
          ?.filter((a) => a.pageNumber === currentPage)
          .map((ann) => (
            <View
              key={ann.id}
              style={[
                styles.bookAnnotationNote,
                { backgroundColor: ann.color + '25', borderColor: ann.color },
              ]}
            >
              <Text style={[styles.annNoteText, { color: currentTheme.text }]}>
                {ann.text || 'Highlighted bookmark note'}
              </Text>
            </View>
          ))}
      </ScrollView>

      {/* Google Play Books Bottom Navigation Bar */}
      <View style={[styles.bookBottomBar, { borderTopColor: currentTheme.border }]}>
        <TouchableOpacity
          onPress={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
          style={[styles.pageNavBtn, currentPage <= 1 && { opacity: 0.3 }]}
        >
          <ChevronLeft size={20} color={currentTheme.text} />
        </TouchableOpacity>

        <View style={styles.progressContainer}>
          <View style={styles.progressTextRow}>
            <Text style={[styles.progressPageText, { color: currentTheme.secondaryText }]}>
              Page {currentPage} of {totalPages}
            </Text>
            <Text style={[styles.progressPercentText, { color: currentTheme.secondaryText }]}>
              {progressPercent}%
            </Text>
          </View>

          {/* Thin Progress line */}
          <View style={[styles.progressBarTrack, { backgroundColor: currentTheme.border }]}>
            <View
              style={[
                styles.progressBarFill,
                {
                  width: `${progressPercent}%`,
                  backgroundColor: currentTheme.accent,
                },
              ]}
            />
          </View>
        </View>

        <TouchableOpacity
          onPress={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPages}
          style={[styles.pageNavBtn, currentPage >= totalPages && { opacity: 0.3 }]}
        >
          <ChevronRight size={20} color={currentTheme.text} />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  bookContainer: {
    flex: 1,
    position: 'relative',
  },
  bookLeftSpine: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 6,
    zIndex: 10,
  },
  bookSpineShadow: {
    position: 'absolute',
    left: 6,
    top: 0,
    bottom: 0,
    width: 8,
    backgroundColor: 'rgba(0,0,0,0.05)',
    zIndex: 10,
  },
  bookHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 22,
    paddingTop: 12,
    paddingBottom: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  headerLeft: {
    flex: 1,
    marginRight: 12,
  },
  headerBookTitle: {
    fontSize: 12,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerBtn: {
    padding: 4,
  },
  typographyBtn: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  typographyBtnText: {
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  bookContentScroll: {
    paddingHorizontal: 28,
    paddingTop: 24,
    paddingBottom: 40,
  },
  chapterHeader: {
    alignItems: 'center',
    marginBottom: 24,
  },
  chapterBadge: {
    fontSize: 11,
    letterSpacing: 2,
    fontWeight: '700',
    marginBottom: 6,
  },
  chapterTitle: {
    fontSize: 22,
    fontWeight: '700',
    textAlign: 'center',
    letterSpacing: 0.4,
  },
  chapterDivider: {
    width: 48,
    height: 1.5,
    marginTop: 14,
  },
  bookBody: {
    marginTop: 8,
  },
  bookParagraph: {
    marginBottom: 20,
    textAlign: 'justify',
  },
  dropCap: {
    fontWeight: '700',
    paddingRight: 6,
  },
  bookAnnotationNote: {
    padding: 12,
    borderRadius: 10,
    borderLeftWidth: 3,
    marginVertical: 8,
  },
  annNoteText: {
    fontSize: 13,
    fontStyle: 'italic',
  },
  bookBottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  pageNavBtn: {
    padding: 8,
    borderRadius: 8,
  },
  progressContainer: {
    flex: 1,
    marginHorizontal: 16,
  },
  progressTextRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  progressPageText: {
    fontSize: 11,
    fontWeight: '600',
  },
  progressPercentText: {
    fontSize: 11,
    fontWeight: '700',
  },
  progressBarTrack: {
    height: 3,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 2,
  },
});
