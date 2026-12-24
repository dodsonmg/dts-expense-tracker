import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ExportView } from './ExportView';
import type { Expense, TripBackup } from '../types';
import { buildBackup } from '../lib/backup';
import JSZip from 'jszip';

const exp = (over: Partial<Expense> = {}): Expense => ({
  id: 'e',
  date: '2026-07-01',
  category: 'LODGING',
  amount_gbp: null,
  amount_usd: 10,
  payment: 'GTCC',
  note: '',
  entered: false,
  miles: null,
  rate: null,
  photoIds: [],
  ...over,
});

const noAccounts = { gtcc: null, personal: null, total: null };

const tripBackup = (over: Partial<TripBackup> = {}): TripBackup => ({
  id: 't1',
  name: 'London Aug 2026',
  createdAt: '2026-08-01',
  expenses: [exp()],
  segments: [],
  dtsExpected: {},
  dtsAccountExpected: noAccounts,
  ...over,
});

describe('ExportView', () => {
  it('offers ZIP as primary with collapsed standalone .xlsx and CSV exports', () => {
    render(
      <ExportView
        onLoadPhoto={vi.fn().mockResolvedValue(null)}
        tripName="London Aug 2026"
        expenses={[exp()]}
        segments={[]}
        expected={{}}
        accountExpected={noAccounts}
        onDownloadBackup={vi.fn()}
        onRestore={vi.fn()}
        lastBackup={null}
        onBackedUp={vi.fn()}
      />,
    );
    fireEvent.click(screen.getByText('Other export formats'));
    expect(
      screen.getByRole('button', { name: /export & share \.xlsx/i }),
    ).toBeEnabled();
    expect(
      screen.getByRole('button', { name: /download \.xlsx/i }),
    ).toBeEnabled();
    expect(screen.getByRole('button', { name: /download csv/i })).toBeEnabled();
  });

  it('disables export when there is nothing to export', () => {
    render(
      <ExportView
        onLoadPhoto={vi.fn().mockResolvedValue(null)}
        tripName="London Aug 2026"
        expenses={[]}
        segments={[]}
        expected={{}}
        accountExpected={noAccounts}
        onDownloadBackup={vi.fn()}
        onRestore={vi.fn()}
        lastBackup={null}
        onBackedUp={vi.fn()}
      />,
    );
    expect(
      screen.getByRole('button', { name: /receipts \(\.zip\)/i }),
    ).toBeDisabled();
    expect(screen.getByText(/nothing to export yet/i)).toBeInTheDocument();
  });

  it('parses a chosen multi-trip backup and asks for confirmation before restoring', async () => {
    const onRestore = vi.fn();
    const onBackedUp = vi.fn();
    render(
      <ExportView
        onLoadPhoto={vi.fn().mockResolvedValue(null)}
        tripName="London Aug 2026"
        expenses={[]}
        segments={[]}
        expected={{}}
        accountExpected={noAccounts}
        onDownloadBackup={vi.fn()}
        onRestore={onRestore}
        lastBackup={null}
        onBackedUp={onBackedUp}
      />,
    );

    fireEvent.click(screen.getByText('Backup and restore'));
    const trips = [tripBackup(), tripBackup({ id: 't2', name: 'Ramstein Sep 2026', expenses: [] })];
    const json = buildBackup(trips);
    const file = new File([json], 'dts-backup-2026-07-01.json', {
      type: 'application/json',
    });
    const input = document.querySelector(
      'input[type="file"]',
    ) as HTMLInputElement;
    fireEvent.change(input, { target: { files: [file] } });

    await waitFor(() =>
      expect(screen.getByText(/2 trips/)).toBeInTheDocument(),
    );
    expect(screen.getByText(/London Aug 2026.*1 expenses/)).toBeInTheDocument();
    expect(screen.getByText(/Ramstein Sep 2026.*0 expenses/)).toBeInTheDocument();
    expect(onRestore).not.toHaveBeenCalled();
    expect(onBackedUp).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: /replace all data/i }));
    expect(onRestore).toHaveBeenCalledWith(
      expect.objectContaining({ trips }),
    );
    await waitFor(() => expect(onBackedUp).toHaveBeenCalled());
  });

  it('shows an error and does not offer to restore an invalid file', async () => {
    const onRestore = vi.fn();
    render(
      <ExportView
        onLoadPhoto={vi.fn().mockResolvedValue(null)}
        tripName="London Aug 2026"
        expenses={[]}
        segments={[]}
        expected={{}}
        accountExpected={noAccounts}
        onDownloadBackup={vi.fn()}
        onRestore={onRestore}
        lastBackup={null}
        onBackedUp={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByText('Backup and restore'));
    const file = new File(['not json'], 'bad.json', {
      type: 'application/json',
    });
    const input = document.querySelector(
      'input[type="file"]',
    ) as HTMLInputElement;
    fireEvent.change(input, { target: { files: [file] } });

    await waitFor(() =>
      expect(screen.getByText(/not a valid json file/i)).toBeInTheDocument(),
    );
    expect(
      screen.queryByRole('button', { name: /replace all data/i }),
    ).not.toBeInTheDocument();
  });

  it('downloads a backup by calling onDownloadBackup, then reports it backed up', async () => {
    const onDownloadBackup = vi.fn().mockResolvedValue(buildBackup([tripBackup()]));
    const onBackedUp = vi.fn();
    render(
      <ExportView
        onLoadPhoto={vi.fn().mockResolvedValue(null)}
        tripName="London Aug 2026"
        expenses={[exp()]}
        segments={[]}
        expected={{}}
        accountExpected={noAccounts}
        onDownloadBackup={onDownloadBackup}
        onRestore={vi.fn()}
        lastBackup={null}
        onBackedUp={onBackedUp}
      />,
    );
    fireEvent.click(screen.getByText('Backup and restore'));
    fireEvent.click(screen.getByRole('button', { name: /download backup/i }));
    await waitFor(() => expect(onDownloadBackup).toHaveBeenCalled());
    await waitFor(() => expect(onBackedUp).toHaveBeenCalled());
  });

  it('shows when the device was last backed up, or that it never was', () => {
    const { rerender } = render(
      <ExportView
        onLoadPhoto={vi.fn().mockResolvedValue(null)}
        tripName="London Aug 2026"
        expenses={[exp()]}
        segments={[]}
        expected={{}}
        accountExpected={noAccounts}
        onDownloadBackup={vi.fn()}
        onRestore={vi.fn()}
        lastBackup={null}
        onBackedUp={vi.fn()}
      />,
    );
    expect(screen.getByText(/last backup: never/i)).toBeInTheDocument();

    rerender(
      <ExportView
        onLoadPhoto={vi.fn().mockResolvedValue(null)}
        tripName="London Aug 2026"
        expenses={[exp()]}
        segments={[]}
        expected={{}}
        accountExpected={noAccounts}
        onDownloadBackup={vi.fn()}
        onRestore={vi.fn()}
        lastBackup={{ at: new Date(Date.now() - 2 * 86_400_000).toISOString(), expenseCount: 1 }}
        onBackedUp={vi.fn()}
      />,
    );
    expect(screen.getByText(/last backup: 2 days ago/i)).toBeInTheDocument();
  });
});

describe('ExportView — receipts zip', () => {
  const base = {
    tripName: 'London Aug 2026',
    segments: [],
    expected: {},
    accountExpected: noAccounts,
    onDownloadBackup: vi.fn(),
    onRestore: vi.fn(),
    lastBackup: null,
    onBackedUp: vi.fn(),
  };

  it('is available even when no expense has a photo', () => {
    render(
      <ExportView
        {...base}
        expenses={[exp({ photoIds: [] })]}
        onLoadPhoto={vi.fn().mockResolvedValue(null)}
      />,
    );

    expect(screen.getByRole('button', { name: /receipts \(\.zip\)/i })).toBeEnabled();
  });

  it('appears once a photo exists, and explains the numbering', () => {
    render(
      <ExportView
        {...base}
        expenses={[exp({ id: 'a', photoIds: ['p1'] }), exp({ id: 'b' })]}
        onLoadPhoto={vi.fn().mockResolvedValue(null)}
      />,
    );

    expect(
      screen.getByRole('button', { name: /receipts \(\.zip\)/i }),
    ).toBeEnabled();
    // Singular: only one of the two expenses has a photo.
    expect(screen.getByText(/1 referenced attachment across 1 expense/)).toBeInTheDocument();
    expect(screen.getByText(/Receipt #/)).toBeInTheDocument();
  });

  it('fetches only the blobs of expenses that have one', async () => {
    const onLoadPhoto = vi
      .fn()
      .mockResolvedValue(new Blob(['bytes'], { type: 'image/jpeg' }));
    render(
      <ExportView
        {...base}
        expenses={[
          exp({ id: 'a', photoIds: ['p1'] }),
          exp({ id: 'b', photoIds: [] }),
          exp({ id: 'c', photoIds: ['p2'] }),
        ]}
        onLoadPhoto={onLoadPhoto}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: /receipts \(\.zip\)/i }));

    await waitFor(() => expect(onLoadPhoto).toHaveBeenCalledTimes(2));
    expect(onLoadPhoto).toHaveBeenCalledWith('p1');
    expect(onLoadPhoto).toHaveBeenCalledWith('p2');
    await waitFor(() => expect(screen.getByText(/Saved dts-receipts/)).toBeInTheDocument());
  });

  it('includes both attachments belonging to the same expense in the ZIP', async () => {
    const onLoadPhoto = vi.fn().mockResolvedValue(
      new Blob(['attachment'], { type: 'image/jpeg' }),
    );
    render(
      <ExportView
        {...base}
        expenses={[exp({ id: 'a', photoIds: ['p1', 'p2'] })]}
        onLoadPhoto={onLoadPhoto}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: /receipts \(\.zip\)/i }));
    await waitFor(() => expect(onLoadPhoto).toHaveBeenCalledTimes(2));
    expect(onLoadPhoto).toHaveBeenNthCalledWith(1, 'p1');
    expect(onLoadPhoto).toHaveBeenNthCalledWith(2, 'p2');
    await waitFor(() => expect(screen.getByText(/Saved dts-receipts/)).toBeInTheDocument());
  });

  it('packages a real worksheet with the exact receipt paths and original XLSX', async () => {
    const capture = vi.spyOn(URL, 'createObjectURL');
    const original = capture.getMockImplementation();
    let exported: Blob | undefined;
    capture.mockImplementation((blob) => {
      if (blob instanceof Blob && blob.type === 'application/zip') exported = blob;
      return original ? original(blob) : 'blob:test';
    });
    try {
      render(<ExportView {...base} expenses={[exp({photoIds:['missing','pdf']})]}
        onLoadPhoto={vi.fn().mockImplementation(async id => id === 'pdf' ? new Blob(['pdf'], {type:'application/pdf'}) : null)} />);
      fireEvent.click(screen.getByRole('button', {name:/receipts \(\.zip\)/i}));
      await waitFor(() => expect(screen.getByText(/Saved dts-receipts/)).toBeInTheDocument());
      expect(exported).toBeDefined();
      const zip = await JSZip.loadAsync(await exported!.arrayBuffer());
      const doc = new DOMParser().parseFromString(await zip.file('Start Here.html')!.async('string'), 'text/html');
      const data = JSON.parse(doc.querySelector('#voucher-data')!.textContent!);
      expect(data.original.receipts[1]).toEqual(['receipts/receipt-01-2.pdf']);
      expect(zip.file(data.original.receipts[1][0])).not.toBeNull();
      expect(Object.keys(zip.files).some(name => name.endsWith('.xlsx'))).toBe(true);
    } finally { capture.mockRestore(); }
  });

  it('still exports when a photo blob has gone missing', async () => {
    // A dangling reference shouldn't sink the whole export — the sheet still
    // has the row, it just won't have evidence attached.
    const onLoadPhoto = vi.fn().mockResolvedValue(null);
    render(
      <ExportView
        {...base}
        expenses={[exp({ id: 'a', photoIds: ['gone'] })]}
        onLoadPhoto={onLoadPhoto}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: /receipts \(\.zip\)/i }));

    await waitFor(() => expect(onLoadPhoto).toHaveBeenCalled());
    await waitFor(() => expect(screen.getByText(/Saved dts-receipts/)).toBeInTheDocument());
    expect(screen.queryByText(/export failed/i)).toBeNull();
  });
  it('counts files separately from expenses and keeps secondary controls collapsed', () => {
    render(<ExportView {...base} expenses={[exp({photoIds:['p','q'],amount_gbp:10,amount_usd:null})]} onLoadPhoto={vi.fn()} />);
    expect(screen.getByText(/2 referenced attachments across 1 expense/)).toBeInTheDocument();
    expect(screen.getByText(/1 expense with USD pending/)).toBeInTheDocument();
    expect(screen.getByRole('button',{name:/receipts \(\.zip\)/i})).toHaveClass('btn--primary');
    expect(screen.getByText('Other export formats').closest('details')).not.toHaveAttribute('open');
    expect(screen.getByText('Backup and restore').closest('details')).not.toHaveAttribute('open');
    fireEvent.click(screen.getByText('Other export formats'));
    expect(screen.getByRole('button',{name:'Download CSV'})).toBeVisible();
  });
  it('reports missing referenced files without claiming they were included', async () => {
    render(<ExportView {...base} expenses={[exp({photoIds:['missing']})]} onLoadPhoto={vi.fn().mockResolvedValue(null)} />);
    fireEvent.click(screen.getByRole('button',{name:/receipts \(\.zip\)/i}));
    expect(await screen.findByRole('alert')).toHaveTextContent('1 referenced attachment was unavailable and omitted');
    await screen.findByText(/Saved dts-receipts/);
  });
  it.each([{segments:[]},{segments:[{id:'mie',location:'Fictional',full_rate:80,partial_rate:60,full_days:2,partial_days:1}]}])('exports a trip without attachments, with optional preliminary M&IE %j', async ({segments}) => {
    const capture=vi.spyOn(URL,'createObjectURL');const original=capture.getMockImplementation();let exported:Blob|undefined;
    capture.mockImplementation(blob=>{if(blob instanceof Blob && blob.type==='application/zip')exported=blob;return original?original(blob):'blob:test';});
    try {
      render(<ExportView {...base} segments={segments} expenses={segments.length?[]:[exp({entered:true})]} expected={{LODGING:9}} accountExpected={{gtcc:9,personal:0,total:9}} onLoadPhoto={vi.fn()} />);
      fireEvent.click(screen.getByRole('button',{name:/receipts \(\.zip\)/i}));
      await waitFor(()=>expect(exported).toBeDefined());
      const zip=await JSZip.loadAsync(await exported!.arrayBuffer());
      const doc=new DOMParser().parseFromString(await zip.file('Start Here.html')!.async('string'),'text/html');
      const state=JSON.parse(doc.querySelector('#voucher-data')!.textContent!);
      expect(state.original.segments).toEqual(segments);
      expect(state.original.expected).toEqual({LODGING:9});
      expect(state.original.accountExpected).toEqual({gtcc:9,personal:0,total:9});
      if(!segments.length)expect(state.original.expenses[0].entered).toBe(true);
      expect(Object.keys(zip.files).filter(n=>n.startsWith('receipts/'))).toEqual([]);
      expect(Object.keys(zip.files).some(n=>n.endsWith('.xlsx'))).toBe(true);
    } finally {capture.mockRestore();}
  });

});
