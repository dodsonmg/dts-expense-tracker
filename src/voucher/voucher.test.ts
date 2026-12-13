import { describe, it, expect, afterEach } from 'vitest';
import { fireEvent, screen } from '@testing-library/react';
import { mountVoucher } from './runtime';
import { buildVoucherHtml } from './html';
import type { VoucherData, VoucherState } from './model';
import { buildReport } from '../lib/report';

const sample = (): VoucherData => ({
  tripName: 'Test </script><script>alert(1)</script>',
  expenses: [{id:'1',date:'2026-12-14',category:'LODGING',amount_gbp:40,amount_usd:null,payment:'GTCC',note:'<img onerror=alert(1)>',entered:false,miles:null,rate:null,photoIds:['p','q']}],
  segments: [], expected: {}, accountExpected: {gtcc:null,personal:null,total:null},
  receipts: {1:['receipts/receipt-01.pdf','receipts/receipt-01-2.jpg']},
});
function open() {
  const original=sample();
  const state:VoucherState={original,current:structuredClone(original)};
  const root=document.createElement('div');document.body.append(root);mountVoucher(root,state);
  return state;
}
afterEach(()=>document.body.replaceChildren());

describe('offline voucher',()=>{
  it('embeds escaped data and a self-contained script',()=>{
    const html=buildVoucherHtml(sample());
    const doc=new DOMParser().parseFromString(html,'text/html');
    expect(doc.querySelectorAll('script')).toHaveLength(2);
    expect(doc.querySelector('script[src]')).toBeNull();
    expect(JSON.parse(doc.querySelector('#voucher-data')!.textContent!).original).toEqual(sample());
  });
  it('shows both receipt paths, accepts pending USD, and tracks entry without changing original',()=>{
    const state=open();
    expect(screen.getByRole('link',{name:'receipts/receipt-01.pdf'})).toHaveAttribute('href','receipts/receipt-01.pdf');
    expect(screen.getByRole('link',{name:'receipts/receipt-01-2.jpg'})).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('USD amount (blank = pending)'),{target:{value:'55.40'}});
    fireEvent.click(screen.getByRole('button',{name:'Mark entered & next'}));
    expect(state.current.expenses[0].entered).toBe(true);
    expect(state.original.expenses[0].entered).toBe(false);
    expect(state.original.expenses[0].amount_usd).toBeNull();
    expect(buildReport(state.current.expenses,state.current.segments).accounts[0].usd).toBe(55.4);
  });
  it('adds M&IE from scratch and includes it in Personal and reconciliation',()=>{
    const state=open();
    fireEvent.click(screen.getByRole('button',{name:'M&IE'}));
    fireEvent.click(screen.getByRole('button',{name:'Add M&IE segment'}));
    fireEvent.change(screen.getByLabelText('Full daily rate ($)'),{target:{value:'86'}});
    fireEvent.change(screen.getByLabelText('Full days'),{target:{value:'3'}});
    fireEvent.change(screen.getByLabelText('Partial daily rate ($)'),{target:{value:'64.5'}});
    fireEvent.change(screen.getByLabelText('Partial days'),{target:{value:'2'}});
    expect(screen.getByText('Personal: $387.00')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button',{name:'Reconciliation'}));
    fireEvent.change(screen.getByLabelText('DTS Personal'),{target:{value:'387'}});
    expect(state.current.accountExpected.personal).toBe(387);
    expect(screen.getByText('Match')).toBeInTheDocument();
    expect(screen.getAllByText(/Incomplete/).length).toBeGreaterThan(0);
  });
});
