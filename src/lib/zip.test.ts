import { describe, it, expect } from 'vitest';
import JSZip from 'jszip';
import { buildReceiptZip, receiptFilename, zipFilename } from './zip';

const blob = (text: string, type = 'image/jpeg') => new Blob([text], { type });
const xlsxBuf = () => new TextEncoder().encode('fake xlsx bytes').buffer;

describe('zipFilename', () => {
  it('folds in the slugified trip name and the date', () => {
    expect(zipFilename('London Aug 2026', new Date('2026-07-04T12:00:00Z'))).toBe(
      'dts-receipts-london-aug-2026-2026-07-04.zip',
    );
  });
});

describe('receiptFilename', () => {
  it('pads to at least two digits', () => {
    expect(receiptFilename(1, 3, 'image/jpeg')).toBe('receipts/receipt-01.jpg');
    expect(receiptFilename(9, 9, 'image/jpeg')).toBe('receipts/receipt-09.jpg');
  });

  it('widens padding so names sort naturally past 99', () => {
    // Without this, receipt-10 would sort before receipt-9 in Finder.
    expect(receiptFilename(9, 100, 'image/jpeg')).toBe('receipts/receipt-009.jpg');
    expect(receiptFilename(100, 100, 'image/jpeg')).toBe('receipts/receipt-100.jpg');
  });

  it('uses a .pdf extension for a PDF attachment', () => {
    expect(receiptFilename(1, 3, 'application/pdf')).toBe(
      'receipts/receipt-01.pdf',
    );
  });

  it('adds an attachment suffix while keeping both files under one receipt number', () => {
    expect(receiptFilename(4, 12, 'image/jpeg', 1)).toBe(
      'receipts/receipt-04.jpg',
    );
    expect(receiptFilename(4, 12, 'application/pdf', 2)).toBe(
      'receipts/receipt-04-2.pdf',
    );
  });
});

describe('buildReceiptZip', () => {
  it('includes the offline worksheet even when there are no receipt files', async () => {
    const zip = await buildReceiptZip(xlsxBuf(), 'x.xlsx', [], '<html>worksheet</html>');
    const read = await JSZip.loadAsync(await zip.arrayBuffer());
    expect(await read.file('Start Here.html')!.async('string')).toBe('<html>worksheet</html>');
    expect(read.file('x.xlsx')).not.toBeNull();
  });
  it('bundles the spreadsheet at the root with photos under receipts/', async () => {
    const zip = await buildReceiptZip(xlsxBuf(), 'dts-expenses-trip.xlsx', [
      { receiptNo: 1, blob: blob('photo one') },
      { receiptNo: 2, blob: blob('photo two') },
    ]);

    const read = await JSZip.loadAsync(await zip.arrayBuffer());
    // JSZip also emits an implicit `receipts/` directory entry; compare files.
    expect(
      Object.values(read.files)
        .filter((f) => !f.dir)
        .map((f) => f.name)
        .sort(),
    ).toEqual([
      'dts-expenses-trip.xlsx',
      'receipts/receipt-01.jpg',
      'receipts/receipt-02.jpg',
    ]);
    expect(await read.file('dts-expenses-trip.xlsx')!.async('string')).toBe(
      'fake xlsx bytes',
    );
    expect(await read.file('receipts/receipt-01.jpg')!.async('string')).toBe(
      'photo one',
    );
  });

  it('names files by receiptNo, not by position', async () => {
    // A row without a photo leaves a gap in the array but not in the numbering,
    // so the file must be named for the number printed on the sheet.
    const zip = await buildReceiptZip(xlsxBuf(), 'x.xlsx', [
      { receiptNo: 3, blob: blob('third') },
    ]);

    const read = await JSZip.loadAsync(await zip.arrayBuffer());
    expect(read.file('receipts/receipt-03.jpg')).not.toBeNull();
  });

  it('still produces a valid zip when there are no photos', async () => {
    const zip = await buildReceiptZip(xlsxBuf(), 'x.xlsx', []);
    const read = await JSZip.loadAsync(await zip.arrayBuffer());
    expect(Object.keys(read.files)).toEqual(['x.xlsx']);
  });

  it('names a PDF attachment with a .pdf extension, alongside a JPEG', async () => {
    const zip = await buildReceiptZip(xlsxBuf(), 'x.xlsx', [
      { receiptNo: 1, blob: blob('img', 'image/jpeg') },
      { receiptNo: 2, blob: blob('doc', 'application/pdf') },
    ]);

    const read = await JSZip.loadAsync(await zip.arrayBuffer());
    expect(
      Object.values(read.files)
        .filter((f) => !f.dir)
        .map((f) => f.name)
        .sort(),
    ).toEqual(['receipts/receipt-01.jpg', 'receipts/receipt-02.pdf', 'x.xlsx']);
    expect(await read.file('receipts/receipt-02.pdf')!.async('string')).toBe(
      'doc',
    );
  });

  it('bundles two files for one expense under the same receipt number', async () => {
    const zip = await buildReceiptZip(xlsxBuf(), 'x.xlsx', [
      { receiptNo: 1, attachmentNo: 1, blob: blob('receipt') },
      { receiptNo: 1, attachmentNo: 2, blob: blob('card', 'application/pdf') },
    ]);
    const read = await JSZip.loadAsync(await zip.arrayBuffer());
    expect(Object.values(read.files).filter((f) => !f.dir).map((f) => f.name).sort()).toEqual([
      'receipts/receipt-01-2.pdf',
      'receipts/receipt-01.jpg',
      'x.xlsx',
    ]);
    expect(await read.file('receipts/receipt-01-2.pdf')!.async('string')).toBe('card');
  });
});
