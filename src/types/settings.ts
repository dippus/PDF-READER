import { ThemeMode } from './theme';

export interface AppPreference {
  themeMode: ThemeMode;
  reduceMotion: boolean;
  lowPerformanceBlurFallback: boolean;
  appLockEnabled: boolean;
  biometricEnabled: boolean;
  pinCode?: string;
  autoRescanOnLaunch: boolean;
}

export interface StorageStatus {
  isScanning: boolean;
  totalIndexed: number;
  lastScannedAt?: number;
  scanProgressPercent: number;
}
