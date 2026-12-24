import type { Expense, MieSegment } from '../types';
import { money } from '../lib/format';
import { totalsByCategory, totalsByAccount, usdPendingCountsByCategory, usdPendingCountsByAccount } from '../lib/totals';
import { mieTotalUsd } from '../lib/mie';

interface Props { expenses: Expense[]; segments: MieSegment[] }

// Recorded amounts only. Historical DTS comparisons remain stored and exported.
export function TotalsView({ expenses, segments }: Props) {
  const categories = totalsByCategory(expenses, segments);
  const accounts = totalsByAccount(expenses, segments);
  const categoryPending = usdPendingCountsByCategory(expenses);
  const pending = usdPendingCountsByAccount(expenses);
  const count = pending.gtcc + pending.personal;
  const mie = mieTotalUsd(segments);
  function line(label: string, value: number, missing: number) {
    return <div key={label} className={`summary-row${missing ? ' summary-row--incomplete' : ''}`}>
      <span>{label}{missing > 0 && <span className="tag tag--warn">Incomplete · {missing} USD pending</span>}</span>
      <strong>{money(value, 'USD')}</strong>
    </div>;
  }
  return <div className="stack">
    <p className="muted small">Recorded amounts may include anticipated expenses and preliminary M&amp;IE, an allowance. These are not necessarily actual spending to date.</p>
    <section aria-label="Recorded USD summary" className="stack">
      <h2>Recorded USD</h2>
      <p className={count ? 'warning small' : 'muted small'}>{count} expense{count === 1 ? '' : 's'} with USD pending{count > 0 ? ' — USD totals are incomplete.' : '.'}</p>
      {line('Recorded USD total', accounts.gtcc.usd + accounts.personal.usd, count)}
      {line('GTCC', accounts.gtcc.usd, pending.gtcc)}
      {line('Personal', accounts.personal.usd, pending.personal)}
    </section>
    <section className="stack" aria-label="Category totals">
      <h2>By category (USD)</h2>
      {categories.map(c => line(c.category === 'M&IE' ? 'M&IE (preliminary)' : c.category, c.usd, categoryPending.get(c.category) ?? 0))}
    </section>
    <p className="muted small">{segments.length ? `Includes ${money(mie, 'USD')} preliminary M&IE in Personal. ` : 'M&IE is optional here; add it in the office worksheet if preferred. '}Foreign-currency receipt amounts stay in individual records and are not combined into a total. Final verification against DTS takes place in the office worksheet.</p>
  </div>;
}
