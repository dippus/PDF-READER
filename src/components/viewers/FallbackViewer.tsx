import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { ChevronLeft, ExternalLink, HelpCircle, Share2 } from 'lucide-react-native';
import { DocumentRecord } from '../../types/document';
import { useGlassTheme } from '../../context/ThemeContext';
import { shareFileNative } from '../../services/fileService';
import { GlassSurface } from '../common/GlassSurface';

interface FallbackViewerProps {
  document: DocumentRecord;
  onBack: () => void;
}

export const FallbackViewer = ({ document, onBack }: FallbackViewerProps) => {
  const { theme } = useGlassTheme();

  const handleOpenWith = async () => {
    await shareFileNative(document.uri, document.name);
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Top Bar */}
      <GlassSurface borderRadius={0} style={styles.topBar}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <ChevronLeft size={22} color={theme.colors.textPrimary} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: theme.colors.textPrimary }]} numberOfLines={1}>
          {document.name}
        </Text>
      </GlassSurface>

      <View style={styles.content}>
        <View
          style={[
            styles.iconWrapper,
            { backgroundColor: theme.colors.warning + '20', borderColor: theme.colors.warning },
          ]}
        >
          <HelpCircle size={48} color={theme.colors.warning} />
        </View>

        <Text style={[styles.heading, { color: theme.colors.textPrimary }]}>
          Format Not Directly Renderable
        </Text>

        <Text style={[styles.desc, { color: theme.colors.textSecondary }]}>
          This document format is not supported by our verified offline renderer. To protect your file from corruption,
          you can open it directly in a compatible third-party application on your device.
        </Text>

        <TouchableOpacity
          onPress={handleOpenWith}
          style={[styles.actionBtn, { backgroundColor: theme.colors.accent }]}
        >
          <ExternalLink size={18} color="#FFFFFF" style={{ marginRight: 8 }} />
          <Text style={styles.actionBtnText}>Open with External App</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleOpenWith}
          style={[
            styles.secondaryBtn,
            { borderColor: theme.colors.glassBorder, backgroundColor: theme.colors.glassSurfaceHover },
          ]}
        >
          <Share2 size={16} color={theme.colors.textPrimary} style={{ marginRight: 6 }} />
          <Text style={[styles.secondaryText, { color: theme.colors.textPrimary }]}>Share Document</Text>
        </TouchableOpacity>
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
    paddingHorizontal: 12,
    paddingTop: 12,
    paddingBottom: 10,
    gap: 8,
  },
  backBtn: {
    padding: 6,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    flex: 1,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  iconWrapper: {
    width: 88,
    height: 88,
    borderRadius: 28,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  heading: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 10,
    textAlign: 'center',
  },
  desc: {
    fontSize: 14,
    lineHeight: 22,
    textAlign: 'center',
    maxWidth: 360,
    marginBottom: 28,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
    marginBottom: 12,
  },
  actionBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 15,
  },
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    borderWidth: 1,
  },
  secondaryText: {
    fontWeight: '600',
    fontSize: 14,
  },
});
