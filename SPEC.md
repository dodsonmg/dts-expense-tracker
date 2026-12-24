# DTS Expense App — Specification

An independent offline-first PWA for recording official travel expenses and
organizing evidence before manually completing a voucher in the Defense Travel
System (DTS). No backend, accounts, automatic transmission or synchronization.
It does not connect to DTS, submit vouchers or approve vouchers.

## Two-part workflow

### Part I — Phone: prepare, collect and organize

Before departure, create a trip and manually enter anticipated flights, rental
cars and hotels from DTS. Update these same expenses when actual amounts become
known; avoid duplicates. During travel, record expenses, payment accounts and
notes; attach up to two supporting photos, PDFs or screenshots. Record foreign
receipt amounts immediately and supply actual USD charges when available.
Optionally calculate preliminary M&IE. Review recorded amounts, pending USD and
attachments, then export the voucher ZIP and transfer it by an approved method.

### Part II — Office computer: enter, reconcile and finish

Extract the ZIP and open Start Here.html in Edge or Chrome alongside DTS. Enter
expenses manually, upload the corresponding actual numbered files from the
extracted receipts folder, and mark entries complete in the worksheet. Complete
missing USD, add/correct M&IE, verify category totals and GTCC/Personal split,
and save an updated HTML working copy beside receipts. Optionally export final
Excel. The original Excel workbook remains a fallback where local HTML is blocked.
This is a one-way handoff: worksheet changes never return to the phone.

## Domain and compatibility contract

- Keep IndexedDB keys, migration behavior, PWA identity and published URLs.
- Trips support creation, selection, rename, archive/unarchive and deletion;
  at least one trip must remain. Archive hides trips without deleting data.
- Expense fields: id, editable date (defaults today), category, optional
  `amount_gbp` (generic foreign receipt amount), optional `amount_usd`, payment
  (`GTCC` or `personal`), note, historical `entered`, nullable miles/rate and
  up to two `photoIds` slots. At least one amount is required for new entries.
- Currencies are never added together or converted automatically. The £€¥
  field does not identify a currency. Do not aggregate unlike foreign amounts
  into a meaningful displayed total. USD pending means foreign amount present
  with no USD amount. Any affected USD total is incomplete.
- Fixed category order: COM CARRIER, GTCC (FEES), LODGING, M&IE, MILEAGE,
  RENTAL CAR, TRANSPORT, OTHER. M&IE is excluded from itemized categories.
- M&IE is computed, USD only, always Personal. Sum location segments of
  full_rate × full_days + partial_rate × partial_days. Phone calculation is
  optional and preliminary; office worksheet permits adding/correcting segments.
- MILEAGE remains itemized per leg. Default calculator multiplies miles by
  rate, rounding to cents; manual USD/foreign entry remains available. Keep
  existing precision and rate persistence. Separate room rate and lodging tax
  where appropriate for DTS entries.
- `entered` and historical DTS category/account/grand totals remain stored,
  backed up and exported. New expenses default unentered. Simplified phone
  edits must never reset historical status. DTS values are comparisons, never
  inputs to recorded totals. Reconciliation is USD-only at cent precision.

## Phone screens

1. Entry: editable date, category, payment, foreign receipt/USD, notes, mileage,
   two attachments. Images are compressed to 1600px longest edge, JPEG q0.72;
   PDFs stored unchanged with a 10 MB cap. Add/replace/remove/preview and clipboard
   screenshots remain supported where browser capabilities permit.
2. List: newest-first existing sort, pending USD filter, edit/delete, accounts,
   notes, amounts, mileage and independent attachment markers/previews. No
   entered-in-DTS controls, filter, editor field or entered styling.
3. M&IE: optional preliminary calculator with multiple locations/full/partial days.
4. Totals: recorded USD grand total, GTCC, Personal, category totals, pending
   count and affected incomplete indicators. Include preliminary M&IE in Personal.
   Recorded amounts may be anticipated; M&IE is an allowance, not actual spending.
   No DTS comparison controls. Final verification occurs in the office worksheet.
5. Export: primary voucher ZIP for the selected trip, including trips without
   receipts and M&IE-only trips. Explain expense count, referenced file count,
   attachment-bearing expense count and USD pending. Report unavailable blobs.
   Collapsed Other export formats contains standalone Excel/share and CSV.
   Separate collapsed Backup and restore; backup reminder opens that section.
6. Help: concise central topic index plus installation, updates/build details,
   backup/restore and privacy. Accessible question-mark help on each screen and
   trip management opens without unmounting or clearing unfinished work.

## Office exports

Use the shared report model for CSV, Excel and worksheet receipt numbering.
Keep existing export filenames and formats. XLSX remains dynamically loaded;
JSZip remains dynamically loaded and uses STORE. ZIP contains Start Here.html,
original formatted XLSX and available numbered JPG/PDF files. Both attachments
share a receipt number; second file has `-2`. Numbering is recalculated per export.

The worksheet retains selection, entered tracking, receipt preview, copy actions,
missing USD completion, M&IE, reconciliation, save/reopen HTML and final Excel.
Manual verification snapshots store displayed amounts separately from optional
numeric DTS values. Incomplete or mismatched rows cannot be verified; invalidate
confirmations when amounts change. Save and reset retain existing semantics.
Never invent DTS amounts from manual confirmations. Preserve metadata and paths.

Receipt upload uses actual extracted files selected or dragged from the receipts
folder into DTS. Do not restore the reverted direct browser drag-out experiment.
All worksheet instructions, illustrations, scripts and styles are self-contained;
no required network requests, fonts or CDNs, including saved working copies.

## Backup, updates and privacy

Whole-device JSON backup v2 covers all trips, expenses, segments and historical
DTS values; v1 backups still migrate. Attachments are intentionally excluded
at serialization and parse. Do not redesign the format. Restore replaces every
trip after explicit confirmation. Archive is reversible; deletion is not.

Preserve user-controlled updates (`prompt`): check at registration, foreground,
reconnection and every 15 minutes while visible/online. Help exposes build ID,
last check, manual check and reload after dismissal. Save work before reloading.
PWA must remain usable offline after readiness confirmation. Naming changes
must not alter manifest identity, scope, start URL or storage keys. Preserve logo.

## Shared help and public demonstration

Maintain reusable screen/topic instructions. Minimal hand-drawn black/white SVG
stick-figure cartoons explain concepts; actual fictional-data screenshots show
controls. Obtain user approval of three actual representative Entry/List/Export
cartoons before producing the remaining artwork. Help never interrupts users.

At /demo/, explain the app without requiring interaction: introduction, phone
screens, office handoff and real worksheet screenshot, install/privacy guidance.
Remove simulated phone forms and invented Review/Export screen and sample ZIP
buttons. Optional interactive worksheet uses fictional fixtures and production
calculations/runtime. Suppress file exports in this public example only. Never
read real trip storage. Deploy demo and app together under existing URLs.

## Release and validation

Use a dedicated integration branch and staged commits; no partial production
release. Follow [approved brief](docs/redesign-brief.md) and persistent
[checklist/decision log](docs/redesign-progress.md). Run unit/component tests,
lint, typecheck, production build and browser regressions including offline
worksheet/save/reopen/Excel/no-network, phone help draft preservation and public
example isolation. Preserve substantive financial/data compatibility assertions.
Publish the complete release only after artwork approval and integrated acceptance.
