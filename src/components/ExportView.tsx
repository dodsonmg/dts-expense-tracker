import { useEffect, useRef, useState } from 'react';
import { hasPhoto, isUsdPending, type DtsAccountExpected, type DtsExpected, type Expense, type MieSegment } from '../types';
import type { LastBackupInfo } from '../db';
import { buildCsv, csvFilename } from '../lib/csv';
import { buildXlsx, xlsxFilename, XLSX_MIME } from '../lib/xlsx';
import { buildReport } from '../lib/report';
import { buildReceiptZip, receiptFilename, zipFilename, ZIP_MIME, type ReceiptPhoto } from '../lib/zip';
import { backupFilename, BackupParseError, parseBackup, type Backup } from '../lib/backup';

interface Props {
  openBackup?: boolean;
  tripName: string;
  expenses: Expense[];
  segments: MieSegment[];
  expected: DtsExpected;
  accountExpected: DtsAccountExpected;
  onDownloadBackup: () => Promise<string>;
  onRestore: (backup: Backup) => void | Promise<void>;
  onLoadPhoto: (photoId: string) => Promise<Blob | null>;
  lastBackup: LastBackupInfo | null;
  onBackedUp: () => void;
}

function relativeDays(at: string): string {
  const days = Math.floor((Date.now() - Date.parse(at)) / 86_400_000);
  if (days <= 0) return 'today';
  if (days === 1) return 'yesterday';
  return `${days} days ago`;
}

// Export to email to self. A formatted .xlsx (reconciliation tables at the top)
// is primary; a plain CSV is kept as a lightweight fallback. Sharing uses the
// Web Share API (iOS shows Mail) with a download fallback.
export function ExportView({
  openBackup = false,
  tripName,
  expenses,
  segments,
  expected,
  accountExpected,
  onDownloadBackup,
  onRestore,
  onLoadPhoto,
  lastBackup,
  onBackedUp,
}: Props) {
  const [missingAttachments, setMissingAttachments] = useState(0);
  const [status, setStatus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [pendingRestore, setPendingRestore] = useState<Backup | null>(null);
  const [restoreError, setRestoreError] = useState<string | null>(null);
  const backupRef = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    if (openBackup && backupRef.current) {
      backupRef.current.open = true;
      backupRef.current.scrollIntoView?.({ block: 'start' });
    }
  }, [openBackup]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const empty = expenses.length === 0 && segments.length === 0;
  const receiptExpenseCount = expenses.filter(hasPhoto).length;
  const attachmentCount = expenses.reduce((n, e) => n + e.photoIds.filter(Boolean).length, 0);
  const pendingCount = expenses.filter(isUsdPending).length;

  async function shareBlob(blob: Blob, name: string, type: string) {
    const file = new File([blob], name, { type });
    const nav = navigator as Navigator & {
      canShare?: (data: ShareData) => boolean;
    };
    if (nav.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: name });
        setStatus('Shared.');
        return;
      } catch {
        // user cancelled or share failed — fall through to download
      }
    }
    downloadBlob(blob, name);
  }

  function downloadBlob(blob: Blob, name: string) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.click();
    URL.revokeObjectURL(url);
    setStatus(`Saved ${name}`);
  }

  async function makeXlsx(): Promise<{ blob: Blob; name: string }> {
    const buf = await buildXlsx(expenses, segments, expected, accountExpected);
    return {
      blob: new Blob([buf], { type: XLSX_MIME }),
      name: xlsxFilename(tripName),
    };
  }

  // The spreadsheet plus the receipts it references. Both come from the same
  // buildReport model, so the Receipt # column and receipt-NN.jpg/.pdf always
  // agree.
  async function makeZip(): Promise<{ blob: Blob; name: string }> {
    const buf = await buildXlsx(expenses, segments, expected, accountExpected);
    const report = buildReport(expenses, segments, expected, accountExpected);

    // report.expenses is a 1:1 map over `expenses`, so indexes line up. Each
    // attachment keeps the row's receipt number and gets its own suffix.
    const photos: ReceiptPhoto[] = [];
    let missing = 0;
    for (let i = 0; i < expenses.length; i++) {
      const receiptNo = report.expenses[i].receiptNo;
      if (receiptNo == null) continue;
      for (const [slot, photoId] of expenses[i].photoIds.entries()) {
        if (!photoId) continue;
        const blob = await onLoadPhoto(photoId);
        // A missing blob shouldn't sink the whole export — the sheet still has
        // the row, it just won't have evidence attached.
        if (blob) photos.push({ receiptNo, attachmentNo: slot + 1, blob });
        else missing++;
      }
    }

    setMissingAttachments(missing);
    const receipts: Record<number, string[]> = {};
    const highest = photos.reduce((max, p) => Math.max(max, p.receiptNo), 0);
    for (const p of photos) {
      (receipts[p.receiptNo] ??= []).push(receiptFilename(p.receiptNo, highest, p.blob.type, p.attachmentNo));
    }
    const { buildVoucherHtml } = await import('../voucher/html');
    const worksheet = buildVoucherHtml({ tripName, expenses, segments, expected, accountExpected, receipts });
    return {
      blob: await buildReceiptZip(buf, xlsxFilename(tripName), photos, worksheet),
      name: zipFilename(tripName),
    };
  }

  function makeCsv(): { blob: Blob; name: string } {
    const csv = buildCsv(expenses, segments, expected, accountExpected);
    return { blob: new Blob([csv], { type: 'text/csv' }), name: csvFilename(tripName) };
  }

  async function withBusy(fn: () => Promise<void>) {
    setBusy(true);
    setStatus(null);
    try {
      await fn();
    } catch {
      setStatus('Export failed. Try again.');
    } finally {
      setBusy(false);
    }
  }

  async function downloadBackupFile() {
    const json = await onDownloadBackup();
    downloadBlob(new Blob([json], { type: 'application/json' }), backupFilename());
    onBackedUp();
  }

  async function handleBackupFile(file: File) {
    setRestoreError(null);
    setPendingRestore(null);
    try {
      const text = await file.text();
      setPendingRestore(parseBackup(text));
    } catch (err) {
      setRestoreError(
        err instanceof BackupParseError
          ? err.message
          : 'Could not read that file.',
      );
    }
  }

  async function commitRestore() {
    if (!pendingRestore) return;
    // Not setStatus('Backup restored.') here — restoring reloads the active
    // trip's data, which unmounts this view while it's loading, discarding
    // any local status set right before that. App.tsx owns that
    // confirmation instead, in a banner that survives the remount.
    await onRestore(pendingRestore);
    onBackedUp();
    setPendingRestore(null);
  }

  function cancelRestore() {
    setPendingRestore(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  return (
    <div className="stack">
      <section className="card stack" aria-label="Voucher package">
        <h2>Export {tripName}</h2>
        <p>{expenses.length} expense{expenses.length === 1 ? '' : 's'} · {attachmentCount} referenced attachment{attachmentCount === 1 ? '' : 's'} across {receiptExpenseCount} expense{receiptExpenseCount === 1 ? '' : 's'}.</p>
        <p className={pendingCount ? 'warning small' : 'muted small'}>{pendingCount} expense{pendingCount === 1 ? '' : 's'} with USD pending{pendingCount ? ' — review these before handoff, or complete them in the worksheet.' : '.'}</p>
        <button type="button" className="btn btn--primary btn--big" disabled={empty || busy}
          onClick={() => withBusy(async () => { const { blob, name } = await makeZip(); await shareBlob(blob, name, ZIP_MIME); })}>
          ⇪ Export voucher worksheet &amp; receipts (.zip)
        </button>
        <p className="muted small">Includes <strong>Start Here.html</strong>, the original Excel workbook and available numbered receipt files matching the <strong>Receipt #</strong> column. Each expense can have two attachments. Unavailable files are reported after export.</p>
        <p className="muted small">Transfer the ZIP using an approved method. On your office computer, extract the entire ZIP and open Start Here.html in Edge or Chrome alongside DTS. Keep the receipts folder beside it. Enter expenses, attach the corresponding actual files from that folder, finalize M&amp;IE and verify totals. Save a working copy to keep progress. Worksheet changes do not synchronize back to your phone. The Excel workbook is a fallback if local HTML is blocked.</p>
      </section>
      <details className="card"><summary>Other export formats</summary><div className="stack secondary-controls">
      <button
        type="button"
        className="btn btn--primary btn--big"
        disabled={empty || busy}
        onClick={() =>
          withBusy(async () => {
            const { blob, name } = await makeXlsx();
            await shareBlob(blob, name, XLSX_MIME);
          })
        }
      >
        ⇪ Export &amp; share .xlsx
      </button>
      <button
        type="button"
        className="btn"
        disabled={empty || busy}
        onClick={() =>
          withBusy(async () => {
            const { blob, name } = await makeXlsx();
            downloadBlob(blob, name);
          })
        }
      >
        Download .xlsx
      </button>
      <button
        type="button"
        className="btn"
        disabled={empty || busy}
        onClick={() => {
          const { blob, name } = makeCsv();
          downloadBlob(blob, name);
        }}
      >
        Download CSV
      </button>

      </div></details>

      {missingAttachments > 0 && <p role="alert">{missingAttachments} referenced attachment{missingAttachments === 1 ? ' was' : 's were'} unavailable and omitted from the ZIP. Check the original files before handoff.</p>}
      {busy && <p className="muted small">Building export…</p>}
      {empty && <p className="muted">Nothing to export yet.</p>}
      {status && !busy && <p className="muted small">{status}</p>}

      <details className="card" ref={backupRef}><summary>Backup and restore</summary><div className="stack secondary-controls">
        <p className="muted small">
          A JSON backup of <strong>every trip on this device</strong> (all
          expenses, M&amp;IE segments, and DTS totals) as a single JSON file —
          for moving to a new device. Receipt photos and PDFs are excluded; preserve them separately or in the voucher ZIP. This is separate from the office voucher package. Restoring{' '}
          <strong>replaces</strong> every trip currently on this device.
        </p>

        <p className="muted small">
          Last backup: {lastBackup ? relativeDays(lastBackup.at) : 'never'}
        </p>

        <button type="button" className="btn" onClick={() => void downloadBackupFile()}>
          Download backup (JSON)
        </button>

        <button
          type="button"
          className="btn"
          onClick={() => fileInputRef.current?.click()}
        >
          Restore from backup…
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="application/json,.json"
          className="visually-hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void handleBackupFile(file);
          }}
        />

        {restoreError && <p className="muted small">{restoreError}</p>}

        {pendingRestore && (
          <div className="card stack">
            <p>
              This will <strong>replace every trip on this device</strong> with
              the backup: {pendingRestore.trips.length} trip
              {pendingRestore.trips.length === 1 ? '' : 's'} —{' '}
              {pendingRestore.trips
                .map((t) => `"${t.name}" (${t.expenses.length} expenses)`)
                .join(', ')}
              {pendingRestore.exportedAt
                ? ` — backed up ${new Date(pendingRestore.exportedAt).toLocaleString()}`
                : ''}
              .
            </p>
            <button
              type="button"
              className="btn btn--danger"
              onClick={() => void commitRestore()}
            >
              Replace all data
            </button>
            <button type="button" className="btn" onClick={cancelRestore}>
              Cancel
            </button>
          </div>
        )}
      </div></details>
    </div>
  );
}
