import type { Data, DayId, Lift, Session, Settings, Step, TimerState } from '../types.ts';
import { BAR, DAYS, isDeload } from './plan.ts';

export const emptyData = (): Data => ({
  version: 1, sessions: [], runs: [], active: null,
  settings: { step: 2.5, plates: 65, sound: true },
});

/** Następny dzień po ostatnim zrobionym oraz tydzień cyklu 1–4. */
export function nextUp(sessions: Session[]): { day: DayId; week: number } {
  const last = sessions.at(-1);
  const i = last ? (DAYS.findIndex((d) => d.id === last.day) + 1) % DAYS.length : 0;
  return { day: DAYS[i].id, week: (Math.floor(sessions.length / 3) % 4) + 1 };
}

export function roundKg(kg: number, s: Settings): number {
  const max = BAR + Math.floor(s.plates / s.step) * s.step;
  const r = BAR + Math.round((kg - BAR) / s.step) * s.step;
  return Math.min(max, Math.max(BAR, r));
}

export interface Suggestion { kg: number; note: string }

/** Podwójna progresja: najpierw powtórzenia do górnej granicy, potem ciężar. */
export function suggest(lift: Lift, sessions: Session[], s: Settings, week: number): Suggestion {
  const last = sessions.findLast((x) => !x.deload && x.sets[lift.ex]?.length);
  const sets = last?.sets[lift.ex] ?? [];
  const top = sets.length >= lift.sets && sets.every((x) => x.reps >= lift.hi);

  if (lift.start === undefined) {
    if (isDeload(week)) return { kg: 0, note: 'Lekko, z dużym zapasem.' };
    if (!last) return { kg: 0, note: 'Zacznij od 4 serii po 5. Gdy zabraknie sił, dokończ z gumą.' };
    return { kg: 0, note: top ? 'Czas na trudniejszą wersję: słabsza guma, pauza albo plecak.' : 'Spróbuj dodać jedno powtórzenie.' };
  }

  const base = last ? Math.min(...sets.map((x) => x.kg)) : lift.start;
  if (isDeload(week)) return { kg: roundKg(base * 0.8, s), note: 'Lżejszy tydzień, ruch ma być szybki i czysty.' };
  if (!last) return { kg: roundKg(base, s), note: 'Pierwszy raz: dobierz ciężar tak, żeby zostały 2–3 powtórzenia zapasu.' };
  if (top) {
    const up = roundKg(base + s.step, s);
    return up > base
      ? { kg: up, note: `Ostatnio komplet powtórzeń, dokładamy ${String(up - base).replace('.', ',')} kg.` }
      : { kg: roundKg(base, s), note: 'To już cały twój ciężar. Utrudnij: 3 sekundy w dół, pauza albo guma.' };
  }
  if (sets[0].reps < lift.lo) return { kg: roundKg(base - s.step, s), note: 'Ostatnio było za ciężko, schodzimy trochę niżej.' };
  return { kg: roundKg(base, s), note: 'Ten sam ciężar, spróbuj dodać powtórzenie.' };
}

export const elapsed = (t: TimerState, now: number) =>
  t.accum + (t.since === null ? 0 : Math.max(0, now - t.since) / 1000);

/** Który odcinek trwa po `sec` sekundach i ile z niego zostało. */
export function locate(steps: Step[], sec: number): { i: number; left: number; start: number } {
  let start = 0;
  for (let i = 0; i < steps.length; i++) {
    if (sec < start + steps[i].sec) return { i, left: start + steps[i].sec - sec, start };
    start += steps[i].sec;
  }
  return { i: steps.length, left: 0, start };
}

/** Sprawdza wczytaną kopię, żeby zły plik nie zepsuł danych. */
export function parseData(text: string): Data {
  const d = JSON.parse(text) as Partial<Data> | null;
  const ok = d && d.version === 1 && Array.isArray(d.sessions) && Array.isArray(d.runs)
    && d.sessions.every((s) => s && DAYS.some((x) => x.id === s.day) && typeof s.at === 'number' && s.sets && typeof s.sets === 'object')
    && d.runs.every((r) => r && typeof r.km === 'number' && typeof r.min === 'number' && typeof r.at === 'number');
  if (!ok) throw new Error('To nie jest kopia z tej aplikacji.');
  const base = emptyData();
  return { ...base, ...d, settings: { ...base.settings, ...d.settings } } as Data;
}

export const mmss = (sec: number) => {
  const s = Math.max(0, Math.ceil(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};
export const num = (n: number) => String(Math.round(n * 100) / 100).replace('.', ',');
export const perSide = (kg: number) => (kg <= BAR ? 'pusta sztanga' : `po ${num((kg - BAR) / 2)} kg na stronę`);

/** Dzień w czasie lokalnym, np. 2026-12-22. */
export const dayKey = (at: number | Date) => {
  const d = new Date(at);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

/** Dni miesiąca od poniedziałku; null to puste pole przed pierwszym dniem. */
export function monthCells(year: number, month: number): (Date | null)[] {
  const blank = (new Date(year, month, 1).getDay() + 6) % 7;
  const days = new Date(year, month + 1, 0).getDate();
  return [...Array<null>(blank).fill(null), ...Array.from({ length: days }, (_, i) => new Date(year, month, i + 1))];
}

export function daysAgo(at: number, now: number): string {
  const mid = (t: number) => new Date(t).setHours(0, 0, 0, 0);
  const n = Math.round((mid(now) - mid(at)) / 86400000);
  return n <= 0 ? 'dzisiaj' : n === 1 ? 'wczoraj' : `${n} dni temu`;
}

/** Łączy dane z dwóch urządzeń. Wpisy się sumują, usunięte nie wracają, ustawienia biorą nowszą wersję. */
export function merge(local: Data, remote: Data): Data {
  const deleted: Record<string, number> = { ...local.deleted, ...remote.deleted };
  const join = <T extends { id: string; at: number }>(a: T[], b: T[]): T[] =>
    [...new Map([...a, ...b].map((x) => [x.id, x])).values()]
      .filter((x) => !(x.id in deleted))
      .sort((x, y) => x.at - y.at || (x.id < y.id ? -1 : 1));
  const mine = (local.settingsAt ?? 0) > (remote.settingsAt ?? 0);
  return {
    ...local,
    sessions: join(local.sessions, remote.sessions),
    runs: join(local.runs, remote.runs),
    settings: mine ? local.settings : remote.settings,
    settingsAt: mine ? local.settingsAt : remote.settingsAt,
    deleted,
  };
}

/** Część danych, która trafia na GitHuba, w stałej kolejności. */
export function sharedText(d: Data): string {
  const m = merge(d, d);
  const deleted = Object.fromEntries(Object.entries(m.deleted ?? {}).sort(([a], [b]) => (a < b ? -1 : 1)));
  const { step, plates, sound } = m.settings;
  return JSON.stringify({
    version: 1, sessions: m.sessions, runs: m.runs,
    settings: { step, plates, sound }, settingsAt: m.settingsAt ?? 0, deleted,
  }, null, 1);
}
