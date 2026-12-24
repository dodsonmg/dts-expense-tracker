import { describe, it, expect } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { TotalsView } from './TotalsView';
import type { Expense, MieSegment } from '../types';
const exp = (over: Partial<Expense> = {}): Expense => ({ id:'e', date:'2026-07-01', category:'LODGING', amount_gbp:null, amount_usd:null, payment:'GTCC', note:'', entered:false, miles:null, rate:null, photoIds:[], ...over });
const segment: MieSegment = { id:'s', location:'Sample', full_rate:80, partial_rate:60, full_days:2, partial_days:2 };
function row(label: string) { return screen.getByText(label, {exact:true}).closest('.summary-row') as HTMLElement; }
describe('TotalsView — recorded USD summary', () => {
  it('has no DTS reconciliation inputs', () => {
    render(<TotalsView expenses={[]} segments={[]} />);
    expect(screen.queryByRole('spinbutton')).toBeNull(); expect(screen.queryByRole('checkbox')).toBeNull();
    expect(screen.getByText(/Final verification against DTS/)).toBeInTheDocument();
  });
  it('shows grand total, category totals and independent GTCC/Personal subtotals', () => {
    render(<TotalsView expenses={[exp({amount_usd:500}),exp({id:'b',category:'TRANSPORT',payment:'personal',amount_usd:200})]} segments={[]} />);
    for (const [name, value] of [['Recorded USD total','$700.00'],['GTCC','$500.00'],['Personal','$200.00'],['LODGING','$500.00'],['TRANSPORT','$200.00']]) expect(within(row(name)).getByText(value)).toBeInTheDocument();
  });
  it('includes multi-day preliminary M&IE only in Personal and the M&IE category', () => {
    render(<TotalsView expenses={[exp({amount_usd:100})]} segments={[segment]} />);
    expect(within(row('Personal')).getByText('$280.00')).toBeInTheDocument();
    expect(within(row('GTCC')).getByText('$100.00')).toBeInTheDocument();
    expect(within(row('M&IE (preliminary)')).getByText('$280.00')).toBeInTheDocument();
    expect(within(row('Recorded USD total')).getByText('$380.00')).toBeInTheDocument();
  });
  it('flags the affected category, account and grand total as incomplete', () => {
    render(<TotalsView expenses={[exp({amount_gbp:80}),exp({id:'b',category:'TRANSPORT',payment:'personal',amount_usd:20})]} segments={[]} />);
    expect(screen.getByText('1 expense with USD pending — USD totals are incomplete.')).toBeInTheDocument();
    for(const name of ['Recorded USD total','GTCC','LODGING']) expect(row(name)).toHaveClass('summary-row--incomplete');
    expect(row('Personal')).not.toHaveClass('summary-row--incomplete');
  });
  it('clears incomplete indicators once USD is present and never sums foreign currencies', () => {
    render(<TotalsView expenses={[exp({amount_gbp:80,amount_usd:100}),exp({id:'b',amount_gbp:2000,amount_usd:20})]} segments={[]} />);
    expect(document.querySelector('.summary-row--incomplete')).toBeNull();
    expect(within(row('Recorded USD total')).getByText('$120.00')).toBeInTheDocument();
    expect(screen.queryByText(/2,080/)).toBeNull();
    expect(screen.getByText(/not necessarily actual spending/)).toBeInTheDocument();
  });
});
