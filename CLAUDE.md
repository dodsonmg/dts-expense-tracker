# DTS Expense App

Offline-first PWA to prepare, collect and organize travel expenses on a phone,
then hand off a voucher ZIP for manual DTS entry and reconciliation at the office.
No backend, accounts or sync. See SPEC.md before non-trivial changes and
`docs/redesign-progress.md` for coordinated-release status.

## Commands

```bash
npm install
npm run dev        # Vite dev server
npm run build      # tsc -b + vite build → dist/
npm run preview    # serve the production build (test the PWA/offline here)
npm run typecheck  # tsc -b --noEmit
npm run gen-icons  # regenerate the app icon (hedgehog) in public/
npm run lint       # eslint .
npm test           # vitest run
```

## Stack

- **Vite + React 19 + TypeScript** (strict).
- **localForage** over IndexedDB for persistence (`src/db.ts`).
- **vite-plugin-pwa** (`registerType: 'prompt'`) for install + offline.
- CSV export is hand-rolled, no dependency (`src/lib/csv.ts`).

## Architecture

- `src/types.ts` — domain types + the fixed `CATEGORIES` list/order, plus
  `isUsdPending`, `isEntered`, `hasPhoto`. Also `Trip`
  (id/name/createdAt/`archived`) and `TripBackup` (a `Trip` plus its full
  data — the unit whole-device backup and bulk restore operate on). Single
  source of truth for the data model.
- `src/db.ts` — IndexedDB load/save, one localforage instance. Per-trip data
  (expenses/segments/DTS totals) lives under `trip:<id>:<field>`-prefixed
  keys, not one instance per trip (no registry to enumerate those). Also owns
  the `trips` list + `activeTripId` keys and `ensureInitialized()` — an
  idempotent migration that runs once: if no trip list exists yet, it wraps
  whatever the pre-multi-trip flat keys contain (empty for a fresh install,
  real data for an upgrading user) into one synthetic trip. Those legacy flat
  keys are never deleted (cheap safety net) and never read again afterward.
  Also owns the `lastBackup` key (`LastBackupInfo`: `{ at, expenseCount }`),
  the baseline the backup nudge compares against — additive, no migration.
  Receipt photos get one key each (`trip:<id>:photo:<photoId>`) via
  `savePhoto`/`loadPhoto`/`deletePhoto` — the only variable-count keys, so
  `deleteTripStorage` sweeps them with a `store.keys()` prefix scan rather
  than naming them. Callers pass and receive `Blob`s, but the stored value is
  `{ type, bytes: ArrayBuffer }`: `ArrayBuffer` is a structured-clone
  primitive every implementation handles, whereas Blob-in-IndexedDB is
  patchier (iOS Safari historically dropped them — localforage ships a
  workaround) and `fake-indexeddb` clones a Blob to `{}`, which would leave
  this path untestable.
- `src/useTrips.ts` — owns the trip list, active trip id, and
  create/rename/delete/select/`setArchived`. A device always has ≥1 trip —
  `deleteTrip` is a no-op if it's the last one, regardless of archived
  status. `restoreFromBackup` writes every trip's data from a whole-device
  backup and bumps `reloadEpoch` (see below).
- `src/useTripData.ts` — one trip's data: `useTripData(tripId, reloadEpoch)`.
  Reloads when `tripId` changes (switching trips) or `reloadEpoch` changes (a
  restore preserves trip ids, so `activeTripId` may not change — the epoch
  forces a re-fetch anyway). `App` composes both hooks and passes slices
  down; components are otherwise presentational. `addExpense` **returns the
  new id** so a caller can attach a photo to a row it just created (see
  invariant 13). `attachPhoto`/`removePhoto`/`getPhoto` own the photo-blob
  side effects, and `deleteExpense` sweeps the deleted row's blobs. That IO
  deliberately sits *outside* the `setExpenses` updater — React re-invokes
  updaters in Strict Mode to catch impurity, which would double-fire the
  writes.
- `src/useAllTripsData.ts` — read-only, cross-trip counterpart to
  `useTripData`: loads every given trip's expenses (keyed by trip id), used
  only for the backup nudge's edit count. Never persists. `App` patches in
  the active trip's live edits via `setExpensesForTrip` so the count doesn't
  go stale between trip switches, without an extra IndexedDB read.
- `src/useBackupNudge.ts` — nudges toward a backup only once both a day and
  an edit-count threshold since the last one are crossed (`useAllTripsData`'s
  total expense count vs. `db.ts`'s `lastBackup` baseline); `dismiss()` is
  session-only, `markBackedUp()` resets both baselines. Called after both a
  successful backup download and a successful restore (`ExportView`).
- `src/lib/` — pure functions, no React:
  - `id.ts` — shared `newId()` (used by both trip hooks).
  - `mie.ts` — M&IE per-diem math.
  - `mileage.ts` — MILEAGE calculator: `mileageAmountUsd` (miles * rate,
    rounded to cents) and `describeMileage` (display string, unrounded to 3dp
    since GSA/DTS rates are sometimes $0.xx5/mile).
  - `totals.ts` — by-category and by-account totals.
  - `reconcile.ts` — compares app totals against DTS-entered totals (USD).
  - `report.ts` — one structured export model consumed by both exporters, so
    CSV and XLSX never drift.
  - `csv.ts` — CSV export document.
  - `zip.ts` — the receipts bundle (`.xlsx` + numbered receipt files, `.jpg`
    or `.pdf` per attachment) for the office's DTS evidence step. Pure: blobs
    are passed in already fetched, it never touches IndexedDB. JSZip is
    dynamically imported (same convention as ExcelJS).
  - `xlsx.ts` — formatted `.xlsx` (ExcelJS, dynamically imported to stay out of
    the main bundle).
  - `backup.ts` — whole-**device** JSON backup/restore (`BACKUP_VERSION = 2`):
    `buildBackup(trips: TripBackup[])`, `parseBackup` (structural validation,
    throws `BackupParseError` with a user-presentable message on anything
    malformed; migrates an older v1 single-flat-trip backup into one
    synthetic trip named "Restored trip"). Distinct from `csv.ts`/`xlsx.ts`,
    which are lossy per-trip office-facing views — this round-trips every
    trip's data.
  - `format.ts` — currency + date helpers, plus `slugify` (trip name → safe
    filename fragment, used by `csv.ts`/`xlsx.ts`'s filename generators).
  - `photo.ts` — receipt attachment prep before storage. `compressImage`
    downscales/re-encodes an image (plus the pure `targetDimensions`), using
    `createImageBitmap(..., { imageOrientation: 'from-image' })` so an
    iPhone's EXIF rotation is applied rather than baked in sideways. A PDF
    can't go through that path (`createImageBitmap` rejects non-image
    input) and has no legible-downscale equivalent, so `prepareAttachment` —
    the entry point `PhotoField` calls — stores a PDF as-is, gated only by a
    `MAX_PDF_BYTES` (10 MB) size cap (`AttachmentTooLargeError` if over).
    Only `targetDimensions` and `prepareAttachment`'s PDF branch are
    unit-testable — jsdom has no `<canvas>`, so `compressImage`'s draw/encode
    path needs `verifier-gui` or a device; component tests `vi.mock` this
    module rather than faking a canvas.
  - `pwaRegister.ts` — re-exports `useRegisterSW` from
    `virtual:pwa-register/react`. Exists purely so tests can `vi.mock` a real
    file path; the virtual specifier itself can't be resolved under
    `vitest.config.ts` (no `VitePWA` plugin there), so mocking it directly
    fails at Vite's import-analysis step before `vi.mock` ever applies.
- `src/components/` — one file per screen: `EntryForm`, `ExpenseList`,
  `MieView`, `TotalsView`, `ExportView`, `HelpView` (central shared topic index, no live-trip props), plus
  `TripSwitcher` (mounted in the header, not a tab — reachable from every
  screen; also the archive/unarchive control, with a "Show archived" toggle
  for its default-hidden rows), `UpdateToast`, `BackupNudgeToast`, plus
  `PhotoField` (the receipt attachment picker shared by `EntryForm` and
  `EditRow` — owns compression/size-checking and the preview, rendering an
  `<img>` thumbnail for a photo or a filename+icon chip for a PDF; the caller
  owns where the blob goes) and `PhotoLightbox` (full-screen view, opened
  from a list row's photo badge — an `<img>` for a photo, a native `<embed>`
  for a PDF).
  `App.tsx` is the tab shell; it also mounts `UpdateToast` and
  `BackupNudgeToast` (see below).

## Domain invariants — get these wrong and the tool is misleading

Note on naming: "GBP" below refers to the internal field/type (`amount_gbp`,
`Currency = 'GBP' | 'USD'`) — the model still only distinguishes one non-USD
currency from USD, it's just not assumed to be pounds. The UI never shows the
literal word "GBP"; it displays that field via `FOREIGN_SYMBOL` (`£€¥`,
`lib/format.ts`) so travelers to non-UK destinations aren't misled into
thinking the field is pounds-only. See the shared foreign-transactions help topic.

1. **Currencies are never summed together.** GBP (displayed as `£€¥`) and USD
   stay separate; there is no conversion. The CSV export keeps both; the
   phone Totals screen is a recorded USD summary; final reconciliation is in the office worksheet.
2. **M&IE is computed, USD only, and always Personal.** It comes from the
   per-diem calculator (`mieTotalUsd`), never from itemized rows. It feeds the
   `M&IE` category row (USD) and the Personal account bucket (USD) — never GTCC,
   never GBP.
3. **Category set is fixed, in fixed order.** Itemized entry excludes `M&IE`
   (`ITEMIZED_CATEGORIES`); totals still show the `M&IE` row.
4. **"USD pending"** = has a GBP amount but no USD amount (charge hasn't landed
   on the card yet). Surfaced as a list filter and a CSV flag. A category/account
   total fed by any USD-pending expense is **"USD incomplete"** — the DTS
   comparison for that row is premature. This is distinct from (and takes visual
   precedence over) a **mismatch**: an incomplete total isn't a reliable signal
   yet, mismatch or not. See `usdPendingCountsByCategory`/`...ByAccount`
   (`totals.ts`), `ReportCategoryRow.usdPendingCount`/`ReportAccountRow.usdPendingCount`.
5. **Amounts are optional** but an expense needs at least one of GBP/USD to save.
6. **Date defaults to today, freely editable** (e.g. foreign-transaction fees
   are dated to the purchase day even though they post later).
7. **`entered` is reconciliation metadata, not money.** It tracks whether an
   expense has been keyed into DTS; it never affects any total. New rows default
   to `false`; legacy rows without the field are normalized to `false` on load
   (`db.ts`). Read it via `isEntered` (defensive against `undefined`). Only the office worksheet exposes entry tracking. Preserve this field on phone edits (omit it from the patch); export it in CSV, Excel and worksheet.
8. **DTS reconciliation is USD-only** (DTS reports USD). `DtsExpected` (per
   category) and `DtsAccountExpected` (`gtcc`/`personal` reimbursement, plus
   `total` — the all-expenses grand total shown above the GTCC/Personal split,
   reconciled independently of it via `reconcileAccountTotal`) hold the USD
   totals the user reads off DTS; null/absent = unchecked. `reconcileCategories`
   and `reconcileAccounts` compare the app's USD totals at cent precision
   (sub-half-cent gap = match/float noise, larger = mismatch). It's input, not
   truth: it never alters the computed totals. GBP receipts are matched to USD
   entries at the expense level (the List), not here.
9. **MILEAGE stays itemized — it is not M&IE.** DTS shows each mileage leg as
   its own line, so (unlike M&IE's single computed total) each leg must remain
   an individually comparable `Expense` row. The Entry/List forms default the
   plain USD field to a **miles × rate calculator** when `MILEAGE` is selected
   (`Expense.miles`/`.rate`, USD/mile); `amount_usd` is derived at entry/edit
   time via `mileageAmountUsd` but is an ordinary field afterward — editing it
   directly doesn't require touching miles/rate. A link toggle
   (`mileageManual` state) switches to plain GBP/USD entry and back — manual
   entry must stay available (issue #8), the calculator is a default, not a
   replacement. `EditRow` picks its initial mode from the row's data: has
   `miles` → calculator, `miles == null` → manual (covers legacy rows too).
   `miles`/`rate` are plain optional-by-convention fields on `Expense`
   (nullable, like `amount_gbp`/`amount_usd`), not type-enforced to MILEAGE
   only. GBP is forced null only while the calculator is active (no receipt
   currency concept for a computed mileage allowance); the GTCC/personal
   toggle stays, unlike M&IE.
10. **Backup restore is replace-only, never a merge, and it's whole-device.**
    `DtsExpected`/`DtsAccountExpected` are per-category/account singletons
    with no sensible merge rule (which number wins?), so restoring a backup
    always replaces every trip on the device — same mental model as restoring
    a phone from a backup. It is not scoped to the active trip: a backup
    (`lib/backup.ts`'s `Backup.trips`) is every trip's data, and
    `useTrips.restoreFromBackup` is the only way to bulk-replace the trip
    list; `ExportView` gates it behind a confirmation card summarizing every
    trip being replaced before calling it, since it's otherwise irreversible.
11. **A device always has at least one trip.** `useTrips.deleteTrip` is a
    no-op if it's the last remaining trip — there's no "no trip" empty state
    to design for anywhere else in the app. A fresh install or an upgrading
    single-trip user both get exactly one trip via `db.ts`'s
    `ensureInitialized`, auto-created/migrated with no naming prompt.
12. **Archiving a trip never deletes its data.** `Trip.archived` just hides
    it from `TripSwitcher`'s default list — it stays reachable via "Show
    archived," remains fully usable if it's the active trip, and is
    orthogonal to `deleteTrip`'s "at least one trip" invariant (which counts
    all trips regardless of archived status). `useTrips.setArchived(id,
    archived)` is the only place that mutates it; archiving the active trip
    falls back to another visible trip if one exists. `archived` round-trips
    through whole-device backup/restore like every other `Trip` field (see
    invariant 10) — `lib/backup.ts`'s `parseBackup` and
    `useTrips.restoreFromBackup` both carry it through explicitly rather than
    dropping it, since both reconstruct `Trip` objects field-by-field instead
    of trusting the parsed JSON shape.
13. **Receipt photos are device-local and never in a backup** — the one
    per-trip field invariant 10's "restore replaces everything" promise does
    *not* cover. Despite the name, an "attachment" here can be a photo or a
    PDF (issue #39) — the storage layer (`db.ts`'s `savePhoto`/`loadPhoto`)
    is MIME-agnostic and keeps the `photo`-prefixed naming regardless of
    kind; only `lib/photo.ts` (compress vs. size-cap-and-pass-through) and
    the `PhotoField`/`PhotoLightbox` rendering branch on the blob's MIME
    type. `Expense.photoIds` holds ids; the bytes live under their own
    `trip:<id>:photo:<photoId>` keys (`db.ts`), never inline in the expenses
    array, so editing any other field doesn't re-serialize photo data (
    `saveExpenses` writes the whole array at once) and vice versa. Backups
    strip them at **both** ends: `useTrips.loadAllTripsData` zeroes `photoIds`
    on the way out, `lib/backup.ts`'s `parseBackup` zeroes them again on the
    way in — so a restored id can never dangle against a blob that only ever
    existed on another device. **This is intentional per the user's explicit
    preference: never include attachments in device backups or flag their
    exclusion as a missing feature in audits unless the user changes this
    requirement.** Blobs are swept when their expense is deleted
    (`useTripData.deleteExpense`), when replaced or removed (`attachPhoto` /
    `removePhoto`), and when the whole trip is deleted
    (`deleteTripStorage`'s prefix scan). Read whether a row has an attachment
    via `hasPhoto` (defensive against legacy rows, like
    `isEntered`). Expenses support up to two attachment slots in `photoIds`;
    empty slots stay empty so the second document remains associated with its
    own picker. Both attachments share one spreadsheet receipt number, while
    the second file gets a `-2` suffix in the ZIP. This needs no migration.

## Export contract

`buildCsv` emits one file: `EXPENSES` rows (with `usd_pending`,
`entered_in_dts`, `miles`/`rate` — MILEAGE-only, blank elsewhere — and
`receipt_no` columns), then `M&IE SEGMENTS`, then `TOTALS BY CATEGORY`,
then `TOTALS BY ACCOUNT` (a `Total` row — GTCC + Personal, reconciled
independently via `reconcileAccountTotal` — first, then `GTCC`/`Personal`).
The two totals blocks carry the DTS comparison
(`dts_usd`, `delta_usd`, `status` where status is `MISMATCH` / `ok` / blank) and
a `usd_incomplete` (`yes`/blank) flag, so the emailed sheet works as the
office's reconciliation view. Money cells are plain 2-dp numbers (or blank) —
no currency glyphs — because the office workstation reconciles the sheet
numerically against DTS.

The formatted `.xlsx` (`buildXlsx`, ExcelJS) renders from the same `report.ts`
model: a **Reconcile** sheet with the by-category and by-account tables at the
top (mismatch rows red, USD-incomplete rows yellow — incomplete wins when
both apply), then **Expenses** (raw rows, USD-pending rows yellow, Miles/Rate
and Receipt # columns before Note) and **M&IE** sheets. Both exporters must
render from `buildReport` so they never diverge.
ExcelJS is dynamically imported; keep it out of any statically-loaded module. The export must stay
usable as a standalone spreadsheet (it's the reconciliation view at the office,
where phones are banned).

A third export bundles the files for the office's evidence step
(`lib/zip.ts`, `buildReceiptZip`): the same `.xlsx` at the zip root plus
`receipts/receipt-NN.jpg` (or `.pdf`) for the first attachment and
`receipt-NN-2.jpg` (or `.pdf`) for the second. Both files share the
`ReportExpenseRow.receiptNo` printed in the sheet's `Receipt #` column. The
extension comes from the blob's MIME type at zip-build time (`receiptFilename`)
and is never stored. `receiptNo` is assigned in `buildReport` (sequential
across expenses with attachments, `null` otherwise) so the sheet and the
filenames can't disagree, and is **recomputed per export, never persisted**.
Names are zero-padded to the widest number so they sort naturally in Finder.
JSZip is dynamically imported like ExcelJS, and the archive uses `STORE`.
`ExportView` makes ZIP primary for any nonempty trip, including M&IE-only trips and trips without attachments. It distinguishes referenced file count from expenses with files and reports unavailable blobs omitted from the ZIP. Secondary Excel/CSV and backup/restore are collapsed; the backup reminder opens the latter on every request.

## PWA behavior

 `registerType: 'prompt'` keeps updates waiting until the user chooses Reload.
 `UpdateToast` registers once, checks on registration, foreground, reconnection,
 and every 15 minutes while visible and online. Help shows the deployment commit,
 last successful check, manual check, and a reload option after dismissal. `BackupNudgeToast`
(mirroring `UpdateToast`'s mount point/styling, mounted just below it) nudges
toward the Export tab's backup panel once `useBackupNudge` crosses both its
day and edit-count thresholds since the last backup or restore — also
dismissible, no auto-hide, session-only dismissal (reappears next load if
still overdue). `HelpView` is the central screen/topic index with installation, updates, privacy and data guidance. Keep shared topic content consistent with the domain invariants.

## Deployment

Static host with HTTPS (GitHub Pages or Netlify). `vite.config.ts` `base`
defaults to `/dts-expense-tracker/` for GitHub Pages; set `VITE_BASE=/` for a
root deploy (Netlify/custom domain). The PWA must work offline after first load.

The app icon (a hedgehog) is generated by `npm run gen-icons`
(`scripts/gen-icons.mjs`): a hand-authored SVG, rasterized at each manifest
size with Playwright/headless Chromium (already a devDependency for the
`verifier-gui` skill) since there's no dependency-free way to rasterize
arbitrary vector art. Run `npx playwright install chromium` once per machine
first. The maskable variant (`pwa-512x512-maskable.png`) is a **separate**
asset from the "any" icons — its artwork is shrunk into a safe zone since OS
icon masks clip anything near the edges; never point `purpose: 'maskable'` at
the same file as a plain icon.

## Current workflow and release

Phone List has no DTS entry toggles, entered styling/filter or editor field.
Phone Totals uses existing calculations for recorded USD grand total, accounts,
categories, pending counts and incomplete indicators. M&IE is optional and
preliminary on the phone. Do not restore phone reconciliation controls.

The data model, legacy migrations, PWA identity, storage keys, historical DTS
values and entered flags remain compatible. The simplification removes controls,
not data. Financial reconciliation tests remain in lib and worksheet coverage.

`src/help/topics.ts` is the shared instructional source for phone, public overview
and office help. `HelpProvider` keeps underlying screens mounted while a native
modal provides focus containment, Escape and focus return. Do not implement help
by switching tabs. `scripts/gen-help-cartoons.mjs` produces public SVGs and the
embedded `src/help/cartoons.ts`; edit the generator and regenerate both. The user
approved the three representative Entry/List/Export drafts in this session.
Real screenshots use fictional data and are generated by `scripts/capture-help.mjs`.

Office help uses inline SVG/text/styles in the bundled worksheet runtime. Saved
HTML copies retain help; remove any open help dialog from the saved DOM before
serializing. No required CDN, image, font or script requests. Receipt paths remain
relative to the extracted folder. Never reintroduce the reverted direct browser
receipt drag-out experiment: select or drag actual files from the receipts folder.

`buildVoucherHtml(data, {publicExample:true})` is only for the optional public
worksheet and suppresses file-save/export/reset actions there. Production defaults
retain all actions. Do not let the public example read real trip storage. The
/demo/ page is an explanatory overview with actual screenshots, not simulated
phone forms or an invented review/export screen. Deep help links use #help-topic.

Keep the existing manual verification snapshots: optional numeric DTS values,
separate confirmation amounts, invalidation after financial changes, pending/
mismatch exclusion and truthful final Excel status. Preserve the original Excel
fallback in every real voucher ZIP.

Run `npm test`, lint, typecheck, build, `npm run test:voucher-browser` and
`npm run test:app-browser`; both browser regressions are required in CI. The
app browser regression serves dist on port 5184 and tests the actual built PWA.
See docs/acceptance.md for iPhone and workplace-browser checks. macOS sandbox
restrictions may require authorized execution of Chromium outside the sandbox.

No partially completed production deployment. Finish the integration branch,
open the coordinated release PR, verify required CI and publish app/demo together.
