import React from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, ScrollView } from 'react-native';
import { LayoutGrid, X } from 'lucide-react-native';
import { useGlassTheme } from '../../../context/ThemeContext';
import { GlassSurface } from '../../common/GlassSurface';

interface ThumbnailDrawerProps {
  visible: boolean;
  totalPages: number;
  currentPage: number;
  onSelectPage: (page: number) => void;
  onClose: () => void;
}

export const ThumbnailDrawer = ({
  visible,
  totalPages,
  currentPage,
  onSelectPage,
  onClose,
}: ThumbnailDrawerProps) => {
  const { theme } = useGlassTheme();

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <TouchableOpacity style={styles.dismissArea} onPress={onClose} />

        <GlassSurface
          borderRadius={theme.radius.xl}
          borderWidth={1}
          style={styles.drawer}
          intensity={65}
          elevated
        >
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <LayoutGrid size={20} color={theme.colors.accent} />
              <Text style={[styles.title, { color: theme.colors.textPrimary }]}>
                Page Thumbnails ({totalPages})
              </Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <X size={18} color={theme.colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <ScrollView
            contentContainerStyle={styles.grid}
            showsVerticalScrollIndicator={false}
          >
            {pages.map((p) => {
              const isCurrent = p === currentPage;
              return (
                <TouchableOpacity
                  key={p}
                  onPress={() => {
                    onSelectPage(p);
                    onClose();
                  }}
                  activeOpacity={0.7}
                  style={styles.thumbnailCol}
                >
                  <GlassSurface
                    borderRadius={10}
                    borderWidth={1}
                    style={[
                      styles.pageCard,
                      {
                        backgroundColor: '#FFFFFF',
                        borderColor: isCurrent ? theme.colors.accent : theme.colors.glassBorder,
                      },
                      isCurrent && {
                        borderWidth: 2,
                        shadowColor: theme.colors.accent,
                        shadowOpacity: 0.4,
                        shadowRadius: 8,
                      },
                    ]}
                  >
                    {/* Simulated page content lines */}
                    <View style={styles.simulatedHeader} />
                    <View style={styles.simulatedLine} />
                    <View style={[styles.simulatedLine, { width: '85%' }]} />
                    <View style={[styles.simulatedLine, { width: '70%' }]} />
                    <View style={[styles.simulatedLine, { width: '90%' }]} />
                  </GlassSurface>

                  <Text
                    style={[
                      styles.pageLabel,
                      {
                        color: isCurrent ? theme.colors.accent : theme.colors.textSecondary,
                        fontWeight: isCurrent ? '700' : '500',
                      },
                    ]}
                  >
                    Page {p}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </GlassSurface>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  dismissArea: {
    flex: 1,
  },
  drawer: {
    maxHeight: '65%',
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 32,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
  },
  closeBtn: {
    padding: 6,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    justifyContent: 'flex-start',
  },
  thumbnailCol: {
    width: '30%',
    alignItems: 'center',
    marginBottom: 8,
  },
  pageCard: {
    width: '100%',
    height: 100,
    padding: 8,
    justifyContent: 'space-around',
  },
  simulatedHeader: {
    height: 8,
    width: '50%',
    backgroundColor: '#D1D5DB',
    borderRadius: 2,
    marginBottom: 4,
  },
  simulatedLine: {
    height: 4,
    backgroundColor: '#E5E7EB',
    borderRadius: 2,
  },
  pageLabel: {
    fontSize: 12,
    marginTop: 6,
  },
});
