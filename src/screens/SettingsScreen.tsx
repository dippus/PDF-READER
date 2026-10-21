import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, Alert } from 'react-native';
import {
  Sun,
  Moon,
  Smartphone,
  Shield,
  Fingerprint,
  RefreshCw,
  HardDrive,
  Database,
  RotateCcw,
  Trash2,
  CheckCircle2,
  Lock,
} from 'lucide-react-native';
import { useGlassTheme } from '../context/ThemeContext';
import { useSecurity } from '../context/SecurityContext';
import { useDocuments } from '../context/DocumentContext';
import { FORMAT_REGISTRY } from '../constants/formats';
import { clearAllPersistentData } from '../services/storageService';
import { GlassHeader } from '../components/common/GlassHeader';
import { GlassSurface } from '../components/common/GlassSurface';
import { AppLogo } from '../components/common/AppLogo';

export const SettingsScreen = () => {
  const {
    theme,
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
  } = useSecurity();

  const {
    documents,
    isScanning,
    rescanDocuments,
    resetToSampleCorpus,
    isLoadedFromStorage,
  } = useDocuments();

  const handleResetCorpus = () => {
    Alert.alert(
      'Reset Test Corpus',
      'This will reload all representative offline sample documents (multi-page PDF, password-protected PDF, Word, Excel, eBook, and corrupt file).',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset Now',
          style: 'destructive',
          onPress: async () => {
            await resetToSampleCorpus();
            Alert.alert('Success', 'Sample test corpus restored and persisted.');
          },
        },
      ]
    );
  };

  const handleClearAllStorage = () => {
    Alert.alert(
      'Clear All Local Persistent Data',
      'This will remove all saved metadata, bookmarks, annotations, and preferences from device storage.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear Data',
          style: 'destructive',
          onPress: async () => {
            await clearAllPersistentData();
            await resetToSampleCorpus();
            Alert.alert('Cleared', 'Persistent storage reset successfully.');
          },
        },
      ]
    );
  };

  const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <View style={styles.sectionContainer}>
      <Text style={[styles.sectionTitle, { color: theme.colors.accent }]}>{title}</Text>
      <GlassSurface borderRadius={theme.radius.xl} style={styles.sectionCard} intensity={30}>
        {children}
      </GlassSurface>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <GlassHeader
        title="Settings"
        subtitle="Preferences, Security & Storage"
        leftElement={<AppLogo size={34} />}
      />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Brand Hero Card */}
        <GlassSurface
          borderRadius={theme.radius.xl}
          borderWidth={1}
          style={styles.heroCard}
          intensity={45}
          elevated
        >
          <AppLogo size={64} style={{ marginBottom: 12 }} />
          <Text style={[styles.heroTitle, { color: theme.colors.textPrimary }]}>
            Offline Document Reader
          </Text>
          <Text style={[styles.heroSubtitle, { color: theme.colors.textSecondary }]}>
            Glassmorphic Native Identity • Version 1.0.0
          </Text>

          <View style={[styles.persistenceBadge, { backgroundColor: theme.colors.success + '20' }]}>
            <View style={[styles.greenDot, { backgroundColor: theme.colors.success }]} />
            <Text style={[styles.persistenceText, { color: theme.colors.success }]}>
              {isLoadedFromStorage ? 'Offline Persistence Mode Active' : 'Loading Storage...'}
            </Text>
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
              trackColor={{ false: '#374151', true: theme.colors.accent }}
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
              trackColor={{ false: '#374151', true: theme.colors.accent }}
            />
          </View>
        </Section>

        {/* Security & App Lock */}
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
                Require authentication (PIN / Biometrics) upon opening or resuming the app.
              </Text>
            </View>
            <Switch
              value={isAppLocked}
              onValueChange={setAppLockEnabled}
              trackColor={{ false: '#374151', true: theme.colors.accent }}
            />
          </View>

          <View style={[styles.divider, { backgroundColor: theme.colors.divider }]} />

          <View style={styles.statusRow}>
            <Fingerprint size={18} color={isBiometricSupported ? theme.colors.success : theme.colors.textMuted} />
            <Text style={[styles.statusText, { color: theme.colors.textSecondary }]}>
              Biometrics Hardware: <Text style={{ color: isBiometricSupported ? theme.colors.success : theme.colors.textMuted, fontWeight: '700' }}>
                {isBiometricSupported ? 'Available & Enrolled' : 'Not Configured'}
              </Text>
            </Text>
          </View>
        </Section>

        {/* Offline Persistence & Local Storage */}
        <Section title="PERSISTENCE & LOCAL DATA">
          <View style={styles.statusRow}>
            <Database size={18} color={theme.colors.accent} />
            <Text style={[styles.statusText, { color: theme.colors.textPrimary }]}>
              AsyncStorage Persistence: <Text style={{ color: theme.colors.success, fontWeight: '700' }}>Active</Text>
            </Text>
          </View>

          <Text style={[styles.storageSub, { color: theme.colors.textSecondary }]}>
            All document bookmarks, reading pages, favourites, and annotations are automatically saved locally.
          </Text>

          <View style={styles.buttonStack}>
            <TouchableOpacity
              onPress={rescanDocuments}
              disabled={isScanning}
              style={[styles.actionButton, { backgroundColor: theme.colors.glassSurfaceHover, borderColor: theme.colors.glassBorder }]}
            >
              <RefreshCw size={16} color={theme.colors.textPrimary} style={isScanning ? styles.rotating : undefined} />
              <Text style={[styles.actionButtonText, { color: theme.colors.textPrimary }]}>
                {isScanning ? 'Scanning Storage...' : 'Rescan Authorized Locations'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleResetCorpus}
              style={[styles.actionButton, { backgroundColor: theme.colors.glassSurfaceHover, borderColor: theme.colors.glassBorder }]}
            >
              <RotateCcw size={16} color={theme.colors.accent} />
              <Text style={[styles.actionButtonText, { color: theme.colors.accent }]}>
                Restore Sample Test Corpus
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleClearAllStorage}
              style={[styles.actionButton, { backgroundColor: theme.colors.danger + '18', borderColor: theme.colors.danger + '40' }]}
            >
              <Trash2 size={16} color={theme.colors.danger} />
              <Text style={[styles.actionButtonText, { color: theme.colors.danger }]}>
                Clear All Persistent Data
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
                    {meta.isRenderSupportedOffline ? 'Offline verified' : 'External open only'}
                  </Text>
                  <CheckCircle2 size={16} color={theme.colors.success} />
                </View>
              ))}
          </View>
        </Section>

        {/* Privacy & Zero Leakage Assurance */}
        <Section title="SECURITY AUDIT: ZERO NETWORK LEAK">
          <View style={styles.privacyBox}>
            <Shield size={26} color={theme.colors.success} style={{ marginBottom: 8 }} />
            <Text style={[styles.privacyTitle, { color: theme.colors.textPrimary }]}>
              100% Offline-First Architecture
            </Text>
            <Text style={[styles.privacyDesc, { color: theme.colors.textSecondary }]}>
              This application declares zero internet permissions and has zero cloud APIs or tracking telemetry.
              All file operations, PDF annotations, and reading histories remain strictly inside your device.
            </Text>
          </View>
        </Section>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 120,
  },
  heroCard: {
    alignItems: 'center',
    padding: 24,
    marginBottom: 20,
  },
  heroTitle: {
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 4,
  },
  heroSubtitle: {
    fontSize: 12,
    marginBottom: 12,
  },
  persistenceBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: 20,
  },
  greenDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  persistenceText: {
    fontSize: 11,
    fontWeight: '700',
  },
  sectionContainer: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.8,
    marginBottom: 8,
    marginLeft: 4,
  },
  sectionCard: {
    padding: 16,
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
    marginVertical: 14,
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
    paddingVertical: 4,
  },
  statusText: {
    fontSize: 13,
    flex: 1,
  },
  storageSub: {
    fontSize: 12,
    lineHeight: 18,
    marginTop: 6,
    marginBottom: 12,
  },
  buttonStack: {
    gap: 8,
    marginTop: 4,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 11,
    borderRadius: 10,
    borderWidth: 1,
  },
  actionButtonText: {
    fontWeight: '600',
    fontSize: 13,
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
  privacyBox: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  privacyTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 4,
  },
  privacyDesc: {
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
  },
});
