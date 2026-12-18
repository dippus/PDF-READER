import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { ChevronLeft, ExternalLink, FileCheck, Share2, Printer, FileText, Info, SkipBack, SkipForward } from 'lucide-react-native';
import { DocumentRecord } from '../../types/document';
import { formatFileSize } from '../../constants/formats';
import { useGlassTheme } from '../../context/ThemeContext';
import { useDocuments } from '../../context/DocumentContext';
import { shareFileNative, printDocumentNative, readDocumentTextContent } from '../../services/fileService';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GlassSurface } from '../common/GlassSurface';

function getFileCategory(filename: string): { label: string; color: string } {
  const lower = filename.toLowerCase();
  if (lower.endsWith('.p7s') || lower.endsWith('.sig')) return { label: 'Digital Signature', color: '#10B981' };
  if (lower.endsWith('.cer') || lower.endsWith('.crt') || lower.endsWith('.p12') || lower.endsWith('.pfx')) return { label: 'Digital Certificate', color: '#F59E0B' };
  if (lower.endsWith('.eml') || lower.endsWith('.msg') || lower.endsWith('.pst') || lower.endsWith('.mbox')) return { label: 'Email Archive', color: '#3B82F6' };
  if (lower.endsWith('.ics') || lower.endsWith('.vcf')) return { label: 'Calendar / Contact', color: '#8B5CF6' };
  if (lower.endsWith('.shp') || lower.endsWith('.geojson') || lower.endsWith('.kml')) return { label: 'GIS & Mapping', color: '#06B6D4' };
  if (lower.endsWith('.dwg') || lower.endsWith('.dxf') || lower.endsWith('.step')) return { label: 'CAD Engineering', color: '#EC4899' };
  if (lower.endsWith('.obj') || lower.endsWith('.stl') || lower.endsWith('.fbx') || lower.endsWith('.gltf')) return { label: '3D Geometry Model', color: '#6366F1' };
  if (lower.endsWith('.ttf') || lower.endsWith('.otf') || lower.endsWith('.woff') || lower.endsWith('.woff2')) return { label: 'Typography Font', color: '#14B8A6' };
  if (lower.endsWith('.onnx') || lower.endsWith('.pt') || lower.endsWith('.pth') || lower.endsWith('.safetensors')) return { label: 'AI / ML Model Weights', color: '#8B5CF6' };
  if (lower.endsWith('.dcm')) return { label: 'Medical DICOM Image', color: '#EF4444' };
  if (lower.endsWith('.h5') || lower.endsWith('.hdf5') || lower.endsWith('.fits') || lower.endsWith('.sav') || lower.endsWith('.dta') || lower.endsWith('.rds')) return { label: 'Scientific Dataset', color: '#3B82F6' };
  if (lower.endsWith('.iso') || lower.endsWith('.img') || lower.endsWith('.vdi') || lower.endsWith('.vmdk') || lower.endsWith('.vhdx')) return { label: 'Disk Image / Container', color: '#6B7280' };
  return { label: 'Universal Document', color: '#3B82F6' };
}

const BINARY_EXTENSIONS = [
  '.iso', '.img', '.vdi', '.vmdk', '.vhdx', '.dll', '.sys',
  '.onnx', '.pt', '.pth', '.safetensors', '.dcm', '.h5', '.hdf5',
  '.ttf', '.otf', '.woff', '.woff2', '.p12', '.pfx', '.dwg', '.fbx',
  '.stl', '.step', '.shp', '.sav', '.dta', '.rds', '.fits', '.pst',
];
const MAX_FALLBACK_TEXT_BYTES = 2 * 1024 * 1024;

interface FallbackViewerProps {
  document: DocumentRecord;
  onBack: () => void;
}

export const FallbackViewer = ({ document, onBack }: FallbackViewerProps) => {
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
  const [extractedText, setExtractedText] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const fileExt = document.name.split('.').pop()?.toUpperCase() || 'DOCUMENT';
  const fileSizeLabel = formatFileSize(document.sizeBytes);
  const categoryInfo = getFileCategory(document.name);

  useEffect(() => {
    let isMounted = true;
    (async () => {
      const lower = document.name.toLowerCase();
      const isBinary = BINARY_EXTENSIONS.some((ext) => lower.endsWith(ext));
      if (isBinary || document.sizeBytes > MAX_FALLBACK_TEXT_BYTES) {
        if (isMounted) {
          setExtractedText(null);
          setIsLoading(false);
        }
        return;
      }
      setIsLoading(true);
      try {
        const text = await readDocumentTextContent(document.uri);
        if (isMounted && text && text.trim().length > 0) {
          const printable = text.replace(/[^\x20-\x7E\n\r\t]/g, ' ').replace(/\s+/g, ' ').trim();
          if (printable.length > 15) {
            setExtractedText(printable.slice(0, 50000));
          }
        }
      } catch {
        // Not plain text
      } finally {
        if (isMounted) setIsLoading(false);
      }
    })();
    return () => {
      isMounted = false;
    };
  }, [document.uri, document.name, document.sizeBytes]);

  const handleOpenWith = async () => {
    await shareFileNative(document.uri, document.name);
  };

  const handlePrint = async () => {
    await printDocumentNative(document.uri, document.name);
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Top Bar */}
      <GlassSurface borderRadius={0} style={[styles.topBar, { paddingTop: Math.max(12, insets.top) }]}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn} accessibilityLabel="Back">
          <ChevronLeft size={22} color={theme.colors.textPrimary} />
        </TouchableOpacity>
        <View style={{ flex: 1, marginRight: 8 }}>
          <Text style={[styles.title, { color: theme.colors.textPrimary }]} numberOfLines={1}>
            {document.name}
          </Text>
          <Text style={[styles.subTitle, { color: theme.colors.textSecondary }]}>
            Doc {currentDocumentIndex} of {totalDocumentsCount} • {categoryInfo.label}
          </Text>
        </View>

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

        <TouchableOpacity onPress={handlePrint} style={styles.iconBtn} accessibilityLabel="Print">
          <Printer size={17} color={theme.colors.textSecondary} />
        </TouchableOpacity>

        <TouchableOpacity onPress={handleOpenWith} style={styles.iconBtn} accessibilityLabel="Open with other apps">
          <Share2 size={17} color={theme.colors.textSecondary} />
        </TouchableOpacity>
      </GlassSurface>

      {isLoading ? (
        <View style={styles.loadingWrapper}>
          <ActivityIndicator size="large" color={theme.colors.accent} />
          <Text style={[styles.loadingText, { color: theme.colors.textSecondary }]}>
            Reading document...
          </Text>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: Math.max(24, insets.bottom + 16) },
          ]}
        >
          {/* Universal Document Card */}
          <View style={[styles.heroCard, { backgroundColor: theme.colors.glassSurface, borderColor: theme.colors.glassBorder }]}>
            <View style={[styles.iconWrapper, { backgroundColor: categoryInfo.color + '20', borderColor: categoryInfo.color }]}>
              <FileCheck size={40} color={categoryInfo.color} />
            </View>

            <Text style={[styles.heading, { color: theme.colors.textPrimary }]}>
              {document.name}
            </Text>

            <View style={styles.metaBadgeRow}>
              <View style={[styles.badge, { backgroundColor: categoryInfo.color + '25', borderColor: categoryInfo.color, borderWidth: 1 }]}>
                <Text style={[styles.badgeText, { color: categoryInfo.color }]}>{categoryInfo.label}</Text>
              </View>
              <Text style={[styles.metaText, { color: theme.colors.textSecondary }]}>
                {fileExt} • {fileSizeLabel} • Local File
              </Text>
            </View>

            {/* Quick Action Buttons */}
            <View style={styles.actionButtonsContainer}>
              <TouchableOpacity
                onPress={handleOpenWith}
                style={[styles.primaryActionBtn, { backgroundColor: theme.colors.accent }]}
              >
                <ExternalLink size={18} color="#FFFFFF" style={{ marginRight: 8 }} />
                <Text style={styles.primaryActionBtnText}>Open with Office / Default App</Text>
              </TouchableOpacity>

              <View style={styles.secondaryActionsRow}>
                <TouchableOpacity
                  onPress={handleOpenWith}
                  style={[
                    styles.secondaryActionBtn,
                    { borderColor: theme.colors.glassBorder, backgroundColor: theme.colors.glassSurfaceHover },
                  ]}
                >
                  <Share2 size={16} color={theme.colors.textPrimary} style={{ marginRight: 6 }} />
                  <Text style={[styles.secondaryActionBtnText, { color: theme.colors.textPrimary }]}>Share File</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={handlePrint}
                  style={[
                    styles.secondaryActionBtn,
                    { borderColor: theme.colors.glassBorder, backgroundColor: theme.colors.glassSurfaceHover },
                  ]}
                >
                  <Printer size={16} color={theme.colors.textPrimary} style={{ marginRight: 6 }} />
                  <Text style={[styles.secondaryActionBtnText, { color: theme.colors.textPrimary }]}>Print / PDF</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* Document Content or File Specs */}
          {extractedText ? (
            <View style={[styles.textCard, { backgroundColor: theme.colors.glassSurface, borderColor: theme.colors.glassBorder }]}>
              <View style={styles.textCardHeader}>
                <FileText size={16} color={theme.colors.accent} />
                <Text style={[styles.textCardTitle, { color: theme.colors.textPrimary }]}>Extracted Content</Text>
              </View>
              <Text style={[styles.textContent, { color: theme.colors.textSecondary }]}>{extractedText}</Text>
            </View>
          ) : (
            <View style={[styles.detailsCard, { backgroundColor: theme.colors.glassSurface, borderColor: theme.colors.glassBorder }]}>
              <View style={styles.detailsHeader}>
                <Info size={16} color={theme.colors.accent} />
                <Text style={[styles.detailsTitle, { color: theme.colors.textPrimary }]}>Document Details</Text>
              </View>

              <View style={styles.detailRow}>
                <Text style={[styles.detailLabel, { color: theme.colors.textSecondary }]}>Filename</Text>
                <Text style={[styles.detailValue, { color: theme.colors.textPrimary }]} numberOfLines={1}>
                  {document.name}
                </Text>
              </View>

              <View style={styles.detailRow}>
                <Text style={[styles.detailLabel, { color: theme.colors.textSecondary }]}>File Format</Text>
                <Text style={[styles.detailValue, { color: theme.colors.textPrimary }]}>{fileExt}</Text>
              </View>

              <View style={styles.detailRow}>
                <Text style={[styles.detailLabel, { color: theme.colors.textSecondary }]}>File Size</Text>
                <Text style={[styles.detailValue, { color: theme.colors.textPrimary }]}>{fileSizeLabel}</Text>
              </View>

              <View style={styles.detailRow}>
                <Text style={[styles.detailLabel, { color: theme.colors.textSecondary }]}>Last Modified</Text>
                <Text style={[styles.detailValue, { color: theme.colors.textPrimary }]}>
                  {new Date(document.modifiedAt).toLocaleString()}
                </Text>
              </View>

              <View style={styles.detailRow}>
                <Text style={[styles.detailLabel, { color: theme.colors.textSecondary }]}>Source</Text>
                <Text style={[styles.detailValue, { color: theme.colors.textPrimary }]}>Local File</Text>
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
    paddingHorizontal: 12,
    paddingTop: 12,
    paddingBottom: 10,
    gap: 8,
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
  heroCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 24,
    alignItems: 'center',
  },
  iconWrapper: {
    width: 76,
    height: 76,
    borderRadius: 24,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  heading: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 8,
    textAlign: 'center',
  },
  metaBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 20,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '800',
  },
  metaText: {
    fontSize: 12,
  },
  actionButtonsContainer: {
    width: '100%',
    gap: 10,
  },
  primaryActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
  },
  primaryActionBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 15,
  },
  secondaryActionsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  secondaryActionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  secondaryActionBtnText: {
    fontWeight: '600',
    fontSize: 13,
  },
  textCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 18,
    gap: 10,
  },
  textCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  textCardTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  textContent: {
    fontSize: 13,
    lineHeight: 20,
  },
  detailsCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 18,
    gap: 12,
  },
  detailsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  detailsTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  detailLabel: {
    fontSize: 12,
  },
  detailValue: {
    fontSize: 13,
    fontWeight: '600',
    maxWidth: '65%',
  },
});
