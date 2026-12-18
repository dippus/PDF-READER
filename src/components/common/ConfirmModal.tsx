import React from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity } from 'react-native';
import { AlertTriangle, Trash2, Clock, X } from 'lucide-react-native';
import { useGlassTheme } from '../../context/ThemeContext';
import { GlassSurface } from './GlassSurface';
import { BlurView } from 'expo-blur';

interface ConfirmModalProps {
  visible: boolean;
  actionType: 'deleteFromDevice' | 'removeFromRecents' | 'clearRecents';
  filename?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmModal = ({
  visible,
  actionType,
  filename,
  onConfirm,
  onCancel,
}: ConfirmModalProps) => {
  const { theme } = useGlassTheme();

  const isDeviceDelete = actionType === 'deleteFromDevice';

  const title = isDeviceDelete
    ? 'Remove from library?'
    : actionType === 'clearRecents'
    ? 'Clear recent history?'
    : 'Remove from Recents?';

  const message = isDeviceDelete
    ? `This removes "${filename || 'this file'}" from the app library. The original file stays in its current device location.`
    : actionType === 'clearRecents'
    ? 'This will clear all documents from your recent history. The original files will remain completely safe on your device.'
    : `This removes "${filename || 'this file'}" from your recent list. The original file will remain untouched on your device.`;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
    >
      <View style={styles.backdrop}>
        <BlurView intensity={30} tint="dark" style={StyleSheet.absoluteFill} />
        <GlassSurface
          borderRadius={theme.radius.xl}
          borderWidth={1}
          style={styles.modalCard}
          intensity={55}
          elevated
        >
          <View style={styles.header}>
            <View
              style={[
                styles.iconBadge,
                {
                  backgroundColor: isDeviceDelete
                    ? theme.colors.danger + '22'
                    : theme.colors.warning + '22',
                  borderColor: isDeviceDelete
                    ? theme.colors.danger
                    : theme.colors.warning,
                },
              ]}
            >
              {isDeviceDelete ? (
                <Trash2 size={24} color={theme.colors.danger} />
              ) : (
                <Clock size={24} color={theme.colors.warning} />
              )}
            </View>
            <TouchableOpacity onPress={onCancel} style={styles.closeBtn}>
              <X size={18} color={theme.colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <Text style={[styles.title, { color: theme.colors.textPrimary }]}>
            {title}
          </Text>

          <Text style={[styles.message, { color: theme.colors.textSecondary }]}>
            {message}
          </Text>

          {isDeviceDelete && (
            <View
              style={[
                styles.warningBox,
                {
                  backgroundColor: theme.colors.danger + '14',
                  borderColor: theme.colors.danger + '40',
                },
              ]}
            >
              <AlertTriangle size={14} color={theme.colors.danger} style={{ marginRight: 6 }} />
              <Text style={[styles.warningText, { color: theme.colors.danger }]}>
                Removes from app library only — original file stays safe
              </Text>
            </View>
          )}

          <View style={styles.actions}>
            <TouchableOpacity
              onPress={onCancel}
              style={[
                styles.btn,
                styles.cancelBtn,
                {
                  borderColor: theme.colors.glassBorder,
                  backgroundColor: theme.colors.glassSurfaceHover,
                },
              ]}
            >
              <Text style={[styles.cancelText, { color: theme.colors.textPrimary }]}>
                Cancel
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => {
                onConfirm();
                onCancel();
              }}
              style={[
                styles.btn,
                {
                  backgroundColor: isDeviceDelete
                    ? theme.colors.danger
                    : theme.colors.accent,
                },
              ]}
            >
              <Text style={styles.confirmText}>
                {isDeviceDelete ? 'Remove from Library' : 'Remove'}
              </Text>
            </TouchableOpacity>
          </View>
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
    padding: 24,
  },
  modalCard: {
    width: '100%',
    maxWidth: 380,
    padding: 22,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 14,
  },
  iconBadge: {
    width: 48,
    height: 48,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeBtn: {
    padding: 6,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 8,
  },
  message: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 16,
  },
  warningBox: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 18,
  },
  warningText: {
    fontSize: 12,
    fontWeight: '600',
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
  },
  btn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtn: {
    borderWidth: 1,
  },
  cancelText: {
    fontWeight: '600',
    fontSize: 14,
  },
  confirmText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
});
