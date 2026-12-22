import { useState } from 'react';
import type { FormEvent } from 'react';
import type { Data, DayId } from '../types.ts';
import type { Update } from '../App.tsx';
import { DAYS, blockSec, blocksFor, isDeload } from '../lib/plan.ts';
import { daysAgo, nextUp } from '../lib/logic.ts';

function weekStart() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d.getTime();
}

export function Today({ data, update, start, resume }: {
  data: Data; update: Update; start: (d: DayId, w: number) => void; resume: () => void;
}) {
  const next = nextUp(data.sessions);
  const [picked, setPicked] = useState<DayId | null>(null);
  const day = picked ?? next.day;
  const info = DAYS.find((d) => d.id === day)!;
  const done = data.sessions.filter((s) => s.at >= weekStart()).length;
  const km = data.runs.filter((r) => r.at >= weekStart()).reduce((s, r) => s + r.km, 0);
  const a = data.active;
  const last = data.sessions.at(-1);

  return (
    <>
      <h1>Dziś</h1>
      <p className="muted">W tym tygodniu: {done} z 3 treningów, {km.toLocaleString('pl', { maximumFractionDigits: 1 })} km biegu</p>
      {last && (
        <p>Ostatnio: <b>trening {last.day}</b>, {new Date(last.at).toLocaleDateString('pl', { weekday: 'long', day: 'numeric', month: 'long' })} ({daysAgo(last.at, Date.now())})</p>
      )}

      {a ? (
        <section className="hero">
          <h2>Trening {a.day} w toku</h2>
          <p>Rozpoczęty {new Date(a.startedAt).toLocaleString('pl', { weekday: 'long', hour: '2-digit', minute: '2-digit' })}</p>
          <button className="primary" onClick={resume}>Wróć do treningu</button>
          <button className="ghost" onClick={() => { if (confirm('Porzucić trening bez zapisywania?')) update((d) => ({ ...d, active: null })); }}>Porzuć</button>
        </section>
      ) : (
        <section className="hero">
          <div className="seg" role="group" aria-label="Wybierz trening">
            {DAYS.map((d) => (
              <button key={d.id} aria-pressed={d.id === day} onClick={() => setPicked(d.id)}>{d.id}</button>
            ))}
          </div>
          <h2>{info.name}</h2>
          <p>{info.focus}</p>
          <ol className="blocks">
            {blocksFor(day, next.week).map((b) => (
              <li key={b.id}><span>{b.title}</span><b>{blockSec(b) / 60} min</b></li>
            ))}
          </ol>
          <button className="primary" onClick={() => start(day, next.week)}>Zacznij trening</button>
          <p className="muted small">Tydzień {next.week} z 4{isDeload(next.week) ? ', lżejszy' : ''}{day === next.day ? '. Ten trening wypada teraz w planie.' : '.'}</p>
        </section>
      )}
      <RunForm update={update} />
    </>
  );
}

function RunForm({ update }: { update: Update }) {
  const [km, setKm] = useState('');
  const [min, setMin] = useState('');
  const [msg, setMsg] = useState('');
  const save = (e: FormEvent) => {
    e.preventDefault();
    const k = Number(km.replace(',', '.'));
    const m = Number(min.replace(',', '.'));
    if (!(k > 0 && m > 0)) return setMsg('Podaj kilometry i minuty, np. 5,2 i 30.');
    update((d) => ({ ...d, runs: [...d.runs, { id: crypto.randomUUID(), at: Date.now(), km: k, min: m }] }));
    setKm(''); setMin(''); setMsg('Bieg zapisany.');
  };
  return (
    <section>
      <h2>Bieganie</h2>
      <p className="muted">Dodatkowo 1–2 razy w tygodniu, najlepiej w dzień bez siły.</p>
      <form className="run" onSubmit={save}>
        <label>Kilometry<input inputMode="decimal" value={km} onChange={(e) => setKm(e.target.value)} /></label>
        <label>Minuty<input inputMode="decimal" value={min} onChange={(e) => setMin(e.target.value)} /></label>
        <button className="secondary">Zapisz bieg</button>
      </form>
      <p role="status" className="small">{msg}</p>
    </section>
  );
}
