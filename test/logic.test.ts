import test from 'node:test';
import assert from 'node:assert/strict';
import { BAR, DAYS, EX, blockSec, blocksFor } from '../src/lib/plan.ts';
import { dayKey, daysAgo, elapsed, emptyData, locate, merge, monthCells, nextUp, parseData, sharedText, suggest } from '../src/lib/logic.ts';
import type { DayId, Lift, Session, SetLog } from '../src/types.ts';

const S = emptyData().settings;
const L: Lift = { ex: 'squat', sets: 4, lo: 6, hi: 10, rest: 120, start: 40 };
const ses = (kg: number, reps: number[], deload = false, day: DayId = 'A'): Session => ({
  id: 'x', day, week: 1, deload, at: 1, minutes: 60, sets: { squat: reps.map((r): SetLog => ({ kg, reps: r })) },
});

test('każdy trening ma 60 minut i znane ćwiczenia', () => {
  for (const d of DAYS) for (const w of [1, 2, 3, 4]) {
    const blocks = blocksFor(d.id, w);
    assert.equal(blocks.reduce((s, b) => s + blockSec(b), 0), 3600, `${d.id}${w}`);
    for (const b of blocks) {
      const ids = b.kind === 'strength' ? b.lifts.map((l) => l.ex) : b.kind === 'clock' ? b.items.map((i) => i.ex) : b.steps.flatMap((s) => s.ex ?? []);
      for (const id of ids) assert.ok(EX[id], id);
      if (b.kind === 'strength') {
        // 40 s na serię plus przerwy ma zostawić co najmniej 3 min na talerze i serie wstępne.
        const sec = b.lifts.reduce((s, l) => s + l.sets * (40 + l.rest), 0);
        assert.ok(sec <= b.sec - 180, `${d.id}${w}: ${sec}`);
      }
    }
  }
});

test('progresja ciężaru', () => {
  assert.equal(suggest(L, [], S, 1).kg, 40);
  assert.equal(suggest(L, [ses(40, [10, 10, 10, 10])], S, 2).kg, 42.5);
  assert.equal(suggest(L, [ses(40, [10, 10, 10])], S, 2).kg, 40);
  assert.equal(suggest(L, [ses(40, [10, 9, 8, 8])], S, 2).kg, 40);
  assert.equal(suggest(L, [ses(40, [5, 4])], S, 2).kg, 37.5);
  assert.equal(suggest(L, [ses(85, [10, 10, 10, 10])], S, 2).kg, BAR + 65);
  assert.equal(suggest(L, [ses(60, [8, 8, 8, 8])], S, 4).kg, 47.5);
  assert.equal(suggest(L, [ses(60, [8, 8, 8, 8]), ses(47.5, [10, 10], true)], S, 1).kg, 60);
});

test('kolejność treningów i tygodni', () => {
  assert.deepEqual(nextUp([]), { day: 'A', week: 1 });
  assert.deepEqual(nextUp([ses(1, [1], false, 'C')]), { day: 'A', week: 1 });
  assert.equal(nextUp(Array(9).fill(ses(1, [1]))).week, 4);
  assert.equal(nextUp(Array(12).fill(ses(1, [1]))).week, 1);
});

test('minutnik', () => {
  assert.equal(elapsed({ accum: 5, since: 1000 }, 4000), 8);
  const steps = [{ ex: 'rope', sec: 40 }, { ex: null, sec: 20 }];
  assert.deepEqual(locate(steps, 0), { i: 0, left: 40, start: 0 });
  assert.deepEqual(locate(steps, 40), { i: 1, left: 20, start: 40 });
  assert.equal(locate(steps, 60).i, 2);
});

test('kopia danych', () => {
  const d = { ...emptyData(), sessions: [ses(40, [8])] };
  assert.deepEqual(parseData(JSON.stringify(d)), d);
  assert.throws(() => parseData('{}'));
  assert.throws(() => parseData('null'));
});

test('kalendarz', () => {
  const dec = monthCells(2026, 11); // 1 grudnia 2026 to wtorek
  assert.equal(dec.length, 1 + 31);
  assert.equal(dec[0], null);
  assert.equal(dayKey(dec[1]!), '2026-12-01');
  assert.equal(monthCells(2027, 1).length, 28); // luty zaczyna się w poniedziałek
  const at = (d: number, h: number) => new Date(2026, 11, d, h).getTime();
  assert.equal(daysAgo(at(22, 7), at(22, 21)), 'dzisiaj');
  assert.equal(daysAgo(at(21, 23), at(22, 1)), 'wczoraj');
  assert.equal(daysAgo(at(19, 23), at(22, 1)), '3 dni temu');
});

test('łączenie danych z dwóch urządzeń', () => {
  const at = (id: string, t: number): Session => ({ ...ses(40, [8]), id, at: t });
  const a = { ...emptyData(), sessions: [at('a', 1), at('c', 3)], deleted: { x: 9 } };
  const b = { ...emptyData(), sessions: [at('b', 2), at('x', 4)], settings: { step: 5, plates: 80, sound: true }, settingsAt: 7 };
  const m = merge(a, b);
  assert.deepEqual(m.sessions.map((s) => s.id), ['a', 'b', 'c']);
  assert.equal(m.settings.step, 5);
  assert.equal(sharedText(m), sharedText(merge(b, a)));
  assert.equal(sharedText(merge(m, parseData(sharedText(m)))), sharedText(m));
  assert.ok(!sharedText(m).includes('active'));
});
