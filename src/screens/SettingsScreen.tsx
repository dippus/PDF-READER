import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, Alert, TextInput } from 'react-native';
import {
  Sun,
  Moon,
  Smartphone,
  ShieldCheck,
  Fingerprint,
  RefreshCw,
  Database,
  Trash2,
  CheckCircle2,
  Lock,
  Folder,
  Terminal,
  Heart,
} from 'lucide-react-native';
import { useGlassTheme } from '../context/ThemeContext';
import { useSecurity } from '../context/SecurityContext';
import { useDocuments } from '../context/DocumentContext';
import { FORMAT_REGISTRY } from '../constants/formats';
import { clearAllPersistentData } from '../services/storageService';
import {
  loadAuditLogs,
  resetAuditLogsCache,
  AuditLogEntry,
} from '../services/auditService';
import { SecurityAuditModal } from '../components/common/SecurityAuditModal';
import { GlassHeader } from '../components/common/GlassHeader';
import { GlassSurface } from '../components/common/GlassSurface';
import { AppLogo } from '../components/common/AppLogo';

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => {
  const { theme } = useGlassTheme();
  return (
    <View style={styles.sectionContainer}>
      <Text style={[styles.sectionTitle, { color: theme.colors.accent }]}>{title}</Text>
      <GlassSurface borderRadius={theme.radius.xl} style={styles.sectionCard} intensity={30}>
        {children}
      </GlassSurface>
    </View>
  );
};

export const SettingsScreen = () => {
  const {
    theme,
    isDark,
    themeMode,
    setThemeMode,
    lowPerformanceFallback,
    setLowPerformanceFallback,
    reduceMotion,
    setReduceMotion,
  } = useGlassTheme();

  const {
    isAppLocked,
    setAppLockEnabled,
    isBiometricSupported,
    appLockPin,
    setAppLockPin,
  } = useSecurity();

  const {
    isScanning,
    rescanDocuments,
    clearAllDocuments,
    authorizedFolderUri,
    isLoadedFromStorage,
  } = useDocuments();
  const [pinDraft, setPinDraft] = useState('');
  const [pinConfirm, setPinConfirm] = useState('');

  // Security & Privacy Audit Modal State
  const [showAuditModal, setShowAuditModal] = useState(false);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);

  useEffect(() => {
    let mounted = true;
    loadAuditLogs().then((loaded) => {
      if (mounted) setAuditLogs(loaded);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const savePin = async () => {
    if (!/^\d{4,8}$/.test(pinDraft) || pinDraft !== pinConfirm) {
      Alert.alert('PIN not saved', 'Enter the same 4 to 8 digit PIN in both fields.');
      return;
    }
    try {
      await setAppLockPin(pinDraft);
      setPinDraft('');
      setPinConfirm('');
      Alert.alert('PIN saved', 'Your PIN is stored securely on this device.');
    } catch {
      Alert.alert('Could not save PIN', 'Please try again.');
    }
  };

  const handleRemovePin = () => {
    Alert.alert(
      'Remove App PIN?',
      isBiometricSupported
        ? 'Your app lock will use biometrics only.'
        : 'App Lock will also be turned off because no biometric unlock is enrolled.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            try {
              await setAppLockPin(null);
            } catch {
              Alert.alert('Could not remove PIN', 'Please try again.');
            }
          },
        },
      ]
    );
  };

  const handleClearAllStorage = () => {
    Alert.alert(
      'Reset All App Data',
      'This clears saved library metadata, bookmarks, reading positions, logs, theme preferences, and your App Lock PIN. Your actual files on device storage stay untouched.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset Data',
          style: 'destructive',
          onPress: async () => {
            await clearAllPersistentData();
            resetAuditLogsCache();
            setAuditLogs([]);
            await setAppLockPin(null);
            setAppLockEnabled(false);
            await clearAllDocuments();
            Alert.alert('Data Reset', 'All saved app data and indexes have been cleared.');
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.scrollHeader}>
          <GlassHeader
            title="Settings"
            subtitle="Preferences, Security & Storage"
            leftElement={<AppLogo size={30} />}
          />
        </View>
        {/* Compact Hero Card */}
        <GlassSurface
          borderRadius={theme.radius.lg}
          borderWidth={1}
          style={styles.heroCardCompact}
          intensity={30}
        >
          <View style={styles.heroRow}>
            <AppLogo size={36} />
            <View style={styles.heroMeta}>
              <View style={styles.heroTitleRow}>
                <Text style={[styles.heroTitle, { color: theme.colors.textPrimary }]}>
                  Document Reader
                </Text>
                <View style={[styles.versionBadge, { backgroundColor: theme.colors.accent + '22' }]}>
                  <Text style={[styles.versionText, { color: theme.colors.accent }]}>v1.0.0</Text>
                </View>
              </View>
              <View style={styles.heroSubtitleRow}>
                <View style={[styles.greenDot, { backgroundColor: theme.colors.success }]} />
                <Text style={[styles.heroSubtitle, { color: theme.colors.textSecondary }]}>
                  {isLoadedFromStorage ? '100% Offline • Local Storage Active' : 'Loading Storage...'}
                </Text>
              </View>
            </View>
          </View>
        </GlassSurface>

        {/* Appearance & Themes */}
        <Section title="APPEARANCE & THEME">
          <View style={styles.themeRow}>
            {(['dark', 'light', 'system'] as const).map((mode) => {
              const isSelected = themeMode === mode;
              const Icon = mode === 'dark' ? Moon : mode === 'light' ? Sun : Smartphone;

              return (
                <TouchableOpacity
                  key={mode}
                  onPress={() => setThemeMode(mode)}
                  style={[
                    styles.themeOption,
                    {
                      borderColor: isSelected ? theme.colors.accent : theme.colors.glassBorder,
                      backgroundColor: isSelected ? theme.colors.accent + '22' : 'transparent',
                    },
                  ]}
                >
                  <Icon
                    size={20}
                    color={isSelected ? theme.colors.accent : theme.colors.textSecondary}
                  />
                  <Text
                    style={[
                      styles.themeText,
                      { color: isSelected ? theme.colors.accent : theme.colors.textPrimary },
                    ]}
                  >
                    {mode.charAt(0).toUpperCase() + mode.slice(1)}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={[styles.divider, { backgroundColor: theme.colors.divider }]} />

          {/* Performance & Blur Fallback Switch */}
          <View style={styles.toggleRow}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.toggleTitle, { color: theme.colors.textPrimary }]}>
                Low-Performance Blur Fallback
              </Text>
              <Text style={[styles.toggleSub, { color: theme.colors.textSecondary }]}>
                Replaces backdrop blur with translucent solid fills for low-end hardware.
              </Text>
            </View>
            <Switch
              value={lowPerformanceFallback}
              onValueChange={setLowPerformanceFallback}
              trackColor={{ false: isDark ? '#374151' : '#CBD5E1', true: theme.colors.accent }}
            />
          </View>

          <View style={[styles.divider, { backgroundColor: theme.colors.divider }]} />

          <View style={styles.toggleRow}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.toggleTitle, { color: theme.colors.textPrimary }]}>
                Reduce Motion
              </Text>
              <Text style={[styles.toggleSub, { color: theme.colors.textSecondary }]}>
                Disables animated transitions and modal sheet sliding.
              </Text>
            </View>
            <Switch
              value={reduceMotion}
              onValueChange={setReduceMotion}
              trackColor={{ false: isDark ? '#374151' : '#CBD5E1', true: theme.colors.accent }}
            />
          </View>
        </Section>

        {/* Security & Privacy (Clean & Compact) */}
        <Section title="SECURITY & PRIVACY">
          <View style={styles.toggleRow}>
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Lock size={16} color={theme.colors.accent} />
                <Text style={[styles.toggleTitle, { color: theme.colors.textPrimary }]}>
                  App Lock
                </Text>
              </View>
              <Text style={[styles.toggleSub, { color: theme.colors.textSecondary }]}>
                Require PIN or biometric unlock
              </Text>
            </View>
            <Switch
              value={isAppLocked}
              onValueChange={setAppLockEnabled}
              trackColor={{ false: isDark ? '#374151' : '#CBD5E1', true: theme.colors.accent }}
            />
          </View>

          <View style={[styles.divider, { backgroundColor: theme.colors.divider }]} />

          <View style={styles.statusRow}>
            <Fingerprint size={16} color={isBiometricSupported ? theme.colors.success : theme.colors.textMuted} />
            <Text style={[styles.statusText, { color: theme.colors.textSecondary }]}>
              Biometrics: <Text style={{ color: isBiometricSupported ? theme.colors.success : theme.colors.textMuted, fontWeight: '700' }}>
                {isBiometricSupported ? 'Hardware Enrolled' : 'Not Set'}
              </Text>
            </Text>
          </View>

          {/* Clean App PIN Row */}
          <View style={[styles.divider, { backgroundColor: theme.colors.divider }]} />

          <View style={styles.pinContainer}>
            <View style={styles.pinHeaderRow}>
              <Text style={[styles.pinLabelText, { color: theme.colors.textSecondary }]}>
                App PIN ({appLockPin ? 'Configured' : 'Not Set'})
              </Text>
              {appLockPin && (
                <TouchableOpacity onPress={handleRemovePin}>
                  <Text style={{ color: theme.colors.danger, fontSize: 12, fontWeight: '600' }}>
                    Remove PIN
                  </Text>
                </TouchableOpacity>
              )}
            </View>
            <View style={styles.pinInputRow}>
              <TextInput
                value={pinDraft}
                onChangeText={(value) => setPinDraft(value.replace(/\D/g, '').slice(0, 8))}
                keyboardType="number-pad"
                secureTextEntry
                placeholder="4-8 digit PIN"
                placeholderTextColor={theme.colors.textMuted}
                style={[styles.pinInputCompact, { color: theme.colors.textPrimary, borderColor: theme.colors.glassBorder }]}
              />
              <TextInput
                value={pinConfirm}
                onChangeText={(value) => setPinConfirm(value.replace(/\D/g, '').slice(0, 8))}
                keyboardType="number-pad"
                secureTextEntry
                placeholder="Confirm PIN"
                placeholderTextColor={theme.colors.textMuted}
                style={[styles.pinInputCompact, { color: theme.colors.textPrimary, borderColor: theme.colors.glassBorder }]}
              />
            </View>
            <TouchableOpacity
              onPress={savePin}
              style={[styles.pinSaveBtn, { backgroundColor: theme.colors.accent, marginTop: 8 }]}
            >
              <Text style={styles.pinSaveBtnText}>Save PIN</Text>
            </TouchableOpacity>
          </View>

          {/* Compact Zero Network Leak Row */}
          <View style={[styles.divider, { backgroundColor: theme.colors.divider }]} />

          <View style={styles.compactAuditRow}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 }}>
              <ShieldCheck size={18} color={theme.colors.success} />
              <View style={{ flex: 1 }}>
                <Text style={[styles.compactTitle, { color: theme.colors.textPrimary }]}>
                  Security & Storage Check
                </Text>
                <Text style={[styles.compactSub, { color: theme.colors.textMuted }]} numberOfLines={1}>
                  Keystore, Biometrics & Local Event Logs
                </Text>
              </View>
            </View>
            <TouchableOpacity
              onPress={() => setShowAuditModal(true)}
              style={[styles.compactAuditBtn, { backgroundColor: theme.colors.glassSurfaceHover, borderColor: theme.colors.glassBorder }]}
            >
              <Terminal size={13} color={theme.colors.accent} />
              <Text style={[styles.compactAuditBtnText, { color: theme.colors.accent }]}>Logs</Text>
            </TouchableOpacity>
          </View>
        </Section>

        {/* Persistence & Local Storage (Compact, No Overlap) */}
        <Section title="PERSISTENCE & STORAGE">
          <View style={styles.compactRow}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 }}>
              <Database size={16} color={theme.colors.accent} />
              <Text style={[styles.compactTitle, { color: theme.colors.textPrimary }]}>
                Offline Database
              </Text>
            </View>
            <View style={[styles.pillBadge, { backgroundColor: theme.colors.success + '20' }]}>
              <View style={[styles.greenDot, { backgroundColor: theme.colors.success }]} />
              <Text style={[styles.pillBadgeText, { color: theme.colors.success }]}>Active</Text>
            </View>
          </View>

          <View style={[styles.divider, { backgroundColor: theme.colors.divider }]} />

          <View style={styles.compactRow}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 }}>
              <Folder size={16} color={authorizedFolderUri ? theme.colors.success : theme.colors.textMuted} />
              <Text style={[styles.compactTitle, { color: theme.colors.textPrimary }]} numberOfLines={1}>
                Library Folder
              </Text>
            </View>
            <Text style={[styles.pillBadgeText, { color: authorizedFolderUri ? theme.colors.success : theme.colors.textMuted }]}>
              {authorizedFolderUri ? 'Configured' : 'Default Scoped'}
            </Text>
          </View>

          <View style={[styles.divider, { backgroundColor: theme.colors.divider }]} />

          <View style={styles.storageActionRow}>
            <TouchableOpacity
              onPress={rescanDocuments}
              disabled={isScanning}
              style={[styles.storageActionBtn, { backgroundColor: theme.colors.glassSurfaceHover, borderColor: theme.colors.glassBorder }]}
            >
              <RefreshCw size={14} color={theme.colors.accent} style={isScanning ? styles.rotating : undefined} />
              <Text style={[styles.storageActionBtnText, { color: theme.colors.accent }]}>
                {isScanning ? 'Scanning...' : 'Rescan Storage'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleClearAllStorage}
              style={[styles.storageActionBtn, { backgroundColor: theme.colors.danger + '15', borderColor: theme.colors.danger + '35' }]}
            >
              <Trash2 size={14} color={theme.colors.danger} />
              <Text style={[styles.storageActionBtnText, { color: theme.colors.danger }]}>
                Reset Data
              </Text>
            </TouchableOpacity>
          </View>
        </Section>

        {/* Supported Formats Matrix */}
        <Section title="SUPPORTED FORMATS MATRIX">
          <View style={styles.formatMatrix}>
            {Object.entries(FORMAT_REGISTRY)
              .filter(([type]) => type !== 'unknown')
              .map(([type, meta]) => (
                <View key={type} style={styles.formatItem}>
                  <View style={[styles.formatBadge, { backgroundColor: meta.color + '22', borderColor: meta.color }]}>
                    <Text style={[styles.formatBadgeText, { color: meta.color }]}>{meta.label}</Text>
                  </View>
                  <Text style={[styles.formatDesc, { color: theme.colors.textSecondary }]}>
                    {meta.isRenderSupportedOffline ? 'Built-in viewer' : 'External open only'}
                  </Text>
                  <CheckCircle2 size={16} color={theme.colors.success} />
                </View>
              ))}
          </View>
        </Section>

        {/* Made with Heart by Dippu Footer */}
        <View style={styles.footerContainer}>
          <Text style={[styles.footerText, { color: theme.colors.textMuted }]}>Made with</Text>
          <Heart size={14} color="#EF4444" fill="#EF4444" style={styles.heartIcon} />
          <Text style={[styles.footerText, { color: theme.colors.textMuted }]}>by</Text>
          <Text style={[styles.footerAuthor, { color: theme.colors.textPrimary }]}>Dippu</Text>
        </View>
      </ScrollView>

      {/* Security & Privacy Audit Logs Viewer Modal */}
      <SecurityAuditModal
        visible={showAuditModal}
        logs={auditLogs}
        onLogsUpdated={setAuditLogs}
        onClose={() => setShowAuditModal(false)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 120,
  },
  scrollHeader: {
    marginHorizontal: -16,
    marginBottom: 16,
  },
  heroCardCompact: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  heroRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  heroMeta: {
    flex: 1,
  },
  heroTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 2,
  },
  heroTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  versionBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  versionText: {
    fontSize: 10,
    fontWeight: '700',
  },
  heroSubtitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  heroSubtitle: {
    fontSize: 12,
  },
  greenDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  sectionContainer: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.8,
    marginBottom: 8,
    marginLeft: 4,
  },
  sectionCard: {
    padding: 14,
  },
  themeRow: {
    flexDirection: 'row',
    gap: 10,
  },
  themeOption: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    gap: 6,
  },
  themeText: {
    fontSize: 13,
    fontWeight: '600',
  },
  divider: {
    height: 1,
    marginVertical: 12,
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  toggleTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 2,
  },
  toggleSub: {
    fontSize: 12,
    lineHeight: 16,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 2,
  },
  statusText: {
    fontSize: 13,
    flex: 1,
  },
  pinContainer: {
    paddingVertical: 2,
  },
  pinHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  pinLabelText: {
    fontSize: 12,
    fontWeight: '600',
  },
  pinInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  pinInputCompact: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 7,
    fontSize: 12,
  },
  pinSaveBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pinSaveBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 12,
  },
  compactAuditRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  compactTitle: {
    fontSize: 13,
    fontWeight: '600',
  },
  compactSub: {
    fontSize: 11,
    marginTop: 1,
  },
  compactAuditBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
  compactAuditBtnText: {
    fontSize: 11,
    fontWeight: '700',
  },
  compactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 2,
  },
  pillBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  pillBadgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  storageActionRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 2,
  },
  storageActionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 9,
    borderRadius: 8,
    borderWidth: 1,
  },
  storageActionBtnText: {
    fontSize: 12,
    fontWeight: '600',
  },
  rotating: {
    transform: [{ rotate: '45deg' }],
  },
  formatMatrix: {
    gap: 10,
  },
  formatItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  formatBadge: {
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 6,
    borderWidth: 1,
    minWidth: 50,
    alignItems: 'center',
  },
  formatBadgeText: {
    fontSize: 11,
    fontWeight: '800',
  },
  formatDesc: {
    fontSize: 13,
    flex: 1,
    marginLeft: 12,
  },
  footerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 24,
    marginBottom: 8,
    gap: 4,
  },
  footerText: {
    fontSize: 13,
  },
  heartIcon: {
    marginHorizontal: 1,
  },
  footerAuthor: {
    fontSize: 13,
    fontWeight: '800',
  },
});
