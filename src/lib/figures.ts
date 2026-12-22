/**
 * Własne rysunki ćwiczeń. Każda poza podaje biodro, bark, dłonie i kostki,
 * a łokcie i kolana wylicza `solve`. Postać z boku patrzy w prawo.
 * Płótno: 240 × 200, podłoga na y = 185.
 */
export type P = [number, number];
export interface Pose {
  h: P; s: P;
  /** Jedna dłoń/kostka = obie w tym samym miejscu. */
  a: P | [P, P];
  f: P | [P, P];
  /** Wygięcie pleców, dodatnie = w dół. */
  bow?: number;
  /** Środek głowy względem barku, gdy nie leży w linii tułowia. */
  head?: P;
}
/** Punkt stały albo miejsce na ciele. */
export type Ref = P | 'hands' | 'hand0' | 'hand1' | 'neck' | 'foot';
export type Prop =
  | { t: 'bar'; at: 'hands' | 'back' | 'front' }
  | { t: 'solid'; pts: P[] }
  | { t: 'band' | 'strap'; from: Ref; to: Ref }
  | { t: 'dot'; at: P }
  | { t: 'wheel' | 'plate' | 'rope' | 'kneeband' };
export interface Fig {
  poses: Pose[];
  props?: Prop[];
  front?: boolean;
  /** Proste ręce, bez zginania łokci. */
  straight?: boolean;
  /** Kierunek stopy; domyślnie palcami w przód. */
  toe?: P | [P, P];
  /** Strona zgięcia łokci w widoku z przodu. */
  elbow?: [number, number];
  /** Sekundy na jedną fazę ruchu. */
  sec?: number;
}

export const LEN = { arm: 26, leg: 38, torso: 48 };
export const pair = (v: P | [P, P]): [P, P] => (Array.isArray(v[0]) ? (v as [P, P]) : [v as P, v as P]);

function bend(a: P, b: P, len: number, side: number): P {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const d = Math.hypot(dx, dy) || 0.001;
  // Prawie wyprostowana kończyna ma wyglądać na prostą.
  const ease = Math.min(1, Math.max(0, (1 - d / (2 * len)) / 0.1));
  const h = Math.sqrt(Math.max(0, len * len - (d * d) / 4)) * side * ease;
  return [(a[0] + b[0]) / 2 + (dy / d) * h, (a[1] + b[1]) / 2 - (dx / d) * h];
}

export function solve(fig: Fig, p: Pose) {
  const [w, q] = fig.front ? [14, 7] : [0, 0];
  const sh: [P, P] = [[p.s[0] - w, p.s[1]], [p.s[0] + w, p.s[1]]];
  const hip: [P, P] = [[p.h[0] - q, p.h[1]], [p.h[0] + q, p.h[1]]];
  const hands = pair(p.a), feet = pair(p.f);
  const es = fig.elbow ?? (fig.front ? [-1, 1] : [-1, -1]);
  const ks = fig.front ? [-1, 1] : [1, 1];
  const mid = (a: P, b: P): P => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const elbows = [0, 1].map((i) => (fig.straight ? mid(sh[i], hands[i]) : bend(sh[i], hands[i], LEN.arm, es[i])));
  const knees = [0, 1].map((i) => bend(hip[i], feet[i], LEN.leg, ks[i]));
  const tx = p.s[0] - p.h[0], ty = p.s[1] - p.h[1], tl = Math.hypot(tx, ty);
  const head: P = p.head ? [p.s[0] + p.head[0], p.s[1] + p.head[1]] : [p.s[0] + (tx / tl) * 19, p.s[1] + (ty / tl) * 19];
  return { sh, hip, hands, feet, elbows, knees, head };
}

const mix = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const mix2 = (a: P | [P, P], b: P | [P, P], t: number): [P, P] => {
  const x = pair(a), y = pair(b);
  return [mix(x[0], y[0], t), mix(x[1], y[1], t)];
};
export function blend(a: Pose, b: Pose, t: number): Pose {
  return {
    h: mix(a.h, b.h, t), s: mix(a.s, b.s, t), a: mix2(a.a, b.a, t), f: mix2(a.f, b.f, t),
    bow: (a.bow ?? 0) + ((b.bow ?? 0) - (a.bow ?? 0)) * t,
    head: a.head && b.head ? mix(a.head, b.head, t) : undefined,
  };
}

const UP: P = [2, -11], BACK: P = [-11, 1];
const FLOOR_BENCH: Prop[] = [{ t: 'solid', pts: [[58, 128], [152, 128]] }, { t: 'solid', pts: [[72, 128], [72, 185]] }, { t: 'solid', pts: [[142, 128], [142, 185]] }];
const PULLBAR: Prop[] = [{ t: 'dot', at: [120, 10] }];
const stand = (a: P | [P, P]): Pose => ({ h: [120, 105], s: [120, 57], a, f: [120, 180] });
const front = (a: [P, P], dx = 0): Pose => ({ h: [120 + dx, 105], s: [120 + dx, 57], a, f: [[111 + dx, 180], [129 + dx, 180]] });
const PLANK: Pose = { s: [158, 131], h: [113, 148], a: [160, 182], f: [44, 176] };
const PUSH: Pose = { s: [166, 166], h: [119, 170], a: [160, 182], f: [44, 176] };
const QUAD: Pose = { s: [149, 132], h: [102, 144], a: [149, 183], f: [66, 182] };
const ROPE: Fig = {
  front: true, sec: 0.3, props: [{ t: 'rope' }],
  poses: [
    { h: [120, 96], s: [120, 48], a: [[88, 96], [152, 96]], f: [[112, 171], [128, 171]] },
    { h: [120, 107], s: [120, 59], a: [[88, 107], [152, 107]], f: [[112, 180], [128, 180]] },
  ],
};
const LUNGE_UP = (a: P): Pose => ({ h: [146, 105], s: [146, 57], a, f: [150, 180] });
const LUNGE_DOWN = (a: P): Pose => ({ h: [112, 134], s: [112, 86], a, f: [[150, 180], [72, 176]] });
const THRUST: Pose[] = [
  { h: [92, 140], s: [112, 96], a: [117, 88], f: [118, 180] },
  { h: [118, 105], s: [118, 57], a: [124, 49], f: [118, 180] },
  { h: [118, 105], s: [118, 57], a: [121, 6], f: [118, 180] },
];

export const FIG: Record<string, Fig> = {
  squat: { props: [{ t: 'bar', at: 'back' }], poses: [stand([126, 60]), { h: [92, 138], s: [117, 97], a: [123, 100], f: [118, 180] }] },
  frontsquat: { props: [{ t: 'bar', at: 'front' }], poses: [stand([124, 49]), { h: [98, 142], s: [112, 96], a: [116, 88], f: [118, 180] }] },
  airsquat: { poses: [stand([124, 108]), { h: [92, 138], s: [117, 97], a: [168, 95], f: [118, 180] }] },
  bench: { props: [...FLOOR_BENCH, { t: 'bar', at: 'hands' }], poses: [{ s: [90, 118], h: [138, 118], a: [92, 68], f: [165, 180] }, { s: [90, 118], h: [138, 118], a: [98, 103], f: [165, 180] }] },
  incline: {
    props: [{ t: 'solid', pts: [[60, 90], [130, 130], [152, 128]] }, { t: 'solid', pts: [[84, 104], [84, 185]] }, { t: 'solid', pts: [[142, 129], [142, 185]] }, { t: 'bar', at: 'hands' }],
    poses: [{ s: [86, 96], h: [128, 119], a: [92, 45], f: [160, 180] }, { s: [86, 96], h: [128, 119], a: [100, 82], f: [160, 180] }],
  },
  deadlift: { props: [{ t: 'bar', at: 'hands' }], poses: [{ h: [92, 135], s: [136, 116], a: [130, 166], f: [120, 180] }, stand([124, 108])] },
  row: { props: [{ t: 'bar', at: 'hands' }], poses: [{ h: [100, 110], s: [140, 84], a: [140, 134], f: [112, 180] }, { h: [100, 110], s: [140, 84], a: [120, 110], f: [112, 180] }] },
  pullup: { props: PULLBAR, toe: [-6, 9], poses: [{ s: [118, 61], h: [116, 109], a: [120, 10], f: [100, 178] }, { s: [108, 34], h: [102, 82], a: [120, 10], f: [84, 150] }] },
  scappull: { props: PULLBAR, straight: true, toe: [-6, 9], poses: [{ s: [118, 62], h: [118, 110], a: [120, 10], f: [104, 181] }, { s: [118, 51], h: [118, 99], a: [120, 10], f: [104, 170] }] },
  hang: { props: PULLBAR, straight: true, toe: [2, 11], sec: 2.5, poses: [{ s: [117, 61], h: [115, 109], a: [120, 10], f: [111, 178] }, { s: [121, 61], h: [123, 109], a: [120, 10], f: [126, 178] }] },
  legraise: { props: PULLBAR, toe: [6, 9], poses: [{ s: [118, 61], h: [118, 109], a: [120, 10], f: [119, 176] }, { s: [116, 61], h: [124, 108], a: [120, 10], f: [192, 80] }] },

  easyrope: { ...ROPE, sec: 0.4 },
  rope: ROPE,
  catcow: { toe: BACK, sec: 1.8, poses: [{ ...QUAD, bow: -16, head: [14, 16] }, { ...QUAD, bow: 14, head: [15, -13] }] },
  birddog: { toe: BACK, poses: [QUAD, { ...QUAD, a: [[200, 126], [149, 183]], f: [[66, 182], [28, 138]] }] },
  worldstretch: { poses: [{ h: [108, 150], s: [152, 131], a: [[152, 181], [160, 168]], f: [[160, 180], [40, 176]] }, { h: [108, 150], s: [152, 131], a: [[152, 181], [147, 80]], f: [[160, 180], [40, 176]] }] },
  bandwalk: { front: true, props: [{ t: 'kneeband' }], poses: [{ h: [110, 118], s: [110, 70], a: [[104, 90], [116, 90]], f: [[98, 180], [122, 180]] }, { h: [122, 120], s: [122, 72], a: [[116, 92], [128, 92]], f: [[98, 180], [152, 180]] }] },
  pullapart: { front: true, straight: true, props: [{ t: 'band', from: 'hand0', to: 'hand1' }], poses: [front([[110, 70], [130, 70]]), front([[55, 57], [185, 57]])] },
  scappush: { straight: true, poses: [PLANK, { ...PLANK, s: [158, 141], h: [112, 154] }] },
  pushup: { poses: [PLANK, PUSH] },
  taps: { poses: [{ ...PLANK, a: [[166, 139], [160, 182]] }, PLANK, { ...PLANK, a: [[160, 182], [166, 139]] }] },
  inchworm: { sec: 1.6, poses: [{ h: [70, 105], s: [70, 57], a: [72, 108], f: [70, 180] }, { h: [66, 106], s: [90, 148], a: [112, 182], f: [70, 180] }, { s: [184, 131], h: [139, 148], a: [186, 182], f: [70, 176] }] },
  goodmorning: { props: [{ t: 'band', from: 'foot', to: 'neck' }], poses: [stand([127, 61]), { h: [96, 110], s: [142, 97], a: [148, 104], f: [120, 180] }] },
  glute: { props: [{ t: 'kneeband' }], poses: [{ s: [80, 174], h: [128, 174], a: [129, 181], f: [160, 180], head: [-19, 0] }, { s: [80, 174], h: [121, 149], a: [129, 181], f: [160, 180], head: [-19, 2] }] },
  burpee: {
    sec: 0.8,
    poses: [stand([124, 108]), { s: [144, 134], h: [96, 140], a: [156, 182], f: [120, 180] }, { s: [154, 131], h: [109, 148], a: [156, 182], f: [40, 176] }, { s: [162, 166], h: [115, 170], a: [156, 182], f: [40, 176] }],
  },
  lunge: { poses: [LUNGE_UP([150, 102]), LUNGE_DOWN([116, 131])] },
  barlunge: { props: [{ t: 'bar', at: 'back' }], poses: [LUNGE_UP([152, 60]), LUNGE_DOWN([118, 89])] },
  bandthruster: { props: [{ t: 'band', from: 'foot', to: 'hands' }], poses: THRUST },
  thruster: { props: [{ t: 'bar', at: 'hands' }], poses: THRUST },
  trxrow: {
    toe: [9, -8], props: [{ t: 'dot', at: [190, 12] }, { t: 'strap', from: [190, 12], to: 'hands' }],
    poses: [{ h: [103, 115], s: [79, 73], a: [123, 49], f: [140, 180] }, { h: [121, 108], s: [108, 62], a: [132, 62], f: [140, 180] }],
  },
  ski: {
    props: [{ t: 'dot', at: [180, 8] }, { t: 'band', from: [180, 8], to: 'hands' }],
    poses: [{ h: [100, 106], s: [120, 62], a: [150, 22], f: [110, 180] }, { h: [92, 112], s: [128, 81], a: [108, 122], f: [110, 180] }],
  },
  bear: { sec: 0.7, poses: [{ s: [152, 132], h: [104, 134], a: [[146, 182], [164, 182]], f: [[84, 178], [66, 178]] }, { s: [152, 132], h: [104, 134], a: [[164, 182], [146, 182]], f: [[66, 178], [84, 178]] }] },
  carry: { sec: 0.6, props: [{ t: 'plate' }], poses: [{ h: [120, 108], s: [120, 60], a: [121, 111], f: [[102, 178], [139, 180]] }, { h: [120, 108], s: [120, 60], a: [121, 111], f: [[139, 180], [102, 178]] }] },

  wheel: { toe: BACK, props: [{ t: 'wheel' }], sec: 1.6, poses: [{ h: [98, 144], s: [140, 121], a: [146, 172], f: [60, 182] }, { h: [124, 154], s: [169, 137], a: [207, 172], f: [60, 182] }] },
  deadbug: {
    toe: UP,
    poses: [
      { s: [90, 174], h: [138, 174], a: [[40, 165], [90, 123]], f: [[176, 136], [211, 168]] },
      { s: [90, 174], h: [138, 174], a: [90, 123], f: [176, 136] },
      { s: [90, 174], h: [138, 174], a: [[90, 123], [40, 165]], f: [[211, 168], [176, 136]] },
    ],
  },
  sideplank: { sec: 1.6, poses: [{ s: [158, 156], h: [111, 171], a: [[184, 182], [156, 105]], f: [40, 178] }, { s: [158, 156], h: [111, 164], a: [[184, 182], [156, 105]], f: [40, 178] }] },
  hollow: { toe: [9, -6], sec: 1.6, poses: [{ s: [92, 176], h: [140, 178], a: [42, 174], f: [214, 178] }, { s: [94, 164], h: [140, 178], a: [46, 146], f: [211, 158] }] },
  pallof: { props: [{ t: 'solid', pts: [[40, 20], [40, 185]] }, { t: 'band', from: [40, 76], to: 'hands' }], poses: [stand([134, 76]), stand([169, 72])] },
  trxtuck: {
    toe: [-4, 10], props: [{ t: 'dot', at: [56, 10] }, { t: 'strap', from: [56, 10], to: 'foot' }],
    poses: [{ s: [178, 131], h: [130, 134], a: [180, 182], f: [56, 140] }, { s: [178, 131], h: [135, 110], a: [180, 182], f: [92, 136] }],
  },
  woodchop: { front: true, props: [{ t: 'solid', pts: [[22, 20], [22, 185]] }, { t: 'band', from: [22, 66], to: 'hands' }], poses: [front([[86, 66], [87, 68]]), front([[152, 78], [153, 80]])] },

  hipflexor: { toe: [[12, 3], BACK], sec: 2, poses: [{ h: [106, 144], s: [106, 96], a: [124, 140], f: [[160, 180], [60, 182]] }, { h: [122, 148], s: [122, 100], a: [140, 144], f: [[160, 180], [60, 182]] }] },
  chest: { front: true, elbow: [-1, -1], sec: 2, props: [{ t: 'solid', pts: [[168, 14], [168, 185]] }], poses: [front([[100, 107], [161, 31]]), front([[86, 105], [161, 31]], -13)] },
  hams: {
    toe: [UP, [12, 3]], sec: 2, props: [{ t: 'solid', pts: [[166, 133], [226, 133]] }, { t: 'solid', pts: [[174, 133], [174, 185]] }, { t: 'solid', pts: [[218, 133], [218, 185]] }],
    poses: [{ h: [108, 106], s: [108, 58], a: [113, 108], f: [[178, 126], [110, 180]] }, { h: [108, 106], s: [143, 73], a: [170, 116], f: [[178, 126], [110, 180]] }],
  },
  pigeon: { toe: [[-9, 2], BACK], sec: 2, poses: [{ h: [110, 168], s: [124, 122], a: [140, 171], f: [[107, 182], [36, 182]] }, { h: [110, 168], s: [156, 155], a: [202, 176], f: [[107, 182], [36, 182]] }] },
  child: { toe: BACK, sec: 2.2, poses: [{ h: [70, 163], s: [84, 117], a: [100, 165], f: [66, 182] }, { h: [70, 163], s: [117, 172], a: [168, 180], f: [66, 182], head: [18, 3] }] },
};
