import * as DocumentPicker from 'expo-document-picker';
import * as Sharing from 'expo-sharing';
import * as Print from 'expo-print';
import * as FileSystem from 'expo-file-system';
import { Platform } from 'react-native';
import { DocumentRecord, DocumentType } from '../types/document';
import { getFormatFromFilename } from '../constants/formats';

/**
 * File Discovery & Operations Service
 * Strict separation of physical device deletion vs removing from library history
 */
export const pickDocumentFromSystem = async (): Promise<DocumentRecord | null> => {
  try {
    const result = await DocumentPicker.getDocumentAsync({
      copyToCacheDirectory: true,
      type: '*/*',
      multiple: false,
    });

    if (result.canceled || !result.assets || result.assets.length === 0) {
      return null;
    }

    const asset = result.assets[0];
    const docType: DocumentType = getFormatFromFilename(asset.name);

    const doc: DocumentRecord = {
      id: `imported-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
      name: asset.name,
      uri: asset.uri,
      type: docType,
      sizeBytes: asset.size ?? 1024,
      modifiedAt: Date.now(),
      lastOpenedAt: Date.now(),
      isFavourite: false,
      isRecent: true,
      sourceLocation: 'imported',
    };

    return doc;
  } catch (error) {
    console.warn('Failed to pick document:', error);
    return null;
  }
};

/**
 * Read text content dynamically from document URI (supports Web blob/fetch and Native FileSystem)
 */
export const readDocumentTextContent = async (uri: string): Promise<string | null> => {
  try {
    if (!uri || uri.startsWith('file://sample/')) {
      return null;
    }

    if (Platform.OS === 'web' || uri.startsWith('blob:') || uri.startsWith('http') || uri.startsWith('data:')) {
      const response = await fetch(uri);
      const text = await response.text();
      return text;
    }

    // Native FileSystem read
    const content = await FileSystem.readAsStringAsync(uri, {
      encoding: FileSystem.EncodingType.UTF8,
    });
    return content;
  } catch (err) {
    console.warn('Error reading document content dynamically:', err);
    return null;
  }
};

/**
 * Parse CSV or TSV text into 2D table grid cells
 */
export const parseCsvContent = (csvText: string): string[][] => {
  if (!csvText) return [];
  const lines = csvText.split(/\r?\n/).filter((line) => line.trim().length > 0);
  return lines.map((line) => {
    const cells: string[] = [];
    let current = '';
    let insideQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '"') {
        insideQuotes = !insideQuotes;
      } else if ((char === ',' || char === '\t') && !insideQuotes) {
        cells.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }
    cells.push(current.trim());
    return cells;
  });
};

export const shareFileNative = async (uri: string, filename: string): Promise<boolean> => {
  try {
    const isAvailable = await Sharing.isAvailableAsync();
    if (!isAvailable) {
      alert('Sharing is not supported on this platform');
      return false;
    }
    await Sharing.shareAsync(uri, {
      dialogTitle: `Share ${filename}`,
      mimeType: 'application/pdf',
    });
    return true;
  } catch (err) {
    console.warn('Share error:', err);
    return false;
  }
};

export const printDocumentNative = async (uri: string, filename: string): Promise<boolean> => {
  try {
    // If it's a web/URI supported print
    if (uri.startsWith('http') || uri.startsWith('file://')) {
      await Print.printAsync({
        uri,
      });
      return true;
    }
    // Fallback html representation
    await Print.printAsync({
      html: `<html><body><h1>${filename}</h1><p>Document printed from Offline Document Reader.</p></body></html>`,
    });
    return true;
  } catch (err) {
    console.warn('Print error:', err);
    return false;
  }
};
