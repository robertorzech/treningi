import { useState } from 'react';
import type { Block, DayId } from '../types.ts';
import { Figure, Films } from './Figure.tsx';
import { DAYS, EX, blockSec, blocksFor } from '../lib/plan.ts';

export function ExInfo({ id, extra }: { id: string; extra?: string }) {
  const e = EX[id];
  const [open, setOpen] = useState(false);
  return (
    <details className="ex" onToggle={(ev) => setOpen(ev.currentTarget.open)}>
      <summary><span>{e.name}</span>{extra && <b>{extra}</b>}</summary>
      {open && <Figure id={id} />}
      <p>{e.cue}</p>
      {e.scale && <p className="muted">{e.scale}</p>}
      <Films id={id} />
    </details>
  );
}

function rows(b: Block): [string, string][] {
  if (b.kind === 'strength') return b.lifts.map((l) => [l.ex, `${l.sets} × ${l.lo}–${l.hi}`]);
  if (b.kind === 'clock') return b.items.map((x) => [x.ex, x.amount]);
  const seen = new Map<string, string>();
  for (const s of b.steps) if (s.ex && !seen.has(s.ex)) seen.set(s.ex, s.note ?? `${s.sec} s`);
  return [...seen];
}

export function PlanView() {
  const [day, setDay] = useState<DayId>('A');
  const [week, setWeek] = useState(1);
  return (
    <>
      <h1>Plan</h1>
      <p className="muted">Dotknij ćwiczenia, żeby zobaczyć rysunek i opis.</p>
      <div className="seg" role="group" aria-label="Trening">
        {DAYS.map((d) => <button key={d.id} aria-pressed={d.id === day} onClick={() => setDay(d.id)}>{d.id}</button>)}
      </div>
      <div className="seg" role="group" aria-label="Tydzień cyklu">
        {[1, 2, 3, 4].map((w) => <button key={w} aria-pressed={w === week} onClick={() => setWeek(w)}>Tydz. {w}</button>)}
      </div>
      <h2>{DAYS.find((d) => d.id === day)!.name}</h2>
      {blocksFor(day, week).map((b) => (
        <section key={b.id}>
          <h3>{b.title} <span className="muted">{blockSec(b) / 60} min</span></h3>
          <p className="muted small">{b.info}</p>
          {rows(b).map(([ex, extra], i) => <ExInfo key={i} id={ex} extra={extra} />)}
        </section>
      ))}
      <section>
        <h2>Jak układać tydzień</h2>
        <p>Trzy treningi z dniem przerwy pomiędzy, np. poniedziałek, środa i piątek. Bieganie w pozostałe dni:</p>
        <ul>
          <li>spokojny bieg 30–45 minut, w tempie, w którym da się rozmawiać,</li>
          <li>opcjonalnie interwały: 6 × 2 minuty szybko i 2 minuty truchtu.</li>
        </ul>
        <p>Nie rób interwałów dzień przed treningiem A ani B, bo nogi będą zmęczone. Biegaj po miękkim i odpuść bieg, gdy kolana są podrażnione.</p>
        <h2>Kolana</h2>
        <p>Lekki dyskomfort, który mija do następnego dnia, jest zwykle w porządku. Gdy ból narasta, skróć zakres ruchu, zmniejsz ciężar albo weź zamiennik z opisu ćwiczenia. Ostry ból lub opuchlizna: przerwij i idź do fizjoterapeuty.</p>
        <h2>Jak rośnie ciężar</h2>
        <p>Gdy we wszystkich seriach zrobisz górną liczbę powtórzeń, aplikacja następnym razem doda ciężar. Czwarty tydzień jest lżejszy, żeby organizm odpoczął.</p>
        <p>Rzeźba zależy też od jedzenia: przydaje się niewielki deficyt kalorii i ok. 1,6–2 g białka na kilogram masy ciała dziennie.</p>
      </section>
    </>
  );
}
