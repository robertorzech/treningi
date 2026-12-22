import { useEffect, useRef, useState } from 'react';
import type { Active, Block, Data, Lift, SetLog } from '../types.ts';
import type { Update } from '../App.tsx';
import { EX, blockSec, blocksFor, isDeload } from '../lib/plan.ts';
import { elapsed, locate, mmss, num, perSide, roundKg, suggest } from '../lib/logic.ts';
import { beep, unlockSound, useNow, useWakeLock } from '../lib/device.ts';
import { Figure, Films } from './Figure.tsx';
import { ExInfo } from './PlanView.tsx';

type Patch = (fn: (a: Active) => Partial<Active>) => void;
interface Props<B> { block: B; a: Active; now: number; patch: Patch; sound: boolean; data: Data }

/** Krótkie sygnały przez ostatnie 5 sekund i długi, gdy odcinek się kończy. */
function useCues(left: number, key: string | number, running: boolean, sound: boolean) {
  const sec = Math.ceil(left);
  const prev = useRef({ key, sec });
  useEffect(() => {
    const p = prev.current;
    prev.current = { key, sec };
    if (!running) return;
    if (p.key !== key || (sec === 0 && p.sec > 0)) beep(sound, true);
    else if (sec !== p.sec && sec > 0 && sec <= 5) beep(sound);
  }, [sec, key, running, sound]);
}

export function Workout({ data, active: a, update, close }: { data: Data; active: Active; update: Update; close: () => void }) {
  const now = useNow();
  useWakeLock();
  const blocks = blocksFor(a.day, a.week);
  const b = blocks[a.block];
  const last = a.block === blocks.length - 1;
  const patch: Patch = (fn) => update((d) => (d.active ? { ...d, active: { ...d.active, ...fn(d.active) } } : d));

  const go = (i: number) => {
    unlockSound();
    patch(() => ({
      block: i, rest: null,
      // Siła liczy czas od razu, pozostałe części startują przyciskiem.
      timer: { accum: 0, since: blocks[i].kind === 'strength' ? Date.now() : null },
    }));
  };
  const finish = () => {
    if (!confirm('Zakończyć i zapisać trening?')) return;
    const at = Date.now();
    update((d) => d.active ? {
      ...d, active: null,
      sessions: [...d.sessions, {
        id: crypto.randomUUID(), day: a.day, week: a.week, deload: isDeload(a.week), at,
        minutes: Math.max(1, Math.round((at - a.startedAt) / 60000)),
        sets: d.active.sets, result: d.active.result,
      }],
    } : d);
    close();
  };

  const props = { a, now, patch, sound: data.settings.sound, data };
  return (
    <div className="workout">
      <header>
        <button className="ghost" onClick={close}>Schowaj</button>
        <span>Trening {a.day}, {Math.floor((now - a.startedAt) / 60000)} min</span>
        <button className="ghost" onClick={finish}>Zakończ</button>
      </header>
      <div className="track" aria-label={`Część ${a.block + 1} z ${blocks.length}`}>
        {blocks.map((x, i) => <i key={x.id} style={{ flexGrow: blockSec(x) }} className={i < a.block ? 'done' : i === a.block ? 'now' : ''} />)}
      </div>
      <main key={b.id}>
        <h1>{b.title}</h1>
        <p className="muted">{b.info}</p>
        {b.kind === 'steps' && <Steps block={b} {...props} />}
        {b.kind === 'strength' && <Strength block={b} {...props} />}
        {b.kind === 'clock' && <Clock block={b} {...props} />}
      </main>
      {a.rest && <Rest rest={a.rest} now={now} sound={props.sound} patch={patch} />}
      <footer>
        <button className="secondary" disabled={a.block === 0} onClick={() => go(a.block - 1)}>Wstecz</button>
        {last
          ? <button className="primary" onClick={finish}>Zapisz trening</button>
          : <button className="primary" onClick={() => go(a.block + 1)}>Dalej: {blocks[a.block + 1].title.split(':')[0]}</button>}
      </footer>
    </div>
  );
}

function toggle(patch: Patch) {
  unlockSound();
  patch(({ timer: t }) => ({
    timer: t.since === null ? { accum: t.accum, since: Date.now() } : { accum: elapsed(t, Date.now()), since: null },
  }));
}

function Steps({ block, a, now, patch, sound }: Props<Extract<Block, { kind: 'steps' }>>) {
  const { steps } = block;
  const t = elapsed(a.timer, now);
  const { i, left, start } = locate(steps, t);
  const running = a.timer.since !== null;
  useCues(left, i, running, sound);
  const jump = (sec: number) => patch((x) => ({ timer: { accum: Math.max(0, sec), since: x.timer.since === null ? null : Date.now() } }));

  if (i >= steps.length) return <p className="big-done">Gotowe. Przejdź dalej.</p>;
  const s = steps[i];
  const next = steps.slice(i + 1).find((x) => x.ex);
  const show = s.ex ?? next?.ex;
  return (
    <>
      <div className={`timer ${s.ex ? '' : 'pause'}`}>
        <h2>{s.ex ? EX[s.ex].name : 'Przerwa'}</h2>
        {s.note && <p className="note">{s.note}</p>}
        <div className="digits">{mmss(left)}</div>
        <div className="buttons">
          <button className="secondary" onClick={() => jump(t - start > 3 || i === 0 ? start : start - steps[i - 1].sec)}>Cofnij</button>
          <button className="primary" onClick={() => toggle(patch)}>{running ? 'Pauza' : t > 0 ? 'Wznów' : 'Start'}</button>
          <button className="secondary" onClick={() => jump(start + s.sec)}>Pomiń</button>
        </div>
      </div>
      {show && (
        <div className="cue">
          {!s.ex && <b>Za chwilę: {EX[show].name}</b>}
          <Figure id={show} />
          <p>{EX[show].cue}</p>
          {EX[show].scale && <p className="muted">{EX[show].scale}</p>}
          <Films id={show} />
        </div>
      )}
      {s.ex && next?.ex && <p className="muted">Potem: {EX[next.ex].name}</p>}
    </>
  );
}

function Clock({ block, a, now, patch, sound, data }: Props<Extract<Block, { kind: 'clock' }>>) {
  const t = Math.min(block.sec, elapsed(a.timer, now));
  const running = a.timer.since !== null;
  useCues(block.sec - t, block.id, running, sound);
  const prev = data.sessions.findLast((s) => s.result?.blockId === block.id)?.result;
  const base = { blockId: block.id, title: block.title };
  const setRounds = (n: number) => patch(() => ({ rounds: n, result: n ? { ...base, rounds: n } : undefined }));
  const finished = block.goal === 'time' && a.result?.sec !== undefined;

  return (
    <>
      <div className="timer">
        <div className="digits">{mmss(block.sec - t)}</div>
        {!finished && t < block.sec && (
          <div className="buttons">
            <button className={running ? 'secondary' : 'primary'} onClick={() => toggle(patch)}>{running ? 'Pauza' : t > 0 ? 'Wznów' : 'Start'}</button>
            {block.goal === 'time' && t > 0 && (
              <button className="primary" onClick={() => patch((x) => {
                const sec = Math.round(elapsed(x.timer, Date.now()));
                return { timer: { accum: sec, since: null }, result: { ...base, sec } };
              })}>Mam to</button>
            )}
          </div>
        )}
        {finished && <p>Twój czas: {mmss(a.result!.sec!)}</p>}
        {!finished && t >= block.sec && <p>Koniec czasu.</p>}
        {block.goal === 'rounds' && (
          <div className="stepper">
            <button aria-label="Odejmij rundę" onClick={() => setRounds(Math.max(0, a.rounds - 1))}>−</button>
            <span><b>{a.rounds}</b> pełnych rund</span>
            <button aria-label="Dodaj rundę" onClick={() => setRounds(a.rounds + 1)}>+</button>
          </div>
        )}
        {prev && <p className="muted">Ostatnio: {prev.sec !== undefined ? mmss(prev.sec) : `${prev.rounds} rund`}</p>}
      </div>
      {block.items.map((x, i) => <ExInfo key={i} id={x.ex} extra={x.amount} />)}
    </>
  );
}

function Strength({ block, a, now, patch, data }: Props<Extract<Block, { kind: 'strength' }>>) {
  const t = elapsed(a.timer, now);
  return (
    <>
      <p className={t > block.sec ? 'late' : 'muted'}>
        Czas bloku: {mmss(t)} z {mmss(block.sec)}{t > block.sec && '. Zostaw resztę serii i przejdź dalej.'}
      </p>
      {block.lifts.map((l) => <LiftCard key={l.ex} lift={l} a={a} patch={patch} data={data} />)}
    </>
  );
}

function LiftCard({ lift, a, patch, data }: { lift: Lift; a: Active; patch: Patch; data: Data }) {
  const sug = suggest(lift, data.sessions, data.settings, a.week);
  const logged = a.sets[lift.ex] ?? [];
  const body = lift.start === undefined;
  const [kg, setKg] = useState(logged.at(-1)?.kg ?? sug.kg);
  const [reps, setReps] = useState(logged.at(-1)?.reps ?? lift.lo);
  const step = data.settings.step;
  const setSets = (fn: (s: SetLog[]) => SetLog[]) => (x: Active) => ({ sets: { ...x.sets, [lift.ex]: fn(x.sets[lift.ex] ?? []) } });

  const add = () => {
    unlockSound();
    patch((x) => ({ ...setSets((s) => [...s, { kg: body ? 0 : kg, reps }])(x), rest: { endsAt: Date.now() + lift.rest * 1000, sec: lift.rest } }));
  };

  return (
    <section className="lift">
      <ExInfo id={lift.ex} extra={`${lift.sets} × ${lift.lo}–${lift.hi}`} />
      <p className="small">{sug.note}</p>
      {logged.length > 0 && (
        <p className="logged">
          {logged.map((s, i) => <span key={i}>{body ? s.reps : `${num(s.kg)} × ${s.reps}`}</span>)}
          <button className="ghost" onClick={() => patch((x) => ({ ...setSets((s) => s.slice(0, -1))(x), rest: null }))}>Cofnij serię</button>
        </p>
      )}
      {logged.length < lift.sets ? (
        <>
          {!body && (
            <div className="stepper">
              <button aria-label="Mniej kilogramów" onClick={() => setKg(roundKg(kg - step, data.settings))}>−</button>
              <span><b>{num(kg)} kg</b> {perSide(kg)}</span>
              <button aria-label="Więcej kilogramów" onClick={() => setKg(roundKg(kg + step, data.settings))}>+</button>
            </div>
          )}
          <div className="stepper">
            <button aria-label="Mniej powtórzeń" onClick={() => setReps(Math.max(1, reps - 1))}>−</button>
            <span><b>{reps}</b> powtórzeń</span>
            <button aria-label="Więcej powtórzeń" onClick={() => setReps(reps + 1)}>+</button>
          </div>
          <button className="primary wide" onClick={add}>Zapisz serię {logged.length + 1} z {lift.sets}</button>
        </>
      ) : <p className="ok">Wszystkie serie zrobione.</p>}
    </section>
  );
}

function Rest({ rest, now, sound, patch }: { rest: NonNullable<Active['rest']>; now: number; sound: boolean; patch: Patch }) {
  const left = Math.max(0, (rest.endsAt - now) / 1000);
  useCues(left, rest.endsAt, true, sound);
  return (
    <div className="rest">
      <span>{left > 0 ? <>Przerwa <b>{mmss(left)}</b></> : <b>Następna seria</b>}</span>
      {left > 0 && <button className="ghost" onClick={() => patch((x) => ({ rest: x.rest && { ...x.rest, endsAt: x.rest.endsAt + 30000 } }))}>+30 s</button>}
      <button className="ghost" onClick={() => patch(() => ({ rest: null }))}>{left > 0 ? 'Pomiń' : 'Zamknij'}</button>
    </div>
  );
}
