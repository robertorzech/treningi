import { useState } from 'react';
import type { Data } from '../types.ts';
import type { Update } from '../App.tsx';
import { DAYS, EX } from '../lib/plan.ts';
import { dayKey, mmss, num } from '../lib/logic.ts';
import { Calendar } from './Calendar.tsx';

const LIFT_IDS = ['squat', 'bench', 'deadlift', 'frontsquat', 'incline', 'row', 'pullup'];
const date = (at: number) => new Date(at).toLocaleDateString('pl', { weekday: 'short', day: 'numeric', month: 'short' });

export function Progress({ data, update }: { data: Data; update: Update }) {
  const [day, setDay] = useState<string | null>(null);
  const lifts = LIFT_IDS.flatMap((id) => {
    const body = id === 'pullup';
    const best = data.sessions
      .filter((s) => !s.deload && s.sets[id]?.length)
      .map((s) => Math.max(...s.sets[id].map((x) => (body ? x.reps : x.kg))));
    return best.length ? [{ id, unit: body ? 'powt.' : 'kg', first: best[0], last: best[best.length - 1] }] : [];
  });
  const items = [
    ...data.sessions.map((s) => ({ at: s.at, s, r: null })),
    ...data.runs.map((r) => ({ at: r.at, s: null, r })),
  ].sort((x, y) => y.at - x.at);

  const shown = day ? items.filter((x) => dayKey(x.at) === day) : items;

  const remove = (id: string) => {
    if (confirm('Usunąć ten wpis?')) {
      setDay(null);
      update((d) => ({ ...d, sessions: d.sessions.filter((s) => s.id !== id), runs: d.runs.filter((r) => r.id !== id), deleted: { ...d.deleted, [id]: Date.now() } }));
    }
  };

  return (
    <>
      <h1>Postępy</h1>
      {!items.length && <p>Tu pojawią się ciężary i historia po pierwszym treningu.</p>}
      <Calendar data={data} picked={day} pick={setDay} />
      {!day && lifts.length > 0 && (
        <section>
          <h2>Najcięższa seria: pierwszy i ostatni raz</h2>
          <ul className="plain">
            {lifts.map((l) => (
              <li key={l.id}><span>{EX[l.id].name}</span><b>{num(l.first)} → {num(l.last)} {l.unit}</b></li>
            ))}
          </ul>
        </section>
      )}
      {items.length > 0 && (
        <div className="between">
          <h2>{shown.length && day ? new Date(shown[0].at).toLocaleDateString('pl', { weekday: 'long', day: 'numeric', month: 'long' }) : 'Historia'}</h2>
          {day && <button className="ghost" onClick={() => setDay(null)}>Pokaż wszystko</button>}
        </div>
      )}
      {shown.map(({ s, r }) => s ? (
        <details className="ex" key={`${s.id}${day}`} open={!!day}>
          <summary><span>Trening {s.day}, {DAYS.find((d) => d.id === s.day)!.name.toLowerCase()}</span><b>{date(s.at)}</b></summary>
          <p>{s.minutes} min{s.deload ? ', lżejszy tydzień' : ''}</p>
          {Object.entries(s.sets).filter(([id, x]) => EX[id] && x.length).map(([id, x]) => (
            <p key={id}>{EX[id].name}: {x.map((y) => (y.kg ? `${num(y.kg)} kg × ${y.reps}` : y.reps)).join(', ')}</p>
          ))}
          {s.result && <p>{s.result.title}: {s.result.sec !== undefined ? mmss(s.result.sec) : `${s.result.rounds} rund`}</p>}
          <button className="ghost" onClick={() => remove(s.id)}>Usuń wpis</button>
        </details>
      ) : r && (
        <details className="ex" key={`${r.id}${day}`} open={!!day}>
          <summary><span>Bieg {num(r.km)} km</span><b>{date(r.at)}</b></summary>
          <p>{num(r.min)} min, tempo {mmss((r.min * 60) / r.km)} min/km</p>
          <button className="ghost" onClick={() => remove(r.id)}>Usuń wpis</button>
        </details>
      ))}
    </>
  );
}
