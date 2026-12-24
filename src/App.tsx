import { HelpButton, HelpProvider } from './help/Help';
import { useEffect, useState } from 'react';
import { useTrips } from './useTrips';
import { useTripData } from './useTripData';
import { useAllTripsData } from './useAllTripsData';
import { useBackupNudge } from './useBackupNudge';
import { EntryForm } from './components/EntryForm';
import { ExpenseList } from './components/ExpenseList';
import { MieView } from './components/MieView';
import { TotalsView } from './components/TotalsView';
import { ExportView } from './components/ExportView';
import { UpdateToast } from './components/UpdateToast';
import { BackupNudgeToast } from './components/BackupNudgeToast';
import { HelpView } from './components/HelpView';
import { TripSwitcher } from './components/TripSwitcher';
import { buildBackup, type Backup } from './lib/backup';

const TABS = [
  { id: 'entry', label: 'Entry', icon: '＋' },
  { id: 'list', label: 'List', icon: '☰' },
  { id: 'mie', label: 'M&IE', icon: '％' },
  { id: 'totals', label: 'Totals', icon: 'Σ' },
  { id: 'export', label: 'Export', icon: '⇪' },
  { id: 'help', label: 'Help', icon: '?' },
] as const;

type TabId = (typeof TABS)[number]['id'];

export default function App() {
  const [backupRequest, setBackupRequest] = useState(0);
  const [tab, setTab] = useState<TabId>(() => window.location.hash.startsWith('#help-') ? 'help' : 'entry');
  const [previousTab, setPreviousTab] = useState<Exclude<TabId, 'help'>>('entry');
  const screenTab = tab === 'help' ? previousTab : tab;
  const [restoreMessage, setRestoreMessage] = useState<string | null>(null);
  const trips = useTrips();
  const trip = useTripData(trips.activeTripId, trips.reloadEpoch);
  const {
    loaded: allTripsLoaded,
    expensesByTripId,
    setExpensesForTrip,
  } = useAllTripsData(trips.trips);
  const backupNudge = useBackupNudge(expensesByTripId, allTripsLoaded);
  const ready = trips.loaded && trip.loaded;
  const activeTrip = trips.trips.find((t) => t.id === trips.activeTripId);

  // The one place expenses can change without the trip-id set changing —
  // keeps the backup nudge's edit count in sync with live edits to the
  // active trip without an extra IndexedDB read.
  useEffect(() => {
    if (trip.loaded) {
      setExpensesForTrip(trips.activeTripId, trip.expenses);
    }
  }, [trip.expenses, trip.loaded, trips.activeTripId, setExpensesForTrip]);

  // A restore reloads the active trip's data, which briefly unmounts
  // ExportView while it loads — so the confirmation lives here instead,
  // where it survives that remount.
  async function handleRestore(backup: Backup) {
    await trips.restoreFromBackup(backup);
    setRestoreMessage('Backup restored.');
  }

  return (
    <HelpProvider><div className="app">
      <header className="app__header">
        <h1>DTS Expense App</h1>
        {trips.loaded && (
          <TripSwitcher
            trips={trips.trips}
            activeTripId={trips.activeTripId}
            onSelect={trips.selectTrip}
            onCreate={trips.createTrip}
            onRename={trips.renameTrip}
            onDelete={trips.deleteTrip}
            onSetArchived={trips.setArchived}
          />
        )}
      </header>

      <UpdateToast showDetails={tab === 'help'} />
      <BackupNudgeToast
        visible={backupNudge.shouldNudge}
        daysSinceBackup={backupNudge.daysSinceBackup}
        onDismiss={backupNudge.dismiss}
        onGoToBackup={() => { setBackupRequest(n => n + 1); setTab('export'); }}
      />

      {restoreMessage && (
        <div className="update-toast">
          <span>{restoreMessage}</span>
          <button
            type="button"
            className="update-toast__dismiss"
            aria-label="Dismiss"
            onClick={() => setRestoreMessage(null)}
          >
            ✕
          </button>
        </div>
      )}

      <main className="app__main">
        <div hidden={tab === 'help'}>
        <div className="screen-heading"><h2>{TABS.find(t => t.id === screenTab)?.label}</h2><HelpButton topic={screenTab} /></div>
        {!ready ? (
          <p className="muted">Loading…</p>
        ) : screenTab === 'entry' ? (
          <EntryForm
            onAdd={trip.addExpense}
            onAttachPhoto={trip.attachPhoto}
            onDone={() => setTab('list')}
          />
        ) : screenTab === 'list' ? (
          <ExpenseList
            expenses={trip.expenses}
            onUpdate={trip.updateExpense}
            onDelete={trip.deleteExpense}
            onAttachPhoto={trip.attachPhoto}
            onRemovePhoto={trip.removePhoto}
            onLoadPhoto={trip.getPhoto}
          />
        ) : screenTab === 'mie' ? (
          <MieView
            segments={trip.segments}
            onAdd={trip.addSegment}
            onUpdate={trip.updateSegment}
            onDelete={trip.deleteSegment}
          />
        ) : screenTab === 'totals' ? (
          <TotalsView
            expenses={trip.expenses}
            segments={trip.segments}

          />
        ) : screenTab === 'export' ? (
          <ExportView
            backupRequest={backupRequest}
            tripName={activeTrip?.name ?? ''}
            expenses={trip.expenses}
            segments={trip.segments}
            expected={trip.dtsExpected}
            accountExpected={trip.dtsAccountExpected}
            onLoadPhoto={trip.getPhoto}
            onDownloadBackup={async () => buildBackup(await trips.loadAllTripsData())}
            onRestore={handleRestore}
            lastBackup={backupNudge.lastBackup}
            onBackedUp={backupNudge.markBackedUp}
          />
        ) : null}
        </div>
        {tab === 'help' && <><button type="button" className="btn" onClick={() => setTab(previousTab)}>Return to {TABS.find(t => t.id === previousTab)?.label}</button><HelpView /></>}
      </main>

      <nav className="tabbar">
        {TABS.map((t) => (
          <button
            key={t.id}
            className={`tabbar__btn${tab === t.id ? ' tabbar__btn--active' : ''}`}
            onClick={() => { if (t.id !== 'help') setPreviousTab(t.id); else if (tab !== 'help') setPreviousTab(tab); setTab(t.id); }}
            aria-current={tab === t.id}
          >
            <span className="tabbar__icon" aria-hidden>
              {t.icon}
            </span>
            <span>{t.label}</span>
          </button>
        ))}
      </nav>
    </div></HelpProvider>
  );
}
