// Shared, offline instructional content for phone, public overview and worksheet.
export interface HelpTopic { title: string; intro: string; steps: string[]; image?: string; screenshot?: string }
export const topics = {
  trips: {image:'trips', screenshot:'trips', title:'Before departure: establish your trip', intro:'Prepare a starting list from DTS, then update it as actual amounts become known.', steps:[
    'Tap the trip name in the header, then New trip. Name it so you can recognize it later. The selected trip is used by Entry, List, M&IE, Totals and Export.',
    'Manually enter anticipated flights, rental cars and hotels from DTS on Entry. Return to these same expenses on List when actual charges arrive; avoid duplicate entries.',
    'Rename a trip in the trip panel. Archive hides a finished trip without deleting it; Show archived lets you select or unarchive it. Delete permanently removes that trip and its attachments after confirmation. At least one trip must remain.',
  ]},
  entry: {title:'Recording an expense', intro:'Keep the expense and its supporting evidence together. You can finish a foreign charge later.', image:'entry', screenshot:'entry', steps:[
    'Set the purchase date and category. Use the note for a vendor, route or receipt reference. Where appropriate, enter lodging room rate and lodging taxes as separate expenses for DTS.',
    'Choose GTCC for a government travel card charge or Personal for an out-of-pocket expense. These choices feed separate USD totals.',
    '£€¥ means the amount on a foreign-currency receipt. It is not a converter. If the USD charge has not posted, leave USD blank; the expense will show USD pending. Supply the actual USD amount later by editing this expense on List.',
    'Attach up to two supporting files: an original receipt and, when available, card evidence showing the USD charge and exchange rate. Use Add attachment or Paste screenshot where supported; your browser may request clipboard permission. Replace file changes a file; the × removes it. Preview before saving.',
    'Images are reduced before storage. PDFs are kept unchanged up to 10 MB. The second attachment can be added later from List. Save & add another keeps the date, category and payment choice; Save & view list takes you to your recorded expenses.',
  ]},
  foreign: {image:'entry', title:'Foreign transactions and evidence', intro:'Record the receipt now; complete the USD amount when it becomes available.', steps:[
    'Keep the original foreign-currency receipt in the first attachment slot. The £€¥ field can hold pounds, euros, yen or another receipt currency; use your note to identify it if useful.',
    'Leave USD blank until the actual card charge is available. The app does not calculate an exchange rate or convert currencies.',
    'Use USD pending only on List to find the existing expense. Open it, fill USD and add the card screenshot or PDF as the second attachment. Save the same expense rather than creating another.',
  ]},
  list: {title:'Reviewing the List', intro:'Review and update the expenses already recorded for this trip.', image:'list', screenshot:'list', steps:[
    'Expenses appear newest first. Each row shows its category, note, date, payment account and amounts; a mileage row can also show miles and rate.',
    'USD pending means a foreign receipt amount has no USD amount yet. USD pending only filters to these rows; the count includes all pending expenses in this trip.',
    'Each ▣ Photo marker opens that supporting attachment, including PDFs. A second marker opens the second file. These markers indicate attachments, not approval or entry in DTS.',
    'Tap the row to edit. Update the amount, note or attachments, then Save. Cancel discards staged changes. Edit the existing anticipated expense when the actual charge arrives.',
    'DTS entry tracking takes place in the exported office worksheet.',
  ]},
  mileage: {image:'mileage', title:'Mileage', intro:'Each mileage leg remains a separate expense.', steps:[
    'Choose MILEAGE on Entry or in a List edit. Enter miles and the applicable USD-per-mile rate; the calculator rounds the allowance to cents.',
    'Use Enter USD manually instead for a known lump amount or a situation the calculator does not fit. Use miles × rate calculator instead switches back.',
    'Keep the route in the note and choose the appropriate payment account. Mileage is itemized; M&IE is a separate allowance.',
  ]},
  mie: {image:'mie', title:'Optional preliminary M&IE', intro:'You can leave this entirely until the office worksheet.', screenshot:'mie', steps:[
    'If useful before handoff, add one segment for each location, entering the full and partial daily rates and the corresponding days. The app does not look up rates.',
    'The total sums full rate × full days and partial rate × partial days across every location. M&IE is an allowance in USD and always counts toward Personal.',
    'Review, add or correct segments in the office worksheet when preparing your voucher. Worksheet changes do not synchronize back to the phone.',
  ]},
  totals: {image:'totals', title:'Understanding recorded Totals', intro:'Recorded amounts can include anticipated expenses and preliminary allowances.', screenshot:'totals', steps:[
    'Recorded USD total adds GTCC and Personal. Category totals use the same recorded expenses; preliminary M&IE is included in Personal.',
    'USD pending counts expenses that have a foreign receipt amount but no USD amount. Affected category, account and grand totals are marked Incomplete. A partially populated USD total is not the full amount.',
    'Foreign receipt amounts remain in individual records. Unlike currencies are not combined or converted. These figures are not necessarily actual spending to date.',
    'Final category and split-disbursement verification against DTS belongs in the office worksheet.',
  ]},
  export: {title:'Exporting the voucher package', intro:'The ZIP hands the selected trip from your phone to your office computer.', image:'export', screenshot:'export', steps:[
    'Review the selected trip name, expense count, referenced attachment count and outstanding USD amounts. Two files can belong to one expense. Referenced files may be unavailable; the app reports omissions after building the ZIP.',
    'Export voucher worksheet & receipts (.zip) includes Start Here.html, the original Excel workbook and available numbered receipt files. A trip can be exported without attachments or preliminary M&IE.',
    'Transfer using an approved method. Extract the entire ZIP on your computer. Open Start Here.html in Edge or Chrome, keeping it beside the receipts folder. Use the original Excel workbook if interactive local HTML is blocked.',
    'The office worksheet handles entry tracking, missing USD, M&IE and DTS verification. Save worksheet downloads a new working HTML copy. Changes never synchronize back to the phone.',
    'Other export formats contains standalone Excel and CSV. Backup and restore is separate: a voucher ZIP is not a whole-device JSON backup.',
  ]},
  data: {image:'data', title:'Looking after trip data', intro:'All trips and attachments live on this device. Keep the files you need.', steps:[
    'Archive hides a trip without deleting it. Delete removes that trip and its attachments after confirmation. Clearing browser data or losing the device can remove local trip data.',
    'On Export, open Backup and restore to download a JSON backup of every trip, including expense records, M&IE and historical DTS values. The backup intentionally excludes all receipt photos and PDFs. Preserve attachments separately or in voucher ZIPs.',
    'Restore from backup shows which trips will replace all trips currently on this device. Replace all data confirms replacement; Cancel leaves current data alone. Older supported JSON backups are accepted.',
    'Back up now in the reminder opens the backup controls. Dismissing the reminder hides it for this visit.',
  ]},
  install: {title:'Installation and offline use', intro:'Open the app online before travel and wait for Ready to work offline.', steps:[
    'iPhone (Safari): open the app in Safari, tap Share, then Add to Home Screen and Add. Use the installed icon for travel.',
    'Android (Chrome): open the app in Chrome, tap the ⋮ menu, then Install app or Add to Home screen and confirm.',
    'Once Ready to work offline appears, the installed app and its help work without a connection. Keep exports and backups somewhere you can retrieve them.',
  ]},
  updates: {title:'Updates and build information', intro:'You choose when to reload an available update.', steps:[
    'Help shows the current build ID, last successful update check and Check for updates. The app also checks when opened, brought forward or reconnected, and periodically while visible and online.',
    'Save unfinished entries or edits before Reload. Dismissing an update alert leaves Reload available in Help. Reload preserves stored trips; unfinished form data may be lost.',
  ]},
  privacy: {title:'Privacy and responsibility', intro:'A small independent app with no accounts, backend or synchronization.', steps:[
    'Trip data is stored locally on your device. The app does not connect to DTS, submit or approve vouchers, track your location or automatically transmit official travel information.',
    'You choose when to export or share files and are responsible for approved storage and transfer methods. The public example uses fictional expenses and cannot read your device trips.',
    'Worksheet changes remain in that worksheet. Save a working copy to preserve them; nothing synchronizes back to the phone.',
  ]},
  officeStart: {image:'export', title:'Extracting and opening the ZIP', intro:'The worksheet is the second half of your workflow, alongside DTS.', steps:[
    'Extract the entire ZIP before opening Start Here.html in Edge or Chrome. Keep the HTML and receipts folder together. All help and worksheet tools work offline without installation.',
    'The original Excel workbook is a fallback if your workplace blocks interactive local HTML. Preserve the original ZIP.',
    'This worksheet does not connect to DTS, submit or approve vouchers. Entry and receipt upload remain manual. Its edits never synchronize to the phone.',
  ]},
  officeExpenses: {image:'officeExpenses', title:'Entering expenses into DTS', intro:'Use the worksheet to organize manual entry alongside DTS.', steps:[
    'Select an expense to see its date, category, payment, amounts, notes and evidence. Copy date, USD or note to help manual entry; if clipboard access is unavailable, select and copy the fallback text.',
    'Filter by entry status, payment account or USD pending. Mark entered & next advances through the visible list, or use the entry checkbox. Entry flags never change totals.',
    'An originally missing USD amount can be completed when the actual charge is known. USD-pending totals remain incomplete until resolved.',
  ]},
  officeReceipts: {image:'officeReceipts', title:'Identifying and uploading receipts', intro:'The numbered files in the extracted folder are the evidence to upload.', steps:[
    'Use the selected expense to preview and identify its linked receipt. Both attachments share the same Receipt #; the second filename includes -2.',
    'In DTS, select the corresponding actual file from the extracted receipts folder, or drag that file from the folder into DTS where supported. Use the worksheet to identify the file; there is no direct worksheet drag control.',
    'Keep the receipts folder beside the HTML working copy so previews and links remain available. A missing-file warning means referenced evidence was unavailable in the export.',
  ]},
  officeMie: {image:'officeMie', title:'Finalizing M&IE', intro:'Add or correct preliminary allowances while preparing the actual voucher.', steps:[
    'Use M&IE to add, edit or remove location segments, daily rates and full/partial day counts. You can start here even if you did not use M&IE on your phone.',
    'M&IE totals are USD only and always Personal. Changes recalculate category, reimbursement and grand totals. An affected manual verification is invalidated if its displayed amount changes.',
  ]},
  officeVerify: {image:'officeVerify', title:'Verifying category and split totals', intro:'Compare every relevant category, GTCC, Personal and grand total with DTS.', steps:[
    'Check Verified after comparing a displayed amount with DTS. Alternatively enter the actual DTS amount to calculate a difference. Numeric DTS entry is optional.',
    'An incomplete USD total or mismatch cannot be marked verified. Resolve missing USD and discrepancies first. A manual confirmation stores the amount you verified; changing that amount clears the confirmation.',
    'Final Excel distinguishes manual confirmation from numeric DTS comparisons and never invents DTS values. M&IE always belongs to Personal.',
  ]},
  officeSave: {image:'officeSave', title:'Saving progress and returning later', intro:'Worksheet edits live in memory until you save a working copy.', steps:[
    'Save worksheet downloads a new HTML working copy. Put it beside the extracted receipts folder and reopen that saved file to resume. A download request alone does not prove the file was saved; check it before closing.',
    'Saved copies retain your entry flags, completed USD, M&IE, reconciliation and offline help. Keep the original ZIP as a reference. Reset to original discards worksheet changes only after confirmation.',
    'Export final spreadsheet downloads an updated Excel workbook. Neither action updates the phone or the original workbook. Use approved storage and transfer methods.',
  ]},
} satisfies Record<string, HelpTopic>;
export type HelpTopicId = keyof typeof topics;
export const phoneTopics: HelpTopicId[] = ['trips','entry','foreign','list','mileage','mie','totals','export','data','install','updates','privacy'];
export const officeTopics: HelpTopicId[] = ['officeStart','officeExpenses','officeReceipts','officeMie','officeVerify','officeSave'];
