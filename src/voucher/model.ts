import type { Expense, MieSegment, DtsExpected, DtsAccountExpected } from '../types';

export interface VoucherData {
  tripName: string;
  expenses: Expense[];
  segments: MieSegment[];
  expected: DtsExpected;
  accountExpected: DtsAccountExpected;
  confirmed?: Record<string, number>;
  receipts: Record<number, string[]>;
}
export interface VoucherState {
  publicExample?: boolean;
  original: VoucherData;
  current: VoucherData;
}

// Prevent user text from terminating an inline JSON script.
export function safeJson(value: unknown): string {
  return JSON.stringify(value).replace(/</g, '\\u003c');
}
