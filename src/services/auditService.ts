import AsyncStorage from '@react-native-async-storage/async-storage';
import * as LocalAuthentication from 'expo-local-authentication';
import * as SecureStore from 'expo-secure-store';
import * as FileSystem from 'expo-file-system/legacy';
import { Share } from 'react-native';

export type AuditCategory = 'STORAGE' | 'SECURITY' | 'AUTH';
export type AuditLevel = 'SECURE' | 'INFO' | 'WARNING' | 'PASS';

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  category: AuditCategory;
  level: AuditLevel;
  title: string;
  details: string;
}

export interface SecurityAuditSummary {
  keystoreEncrypted: boolean;
  biometricHardwareAvailable: boolean;
  pinConfigured: boolean;
  localStorageReady: boolean;
  lastAuditTime: string;
}

const AUDIT_LOGS_KEY = '@pdf_reader_audit_logs_v2';
const PIN_KEY = 'document_reader_app_lock_pin';
const MAX_LOGS = 60;

const formatTime = (date: Date = new Date()): string => {
  const pad = (n: number) => (n < 10 ? `0${n}` : `${n}`);
  return `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
};

let inMemoryLogs: AuditLogEntry[] | null = null;
let logWriteChain: Promise<unknown> = Promise.resolve();

export const resetAuditLogsCache = (): void => {
  inMemoryLogs = [];
};

export const loadAuditLogs = async (): Promise<AuditLogEntry[]> => {
  if (inMemoryLogs) return inMemoryLogs;
  try {
    const raw = await AsyncStorage.getItem(AUDIT_LOGS_KEY);
    if (raw) {
      inMemoryLogs = JSON.parse(raw);
      return inMemoryLogs || [];
    }
  } catch (error) {
    console.warn('Failed to load audit logs:', error);
  }
  inMemoryLogs = [];
  return inMemoryLogs;
};

export const saveAuditLogs = async (logs: AuditLogEntry[]): Promise<void> => {
  try {
    inMemoryLogs = logs.slice(0, MAX_LOGS);
    await AsyncStorage.setItem(AUDIT_LOGS_KEY, JSON.stringify(inMemoryLogs));
  } catch (error) {
    console.warn('Failed to persist audit logs:', error);
  }
};

export const logAuditEvent = async (
  category: AuditCategory,
  level: AuditLevel,
  title: string,
  details: string
): Promise<AuditLogEntry> => {
  const entry: AuditLogEntry = {
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: formatTime(),
    category,
    level,
    title,
    details,
  };
  const task = logWriteChain.then(async () => {
    const currentLogs = await loadAuditLogs();
    const updated = [entry, ...currentLogs].slice(0, MAX_LOGS);
    await saveAuditLogs(updated);
  });
  logWriteChain = task.catch(() => {});
  await task;
  return entry;
};

export const clearAuditLogs = async (): Promise<AuditLogEntry[]> => {
  const entry: AuditLogEntry = {
    id: `log-${Date.now()}`,
    timestamp: formatTime(),
    category: 'SECURITY',
    level: 'INFO',
    title: 'Logs Cleared',
    details: 'Local security event log history was cleared.',
  };
  inMemoryLogs = [entry];
  await saveAuditLogs(inMemoryLogs);
  return inMemoryLogs;
};

export const runLiveSecurityAudit = async (): Promise<{
  summary: SecurityAuditSummary;
  logs: AuditLogEntry[];
}> => {
  const timestampStr = formatTime(new Date());

  let hasBio = false;
  try {
    const hasHw = await LocalAuthentication.hasHardwareAsync();
    const enrolled = await LocalAuthentication.isEnrolledAsync();
    hasBio = hasHw && enrolled;
  } catch {
    hasBio = false;
  }

  let keystoreOk = false;
  let pinConfigured = false;
  try {
    keystoreOk = await SecureStore.isAvailableAsync();
    if (keystoreOk) {
      const savedPin = await SecureStore.getItemAsync(PIN_KEY);
      pinConfigured = !!savedPin;
    }
  } catch {
    keystoreOk = false;
  }

  let localStorageReady = false;
  try {
    if (FileSystem.documentDirectory) {
      const dirInfo = await FileSystem.getInfoAsync(FileSystem.documentDirectory);
      localStorageReady = dirInfo.exists;
    }
  } catch {
    localStorageReady = false;
  }

  await logAuditEvent(
    'SECURITY',
    keystoreOk ? 'SECURE' : 'WARNING',
    keystoreOk ? 'SecureStore Available' : 'SecureStore Unavailable',
    keystoreOk
      ? 'Platform secure storage is available for app PIN persistence.'
      : 'SecureStore is not available on this environment.'
  );

  await logAuditEvent(
    'AUTH',
    pinConfigured || hasBio ? 'PASS' : 'INFO',
    pinConfigured || hasBio ? 'Unlock Method Configured' : 'No App Lock Configured',
    `PIN: ${pinConfigured ? 'Set' : 'Not set'} | Biometrics: ${hasBio ? 'Enrolled' : 'Not available or not enrolled'}.`
  );

  await logAuditEvent(
    'STORAGE',
    localStorageReady ? 'PASS' : 'WARNING',
    localStorageReady ? 'App Document Directory Ready' : 'App Document Directory Unavailable',
    localStorageReady
      ? 'Local app document directory is accessible.'
      : 'Could not verify app document directory.'
  );

  const logs = await loadAuditLogs();

  return {
    summary: {
      keystoreEncrypted: keystoreOk,
      biometricHardwareAvailable: hasBio,
      pinConfigured,
      localStorageReady,
      lastAuditTime: timestampStr,
    },
    logs,
  };
};

export const exportAuditReport = async (logs: AuditLogEntry[]): Promise<void> => {
  const reportLines = [
    'PDF READER - LOCAL SECURITY LOG',
    `Generated at: ${new Date().toLocaleString()}`,
    '----------------------------------------',
  ];

  logs.forEach((l) => {
    reportLines.push(`[${l.timestamp}] [${l.category}] [${l.level}] ${l.title}`);
    reportLines.push(`  ${l.details}`);
  });

  try {
    await Share.share({
      title: 'PDF Reader Security Log',
      message: reportLines.join('\n'),
    });
  } catch (error) {
    console.warn('Failed to share audit report:', error);
  }
};
