import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';
import { __clearForTests, saveExpenses, saveTrips, saveActiveTripId, saveSegments, saveLastBackup } from '../db';
import { topics } from './topics';

vi.mock('../lib/pwaRegister', () => ({useRegisterSW: () => ({needRefresh:[false,vi.fn()],offlineReady:[false,vi.fn()],updateServiceWorker:vi.fn()})}));
vi.mock('../lib/photo', async () => ({...await vi.importActual('../lib/photo'),prepareAttachment:vi.fn(async (b:Blob) => b)}));
beforeEach(async () => {
  await __clearForTests();
  URL.createObjectURL=vi.fn(() => 'blob:staged'); URL.revokeObjectURL=vi.fn();
  await saveTrips([{id:'test',name:'Fictional trip',createdAt:'2026-01-01'}]); await saveActiveTripId('test');
});
async function help(topic: keyof typeof topics) {
  const trigger=screen.getByRole('button',{name:`Help: ${topics[topic].title}`});
  trigger.focus();fireEvent.click(trigger);
  const dialog=screen.getByRole('dialog');
  expect(within(dialog).getByRole('heading',{name:topics[topic].title})).toBeInTheDocument();
  fireEvent.click(within(dialog).getByRole('button',{name:'Close help'}));
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(trigger).toHaveFocus();
}
describe('context help preserves the mounted phone screen', () => {
  it('preserves an unfinished Entry form and both staged attachments', async () => {
    const user=userEvent.setup();render(<App />);
    const note=await screen.findByLabelText('Note (vendor / receipt ref)');
    await user.type(note,'Unfinished fictional expense');
    await user.type(screen.getByLabelText('£€¥ (receipt)'),'24');
    const pdf=new File(['%PDF-1.4'], 'fictional.pdf',{type:'application/pdf'});
    await user.upload(screen.getByTestId('entry-photo-input'),pdf);
    await user.upload(screen.getByTestId('entry-photo-input-2'),pdf);
    expect(screen.getAllByText(/Attached receipt: PDF/)).toHaveLength(2);
    await help('entry');
    await user.click(screen.getByRole('button',{name:'Help'}));
    expect(screen.getByRole('button',{name:'Check for updates'})).toBeInTheDocument();
    await user.click(screen.getByRole('button',{name:'Return to Entry'}));
    expect(note).toHaveValue('Unfinished fictional expense');
    expect(screen.getByLabelText('£€¥ (receipt)')).toHaveValue(24);
    expect(screen.getAllByText(/Attached receipt: PDF/)).toHaveLength(2);
    await user.click(screen.getByRole('button',{name:'Save & view list'}));
    expect(await screen.findByText('Unfinished fictional expense')).toBeInTheDocument();
    expect(screen.getByRole('button',{name:/View second attachment/})).toBeInTheDocument();
  });
  it('preserves unfinished List edits and a staged replacement', async () => {
    const user=userEvent.setup();
    await saveExpenses('test',[{id:'old',date:'2026-01-01',category:'LODGING',amount_gbp:50,amount_usd:null,payment:'GTCC',note:'Original',entered:true,miles:null,rate:null,photoIds:[]}]);
    render(<App />);await screen.findByLabelText('Note (vendor / receipt ref)');
    await user.click(screen.getByRole('button',{name:'List'}));await user.click(screen.getByText('LODGING'));
    await user.type(screen.getByLabelText('Note'),' draft');
    await user.upload(screen.getByTestId('edit-old-photo-input'),new File(['%PDF'], 'fictional.pdf',{type:'application/pdf'}));
    await help('list');
    expect(screen.getByLabelText('Note')).toHaveValue('Original draft');
    expect(screen.getByText(/Attached receipt: PDF/)).toBeInTheDocument();
    await user.click(screen.getByRole('button',{name:'Save'}));
    expect(screen.getByText('Original draft')).toBeInTheDocument();
  });
  it('preserves M&IE inputs and opens trip help without clearing a trip name draft', async () => {
    const user=userEvent.setup();
    await saveSegments('test',[{id:'m',location:'Sample',full_rate:80,partial_rate:60,full_days:2,partial_days:1}]);
    render(<App />);await screen.findByLabelText('Note (vendor / receipt ref)');
    await user.click(screen.getByRole('button',{name:'M&IE'}));
    await user.type(screen.getByLabelText('Location (label)'),' draft');
    await help('mie'); expect(screen.getByLabelText('Location (label)')).toHaveValue('Sample draft');
    await user.click(screen.getByRole('button',{name:/^Trip:/}));await user.click(screen.getByRole('button',{name:'＋ New trip'}));
    await user.type(screen.getByPlaceholderText('Trip name'),'Not created yet');
    await help('trips');expect(screen.getByPlaceholderText('Trip name')).toHaveValue('Not created yet');
  });
  it('opens collapsed backup controls from the backup reminder', async () => {
    await saveLastBackup({at:'2020-01-01T00:00:00Z',expenseCount:0});
    await saveExpenses('test',Array.from({length:15},(_,i)=>({id:String(i),date:'2026-01-01',category:'OTHER' as const,amount_gbp:null,amount_usd:1,payment:'personal' as const,note:'Fictional',entered:false,miles:null,rate:null,photoIds:[]})));
    render(<App />);fireEvent.click(await screen.findByRole('button',{name:'Back up now'}));
    await waitFor(()=>expect(screen.getByText('Backup and restore').closest('details')).toHaveAttribute('open'));
    expect(screen.getByRole('button',{name:'Download backup (JSON)'})).toBeVisible();
    fireEvent.click(screen.getByText('Backup and restore'));
    expect(screen.getByText('Backup and restore').closest('details')).not.toHaveAttribute('open');
    fireEvent.click(screen.getByRole('button',{name:'Back up now'}));
    await waitFor(()=>expect(screen.getByText('Backup and restore').closest('details')).toHaveAttribute('open'));
  });
});
