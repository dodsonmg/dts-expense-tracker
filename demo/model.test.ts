import { describe, expect, it } from 'vitest';
import { base, segments, expected, accountExpected, worksheetData } from './model';
import { buildReport } from '../src/lib/report';
import { buildVoucherHtml } from '../src/voucher/html';
import { receiptFilename } from '../src/lib/zip';

describe('guided demo', () => {
  it('uses the production accounting rules and flags pending USD', () => {
    const report = buildReport(base, segments, expected, accountExpected);
    expect(report.accounts[0].usd).toBeCloseTo(851.4);
    expect(report.accounts[1].usd).toBeCloseTo(429.5);
    expect(report.accountTotal.usdPendingCount).toBe(1);
  });
  it('preserves report receipt numbers when adding expenses without attachments', () => {
    const expenses = [...structuredClone(base), {...base[0], id:'none', photoIds:[]}, {...base[0], id:'new', photoIds:['5']}];
    const data = worksheetData(expenses, (n, _id, slot) => receiptFilename(n, 5, 'image/jpeg', slot));
    expect(data.receipts).toEqual(Object.fromEntries([1,2,3,4,5].map(n => [n, ['receipts/receipt-0'+n+'.jpg']])));
    expect(buildVoucherHtml(data)).toContain('receipts/receipt-05.jpg');
  });
});
