import React, { useState } from 'react';
import { View, Text, StyleSheet, Modal, TextInput, TouchableOpacity } from 'react-native';
import { Lock, Eye, EyeOff, X, AlertCircle } from 'lucide-react-native';
import { useGlassTheme } from '../../../context/ThemeContext';
import { GlassSurface } from '../../common/GlassSurface';

interface PasswordPromptModalProps {
  visible: boolean;
  filename: string;
  externalError?: string | null;
  onUnlock: (password: string) => void;
  onCancel: () => void;
}

export const PasswordPromptModal = ({
  visible,
  filename,
  externalError,
  onUnlock,
  onCancel,
}: PasswordPromptModalProps) => {
  const { theme } = useGlassTheme();
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const errorMsg = localError ?? externalError ?? null;

  const handleUnlock = () => {
    setLocalError(null);
    if (!password.trim()) {
      setLocalError('Please enter a password');
      return;
    }
    const submitted = password;
    setPassword('');
    onUnlock(submitted);
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
    >
      <View style={styles.backdrop}>
        <GlassSurface
          borderRadius={theme.radius.xl}
          borderWidth={1}
          style={styles.card}
          intensity={65}
          elevated
        >
          <View style={styles.header}>
            <View
              style={[
                styles.iconBadge,
                { backgroundColor: theme.colors.warning + '22', borderColor: theme.colors.warning },
              ]}
            >
              <Lock size={22} color={theme.colors.warning} />
            </View>
            <TouchableOpacity onPress={onCancel} style={styles.closeBtn}>
              <X size={18} color={theme.colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <Text style={[styles.title, { color: theme.colors.textPrimary }]}>
            Password Protected File
          </Text>
          <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]} numberOfLines={2}>
            &quot;{filename}&quot; is encrypted. Enter the password to view this document.
          </Text>

          <View style={styles.inputContainer}>
            <GlassSurface
              borderRadius={theme.radius.md}
              borderWidth={1}
              style={styles.inputSurface}
            >
              <TextInput
                value={password}
                onChangeText={(t) => {
                  setPassword(t);
                  if (localError) setLocalError(null);
                }}
                placeholder="Enter document password"
                placeholderTextColor={theme.colors.textMuted}
                secureTextEntry={!showPassword}
                returnKeyType="done"
                onSubmitEditing={handleUnlock}
                style={[styles.input, { color: theme.colors.textPrimary }]}
                autoCapitalize="none"
              />
              <TouchableOpacity
                onPress={() => setShowPassword(!showPassword)}
                style={styles.eyeBtn}
              >
                {showPassword ? (
                  <EyeOff size={18} color={theme.colors.textSecondary} />
                ) : (
                  <Eye size={18} color={theme.colors.textSecondary} />
                )}
              </TouchableOpacity>
            </GlassSurface>
          </View>

          {errorMsg && (
            <View style={styles.errorRow}>
              <AlertCircle size={14} color={theme.colors.danger} />
              <Text style={[styles.errorText, { color: theme.colors.danger }]}>
                {errorMsg}
              </Text>
            </View>
          )}

          <View style={styles.btnRow}>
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
              <Text style={[styles.btnText, { color: theme.colors.textPrimary }]}>
                Cancel
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleUnlock}
              style={[styles.btn, { backgroundColor: theme.colors.accent }]}
            >
              <Text style={[styles.btnText, { color: '#FFFFFF', fontWeight: '700' }]}>
                Unlock & Open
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
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    maxWidth: 380,
    padding: 22,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  iconBadge: {
    width: 44,
    height: 44,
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
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 18,
  },
  inputContainer: {
    marginBottom: 10,
  },
  inputSurface: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    height: 48,
  },
  input: {
    flex: 1,
    height: '100%',
    fontSize: 15,
  },
  eyeBtn: {
    padding: 6,
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 14,
  },
  errorText: {
    fontSize: 12,
    fontWeight: '500',
  },
  btnRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 6,
  },
  btn: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtn: {
    borderWidth: 1,
  },
  btnText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
