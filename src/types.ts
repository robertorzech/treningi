export type DayId = 'A' | 'B' | 'C';

export interface Exercise {
  name: string;
  cue: string;
  /** Łatwiejsza albo trudniejsza wersja. */
  scale?: string;
}

/** Jeden odcinek na minutniku. `ex` puste = przerwa. */
export interface Step { ex: string | null; sec: number; note?: string }

export interface Lift {
  ex: string;
  sets: number;
  lo: number;
  hi: number;
  rest: number;
  /** Ciężar na pierwszy raz, razem ze sztangą. Brak = masa ciała. */
  start?: number;
}

export type Block =
  | { kind: 'steps'; id: string; title: string; info: string; steps: Step[] }
  | { kind: 'strength'; id: string; title: string; info: string; sec: number; lifts: Lift[] }
  | {
      kind: 'clock'; id: string; title: string; info: string; sec: number;
      goal: 'rounds' | 'time'; items: { ex: string; amount: string }[];
    };

export interface Day { id: DayId; name: string; focus: string }

export interface SetLog { kg: number; reps: number }

/** Minutnik oparty na zegarze, więc działa też po zablokowaniu telefonu. */
export interface TimerState { accum: number; since: number | null }

export interface ClockResult { blockId: string; title: string; rounds?: number; sec?: number }

export interface Active {
  day: DayId;
  week: number;
  startedAt: number;
  block: number;
  timer: TimerState;
  sets: Record<string, SetLog[]>;
  rest: { endsAt: number; sec: number } | null;
  rounds: number;
  result?: ClockResult;
}

export interface Session {
  id: string;
  day: DayId;
  week: number;
  deload: boolean;
  at: number;
  minutes: number;
  sets: Record<string, SetLog[]>;
  result?: ClockResult;
}

export interface Run { id: string; at: number; km: number; min: number }

export interface Settings { step: number; plates: number; sound: boolean }

export interface Data {
  version: 1;
  sessions: Session[];
  runs: Run[];
  settings: Settings;
  active: Active | null;
  settingsAt?: number;
  /** Identyfikatory usuniętych wpisów, żeby nie wróciły z drugiego urządzenia. */
  deleted?: Record<string, number>;
}
