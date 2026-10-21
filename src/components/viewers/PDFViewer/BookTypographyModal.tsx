import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Platform,
  TouchableWithoutFeedback,
} from 'react-native';
import { X, Type, Check } from 'lucide-react-native';
import { useGlassTheme } from '../../../context/ThemeContext';
import { GlassSurface } from '../../common/GlassSurface';

export type BookFontFamily = 'serif' | 'sans' | 'mono' | 'italic';
export type BookPaperTheme = 'sepia' | 'night' | 'day' | 'mint';
export type BookLineSpacing = 'tight' | 'normal' | 'relaxed';

export interface BookSettings {
  fontFamily: BookFontFamily;
  fontSize: number;
  paperTheme: BookPaperTheme;
  lineSpacing: BookLineSpacing;
}

export const BOOK_THEMES: Record<
  BookPaperTheme,
  {
    name: string;
    background: string;
    text: string;
    secondaryText: string;
    accent: string;
    border: string;
  }
> = {
  sepia: {
    name: 'Sepia Paper',
    background: '#FBF0D9',
    text: '#2C2218',
    secondaryText: '#7A624A',
    accent: '#B86F28',
    border: 'rgba(122, 98, 74, 0.18)',
  },
  night: {
    name: 'Night Velvet',
    background: '#121418',
    text: '#E0E6ED',
    secondaryText: '#8895A5',
    accent: '#60A5FA',
    border: 'rgba(255, 255, 255, 0.12)',
  },
  day: {
    name: 'Daylight',
    background: '#FFFFFF',
    text: '#1F2937',
    secondaryText: '#6B7280',
    accent: '#2563EB',
    border: 'rgba(0, 0, 0, 0.1)',
  },
  mint: {
    name: 'Eye Care',
    background: '#EDF6EE',
    text: '#193321',
    secondaryText: '#466B4F',
    accent: '#2D8A4E',
    border: 'rgba(70, 107, 79, 0.18)',
  },
};

interface BookTypographyModalProps {
  visible: boolean;
  settings: BookSettings;
  onChangeSettings: (newSettings: BookSettings) => void;
  onClose: () => void;
}

export const BookTypographyModal = ({
  visible,
  settings,
  onChangeSettings,
  onClose,
}: BookTypographyModalProps) => {
  const { theme, isDark } = useGlassTheme();

  const fontOptions: { id: BookFontFamily; label: string; sample: string; italic?: boolean }[] = [
    { id: 'serif', label: 'Serif Book', sample: 'Georgia / Book' },
    { id: 'mono', label: 'Text Mono', sample: 'Courier / Code' },
    { id: 'sans', label: 'Clean Sans', sample: 'Inter / Modern' },
    { id: 'italic', label: 'Silent Italic', sample: 'Editorial Italic', italic: true },
  ];

  const spacingOptions: { id: BookLineSpacing; label: string; ratio: number }[] = [
    { id: 'tight', label: 'Compact', ratio: 1.4 },
    { id: 'normal', label: 'Standard', ratio: 1.7 },
    { id: 'relaxed', label: 'Relaxed', ratio: 2.1 },
  ];

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback>
            <View style={styles.sheetContainer}>
              <GlassSurface
                borderRadius={24}
                style={[styles.sheetSurface, { backgroundColor: isDark ? 'rgba(20,24,32,0.94)' : 'rgba(255,255,255,0.96)' }]}
                intensity={60}
                elevated
              >
                {/* Header */}
                <View style={styles.sheetHeader}>
                  <View style={styles.headerTitleRow}>
                    <Type size={18} color={theme.colors.accent} />
                    <Text style={[styles.sheetTitle, { color: theme.colors.textPrimary }]}>
                      Reading Typography & Book Themes
                    </Text>
                  </View>
                  <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                    <X size={18} color={theme.colors.textSecondary} />
                  </TouchableOpacity>
                </View>

                {/* Theme Selection Row */}
                <Text style={[styles.sectionTitle, { color: theme.colors.textSecondary }]}>
                  PAPER THEME (GOOGLE PLAY BOOKS STYLE)
                </Text>
                <View style={styles.themeGrid}>
                  {(Object.keys(BOOK_THEMES) as BookPaperTheme[]).map((themeKey) => {
                    const t = BOOK_THEMES[themeKey];
                    const isSelected = settings.paperTheme === themeKey;
                    return (
                      <TouchableOpacity
                        key={themeKey}
                        onPress={() => onChangeSettings({ ...settings, paperTheme: themeKey })}
                        style={[
                          styles.themeButton,
                          { backgroundColor: t.background, borderColor: isSelected ? theme.colors.accent : t.border },
                          isSelected && styles.themeButtonSelected,
                        ]}
                      >
                        <Text style={[styles.themeBtnText, { color: t.text }]}>{t.name}</Text>
                        {isSelected && <Check size={14} color={t.accent} />}
                      </TouchableOpacity>
                    );
                  })}
                </View>

                {/* Font Selection */}
                <Text style={[styles.sectionTitle, { color: theme.colors.textSecondary, marginTop: 16 }]}>
                  BOOK FONT FAMILY
                </Text>
                <View style={styles.fontOptionsList}>
                  {fontOptions.map((font) => {
                    const isSelected = settings.fontFamily === font.id;
                    const fontStyleMap: Record<BookFontFamily, any> = {
                      serif: { fontFamily: Platform.select({ ios: 'Georgia', android: 'serif', default: 'serif' }) },
                      mono: { fontFamily: Platform.select({ ios: 'Courier', android: 'monospace', default: 'monospace' }) },
                      sans: { fontFamily: Platform.select({ ios: 'System', android: 'sans-serif', default: 'sans-serif' }) },
                      italic: {
                        fontFamily: Platform.select({ ios: 'Georgia', android: 'serif', default: 'serif' }),
                        fontStyle: 'italic',
                      },
                    };

                    return (
                      <TouchableOpacity
                        key={font.id}
                        onPress={() => onChangeSettings({ ...settings, fontFamily: font.id })}
                        style={[
                          styles.fontCard,
                          { borderColor: isSelected ? theme.colors.accent : 'rgba(128,128,128,0.2)' },
                          isSelected && { backgroundColor: theme.colors.accent + '15' },
                        ]}
                      >
                        <View style={{ flex: 1 }}>
                          <Text
                            style={[
                              styles.fontCardTitle,
                              { color: theme.colors.textPrimary },
                              fontStyleMap[font.id],
                            ]}
                          >
                            {font.label}
                          </Text>
                          <Text
                            style={[
                              styles.fontCardSample,
                              { color: theme.colors.textMuted },
                              fontStyleMap[font.id],
                            ]}
                          >
                            The quick brown fox jumps over the lazy dog
                          </Text>
                        </View>
                        {isSelected && <Check size={18} color={theme.colors.accent} />}
                      </TouchableOpacity>
                    );
                  })}
                </View>

                {/* Font Size & Spacing Controls */}
                <View style={styles.controlsRow}>
                  {/* Font Size */}
                  <View style={styles.controlBlock}>
                    <Text style={[styles.sectionTitle, { color: theme.colors.textSecondary }]}>
                      FONT SIZE: {settings.fontSize}px
                    </Text>
                    <View style={[styles.stepperGroup, { backgroundColor: isDark ? 'rgba(0,0,0,0.3)' : 'rgba(0,0,0,0.05)' }]}>
                      <TouchableOpacity
                        onPress={() =>
                          onChangeSettings({
                            ...settings,
                            fontSize: Math.max(13, settings.fontSize - 1),
                          })
                        }
                        style={styles.stepperBtn}
                      >
                        <Text style={[styles.stepperBtnText, { color: theme.colors.textPrimary }]}>A-</Text>
                      </TouchableOpacity>

                      <View style={styles.stepperDivider} />

                      <TouchableOpacity
                        onPress={() =>
                          onChangeSettings({
                            ...settings,
                            fontSize: Math.min(26, settings.fontSize + 1),
                          })
                        }
                        style={styles.stepperBtn}
                      >
                        <Text style={[styles.stepperBtnText, { color: theme.colors.textPrimary, fontSize: 18 }]}>
                          A+
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>

                  {/* Line Spacing */}
                  <View style={styles.controlBlock}>
                    <Text style={[styles.sectionTitle, { color: theme.colors.textSecondary }]}>
                      LINE SPACING
                    </Text>
                    <View style={styles.spacingRow}>
                      {spacingOptions.map((sp) => {
                        const isSelected = settings.lineSpacing === sp.id;
                        return (
                          <TouchableOpacity
                            key={sp.id}
                            onPress={() => onChangeSettings({ ...settings, lineSpacing: sp.id })}
                            style={[
                              styles.spacingBtn,
                              isSelected && { backgroundColor: theme.colors.accent },
                              !isSelected && {
                                backgroundColor: isDark ? 'rgba(0,0,0,0.3)' : 'rgba(0,0,0,0.05)',
                              },
                            ]}
                          >
                            <Text
                              style={[
                                styles.spacingBtnText,
                                { color: isSelected ? '#FFFFFF' : theme.colors.textSecondary },
                              ]}
                            >
                              {sp.label}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </View>
                </View>
              </GlassSurface>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  sheetContainer: {
    width: '100%',
    padding: 12,
  },
  sheetSurface: {
    padding: 18,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sheetTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  closeBtn: {
    padding: 4,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  themeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  themeButton: {
    flex: 1,
    minWidth: '47%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1.5,
  },
  themeButtonSelected: {
    borderWidth: 2,
  },
  themeBtnText: {
    fontSize: 13,
    fontWeight: '700',
  },
  fontOptionsList: {
    gap: 8,
  },
  fontCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  fontCardTitle: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 2,
  },
  fontCardSample: {
    fontSize: 12,
  },
  controlsRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  controlBlock: {
    flex: 1,
  },
  stepperGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    height: 40,
    overflow: 'hidden',
  },
  stepperBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
  },
  stepperBtnText: {
    fontSize: 15,
    fontWeight: '700',
  },
  stepperDivider: {
    width: 1,
    height: 20,
    backgroundColor: 'rgba(128,128,128,0.3)',
  },
  spacingRow: {
    flexDirection: 'row',
    gap: 4,
    height: 40,
    alignItems: 'center',
  },
  spacingBtn: {
    flex: 1,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  spacingBtnText: {
    fontSize: 11,
    fontWeight: '700',
  },
});
