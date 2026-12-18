import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import {
  ShieldCheck,
  X,
  RefreshCw,
  Share2,
  Trash2,
  Lock,
  Database,
  Key,
  CheckCircle2,
} from 'lucide-react-native';
import { useGlassTheme } from '../../context/ThemeContext';
import { useSecurity } from '../../context/SecurityContext';
import { GlassSurface } from './GlassSurface';
import {
  AuditLogEntry,
  AuditCategory,
  SecurityAuditSummary,
  runLiveSecurityAudit,
  clearAuditLogs,
  exportAuditReport,
} from '../../services/auditService';

interface SecurityAuditModalProps {
  visible: boolean;
  logs: AuditLogEntry[];
  onLogsUpdated: (newLogs: AuditLogEntry[]) => void;
  onClose: () => void;
}

export const SecurityAuditModal = ({
  visible,
  logs,
  onLogsUpdated,
  onClose,
}: SecurityAuditModalProps) => {
  const { theme, isDark } = useGlassTheme();
  const { isAppLocked, isBiometricSupported, appLockPin } = useSecurity();
  const [selectedFilter, setSelectedFilter] = useState<'ALL' | AuditCategory>('ALL');
  const [isRunningAudit, setIsRunningAudit] = useState(false);
  const [summary, setSummary] = useState<SecurityAuditSummary | null>(null);

  const categories: { id: 'ALL' | AuditCategory; label: string }[] = [
    { id: 'ALL', label: 'All Logs' },
    { id: 'SECURITY', label: 'Security' },
    { id: 'STORAGE', label: 'Storage' },
    { id: 'AUTH', label: 'Auth' },
  ];

  const filteredLogs = logs.filter((log) => {
    if (selectedFilter === 'ALL') return true;
    return log.category === selectedFilter;
  });

  const handleRunAudit = async () => {
    setIsRunningAudit(true);
    try {
      const result = await runLiveSecurityAudit();
      setSummary(result.summary);
      onLogsUpdated(result.logs);
    } catch (e) {
      console.warn('Audit error:', e);
    } finally {
      setIsRunningAudit(false);
    }
  };

  const handleClearLogs = async () => {
    await clearAuditLogs();
    onLogsUpdated([
      {
        id: `log-${Date.now()}`,
        timestamp: new Date().toLocaleTimeString(),
        category: 'SECURITY',
        level: 'INFO',
        title: 'Logs Cleared',
        details: 'Local security event log history was cleared.',
      },
    ]);
  };

  const handleExport = async () => {
    await exportAuditReport(logs);
  };

  const getCategoryIcon = (cat: AuditCategory) => {
    switch (cat) {
      case 'SECURITY':
        return <Key size={13} color="#F59E0B" />;
      case 'STORAGE':
        return <Database size={13} color="#8B5CF6" />;
      case 'AUTH':
        return <Lock size={13} color="#EC4899" />;
      default:
        return <CheckCircle2 size={13} color={theme.colors.accent} />;
    }
  };

  const getLevelBadgeStyle = (level: string) => {
    switch (level) {
      case 'SECURE':
      case 'PASS':
        return {
          bg: isDark ? 'rgba(16, 185, 129, 0.2)' : 'rgba(16, 185, 129, 0.15)',
          text: '#10B981',
          label: 'PASS',
        };
      case 'WARNING':
        return {
          bg: isDark ? 'rgba(245, 158, 11, 0.2)' : 'rgba(245, 158, 11, 0.15)',
          text: '#F59E0B',
          label: 'WARN',
        };
      default:
        return {
          bg: isDark ? 'rgba(59, 130, 246, 0.2)' : 'rgba(59, 130, 246, 0.15)',
          text: '#3B82F6',
          label: 'INFO',
        };
    }
  };

  const pinReady = summary ? summary.pinConfigured : !!appLockPin;
  const bioReady = summary ? summary.biometricHardwareAvailable : isBiometricSupported;

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.sheetContainer}>
          <GlassSurface
            borderRadius={24}
            style={[
              styles.sheetSurface,
              { backgroundColor: isDark ? 'rgba(15, 23, 42, 0.96)' : 'rgba(255, 255, 255, 0.97)' },
            ]}
            intensity={65}
            elevated
          >
            <View style={styles.header}>
              <View style={styles.headerTitleWrap}>
                <View style={[styles.headerIconCircle, { backgroundColor: 'rgba(16, 185, 129, 0.15)' }]}>
                  <ShieldCheck size={20} color="#10B981" />
                </View>
                <View>
                  <Text style={[styles.title, { color: theme.colors.textPrimary }]}>
                    Device Security & Logs
                  </Text>
                  <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
                    Local Auth, Keystore & Storage Checks
                  </Text>
                </View>
              </View>

              <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                <X size={20} color={theme.colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <View style={[styles.metricsBar, { backgroundColor: isDark ? 'rgba(0,0,0,0.3)' : 'rgba(0,0,0,0.04)' }]}>
              <View style={styles.metricItem}>
                <Text style={[styles.metricNumber, { color: isAppLocked ? '#10B981' : theme.colors.textSecondary }]}>
                  {isAppLocked ? 'ON' : 'OFF'}
                </Text>
                <Text style={[styles.metricLabel, { color: theme.colors.textMuted }]}>App Lock</Text>
              </View>
              <View style={styles.metricDivider} />
              <View style={styles.metricItem}>
                <Text style={[styles.metricNumber, { color: pinReady ? '#10B981' : theme.colors.textSecondary }]}>
                  {pinReady ? 'Set' : 'None'}
                </Text>
                <Text style={[styles.metricLabel, { color: theme.colors.textMuted }]}>PIN</Text>
              </View>
              <View style={styles.metricDivider} />
              <View style={styles.metricItem}>
                <Text style={[styles.metricNumber, { color: bioReady ? '#10B981' : theme.colors.textSecondary }]}>
                  {bioReady ? 'Ready' : 'None'}
                </Text>
                <Text style={[styles.metricLabel, { color: theme.colors.textMuted }]}>Biometric</Text>
              </View>
              <View style={styles.metricDivider} />
              <View style={styles.metricItem}>
                <Text style={[styles.metricNumber, { color: '#3B82F6' }]}>{logs.length}</Text>
                <Text style={[styles.metricLabel, { color: theme.colors.textMuted }]}>Events</Text>
              </View>
            </View>

            <View style={styles.filtersScroll}>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterList}>
                {categories.map((c) => {
                  const isSelected = selectedFilter === c.id;
                  return (
                    <TouchableOpacity
                      key={c.id}
                      onPress={() => setSelectedFilter(c.id)}
                      style={[
                        styles.chip,
                        isSelected && { backgroundColor: theme.colors.accent },
                        !isSelected && {
                          backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)',
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          { color: isSelected ? '#FFFFFF' : theme.colors.textSecondary },
                        ]}
                      >
                        {c.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>

            <ScrollView style={styles.logsList} showsVerticalScrollIndicator={false}>
              {filteredLogs.length === 0 ? (
                <View style={styles.emptyWrap}>
                  <Text style={[styles.emptyText, { color: theme.colors.textMuted }]}>
                    No security events recorded yet. Tap Run Device Check below.
                  </Text>
                </View>
              ) : (
                filteredLogs.map((log) => {
                  const badge = getLevelBadgeStyle(log.level);
                  return (
                    <View
                      key={log.id}
                      style={[
                        styles.logCard,
                        {
                          backgroundColor: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)',
                          borderColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)',
                        },
                      ]}
                    >
                      <View style={styles.logHeader}>
                        <View style={styles.logCategoryRow}>
                          {getCategoryIcon(log.category)}
                          <Text style={[styles.logCategoryText, { color: theme.colors.textSecondary }]}>
                            {log.category}
                          </Text>
                          <Text style={[styles.logTime, { color: theme.colors.textMuted }]}>
                            {log.timestamp}
                          </Text>
                        </View>

                        <View style={[styles.levelBadge, { backgroundColor: badge.bg }]}>
                          <Text style={[styles.levelBadgeText, { color: badge.text }]}>
                            {badge.label}
                          </Text>
                        </View>
                      </View>

                      <Text style={[styles.logTitle, { color: theme.colors.textPrimary }]}>
                        {log.title}
                      </Text>
                      <Text style={[styles.logDetails, { color: theme.colors.textSecondary }]}>
                        {log.details}
                      </Text>
                    </View>
                  );
                })
              )}
            </ScrollView>

            <View style={styles.actionsBar}>
              <TouchableOpacity
                onPress={handleRunAudit}
                disabled={isRunningAudit}
                style={[styles.primaryActionBtn, { backgroundColor: theme.colors.accent }]}
              >
                {isRunningAudit ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <RefreshCw size={15} color="#FFFFFF" />
                )}
                <Text style={styles.primaryActionBtnText}>
                  {isRunningAudit ? 'Checking…' : 'Run Device Check'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handleExport}
                style={[
                  styles.iconActionBtn,
                  { backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)' },
                ]}
                accessibilityLabel="Share Security Log"
              >
                <Share2 size={16} color={theme.colors.textPrimary} />
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handleClearLogs}
                style={[
                  styles.iconActionBtn,
                  { backgroundColor: isDark ? 'rgba(239, 68, 68, 0.15)' : 'rgba(239, 68, 68, 0.1)' },
                ]}
                accessibilityLabel="Clear Security Log"
              >
                <Trash2 size={16} color="#EF4444" />
              </TouchableOpacity>
            </View>
          </GlassSurface>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'flex-end',
  },
  sheetContainer: {
    maxHeight: '88%',
    width: '100%',
    padding: 12,
  },
  sheetSurface: {
    padding: 18,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  headerTitleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  headerIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: 11,
    marginTop: 2,
  },
  closeBtn: {
    padding: 6,
  },
  metricsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: 12,
    marginBottom: 12,
  },
  metricItem: {
    alignItems: 'center',
    flex: 1,
  },
  metricNumber: {
    fontSize: 13,
    fontWeight: '800',
  },
  metricLabel: {
    fontSize: 10,
    marginTop: 2,
    fontWeight: '500',
  },
  metricDivider: {
    width: 1,
    height: 18,
    backgroundColor: 'rgba(128,128,128,0.2)',
  },
  filtersScroll: {
    marginBottom: 12,
  },
  filterList: {
    gap: 6,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  logsList: {
    maxHeight: 280,
  },
  emptyWrap: {
    padding: 24,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 13,
    textAlign: 'center',
  },
  logCard: {
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 8,
  },
  logHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  logCategoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  logCategoryText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  logTime: {
    fontSize: 11,
    marginLeft: 4,
  },
  levelBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  levelBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  logTitle: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 3,
  },
  logDetails: {
    fontSize: 12,
    lineHeight: 16,
  },
  actionsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 14,
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(128,128,128,0.2)',
  },
  primaryActionBtn: {
    flex: 1,
    height: 42,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryActionBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
  },
  iconActionBtn: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
