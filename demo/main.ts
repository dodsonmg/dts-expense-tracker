import { topics, type HelpTopic, type HelpTopicId } from '../src/help/topics';
import { base, worksheetData } from './model';
import { buildVoucherHtml } from '../src/voucher/html';

const phone: HelpTopicId[] = ['trips','entry','list','mie','totals','export'];
const container = document.getElementById('phone-screens')!;
for (const id of phone) {
  const topic: HelpTopic = topics[id];
  const article = document.createElement('article'); article.className = 'screen-card';
  const copy = document.createElement('div');
  const heading = document.createElement('h3'); heading.textContent = topic.title;
  const intro = document.createElement('p'); intro.textContent = topic.intro;
  const list = document.createElement('ul');
  for (const step of topic.steps.slice(0,2)) { const li=document.createElement('li'); li.textContent=step; list.append(li); }
  const help = document.createElement('a'); help.href = `../#help-${id}`; help.textContent='Read this help topic in the app';
  copy.append(heading,intro,list,help);
  const media=document.createElement('div');media.className='screen-media';
  if (topic.screenshot) {
    const image=document.createElement('img'); image.className='screen-shot'; image.src=`../help/screenshots/${topic.screenshot}.png`; image.alt=`Actual ${id} screen with fictional data`; image.loading='lazy'; media.append(image);
  }
  if (topic.image) {
    const details=document.createElement('details');const summary=document.createElement('summary');summary.textContent='Illustrated explanation';
    const image=document.createElement('img');image.src=`../help/cartoons/${topic.image}.svg`;image.alt=topic.title+' — illustrated example';image.loading='lazy';details.append(summary,image);media.append(details);
  }
  article.append(copy,media);container.append(article);
}
// No phone simulation, database imports, real storage access or sample ZIPs.
// The optional worksheet uses the same production code with file actions hidden.
const explore=document.getElementById('explore') as HTMLDetailsElement;
const frame=document.getElementById('worksheet') as HTMLIFrameElement;
function loadOffice() {
  frame.srcdoc=buildVoucherHtml(worksheetData(structuredClone(base), (_n,id)=>`receipts/receipt-${id.padStart(2,'0')}.jpg`),{publicExample:true});
}
explore.addEventListener('toggle',()=>{if(explore.open && !frame.srcdoc)loadOffice();});
document.getElementById('reset-office')!.onclick=()=>{
  if (window.confirm('Discard changes in this fictional worksheet example?')) loadOffice();
};
