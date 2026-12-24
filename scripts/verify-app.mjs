/* global document, window */
import { preview } from 'vite';
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const server=await preview({preview:{host:'127.0.0.1',port:5184,strictPort:true}});
const base='http://127.0.0.1:5184/dts-expense-tracker/';
let browser;
try {
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 const context=await browser.newContext({viewport:{width:390,height:844},acceptDownloads:true});
 const page=await context.newPage();const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto(base);
 await page.getByLabel('Note (vendor / receipt ref)').fill('Fictional unfinished taxi');
 await page.getByLabel('£€¥ (receipt)').fill('24');
 const fixture=await readFile('public/demo/receipts/receipt-03.jpg');
 await page.locator('#entry-photo').setInputFiles({name:'fictional.jpg',mimeType:'image/jpeg',buffer:fixture});
 await page.getByAltText('Attached receipt').waitFor();
 const open=async name=>{
  const trigger=page.getByRole('button',{name});await trigger.click();
  const dialog=page.getByRole('dialog');await dialog.waitFor();
  assert.equal(await dialog.locator('svg').count()+await dialog.locator('.help-cartoon').count()>0,true);
  await page.keyboard.press('Escape');await dialog.waitFor({state:'detached'});
  assert.equal(await trigger.evaluate(e=>e===document.activeElement),true);
 };
 await open('Help: Recording an expense');
 await page.getByRole('button',{name:'Help',exact:true}).click();
 await page.getByRole('button',{name:'Return to Entry'}).click();
 assert.equal(await page.getByLabel('Note (vendor / receipt ref)').inputValue(),'Fictional unfinished taxi');
 assert.equal(await page.getByAltText('Attached receipt').count(),1);
 await page.getByRole('button',{name:'Save & view list'}).click();
 assert.equal(await page.getByRole('button',{name:/Mark as entered|tap to unmark/}).count(),0);
 assert.equal(await page.getByRole('checkbox',{name:/entered.*DTS/i}).count(),0);
 await page.getByRole('checkbox',{name:/USD pending only/}).check();
 await page.getByText('LODGING',{exact:true}).click();
 await page.getByLabel('USD',{exact:true}).fill('30.48');
 const pdf=Buffer.from('%PDF-1.4\nFictional test only');
 await page.locator('input[id$="photo-2"]').setInputFiles({name:'fictional-card.pdf',mimeType:'application/pdf',buffer:pdf});
 await page.getByText('Attached receipt: PDF').waitFor();
 await open('Help: Reviewing the List');
 assert.equal(await page.getByLabel('USD',{exact:true}).inputValue(),'30.48');
 assert.equal(await page.getByText('Attached receipt: PDF').count(),1);
 await page.getByRole('button',{name:'Save',exact:true}).click();
 assert.equal(await page.getByText('No expenses match the current filters.').count(),1);
 await page.getByRole('checkbox',{name:/USD pending only/}).uncheck();
 assert.equal(await page.locator('.row__photo').count(),2);
 await page.getByRole('button',{name:'M&IE',exact:true}).click();
 await page.getByRole('button',{name:'＋ Add segment'}).click();
 await page.getByLabel('Location (label)').fill('Fictional city');
 await page.getByLabel('Full rate (USD)').fill('80');await page.getByLabel('Full days',{exact:true}).fill('2');
 await open('Help: Optional preliminary M&IE');
 assert.equal(await page.getByLabel('Location (label)').inputValue(),'Fictional city');
 await page.getByRole('button',{name:'Totals',exact:true}).click();
 assert.equal(await page.getByRole('spinbutton').count(),0);
 assert.equal(await page.getByText('$190.48',{exact:true}).count(),1);
 await page.getByRole('button',{name:'Export',exact:true}).click();
 const primary=page.getByRole('button',{name:/receipts \(\.zip\)/});
 for (const width of [320, 375, 390]) {
  await page.setViewportSize({width, height:844});
  assert.ok(await primary.evaluate(button => {
   const bounds = button.getBoundingClientRect();
   const card = button.parentElement.getBoundingClientRect();
   return bounds.left >= card.left && bounds.right <= card.right &&
    button.scrollWidth <= button.clientWidth && document.documentElement.scrollWidth <= window.innerWidth;
  }), 'Voucher button fits the card at ' + width + 'px');
 }
 assert.match(await primary.getAttribute('class'),/btn--primary/);
 assert.equal(await page.getByRole('button',{name:'Download CSV'}).count(),0);
 assert.equal(await page.getByRole('button',{name:'Download backup (JSON)'}).count(),0);
 assert.equal(await page.getByText(/2 referenced attachments across 1 expense/).count(),1);
 // Wait for the built PWA to take control and precache its offline help.
 await page.evaluate(()=>navigator.serviceWorker.ready);
 // Prompt-mode service workers control the next navigation after first install.
 await page.reload();
 await page.getByRole('button',{name:'Export',exact:true}).click();
 await page.waitForFunction(()=>navigator.serviceWorker.controller!==null);
 await context.setOffline(true);
 await page.getByRole('button',{name:'Help: Exporting the voucher package'}).click();
 const help=page.getByRole('dialog');
 await help.locator('img').first().waitFor();
 assert.equal(await help.locator('img').evaluateAll(images=>images.every(i=>i.complete&&i.naturalWidth>0)),true);
 await page.getByRole('button',{name:'Close help'}).click();
 // The production ZIP must build offline, including the worksheet and Excel.
 const downloaded=page.waitForEvent('download');await primary.click();const file=await downloaded;
 assert.match(file.suggestedFilename(),/\.zip$/);
 await context.setOffline(false);
 const demo=await context.newPage();await demo.goto(base+'demo/');
 assert.equal(await demo.locator('form').count(),0);
 assert.equal(await demo.getByRole('button',{name:/ZIP/i}).count(),0);
 assert.equal(await demo.locator('#phone-screens .screen-card').count(),6);
 await demo.locator('#explore > summary').click();
 const frame=demo.frameLocator('#worksheet');
 await frame.getByRole('heading',{name:/DTS Voucher Worksheet/}).waitFor();
 assert.equal(await frame.getByRole('button',{name:'Save worksheet',exact:true}).count(),0);
 assert.equal(await frame.getByRole('button',{name:'Export final spreadsheet',exact:true}).count(),0);
 await frame.getByRole('button',{name:'Mark entered & next'}).click();
 assert.equal(await frame.getByText(/1 of 4 entered/).count(),1);
 await frame.getByRole('button',{name:'Worksheet help',exact:true}).click();
 assert.equal(await frame.getByRole('dialog').locator('svg').count(),1);
 // Local example isolation and asset availability at narrow and wide widths.
 for(const width of [390,1280]){
  await demo.setViewportSize({width,height:900});
  assert.equal(await demo.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true);
 }
 await demo.locator('img').evaluateAll(images=>{for(const i of images)i.loading='eager';});
 await demo.waitForFunction(()=>[...document.images].every(i=>i.complete&&i.naturalWidth>0));
 const source=await readFile('demo/main.ts','utf8');assert.doesNotMatch(source,/from .*\/(db|useTrips|useTripData)/);
 const {readdir}=await import('node:fs/promises');
 const artPage=await context.newPage();
 for(const file of (await readdir('public/help/cartoons')).filter(x=>x.endsWith('.svg'))){
  await artPage.goto(base+'help/cartoons/'+file);
  const outside=await artPage.locator('text').evaluateAll(nodes=>nodes.filter(n=>{const box=n.getBoundingClientRect(),svg=n.ownerSVGElement.getBoundingClientRect();return box.right>svg.right+1||box.left<svg.left-1;}).map(n=>n.textContent));
  assert.deepEqual(outside,[], 'Cartoon text stays in frame: '+file);
 }
 assert.deepEqual(errors,[]);
 console.log('Verified real mobile drafts/attachments, native help focus and Escape, pending filter, totals, collapsed exports, offline help and ZIP, responsive public overview, assets and isolated optional worksheet.');
}finally{await browser?.close();await new Promise(resolve=>server.httpServer.close(resolve));}
