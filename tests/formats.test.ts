import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  FORMAT_REGISTRY,
  formatFileSize,
  getFormatFromFilename,
} from '../src/constants/formats.ts';

describe('getFormatFromFilename', () => {
  it('maps supported extensions case-insensitively', () => {
    assert.equal(getFormatFromFilename('Report.PDF'), 'pdf');
    assert.equal(getFormatFromFilename('notes.DOCX'), 'docx');
    assert.equal(getFormatFromFilename('budget.xlsx'), 'xlsx');
    assert.equal(getFormatFromFilename('slides.pptx'), 'pptx');
    assert.equal(getFormatFromFilename('table.csv'), 'csv');
    assert.equal(getFormatFromFilename('table.tsv'), 'csv');
    assert.equal(getFormatFromFilename('guide.md'), 'md');
    assert.equal(getFormatFromFilename('novel.epub'), 'epub');
    assert.equal(getFormatFromFilename('config.json'), 'txt');
  });

  it('returns unknown for unsupported or extensionless files', () => {
    assert.equal(getFormatFromFilename('archive.zip'), 'unknown');
    assert.equal(getFormatFromFilename('README'), 'unknown');
    assert.equal(FORMAT_REGISTRY.unknown.isRenderSupportedOffline, false);
  });
});

describe('formatFileSize', () => {
  it('formats bytes, kilobytes, and megabytes cleanly', () => {
    assert.equal(formatFileSize(0), '0 B');
    assert.equal(formatFileSize(512), '512 B');
    assert.equal(formatFileSize(2048), '2.0 KB');
    assert.equal(formatFileSize(5 * 1024 * 1024), '5.0 MB');
  });

  it('guards against negative or non-finite values', () => {
    assert.equal(formatFileSize(-10), '0 B');
    assert.equal(formatFileSize(Number.NaN), '0 B');
    assert.equal(formatFileSize(Number.POSITIVE_INFINITY), '0 B');
  });
});
