# DTS Expense App

A small independent, offline-first PWA for recording official travel expenses
and organizing receipts before manually completing a voucher in the Defense
Travel System (DTS). No backend, accounts, automatic transmission or sync.
The app does not connect to DTS, submit vouchers or approve vouchers.

- [Open DTS Expense App](https://dodsonmg.github.io/dts-expense-tracker/)
- [Overview and fictional example](https://dodsonmg.github.io/dts-expense-tracker/demo/)
- [Product specification](SPEC.md)
- [Release checklist and decision log](docs/redesign-progress.md)

## Part I — On your phone

Before departure, create a trip and manually enter anticipated flights, rental
cars and hotels from DTS. During travel, update those expenses as actual amounts
become known; record additional expenses and attach evidence. Avoid duplicates.

- **Entry:** date, category, GTCC/Personal payment, foreign receipt amount and
  actual USD amount, vendor/reference note and up to two supporting files.
  The £€¥ field is generic, not a converter. Leave USD blank until a foreign
  charge posts, then edit the same expense on List and add card evidence.
- **Attachments:** photos, PDFs and pasted screenshots on supported browsers;
  add, replace, remove and preview. Images are compressed to 1600px maximum
  edge; PDFs are preserved unchanged with a 10 MB cap. Attach the second file
  later if needed. Separate lodging room rate and taxes where appropriate.
- **List:** newest first, USD-pending filter, editing, attachment markers and
  previews, mileage details. Entry tracking belongs to the office worksheet.
- **M&IE:** optional preliminary full/partial-day calculator with multiple
  locations. USD only, always Personal. You can leave it until the office.
- **Mileage:** each leg is itemized; miles × applicable USD/mile rate or manual
  amount entry. Do not confuse mileage with the M&IE allowance.
- **Totals:** recorded USD grand total, GTCC/Personal and categories. Pending
  USD makes affected totals incomplete. Anticipated amounts and preliminary
  M&IE may be included; these are not necessarily actual spending to date.
  Foreign currencies are never combined or converted.
- **Export:** voucher ZIP is the primary handoff. Standalone Excel and CSV are
  under Other export formats. Backup and restore is a separate section.
- **Help:** each screen and trip management has a question mark that preserves
  unfinished work, including staged attachments. The central Help index covers
  all phone/office topics, installation, updates, privacy and data care.

Trips support selection, rename, archive/unarchive and confirmed deletion.
Archiving hides without deleting. At least one trip must remain.

## Part II — At your office computer

Review outstanding USD and referenced attachments, export the voucher ZIP and
transfer it using an approved method. ZIP works without attachments or M&IE.
It contains **Start Here.html**, the original formatted Excel workbook and
available numbered receipt files. Missing files are reported after export.

1. Extract the whole ZIP. Open Start Here.html in Edge or Chrome alongside DTS,
   keeping the receipts folder beside it. No network or installation is required.
2. Select expenses, copy amounts/notes if useful and enter them manually in DTS.
   Identify and preview the evidence, then select or drag the actual corresponding
   files from the extracted receipts folder into DTS. The worksheet has no direct
   receipt drag-out control.
3. Mark entries complete, resolve originally missing USD and add/correct M&IE.
4. Compare categories, GTCC, Personal and grand total against DTS. Use Verified
   checkboxes after comparison or optional numeric DTS inputs for differences.
   Incomplete USD or mismatches cannot be verified. Changed amounts invalidate
   affected manual confirmations without inventing numeric DTS values.
5. Save worksheet downloads a new HTML working copy. Place it beside receipts,
   reopen it to verify persistence, and optionally export final Excel. Help and
   illustrations remain fully offline in saved copies.

Changes never synchronize back to the phone. Preserve the original ZIP. If
workplace controls block local interactive HTML, use the original Excel workbook
and extracted receipts instead.

Both attachments share the worksheet Receipt #; the second filename includes
`-2`, for example `receipt-01.jpg` and `receipt-01-2.pdf`. Numbering is assigned
per export by the same report model used by Excel and CSV.

## Installation, updates and data care

On iPhone, open in Safari → Share → Add to Home Screen → Add. On Android,
open in Chrome → ⋮ → Install app or Add to Home screen. Open online before
travel and wait for **Ready to work offline**. All app help is precached.

Updates wait for your choice to Reload. Help shows the build ID, last successful
check and Check for updates; the app also checks on opening, foreground,
reconnection and periodically while visible/online. Save unfinished work before
reloading. Dismissed updates remain available in Help.

All data lives locally in IndexedDB. Exports and backups are your responsibility;
use approved storage and transfer methods. Clearing browser data or losing the
device can remove local records. Whole-device JSON backup v2 covers every trip,
expenses, M&IE and historical DTS values, but **intentionally excludes all receipt
attachments**. Preserve files separately or in voucher ZIPs. Restore replaces all
trips after confirmation; older supported v1 backups migrate. Voucher ZIPs and
whole-device JSON backups serve different purposes.

Existing stored DTS totals and entered flags are preserved and exported for
historical trips, even though phone reconciliation controls have been removed.
Storage keys, PWA identity, published URLs and backup format are unchanged.

## Development

React 19, TypeScript strict, Vite, localForage/IndexedDB, vite-plugin-pwa,
ExcelJS and JSZip. Excel and ZIP code is dynamically loaded; the exported HTML
bundles its Excel runtime to work without network access. No new runtime service.

```sh
npm ci
npm run dev             # http://localhost:5173/dts-expense-tracker/
npm test                # calculations, persistence, components, export compatibility
npm run lint
npm run typecheck
npm run build
npx playwright install chromium
npm run test:voucher-browser  # extracted file offline, save/reopen, help, final Excel
npm run test:app-browser      # built PWA, offline ZIP/help, mobile drafts, public example
npm run preview              # production PWA/offline testing
```

Browser checks accept `CHROMIUM_PATH`. The app browser regression starts its own
preview server on port 5184. On sandboxed macOS, Chromium may require authorized
execution outside the sandbox; failures to launch are environmental constraints,
not skipped acceptance checks.

Useful scripts: `npm run coverage`, `npm run test:watch`, `npm run gen-icons`
(preserves the receipt-holding hedgehog), `npm run gen:help` (SVGs plus generated
embedded artwork module), `npm run capture:help` (with dev server on port 5183).
The capture script uses only fictional fixtures in an isolated browser context.

## Structure

- `src/types.ts`, `db.ts`, `useTrips.ts`, `useTripData.ts`: compatible domain,
  trip management, per-trip persistence and attachment storage.
- `src/lib/`: shared calculations, reconciliation, report, CSV, XLSX, ZIP,
  attachment preparation and whole-device backup.
- `src/components/`: phone screens and shared attachment/update/backup controls.
- `src/help/`: shared topic content, mounted contextual help, embedded worksheet
  help and generated SVG source strings. `public/help/` contains matching SVGs
  and actual-interface screenshots with fictional data.
- `src/voucher/`: self-contained office model, generation and runtime.
- `demo/`: overview and optional production worksheet, with no trip-storage imports.
- `scripts/verify-voucher.mjs`, `verify-app.mjs`: real-browser acceptance checks.

## Release

CI requires lint, typecheck, tests, production build and both browser regressions.
GitHub Pages publishes the app and /demo/ together when main is updated. Work on
an integration branch until coordinated acceptance passes. See the persistent
[release checklist](docs/redesign-progress.md) and [manual acceptance guide](docs/acceptance.md).

Vite base remains `/dts-expense-tracker/`; `VITE_BASE=/ npm run build` supports
root hosting without renaming the repository or changing data keys.
