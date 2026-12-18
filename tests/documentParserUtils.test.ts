import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  decodeXmlEntities,
  extractXmlText,
  parseDelimitedRows,
  resolveZipPath,
} from '../src/services/documentParserUtils.ts';

describe('decodeXmlEntities', () => {
  it('decodes named and numeric entities without double-unescaping', () => {
    assert.equal(decodeXmlEntities('A &amp; B &lt; C &gt; D &quot;E&quot; &apos;F&apos;'), 'A & B < C > D "E" \'F\'');
    assert.equal(decodeXmlEntities('&amp;lt;'), '&lt;');
    assert.equal(decodeXmlEntities('&#x41;&#66;'), 'AB');
  });

  it('keeps out-of-range numeric codepoints instead of throwing', () => {
    assert.equal(decodeXmlEntities('&#x99999999;'), '&#x99999999;');
    assert.equal(decodeXmlEntities('&#99999999;'), '&#99999999;');
  });
});

describe('extractXmlText', () => {
  it('extracts prefixed XML text runs and collapses whitespace', () => {
    const xml = '<w:p><w:r><w:t>Hello</w:t></w:r><w:r><w:t xml:space="preserve">  World &amp; Friends </w:t></w:r></w:p>';
    assert.equal(extractXmlText(xml, 'w'), 'Hello World & Friends');
  });
});

describe('parseDelimitedRows', () => {
  it('parses quoted commas, escaped quotes, CRLF, and skips blank lines', () => {
    const csv = 'Name,Note\r\n"Sinha, Dippu","Said ""Hi"""\r\n\r\nAlice,Line 1\n';
    assert.deepEqual(parseDelimitedRows(csv, ','), [
      ['Name', 'Note'],
      ['Sinha, Dippu', 'Said "Hi"'],
      ['Alice', 'Line 1'],
    ]);
  });

  it('preserves commas inside TSV cells and keeps tabs inside quoted CSV cells', () => {
    assert.deepEqual(parseDelimitedRows('A\t1,000\nB\t2,500', '\t'), [
      ['A', '1,000'],
      ['B', '2,500'],
    ]);
    assert.deepEqual(parseDelimitedRows('"Col\t1",Val2', ','), [
      ['Col\t1', 'Val2'],
    ]);
  });
});

describe('resolveZipPath', () => {
  it('strips fragments and queries, decodes spaces, and resolves relative paths', () => {
    assert.equal(resolveZipPath('OEBPS/text/', '../Text/ch%201.xhtml#sec2?v=1'), 'OEBPS/Text/ch 1.xhtml');
    assert.equal(resolveZipPath('OEBPS/', './chapter1.xhtml'), 'OEBPS/chapter1.xhtml');
  });

  it('survives malformed percent sequences without throwing', () => {
    assert.equal(resolveZipPath('OEBPS/', '100%_notes.xhtml'), 'OEBPS/100%_notes.xhtml');
  });
});
