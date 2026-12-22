import { useState } from 'react';
import type { Data } from '../types.ts';
import { dayKey, monthCells } from '../lib/logic.ts';

export function Calendar({ data, picked, pick }: { data: Data; picked: string | null; pick: (day: string | null) => void }) {
  const today = new Date();
  const [first, setFirst] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));
  const move = (n: number) => { setFirst((d) => new Date(d.getFullYear(), d.getMonth() + n, 1)); pick(null); };
  const isNow = first.getFullYear() === today.getFullYear() && first.getMonth() === today.getMonth();

  const marks = new Map<string, { days: string[]; run: boolean }>();
  const mark = (at: number) => {
    const k = dayKey(at);
    if (!marks.has(k)) marks.set(k, { days: [], run: false });
    return marks.get(k)!;
  };
  for (const s of data.sessions) mark(s.at).days.push(s.day);
  for (const r of data.runs) mark(r.at).run = true;

  return (
    <section className="calendar" aria-label="Kalendarz">
      <header>
        <button className="ghost" aria-label="Poprzedni miesiąc" onClick={() => move(-1)}>‹</button>
        <h2 aria-live="polite">{first.toLocaleDateString('pl', { month: 'long', year: 'numeric' })}</h2>
        <button className="ghost" aria-label="Następny miesiąc" disabled={isNow} onClick={() => move(1)}>›</button>
      </header>
      <div className="grid">
        {['pn', 'wt', 'śr', 'cz', 'pt', 'sb', 'nd'].map((d) => <span key={d} className="dow">{d}</span>)}
        {monthCells(first.getFullYear(), first.getMonth()).map((d, i) => {
          if (!d) return <span key={i} />;
          const k = dayKey(d);
          const m = marks.get(k);
          const what = m && [...m.days.map((x) => `trening ${x}`), ...(m.run ? ['bieg'] : [])].join(', ');
          return (
            <button
              key={k}
              className={`${m?.days.length ? 'trained' : ''} ${k === dayKey(today) ? 'today' : ''}`}
              disabled={!m}
              aria-pressed={m ? picked === k : undefined}
              aria-label={`${d.toLocaleDateString('pl', { day: 'numeric', month: 'long' })}${what ? `: ${what}` : ''}`}
              onClick={() => pick(picked === k ? null : k)}
            >
              <small>{d.getDate()}</small>
              <b>{m?.days.join('')}</b>
              {m?.run && <i />}
            </button>
          );
        })}
      </div>
      <p className="muted small">Litera to trening A, B lub C, zielona kreska to bieg. Dotknij dnia, żeby zobaczyć szczegóły.</p>
    </section>
  );
}
