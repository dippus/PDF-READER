import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, FlatList, ActivityIndicator } from 'react-native';
import { ChevronLeft, Printer, Table, ExternalLink, SkipBack, SkipForward, ZoomIn, ZoomOut } from 'lucide-react-native';
import { DocumentRecord } from '../../../types/document';
import { useGlassTheme } from '../../../context/ThemeContext';
import { useDocuments } from '../../../context/DocumentContext';
import { openDocumentInExternalApp, printDocumentNative } from '../../../services/fileService';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { parseWorkbook } from '../../../services/documentParser';
import { GlassSurface } from '../../common/GlassSurface';

interface XlsxReaderProps {
  document: DocumentRecord;
  onBack: () => void;
}

export const XlsxReader = ({ document, onBack }: XlsxReaderProps) => {
  const { theme, isDark } = useGlassTheme();
  const insets = useSafeAreaInsets();
  const {
    openNextDocument,
    openPrevDocument,
    hasNextDocument,
    hasPrevDocument,
    currentDocumentIndex,
    totalDocumentsCount,
  } = useDocuments();
  const [activeSheet, setActiveSheet] = useState('Sheet1');
  const [sheets, setSheets] = useState<string[]>(['Sheet1']);
  const [gridData, setGridData] = useState<string[][]>([]);
  const [rowsBySheet, setRowsBySheet] = useState<Record<string, string[][]>>({});
  const [parseError, setParseError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [cellScale, setCellScale] = useState<number>(1.0);

  useEffect(() => {
    let isMounted = true;
    (async () => {
      setIsLoading(true);
      try {
        const parsed = await parseWorkbook(document.uri, document.name);
        if (isMounted) {
          setSheets(parsed.sheets);
          setRowsBySheet(parsed.rowsBySheet);
          const first = parsed.sheets[0] || 'Sheet1';
          setActiveSheet(first);
          setGridData(parsed.rowsBySheet[first] || []);
        }
      } catch (error) {
        if (isMounted) {
          setGridData([]);
          setParseError(error instanceof Error ? error.message : 'Could not read this spreadsheet.');
        }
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
              Doc {currentDocumentIndex} of {totalDocumentsCount} • {gridData.length} rows • {gridData[0]?.length || 0} cols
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

          {/* Zoom Out Cells */}
          <TouchableOpacity
            onPress={() => setCellScale((s) => Math.max(0.7, Number((s - 0.15).toFixed(2))))}
            style={styles.iconBtn}
            accessibilityLabel="Zoom table out"
          >
            <ZoomOut size={17} color={theme.colors.textSecondary} />
          </TouchableOpacity>

          {/* Zoom In Cells */}
          <TouchableOpacity
            onPress={() => setCellScale((s) => Math.min(2.0, Number((s + 0.15).toFixed(2))))}
            style={styles.iconBtn}
            accessibilityLabel="Zoom table in"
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
            accessibilityLabel="Open with Excel"
          >
            <ExternalLink size={17} color={theme.colors.accent} />
          </TouchableOpacity>
        </View>
      </GlassSurface>

      {/* Sheet Tabs */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.sheetTabs}
        style={styles.sheetTabsBar}
      >
        {sheets.map((s) => (
          <TouchableOpacity
            key={s}
            onPress={() => { setActiveSheet(s); setGridData(rowsBySheet[s] || []); }}
            style={[
              styles.tabBtn,
              activeSheet === s && {
                borderBottomColor: theme.colors.accent,
                borderBottomWidth: 2,
              },
            ]}
          >
            <Table size={14} color={activeSheet === s ? theme.colors.accent : theme.colors.textSecondary} />
            <Text
              style={[
                styles.tabText,
                { color: activeSheet === s ? theme.colors.accent : theme.colors.textSecondary },
              ]}
            >
              {s}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Spreadsheet Grid View */}
      {isLoading ? (
        <View style={styles.loadingWrapper}>
          <ActivityIndicator size="large" color={theme.colors.accent} />
          <Text style={[styles.loadingText, { color: theme.colors.textSecondary }]}>
            Parsing spreadsheet cells...
          </Text>
        </View>
      ) : gridData.length > 0 ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={true} style={styles.horizontalScroll}>
          <FlatList
            data={gridData}
            keyExtractor={(_, idx) => String(idx)}
            contentContainerStyle={[
              styles.gridContainer,
              {
                backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
                paddingBottom: Math.max(16, insets.bottom + 8),
              },
            ]}
            stickyHeaderIndices={[0]}
            initialNumToRender={25}
            maxToRenderPerBatch={25}
            windowSize={7}
            renderItem={({ item: row, index: rIdx }) => {
              const isHeader = rIdx === 0;
              const rowBg = isHeader
                ? isDark ? '#1E293B' : '#F1F5F9'
                : isDark ? '#0F172A' : '#FFFFFF';
              const borderCol = isDark ? '#334155' : '#E2E8F0';
              const textCol = isHeader
                ? isDark ? '#F8FAFC' : '#0F172A'
                : isDark ? '#E2E8F0' : '#1E293B';

              return (
                <View
                  style={[
                    styles.gridRow,
                    { backgroundColor: rowBg, borderBottomColor: borderCol },
                  ]}
                >
                  <View
                    style={[
                      styles.indexCell,
                      {
                        backgroundColor: isDark ? '#1E293B' : '#E2E8F0',
                        borderRightColor: borderCol,
                      },
                    ]}
                  >
                    <Text style={[styles.indexText, { color: isDark ? '#94A3B8' : '#64748B' }]}>
                      {isHeader ? '#' : rIdx}
                    </Text>
                  </View>

                  {row.map((cell, cIdx) => (
                    <View
                      key={cIdx}
                      style={[
                        styles.cell,
                        { borderRightColor: borderCol },
                        { width: Math.round(120 * cellScale) },
                        cIdx === 0 && { width: Math.round(140 * cellScale) },
                      ]}
                    >
                      <Text
                        style={[
                          styles.cellText,
                          isHeader && styles.headerCellText,
                          { color: textCol, fontSize: Math.round(13 * cellScale) },
                        ]}
                        selectable
                      >
                        {cell}
                      </Text>
                    </View>
                  ))}
                </View>
              );
            }}
          />
        </ScrollView>
      ) : (
        <View style={styles.binaryCardContainer}>
          <View
            style={[
              styles.binaryIconWrapper,
              { backgroundColor: theme.colors.success + '20', borderColor: theme.colors.success },
            ]}
          >
            <Table size={44} color={theme.colors.success} />
          </View>
          <Text style={[styles.binaryTitle, { color: theme.colors.textPrimary }]}>
            {document.name}
          </Text>
          <Text style={[styles.binaryMeta, { color: theme.colors.textSecondary }]}>
            {parseError || `Spreadsheet • ${(document.sizeBytes / 1024).toFixed(1)} KB`}
          </Text>
          <Text style={[styles.binaryDesc, { color: theme.colors.textSecondary }]}>
            This binary spreadsheet is ready to open in Microsoft Excel, Google Sheets, or WPS Office.
          </Text>

          <TouchableOpacity
            onPress={() => openDocumentInExternalApp(document.uri, document.name)}
            style={[styles.primaryActionBtn, { backgroundColor: theme.colors.accent }]}
          >
            <ExternalLink size={18} color="#FFFFFF" style={{ marginRight: 8 }} />
            <Text style={styles.primaryActionBtnText}>Open with Office App</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => printDocumentNative(document.uri, document.name)}
            style={[
              styles.secondaryActionBtn,
              { borderColor: theme.colors.glassBorder, backgroundColor: theme.colors.glassSurfaceHover },
            ]}
          >
            <Printer size={16} color={theme.colors.textPrimary} style={{ marginRight: 6 }} />
            <Text style={[styles.secondaryActionBtnText, { color: theme.colors.textPrimary }]}>
              Print / Export
            </Text>
          </TouchableOpacity>
        </View>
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
  sheetTabsBar: {
    flexGrow: 0,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  sheetTabs: {
    flexDirection: 'row',
    paddingHorizontal: 12,
  },
  tabBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  tabText: {
    fontSize: 13,
    fontWeight: '600',
  },
  horizontalScroll: {
    flex: 1,
  },
  gridContainer: {
    backgroundColor: '#FFFFFF',
    margin: 12,
    borderRadius: 8,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 6,
  },
  gridRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  headerRow: {
    backgroundColor: '#F1F5F9',
  },
  totalRow: {
    backgroundColor: '#F8FAFC',
    borderTopWidth: 2,
    borderTopColor: '#94A3B8',
  },
  indexCell: {
    width: 36,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E2E8F0',
    borderRightWidth: 1,
    borderRightColor: '#CBD5E1',
  },
  indexText: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '700',
  },
  cell: {
    width: 120,
    paddingVertical: 10,
    paddingHorizontal: 10,
    justifyContent: 'center',
    borderRightWidth: 1,
    borderRightColor: '#E2E8F0',
  },
  headerCell: {
    borderRightColor: '#CBD5E1',
  },
  cellText: {
    fontSize: 13,
    color: '#1E293B',
  },
  headerCellText: {
    fontWeight: '700',
    color: '#0F172A',
  },
  binaryCardContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  binaryIconWrapper: {
    width: 80,
    height: 80,
    borderRadius: 24,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  binaryTitle: {
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 8,
  },
  binaryMeta: {
    fontSize: 13,
    marginBottom: 12,
  },
  binaryDesc: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    maxWidth: 320,
    marginBottom: 28,
  },
  primaryActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
    marginBottom: 12,
  },
  primaryActionBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 15,
  },
  secondaryActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    borderWidth: 1,
  },
  secondaryActionBtnText: {
    fontWeight: '600',
    fontSize: 14,
  },
});
