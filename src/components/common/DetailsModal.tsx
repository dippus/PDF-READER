import React from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, ScrollView } from 'react-native';
import { FileText, X, HardDrive, Calendar, Layers, ShieldCheck, Bookmark, Edit3 } from 'lucide-react-native';
import { DocumentRecord } from '../../types/document';
import { useGlassTheme } from '../../context/ThemeContext';
import { FORMAT_REGISTRY } from '../../constants/formats';
import { GlassSurface } from './GlassSurface';
import { BlurView } from 'expo-blur';

interface DetailsModalProps {
  visible: boolean;
  document: DocumentRecord | null;
  onClose: () => void;
}

interface DetailRowProps {
  icon: React.ReactNode;
  label: string;
  value: string;
}

const DetailRow = ({ icon, label, value }: DetailRowProps) => {
  const { theme } = useGlassTheme();
  return (
    <View style={styles.detailRow}>
      <View style={styles.detailLeft}>
        {icon}
        <Text style={[styles.detailLabel, { color: theme.colors.textSecondary }]}>
          {label}
        </Text>
      </View>
      <Text
        style={[styles.detailValue, { color: theme.colors.textPrimary }]}
        numberOfLines={2}
      >
        {value}
      </Text>
    </View>
  );
};

export const DetailsModal = ({
  visible,
  document,
  onClose,
}: DetailsModalProps) => {
  const { theme } = useGlassTheme();

  if (!document) return null;

  const format = FORMAT_REGISTRY[document.type];

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <BlurView intensity={30} tint="dark" style={StyleSheet.absoluteFill} />
        <GlassSurface
          borderRadius={theme.radius.xl}
          borderWidth={1}
          style={styles.modalCard}
          intensity={60}
          elevated
        >
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <View
                style={[
                  styles.iconBadge,
                  { backgroundColor: format.color + '22', borderColor: format.color },
                ]}
              >
                <FileText size={22} color={format.color} />
              </View>
              <Text
                style={[styles.headerTitle, { color: theme.colors.textPrimary }]}
                numberOfLines={1}
              >
                Document Details
              </Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <X size={18} color={theme.colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
            <Text
              style={[styles.docName, { color: theme.colors.textPrimary }]}
              selectable
            >
              {document.name}
            </Text>

            <View style={[styles.divider, { backgroundColor: theme.colors.divider }]} />

            <DetailRow
              icon={<HardDrive size={16} color={theme.colors.accent} />}
              label="Format & Category"
              value={`${format.label} (${format.category.toUpperCase()})`}
            />

            <DetailRow
              icon={<Layers size={16} color={theme.colors.accent} />}
              label="File Size"
              value={`${(document.sizeBytes / 1024).toFixed(1)} KB (${document.sizeBytes.toLocaleString()} bytes)`}
            />

            <DetailRow
              icon={<Calendar size={16} color={theme.colors.accent} />}
              label="Last Modified"
              value={new Date(document.modifiedAt).toLocaleString()}
            />

            {document.totalPages !== undefined && (
              <DetailRow
                icon={<Layers size={16} color={theme.colors.accent} />}
                label="Pages / Progress"
                value={`Page ${document.lastReadPage || 1} of ${document.totalPages}`}
              />
            )}

            <DetailRow
              icon={<ShieldCheck size={16} color={theme.colors.accent} />}
              label="Security & Protection"
              value={document.isPasswordProtected ? 'Password Protected (Encrypted)' : 'Standard (Unencrypted)'}
            />

            <DetailRow
              icon={<Bookmark size={16} color={theme.colors.accent} />}
              label="Bookmarks"
              value={`${document.bookmarks?.length || 0} saved`}
            />

            <DetailRow
              icon={<Edit3 size={16} color={theme.colors.accent} />}
              label="Annotations"
              value={`${document.annotations?.length || 0} highlights & notes`}
            />

            <DetailRow
              icon={<HardDrive size={16} color={theme.colors.accent} />}
              label="Storage Path"
              value={document.uri}
            />
          </ScrollView>

          <TouchableOpacity
            onPress={onClose}
            style={[
              styles.closeActionBtn,
              {
                backgroundColor: theme.colors.accent,
                borderRadius: theme.radius.md,
              },
            ]}
          >
            <Text style={styles.closeActionText}>Close</Text>
          </TouchableOpacity>
        </GlassSurface>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalCard: {
    width: '100%',
    maxWidth: 420,
    maxHeight: '80%',
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  iconBadge: {
    width: 38,
    height: 38,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  closeBtn: {
    padding: 6,
  },
  body: {
    marginBottom: 16,
  },
  docName: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 8,
  },
  divider: {
    height: 1,
    marginVertical: 12,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    gap: 16,
  },
  detailLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  detailLabel: {
    fontSize: 13,
  },
  detailValue: {
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'right',
    flex: 1.2,
  },
  closeActionBtn: {
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeActionText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
});
