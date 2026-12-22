import { memo, useEffect, useState } from 'react';
import type { Fig, P, Pose, Ref } from '../lib/figures.ts';
import { FIG, blend, pair, solve } from '../lib/figures.ts';
import { EX } from '../lib/plan.ts';

const HOLD = 0.3;
const path = (...pts: P[]) => 'M' + pts.map((p) => p.map((n) => n.toFixed(1)).join(' ')).join('L');

/** Poza w danej sekundzie: tam i z powrotem przez wszystkie fazy. */
function poseAt(fig: Fig, sec: number): Pose {
  const { poses } = fig;
  const move = fig.sec ?? 1.1;
  const hold = move < 1 ? 0 : HOLD;
  const legs = (poses.length - 1) * 2;
  const x = (sec / (move + hold)) % legs;
  const i = Math.floor(x);
  const at = (k: number) => poses[k < poses.length ? k : legs - k];
  const t = Math.min(1, (x - i) * (move + hold) / move);
  return blend(at(i), at(i + 1), t * t * (3 - 2 * t));
}

function Body({ fig, pose }: { fig: Fig; pose: Pose }) {
  const b = solve(fig, pose);
  const toes = pair(fig.toe ?? (fig.front ? [[-7, 4], [7, 4]] : [12, 3]));
  const at = (r: Ref): P =>
    r === 'hands' || r === 'hand0' ? b.hands[0] : r === 'hand1' ? b.hands[1] : r === 'foot' ? b.feet[0] : r === 'neck' ? pose.s : r;
  const mx = (pose.h[0] + pose.s[0]) / 2, my = (pose.h[1] + pose.s[1]) / 2 + (pose.bow ?? 0) * 2;
  const limb = (i: number) => (
    <g className={i === 1 && !fig.front ? 'far' : undefined}>
      <path d={path(b.hip[i], b.knees[i], b.feet[i], [b.feet[i][0] + toes[i][0], b.feet[i][1] + toes[i][1]])} />
      {i === 0 && !fig.front && <path className="gap" d={path(b.sh[i], b.elbows[i], b.hands[i])} />}
      <path d={path(b.sh[i], b.elbows[i], b.hands[i])} />
    </g>
  );
  return (
    <>
      <path className="floor" d="M6 188H234" />
      {fig.props?.map((p, i) => {
        if (p.t === 'solid') return <path key={i} className="solid" d={path(...p.pts)} />;
        if ((p.t === 'band' || p.t === 'strap') && p.from !== 'hand0') return <path key={i} className={p.t} d={path(at(p.from), at(p.to))} />;
        if (p.t === 'rope') {
          const [l, r] = b.hands;
          // Stopy w górze = lina pod stopami.
          const k = (b.feet[0][1] - 171) / 9;
          const y = (186 - 196 * k - l[1] / 4) / 0.75;
          return <path key={i} className="band" d={`M${l}C${l[0] - 14} ${y} ${r[0] + 14} ${y} ${r}`} />;
        }
        return null;
      })}
      {limb(1)}
      <path d={`M${pose.h}Q${mx} ${my} ${pose.s}`} className="torso" />
      {fig.front && <path d={path(b.sh[0], b.sh[1])} />}
      <circle className="head" cx={b.head[0]} cy={b.head[1]} r="10.5" />
      {limb(0)}
      {fig.props?.map((p, i) => {
        const h = b.hands[0];
        if (p.t === 'bar') {
          const c: P = p.at === 'hands' ? h : p.at === 'back' ? [pose.s[0] - 7, pose.s[1] - 3] : [pose.s[0] + 9, pose.s[1] - 4];
          return <g key={i}><circle className="disc" cx={c[0]} cy={c[1]} r="19" /><circle className="hub" cx={c[0]} cy={c[1]} r="3.5" /></g>;
        }
        if (p.t === 'band' && p.from === 'hand0') return <path key={i} className="band" d={path(b.hands[0], b.hands[1])} />;
        if (p.t === 'plate') return <circle key={i} className="disc" cx={h[0]} cy={h[1] + 12} r="14" />;
        if (p.t === 'wheel') return <g key={i}><circle className="disc" cx={h[0]} cy={h[1]} r="13" /><circle className="hub" cx={h[0]} cy={h[1]} r="3.5" /></g>;
        if (p.t === 'dot') return <circle key={i} className="hub" cx={p.at[0]} cy={p.at[1]} r="5" />;
        if (p.t === 'kneeband') {
          const near = (j: number): P => [b.knees[j][0] * 0.8 + b.hip[j][0] * 0.2, b.knees[j][1] * 0.8 + b.hip[j][1] * 0.2];
          const [l, r] = [near(0), near(1)];
          return fig.front ? <path key={i} className="band" d={path(l, r)} /> : <circle key={i} className="kneeband" cx={l[0]} cy={l[1]} r="7" />;
        }
        return null;
      })}
    </>
  );
}

export const Figure = memo(function Figure({ id }: { id: string }) {
  const fig = FIG[id];
  const [sec, setSec] = useState(0);
  const [still] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    if (still) return;
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => { setSec(Math.max(0, t - t0) / 1000); raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [id, still]);
  if (!fig) return null;
  const label = `Rysunek: ${EX[id].name}`;
  if (still) {
    return (
      <div className="figure two" role="img" aria-label={label}>
        {[fig.poses[0], fig.poses[fig.poses.length - 1]].map((p, i) => <svg key={i} viewBox="0 -18 240 212"><Body fig={fig} pose={p} /></svg>)}
      </div>
    );
  }
  return <svg className="figure" viewBox="0 -18 240 212" role="img" aria-label={label}><Body fig={fig} pose={poseAt(fig, sec)} /></svg>;
});

export function Films({ id }: { id: string }) {
  const q = encodeURIComponent(`${EX[id].name.replace(/[„”()]/g, '')} ćwiczenie technika`);
  return <a className="films" href={`https://www.youtube.com/results?search_query=${q}`} target="_blank" rel="noreferrer">Szukaj filmów na YouTube</a>;
}
