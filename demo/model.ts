import type { Expense, MieSegment, DtsExpected, DtsAccountExpected } from '../src/types';
import type { VoucherData } from '../src/voucher/model';
import { buildReport } from '../src/lib/report';
export const tripName='Sample December 2026';
export const base: Expense[]=[{id:'a',date:'2026-12-14',category:'COM CARRIER',amount_gbp:null,amount_usd:206.4,payment:'GTCC',note:'Sample airfare',entered:false,miles:null,rate:null,photoIds:['1']},{id:'b',date:'2026-12-14',category:'LODGING',amount_gbp:null,amount_usd:645,payment:'GTCC',note:'Sample hotel, three nights',entered:false,miles:null,rate:null,photoIds:['2']},{id:'c',date:'2026-12-14',category:'TRANSPORT',amount_gbp:null,amount_usd:42.5,payment:'personal',note:'Sample airport taxi',entered:false,miles:null,rate:null,photoIds:['3']},{id:'d',date:'2026-12-16',category:'OTHER',amount_gbp:25,amount_usd:null,payment:'GTCC',note:'Sample cafe – foreign charge',entered:false,miles:null,rate:null,photoIds:['4']}];
export const segments: MieSegment[]=[{id:'m',location:'Sample city',full_rate:86,full_days:3,partial_rate:64.5,partial_days:2}];
export const expected: DtsExpected={};
export const accountExpected: DtsAccountExpected={gtcc:null,personal:null,total:null};
export function worksheetData(expenses: Expense[], paths: (number: number, id: string, slot: number) => string): VoucherData {
 const r=buildReport(expenses,segments,expected,accountExpected),receipts: Record<number, string[]>={};r.expenses.forEach((row,i)=>{if(row.receiptNo!==null)receipts[row.receiptNo]=expenses[i].photoIds.map((id,slot)=>paths(row.receiptNo!,id,slot+1));});
 return {tripName,expenses,segments,expected,accountExpected,receipts};
}
