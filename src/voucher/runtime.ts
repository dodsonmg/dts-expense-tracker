import { officeHelpDialog } from '../help/dom';
import type { HelpTopicId } from '../help/topics';
import { buildReport } from '../lib/report';
import { buildXlsx, XLSX_MIME } from '../lib/xlsx';
import { money, slugify } from '../lib/format';
import { segmentTotal } from '../lib/mie';
import { CATEGORIES, type Category, type Account, type MieSegment } from '../types';
import { safeJson, type VoucherState } from './model';

function el<K extends keyof HTMLElementTagNameMap>(tag: K, value?: string): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (value !== undefined) node.textContent = value;
  return node;
}
const usd = (n: number | null) => money(n, 'USD');
const button = (label: string, action: () => void) => {
  const b = el('button', label);
  b.type = 'button';
  b.onclick = action;
  return b;
};
function field(label: string, value: string, update: (value: string) => void, numeric = false) {
  const wrapper = el('label', label);
  const input = el('input');
  input.type = numeric ? 'number' : 'text';
  if (numeric) input.step = 'any';
  input.value = value;
  input.onchange = () => {
    if (numeric && input.value !== '' && (!input.validity.valid || !Number.isFinite(Number(input.value)))) {
      input.value = value;
      return;
    }
    update(input.value);
  };
  wrapper.append(input);
  return wrapper;
}
function download(content: Blob, name: string) {
  const url = URL.createObjectURL(content);
  const a = el('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function mountVoucher(root: HTMLElement, state: VoucherState) {
  let active = 0;
  let filter = 'all';
  let view = 'Expenses';
  let dirty = false;
  // A change event fires during pointer-down when a user leaves an input.
  // Do not replace the button they are about to click before click arrives.
  let pointerDown = false;
  let refreshPending = false;
  root.addEventListener('pointerdown', () => { pointerDown = true; });
  const finishPointer = () => {
    pointerDown = false;
    if (refreshPending) setTimeout(() => {
      if (refreshPending) render();
    }, 0);
  };
  window.addEventListener('pointerup', finishPointer);
  window.addEventListener('pointercancel', finishPointer);
  const status = el('p');
  status.setAttribute('role', 'status');
  const data = () => state.current;
  const report = () => buildReport(data().expenses, data().segments, data().expected, data().accountExpected);
  function changed() {
    const r = report();
    const confirmations = data().confirmed ?? {};
    for (const [key, value] of Object.entries(confirmations)) {
      const row = key === 'total' ? r.accountTotal : key.startsWith('account:') ? r.accounts.find(a => 'account:' + a.account === key) : r.categories.find(a => 'category:' + a.category === key);
      if (!row || row.usdPendingCount || Math.abs(row.usd - value) >= 0.005 || row.recon.status === 'mismatch') delete confirmations[key];
    }
    dirty = true;
    if (pointerDown) refreshPending = true;
    else render();
  }
  function copy(value: string) {
    if (navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(value).then(() => { status.textContent = 'Copied.'; }, () => selectText(value));
    } else selectText(value);
  }
  function selectText(value: string) {
    const input = el('input');
    input.value = value;
    input.readOnly = true;
    status.replaceChildren(document.createTextNode('Select and copy: '), input);
    input.select();
  }
  function save() {
    const clone = document.documentElement.cloneNode(true) as HTMLElement;
    clone.querySelectorAll('.office-help').forEach(node => node.remove());
    clone.querySelector('#voucher-root')!.replaceChildren();
    clone.querySelector('#voucher-data')!.textContent = safeJson(state);
    download(new Blob(['<!doctype html>\n', clone.outerHTML], { type: 'text/html' }), 'Start Here - progress.html');
    // Download initiation is not proof of disk persistence.
    status.textContent = 'Progress download requested. Keep the saved HTML beside the receipts folder; reopen it to resume.';
  }
  async function exportFinal() {
    try {
      const d = data();
      const buf = await buildXlsx(d.expenses, d.segments, d.expected, d.accountExpected, d.confirmed);
      download(new Blob([buf], { type: XLSX_MIME }), 'dts-final-' + slugify(d.tripName) + '.xlsx');
      status.textContent = 'Final spreadsheet download requested.';
    } catch { status.textContent = 'Spreadsheet export failed. Save your worksheet and try again.'; }
  }
  function help(topic: HelpTopicId) {
    const previous = document.activeElement as HTMLElement | null;
    const dialog = officeHelpDialog(topic);
    // Keep help outside the root that render() replaces; drafts remain mounted.
    document.body.append(dialog);
    dialog.addEventListener('close', () => previous?.focus());
    if (dialog.showModal) dialog.showModal(); else dialog.setAttribute('open', '');
  }
  function expensesView() {
    const layout = el('div'); layout.className = 'split';
    const list = el('section');
    const select = el('select');
    select.setAttribute('aria-label', 'Filter expenses');
    for (const [v, label] of [['all','All expenses'],['pending','Not entered'],['done','Entered'],['GTCC','GTCC'],['personal','Personal'],['usd','USD pending']]) {
      const o = el('option', label); o.value = v; select.append(o);
    }
    select.value = filter;
    const rows = report().expenses;
    const visible = rows.map((r,i) => ({r,i})).filter(({r}) =>
      filter === 'all' || (filter === 'pending' && !r.entered) || (filter === 'done' && r.entered) ||
      (filter === 'usd' && r.usdPending) || r.payment === filter);
    if (!visible.some(x => x.i === active)) active = visible[0]?.i ?? -1;
    select.onchange = () => { filter = select.value; render(); };
    list.append(el('h2','Expense list'), button('Help with expense entry',()=>help('officeExpenses')), select);
    for (const {r,i} of visible) {
      const row = el('div'); row.className = 'expense-row';
      const check = el('input'); check.type = 'checkbox'; check.checked = r.entered;
      check.setAttribute('aria-label', 'Entered in DTS: ' + r.category + ' ' + r.date + ' #' + (i+1));
      check.onchange = () => { data().expenses[i].entered = check.checked; changed(); };
      const pick = button(r.date + ' · ' + r.category + ' · ' + usd(r.amountUsd) + ' · ' + (r.payment === 'GTCC' ? 'GTCC' : 'Personal') + (r.usdPending ? ' · USD pending' : ''), () => { active = i; render(); });
      pick.setAttribute('aria-pressed', String(i === active));
      row.append(check,pick); list.append(row);
    }
    const details = el('section');
    const r = rows[active];
    if (!r) details.append(el('p','No expenses in this view.'));
    else {
      details.append(el('h2', r.category), el('p', r.date + ' · ' + (r.payment === 'GTCC' ? 'GTCC' : 'Personal')), el('p', r.note || 'No note'));
      const copyLine = (label: string, value: string) => { const line = el('div'); line.className='line'; line.append(el('strong',label + ': ' + value), button('Copy ' + label, () => copy(value))); return line; };
      details.append(copyLine('date',r.date), copyLine('note',r.note));
      if (r.amountGbp != null) details.append(el('p','Foreign receipt amount: '+money(r.amountGbp,'GBP')));
      if (state.original.expenses[active].amount_usd == null) {
        details.append(field('USD amount (blank = pending)', r.amountUsd == null ? '' : String(r.amountUsd), v => { data().expenses[active].amount_usd = v === '' ? null : Number(v); changed(); },true));
      }
      if (r.amountUsd != null) details.append(copyLine('USD',r.amountUsd.toFixed(2)));
      if (r.miles != null) details.append(el('p','Mileage: '+r.miles+' miles × '+r.rate));
      details.append(el('h3','Supporting receipts'),button('Help with receipt files',()=>help('officeReceipts')));
      const files = r.receiptNo == null ? [] : data().receipts[r.receiptNo] ?? [];
      if (!files.length) details.append(el('p',r.receiptNo == null ? 'No attachments.' : 'Receipt referenced but file unavailable in export.'));
      if (files.length > 0 && files.length < (data().expenses[active].photoIds ?? []).filter(Boolean).length) details.append(el('p','Some referenced attachments were unavailable in the export.'));
      for (const path of files) {
        const link = el('a',path); link.href = path; link.target = '_blank'; link.rel = 'noopener';
        details.append(link);
        if (path.endsWith('.jpg')) { const img = el('img'); img.src = path; img.alt = 'Receipt '+path; details.append(img); }
        else { const frame = el('iframe'); frame.src = path; frame.title = 'PDF receipt '+path; details.append(frame); }
      }
      const nav = el('div'); nav.className='line';
      const pos = visible.findIndex(x=>x.i===active);
      const prev = button('Previous',()=>{active=visible[pos-1].i;render();}); prev.disabled = pos <= 0;
      const next = button('Next',()=>{active=visible[pos+1].i;render();}); next.disabled = pos >= visible.length-1;
      nav.append(prev,next,button('Mark entered & next',()=>{data().expenses[active].entered=true;active=visible[pos+1]?.i ?? active;changed();}));
      details.append(nav);
    }
    layout.append(list,details); return layout;
  }
  function mieView() {
    const section = el('section');
    section.append(el('h2','M&IE calculator'),button('Help with M&IE',()=>help('officeMie')),el('p','USD only; allowances count toward Personal reimbursement.'));
    for (const [i,s] of data().segments.entries()) {
      const card = el('div'); card.className='segment';
      card.append(field('Location',s.location,v=>{s.location=v;changed();}));
      const labels: [keyof Pick<MieSegment,'full_rate'|'partial_rate'|'full_days'|'partial_days'>,string][] = [
        ['full_rate','Full daily rate ($)'],['full_days','Full days'],['partial_rate','Partial daily rate ($)'],['partial_days','Partial days']];
      for (const [key,label] of labels) card.append(field(label,String(s[key]),v=>{if(Number(v)>=0){s[key]=Number(v);changed();}else render();},true));
      card.append(el('strong','Segment total: '+usd(segmentTotal(s))),button('Remove segment',()=>{data().segments.splice(i,1);changed();}));
      section.append(card);
    }
    section.append(button('Add M&IE segment',()=>{data().segments.push({id:'worksheet-'+Date.now()+'-'+data().segments.length,location:'',full_rate:0,full_days:0,partial_rate:0,partial_days:0});changed();}),
      el('h3','Days: '+data().segments.reduce((n,s)=>n+s.full_days+s.partial_days,0)+' · M&IE total: '+usd(report().mieTotalUsd)));
    return section;
  }
  function verifyView() {
    const section=el('section'); section.append(el('h2','DTS reconciliation'),button('Help with verification',()=>help('officeVerify')),el('p','Check a row after comparing with DTS, or enter its DTS amount to calculate a difference. Pending USD amounts keep comparisons incomplete.'));
    const table=el('table');
    const header=el('tr'); for(const label of ['Category / account','Recorded USD','Verified','DTS USD (optional)','Difference / status']) header.append(el('th',label)); table.append(header);
    function row(key:string, label:string, amount:number, pending:number, expected:number|null, update:(v:number|null)=>void) {
      const tr=el('tr');
      const input=el('td');
      input.append(field('DTS '+label,expected==null?'':String(expected),v=>{delete data().confirmed?.[key];update(v===''?null:Number(v));changed();},true));
      const delta = expected == null ? null : amount-expected;
      const checked = el('input'); checked.type = 'checkbox';
      checked.setAttribute('aria-label', 'Verified ' + label);
      const mismatch = delta != null && Math.abs(delta) >= 0.005;
      const confirmed = data().confirmed?.[key];
      checked.checked = !pending && !mismatch && (confirmed !== undefined && Math.abs(confirmed - amount) < 0.005 || delta != null && !mismatch);
      checked.disabled = !!pending || mismatch;
      checked.onchange = () => {
        const confirmations = data().confirmed ??= {};
        if (checked.checked) confirmations[key] = amount;
        else { delete confirmations[key]; update(null); }
        changed();
      };
      const verification = el('td'); verification.append(checked);
      tr.append(el('td',label),el('td',usd(amount)),verification,input,el('td',pending ? 'Incomplete ('+pending+' pending)' : mismatch ? usd(delta)+' mismatch' : checked.checked ? 'Match' : 'Unchecked'));
      table.append(tr);
    }
    const r=report();
    for(const c of CATEGORIES) { const v=r.categories.find(x=>x.category===c)!; row('category:'+c,c,v.usd,v.usdPendingCount,v.recon.dts,n=>{data().expected[c as Category]=n;}); }
    for(const a of r.accounts) row('account:'+a.account,a.label,a.usd,a.usdPendingCount,a.recon.dts,n=>{data().accountExpected[a.account as Account]=n;});
    row('total','Grand total',r.accountTotal.usd,r.accountTotal.usdPendingCount,r.accountTotal.recon.dts,n=>{data().accountExpected.total=n;});
    section.append(table); return section;
  }
  function render() {
    refreshPending = false;
    const r=report();
    const title=el('header'); title.append(el('h1','DTS Voucher Worksheet — '+data().tripName),el('p','Offline working copy · '+r.expenses.filter(x=>x.entered).length+' of '+r.expenses.length+' entered · '+r.accountTotal.usdPendingCount+' USD pending'));
    const summary=el('div');summary.className='summary';
    for(const a of r.accounts) summary.append(el('strong',a.label+': '+usd(a.usd)));
    summary.append(el('strong','Total: '+usd(r.accountTotal.usd)));
    const nav=el('nav'); nav.setAttribute('aria-label','Worksheet sections');
    for(const tab of ['Expenses','M&IE','Reconciliation']) {const b=button(tab,()=>{view=tab;render();});b.setAttribute('aria-pressed',String(view===tab));nav.append(b);}
    nav.append(button('Worksheet help',()=>help('officeStart')));
    const tools=el('div');tools.className='line';
    if (!state.publicExample) tools.append(button('Save worksheet',save),button('Export final spreadsheet',()=>{void exportFinal();}),button('Reset to original',()=>{if(window.confirm('Discard all worksheet changes?')){state.current=structuredClone(state.original);active=0;changed();}}));
    tools.append(button('Help with saving progress',()=>help('officeSave')));
    root.replaceChildren(title,summary,nav,view==='Expenses'?expensesView():view==='M&IE'?mieView():verifyView(),tools,status);
    if(dirty) status.textContent='Working copy changed. Save worksheet before closing.';
  }
  render();
}
