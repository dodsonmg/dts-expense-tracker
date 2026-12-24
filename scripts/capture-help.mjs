// Only fictional fixtures, in an isolated browser context. Never reads user storage.
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
const base=process.env.APP_URL || 'http://127.0.0.1:5183/dts-expense-tracker/';
const browser=await chromium.launch();
try {
 const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1});
 await page.goto(base);
 // Use the actual public entry labels, and an existing fictional receipt asset.
 await page.getByLabel('£€¥ (receipt)',{exact:true}).fill('25');
 await page.getByLabel(/Note/).fill('Fictional cafe · GBP');
 await page.locator('select').selectOption('OTHER');
 const image=await (await fetch(base+'demo/receipts/receipt-04.jpg')).arrayBuffer();
 await page.locator('#entry-photo').setInputFiles({name:'fictional-receipt.jpg',mimeType:'image/jpeg',buffer:Buffer.from(image)});
 await page.getByAltText('Attached receipt').waitFor();
 await mkdir('public/help/screenshots',{recursive:true});
 await page.setViewportSize({width:390,height:1120});
 await page.screenshot({path:'public/help/screenshots/entry.png'});
 await page.setViewportSize({width:390,height:844});
 await page.getByRole('button',{name:'Save & view list'}).click();
 await page.screenshot({path:'public/help/screenshots/list.png',fullPage:true});
 for(const [name,file] of [['M&IE','mie'],['Totals','totals'],['Export','export']]){
  await page.getByRole('button',{name,exact:true}).click();
  if (file === 'export') await page.setViewportSize({width:390,height:960});
  await page.screenshot({path:`public/help/screenshots/${file}.png`,fullPage:true});
 }
 await page.setViewportSize({width:390,height:844});
 await page.getByRole('button',{name:/^Trip:/}).click();
 await page.screenshot({path:'public/help/screenshots/trips.png',fullPage:true});
 await mkdir('docs/artwork-review',{recursive:true});
 for(const id of ['entry','list','export']){
  await page.goto(base+`help/cartoons/${id}.svg`);
  await page.setViewportSize({width:480,height:id==='list'?525:760});
  await page.screenshot({path:`docs/artwork-review/${id}.png`});
 }
 await page.setViewportSize({width:1280,height:900});
 await page.goto(base+'demo/');
 await page.locator('#explore > summary').click();
 await page.frameLocator('#worksheet').getByRole('heading',{name:/DTS Voucher Worksheet/}).waitFor();
 const html=await page.locator('#worksheet').getAttribute('srcdoc');
 await page.setContent(html.replace('"publicExample":true','"publicExample":false'));
 await page.getByRole('heading',{name:/DTS Voucher Worksheet/}).waitFor();
 await page.locator('img').first().waitFor();
 await page.screenshot({path:'public/help/screenshots/office.png'});
 console.log('Captured actual phone screens from fictional data and three SVG artwork previews.');
}finally{await browser.close();}
