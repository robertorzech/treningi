import { useState } from 'react';
import type { Data, Settings } from '../types.ts';
import type { Update } from '../App.tsx';
import type { Sync } from '../lib/sync.ts';
import { SyncPanel } from './SyncPanel.tsx';
import { merge, parseData } from '../lib/logic.ts';

export function SettingsView({ data, update, sync }: { data: Data; update: Update; sync: Sync }) {
  const [msg, setMsg] = useState('');
  const s = data.settings;
  const set = (p: Partial<Settings>) => update((d) => ({ ...d, settings: { ...d.settings, ...p }, settingsAt: Date.now() }));

  const save = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `treningi-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  };
  const restore = async (f: File | undefined) => {
    if (!f) return;
    try {
      const d = parseData(await f.text());
      if (sync.config) {
        // Przy synchronizacji kopia tylko uzupełnia historię, inaczej skasowałaby nowsze treningi.
        if (!confirm(`Dodać brakujące treningi z kopii (${d.sessions.length})? Wpisy usunięte wcześniej nie wrócą.`)) return;
        update((cur) => ({ ...merge(cur, d), settings: cur.settings, settingsAt: cur.settingsAt }));
        setMsg('Kopia dołączona.');
        return;
      }
      if (!confirm(`Zastąpić obecne dane kopią (${d.sessions.length} treningów)?`)) return;
      update(() => d);
      setMsg('Kopia wczytana.');
    } catch {
      setMsg('Nie udało się wczytać: to nie jest kopia z tej aplikacji.');
    }
  };

  return (
    <>
      <h1>Ustawienia</h1>
      <section className="fields">
        <label>Talerze razem (kg)
          <input type="number" inputMode="decimal" min="0" max="400" value={s.plates}
            onChange={(e) => set({ plates: Math.min(400, Math.max(0, Number(e.target.value))) })} />
        </label>
        <label>Najmniejszy skok ciężaru
          <select value={s.step} onChange={(e) => set({ step: Number(e.target.value) })}>
            <option value={2.5}>2,5 kg (talerze 1,25 kg)</option>
            <option value={5}>5 kg (talerze 2,5 kg)</option>
            <option value={10}>10 kg (talerze 5 kg)</option>
          </select>
        </label>
        <label className="check"><input type="checkbox" checked={s.sound} onChange={(e) => set({ sound: e.target.checked })} /> Dźwięki i wibracje minutnika</label>
      </section>
      <SyncPanel sync={sync} />
      <section>
        <h2>Kopia danych</h2>
        <p className="muted">{sync.config ? 'Dodatkowa kopia do pliku. Token do niej nie trafia.' : 'Historia jest zapisana tylko na tym urządzeniu. Co jakiś czas zapisz kopię.'}</p>
        <div className="buttons">
          <button className="secondary" onClick={save}>Zapisz kopię</button>
          <label className="secondary file">Wczytaj kopię
            <input type="file" accept="application/json,.json" onChange={(e) => { void restore(e.target.files?.[0]); e.target.value = ''; }} />
          </label>
        </div>
        <p role="status">{msg}</p>
      </section>
    </>
  );
}
