/* global document */
import { build } from 'esbuild';
import { chromium } from 'playwright';
import { mkdtemp, readFile, writeFile, mkdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
import ExcelJS from 'exceljs';

const folder=await mkdtemp(join(tmpdir(),'dts-worksheet-'));
let browser;
try {
  const runtime=await build({entryPoints:['src/voucher/entry.ts'],bundle:true,write:false,format:'iife',platform:'browser',target:'es2022',minify:true,define:{'process.env.NODE_ENV':'"production"'}});
  const generator=await build({entryPoints:['src/voucher/html.ts'],bundle:true,write:false,format:'esm',platform:'node',plugins:[{name:'voucher-source',setup(b){b.onResolve({filter:/^virtual:voucher-script$/},()=>({path:'script',namespace:'voucher'}));b.onLoad({filter:/.*/,namespace:'voucher'},()=>({contents:'export default '+JSON.stringify(runtime.outputFiles[0].text)}));}}]});
  const {buildVoucherHtml}=await import('data:text/javascript;base64,'+Buffer.from(generator.outputFiles[0].text).toString('base64'));
  const data={tripName:'Office test',expenses:[{id:'a',date:'2026-12-14',category:'LODGING',amount_gbp:40,amount_usd:null,payment:'GTCC',note:'Hotel',entered:false,miles:null,rate:null,photoIds:['p','p2']}],segments:[],expected:{},accountExpected:{gtcc:null,personal:null,total:null},receipts:{1:['receipts/receipt-01.jpg','receipts/receipt-01-2.pdf']}};
  await mkdir(join(folder,'receipts'));
  // Tiny genuine JPEG fixture generated from a browser canvas below.
  const htmlPath=join(folder,'Start Here.html');
  await writeFile(htmlPath,buildVoucherHtml(data));
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
  const page=await browser.newPage({acceptDownloads:true});
  const errors=[];const requests=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url());});
  await page.context().setOffline(true);
  await page.goto(pathToFileURL(htmlPath).href);
  const jpg=await page.evaluate(()=>{const c=document.createElement('canvas');c.width=2;c.height=2;return c.toDataURL('image/jpeg').split(',')[1];});
  await writeFile(join(folder,'receipts/receipt-01.jpg'),Buffer.from(jpg,'base64'));
  // Generate a genuine PDF before reloading the worksheet.
  const pdfPage=await browser.newPage();
  await pdfPage.setContent('<p>Receipt fixture</p>');
  await pdfPage.pdf({path:join(folder,'receipts/receipt-01-2.pdf')});
  await pdfPage.close();
  await page.reload();
  await page.locator('img').waitFor();
  assert.equal(await page.locator('img').evaluate(i=>i.complete && i.naturalWidth>0),true);
  assert.equal(await page.getByRole('button',{name:'Drag into DTS'}).count(),0);
  for(const name of ['receipt-01.jpg','receipt-01-2.pdf']){
    const link=page.getByRole('link',{name:'receipts/'+name,exact:true});
    assert.equal(await link.count(),1);
    assert.equal(await link.getAttribute('href'),'receipts/'+name);
    assert.equal(await link.evaluate(el=>el.href),pathToFileURL(join(folder,'receipts',name)).href);
  }
  assert.equal(await page.locator('iframe[title="PDF receipt receipts/receipt-01-2.pdf"]').count(),1);
  await page.getByRole('button',{name:'Worksheet help',exact:true}).click();
  assert.equal(await page.getByRole('dialog').getByRole('heading',{name:'Extracting and opening the ZIP'}).count(),1);
  assert.equal(await page.getByRole('dialog').locator('svg').count(),1);
  await page.getByRole('button',{name:'Close help',exact:true}).click();
  await page.getByRole('button',{name:'Reconciliation',exact:true}).click();
  assert.equal(await page.getByLabel('Verified LODGING',{exact:true}).isDisabled(),true);
  assert.equal(await page.getByLabel('Verified Grand total',{exact:true}).isDisabled(),true);
  await page.getByRole('button',{name:'Expenses',exact:true}).click();
  await page.getByLabel('USD amount (blank = pending)').fill('55.40');
  await page.getByRole('button',{name:'Mark entered & next'}).click();
  await page.getByRole('button',{name:'M&IE',exact:true}).click();
  await page.getByRole('button',{name:'Add M&IE segment'}).click();
  for(const [label,value] of [['Full daily rate ($)','86'],['Full days','3'],['Partial daily rate ($)','64.50'],['Partial days','2']]){
    await page.getByLabel(label,{exact:true}).fill(value);await page.getByLabel(label,{exact:true}).press('Tab');
  }
  assert.equal(await page.getByText('Personal: $387.00',{exact:true}).count(),1);
  await page.getByRole('button',{name:'Reconciliation',exact:true}).click();
  await page.getByLabel('DTS Personal',{exact:true}).fill('387');await page.getByLabel('DTS Personal',{exact:true}).press('Tab');
  assert.equal(await page.getByText('Match',{exact:true}).count(),1);
  await page.getByLabel('Verified LODGING',{exact:true}).check();
  await page.getByLabel('Verified Grand total',{exact:true}).check();
  assert.equal(await page.getByLabel('DTS LODGING',{exact:true}).inputValue(),'');
  await page.getByLabel('DTS GTCC',{exact:true}).fill('99');
  await page.getByLabel('DTS GTCC',{exact:true}).press('Tab');
  assert.equal(await page.getByLabel('Verified GTCC',{exact:true}).isDisabled(),true);
  const saved=page.waitForEvent('download');await page.getByRole('button',{name:'Save worksheet'}).click();
  const savedPath=join(folder,'progress.html');await (await saved).saveAs(savedPath);
  await page.goto(pathToFileURL(savedPath).href);
  assert.equal(await page.getByText('Personal: $387.00',{exact:true}).count(),1);
  assert.equal(await page.getByText(/1 of 1 entered/).count(),1);
  await page.getByRole('button',{name:'Help with receipt files'}).click();
  assert.equal(await page.getByRole('dialog').locator('svg').count(),1);
  assert.match(await page.getByRole('dialog').innerText(),/actual file/);
  await page.getByRole('button',{name:'Close help',exact:true}).click();
  await page.getByRole('button',{name:'Reconciliation',exact:true}).click();
  assert.equal(await page.getByLabel('Verified LODGING',{exact:true}).isChecked(),true);
  assert.equal(await page.getByLabel('Verified Grand total',{exact:true}).isChecked(),true);
  await page.getByRole('button',{name:'M&IE',exact:true}).click();
  await page.getByLabel('Full days',{exact:true}).fill('4');
  await page.getByLabel('Full days',{exact:true}).press('Tab');
  await page.getByRole('button',{name:'Reconciliation',exact:true}).click();
  assert.equal(await page.getByLabel('Verified Grand total',{exact:true}).isChecked(),false);
  assert.equal(await page.getByLabel('Verified LODGING',{exact:true}).isChecked(),true);
  const workbook=page.waitForEvent('download');await page.getByRole('button',{name:'Export final spreadsheet'}).click();
  const bookPath=join(folder,'final.xlsx');await (await workbook).saveAs(bookPath);
  const wb=new ExcelJS.Workbook();await wb.xlsx.load(await readFile(bookPath));
  const values=JSON.stringify(wb.worksheets.map(s=>s.getSheetValues()));
  assert.match(values,/473/);assert.match(values,/55.4/);
  const recon=wb.getWorksheet('Reconcile');
  const lodging=recon.getRows(1,recon.rowCount).find(row=>row.getCell(1).value==='LODGING');
  assert.equal(lodging.getCell(3).value,55.4);
  assert.equal(lodging.getCell(4).value,null);
  assert.equal(lodging.getCell(6).value,'Verified manually');
  const total=recon.getRows(1,recon.rowCount).find(row=>row.getCell(1).value==='Total');
  assert.notEqual(total.getCell(6).value,'Verified manually');
  page.once('dialog',d=>d.accept());
  await page.getByRole('button',{name:'Reset to original',exact:true}).click();
  await page.getByRole('button',{name:'Expenses',exact:true}).click();
  assert.equal(await page.getByLabel('USD amount (blank = pending)').inputValue(),'');
  assert.equal(await page.getByText(/0 of 1 entered/).count(),1);
  assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);
  console.log('Verified offline file, receipt rendering, USD, M&IE, reconciliation, saved/reopened HTML with embedded help, reset and final XLSX; no HTTP requests or browser errors.');
}finally{await browser?.close();await rm(folder,{recursive:true,force:true});}
