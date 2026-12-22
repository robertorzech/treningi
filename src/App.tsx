import { useEffect, useState } from 'react';
import type { Data, DayId } from './types.ts';
import { emptyData, parseData } from './lib/logic.ts';
import { unlockSound } from './lib/device.ts';
import { useSync } from './lib/sync.ts';
import { Today } from './components/Today.tsx';
import { PlanView } from './components/PlanView.tsx';
import { Progress } from './components/Progress.tsx';
import { SettingsView } from './components/SettingsView.tsx';
import { Workout } from './components/Workout.tsx';

const KEY = 'treningi';

function load(): Data {
  const raw = localStorage.getItem(KEY);
  if (!raw) return emptyData();
  try {
    return parseData(raw);
  } catch {
    // Nie kasuj danych, których nie umiemy odczytać.
    localStorage.setItem(`${KEY}-uszkodzone`, raw);
    return emptyData();
  }
}

const TABS = [['today', 'Dziś'], ['plan', 'Plan'], ['progress', 'Postępy'], ['settings', 'Ustawienia']] as const;
type Tab = (typeof TABS)[number][0];

export type Update = (fn: (d: Data) => Data) => void;

export default function App() {
  const [data, setData] = useState(load);
  const [tab, setTab] = useState<Tab>('today');
  const [open, setOpen] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const sync = useSync(data, setData);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
      setSaveError(false);
    } catch {
      setSaveError(true);
    }
  }, [data]);

  const start = (day: DayId, week: number) => {
    unlockSound();
    setData((d) => ({
      ...d,
      active: { day, week, startedAt: Date.now(), block: 0, timer: { accum: 0, since: null }, sets: {}, rest: null, rounds: 0 },
    }));
    setOpen(true);
  };

  return (
    <div className="app">
      {saveError && <p className="alert" role="alert">Nie udało się zapisać danych na tym urządzeniu.</p>}
      {open && data.active ? (
        <Workout data={data} active={data.active} update={setData} close={() => setOpen(false)} />
      ) : (
        <>
          <main key={tab}>
            {tab !== 'settings' && sync.status.state === 'error' && <p className="late" role="alert">Synchronizacja nie działa: {sync.status.msg}</p>}
            {tab === 'today' && <Today data={data} update={setData} start={start} resume={() => { unlockSound(); setOpen(true); }} />}
            {tab === 'plan' && <PlanView />}
            {tab === 'progress' && <Progress data={data} update={setData} />}
            {tab === 'settings' && <SettingsView data={data} update={setData} sync={sync} />}
          </main>
          <nav>
            {TABS.map(([id, label]) => (
              <button key={id} aria-current={tab === id ? 'page' : undefined} onClick={() => setTab(id)}>{label}</button>
            ))}
          </nav>
        </>
      )}
    </div>
  );
}
