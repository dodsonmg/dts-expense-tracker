import { beforeEach, describe, expect, it } from 'vitest';
import { act, renderHook, waitFor } from '@testing-library/react';
import { __clearForTests, ensureInitialized, loadTrips, loadPhoto, saveTrips, saveActiveTripId, saveExpenses, savePhoto, saveDtsExpected, saveDtsAccountExpected } from './db';
import { useTripData } from './useTripData';
import { buildVoucherHtml } from './voucher/html';
import { buildBackup, parseBackup } from './lib/backup';
import type { Expense } from './types';

beforeEach(__clearForTests);
describe('historical phone-to-worksheet compatibility', () => {
  it('preserves archived trips, attachments, entry flags and DTS values through phone edits and worksheet export', async () => {
    const trips = [{id:'old',name:'Historical trip',createdAt:'2025-01-01',archived:true},{id:'new',name:'Current trip',createdAt:'2026-01-01'}];
    const expense:Expense = { id:'e',date:'2025-01-01',category:'LODGING',amount_gbp:80,amount_usd:100,payment:'GTCC',note:'Original',entered:true,miles:null,rate:null,photoIds:['receipt','evidence'] };
    const accounts = {gtcc:98,personal:0,total:98};
    await saveTrips(trips); await saveActiveTripId('old'); await saveExpenses('old',[expense]);
    await savePhoto('old','receipt',new Blob(['original receipt'],{type:'application/pdf'}));
    await savePhoto('old','evidence',new Blob(['original evidence'],{type:'image/jpeg'}));
    await saveDtsExpected('old',{LODGING:98}); await saveDtsAccountExpected('old',accounts);
    expect((await ensureInitialized()).activeTripId).toBe('old');
    const {result} = renderHook(() => useTripData('old'));
    await waitFor(() => expect(result.current.loaded).toBe(true));
    act(() => result.current.updateExpense('e',{note:'Updated on phone',amount_usd:101}));
    await waitFor(() => expect(result.current.expenses[0].note).toBe('Updated on phone'));
    expect(result.current.expenses[0]).toMatchObject({entered:true,photoIds:['receipt','evidence']});
    expect(await loadTrips()).toEqual(trips);
    expect(await (await loadPhoto('old','receipt'))!.text()).toBe('original receipt');
    expect(await (await loadPhoto('old','evidence'))!.text()).toBe('original evidence');
    const data = {tripName:'Historical trip',expenses:result.current.expenses,segments:result.current.segments,expected:result.current.dtsExpected,accountExpected:result.current.dtsAccountExpected,receipts:{1:['receipts/receipt-01.pdf','receipts/receipt-01-2.jpg']}};
    const doc=new DOMParser().parseFromString(buildVoucherHtml(data),'text/html');
    const state=JSON.parse(doc.querySelector('#voucher-data')!.textContent!);
    expect(state.original).toEqual(data); expect(state.current).toEqual(data);
    const restored=parseBackup(buildBackup([{...trips[0],expenses:result.current.expenses,segments:[],dtsExpected:data.expected,dtsAccountExpected:accounts}]));
    expect(restored.trips[0]).toMatchObject({archived:true,dtsExpected:{LODGING:98},dtsAccountExpected:accounts,expenses:[{entered:true,photoIds:[]}]});
  });
});
