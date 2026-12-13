import type { ItemizedCategory, Payment } from '../src/types';
import { tripName, base, segments, expected, accountExpected, worksheetData } from './model';
import {buildVoucherHtml} from '../src/voucher/html';
import {buildReport} from '../src/lib/report';
import {buildXlsx,xlsxFilename} from '../src/lib/xlsx';
import {buildReceiptZip,receiptFilename,zipFilename} from '../src/lib/zip';

let expenses=structuredClone(base), attached=false, current: Step='capture', officeDirty=true;
type Step = 'capture' | 'review' | 'office';
const $ = <T extends HTMLElement = HTMLElement>(id: string): T => { const element = document.getElementById(id); if (!element) throw new Error('Missing demo element: '+id); return element as T; };
const field = (id: string) => $<HTMLInputElement>(id);
const money=(n: number)=>n.toLocaleString('en-US',{style:'currency',currency:'USD'});
const src=(id: string | number)=>'receipts/receipt-'+String(id).padStart(2,'0')+'.jpg';
function displayReceipt(){
  $('preview').replaceChildren();if(!attached)return;
  const div=document.createElement('div');div.className='preview';const img=document.createElement('img');img.src=src(5);img.alt='Fictional parking receipt';const label=document.createElement('span');label.textContent='Sample receipt attached';const remove=document.createElement('button');remove.type='button';remove.textContent='×';remove.setAttribute('aria-label','Remove sample attachment');remove.onclick=()=>{attached=false;displayReceipt();};div.append(img,label,remove);$('preview').append(div);
}
$('attach').onclick=$('paste').onclick=()=>{attached=true;displayReceipt();};
$('captureForm').onsubmit=e=>{
  e.preventDefault();const f=field('foreign').value,u=field('usd').value;
  if(!f&&!u){$('formStatus').textContent='Enter an amount first.';return;}
  expenses.push({id:'demo-'+Date.now(),date:field('date').value,category:field('category').value as ItemizedCategory,amount_gbp:f===''?null:Number(f),amount_usd:u===''?null:Number(u),payment:field('payment').value as Payment,note:field('note').value,entered:false,miles:null,rate:null,photoIds:attached?['5']:[]});
  attached=false;displayReceipt();officeDirty=true;$('formStatus').textContent='Saved to the demo trip. Continue to review.';$('captureHint').textContent='Expense saved. Continue to the Review step to see it with the other expenses.';field('note').value='';field('usd').value='';field('foreign').value='';
};
function report(){return buildReport(expenses,segments,expected,accountExpected);}
function renderReview(){
  const r=report();$('metrics').replaceChildren();
  for(const [label,value] of [['GTCC',money(r.accounts[0].usd)],['Personal incl. M&IE',money(r.accounts[1].usd)],['Expenses',String(expenses.length)],['USD pending',String(r.accountTotal.usdPendingCount)]]){
    const div=document.createElement('div');div.className='metric';const small=document.createElement('small');small.textContent=label;const strong=document.createElement('strong');strong.textContent=value;div.append(small,strong);$('metrics').append(div);
  }
  $('reviewRows').replaceChildren();expenses.forEach((x,i)=>{
    const row=document.createElement('div');row.className='reviewRow';const left=document.createElement('div');const title=document.createElement('strong');title.textContent=x.category;const note=document.createElement('small');note.textContent=x.note+' · '+(x.payment==='GTCC'?'GTCC':'Personal')+' · '+(x.photoIds.length?'Receipt attached':'No receipt');left.append(title,note);row.append(left);
    if(x.amount_gbp!==null){const input=document.createElement('input');input.type='number';input.min='0';input.step='.01';input.placeholder='USD';input.value=x.amount_usd===null?'':String(x.amount_usd);input.setAttribute('aria-label','USD amount '+x.note);input.onchange=()=>{expenses[i].amount_usd=input.value===''?null:Number(input.value);officeDirty=true;renderReview();};row.append(input);}else{const amount=document.createElement('strong');amount.textContent=x.amount_usd===null?'Pending':money(x.amount_usd);row.append(amount);} $('reviewRows').append(row);
  });
}
function loadOffice(){ $<HTMLIFrameElement>('worksheet').srcdoc=buildVoucherHtml(worksheetData(expenses, (_n,id)=>src(id)));officeDirty=false; }
function step(s: Step){
  current=s;for(const id of ['capture','review','office'])$(id).hidden=id!==s;
  document.querySelectorAll<HTMLButtonElement>('[data-step]').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.step===s)));
  if(s==='review')renderReview();if(s==='office'&&officeDirty)loadOffice();
  $('progressText').textContent='Step '+(['capture','review','office'].indexOf(s)+1)+' of 3';$('next').textContent=s==='capture'?'Continue to review':s==='review'?'Open office worksheet':'How to install';
}
document.querySelectorAll<HTMLButtonElement>('[data-step]').forEach(b=>b.onclick=()=>step(b.dataset.step as Step));
$('start').onclick=()=>{step('capture');$('walkthrough').scrollIntoView({behavior:'smooth'});};
$('next').onclick=()=>{if(current==='office')$('install').scrollIntoView({behavior:'smooth'});else{step(current==='capture'?'review':'office');$('walkthrough').scrollIntoView({behavior:'smooth'});}};
$('openOffice').onclick=()=>step('office');
$('resetOffice').onclick=()=>{if(confirm('Reload worksheet and discard changes made inside it?'))loadOffice();};
$('reset').onclick=()=>{if(!confirm('Reset all fictional demo changes?'))return;expenses=structuredClone(base);attached=false;officeDirty=true;$<HTMLFormElement>('captureForm').reset();$('formStatus').textContent='';$('captureHint').textContent='Try: enter $18, attach the example and save.';displayReceipt();step('capture');};
async function downloadZip(){
  const buttons=[$<HTMLButtonElement>('downloadZip'),$<HTMLButtonElement>('downloadZipOffice')];buttons.forEach(b=>{b.disabled=true;b.textContent='Building sample ZIP…';});
  try{
   const r=report(),photos=[];for(let i=0;i<expenses.length;i++){const row=r.expenses[i];if(row.receiptNo===null)continue;for(let k=0;k<expenses[i].photoIds.length;k++){const res=await fetch(src(expenses[i].photoIds[k]));if(!res.ok)throw Error('Sample receipt unavailable');photos.push({receiptNo:row.receiptNo,attachmentNo:k+1,blob:await res.blob()});}}
   const highest=photos.reduce((m,p)=>Math.max(m,p.receiptNo),0),data=worksheetData(expenses, (n,_id,slot)=>receiptFilename(n,highest,'image/jpeg',slot));
   const buf=await buildXlsx(expenses,segments,expected,accountExpected);
   const blob=await buildReceiptZip(buf,xlsxFilename(tripName),photos,buildVoucherHtml(data));
   const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=zipFilename(tripName);a.click();setTimeout(()=>URL.revokeObjectURL(url),3000);
   $('zipStatus').textContent='Sample ZIP download requested. Extract it on your computer to try the real offline workflow.';
  }catch{$('zipStatus').textContent='Unable to build sample ZIP. Try again.';alert('Unable to build sample ZIP. Try again.');}
  finally{buttons.forEach(b=>{b.disabled=false;b.textContent='Download sample ZIP';});}
}
$('downloadZip').onclick=$('downloadZipOffice').onclick=downloadZip;
step('capture');
