import * as FileSystem from 'expo-file-system/legacy';
import { NativeModules, Platform } from 'react-native';
import { unzipSync } from 'fflate';
import * as XLSX from 'xlsx';
import { readDocumentTextContent } from './fileService';

const { StorageScanner } = NativeModules;

const MAX_PARSE_SIZE_BYTES = 25 * 1024 * 1024;
const MAX_UNZIPPED_BYTES = 50 * 1024 * 1024;
const SKIPPED_ZIP_ENTRY = /(?:^|\/)media\/|\.(?:png|jpe?g|gif|webp|bmp|svg|emf|wmf|mp3|mp4|wav|m4a|ttf|otf|woff2?)$/i;
const BASE64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

const decodeBase64 = (value: string): Uint8Array => {
  if (typeof atob === 'function') {
    try {
      const binary = atob(value);
      const len = binary.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      return bytes;
    } catch {
      // Fallback to manual parsing if atob fails on non-standard encoding
    }
  }

  const bytes: number[] = [];
  let buffer = 0;
  let bitCount = 0;

  for (const character of value) {
    if (character === '=') break;
    const digit = BASE64.indexOf(character);
    if (digit < 0) continue;
    buffer = (buffer << 6) | digit;
    bitCount += 6;
    if (bitCount >= 8) {
      bitCount -= 8;
      bytes.push((buffer >> bitCount) & 0xff);
    }
  }

  return new Uint8Array(bytes);
};

const readDocumentBytes = async (uri: string): Promise<Uint8Array> => {
  // 1. High-performance native reader (reads any external storage/content URI with 25 MB OOM guard)
  if (Platform.OS === 'android' && StorageScanner && StorageScanner.readFileBase64) {
    try {
      const base64 = await StorageScanner.readFileBase64(uri);
      if (base64) {
        return decodeBase64(base64);
      }
    } catch (nativeErr) {
      const errMsg = nativeErr instanceof Error ? nativeErr.message : String(nativeErr);
      if (/over 25 MB|FILE_TOO_LARGE/i.test(errMsg)) {
        throw new Error('This file is over 25 MB. Open it in another app to avoid slowing down your device.');
      }
      console.warn('Native readFileBase64 fallback:', nativeErr);
    }
  }

  // 2. Fallback to FileSystem with explicit size check outside info-fetch catch
  let fileSize = 0;
  try {
    const info = await FileSystem.getInfoAsync(uri);
    if (info && info.exists && info.size) {
      fileSize = info.size;
    }
  } catch {
    // Info check may not be available on some content:// providers, proceed to read
  }

  if (fileSize > MAX_PARSE_SIZE_BYTES) {
    throw new Error('This file is over 25 MB. Open it in another app to avoid slowing down your device.');
  }

  const base64 = await FileSystem.readAsStringAsync(uri, {
    encoding: FileSystem.EncodingType.Base64,
  });
  return decodeBase64(base64);
};

const safeCodePoint = (code: number, fallback: string): string => {
  if (!Number.isFinite(code) || code < 0 || code > 0x10ffff) return fallback;
  try {
    return String.fromCodePoint(code);
  } catch {
    return fallback;
  }
};

const decodeXmlEntities = (text: string): string => text
  .replace(/&#x([\da-f]+);/gi, (full, code: string) => safeCodePoint(parseInt(code, 16), full))
  .replace(/&#(\d+);/g, (full, code: string) => safeCodePoint(Number(code), full))
  .replace(/&lt;/g, '<')
  .replace(/&gt;/g, '>')
  .replace(/&quot;/g, '"')
  .replace(/&apos;/g, "'")
  .replace(/&amp;/g, '&');

const extractXmlText = (xml: string, tagPrefix: string): string => {
  const tag = tagPrefix ? `${tagPrefix}:t` : 't';
  const parts = [...xml.matchAll(new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'g'))];
  return parts.map((part) => decodeXmlEntities(part[1])).join(' ').replace(/\s+/g, ' ').trim();
};

const inflatePackage = async (uri: string): Promise<Record<string, Uint8Array>> => {
  const bytes = await readDocumentBytes(uri);
  let totalUncompressed = 0;
  try {
    return unzipSync(bytes, {
      filter: (file) => {
        if (SKIPPED_ZIP_ENTRY.test(file.name)) return false;
        totalUncompressed += file.originalSize || 0;
        if (totalUncompressed > MAX_UNZIPPED_BYTES) {
          throw new Error('ZIP_TOO_LARGE');
        }
        return true;
      },
    });
  } catch (err) {
    if (err instanceof Error && err.message === 'ZIP_TOO_LARGE') {
      throw new Error('This document expands beyond 50 MB. Open it in an external Office/eBook app.');
    }
    throw new Error('This file is damaged or is not a supported Office document.');
  }
};

const textFile = (files: Record<string, Uint8Array>, path: string): string => {
  const file = files[path];
  if (!file) return '';
  return new TextDecoder().decode(file);
};

export const parseDocxText = async (uri: string): Promise<string> => {
  const files = await inflatePackage(uri);
  const xml = textFile(files, 'word/document.xml');
  if (!xml) throw new Error('No readable content found in this Word file.');

  // Extract paragraphs cleanly (<w:p ...>...</w:p>) to preserve layout and paragraphs
  const paragraphMatches = xml.match(/<w:p\b[\s\S]*?<\/w:p>/g) || [];
  const paragraphs: string[] = [];

  for (const pXml of paragraphMatches) {
    const textMatches = [...pXml.matchAll(/<w:t\b[^>]*>([\s\S]*?)<\/w:t>/g)];
    const pText = textMatches.map((m) => decodeXmlEntities(m[1])).join('');
    const clean = pText.trim();
    if (clean.length > 0) {
      paragraphs.push(clean);
    }
  }

  if (paragraphs.length === 0) {
    const fallback = extractXmlText(xml, 'w');
    if (!fallback) throw new Error('No readable text was found in this Word document.');
    return fallback;
  }
  return paragraphs.join('\n\n');
};

export const parsePptxSlides = async (uri: string): Promise<string[]> => {
  const files = await inflatePackage(uri);
  const slidePaths = Object.keys(files)
    .filter((path) => /^ppt\/slides\/slide\d+\.xml$/.test(path))
    .sort((a, b) => Number(a.match(/slide(\d+)/)?.[1]) - Number(b.match(/slide(\d+)/)?.[1]));
  if (slidePaths.length === 0) throw new Error('No readable slides were found in this presentation.');

  return slidePaths.map((path) => {
    const xml = textFile(files, path);
    const paragraphMatches = xml.match(/<a:p\b[\s\S]*?<\/a:p>/g) || [];
    const lines: string[] = [];
    for (const pXml of paragraphMatches) {
      const textMatches = [...pXml.matchAll(/<a:t\b[^>]*>([\s\S]*?)<\/a:t>/g)];
      const lineText = textMatches.map((m) => decodeXmlEntities(m[1])).join('').trim();
      if (lineText.length > 0) {
        lines.push(lineText);
      }
    }
    return lines.length > 0 ? lines.join('\n') : extractXmlText(xml, 'a');
  });
};

export interface ParsedWorkbook {
  sheets: string[];
  rowsBySheet: Record<string, string[][]>;
}

const parseDelimitedRows = (text: string, delimiter: string): string[][] => {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(field);
      field = '';
    } else if (ch === '\r') {
      if (text[i + 1] === '\n') i++;
      row.push(field);
      field = '';
      if (row.some((c) => c.length > 0)) rows.push(row);
      row = [];
    } else if (ch === '\n') {
      row.push(field);
      field = '';
      if (row.some((c) => c.length > 0)) rows.push(row);
      row = [];
    } else {
      field += ch;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    if (row.some((c) => c.length > 0)) rows.push(row);
  }

  return rows;
};

export const parseWorkbook = async (uri: string, filename: string): Promise<ParsedWorkbook> => {
  if (/\.(csv|tsv)$/i.test(filename)) {
    const text = await readDocumentTextContent(uri);
    if (text === null) {
      throw new Error('This CSV/TSV file could not be read or exceeds 5 MB.');
    }
    const delimiter = /\.tsv$/i.test(filename) ? '\t' : ',';
    const rows = parseDelimitedRows(text, delimiter);
    return { sheets: ['Sheet1'], rowsBySheet: { Sheet1: rows } };
  }

  const bytes = await readDocumentBytes(uri);
  let workbook: XLSX.WorkBook;
  try {
    workbook = XLSX.read(bytes, { type: 'array', cellDates: true });
  } catch {
    throw new Error('This spreadsheet could not be read. Try opening it in another app.');
  }

  const rowsBySheet: Record<string, string[][]> = {};
  for (const name of workbook.SheetNames) {
    rowsBySheet[name] = XLSX.utils.sheet_to_json<string[]>(workbook.Sheets[name], {
      header: 1,
      raw: false,
      defval: '',
    }).map((row) => row.map((cell) => String(cell ?? '')));
  }
  return { sheets: workbook.SheetNames, rowsBySheet };
};

export const parseEpubChapters = async (uri: string): Promise<string[]> => {
  const files = await inflatePackage(uri);
  const container = textFile(files, 'META-INF/container.xml');
  const opfPath = container.match(/rootfile[^>]+full-path=["']([^"']+)["']/i)?.[1];
  if (!opfPath) throw new Error('This eBook has no readable package index.');

  const opf = textFile(files, opfPath);
  const manifest = new Map<string, string>();
  for (const match of opf.matchAll(/<item\b([^>]+)>/g)) {
    const id = match[1].match(/\bid=["']([^"']+)["']/)?.[1];
    const href = match[1].match(/\bhref=["']([^"']+)["']/)?.[1];
    if (id && href) manifest.set(id, href);
  }

  const resolveZipPath = (base: string, href: string): string => {
    const cleanHref = href.split('#')[0].split('?')[0];
    let decodedHref = cleanHref;
    try {
      decodedHref = decodeURIComponent(cleanHref);
    } catch {
      decodedHref = cleanHref;
    }
    const joined = `${base}${decodedHref}`.split('/');
    const resolved: string[] = [];
    for (const part of joined) {
      if (!part || part === '.') continue;
      if (part === '..') resolved.pop();
      else resolved.push(part);
    }
    return resolved.join('/');
  };

  const basePath = opfPath.includes('/') ? opfPath.slice(0, opfPath.lastIndexOf('/') + 1) : '';
  const spinePaths = [...opf.matchAll(/<itemref\b[^>]*\bidref=["']([^"']+)["'][^>]*\/?\s*>/g)]
    .map((match) => manifest.get(match[1]))
    .filter((href): href is string => !!href)
    .map((href) => resolveZipPath(basePath, href));

  const chapters = spinePaths.map((path) => {
    const html = textFile(files, path);
    return decodeXmlEntities(html
      .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, ' ')
      .replace(/<\/(p|div|h[1-6]|li|br|section|article)>/gi, '\n')
      .replace(/<[^>]+>/g, ' '))
      .replace(/[ \t]+/g, ' ')
      .replace(/\n\s+/g, '\n')
      .trim();
  }).filter(Boolean);

  if (chapters.length === 0) throw new Error('No readable chapters were found in this eBook.');
  return chapters;
};
