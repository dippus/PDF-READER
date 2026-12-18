import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { DocumentRecord } from '../types/document';
import { ThemeMode } from '../types/theme';

const KEYS = {
  DOCUMENTS: '@pdf_reader_documents_v1',
  THEME_PREFERENCES: '@pdf_reader_theme_prefs_v1',
  SECURITY_SETTINGS: '@pdf_reader_security_v1',
  AUTHORIZED_FOLDER_URI: '@pdf_reader_saf_folder_v1',
};

export interface StoredThemePreferences {
  themeMode: ThemeMode;
  lowPerformanceFallback: boolean;
  reduceMotion: boolean;
}

export interface StoredSecuritySettings {
  appLockEnabled: boolean;
  pin: string | null;
}

/**
 * Persistence for Authorized Storage Directory (SAF)
 */
export const saveAuthorizedFolderUri = async (uri: string): Promise<void> => {
  try {
    await AsyncStorage.setItem(KEYS.AUTHORIZED_FOLDER_URI, uri);
  } catch (error) {
    console.warn('Failed to save authorized folder uri:', error);
  }
};

export const loadAuthorizedFolderUri = async (): Promise<string | null> => {
  try {
    return await AsyncStorage.getItem(KEYS.AUTHORIZED_FOLDER_URI);
  } catch (error) {
    console.warn('Failed to load authorized folder uri:', error);
    return null;
  }
};

export const clearAuthorizedFolderUri = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(KEYS.AUTHORIZED_FOLDER_URI);
  } catch (error) {
    console.warn('Failed to clear authorized folder uri:', error);
  }
};

/**
 * Persistence Service for Documents (Bookmarks, Annotations, Reading positions, Recents, Favourites)
 */
export const saveDocumentsToStorage = async (documents: DocumentRecord[]): Promise<void> => {
  try {
    const jsonValue = JSON.stringify(documents);
    await AsyncStorage.setItem(KEYS.DOCUMENTS, jsonValue);
  } catch (error) {
    console.warn('Failed to save documents to storage:', error);
  }
};

export const loadDocumentsFromStorage = async (): Promise<DocumentRecord[] | null> => {
  try {
    const jsonValue = await AsyncStorage.getItem(KEYS.DOCUMENTS);
    if (jsonValue != null) {
      return JSON.parse(jsonValue) as DocumentRecord[];
    }
    return null;
  } catch (error) {
    console.warn('Failed to load documents from storage:', error);
    return null;
  }
};

/**
 * Persistence Service for Theme & Appearance Preferences
 */
export const saveThemePreferences = async (prefs: StoredThemePreferences): Promise<void> => {
  try {
    await AsyncStorage.setItem(KEYS.THEME_PREFERENCES, JSON.stringify(prefs));
  } catch (error) {
    console.warn('Failed to save theme preferences:', error);
  }
};

export const loadThemePreferences = async (): Promise<StoredThemePreferences | null> => {
  try {
    const val = await AsyncStorage.getItem(KEYS.THEME_PREFERENCES);
    return val ? (JSON.parse(val) as StoredThemePreferences) : null;
  } catch (error) {
    console.warn('Failed to load theme preferences:', error);
    return null;
  }
};

/**
 * Persistence Service for App Lock & Security Preferences
 */
export const saveSecuritySettings = async (settings: StoredSecuritySettings): Promise<void> => {
  try {
    await AsyncStorage.setItem(KEYS.SECURITY_SETTINGS, JSON.stringify(settings));
  } catch (error) {
    console.warn('Failed to save security settings:', error);
  }
};

export const loadSecuritySettings = async (): Promise<StoredSecuritySettings | null> => {
  try {
    const val = await AsyncStorage.getItem(KEYS.SECURITY_SETTINGS);
    return val ? (JSON.parse(val) as StoredSecuritySettings) : null;
  } catch (error) {
    console.warn('Failed to load security settings:', error);
    return null;
  }
};

/**
 * Clear all persistent data
 */
export const clearAllPersistentData = async (): Promise<void> => {
  try {
    await AsyncStorage.multiRemove([
      KEYS.DOCUMENTS,
      KEYS.THEME_PREFERENCES,
      KEYS.SECURITY_SETTINGS,
      KEYS.AUTHORIZED_FOLDER_URI,
      '@pdf_reader_audit_logs_v2',
    ]);
    await SecureStore.deleteItemAsync('document_reader_app_lock_pin');
  } catch (error) {
    console.warn('Failed to clear persistent data:', error);
  }
};
