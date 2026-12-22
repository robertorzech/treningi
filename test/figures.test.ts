import test from 'node:test';
import assert from 'node:assert/strict';
import { FIG, LEN, solve } from '../src/lib/figures.ts';
import { EX } from '../src/lib/plan.ts';

test('każde ćwiczenie ma rysunek o poprawnych proporcjach', () => {
  assert.deepEqual(Object.keys(FIG).sort(), Object.keys(EX).sort());
  const bad: string[] = [];
  const dist = (a: number[], b: number[]) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  for (const [id, fig] of Object.entries(FIG)) fig.poses.forEach((p, n) => {
    const b = solve(fig, p);
    const torso = dist(p.h, p.s);
    if (Math.abs(torso - LEN.torso) > 2) bad.push(`${id}${n} tułów ${torso.toFixed(1)}`);
    for (const i of [0, 1]) {
      const arm = dist(b.sh[i], b.hands[i]), leg = dist(b.hip[i], b.feet[i]);
      if (arm > 2 * LEN.arm + 1) bad.push(`${id}${n} ręka ${arm.toFixed(1)}`);
      if (leg > 2 * LEN.leg + 1) bad.push(`${id}${n} noga ${leg.toFixed(1)}`);
      for (const [x, y] of [b.elbows[i], b.knees[i], b.hands[i], b.feet[i], b.head]) {
        if (x < 4 || x > 236 || y < 4 || y > 186) bad.push(`${id}${n} poza rysunkiem ${x.toFixed(0)},${y.toFixed(0)}`);
      }
    }
  });
  assert.deepEqual(bad, []);
});
