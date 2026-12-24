// Original maintainable vector cartoons. The user approved the three
// representative drafts before the remaining topics were produced.
import { mkdir, writeFile } from 'node:fs/promises';
const out = 'public/help/cartoons';
await mkdir(out, {recursive:true});
const escape = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;');
const text = (x,y,s,size=19,weight='400') => `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}">${escape(s)}</text>`;
const line = d => `<path d="${d}"/>`;
function person(x,y,style='hair',arm='phone') {
  return `<g transform="translate(${x} ${y}) scale(.56)">${line('M-21 -2 C-26 -34 24 -34 23 -3 C24 26 -21 27 -21 -2 Z')}${style==='hair'?line('M-23 -14 Q-6 -42 14 -27 M-24 -21 Q6 -34 25 -18 M-17 -28 L-23 -34 M-7 -28 L-4 -38 M9 -30 L19 -36'): '<circle cx="-9" cy="-1" r="6"/><circle cx="9" cy="-1" r="6"/>'+line('M-3 -2 L3 -2 M-15 -3 L-22 -6')}${line('M0 24 Q-3 54 0 78 M0 78 L-17 119 L-27 120 M0 78 L17 119 L27 120')}${arm==='phone'?line('M-2 34 L-19 59 L10 53 M1 35 L18 55 L24 38 M16 27 L34 31 L28 53 L10 49 Z'):line('M0 35 L-23 58 L-29 43 M0 35 L24 51 L42 34')}</g>`;
}
const paper=(x,y,label)=>`<g transform="translate(${x} ${y})"><path fill="white" d="M0 0 L65 2 L62 76 L-2 74 Z"/>${text(7,24,label,13)}${line('M8 39 L50 40 M8 48 L46 49 M8 57 L51 58')}</g>`;
const phone=(x,y)=>`<g transform="translate(${x} ${y})"><path d="M0 2 Q0 -3 6 -3 L38 -2 Q43 -2 43 3 L42 77 Q42 82 36 82 L5 81 Q0 81 0 76 Z"/>${line('M13 73 L28 73')}</g>`;
function hedgehog(x,y){return `<g transform="translate(${x} ${y}) scale(.8)">${line('M-52 20 L-60 2 L-48 4 L-51 -16 L-35 -8 L-31 -29 L-16 -16 L-4 -34 L5 -16 L21 -27 L25 -7 Q50 -3 59 18 Q35 39 -43 33 Z')}${line('M-36 33 L-41 40 M20 34 L23 40')}<circle cx="40" cy="11" r="2" fill="black"/><circle cx="59" cy="18" r="3" fill="black"/>${paper(-11,5,'01')}</g>`;}
function panel(y,label,body,caption){return `<g transform="translate(0 ${y})"><path stroke="#bbb" stroke-width="1" d="M20 0 L460 0"/>${text(24,30,label,14,'600')}${body}${text(24,220,caption,16)}</g>`;}
function svg(title,desc,body,height=760){return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 ${height}" role="img" aria-labelledby="title desc"><title id="title">${escape(title)}</title><desc id="desc">${escape(desc)}</desc><rect width="480" height="${height}" fill="white"/><g fill="none" stroke="#222" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><g fill="#222" stroke="none" font-family="system-ui, sans-serif">${text(24,32,title,22,'600')}</g></g><g fill="none" stroke="#222" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" font-family="system-ui, sans-serif"><style>text{fill:#222;stroke:none}</style>${body}</g></svg>`;}
const entry = panel(50,'1 · KEEP THE RECEIPT',text(24,61,'“£24. Taxi. GTCC.”')+text(24,87,'“USD can wait for the card charge.”')+person(105,130)+person(325,130,'glasses','point')+paper(210,122,'£24'),'Choose payment. Record foreign currency.')+
panel(285,'2 · WHEN THE CHARGE POSTS',text(24,61,'“It posted. Same expense?”')+text(24,87,'“Same expense.”')+person(105,130)+person(325,130,'glasses','point')+paper(210,122,'$30.48'),'Open it on List and update USD.')+
panel(520,'3 · KEEP BOTH PIECES OF EVIDENCE',text(24,62,'“Two files. One taxi ride.”')+person(85,118)+paper(210,100,'Receipt')+paper(315,100,'Card USD'),'Original receipt + card screenshot.');
const list = panel(50,'1 · A QUICK CHECK BEFORE LEAVING',text(24,62,'“USD pending. One job left.”')+person(105,122)+person(325,122,'glasses','point'),'Use USD pending only. Tap the expense.')+
panel(285,'2 · COMPLETE THE EXISTING EXPENSE',text(24,61,'“Updated. No duplicate taxi.”')+text(24,87,'“The taxi appreciates the restraint.”')+person(105,130)+person(325,130,'glasses','point'),'Photo markers open the supporting files.');
const exp = panel(50,'1 · FINISH ON THE PHONE',text(24,62,'“Phone part done. Export the ZIP.”')+person(90,123)+paper(210,110,'ZIP')+phone(340,112),'Transfer the ZIP using an approved method.')+
panel(285,'2 · CONTINUE ON THE COMPUTER',text(24,61,'“Extract first.”')+text(24,87,'“Then open Start Here.html.”')+person(85,130,'glasses','point')+line('M210 111 L397 112 L396 185 L211 184 Z M302 185 L301 199 M259 201 L346 201')+text(233,146,'Start Here.html',17),'Keep the receipts folder beside the HTML.')+
panel(520,'3 · UPLOAD THE ACTUAL FILES IN DTS',text(24,62,'“I brought the paperwork.”')+hedgehog(125,130)+paper(285,108,'01-2'),'Find the numbered files in receipts/.');
await Promise.all([
  writeFile(`${out}/entry.svg`,svg('Record now. Finish later.','A traveler records a £24 GTCC taxi receipt, leaves USD pending, then updates the same expense to $30.48 and keeps the receipt and card evidence.',entry)),
  writeFile(`${out}/list.svg`,svg('One expense. One taxi.','A traveler uses the pending USD filter to find and edit an existing expense. Photo markers open its supporting files. No duplicate expense is needed.',list,525)),
  writeFile(`${out}/export.svg`,svg('A one-way handoff.','The traveler exports a ZIP, the office colleague extracts it and opens Start Here.html. A hedgehog carries numbered receipts to upload from the extracted folder.',exp)),
]);

// Additional topics authorized after the three representative drafts were approved.
function two(title, desc, first, second) {
 return svg(title,desc,panel(50,first[0],text(24,62,first[1])+text(24,88,first[2])+person(94,130)+person(350,130,'glasses','point')+(first[4]||''),first[3])+panel(285,second[0],text(24,62,second[1])+text(24,88,second[2])+person(94,130)+person(350,130,'glasses','point')+(second[4]||''),second[3]),525);
}
const extra = {
 trips: two('Start with the likely expenses.','Create a trip, enter anticipated airfare, car and hotel expenses, then update the same rows as actual charges become known.',
 ['1 · BEFORE DEPARTURE','“Flights, car, hotel. Already in DTS.”','“Give them a place in your new trip.”','Create a trip. Enter anticipated amounts.',paper(191,115,'Planned')],
 ['2 · WHEN REALITY ARRIVES','“The hotel bill changed.”','“Update the hotel. It is still one hotel.”','Edit the existing expense on List.',paper(191,115,'Actual')]),
 mileage: two('A leg, not a lump.','Use the mileage calculator for each leg or switch to manual USD entry. Keep legs separate.',
 ['1 · RECORD EACH MILEAGE LEG','“Forty-two miles. The long way.”','“Miles × rate. One expense per leg.”','Use the applicable USD-per-mile rate.',text(169,158,'42 × rate',17)],
 ['2 · WHEN THE CALCULATOR DOES NOT FIT','“I already know the amount.”','“Enter USD manually instead.”','The manual-entry alternative stays available.',paper(191,115,'USD')]),
 mie: two('The allowance can wait.','Phone M&IE is optional and preliminary. Complete location segments and full and partial days at the office if preferred.',
 ['1 · ON THE PHONE','“Do I need to finish M&IE here?”','“No. The office worksheet can do it.”','Preliminary M&IE is optional.'],
 ['2 · AT YOUR COMPUTER','“Full days, partial days, each location.”','“At least lunch is not a receipt.”','M&IE is USD only and always Personal.',paper(191,115,'M&IE')]),
 totals: two('Recorded is not final.','Recorded USD can include anticipated expenses and preliminary allowances. Pending USD makes affected totals incomplete.',
 ['1 · READ THE TOTAL WITH ITS CAVEATS','“That is what I have recorded.”','“Some may still be anticipated.”','M&IE is an allowance, not spending.',paper(191,115,'USD')],
 ['2 · WHEN USD IS STILL PENDING','“The taxi has not posted.”','“Then the USD total is incomplete.”','Verify final totals in the office worksheet.']),
 data: two('Hidden is not deleted.','Archive preserves a trip. JSON backups cover records for every trip but intentionally exclude all attachments. Restore replaces all trips.',
 ['1 · A FINISHED TRIP','“Archive it?”','“Hidden. Still there.”','Delete is permanent. Archive is reversible.',paper(191,115,'Trip')],
 ['2 · BEFORE A NEW PHONE','“The JSON has my receipts?”','“Records only. Keep the files too.”','Restore replaces all trips after confirmation.',paper(191,115,'JSON')]),
 officeExpenses: two('DTS still needs a human.','Select each expense alongside DTS, copy values, complete missing USD and mark expenses entered after manual entry.',
 ['1 · WORK ALONGSIDE DTS','“Copy the amount. Enter the expense.”','“So I still do the voucher.”','The worksheet does not connect to DTS.',paper(191,115,'USD')],
 ['2 · KEEP YOUR PLACE','“Entered. Next expense.”','“One less thing to remember.”','Mark entered after you key it into DTS.']),
 officeReceipts: two('The file, not the picture.','Use the worksheet preview to identify the numbered receipt, then upload the actual file from the extracted receipts folder into DTS.',
 ['1 · IDENTIFY THE EVIDENCE','“Receipt 01. And 01-2 for the card.”','“Two files for that same expense.”','Preview and match the numbered files.',paper(191,115,'01 / 01-2')],
 ['2 · UPLOAD IN DTS','“From the extracted receipts folder.”','“The preview is here to help you find it.”','Select or drag the actual file into DTS.',paper(191,115,'File')]),
 officeMie: two('Finish the allowance here.','Add or correct M&IE at the computer, including multiple locations and full and partial days. The allowance contributes to Personal only.',
 ['1 · REVIEW YOUR TRAVEL DAYS','“Different locations. Different rates.”','“Use a segment for each location.”','Check full and partial rates and days.',paper(191,115,'M&IE')],
 ['2 · CHECK THE RESULT','“The allowance changed the total.”','“And Personal. Never GTCC.”','Recheck any affected final totals.']),
 officeVerify: two('Check what DTS actually says.','Compare category and split-disbursement totals to DTS. Use manual verification or optional numeric DTS amounts; missing USD and mismatches must be resolved.',
 ['1 · COMPARE BEFORE CONFIRMING','“Category, GTCC, Personal, total.”','“Then check Verified for each match.”','Typing DTS amounts is optional.',paper(191,115,'DTS')],
 ['2 · A CHANGE MEANS ANOTHER CHECK','“I changed the allowance.”','“Then verify the affected totals again.”','Missing USD and mismatches need resolving.']),
 officeSave: two('Memory is not a saved file.','Save an HTML working copy beside the receipts folder, reopen it to resume, and optionally export a final Excel workbook. Changes do not synchronize back to the phone.',
 ['1 · BEFORE YOU CLOSE THE WINDOW','“Save worksheet. New HTML copy.”','“Put it beside the receipts folder.”','Check the saved file before closing.',paper(191,115,'HTML')],
 ['2 · WHEN YOU RETURN','“Open the saved working copy.”','“The phone will not know about this.”','Optionally export the final Excel workbook.',paper(191,115,'XLSX')]),
};
await Promise.all(Object.entries(extra).map(([id,art]) => writeFile(`${out}/${id}.svg`,art)));
const {readFile}=await import('node:fs/promises');
const all=Object.fromEntries(await Promise.all(['entry','list','export',...Object.keys(extra)].map(async id => [id,await readFile(`${out}/${id}.svg`,'utf8')])));
await writeFile('src/help/cartoons.ts','// Generated by scripts/gen-help-cartoons.mjs; edit that source and regenerate.\nexport const cartoons: Record<string, string> = '+JSON.stringify(all,null,2)+';\n');
