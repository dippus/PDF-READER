import * as DocumentPicker from 'expo-document-picker';
import * as Sharing from 'expo-sharing';
import * as Print from 'expo-print';
import * as FileSystem from 'expo-file-system/legacy';
import { Alert, Platform, NativeModules, Share } from 'react-native';
import { DocumentRecord, DocumentType } from '../types/document';
import { getFormatFromFilename } from '../constants/formats';

const { StorageScanner } = NativeModules;

function safeDecodeURIComponent(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function hashString(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash) + str.charCodeAt(i);
    hash |= 0;
  }
  return hash;
}

export const getMimeTypeFromFilename = (filename: string): string => {
  const lower = filename.toLowerCase();
  // PDF
  if (lower.endsWith('.pdf')) return 'application/pdf';
  // Spreadsheets
  if (lower.endsWith('.xlsx')) return 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
  if (lower.endsWith('.xlsm')) return 'application/vnd.ms-excel.sheet.macroEnabled.12';
  if (lower.endsWith('.xls')) return 'application/vnd.ms-excel';
  if (lower.endsWith('.ods')) return 'application/vnd.oasis.opendocument.spreadsheet';
  if (lower.endsWith('.csv')) return 'text/csv';
  if (lower.endsWith('.tsv')) return 'text/tab-separated-values';
  // Word & Rich Text
  if (lower.endsWith('.docx')) return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  if (lower.endsWith('.doc')) return 'application/msword';
  if (lower.endsWith('.odt')) return 'application/vnd.oasis.opendocument.text';
  if (lower.endsWith('.rtf')) return 'application/rtf';
  // Presentations
  if (lower.endsWith('.pptx')) return 'application/vnd.openxmlformats-officedocument.presentationml.presentation';
  if (lower.endsWith('.ppt')) return 'application/vnd.ms-powerpoint';
  if (lower.endsWith('.ppsx')) return 'application/vnd.openxmlformats-officedocument.presentationml.slideshow';
  if (lower.endsWith('.odp')) return 'application/vnd.oasis.opendocument.presentation';
  if (lower.endsWith('.key')) return 'application/x-iwork-keynote-sffkey';
  // Plain Text, Web, Code & Structured Data
  if (lower.endsWith('.txt') || lower.endsWith('.log') || lower.endsWith('.ini') || lower.endsWith('.conf') || lower.endsWith('.bak') || lower.endsWith('.old')) return 'text/plain';
  if (lower.endsWith('.md') || lower.endsWith('.markdown')) return 'text/markdown';
  if (lower.endsWith('.html') || lower.endsWith('.htm')) return 'text/html';
  if (lower.endsWith('.xml')) return 'application/xml';
  if (lower.endsWith('.json') || lower.endsWith('.geojson')) return 'application/json';
  if (lower.endsWith('.yaml') || lower.endsWith('.yml')) return 'text/yaml';
  // Ebooks
  if (lower.endsWith('.epub')) return 'application/epub+zip';
  if (lower.endsWith('.mobi')) return 'application/x-mobipocket-ebook';
  if (lower.endsWith('.azw')) return 'application/vnd.amazon.ebook';
  // Communication & Personal Data
  if (lower.endsWith('.vcf')) return 'text/vcard';
  if (lower.endsWith('.ics')) return 'text/calendar';
  if (lower.endsWith('.eml')) return 'message/rfc822';
  if (lower.endsWith('.msg')) return 'application/vnd.ms-outlook';
  // Certificates & Signatures
  if (lower.endsWith('.p7s') || lower.endsWith('.sig')) return 'application/pkcs7-signature';
  if (lower.endsWith('.cer') || lower.endsWith('.crt')) return 'application/x-x509-ca-cert';
  if (lower.endsWith('.p12') || lower.endsWith('.pfx')) return 'application/x-pkcs12';
  // CAD, 3D & GIS
  if (lower.endsWith('.kml')) return 'application/vnd.google-earth.kml+xml';
  if (lower.endsWith('.dwg') || lower.endsWith('.dxf')) return 'application/acad';
  if (lower.endsWith('.obj') || lower.endsWith('.stl')) return 'model/obj';
  // Fonts
  if (lower.endsWith('.ttf')) return 'font/ttf';
  if (lower.endsWith('.otf')) return 'font/otf';
  if (lower.endsWith('.woff')) return 'font/woff';
  if (lower.endsWith('.woff2')) return 'font/woff2';
  // Medical
  if (lower.endsWith('.dcm')) return 'application/dicom';
  return '*/*';
};

const DOCUMENT_MIME_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/msexcel',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'text/plain',
  'text/csv',
  'text/comma-separated-values',
  'text/tab-separated-values',
  'text/markdown',
  'application/epub+zip',
  '*/*',
];

const SUPPORTED_EXTENSIONS = [
  '.pdf', '.docx', '.doc', '.xlsx', '.xlsm', '.xls', '.ods', '.tsv',
  '.pptx', '.ppt', '.ppsx', '.odp', '.key',
  '.txt', '.csv', '.md', '.epub', '.mobi', '.azw', '.html', '.htm',
  '.rtf', '.odt', '.log', '.json', '.xml', '.ini', '.conf', '.yaml', '.yml',
  '.p7s', '.sig', '.eml', '.msg', '.pst', '.mbox', '.ics', '.vcf', '.cer', '.crt', '.p12', '.pfx',
  '.shp', '.geojson', '.kml', '.dwg', '.dxf', '.step', '.obj', '.stl', '.fbx', '.gltf',
  '.ttf', '.otf', '.woff', '.woff2', '.sys', '.dll', '.dat', '.tmp', '.temp', '.bak', '.old',
  '.iso', '.img', '.vdi', '.vmdk', '.vhdx', '.h5', '.hdf5', '.fits', '.dcm', '.sav', '.dta', '.rds',
  '.onnx', '.pt', '.pth', '.safetensors'
];

/**
 * Pick one or more documents from system storage
 */
export const pickDocumentsFromSystem = async (): Promise<DocumentRecord[]> => {
  try {
    const result = await DocumentPicker.getDocumentAsync({
      copyToCacheDirectory: true,
      type: DOCUMENT_MIME_TYPES,
      multiple: true,
    });

    if (result.canceled || !result.assets || result.assets.length === 0) {
      return [];
    }

    const docs: DocumentRecord[] = [];
    for (const asset of result.assets) {
      const docType: DocumentType = getFormatFromFilename(asset.name);
      docs.push({
        id: `imported-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        name: asset.name,
        uri: asset.uri,
        type: docType,
        sizeBytes: asset.size ?? 1024,
        modifiedAt: Date.now(),
        lastOpenedAt: Date.now(),
        isFavourite: false,
        isRecent: true,
        sourceLocation: 'imported',
      });
    }

    return docs;
  } catch (error) {
    console.warn('Failed to pick documents:', error);
    return [];
  }
};

/**
 * Single document pick helper for backward compatibility
 */
export const pickDocumentFromSystem = async (): Promise<DocumentRecord | null> => {
  const docs = await pickDocumentsFromSystem();
  return docs.length > 0 ? docs[0] : null;
};

/**
 * Import a document from an external URI (e.g. Android "Open with" intent from WhatsApp or File Manager)
 */
export const importDocumentFromUri = async (rawUri: string): Promise<DocumentRecord | null> => {
  try {
    const decoded = safeDecodeURIComponent(rawUri);
    let fileName = 'Document';

    // 1. Try parsing file name from path
    const parts = decoded.split(/[\\/]/);
    const lastPart = parts[parts.length - 1];
    if (lastPart && lastPart.includes('.')) {
      fileName = lastPart.split('?')[0];
    } else {
      // Look for filename pattern inside query or string
      const match = decoded.match(/([a-zA-Z0-9_\-\s%()]+\.(pdf|xlsx|xls|docx|doc|txt|csv|tsv|md|epub|pptx|ppt|html|htm))/i);
      if (match) {
        fileName = safeDecodeURIComponent(match[1]);
      }
    }

    // 2. Resolve document type
    let docType = getFormatFromFilename(fileName);
    if (docType === 'unknown' || (docType === 'txt' && !fileName.toLowerCase().endsWith('.txt'))) {
      const lower = decoded.toLowerCase();
      if (lower.includes('.pdf')) { docType = 'pdf'; if (!fileName.endsWith('.pdf')) fileName += '.pdf'; }
      else if (lower.includes('.xlsx')) { docType = 'xlsx'; if (!fileName.endsWith('.xlsx')) fileName += '.xlsx'; }
      else if (lower.includes('.xls')) { docType = 'xlsx'; if (!fileName.endsWith('.xls')) fileName += '.xls'; }
      else if (lower.includes('.docx')) { docType = 'docx'; if (!fileName.endsWith('.docx')) fileName += '.docx'; }
      else if (lower.includes('.doc')) { docType = 'docx'; if (!fileName.endsWith('.doc')) fileName += '.doc'; }
      else if (lower.includes('.pptx') || lower.includes('.ppt')) { docType = 'pptx'; if (!fileName.endsWith('.pptx')) fileName += '.pptx'; }
      else if (lower.includes('.csv')) { docType = 'csv'; if (!fileName.endsWith('.csv')) fileName += '.csv'; }
      else if (lower.includes('.md')) { docType = 'md'; if (!fileName.endsWith('.md')) fileName += '.md'; }
      else if (lower.includes('.epub')) { docType = 'epub'; if (!fileName.endsWith('.epub')) fileName += '.epub'; }
    }

    // 3. Make a persistent copy in app storage so permissions never expire
    const targetDir = FileSystem.documentDirectory || FileSystem.cacheDirectory;
    const safeName = `${Date.now()}_${fileName.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
    const destUri = `${targetDir}${safeName}`;

    try {
      await FileSystem.copyAsync({ from: rawUri, to: destUri });
      const info = await FileSystem.getInfoAsync(destUri);
      return {
        id: `intent-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        name: fileName,
        uri: destUri,
        type: docType,
        sizeBytes: info.exists && info.size ? info.size : 1024,
        modifiedAt: Date.now(),
        lastOpenedAt: Date.now(),
        isFavourite: false,
        isRecent: true,
        sourceLocation: 'imported',
      };
    } catch (copyErr) {
      console.warn('Could not copy intent URI locally, using raw URI:', copyErr);
      return {
        id: `intent-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        name: fileName,
        uri: rawUri,
        type: docType,
        sizeBytes: 1024,
        modifiedAt: Date.now(),
        lastOpenedAt: Date.now(),
        isFavourite: false,
        isRecent: true,
        sourceLocation: 'imported',
      };
    }
  } catch (err) {
    console.warn('importDocumentFromUri failed:', err);
    return null;
  }
};

export const isStoragePermissionGranted = async (): Promise<boolean> => {
  if (Platform.OS === 'android' && StorageScanner && StorageScanner.isStoragePermissionGranted) {
    try {
      return await StorageScanner.isStoragePermissionGranted();
    } catch {
      return false;
    }
  }
  return true;
};

export const requestFullStoragePermission = async (): Promise<boolean> => {
  if (Platform.OS === 'android' && StorageScanner && StorageScanner.requestStoragePermission) {
    try {
      return await StorageScanner.requestStoragePermission();
    } catch {
      return false;
    }
  }
  return true;
};

/**
 * Scan device storage using native deep scanner, StorageAccessFramework (SAF), and internal app directories
 */
export const scanStorageDirectory = async (
  savedSafUri?: string | null,
  promptIfMissing: boolean = false
): Promise<{ documents: DocumentRecord[]; authorizedUri: string | null }> => {
  const discovered: DocumentRecord[] = [];
  const seenUris = new Set<string>();
  let dirUri = savedSafUri || null;

  try {
    // 1. Android Deep Native Scanner: Scans MediaStore + all external storage folders (WhatsApp, Telegram, Downloads, Documents)
    if (Platform.OS === 'android' && StorageScanner && StorageScanner.scanAllDocuments) {
      try {
        if (promptIfMissing && StorageScanner.requestStoragePermission) {
          const granted = await StorageScanner.isStoragePermissionGranted();
          if (!granted) {
            const permissionGranted = await StorageScanner.requestStoragePermission();
            if (!permissionGranted) return { documents: discovered, authorizedUri: dirUri };
          }
        }

        const nativeResults: { name: string; path: string; size: number; modifiedAt: number }[] =
          await StorageScanner.scanAllDocuments();

        if (Array.isArray(nativeResults)) {
          for (const item of nativeResults) {
            if (item && item.path && !seenUris.has(item.path)) {
              seenUris.add(item.path);
              const format = getFormatFromFilename(item.name);
              discovered.push({
                id: `native-${Math.abs(hashString(item.path))}`,
                name: item.name,
                uri: item.path,
                type: format,
                sizeBytes: item.size || 1024,
                modifiedAt: item.modifiedAt || Date.now(),
                isFavourite: false,
                isRecent: false,
                sourceLocation: 'internal',
              });
            }
          }
        }
      } catch (nativeErr) {
        console.warn('Native scanAllDocuments error:', nativeErr);
      }
    }

    // 2. If requested and on Android, prompt user to authorize a folder (e.g. Download, Documents) via SAF
    if (!dirUri && promptIfMissing && Platform.OS === 'android' && discovered.length === 0) {
      try {
        const { StorageAccessFramework } = FileSystem;
        const perm = await StorageAccessFramework.requestDirectoryPermissionsAsync();
        if (perm.granted) {
          dirUri = perm.directoryUri;
        }
      } catch (safErr) {
        console.warn('SAF permission request error:', safErr);
      }
    }

    // 3. Scan authorized SAF directory recursively (all nested subfolders)
    if (dirUri && Platform.OS === 'android') {
      try {
        const { StorageAccessFramework } = FileSystem;
        const folderQueue: string[] = [dirUri];
        let scannedFolders = 0;
        const maxFolders = 120;

        while (folderQueue.length > 0 && scannedFolders < maxFolders) {
          const currentFolder = folderQueue.shift()!;
          scannedFolders++;

          try {
            const fileUris = await StorageAccessFramework.readDirectoryAsync(currentFolder);

            for (const fUri of fileUris) {
              try {
                if (seenUris.has(fUri)) continue;
                const rawEnd = fUri.split('/').pop() || fUri;
                const decodedName = safeDecodeURIComponent(rawEnd.split('%2F').pop() || rawEnd);
                const lower = decodedName.toLowerCase();

                const isSupported = SUPPORTED_EXTENSIONS.some((ext) => lower.endsWith(ext));
                if (isSupported) {
                  seenUris.add(fUri);
                  const format = getFormatFromFilename(decodedName);
                  discovered.push({
                    id: `saf-${Math.abs(hashString(fUri))}`,
                    name: decodedName,
                    uri: fUri,
                    type: format,
                    sizeBytes: 1024 * 10,
                    modifiedAt: Date.now(),
                    isFavourite: false,
                    isRecent: false,
                    sourceLocation: 'internal',
                  });
                } else if (!decodedName.includes('.') && !decodedName.startsWith('.')) {
                  // Subfolder detected: push to queue to scan nested documents
                  folderQueue.push(fUri);
                }
              } catch {
                // Skip single file error
              }
            }
          } catch {
            // Skip unreadable folder
          }
        }
      } catch (readSafErr) {
        console.warn('Failed to read SAF directory:', readSafErr);
      }
    }

    // 4. Scan internal app documentDirectory
    if (FileSystem.documentDirectory) {
      try {
        const localFiles = await FileSystem.readDirectoryAsync(FileSystem.documentDirectory);
        for (const fname of localFiles) {
          const lower = fname.toLowerCase();
          if (SUPPORTED_EXTENSIONS.some((ext) => lower.endsWith(ext))) {
            const fileUri = `${FileSystem.documentDirectory}${fname}`;
            if (seenUris.has(fileUri)) continue;
            seenUris.add(fileUri);
            const info = await FileSystem.getInfoAsync(fileUri);
            discovered.push({
              id: `docdir-${Math.abs(hashString(fileUri))}`,
              name: fname.replace(/^\d+_/, ''),
              uri: fileUri,
              type: getFormatFromFilename(fname),
              sizeBytes: (info.exists && info.size) ? info.size : 1024,
              modifiedAt:
                info.exists && 'modificationTime' in info && typeof info.modificationTime === 'number'
                  ? info.modificationTime * 1000
                  : Date.now(),
              isFavourite: false,
              isRecent: true,
              sourceLocation: 'internal',
            });
          }
        }
      } catch (err) {
        console.warn('Error reading documentDirectory:', err);
      }
    }

    return { documents: discovered, authorizedUri: dirUri };
  } catch (err) {
    console.warn('scanStorageDirectory error:', err);
    return { documents: discovered, authorizedUri: dirUri };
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

    // 1. Android Native text reader (reads any external storage/content URI with 5 MB OOM guard)
    if (Platform.OS === 'android' && StorageScanner && StorageScanner.readFileText) {
      try {
        const nativeText = await StorageScanner.readFileText(uri);
        if (typeof nativeText === 'string') return nativeText;
      } catch (nativeErr) {
        const errMsg = nativeErr instanceof Error ? nativeErr.message : String(nativeErr);
        if (/over 5 MB|FILE_TOO_LARGE/i.test(errMsg)) {
          return null;
        }
        console.warn('Native readFileText fallback:', nativeErr);
      }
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
 * Open file directly with default Android application (Word, Excel, PowerPoint, Docs, etc.)
 */
export const openDocumentInExternalApp = async (uri: string, filename: string): Promise<boolean> => {
  const mimeType = getMimeTypeFromFilename(filename);
  if (Platform.OS === 'android' && StorageScanner && StorageScanner.openWithDefaultApp) {
    try {
      await StorageScanner.openWithDefaultApp(uri, mimeType);
      return true;
    } catch (e) {
      console.warn('Native openWithDefaultApp failed, trying shareAsync:', e);
    }
  }
  return shareFileNative(uri, filename);
};

export const shareFileNative = async (uri: string, filename: string): Promise<boolean> => {
  try {
    const isAvailable = await Sharing.isAvailableAsync();
    if (!isAvailable) {
      Alert.alert('Sharing unavailable', 'Sharing is not supported on this device.');
      return false;
    }
    const mimeType = getMimeTypeFromFilename(filename);
    await Sharing.shareAsync(uri, {
      dialogTitle: `Open / Share ${filename}`,
      mimeType,
      UTI: mimeType,
    });
    return true;
  } catch (err) {
    console.warn('Share error:', err);
    return false;
  }
};

export const copyTextToClipboard = async (text: string): Promise<boolean> => {
  try {
    if (Platform.OS === 'android' && StorageScanner && StorageScanner.copyToClipboard) {
      await StorageScanner.copyToClipboard(text);
      return true;
    }
    if (Platform.OS === 'web' && typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    await Share.share({ message: text });
    return true;
  } catch (err) {
    console.warn('Clipboard copy error:', err);
    return false;
  }
};

const escapeHtml = (value: string): string =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

export const printDocumentNative = async (uri: string, filename: string): Promise<boolean> => {
  try {
    const docType = getFormatFromFilename(filename);
    if (docType === 'pdf') {
      if (uri.startsWith('http') || uri.startsWith('file://')) {
        await Print.printAsync({ uri });
        return true;
      }
      if (uri.startsWith('content://') && FileSystem.cacheDirectory) {
        const tempUri = `${FileSystem.cacheDirectory}print_${Date.now()}.pdf`;
        await FileSystem.copyAsync({ from: uri, to: tempUri });
        await Print.printAsync({ uri: tempUri });
        return true;
      }
    }

    if (docType === 'txt' || docType === 'md' || docType === 'csv') {
      const content = await readDocumentTextContent(uri);
      if (content !== null) {
        await Print.printAsync({
          html: `<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width, initial-scale=1.0" /></head><body style="font-family:monospace;white-space:pre-wrap;padding:24px;"><h2>${escapeHtml(filename)}</h2><pre style="white-space:pre-wrap;font-size:12px;">${escapeHtml(content)}</pre></body></html>`,
        });
        return true;
      }
    }

    // Binary Office/eBook documents cannot be printed directly as raw files via expo-print
    return await openDocumentInExternalApp(uri, filename);
  } catch (err) {
    console.warn('Print error:', err);
    return false;
  }
};
