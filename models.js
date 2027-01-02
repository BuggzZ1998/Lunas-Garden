/* Luna's Garden: models.js (load 2nd, needs engine.js)
   Every shape and mk.* maker, CROPS, LAND, the MODELS gallery list, bounds(), drawModel() and snap(). */

/* ===== Models: every character, building, crop and decoration is its own named piece ===== */
// surface materials (see the shader): each one adds its own fine texture
const WD = 1,
  FUR = 2,
  ST = 3,
  LF = 4,
  CLO = 5,
  GEM = 6,
  MET = 7,
  PLA = 8,
  FOL = 9,
  SKN = 10,
  WAT = 11,
  SOI = 12,
  FEA = 13,
  END = 14;

// basic shapes
const Big = ballG(26, 17),
  Ball = ballG(18, 12),
  Dot = ballG(8, 6),
  Mid = ballG(12, 8),
  EyeB = ballG(16, 10),
  SQ = [
    [1, -1],
    [1, 1],
    [-1, 1],
    [-1, -1],
  ],
  BoxS = extrude(SQ, [0, 0], 0.8, [-1, -0.5, 0, 0, 0.5, 1]),
  Box = extrude(SQ),
  CP = [
    [0, -1],
    [1, -1],
    [1, 1],
    [0, 1],
  ],
  CylS = lathe(CP, 10, 0.8),
  Cyl = lathe(CP, 24, 0.55),
  Cone = lathe(
    [
      [0, -1],
      [1, -1],
      [0, 1],
    ],
    16,
    0.6,
  );

const Pear = lathe(
    curve(
      [
        [0, -1],
        [0.62, -0.93],
        [0.98, -0.45],
        [0.92, 0.1],
        [0.66, 0.62],
        [0.36, 0.92],
        [0, 1],
      ],
      4,
    ),
  ),
  Barrel = lathe([
    [0, -1],
    ...curve(
      [
        [0.78, -1],
        [0.95, -0.45],
        [1, 0],
        [0.95, 0.45],
        [0.78, 1],
      ],
      3,
    ),
    [0, 1],
  ]),
  BarS = lathe(
    [
      [0, -1],
      ...curve(
        [
          [0.78, -1],
          [1, 0],
          [0.78, 1],
        ],
        2,
      ),
      [0, 1],
    ],
    12,
    0.8,
  );

const CC = (k) => [
    [0, -0.42],
    [0.8, -0.62],
    [0.96, -0.55],
    ...curve(
      [
        [1, -0.35],
        [0.88, 0.3],
        [0.5, 0.8],
        [0, 1],
      ],
      k,
    ),
  ],
  Cap = lathe(CC(3), 24, 0.7),
  CapS = lathe(CC(2), 14, 0.9),
  Gill = lathe(
    [
      [0, -0.2],
      [1, -0.3],
      [1, 0.1],
      [0, 0.3],
    ],
    18,
    0.9,
  ),
  Bell = lathe([
    [0, -0.74],
    [0.82, -0.98],
    [1, -0.92],
    ...curve(
      [
        [0.74, -0.5],
        [0.62, 0.2],
        [0.42, 0.78],
        [0, 1],
      ],
      4,
    ),
  ]),
  Pot = lathe(
    [
      [0, -1],
      [0.68, -1],
      [0.8, 0.55],
      [1, 0.6],
      [1, 1],
      [0.8, 1],
      [0.72, 0.7],
      [0, 0.66],
    ],
    18,
    0.8,
  );

const gemP = [
    [0, -1],
    [0.6, -0.92],
    [1, 0.28],
    [0.5, 0.74],
    [0, 1],
  ],
  Gem = lathe(gemP, 6, 0.9),
  Shard = lathe(
    [
      [0, -1],
      [0.7, -0.95],
      [0.95, 0.5],
      [0, 1],
    ],
    5,
    0.9,
  );

const wallP = curve(
    [
      [0.76, -1],
      [0.76, -0.1],
      [0.7, 0.18],
      [0.5, 0.58],
      [0.26, 0.88],
      [0, 1],
    ],
    3,
  ),
  Gable = extrude(
    [
      ...wallP,
      ...wallP
        .slice(0, -1)
        .reverse()
        .map(([x, y]) => [-x, y]),
    ],
    [0, -0.2],
  );

const arcPts = (n, a0, a1, r = 1, oy = 0) =>
  [...Array(n)].map((_, i) => {
    const a = a0 + ((a1 - a0) * i) / (n - 1);
    return [Math.cos(a) * r, Math.sin(a) * r + oy];
  });

const Arch = extrude([
  [1, -1],
  [1, 0.25],
  ...arcPts(9, 0, Math.PI, 1, 0)
    .slice(1, -1)
    .map(([x, y]) => [x, 0.25 + 0.75 * y]),
  [-1, 0.25],
  [-1, -1],
]);

const Heart = extrude(
  [...Array(26)].map((_, i) => {
    const a = (i * TAU) / 26;
    return [
      Math.pow(Math.sin(a), 3) * -1,
      (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16,
    ];
  }),
  [0, 0.1],
);

const Star = extrude(
    [...Array(10)].map((_, i) => {
      const a = (i * Math.PI) / 5 + Math.PI / 2,
        r = i % 2 ? 0.52 : 1;
      return [Math.cos(a) * r, Math.sin(a) * r];
    }),
  ),
  Pad = extrude([[0.12, 0], ...arcPts(20, 0.32, TAU - 0.32)], [0.05, 0], 0.9, [-1, 0, 0, 1]);

const roofP = [
    [-1, -1],
    [-0.87, -0.8],
    [-0.74, -0.36],
    [-0.6, 0.18],
    [-0.36, 0.72],
    [0, 1],
  ],
  roofC = curve(
    [
      ...roofP,
      ...roofP
        .slice(0, -1)
        .reverse()
        .map(([x, y]) => [-x, y]),
    ],
    3,
  ),
  Roof = sheet(roofC),
  awnC = curve(
    [
      [-1, -1],
      [-0.6, 0.35],
      [0, 1],
      [0.6, 0.35],
      [1, -1],
    ],
    4,
  ),
  Awn = sheet(awnC);

const Tail = tube(
    curve(
      [
        [0, 0],
        [0.5, -0.12],
        [0.85, 0.15],
        [0.78, 0.6],
        [0.95, 1],
      ],
      6,
    ),
    (t) => 0.15 - 0.05 * t,
  ),
  Smile = tube(arcPts(9, Math.PI * 1.12, Math.PI * 1.88), () => 0.17, 6),
  Lid = tube(arcPts(9, 0.35, Math.PI - 0.35), (t) => 0.05 + 0.13 * Math.sin(Math.PI * t), 6);

const Hoop = tube(arcPts(25, 0, Math.PI), () => 0.07, 8),
  Hook = tube(
    curve(
      [
        [0, -1],
        [0, 0.4],
        [0.25, 0.9],
        [0.7, 0.9],
        [0.9, 0.5],
      ],
      5,
    ),
    () => 0.07,
    8,
  ),
  Curl = tube(
    [...Array(26)].map((_, i) => {
      const t = i / 25,
        a = t * TAU * 1.6,
        r = 1 - 0.78 * t;
      return [Math.cos(a) * r, Math.sin(a) * r];
    }),
    (t) => 0.13 - 0.05 * t,
    7,
  ),
  Stem = shape(
    ([x, y, z], t) => {
      const r = Math.hypot(x, z) || 1,
        k = Math.min(1, (1 - Math.abs(y)) * 7) * (1 - 0.35 * t);
      return [(x / r) * k + 0.35 * Math.sin(t * 5), y, (z / r) * k];
    },
    8,
    12,
  );

const moonP = (r, w) =>
    tube(
      [...Array(21)].map((_, i) => {
        const a = -1.95 + (3.9 * i) / 20;
        return [Math.cos(a) * r, Math.sin(a) * r];
      }),
      (t) => 0.015 + w * Math.sin(Math.PI * t),
      12,
    ),
  Moonlet = moonP(0.72, 0.27),
  Ring = torus(0.1),
  RingT = torus(0.045),
  RingF = torus(0.2, 20, 8);

const spiral = tube(
  [...Array(34)].map((_, i) => {
    const t = i / 33,
      a = t * TAU * 2.4,
      r = 0.34 + 0.1 * Math.sin(t * 3);
    return [Math.cos(a) * r, t * 2 - 1, Math.sin(a) * r];
  }),
  (t) => 0.09 * (1 - t * 0.6),
  6,
);

// organic shapes: petals, leaves, foliage, stones, flames, wings
const Petal = shape(
    ([x, y, z], t) => {
      const w = 1 - 0.42 * t * t * t - 0.28 * (1 - t) * (1 - t);
      return [x * w, y + 0.1 * Math.pow(t, 6), z * 0.42 - 0.85 * x * x * w + 0.18 * t * t];
    },
    10,
    8,
  ),
  Leaf = shape(
    ([x, y, z], t) => {
      const w = (0.35 + 1.25 * t) * (1.02 - t * t * 0.62) * (t > 0.7 ? 1 - (t - 0.7) * 0.9 : 1);
      return [x * w, y + 0.08 * Math.pow(t, 5), z * 0.32 - 0.5 * Math.abs(x) * w + 0.75 * t * t - 0.15];
    },
    9,
    8,
  ),
  LeafS = shape(([x, y, z], t) => [x * (1 - 0.35 * t * t), y, z * 0.4 - 0.4 * x * x + 0.55 * t * t], 6, 5),
  BladeC = shape(([x, y, z], t) => [x * (1 - 0.75 * t) + 0.0, y, z * 0.5 + 1.6 * t * t], 5, 5);

const lobes = [...Array(15)].map((_, i) => {
    const y = 1 - (2 * (i + 0.5)) / 15,
      r = Math.sqrt(1 - y * y),
      a = i * 2.399;
    return [Math.cos(a) * r, y, Math.sin(a) * r];
  }),
  lump = ([x, y, z], k = 0.2) => {
    let m = -1;
    for (const l of lobes) m = Math.max(m, x * l[0] + y * l[1] + z * l[2]);
    const r = 1 - k * 0.7 + k * Math.pow(clamp((m - 0.76) / 0.24, 0, 1), 0.55);
    return [x * r, y * r, z * r];
  };

const Clump = shape((p) => lump(p), 30, 20),
  ClumpS = shape((p) => lump(p), 17, 11),
  Rock = shape(
    ([x, y, z]) => {
      const q = (v) => Math.sign(v) * Math.pow(Math.abs(v), 0.72),
        r = 0.9 + 0.07 * Math.sin(3 * x + 1.3) * Math.sin(2.6 * y + 2) + 0.06 * Math.sin(3.4 * z + x * 2);
      return [q(x) * r, q(y) * r, q(z) * r];
    },
    12,
    8,
  ),
  RockS = shape(
    ([x, y, z]) => {
      const q = (v) => Math.sign(v) * Math.pow(Math.abs(v), 0.75);
      return [q(x) * 0.9, q(y) * 0.9, q(z) * 0.9];
    },
    8,
    5,
  );

const Drop = shape(
    ([x, y, z], t) => {
      const w = 1.12 * Math.pow(1 - t, 0.42) * (1 - 0.25 * t);
      return [x * w, y, z * w];
    },
    10,
    8,
  ),
  Flame = shape(
    ([x, y, z], t) => {
      const w = 1.2 * Math.pow(1 - t, 0.6);
      return [x * w + 0.32 * Math.sin(t * 4.4) * t, y, z * w];
    },
    10,
    9,
  ),
  Wing = shape(([x, y, z], t) => [x * (0.32 + 0.78 * t), y, z * 0.35 + 0.25 * x * x], 10, 8),
  Ear = shape(
    ([x, y, z], t) => {
      const w = 1.25 * Math.pow(1 - t, 0.55);
      return [x * w, y, z * w - 0.35 * t * (1 - Math.abs(x)) * 0];
    },
    12,
    9,
  );

const Skirt = shape(
    ([x, y, z], t, a) => {
      const e = t < 0.1 ? t / 0.1 : Math.pow(1 - (t - 0.1) / 0.9, 0.8),
        k = 1 + 0.09 * Math.cos(9 * a) * e,
        r = e * k;
      return [
        Math.cos(a) * r,
        t < 0.1
          ? -0.86 - 0.14 * Math.cos(9 * a) * e * e
          : -0.86 + (1.86 * (t - 0.1)) / 0.9 - 0.14 * Math.cos(9 * a) * e * e * (1 - t),
        Math.sin(a) * r,
      ];
    },
    36,
    12,
  ),
  SkirtS = shape(
    ([x, y, z], t, a) => {
      const e = t < 0.12 ? t / 0.12 : Math.pow(1 - (t - 0.12) / 0.88, 0.8),
        r = e * (1 + 0.09 * Math.cos(6 * a) * e);
      return [
        Math.cos(a) * r,
        t < 0.12 ? -0.86 - 0.14 * Math.cos(6 * a) * e * e : -0.86 + (1.86 * (t - 0.12)) / 0.88,
        Math.sin(a) * r,
      ];
    },
    18,
    8,
  );

const Rib = shape(
    ([x, y, z], t, a) => {
      const r = 1 - 0.09 * Math.pow(Math.abs(Math.cos(a * 5)), 6) * Math.sin(Math.PI * t);
      return [x * r, y * (1 - 0.1 * Math.pow(Math.abs(y), 6)), z * r];
    },
    40,
    14,
  ),
  RibHalf = shape(
    ([x, y, z], t, a) => {
      const r = 1 - 0.09 * Math.pow(Math.abs(Math.cos(a * 5)), 6) * Math.sin(Math.PI * t);
      return [Math.max(x * r, 0), y * (1 - 0.1 * Math.pow(Math.abs(y), 6)), z * r];
    },
    40,
    14,
  );

const Feather = shape(([x, y, z], t) => [x * (1 - 0.3 * t), y, z * 0.45 - 0.25 * x * x], 8, 6);

const WOOD = '#b5805a',
  DARKW = '#8d5f4c',
  PALEW = '#cf9c70',
  GOLD = '#ffd98a',
  BRASS = '#e2ab5c',
  INKY = '#43292f',
  IRON = '#7d7690',
  LEAFG = '#6fa58c',
  CREAM = '#fff1d2';

const hz = (i, j = 0) => {
  const s = Math.sin(i * 127.1 + j * 311.7 + 4.7) * 43758.5453;
  return s - Math.floor(s);
};

const shade = (h, k) =>
  '#' +
  [1, 3, 5]
    .map((i) =>
      clamp(Math.round(parseInt(h.slice(i, i + 2), 16) * k), 0, 255)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('');

// a lighter or darker colour. Wood stays wood
const tn = (h, k) => {
  const c = shade(h, k);
  if (TIMBER.has(h)) TIMBER.add(c);
  return c;
};

let lowPoly = false;

// parts in these colours are wood, and get the storybook look's painted grain
const WOODY = new Set([WOOD, DARKW, PALEW, '#9c6b4d', '#9a6950', '#84573f', '#8a6f72', '#75607c']);

// Every wooden part looks like the logs around the garden beds. These are the browns that are always wood, whoever forgets to say so,
// unless the part is one of the small round shapes (buttons, rings, caps) that are made of something else
const TIMBER = new Set([
    ...[...WOODY].slice(0, 6),
    ...[
      '#8d5f4c',
      '#b5805a',
      '#cf9c70',
      '#9a6a52',
      '#a97558',
      '#c08a62',
      '#a56d4c',
      '#a8734f',
      '#8d6250',
      '#a3745a',
    ],
    ...[
      '#75594a',
      '#8d6a55',
      '#a8805f',
      '#84644c',
      '#c98a5a',
      '#a86c46',
      '#75503c',
      '#e0b071',
      '#b98464',
      '#c9966c',
    ],
    ...['#c08468', '#96594b', '#ab6c5c', '#a8745a', '#8b6a55', '#e8c193', '#e8c79a'], // the cottage roof and its edges
    // the browns of the first set of models: the cottage, the stall, the board and the rest
    ...[
      '#94664f',
      '#c0906a',
      '#c59069',
      '#9c6a62',
      '#9a7f6c',
      '#a78670',
      '#6d4838',
      '#7a4f3a',
      '#c98a6a',
      '#b98660',
    ],
    ...['#c99a68', '#a98a5c', '#dba878', '#7f6156', '#8a6a5c', '#a5755a'],
  ]),
  NOTWOOD = new Set([
    Ball,
    Dot,
    Mid,
    Big,
    Ring,
    RingF,
    RingT,
    Hoop,
    Smile,
    Heart,
    Star,
    Skirt,
    Cone,
    Moonlet,
  ]);

// add one part: shape, colour, position, half-size, options (m material, r rounding, e self-glow, o outline, a see-through, sway wind)
function P(to, geo, c, x, y, z, sx, sy = sx, sz = sx, q = {}) {
  const n = new Node(x, y, z),
    m = Math.min(sx, sy, sz),
    M = Math.max(sx, sy, sz);
  if (geo === Ball) geo = M < 4 ? Dot : M < 8 ? Mid : M >= 14 && !lowPoly ? Big : Ball;
  if (geo === Box && m < 4.5) geo = BoxS;
  if (geo === Cyl && Math.min(sx, sz) < 4.8) geo = CylS;
  if (geo === Clump && (lowPoly || M < 13)) geo = ClumpS;
  if (geo === Rock && M < 6) geo = RockS;
  if (geo === Leaf && M < 5) geo = LeafS;
  if (geo === Skirt && lowPoly) geo = SkirtS;
  if (geo === Barrel && m < 6) geo = BarS;
  if (geo === Cap && (M < 13 || (lowPoly && M < 24))) geo = CapS;
  const timber = q.m === WD || (q.m === undefined && !q.e && !q.a && TIMBER.has(c) && !NOTWOOD.has(geo));
  n.g = {
    geo,
    h: [sx, sy, sz],
    rad: geo.flat ? 0 : (q.r ?? m * 0.55),
    c: C(c),
    e: q.e || 0,
    o: q.o === undefined ? (m < 1.5 ? 0 : m < 2.4 ? 0.6 : 1) : q.o,
    a: q.a || 1,
    sway: q.sway || 0,
    sp: (timber ? WD : q.m || 0) + Math.min(0.95, q.sp ?? (timber ? 0.16 : 0.32)),
    wd: timber || WOODY.has(c),
  };
  if (q.rot) n.r = q.rot;
  return to.add(n);
}

const G = (to, x = 0, y = 0, z = 0, rot) => {
  const n = to.add(new Node(x, y, z));
  if (rot) n.r = rot;
  return n;
};

function shine(to, c, size, a, x = 0, y = 0, z = 0) {
  const n = to.add(new Node(x, y, z));
  n.glow = [size, C(c), a];
  return n;
}

// little helpers used by many models
function leafRing(n, k, y, len, w, tilt, c, o = {}) {
  for (let i = 0; i < k; i++) {
    const a = (i * TAU) / k + (o.off || 0),
      l = G(n, Math.sin(a) * (o.rad ?? 3), y, Math.cos(a) * (o.rad ?? 3), [
        0,
        a + (o.j || 0) * (hz(i, k) - 0.5),
        0,
      ]),
      t = G(l, 0, 0, 0, [tilt + (o.jt ?? 0.1) * (hz(i, y) - 0.5), 0, 0]),
      q = len * (1 - (o.jl ?? 0.12) * hz(k, i));
    P(t, o.geo || Petal, o.alt && i % 2 ? o.alt : c, 0, q * 0.9, 0, w, q, w * 0.62, {
      m: LF,
      e: o.e || 0,
      o: o.o ?? 0.75,
      sway: o.sway ?? 0.035,
      sp: 0.25,
    });
  }
}

function lantern(to, k) {
  const n = G(to);
  n.s = [k, k, k];
  P(n, Hoop, BRASS, 0, -2.5, 0, 5, 7, 5, { m: MET, o: 0.6 });
  P(n, Ball, BRASS, 0, -5, 0, 2, 2, 2, { m: MET, o: 0.4 });
  P(n, Skirt, '#c98a50', 0, -7.6, 0, 9, 3.6, 9, { m: MET, sp: 0.7 });
  P(n, Cyl, BRASS, 0, -10.4, 0, 7.4, 1, 7.4, { m: MET, o: 0.5 });
  P(n, Flame, '#fff0b0', 0, -17, 0, 2.8, 5, 2.8, { e: 2.6, o: 0 });
  P(n, Flame, '#ffae4a', 0, -17, 0, 4, 6.4, 4, { e: 1.5, o: 0, a: 0.6 });
  P(n, Cyl, '#ffe6a0', 0, -17.4, 0, 6.2, 6.4, 6.2, { e: 0.8, r: 2.5, sp: 0.9, a: 0.42, o: 0 });
  for (let i = 0; i < 4; i++)
    P(
      n,
      Cyl,
      '#c98a50',
      Math.cos((i * TAU) / 4 + 0.78) * 6.5,
      -17.3,
      Math.sin((i * TAU) / 4 + 0.78) * 6.5,
      0.95,
      7,
      0.95,
      { m: MET, o: 0.4 },
    );
  P(n, RingT, BRASS, 0, -17.3, 0, 6.7, 9, 6.7, { m: MET });
  P(n, Cyl, '#c98a50', 0, -24.8, 0, 7.6, 1.4, 7.6, { m: MET, r: 1.1, o: 0.7 });
  P(n, Cyl, BRASS, 0, -26.8, 0, 5.6, 1.2, 5.6, { m: MET, r: 1, o: 0.5 });
  shine(n, '#ffb45c', 74, 0.5, 0, -17, 0);
  return n;
}

const vine = (n, pts, c = LEAFG, fl) =>
  pts.forEach(([x, y, z, s = 1], i) => {
    const a = hz(i, x) * TAU;
    for (let k = 0; k < 3; k++)
      P(
        n,
        LeafS,
        k % 2 ? c : tn(c, 1.14),
        x + Math.cos(a + k * 2.1) * 3 * s,
        y + Math.sin(a + k * 2.1) * 3 * s,
        z,
        2.7 * s,
        4.2 * s,
        2 * s,
        { m: LF, o: 0.4, rot: [0.35, 0, a + k * 2.1 - 1.57], sway: 0.008 },
      );
    if (fl && i % 2 === 0) bud(n, x, y + 1, z + 2.4, 2.5 * s, fl[((i / 2) % fl.length) | 0]);
  });

function bud(n, x, y, z, s, c) {
  for (let i = 0; i < 5; i++) {
    const a = (i * TAU) / 5;
    P(n, Dot, c, x + Math.cos(a) * s * 0.8, y + Math.sin(a) * s * 0.8, z, s * 0.62, s * 0.62, s * 0.4, {
      o: 0,
      e: 0.18,
    });
  }
  P(n, Dot, '#ffe59a', x, y, z + s * 0.35, s * 0.42, s * 0.42, s * 0.36, { o: 0, e: 0.6 });
}

const rocks = (n, k, rx, rz, s, c = '#a9a3b8', y = 2) => {
  for (let i = 0; i < k; i++) {
    const a = (i * TAU) / k + hz(i, k) * 0.25;
    P(
      n,
      Rock,
      tn(c, 0.88 + 0.24 * hz(i, 3)),
      Math.cos(a) * rx,
      y,
      Math.sin(a) * rz,
      s * (0.8 + 0.4 * hz(i)),
      s * 0.72,
      s * (0.8 + 0.3 * hz(i, 2)),
      { m: ST, o: 0.7, rot: [0, hz(i, 5) * 3, 0] },
    );
  }
};

const dew = (n, L) =>
  L.forEach(([x, y, z, s = 1.1]) => P(n, Dot, '#eafcff', x, y, z, s, s * 0.9, s, { o: 0, e: 0.5, sp: 0.95 }));

// rows of real rounded roof tiles that follow the curve of a roof
function tiles(n, C2, w, h, d, y, cs, step = 11, wide = 13, lift = 2) {
  const pts = C2.map(([x, q]) => [x * w, q * h]),
    L = [0];
  for (let i = 1; i < pts.length; i++)
    L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const half = L[L.length - 1] / 2,
    at = (s) => {
      let i = 1;
      while (i < L.length - 1 && L[i] < s) i++;
      const t = (s - L[i - 1]) / (L[i] - L[i - 1]),
        a = pts[i - 1],
        b = pts[i];
      return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, Math.atan2(b[1] - a[1], b[0] - a[0])];
    };
  const rows = Math.floor(half / step),
    cols = Math.round((d * 2) / wide);
  for (const s of [0, 1])
    for (let r = 0; r < rows; r++) {
      const u = step * (r + 0.42),
        [x, q, a] = at(s ? 2 * half - u : u);
      for (let c = 0; c < cols + (r % 2); c++) {
        const z = -d + (c + (r % 2 ? 0 : 0.5)) * ((d * 2) / cols),
          ew = r % 2 && (c === 0 || c === cols) ? 0.5 : 1;
        P(
          n,
          BoxS,
          tn(cs[Math.floor(hz(r * 7 + s * 3, c) * cs.length)], 0.93 + 0.14 * hz(c, r)),
          x - Math.sin(a) * lift,
          y + q + Math.cos(a) * lift,
          z + (ew < 1 ? ((c ? -1 : 1) * d * 0.5) / cols : 0),
          step * 0.68,
          2,
          (d / cols) * 0.93 * ew,
          { r: 1.7, m: WD, o: 0.42, sp: 0.16, rot: [0, 0, a + (s ? -0.1 : 0.1)] },
        );
      }
    }
}

function mkface(to, y, z, gap, n, o = {}) {
  const eyes = [-1, 1].map((s) => {
    const e = G(to, s * gap, y, z);
    P(e, EyeB, INKY, 0, 0, 0, n, n * 1.32, n * 0.66, { o: 0, sp: 0.6 });
    P(e, EyeB, o.iris || '#8a5a4a', 0, -n * 0.42, n * 0.2, n * 0.74, n * 0.72, n * 0.5, { o: 0, e: 0.12 });
    P(e, EyeB, INKY, 0, -n * 0.05, n * 0.38, n * 0.46, n * 0.62, n * 0.36, { o: 0 });
    P(e, Dot, '#ffffff', -n * 0.3, n * 0.5, n * 0.62, n * 0.36, n * 0.4, n * 0.2, { o: 0, e: 0.9 });
    P(e, Dot, '#ffffff', n * 0.32, -n * 0.45, n * 0.62, n * 0.17, n * 0.19, n * 0.12, { o: 0, e: 0.8 });
    return e;
  });
  for (const s of [-1, 1]) {
    if (o.lid !== 0)
      P(to, Lid, INKY, s * gap, y + n * 0.42, z + n * 0.12, n * 1.16, n * 1.1, n, {
        o: 0,
        rot: [0, 0, -s * 0.12],
      });
    if (o.brow)
      P(to, Lid, o.brow, s * gap * 1.05, y + n * 1.75, z - n * 0.25, n * 0.9, n * 0.55, n, {
        o: 0,
        rot: [0, 0, -s * 0.12],
      });
    if (o.cheek !== 0)
      P(
        to,
        Ball,
        '#ff9c9c',
        s * (gap + n * 1.9),
        y - n * 1.9,
        z - (o.back ?? 2.4),
        n * 1.35,
        n * 0.8,
        n * 0.8,
        { o: 0, e: 0.15, sp: 0 },
      );
  }
  if (o.smile) P(to, Smile, INKY, 0, y - n * 1.1, z + (o.sz || 0), n * 0.95, n * 0.95, n * 0.95, { o: 0 });
  return eyes;
}

const mk = {}; // model makers

mk.luna = () => {
  const n = new Node(),
    s = '#f6d2be',
    cape = '#6d5aa8';
  n.body = G(n);
  const b = n.body;
  n.feet = [-1, 1].map((k) => {
    const f = G(n, k * 8, 5.5, 1);
    P(f, Ball, '#9c6549', 0, -0.4, 1.6, 7.4, 5.6, 9.4, { m: CLO, sp: 0.45 });
    P(f, Cyl, '#6d4438', 0, -4.4, 1.8, 6.8, 1.3, 8.6, { o: 0.5, r: 1 });
    P(f, RingF, '#f3e3cf', 0, 4, -1, 5.4, 5.4, 5.4, { m: FUR, o: 0.6 });
    P(f, Dot, GOLD, 0, 1.6, 9.6, 1.5, 1.4, 1, { m: MET, o: 0 });
    return f;
  });
  P(b, Pear, '#f3e3cf', 0, 22, 0, 14.6, 17, 12.8, { r: 3, m: CLO, sp: 0.1 });
  for (const y of [13, 18]) P(b, Dot, GOLD, 0, y, 13.8 - (y - 13) * 0.1, 1.5, 1.5, 0.9, { m: MET, o: 0 });
  P(b, RingT, cape, 0, 8.6, 0, 15.4, 20, 13.2, { m: CLO, o: 0.4 });
  P(b, Skirt, cape, 0, 32, -0.5, 22.4, 13.4, 19.6, { m: CLO, sp: 0.15 });
  for (let i = 0; i < 18; i++) {
    const a = ((i + 0.5) * TAU) / 18;
    if (Math.cos(a) > -0.97)
      P(
        b,
        Dot,
        GOLD,
        Math.sin(a) * 21.8,
        21.4 - (i % 2 ? 0.9 : 0),
        Math.cos(a) * 19 - 0.5,
        1.25,
        1.25,
        1.25,
        { m: MET, o: 0, e: 0.15 },
      );
  }
  P(b, RingF, '#8472c4', 0, 38.5, 0, 12, 14, 11, { m: CLO, o: 0.7 });
  P(b, Star, GOLD, 0, 34.4, 15.6, 4.4, 4.4, 1.5, { m: MET, e: 0.45, r: 1.1, o: 0.6, rot: [-0.35, 0, 0] });
  const h = G(b, 0, 56, 0);
  n.head = h;
  P(h, Ball, s, 0, 0, 0, 23, 22.5, 21.5, { m: SKN, sp: 0.42 });
  n.eyes = mkface(h, -2, 20.3, 8.5, 3.1, { smile: 1, back: 3.2, sz: 0.8, brow: '#a8705c', iris: '#7a5a9a' });
  P(h, Dot, '#efb09c', 0, -5.2, 21.4, 1.3, 0.95, 0.8, { o: 0 });
  for (const [x, y] of [
    [12.6, -4.6],
    [15, -6.6],
    [12.2, -7.6],
  ])
    for (const k of [-1, 1])
      P(h, Dot, '#d9987f', k * x, y - 1.6, 18.1 - (x - 12) * 0.9, 0.5, 0.5, 0.35, { o: 0 });
  const hair = (a, y, r, t, len, w, c) => {
    const q = G(h, Math.sin(a) * r, y, Math.cos(a) * r, [0, a, 0]),
      l = G(q, 0, 0, 0, [t, 0, 0]);
    P(l, Leaf, c, 0, len * 0.86, 0, w, len, w * 0.6, { m: LF, o: 0.7 });
  };
  for (let i = 0; i < 13; i++) {
    const a = (i * TAU) / 13,
      f = Math.cos(a);
    hair(
      a,
      14.4 + (f > 0.5 ? 1 : 0),
      15,
      2.12 - (f > 0.5 ? 0.18 : 0) + (f < -0.2 ? 0.16 : 0),
      f > 0.5 ? 7.6 : f < -0.2 ? 15 : 12.4,
      5.2,
      i % 2 ? '#86bb70' : '#74ab66',
    );
  }
  for (let i = 0; i < 10; i++)
    hair(((i + 0.4) * TAU) / 10, 19.4, 8.6, 1.78, 9.4, 5, i % 2 ? '#9ccd86' : '#8ac077');
  for (let i = 0; i < 6; i++) hair(((i + 0.2) * TAU) / 6, 22, 2.4, 1.36, 7.6, 4.2, '#aad893');
  bud(h, -13.4, 15.4, 14.4, 3.4, '#ffd0dc');
  P(h, Stem, '#7fa86c', 0, 25, 0, 1.9, 7.5, 1.9, { o: 0.6 });
  for (const [z, len] of [
    [-1.02, 13],
    [0.95, 11],
  ]) {
    const l = G(h, 0, 31.5, 0, [0, 0, z]);
    P(l, Leaf, z < 0 ? '#93c47d' : '#86bb70', 0, len * 0.8, 0, 5.4, len * 0.85, 4, {
      m: LF,
      o: 0.7,
      rot: [0, 0.5, 0],
    });
  }
  dew(h, [[7, 38, 3, 1.2]]);
  for (let i = 0; i < 13; i++) {
    const t = i / 12 - 0.5;
    P(
      b,
      BoxS,
      i % 2 ? '#9a674e' : '#b07a5a',
      t * -29 + 1,
      27 - t * -20,
      18.2 - Math.abs(t) * 7,
      1.5,
      1.7,
      1,
      { r: 0.8, m: CLO, o: 0.3, rot: [0, 0, 0.62] },
    );
  }
  const bag = G(b, -18.5, 13, 1, [0, -0.2, 0]);
  n.bag = bag;
  P(bag, Box, '#b57a55', 0, 0, 0, 7.5, 9, 11, { r: 4.5, m: CLO, sp: 0.35 });
  P(bag, Box, '#9a5f45', -1, 3.6, 0, 7.6, 5.6, 11.6, { r: 3.6, m: CLO });
  P(bag, RingF, BRASS, -8.8, -1, 0, 2.6, 2.6, 2.6, { m: MET, rot: [0, 0, 1.57], o: 0.4 });
  P(bag, BoxS, '#c98d66', -7.6, -5.4, 0, 1.2, 3, 6.4, { r: 1, m: CLO, o: 0.4 });
  for (let i = -3; i < 4; i++) P(bag, Dot, '#ecc79b', -8.5, -0.8, i * 3.1, 0.4, 0.4, 0.8, { o: 0 });
  const sp = G(bag, 1, 9, 5, [0.2, 0, 0.25]);
  P(sp, Stem, LEAFG, 0, 4, 0, 1, 5, 1, { o: 0.3 });
  bud(sp, 0, 10, 0.6, 3, '#a9c8ff');
  P(sp, LeafS, LEAFG, 3, 4, 0, 2, 3.4, 1.4, { m: LF, o: 0.3, rot: [0, 0, -1] });
  for (const [k, x, z, ry, rz] of [
    [-1, -14.6, 6, 0, -0.35],
    [1, 16, 9, -0.4, 1.35],
  ]) {
    const a = G(b, x, 28, z, [0, ry, rz]);
    P(a, Ball, '#f3e3cf', 0, k < 0 ? 0 : -1, 0, 5.6, 8.2, 5.6, { m: CLO, sp: 0.1 });
    P(a, RingF, '#8472c4', 0, -6.4, 0, 4.6, 5, 4.6, { m: CLO, o: 0.5 });
    P(a, Ball, s, 0, -10, 0, 4.7, 4.7, 4.7, { m: SKN });
    P(a, Dot, s, k * 3.6, -9, 2, 1.9, 2.6, 1.9, { m: SKN, o: 0.5 });
  }
  n.lan = G(b, 29, 27.5, 13);
  lantern(n.lan, 1);
  return n;
};

mk.owl = () => {
  const n = new Node(),
    f = '#b18a70',
    d = '#8f6a59',
    l = '#f4e3cd';
  P(n, Pear, f, 0, 29, 0, 28, 31, 23, { r: 5, m: FEA });
  P(n, Ball, l, 0, 22, 8, 20.5, 21, 18, { o: 0, m: FEA });
  P(n, Ball, d, 0, 17, -16, 11, 5, 14, { m: FEA, rot: [0.5, 0, 0] });
  for (let i = -2; i < 3; i++)
    P(n, Feather, i % 2 ? f : d, i * 4.6, 10, -26, 3.6, 10, 2, { m: LF, rot: [2.2, 0, i * 0.12], o: 0.5 });
  for (const s of [-1, 1]) {
    const t = G(n, s * 9, 1.6, 14);
    P(t, Ball, '#e09a4c', 0, 1, -1, 5, 3.4, 5.4, { o: 0.7 });
    for (const a of [-0.5, 0, 0.5]) {
      P(t, Ball, '#f0b35c', Math.sin(a) * 6, 0, Math.cos(a) * 6, 2.2, 2.1, 4.4, { rot: [0, a, 0], o: 0.6 });
      P(t, Dot, INKY, Math.sin(a) * 10, -0.5, Math.cos(a) * 10, 0.9, 0.9, 1.4, { o: 0 });
    }
    for (let i = 0; i < 5; i++)
      P(n, Dot, l, s * 9 + (i - 2) * 2.4, 5.4, 13 - Math.abs(i - 2), 1.9, 2.8, 1.9, { o: 0, m: FUR });
  }
  n.wings = [-1, 1].map((s) => {
    const w = G(n, s * 24, 39, 0);
    P(w, Ball, f, s * 2.4, -9, 1, 8, 14, 14.5, { m: FEA, rot: [0, 0, s * 0.2] });
    for (const [r, k, len, c, y] of [
      [0, 6, 15, d, -20],
      [1, 5, 11, tn(d, 1.14), -13],
      [2, 4, 8, tn(f, 1.08), -7],
    ])
      for (let i = 0; i < k; i++) {
        const a = (i / (k - 1) - 0.5) * 1.15;
        P(
          w,
          Feather,
          tn(c, 0.94 + 0.12 * hz(i, r)),
          s * (6 + r * 1.3 + (2 - r) * 0.6) - s * Math.abs(a) * 1.6,
          y - 3 - Math.cos(a) * 3 + r,
          Math.sin(a) * 13 + 1,
          3.5,
          len * 0.62,
          3.3,
          { m: LF, o: 0.5, rot: [Math.PI - a * 0.75, s * 1.57, 0] },
        );
      }
    return w;
  });
  const h = (n.head = G(n, 0, 46, 1));
  P(h, Ball, f, 0, 3, 0, 28, 21, 21.5, { m: FUR });
  P(h, Ball, d, 0, 15, -3, 16, 9, 15, { m: FEA, o: 0 });
  for (const s of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const a = -s * (0.42 + i * 0.24);
      P(h, Feather, i % 2 ? d : f, s * (16 + i * 1.2), 19 - i * 2.6, -1 + i * 0.9, 4.4, 12 - i * 1.9, 2.8, {
        m: LF,
        o: 0.6,
        rot: [-0.1, 0, a],
      });
    }
    const e = G(h, s * 9.6, 0, 14.8, [0, s * 0.13, 0]);
    for (let i = 0; i < 16; i++) {
      const a = (i * TAU) / 16;
      if (Math.sin(a) > 0.3) continue;
      P(e, Feather, i % 2 ? l : '#e6cbb0', Math.cos(a) * 9.6, Math.sin(a) * 10, 1.4, 3, 5.2, 1.6, {
        m: LF,
        o: i % 2 ? 0.35 : 0,
        rot: [0, 0, a - 1.57],
      });
    }
    P(e, Ball, '#fbeedb', 0, 0, 2.2, 9.8, 10.4, 6, { o: 0, m: FUR });
    P(e, RingT, '#d99a4e', 0, 0, 8, 5.8, 5, 6.6, { o: 0, rot: [1.57, 0, 0], e: 0.1 });
    P(h, Ball, '#ff9c9c', s * 17.8, -9.4, 14.6, 3.8, 2.4, 2.6, { o: 0, e: 0.1, sp: 0 });
  }
  n.eyes = mkface(h, 0, 21.2, 9.6, 4.3, { cheek: 0, iris: '#d98a3a' });
  P(h, Drop, '#f3b04f', 0, -8.4, 22.6, 4, 6, 4.4, { rot: [Math.PI + 0.3, 0, 0], sp: 0.7 });
  P(h, Ball, '#d98a3a', 0, -10.6, 20.8, 2.8, 2.4, 3, { o: 0.4 });
  for (const s of [-1, 1]) P(h, Dot, '#8d5a35', s * 1.2, -6, 26, 0.5, 0.35, 0.3, { o: 0 });
  P(h, Feather, tn(f, 1.2), 0, 10, 18.2, 3, 5.6, 1.6, { m: LF, o: 0, rot: [-0.3, 0, 0] });
  P(n, RingF, '#4f9a98', 0, 34, 2, 19.5, 17, 17.5, { m: CLO, o: 0.8 });
  for (const s of [-1, 1]) {
    P(n, LeafS, '#4f9a98', s * 6.4, 33.4, 22, 3.8, 6, 3.2, { m: CLO, rot: [0, 0, s * 1.75], o: 0.7 });
    P(n, LeafS, '#428583', s * 3.2, 27.6, 23.4, 2.8, 5, 2, {
      m: CLO,
      rot: [0, 0, Math.PI + s * 0.35],
      o: 0.6,
    });
  }
  P(n, Ball, '#5fb0ac', 0, 33.4, 23.6, 2.8, 2.8, 2.4, { m: CLO, o: 0.6 });
  P(n, Moonlet, GOLD, -1.4, 25, 26.4, 4.6, 4.6, 4, { m: MET, e: 0.35, o: 0.4 });
  return n;
};

mk.cat = () => {
  const n = new Node(),
    f = '#a3979c',
    d = '#786b75',
    l = '#d6cccd';
  P(n, Ball, '#c96f62', 5, 1, 1, 35, 4.6, 21, { m: CLO, o: 0.9 });
  P(n, Ball, '#e08b78', 5, 3, 1, 31, 4, 17.5, { m: CLO, o: 0 });
  for (const [x, z] of [
    [-28, 12],
    [37, 13],
    [37, -13],
    [-28, -12],
  ]) {
    P(n, Dot, GOLD, x, 1.5, z, 2.2, 2.2, 2.2, { m: MET, o: 0.5 });
    P(n, Drop, GOLD, x * 1.07, -0.5, z * 1.14, 1.5, 3, 1.5, { m: CLO, o: 0.3, rot: [Math.PI, 0, 0] });
  }
  P(n, Ball, f, 9, 15, -3, 26, 14.5, 15.5, { m: FUR });
  P(n, Ball, f, 25, 15, -1, 12.5, 13.5, 14.5, { m: FUR });
  P(n, Ball, f, -7, 16, 1, 13.5, 13, 13.5, { m: FUR, o: 0 });
  for (const [x, s] of [
    [2, 1],
    [10, 1.08],
    [18, 1.04],
    [26, 0.92],
  ])
    for (const k of [-1, 1])
      P(n, Feather, d, x, 24 * s - 1.5, -3 + k * 7.6, 2.4, 7.4, 1.7, { o: 0, m: FUR, rot: [k * 1.12, 0, 0] });
  P(n, Ball, l, -9, 10, 9, 9, 8, 7, { m: FUR, o: 0 });
  P(n, Ball, f, 25, 7, 12, 9.5, 5.2, 6.4, { m: FUR });
  for (const k of [-1, 0, 1])
    P(n, Dot, l, 17 + k * 0.4, 5.4, 13 + k * 2.7, 2.2, 2.1, 1.7, { o: 0.35, m: FUR });
  n.tail = G(n, 32, 13, -6);
  const T5 = curve(
    [
      [0, 0],
      [0.5, -0.12],
      [0.85, 0.15],
      [0.78, 0.6],
      [0.95, 1],
    ],
    6,
  );
  P(n.tail, Tail, f, 0, 0, 0, 30, 36, 30, { m: FUR });
  for (const i of [9, 13, 17, 21])
    P(n.tail, RingF, d, T5[i][0] * 30, T5[i][1] * 36, 0, 3.5, 6.5, 3.5, {
      m: FUR,
      o: 0,
      rot: [0, 0, Math.atan2(T5[i + 1][0] - T5[i][0], T5[i + 1][1] - T5[i][1]) * -1],
    });
  P(n.tail, Ball, d, 28.5, 36, 0, 4.2, 5.4, 4.2, { o: 0.6, m: FUR });
  const h = (n.head = G(n, -14, 28, 7));
  P(h, Ball, f, 0, 0, 0, 20, 16.8, 16, { m: FUR });
  for (const s of [-1, 1]) {
    const e = G(h, s * 12, 13, -1, [0, 0, -s * 0.3]);
    P(e, Ear, f, 0, 4, 0, 7.4, 9.4, 4.6, { m: FUR });
    P(e, Ear, '#f0a7a0', 0, 2.6, 2.6, 4.4, 6.4, 2.8, { o: 0, m: SKN });
    for (const k of [-1, 0, 1])
      P(e, Feather, l, s * -2.6 + k * 1.5, -1.4, 4.6, 1, 3.4, 0.7, { o: 0, m: FUR, rot: [0, 0, k * 0.25] });
    for (let i = 0; i < 3; i++)
      P(h, Feather, i % 2 ? f : tn(f, 0.93), s * (17 - i * 1.1), -5 - i * 3, 3 + i * 2, 3, 6.2, 2, {
        m: FUR,
        o: 0.5,
        rot: [0, 0, s * (2 + i * 0.22)],
      });
    for (const y of [-1, 0, 1])
      P(h, CylS, '#f2ebea', s * 19, -4.6 + y * 2, 11, 9, 0.34, 0.34, {
        o: 0,
        rot: [0, -s * 0.35, s * y * 0.16],
      });
    P(h, Ball, '#c4b9ba', s * 7.2, 8.6, 12.4, 2.4, 1.5, 1.2, { o: 0, m: FUR });
  }
  for (const x of [-5, 0, 5])
    P(h, Feather, d, x, 12.4 - Math.abs(x) * 0.12, 9.4 - Math.abs(x) * 0.1, 1.7, 5.2, 1.3, {
      o: 0,
      m: FUR,
      rot: [-0.72, 0, -x * 0.03],
    });
  for (const s of [-1, 1]) P(h, Ball, l, s * 3.4, -5.8, 13.2, 4.6, 3.8, 4, { o: 0, m: FUR });
  P(h, Ball, l, 0, -9.4, 11, 4, 3, 4, { o: 0, m: FUR });
  P(h, Drop, '#e88f88', 0, -3, 17.4, 2.1, 1.6, 1.3, { o: 0, rot: [Math.PI, 0, 0], sp: 0.8 });
  for (const s of [-1, 1])
    for (const [x, y] of [
      [3.6, -5],
      [5.2, -6.2],
    ])
      P(h, Dot, d, s * x, y, 16.8, 0.42, 0.42, 0.3, { o: 0 });
  n.eyes = mkface(h, 1, 14.4, 8, 2.9, { back: 2, iris: '#d9a04a' });
  P(h, Smile, INKY, -1.6, -5.2, 17, 1.7, 1.7, 1.7, { o: 0 });
  P(h, Smile, INKY, 1.6, -5.2, 17, 1.7, 1.7, 1.7, { o: 0 });
  P(n, RingF, '#ff9a5a', -12, 16, 7.6, 12.6, 13, 11.6, { rot: [0.35, 0, -0.12], m: CLO, e: 0.12, o: 0.7 });
  for (let i = -2; i < 3; i++)
    P(n, Dot, GOLD, -13 + i * 4.6, 11.2 + Math.abs(i) * 0.7, 18.6 - Math.abs(i) * 1.5, 1, 1, 0.7, {
      m: MET,
      o: 0,
    });
  n.bell = G(n, -13, 8.4, 20.6);
  n.bellGlow = P(n.bell, Ball, '#ffd36a', 0, 0, 0, 4.2, 4.2, 4.2, { m: MET, e: 0.35, sp: 0.95, o: 0.7 });
  P(n.bell, RingT, '#c98a3f', 0, -0.4, 0, 4.3, 6, 4.3, { m: MET, o: 0 });
  P(n.bell, RingF, '#ffd36a', 0, 4.6, 0, 1.5, 1.5, 1.5, { m: MET, rot: [1.57, 0, 0], o: 0 });
  P(n.bell, Dot, INKY, 0, -2, 3.6, 1, 1, 0.8, { o: 0 });
  P(n.bell, BoxS, INKY, 0, -3.2, 2.5, 0.35, 1.2, 1.3, { o: 0 });
  for (const x of [-22, -5]) {
    P(n, Ball, l, x, 4.6, 15, 6.6, 4.6, 8.4, { m: FUR });
    for (const k of [-1, 0, 1]) {
      P(n, Ball, l, x + k * 3.4, 4, 22, 2.1, 2.9, 2.2, { m: FUR, o: 0 });
      if (k < 1) P(n, BoxS, '#b8a9ab', x + 1.7 + k * 3.4, 4, 23.4, 0.25, 1.6, 0.4, { o: 0 });
    }
  }
  return n;
};

// Pip, the glow bug: a mossy head, an acorn-brown shell and a big warm tail that shines when he talks
mk.fly = () => {
  const n = new Node(),
    t = (n.tail = G(n, 9, -7, 0, [0, 0, -0.62])),
    MOSSY = '#a9c47e',
    LIMB = '#5d6b45';
  n.halo = shine(t, '#ffd25e', 46, 0.6, 0, -7, 4);
  n.bulb = [
    P(t, Ball, '#ffd766', 0, -6, 0, 9.4, 11.4, 9.4, { e: 0.95, o: 0.9, sp: 0.8 }),
    P(t, Ball, '#fff3b4', 0, -8, 1.2, 6.6, 8, 8.8, { e: 1.3, o: 0 }),
  ];
  P(t, Dot, '#ffffff', -3.6, -3.6, 8.6, 1.4, 2.4, 0.8, { e: 0.8, o: 0, rot: [0, 0, -0.3] });
  P(n, Ball, '#8a5f4a', 5.6, -2.4, 0, 9.4, 8.8, 9.4, { o: 0.9, rot: [0, 0, -0.6] });
  P(n, Ball, '#a5745a', 3.8, 0.6, 0, 8.4, 7.4, 8.7, { o: 0.4, rot: [0, 0, -0.6] });
  P(n, Ball, MOSSY, -9, 6, 0, 12.6, 11.6, 11.8, { m: SKN, e: 0.05 });
  P(n, Ball, '#c6da9c', -9.6, 1.6, 2.4, 9.6, 6.6, 9.2, { m: SKN, o: 0 });
  const f = (n.face = G(n, -9, 6, 0, [0, -0.3, 0]));
  n.eyes = [-1, 1].map((s) => {
    const e = G(f, s * 4.7, 0.4, 10.6, [0, s * 0.36, 0]);
    P(e, Ball, INKY, 0, 0, 0, 2.35, 3.1, 1.5, { o: 0, sp: 0.6 });
    P(e, Dot, '#ffffff', -0.75, 1.15, 1.3, 0.85, 0.95, 0.45, { o: 0, e: 0.9 });
    P(e, Dot, '#ffffff', 0.7, -1.2, 1.3, 0.4, 0.45, 0.3, { o: 0, e: 0.7 });
    return e;
  });
  P(f, Smile, INKY, 0, -3.1, 11.4, 2.5, 2.1, 1.6, { o: 0 });
  for (const s of [-1, 1]) {
    P(f, Ball, '#ff9c8c', s * 8, -3.2, 7.9, 2, 1.25, 1.3, { o: 0, e: 0.15, sp: 0 });
    const a = G(n, -10, 16, s * 4.2, [s * 0.35, 0, 0.2]);
    P(a, Hook, LIMB, 0, 5.8, 0, 5.4, 7, 8, { o: 0.4, rot: [0, s * 1.1, 0] });
    n.bulb.push(P(a, Dot, '#ffd25e', s > 0 ? 2.8 : 2.2, 12.2, s * -4.4, 2.9, 2.9, 2.9, { e: 1.1, o: 0.5 }));
    for (const [x, y] of [
      [-5, -5.6],
      [0.4, -8.4],
    ])
      P(n, Ball, LIMB, x, y, s * 5.2, 1.7, 3.8, 1.7, { o: 0.6, rot: [s * 0.4, 0, 0.3] });
  }
  n.wings = [-1, 1].map((s) => {
    const w = G(n, 4, 7, s * 3);
    for (const [x, y, sx, sy, rx, rz] of [
      [4, 9, 7, 13, 0.55, -0.4],
      [10.6, 2.6, 5.2, 8.6, 0.85, -0.95],
    ]) {
      const rot = [s * rx, 0, rz];
      P(w, Wing, '#cdeee6', x, y, s * 6, sx, sy, 2.2, { a: 0.6, o: 0.6, e: 0.35, m: LF, rot, sp: 0.9 });
      P(w, Wing, '#ffffff', x + 0.4, y - 1, s * 6.3, sx * 0.5, sy * 0.66, 1.8, { a: 0.4, o: 0, e: 0.5, rot });
    }
    return w;
  });
  n.rest = n.bulb.map((q) => q.g.e); // how bright each part is when he is quiet
  return n;
};

const bush = (n, x, z, k = 1, c = '#5f8f78', fl = ['#ffc3d4', '#fff0c4']) => {
  for (const [a, b, e, r] of [
    [0, 12, 0, 15],
    [13, 9, 3, 11],
    [-13, 9, 2, 11],
    [4, 18, -3, 10],
  ])
    P(n, Clump, b > 15 ? tn(c, 1.12) : c, x + a * k, b * k, z + e * k, r * k, r * 0.88 * k, r * 0.9 * k, {
      sway: 0.02,
      m: FOL,
      sp: 0.1,
      rot: [0, a, 0],
    });
  [
    [-7, 17, 12],
    [7, 15, 13],
    [0, 8, 15],
    [14, 11, 12],
    [-14, 9, 11],
    [3, 23, 7],
  ].forEach(([a, b, e], i) => bud(n, x + a * k, b * k, z + e * k, 2.3 * k, fl[i % fl.length]));
};

const flowerbox = (n, x, y, z, w) => {
  P(n, Box, WOOD, x, y, z, w, 3.4, 3.6, { r: 1.6, m: WD, o: 0.7 });
  for (let i = 0; i < 5; i++) {
    const a = x + (i - 2) * w * 0.42;
    P(n, ClumpS, i % 2 ? LEAFG : '#7fb58e', a, y + 4, z + 0.6, 3.8, 3, 3.2, { m: FOL, o: 0.4 });
    bud(n, a + 0.6, y + 6 + (i % 2) * 1.4, z + 2.6, 1.9, ['#ffb0c8', '#fff0c4', '#c8b4ff'][i % 3]);
  }
  P(n, LeafS, LEAFG, x - w * 0.6, y - 3, z + 3.6, 1.7, 3.6, 1.2, { m: LF, o: 0.3, rot: [0, 0, 3] });
  P(n, LeafS, LEAFG, x + w * 0.5, y - 3.6, z + 3.6, 1.7, 4, 1.2, { m: LF, o: 0.3, rot: [0, 0, 3.3] });
};

const pane = (n, x, y, z, w, h, geo = Arch, panes = true) => {
  P(n, geo, DARKW, x, y, z, w + 4.6, h + 4.6, 2.6, { r: 2, m: WD });
  P(n, geo, PALEW, x, y, z + 1.6, w + 2.4, h + 2.4, 2, { r: 1.4, m: WD, o: 0 });
  const g = P(n, geo, '#ffd98a', x, y, z + 2.4, w, h, 2.4, { e: 1.1, r: 1.6, o: 0, sp: 0.1 });
  P(n, Box, PALEW, x, y, z + 4.8, 1.1, h, 1, { o: 0, m: WD });
  for (const k of [-0.32, 0.22]) P(n, Box, PALEW, x, y + h * k, z + 4.8, w, 1, 1, { o: 0, m: WD });
  P(n, Feather, '#fff6d6', x - w * 0.45, y + h * 0.1, z + 5, w * 0.12, h * 0.32, 0.3, {
    o: 0,
    e: 0.8,
    rot: [0, 0, -0.35],
  });
  P(n, Box, PALEW, x, y - h - 4.6, z + 3.4, w + 6.4, 1.6, 4, { r: 1.3, m: WD, o: 0.7 });
  return g;
};

const stones = (n, x0, x1, y, z, h, seed = 0) => {
  let x = x0,
    i = 0;
  while (x < x1 - 2) {
    const w = Math.min(x1 - x, 7 + hz(i, seed) * 7);
    P(n, Rock, tn('#b9b0c2', 0.84 + 0.28 * hz(i, seed + 3)), x + w / 2, y, z, w * 0.56, h, 4.6, {
      m: ST,
      o: 0.5,
    });
    x += w;
    i++;
  }
};

mk.cottage = () => {
  const n = new Node();
  P(n, Gable, '#efe0d3', 0, 68, 0, 86, 68, 50, { r: 9, m: PLA, sp: 0.08 });
  stones(n, -68, -26, 6, 50, 6.4, 1);
  stones(n, 26, 68, 6, 50, 6.4, 2);
  stones(n, -64, -28, 16, 49.4, 4.6, 3);
  stones(n, 28, 64, 16, 49.4, 4.6, 4);
  for (const s of [-1, 1])
    for (let i = 0; i < 6; i++)
      P(n, Rock, tn('#b9b0c2', 0.86 + 0.25 * hz(i, s + 9)), s * 65, 7, -42 + i * 17, 4.6, 6.6, 9, {
        m: ST,
        o: 0.5,
      });
  for (const s of [-1, 1]) {
    P(n, Box, WOOD, s * 62, 38, 50, 4.6, 34, 4, { r: 2.4, m: WD });
    P(n, Box, WOOD, s * 42, 69, 50.4, 22, 3.2, 3.2, { r: 2, m: WD, o: 0.8 });
    P(n, Box, WOOD, s * 30, 88, 50, 2.8, 20, 3, { r: 1.8, m: WD, rot: [0, 0, s * 0.75], o: 0.8 });
    P(n, Dot, '#8f6047', s * 62, 68, 54.6, 1.6, 1.6, 0.8, { o: 0 });
  }
  P(n, Roof, '#8a5248', 0, 88, 0, 94, 54, 65, { r: 5, m: WD });
  tiles(n, roofC, 95, 55, 60, 89.5, ['#ab6c5c', '#b87766', '#9d5f52', '#c08468'], 11.5, 13.5, 5.5);
  P(n, Roof, '#c08468', 0, 91, 62.5, 97.5, 57.5, 3.6, { r: 3.4, m: WD });
  P(n, Roof, PALEW, 0, 88.5, 66.4, 94, 54.5, 1.6, { r: 1.5, m: WD, o: 0.5 });
  for (let i = 0; i < 9; i++)
    P(n, Barrel, tn('#a5654f', 0.9 + 0.2 * hz(i)), 0, 147.6, -58 + i * 14.4, 6.4, 8, 6.4, {
      rot: [1.57, 0, 0],
      r: 2,
      m: WD,
      o: 0.6,
    });
  for (const s of [-1, 1])
    P(n, Curl, PALEW, s * 97, 35, 64, 5.4, 5.4, 8, { m: WD, rot: [0, s > 0 ? Math.PI : 0, 0.5], o: 0.6 });
  P(n, Heart, '#ff9f8f', 0, 133, 68, 4.6, 4.6, 1.6, { r: 1.2, o: 0.6, e: 0.15 });
  arcPts(9, 0, Math.PI).forEach(([x, y], i) =>
    P(n, Rock, tn('#c3bacb', 0.88 + 0.2 * hz(i, 8)), x * 27, 42 + y * 27, 51.5, 5.6, 5.6, 4.6, {
      m: ST,
      o: 0.6,
      rot: [0, 0, i * 0.4],
    }),
  );
  for (const s of [-1, 1])
    for (const y of [8, 20, 32])
      P(n, Rock, tn('#c3bacb', 0.88 + 0.2 * hz(y, s)), s * 27, y, 51.5, 5.4, 6, 4.6, { m: ST, o: 0.6 });
  P(n, Arch, '#a56a4d', 0, 33, 53, 20.5, 31.5, 3.4, { r: 2.4, m: WD });
  for (const x of [-10.5, -3.6, 3.6, 10.5])
    P(n, Box, '#744934', x, 30, 56.7, 0.55, 26 - Math.abs(x) * 0.3, 0.4, { o: 0 });
  for (const y of [16, 44]) {
    P(n, Box, IRON, -10, y, 57, 9.5, 1.5, 0.9, { r: 0.7, m: MET, o: 0.3 });
    P(n, Dot, IRON, 1, y, 57, 2.1, 2.1, 1, { m: MET, o: 0.3 });
    for (const x of [-16, -8]) P(n, Dot, '#a9a3b8', x, y, 58, 0.7, 0.7, 0.5, { o: 0 });
  }
  P(n, Cyl, DARKW, 0, 50, 56.2, 7.4, 2, 7.4, { rot: [1.57, 0, 0], m: WD, o: 0.6 });
  P(n, Ball, '#ffe08a', 0, 50, 57.6, 5.8, 5.8, 2, { e: 1.1, o: 0 });
  P(n, Moonlet, DARKW, -1, 50, 59.6, 4.6, 4.6, 3, { o: 0 });
  P(n, RingF, BRASS, 13, 29, 58, 2.6, 2.6, 2.6, { m: MET, rot: [1.57, 0, 0], o: 0.4 });
  P(n, Dot, BRASS, 13, 32, 58.4, 1.8, 1.8, 1.6, { m: MET, o: 0.4 });
  n.panes = [pane(n, -45, 40, 50, 9, 12), pane(n, 45, 40, 50, 9, 12), pane(n, 0, 100, 50, 12.5, 15)];
  flowerbox(n, -45, 20, 55, 13);
  flowerbox(n, 45, 20, 55, 13);
  flowerbox(n, 0, 77, 55, 15);
  for (const s of [-1, 1])
    for (const k of [-1, 1]) {
      const x = s * 45 + k * 18;
      P(n, Box, '#7f9fb0', x, 41, 51.4, 3.6, 14, 1.8, { r: 1.2, m: WD, o: 0.6 });
      for (const y of [35, 41, 47]) P(n, Box, '#6a8898', x, y, 53.3, 2.6, 0.7, 0.4, { o: 0 });
    }
  for (let r = 0; r < 5; r++)
    for (let c = 0; c < 3; c++)
      P(
        n,
        Rock,
        tn(['#a9a3b8', '#bdb5c6', '#9a93ab'][Math.floor(hz(r, c) * 3)], 0.95 + 0.12 * hz(c, r)),
        40 + c * 9.6 + (r % 2 ? 0 : 2.4),
        126 + r * 12,
        -6,
        5.4,
        5.8,
        4,
        { m: ST, o: 0.45 },
      );
  P(n, Box, '#a29bb2', 50, 150, -18, 14, 34, 13, { r: 5, m: ST });
  P(n, Box, '#c4becf', 50, 185, -18, 18, 4.6, 17, { r: 3.4, m: ST });
  for (const x of [44, 56]) {
    P(n, Cyl, '#c9785c', x, 193, -18, 4.4, 5, 4.4, { r: 1.4, m: PLA, o: 0.7 });
    P(n, RingF, '#b0664e', x, 197.4, -18, 4.2, 4, 4.2, { o: 0.5 });
  }
  P(n, Cyl, '#aaa2b6', 0, 1, 74, 25, 5, 15, { r: 3, m: ST });
  P(n, Cyl, '#c5bdce', 0, 5, 69, 20, 4, 10, { r: 2.6, m: ST });
  P(n, Box, '#c96f62', 0, 9, 72, 12, 0.9, 5, { r: 0.8, m: CLO, o: 0.4 });
  bush(n, -86, 40, 1.05);
  bush(n, 84, 48, 0.8, '#6a9a7c', ['#c8b4ff', '#fff0c4']);
  vine(
    n,
    [
      [-60, 22, 55],
      [-63, 31, 55.4, 1.1],
      [-60, 40, 55.4],
      [-64, 49, 55.4, 1.1],
      [-60, 58, 55.4],
      [-62, 66, 55.4, 1.1],
      [-55, 70, 55.4],
      [-47, 72, 55.4, 1.1],
      [-39, 70, 55],
    ],
    '#6a9a7c',
    ['#ffc3d4', '#fff0c4'],
  );
  const l = G(n, 27, 71, 58);
  P(l, Hoop, IRON, -4, 3, -3, 6, 6, 6, { m: MET, o: 0.3, rot: [0, 1.2, 0] });
  lantern(l, 0.55);
  shine(n, '#ffb45c', 130, 0.2, 0, 60, 70);
  return n;
};

mk.hearth = () => {
  const n = new Node();
  P(n, Box, '#8d86a0', 0, 30, 0, 33, 30, 18, { r: 7, m: ST });
  for (let r = 0; r < 5; r++)
    for (let c = 0; c < 7; c++) {
      const x = (c - 3) * 10.4 + (r % 2 ? 5.2 : 0),
        y = 6 + r * 11.4;
      if (Math.abs(x) > 35 || (Math.abs(x) < 19 && y < 44)) continue;
      P(
        n,
        Rock,
        tn(
          ['#b3abc0', '#c4bccd', '#a29ab2', '#bfa9b4'][Math.floor(hz(r, c + 4) * 4)],
          0.94 + 0.12 * hz(c, r),
        ),
        x,
        y,
        17,
        5.7,
        5.4,
        5,
        { m: ST, o: 0.55 },
      );
    }
  for (const s of [-1, 1])
    for (let r = 0; r < 5; r++)
      P(n, Rock, tn('#b3abc0', 0.9 + 0.2 * hz(r, s)), s * 32, 6 + r * 11.4, 0, 4.4, 5.4, 14, {
        m: ST,
        o: 0.5,
      });
  P(n, Arch, '#3a2230', 0, 24, 15, 19, 21, 5, { r: 3 });
  arcPts(8, 0.1, Math.PI - 0.1).forEach(([x, y], i) =>
    P(n, Rock, tn('#d0c6d4', 0.9 + 0.16 * hz(i, 2)), x * 20.5, 28 + y * 18, 21, 4.7, 4.7, 3.6, {
      m: ST,
      o: 0.6,
    }),
  );
  P(n, Box, '#b9b0c2', 0, 2, 23, 30, 3.6, 13, { r: 2.6, m: ST });
  P(n, Box, WOOD, 0, 62, 3, 40, 4, 23, { r: 2.6, m: WD });
  P(n, Box, PALEW, 0, 66.6, 3, 37, 1.6, 21, { r: 1.4, m: WD, o: 0.6 });
  for (const s of [-1, 1]) P(n, Box, DARKW, s * 28, 55, 19, 3.4, 5, 5, { r: 2, m: WD, o: 0.7 });
  for (const [x, y, z, r] of [
    [-7, 8, 24, 1.2],
    [8, 8, 24, 1.95],
    [0, 13.4, 23, 1.57],
  ]) {
    const l = G(n, x, y, z, [0, 0, r]);
    P(l, Cyl, DARKW, 0, 0, 0, 4, 14, 4, { m: WD, o: 0.7 });
    for (const k of [-1, 1]) P(l, Cyl, '#e8c193', 0, k * 14, 0, 3, 0.5, 3, { m: END, o: 0 });
  }
  for (const [x, h, w, c, z] of [
    [0, 19, 8, '#ff8a3a', 22],
    [-8, 12, 5.6, '#ff7a3a', 24],
    [8, 13.5, 5.6, '#ff9a3f', 24],
    [1, 13, 5, '#ffc85a', 26],
    [-3, 8, 3.4, '#fff0b0', 28],
  ])
    P(n, Flame, c, x, 15 + h * 0.8, z, w, h, w * 0.7, { e: 1.6, o: c === '#ff8a3a' ? 0.5 : 0 });
  for (let i = 0; i < 7; i++)
    P(n, Dot, i % 2 ? '#ff8a3a' : '#ffc85a', -15 + i * 5, 5.6, 30 + hz(i) * 3, 1.7, 1.2, 1.7, {
      e: 1.3,
      o: 0,
    });
  for (const [x, h, c] of [
    [-31, 7, '#fff1d2'],
    [-24, 4.6, '#ffdcc0'],
  ]) {
    P(n, Cyl, c, x, 68 + h, 6, 3.2, h, 3.2, { r: 1.4, o: 0.6 });
    P(n, Flame, '#ffd36a', x, 70.5 + h * 2, 6, 1.7, 3.4, 1.7, { e: 2, o: 0 });
    shine(n, '#ffc060', 26, 0.5, x, 71 + h * 2, 8);
  }
  P(n, Pot, '#d98a6a', -9, 75, 4, 7, 7, 7, { m: PLA });
  for (let i = 0; i < 8; i++)
    P(
      n,
      Leaf,
      i % 2 ? LEAFG : '#8cc09a',
      -9 + Math.sin(i * 0.785) * 4,
      85,
      4 + Math.cos(i * 0.785) * 4,
      2.7,
      6.5,
      2.2,
      { m: LF, o: 0.4, rot: [Math.cos(i * 0.785) * 0.7, 0, -Math.sin(i * 0.785) * 0.7] },
    );
  bud(n, -9, 92, 6, 3, '#ffb0c8');
  P(n, Ball, '#6f9fb8', 14, 75, 3, 8, 6.4, 8, { m: MET, sp: 0.8 });
  P(n, Hoop, IRON, 14, 78, 3, 6, 7, 7, { m: MET, o: 0.4 });
  P(n, Dot, BRASS, 14, 82, 3, 1.8, 1.8, 1.8, { m: MET, o: 0.4 });
  P(n, CylS, '#6f9fb8', 23, 76.6, 3, 1.5, 5, 1.5, { m: MET, o: 0.5, rot: [0, 0, -0.75] });
  P(n, Cyl, '#f3e3cf', 31, 72, 7, 4, 4, 4, { r: 1.4, o: 0.6, m: PLA });
  P(n, RingF, '#f3e3cf', 35.4, 72, 7, 2.4, 2.4, 2.4, { rot: [1.57, 0, 0], o: 0.4 });
  P(n, Heart, '#ff8f8f', 31, 72, 11, 1.8, 1.8, 0.6, { o: 0 });
  for (let i = 0; i < 9; i++) {
    const t = i / 4 - 1;
    P(n, i % 2 ? Dot : Star, i % 2 ? '#ffb0c8' : GOLD, t * 32, 56 - 6 * (1 - t * t), 23.5, 2.5, 2.5, 1.2, {
      o: 0.3,
      e: 0.5,
      r: 0.8,
    });
  }
  shine(n, '#ff9a4a', 130, 0.6, 0, 28, 28);
  return n;
};

const logP = (n, x, y, len, r, i = 0) => {
  const l = G(n, x, y, 0, [1.57, hz(i) * 3, 0]);
  P(l, Cyl, tn(DARKW, 0.9 + 0.25 * hz(i, 2)), 0, 0, 0, r, len, r * (0.94 + 0.1 * hz(i, 4)), {
    r: 1.4,
    m: WD,
  });
  for (const k of [-1, 1]) {
    P(l, Cyl, '#e8c193', 0, k * (len + 0.1), 0, r * 0.82, 0.8, r * 0.8, { m: END, o: 0 });
  }
  P(l, CylS, DARKW, r * 0.9, -len * 0.3, 0, 1.5, 2.4, 1.5, { rot: [0, 0, 1.57], m: WD, o: 0.4 });
};

mk.woodpile = () => {
  const n = new Node();
  [
    [-15.4, 8],
    [0, 8],
    [15.4, 8],
    [-7.7, 21.4],
    [7.7, 21.4],
    [0, 34.8],
  ].forEach(([x, y], i) => logP(n, x, y, 17 + hz(i, 7) * 2, 7.5, i));
  for (const s of [-1, 1])
    P(n, Box, WOOD, s * 26, 11, 0, 2.6, 12, 3, { m: WD, rot: [0, 0, -s * 0.16], r: 1.6 });
  vine(
    n,
    [
      [-22, 9, 18],
      [-19, 15, 18],
    ],
    '#7fb58e',
  );
  for (const [x, y, s] of [
    [17, 16, 1],
    [20.5, 14.6, 0.7],
  ]) {
    P(n, CylS, '#f3e6d2', x, y + 1.6 * s, 16, 1.3 * s, 2.4 * s, 1.3 * s, { o: 0.4 });
    P(n, Cap, '#ff9d8c', x, y + 5 * s, 16, 3.6 * s, 2.6 * s, 3.6 * s, { r: 0.6, o: 0.5 });
  }
  P(n, Cone, IRON, 3, 46, 3, 1.4, 1, 5, { o: 0 });
  const a = G(n, 8, 41, 4, [0, 0, -0.9]);
  P(a, CylS, PALEW, 0, 4, 0, 1.4, 13, 1.4, { m: WD, o: 0.5 });
  P(a, Box, IRON, 3, 15, 0, 5, 3.6, 1.5, { r: 1, m: MET, o: 0.6 });
  return n;
};

mk.shed = () => {
  const n = new Node();
  P(n, Gable, '#d3b79f', 0, 40, 0, 46, 40, 34, { r: 5, m: WD, sp: 0.1 });
  for (let i = -2; i < 3; i++) if (i) P(n, Box, '#a78670', i * 13.4, 24, 34.2, 0.5, 23, 0.5, { o: 0 });
  for (const s of [-1, 1]) P(n, Box, WOOD, s * 33, 20, 34, 3, 20, 3, { r: 1.8, m: WD });
  stones(n, -34, -18, 4, 34, 4.4, 6);
  stones(n, 18, 34, 4, 34, 4.4, 7);
  P(n, Roof, '#5f5278', 0, 53, 0, 53, 31, 43, { r: 4, m: WD });
  tiles(n, roofC, 53.5, 31.5, 40, 54, ['#7f6f9c', '#8d7dac', '#71628f', '#9a88b4'], 10.5, 13, 4);
  P(n, Roof, '#9a88b4', 0, 55, 41.5, 55.5, 33.5, 3, { r: 2.8, m: WD });
  P(n, Barrel, '#8d7dac', 0, 87, 0, 5, 42, 5, { rot: [1.57, 0, 0], r: 2, m: WD });
  P(n, Arch, DARKW, 0, 22, 34.6, 18.5, 23, 2.6, { r: 2, m: WD });
  P(n, Arch, '#94664f', 0, 21, 36.8, 14.6, 19.6, 2.2, { r: 1.6, m: WD });
  for (const x of [-7, 0, 7]) P(n, Box, '#6d4838', x, 19, 39, 0.45, 16, 0.4, { o: 0 });
  P(n, Box, PALEW, 0, 13, 39.4, 12.6, 1.8, 0.9, { r: 0.8, m: WD, o: 0.3, rot: [0, 0, 0.5] });
  for (const y of [10, 30]) P(n, Box, IRON, -8, y, 39.6, 6, 1.2, 0.8, { m: MET, o: 0 });
  P(n, RingF, BRASS, 9.4, 18, 39.8, 2, 2, 2, { m: MET, rot: [1.57, 0, 0], o: 0.3 });
  P(n, Cyl, '#ffd98a', 0, 58, 35, 5.4, 1.6, 5.4, { rot: [1.57, 0, 0], e: 0.9, o: 0.8 });
  P(n, Box, DARKW, 0, 58, 37, 5, 0.6, 0.5, { o: 0 });
  P(n, Box, DARKW, 0, 58, 37, 0.6, 5, 0.5, { o: 0 });
  barrel(n, -46, 0, 28, 0.62);
  const c = G(n, 45, 10, 28, [0, -0.15, 0]);
  P(c, Box, '#b98660', 0, 0, 0, 12, 9.6, 10, { r: 1.6, m: WD });
  for (const y of [-6, 0, 6]) P(c, Box, PALEW, 0, y, 10.4, 12.4, 2.1, 0.9, { r: 0.7, m: WD, o: 0.35 });
  for (const s of [-1, 1]) P(c, Box, DARKW, s * 10.6, 0, 11, 1.5, 9.8, 0.9, { m: WD, o: 0.35 });
  for (const [x, z, q] of [
    [-5, 2, '#a6f2d6'],
    [4, 3, '#d9a2ff'],
    [0, -3, '#a9c8ff'],
  ]) {
    P(c, Ball, q, x, 11.5, z, 4.6, 4.4, 4.6, { e: 0.5, m: GEM, o: 0.6 });
    P(c, LeafS, LEAFG, x, 16, z, 1.5, 2.4, 1, { m: LF, o: 0, rot: [0, 0, 0.5] });
  }
  const t = G(n, -31, 28, 38, [0.12, 0, 0.1]);
  P(t, CylS, PALEW, 0, 0, 0, 1.3, 26, 1.3, { m: WD, o: 0.5 });
  P(t, Box, IRON, 0, 26, 0, 6.6, 1.2, 1.2, { m: MET, o: 0.5 });
  for (let i = -2; i < 3; i++) P(t, CylS, IRON, i * 2.9, 29, 0, 0.6, 3, 0.6, { m: MET, o: 0 });
  vine(
    n,
    [
      [33, 30, 37.4, 0.9],
      [35, 38, 37, 0.9],
      [31, 45, 37, 0.9],
    ],
    '#7fa8a0',
    ['#c8b4ff'],
  );
  const l = G(n, 20, 50, 40);
  lantern(l, 0.45);
  return n;
};

function barrel(n, x, y, z, k) {
  const b = G(n, x, y, z);
  b.s = [k, k, k];
  P(b, Barrel, '#a8734f', 0, 21, 0, 18, 21, 18, { r: 4, m: WD });
  for (let i = 0; i < 12; i++) {
    const a = (i * TAU) / 12;
    P(b, Box, '#7a4f3a', Math.sin(a) * 17.7, 21, Math.cos(a) * 17.7, 0.5, 15, 0.5, { o: 0, rot: [0, a, 0] });
  }
  for (const [q, r] of [
    [6, 16.6],
    [13, 17.9],
    [29, 17.9],
    [36, 16.6],
  ])
    P(b, RingT, '#9a94ad', 0, q, 0, r, 26, r, { m: MET, o: 0.35 });
  P(b, Cyl, PALEW, 0, 41.4, 0, 13.4, 1, 13.4, { m: END, o: 0 });
  return b;
}

mk.dome = () => {
  const n = new Node();
  P(n, Cyl, WOOD, 0, 4, 0, 27, 7, 27, { r: 3, m: WD });
  P(n, Ring, BRASS, 0, 11, 0, 26, 18, 26, { m: MET, o: 0.7 });
  for (let i = 0; i < 14; i++) {
    const a = (i * TAU) / 14;
    P(n, Dot, '#fff0c0', Math.sin(a) * 27.4, 11, Math.cos(a) * 27.4, 1.2, 1.2, 1.2, { o: 0, m: MET, e: 0.3 });
  }
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) * TAU) / 8;
    P(n, Arch, '#ffd98a', Math.sin(a) * 26.6, 3.6, Math.cos(a) * 26.6, 2.7, 3.6, 1, {
      e: 0.9,
      o: 0.4,
      rot: [0, a, 0],
      r: 0.7,
    });
  }
  P(n, Ball, '#7fa6d8', 0, 12, 0, 25, 25, 25, { e: 0.08, sp: 0.95, m: PLA });
  for (let i = 0; i < 7; i++) {
    const a = ((i + 0.5) * Math.PI) / 7;
    P(n, RingT, '#bcd6f6', 0, 12, 0, 25.2, 20, 25.2, { rot: [1.57, 0, a], m: MET, o: 0 });
  }
  P(n, RingT, '#bcd6f6', 0, 24, 0, 22, 18, 22, { m: MET, o: 0 });
  P(n, Box, '#2f3668', 0, 20.4, 3.6, 6, 18.4, 22.4, { r: 5 });
  for (const s of [-1, 1])
    P(n, Hoop, BRASS, s * 6.4, 12, 0, 26, 26, 24, { rot: [0, 1.57, 0], m: MET, o: 0.4 });
  const t = G(n, 5, 31, 12, [0.62, 0, -0.42]);
  P(t, Cyl, BRASS, 0, 0, 0, 5, 12, 5, { r: 1.6, m: MET, sp: 0.9 });
  P(t, Cyl, '#f0c47c', 0, 13, 0, 6.2, 6, 6.2, { r: 1.6, m: MET, sp: 0.9 });
  P(t, RingF, '#c98a50', 0, 18.6, 0, 6.4, 6, 6.4, { m: MET, o: 0.6 });
  P(t, Ball, '#a9e6ff', 0, 19, 0, 5, 2.4, 5, { e: 0.7, o: 0, sp: 0.95 });
  P(t, RingF, '#c98a50', 0, 4, 0, 5.2, 5, 5.2, { m: MET, o: 0.5 });
  P(t, CylS, '#c98a50', 7, 6, 0, 1.7, 6, 1.7, { m: MET, o: 0.5 });
  P(n, CylS, BRASS, -7, 40, -2, 1, 6, 1, { m: MET, o: 0.4 });
  P(n, Star, GOLD, -7, 48, -2, 6.4, 6.4, 2.2, { e: 0.9, r: 1.4, m: MET });
  P(n, RingT, GOLD, -7, 48, -2, 9.4, 8, 9.4, { rot: [1.2, 0, 0.4], m: MET, e: 0.3, o: 0 });
  for (const [x, y, z] of [
    [-16, 24, 14],
    [-20, 16, 12],
    [17, 17, 15],
    [-12, 30, 12],
    [20, 24, 4],
  ])
    P(n, Star, '#fff6d6', x * 1.02, y, z * 1.05, 1.7, 1.7, 0.7, { o: 0, e: 0.8, rot: [-0.4, x * 0.05, 0] });
  return n;
};

mk.stall = () => {
  const n = new Node();
  P(n, Box, '#9c6b4d', 0, 18, 22, 61, 18, 16, { r: 4, m: WD });
  for (let i = -4; i < 5; i++)
    P(n, Box, tn(WOOD, 0.9 + 0.22 * hz(i, 5)), i * 13.4, 18, 38.4, 6.2, 16.6, 1.5, { r: 1.2, m: WD, o: 0.5 });
  for (const y of [6, 31]) P(n, Box, DARKW, 0, y, 40.4, 61, 2.4, 1.2, { r: 1, m: WD, o: 0.5 });
  for (let i = -4; i < 5; i++) P(n, Dot, IRON, i * 13.4, 31, 41.8, 0.9, 0.9, 0.6, { m: MET, o: 0 });
  for (let i = -1; i < 2; i++)
    P(n, Box, tn(PALEW, 0.94 + 0.1 * hz(i, 2)), 0, 40, 22 + i * 15.4, 72, 4.4, 7.4, {
      r: 2.6,
      m: WD,
      o: 0.8,
    });
  P(n, Box, '#4f7f94', -6, 44.8, 22, 30, 0.8, 21, { r: 0.7, m: CLO, o: 0.5 });
  P(n, Box, '#f0dcb4', -6, 45.3, 22, 30.2, 0.6, 2, { m: CLO, o: 0, r: 0.4 });
  P(n, Box, '#4f7f94', -6, 38, 45.6, 30, 6, 0.8, { r: 0.6, m: CLO, o: 0.5 });
  for (let i = 0; i < 9; i++)
    P(n, Drop, GOLD, -34 + i * 7, 31, 45.8, 1.3, 2.6, 1.1, { o: 0, m: CLO, rot: [Math.PI, 0, 0] });
  for (const s of [-1, 1])
    for (const z of [-26, 36]) {
      P(n, Box, DARKW, s * 60, 66, z, 4.4, 66, 4.4, { r: 2.4, m: WD });
      P(n, Box, WOOD, s * 52, 114, z, 2.4, 12, 2.6, { r: 1.6, m: WD, o: 0.6, rot: [0, 0, s * 0.75] });
      P(n, RingF, '#e8c193', s * 60, 60, z, 5, 5, 5, { m: CLO, o: 0.4 });
    }
  const a = G(n, 0, 146, 4, [0.2, 0, 0]);
  P(a, Awn, '#a8745a', 0, -1.6, 0, 84, 22, 46, { r: 3.4, m: WD });
  for (let i = -4; i < 5; i++) {
    const t = i / 4.35,
      y = 22 * (1 - Math.pow(Math.abs(t), 1.8) * 1.6);
    P(a, Box, i % 2 ? '#f3dcb4' : '#c4695c', i * 18.4, y + 2.6, 0, 9.6, 2.6, 47, {
      r: 2.2,
      o: 0.6,
      m: CLO,
      rot: [0, 0, -t * 0.72],
    });
    P(a, Cyl, i % 2 ? '#f3dcb4' : '#c4695c', i * 18.4, y - 4.4, 47.4, 9.4, 1.7, 9.4, {
      rot: [1.57, 0, 0],
      r: 1.5,
      m: CLO,
      o: 0.8,
    });
    P(a, RingT, GOLD, i * 18.4, y - 4.4, 49.2, 7.4, 7, 7.4, { rot: [1.57, 0, 0], m: CLO, o: 0 });
    P(a, Dot, GOLD, i * 18.4, y - 14.6, 47.6, 1.6, 1.6, 1.6, { m: MET, e: 0.3, o: 0.3 });
  }
  P(a, Cyl, '#c98a50', 0, 25.4, 0, 3, 50, 3, { rot: [1.57, 0, 0], m: WD, o: 0.6 });
  for (const z of [-50, 50]) P(a, Star, GOLD, 0, 25.4, z, 5, 5, 2, { m: MET, e: 0.5, o: 0.6, r: 1.3 });
  for (let i = 1; i < 10; i++) {
    const t = i / 5 - 1,
      x = t * 56,
      y = 127 - 6 * (1 - t * t);
    P(n, Drop, ['#ffd98a', '#ffb0c8', '#a9e6ff'][i % 3], x, y, 40, 1.9, 3, 1.9, {
      e: 1.3,
      o: 0.4,
      rot: [Math.PI, 0, 0],
    });
    P(n, CylS, DARKW, x - 5.6, y + 3 + t * 1.6, 40, 0.35, 5.8, 0.35, { o: 0, rot: [0, 0, 1.57 + t * 0.32] });
  }
  shine(n, '#ffd98a', 120, 0.14, 0, 108, 44);
  const l = G(n, 72, 112, 44);
  P(l, Hook, IRON, -8, -2, 0, 9, 9, 9, { m: MET, o: 0.4 });
  lantern(l, 0.9);
  barrel(n, -92, 0, 22, 0.96);
  for (const [x, z, c] of [
    [-97, 20, '#ffb0a0'],
    [-88, 24, '#ff9d8c'],
    [-92, 15, '#ffc9a0'],
  ]) {
    P(n, Ball, c, x, 43, z, 5.4, 5, 5.4, { o: 0.7, sp: 0.7 });
    P(n, LeafS, LEAFG, x + 1, 48, z, 1.6, 2.6, 1.1, { m: LF, o: 0, rot: [0, 0, -0.7] });
  }
  P(n, Pear, '#e7d8c0', 50, 53, 25, 7.8, 9.4, 7.8, { m: CLO });
  P(n, RingF, '#c98a50', 50, 59, 25, 3.8, 4, 3.8, { m: CLO, o: 0.4 });
  P(n, Skirt, '#e7d8c0', 50, 63.6, 25, 5.4, 3, 5.4, { m: CLO, o: 0.6, rot: [Math.PI, 0, 0] });
  P(n, Moonlet, '#c98a50', 49, 53, 32.4, 3.6, 3.6, 2.4, { o: 0 });
  for (const [x, y, z, r] of [
    [38, 45.6, 33, 0],
    [41, 45.6, 37, 0],
    [39.4, 47.2, 34.6, 0.2],
    [59, 45.6, 36, 0],
  ]) {
    P(n, Cyl, '#c3cffa', x, y, z, 3.4, 0.8, 3.4, { r: 0.6, m: MET, o: 0.4, rot: [r, 0, 0] });
  }
  for (const [x, z, c, k] of [
    [-52, 28, '#a9c8ff', 1.05],
    [-39, 26, '#a6f2d6', 0.95],
    [-28, 29, '#e0b8ff', 0.85],
  ]) {
    const j = G(n, x, 45, z);
    j.s = [k, k, k];
    for (let i = 0; i < 7; i++)
      P(
        j,
        Dot,
        tn(c, 0.9 + 0.2 * hz(i)),
        (hz(i, 1) - 0.5) * 6,
        2 + hz(i, 2) * 7,
        (hz(i, 3) - 0.5) * 6,
        2,
        2.2,
        2,
        { e: 0.8, o: 0 },
      );
    P(j, Cyl, '#dff2ff', 0, 6.4, 0, 5.6, 6.6, 5.6, { a: 0.34, o: 0, sp: 0.95, r: 2.4 });
    P(j, Cyl, WOOD, 0, 14, 0, 4.4, 1.8, 4.4, { m: END, o: 0.6, r: 1 });
    P(j, Box, '#fff1d2', 0, 5.4, 5.4, 2.8, 2, 0.4, { o: 0, r: 0.4 });
  }
  for (let i = 0; i < 3; i++)
    P(n, Box, ['#c96f62', '#5f8fa6', '#8472c4'][i], 14, 45.6 + i * 2.7, 20, 9 - i * 0.8, 1.3, 6.6, {
      r: 0.8,
      m: CLO,
      o: 0.5,
      rot: [0, 0.25 - i * 0.3, 0],
    });
  P(n, Cyl, '#fff1d2', 16, 55, 20, 1.7, 7, 1.7, { rot: [0, 0, 1.4], o: 0.5, r: 0.8 });
  P(n, Box, DARKW, -24, 17, 41.6, 19, 12, 1.4, { r: 2, m: WD, o: 0.7 });
  P(n, Box, '#f4e3cd', -24, 17, 43, 16.4, 9.6, 1, { r: 1.4, o: 0, m: PLA });
  P(n, Moonlet, '#e2a04c', -29, 17, 44.2, 6.6, 6.6, 4, { o: 0, m: MET });
  for (const [x, y, s] of [
    [-19, 20, 2.6],
    [-14, 14.6, 1.8],
    [-20, 13, 1.3],
  ])
    P(n, Star, '#e2a04c', x, y, 44.4, s, s, 0.6, { o: 0 });
  P(n, LeafS, '#f6eee0', 12, 44.8, 37, 2.4, 6, 1, { m: LF, o: 0.3, rot: [1.4, 0, 0.6] });
  vine(
    n,
    [
      [62, 20, 41, 1],
      [60, 30, 41, 1.1],
      [63, 40, 42],
    ],
    LEAFG,
    ['#fff0c4'],
  );
  return n;
};

mk.board = () => {
  const n = new Node();
  for (const s of [-1, 1]) {
    P(n, Box, DARKW, s * 40, 40, 0, 5, 40, 5, { r: 2.6, m: WD });
    P(n, Rock, '#b0a8bc', s * 40, 2, 0, 9, 5, 8, { m: ST, o: 0.8 });
    P(n, RingF, '#e8c193', s * 40, 26, 0, 6, 5, 6, { m: CLO, o: 0.4 });
    P(n, Box, WOOD, s * 33, 30, 0, 2, 9, 2.6, { r: 1.4, m: WD, o: 0.5, rot: [0, 0, -s * 0.8] });
  }
  for (let i = 0; i < 4; i++)
    P(n, Box, tn(WOOD, 0.9 + 0.18 * hz(i, 6)), 0, 33 + i * 13.2, 1.6, 41, 6.4, 2.8, {
      r: 1.8,
      m: WD,
      o: 0.6,
    });
  for (const y of [25.4, 79]) P(n, Box, DARKW, 0, y, 3, 43, 2.6, 4, { r: 1.6, m: WD, o: 0.8 });
  for (const s of [-1, 1]) P(n, Box, DARKW, s * 42, 52, 3, 2.8, 28, 4, { r: 1.6, m: WD, o: 0.8 });
  P(n, Awn, '#8a5248', 0, 87, 0, 54, 11, 14, { r: 3, m: WD });
  tiles(n, awnC, 55, 12, 13, 87.6, ['#ab6c5c', '#b87766', '#9d5f52'], 10, 9, 3.6);
  const ic = [
    ['#fff1d2', -24, 55, 0.08],
    ['#ffe3c8', 1, 50, -0.06],
    ['#e6f0ff', 25, 56, 0.05],
  ];
  ic.forEach(([c, x, y, r], i) => {
    const p = G(n, x, y, 5.4, [0, 0, r]);
    P(p, Box, c, 0, 0, 0, 10.4, 13.6, 0.8, { r: 0.7, m: PLA, o: 0.6 });
    P(p, Box, tn(c, 0.86), 7.4, -10.6, 0.9, 2.6, 2.6, 0.3, { o: 0, rot: [0, 0, 0.78] });
    P(p, Ball, '#ff8f7a', 0, 11, 2.2, 2.1, 2.1, 2, { o: 0.5, sp: 0.9 });
    for (const j of [-4, -7, -10]) P(p, Box, '#b9a08e', -1.4, j, 1.1, 5.6, 0.6, 0.25, { o: 0, r: 0.2 });
    if (i === 0) bud(p, 0, 3, 1.2, 3.6, '#8fb4ff');
    if (i === 1) {
      P(p, Box, '#c98a6a', 0, 1.4, 1.2, 3.6, 3, 0.5, { o: 0, r: 0.4 });
      P(p, Star, '#ab6c5c', 0, 5, 1.2, 4, 2.6, 0.5, { o: 0, r: 0.3 });
    }
    if (i === 2) P(p, Shard, '#b79cff', 0, 3, 1.6, 2.4, 4.6, 1.2, { o: 0, e: 0.4, m: GEM });
  });
  P(n, RingT, GOLD, 0, 101, 14, 10, 8, 10, { rot: [1.57, 0, 0], m: MET, o: 0.4 });
  P(n, Star, GOLD, 0, 101, 14, 7.4, 7.4, 2.6, { e: 0.8, r: 1.6, m: MET });
  const l = G(n, 52, 82, 8);
  P(l, Hook, IRON, -6, 0, -2, 7, 7, 7, { m: MET, o: 0.4 });
  lantern(l, 0.62);
  bush(n, -46, 8, 0.5);
  bush(n, 45, 9, 0.42, '#6a9a7c', ['#c8b4ff', '#fff0c4']);
  vine(
    n,
    [
      [-41, 36, 6, 0.9],
      [-44, 46, 6],
      [-40, 56, 6.6, 0.9],
      [-43, 66, 6],
      [-37, 75, 7],
    ],
    LEAFG,
    ['#ffc3d4', '#fff0c4'],
  );
  return n;
};

// --- crops: petals and leaves carry a little sway so they breathe in the night breeze ---
const leaves = (n, k, c, len = 13, off = 0.4) => {
  leafRing(n, k, 2, len, 5.8, 1.18, c, { off, geo: Leaf, rad: 4, alt: tn(c, 1.12), sway: 0.05 });
  leafRing(n, Math.ceil(k * 0.6), 3, len * 0.66, 4, 0.8, tn(c, 1.16), {
    off: off + 0.5,
    geo: Leaf,
    rad: 3,
    sway: 0.05,
    o: 0.5,
  });
};

const stamens = (n, k, y, r, len, c) => {
  for (let i = 0; i < k; i++) {
    const a = (i * TAU) / k,
      s = G(n, Math.sin(a) * r * 0.4, y, Math.cos(a) * r * 0.4, [0, a, 0]),
      t = G(s, 0, 0, 0, [0.28, 0, 0]);
    P(t, CylS, '#fff3cf', 0, len * 0.5, 0, 0.4, len * 0.5, 0.4, { o: 0, e: 0.5, sway: 0.04 });
    P(t, Dot, c, 0, len, 0, 1.4, 1.6, 1.4, { e: 1.5, o: 0, sway: 0.04 });
  }
};

const CROPS = [
  {
    n: 'Moonflower',
    col: '#a9c8ff',
    cost: 2,
    give: 5,
    time: 14,
    z: 0,
    leaf: '#5fa39a',
    bloom(n) {
      leaves(n, 6, '#4f9fa0', 14);
      leafRing(n, 8, 4.6, 15.5, 6.4, 0.92, '#6fa8ff', { e: 0.42, alt: '#7fb8ff', rad: 3 });
      leafRing(n, 7, 6, 15, 6, 0.56, '#93a8fb', { e: 0.48, off: 0.4, rad: 3 });
      leafRing(n, 6, 7.4, 13.6, 5.4, 0.26, '#c3a4f8', { e: 0.52, rad: 2.6 });
      P(n, Ball, '#fff1b0', 0, 14.5, 0, 4, 5, 4, { e: 1.1, o: 0, sway: 0.03 });
      stamens(n, 8, 12, 4, 11, '#ffe59a');
      dew(n, [
        [11, 11, 12, 1.3],
        [-14, 9, 8],
        [4, 6, 17, 1.2],
        [-6, 13, 13, 0.9],
      ]);
    },
  },
  {
    n: 'Glowcap',
    col: '#72ffc4',
    cost: 8,
    give: 18,
    time: 22,
    z: 1,
    leaf: '#4fa58c',
    bloom(n) {
      leafRing(n, 7, 1.6, 8.5, 4, 1.2, '#4b9d86', { geo: Leaf, rad: 7, sway: 0.05, o: 0.5 });
      for (const [x, z, k, r] of [
        [-14.5, 6, 0.74, 0.12],
        [14.5, 7, 0.64, -0.14],
        [0, -5, 1.08, 0],
        [-3, 14, 0.36, 0.1],
        [21, -6, 0.32, -0.1],
      ]) {
        const m = G(n, x, 0, z, [0, 0, r]);
        m.s = [k, k, k];
        P(m, Barrel, '#f3e6d2', 0, 13, 0, 5.2, 14, 5.2, { e: 0.14, m: FUR, sway: 0.02 });
        P(m, SkirtS, '#fff6e6', 0, 17.4, 0, 7.4, 2.4, 7.4, { e: 0.2, o: 0.5, sway: 0.02 });
        P(m, Gill, '#d9fff0', 0, 25, 0, 15.6, 2.6, 15.6, { e: 0.75, o: 0, sway: 0.02 });
        for (let i = 0; i < 14; i++) {
          const a = (i * TAU) / 14;
          P(m, BoxS, '#7fd9bd', Math.sin(a) * 9.4, 23.7, Math.cos(a) * 9.4, 0.35, 0.9, 5.2, {
            o: 0,
            rot: [0, a, 0],
            r: 0.3,
            sway: 0.02,
          });
        }
        P(m, Cap, '#5fd8b4', 0, 29.6, 0, 18.6, 11.4, 18.6, { r: 2, e: 0.42, sp: 0.8, sway: 0.02 });
        for (let i = 0; i < 13; i++) {
          const a = i * 2.399,
            b = 0.22 + 0.72 * Math.sqrt((i + 0.5) / 13);
          P(
            m,
            Ball,
            '#efffee',
            Math.cos(a) * b * 16.6,
            29.4 + 10.8 * Math.sqrt(Math.max(0, 1.06 - b * b)),
            Math.sin(a) * b * 16.6,
            (3 - b * 1.3) * (0.8 + 0.4 * hz(i)),
            1.3,
            (3 - b * 1.3) * (0.8 + 0.4 * hz(i)),
            { o: 0, e: 0.75, sway: 0.02, rot: [Math.sin(a) * b * 0.95, 0, -Math.cos(a) * b * 0.95] },
          );
        }
        for (let i = 0; i < 5; i++) {
          const a = (i * TAU) / 5 + 0.4;
          P(m, Drop, '#c9ffe9', Math.sin(a) * 16.4, 20.6 - hz(i) * 2, Math.cos(a) * 16.4, 1.1, 2.3, 1.1, {
            o: 0,
            e: 1.3,
            sway: 0.02,
          });
        }
      }
    },
  },
  {
    n: 'Starcrystal',
    col: '#d9a2ff',
    cost: 20,
    give: 48,
    time: 32,
    z: 2,
    leaf: '#8f7fd0',
    bloom(n) {
      leaves(n, 6, '#7a6fc9', 12);
      rocks(n, 7, 11, 9, 4.6, '#7d769e', 2);
      for (const [x, z, h, r, c, q] of [
        [0, -2, 28, 0, '#d3a0ff', 0],
        [-10, 2, 19, 0.34, '#a4b0ff', 0.2],
        [10.5, 2, 21, -0.32, '#f0a9ee', -0.2],
        [4, 10, 14, -0.14, '#a9ecff', 0.35],
        [-5, 10, 11.5, 0.2, '#e2c2ff', 0.4],
        [-15.5, -3, 11, 0.62, '#c9a6ff', 0],
        [16, -4, 12, -0.58, '#b3bcff', 0],
      ]) {
        const g = G(n, x, 1, z, [q, hz(h) * 2, r]);
        P(g, Gem, c, 0, h * 0.86, 0, h * 0.27, h, h * 0.27, {
          e: 0.4,
          r: 0.8,
          m: GEM,
          sp: 0.95,
          sway: 0.006,
        });
        P(g, Gem, '#ffffff', 0, h * 0.8, 0, h * 0.09, h * 0.66, h * 0.09, { e: 0.5, o: 0, a: 0.4 });
      }
      for (let i = 0; i < 8; i++)
        P(
          n,
          Shard,
          ['#d9b0ff', '#a9ecff'][i % 2],
          Math.sin(i * 0.785 + 0.3) * 15,
          4,
          Math.cos(i * 0.785 + 0.3) * 13,
          1.6,
          4.4,
          1.6,
          {
            e: 0.6,
            m: GEM,
            o: 0.4,
            rot: [Math.cos(i * 0.785 + 0.3) * 0.5, 0, -Math.sin(i * 0.785 + 0.3) * 0.5],
          },
        );
      const s = G(n, 0, 61, -2);
      P(s, Star, '#fff1b0', 0, 0, 0, 5.6, 5.6, 2, { e: 1.1, r: 1.2, o: 0.6 });
      P(s, RingT, '#ffe08a', 0, 0, 0, 9.4, 7, 9.4, { rot: [0.45, 0, 0.3], e: 0.8, o: 0, m: MET });
      for (let i = 0; i < 4; i++)
        P(
          s,
          Dot,
          '#e9d0ff',
          Math.cos(i * 1.57) * 9.4,
          Math.sin(i * 1.57) * 2.4,
          Math.sin(i * 1.57) * 8.4,
          1.1,
          1.1,
          1.1,
          { e: 1.4, o: 0 },
        );
    },
  },
  {
    n: 'Inkbell',
    col: '#9a8cff',
    cost: 14,
    give: 36,
    time: 30,
    z: -1,
    moon: 0,
    leaf: '#5c6bb0',
    bloom(n) {
      leaves(n, 6, '#4d5aa6', 14);
      const bell = (x, y, z, k, c) => {
        const b = G(n, x, y, z, [z * 0.012, 0, -x * 0.008]);
        b.s = [k, k, k];
        P(b, Bell, c, 0, 0, 0, 9, 10, 9, { r: 0.8, e: 0.2, sp: 0.8, sway: 0.02 });
        P(b, SkirtS, tn(c, 1.24), 0, -6.6, 0, 10.6, 3.4, 10.6, { e: 0.3, o: 0.6, sway: 0.02 });
        P(b, RingT, GOLD, 0, -3.4, 0, 8, 7, 8, { m: MET, o: 0, e: 0.4, sway: 0.02 });
        for (let i = 0; i < 5; i++)
          P(b, LeafS, '#5d8f94', Math.sin(i * 1.257) * 2.6, 8.4, Math.cos(i * 1.257) * 2.6, 2, 3.8, 1.4, {
            m: LF,
            o: 0.4,
            sway: 0.02,
            rot: [Math.PI - 0.7, i * 1.257, 0],
          });
        for (let i = 0; i < 9; i++) {
          const a = i * 2.4;
          P(
            b,
            Dot,
            '#d9d0ff',
            Math.sin(a) * (6.6 - i * 0.2),
            -1.6 + i * 0.8,
            Math.cos(a) * (6.6 - i * 0.2),
            0.6,
            0.6,
            0.6,
            { e: 1.3, o: 0, sway: 0.02 },
          );
        }
        P(b, CylS, '#fff3cf', 0, -9, 0, 0.5, 4, 0.5, { o: 0, e: 0.6 });
        P(b, Ball, '#d8caff', 0, -13, 0, 4, 4.4, 4, { e: 1.7, o: 0.4 });
      };
      for (const s of [-1, 1]) {
        P(n, Hook, '#5d8f94', s, 22, 0, 17, 21, 17, { rot: [0, s < 0 ? Math.PI : 0, 0], m: WD, o: 0.6 });
        bell(s * 16.6, 25, 0, 0.92, '#5a4597');
      }
      P(n, Stem, '#5d8f94', 0, 24, 0, 2.2, 24, 2.2, { m: WD, o: 0.6 });
      bell(0, 45, 3, 1.08, '#6d55b3');
      P(n, Hook, '#5d8f94', 1, 16, 8, 8, 13, 8, { rot: [0, -1.2, 0], o: 0.4 });
      bell(5, 19, 15, 0.6, '#7d64c6');
      P(n, Curl, '#6fa3a6', -8, 35, -2, 3.4, 3.4, 3.4, { o: 0.4, sway: 0.03 });
      P(n, Curl, '#6fa3a6', 9, 49, -3, 3, 3, 3, { o: 0.4, rot: [0, 3.14, 0], sway: 0.03 });
    },
  },
  {
    n: 'Crescent Lily',
    col: '#ffe08a',
    cost: 12,
    give: 30,
    time: 26,
    z: -1,
    moon: 1,
    leaf: '#6ba38f',
    bloom(n) {
      leaves(n, 7, '#5b9a94', 14);
      P(n, Stem, '#7fb48f', 0, 14, 0, 2.4, 13, 2.4, { o: 0.6 });
      for (const [y, a] of [
        [9, 0.6],
        [15, 3.5],
      ]) {
        const l = G(n, 0, y, 0, [0, a, 0]);
        P(l, Leaf, '#6faa90', 0, 6, 5, 3.2, 8, 2.4, { m: LF, o: 0.5, rot: [0.9, 0, 0], sway: 0.04 });
      }
      leafRing(n, 6, 18, 11, 5, 1.02, '#fff0c4', { e: 0.35, geo: Leaf, rad: 2, sway: 0.04 });
      leafRing(n, 6, 19, 9.4, 4, 0.62, '#ffe09a', { e: 0.45, off: 0.52, rad: 2, sway: 0.04 });
      const m = G(n, -2, 44, 0, [0, 0.22, 2.5]);
      P(m, Moonlet, '#ffd36a', 0, 0, 0, 20, 20, 18, { e: 0.55, sway: 0.02, sp: 0.9 });
      P(m, Moonlet, '#fff3c4', -0.8, 0, 3.6, 17.4, 17.4, 8, { e: 0.8, o: 0, sway: 0.02 });
      for (const [x, y, r] of [
        [12.6, 3, 1.6],
        [11.6, -4.6, 1.2],
        [8.6, 8.6, 1.1],
      ])
        P(m, Dot, '#eeb958', x, y, 5.4, r, r, 0.5, { o: 0 });
      stamens(n, 6, 20, 3, 9, '#ffd36a');
      P(n, CylS, '#ffe9b0', 7, 51, 2, 0.25, 5, 0.25, { o: 0, e: 0.5 });
      P(n, Star, '#fff6d8', 7, 43, 2.6, 5, 5, 1.8, { e: 1, r: 1.1, o: 0.6 });
      for (const [x, y, s] of [
        [14, 53, 1.8],
        [-19, 36, 1.6],
        [15, 34, 1.4],
      ])
        P(n, Star, '#fff3c4', x, y, 4, s, s, 0.7, { e: 1.4, o: 0 });
      dew(n, [
        [9, 15, 14],
        [-11, 8, 10, 1.3],
      ]);
    },
  },
  {
    n: 'Halfmoon Melon',
    col: '#bfe0ff',
    cost: 18,
    give: 44,
    time: 34,
    z: -1,
    moon: 2,
    leaf: '#5f9a80',
    bloom(n) {
      leafRing(n, 5, 2, 16, 8, 1.25, '#5f9a80', { geo: Leaf, rad: 8, sway: 0.045, alt: '#6dac8c' });
      const m = G(n, 0, 19.4, 0, [0.06, -0.55, 0.1]);
      P(m, Rib, '#454a8c', 0, 0, 0, 20.5, 18, 19.5, { e: 0.1, sp: 0.85 });
      P(m, RibHalf, '#cfe6ff', 0.3, 0, 0, 21, 18.5, 20, { e: 0.42, o: 0, sp: 0.85 });
      for (const [a, y, r] of [
        [0.2, 5, 2.8],
        [-0.35, -3, 3.6],
        [0.75, -6, 2],
        [-0.8, 6.5, 1.8],
        [0.95, 3, 1.5],
      ]) {
        const q = Math.sqrt(1 - Math.pow(y / 18.5, 2)),
          x = Math.cos(a) * 20.6 * q,
          z = Math.sin(a) * 19.6 * q;
        P(m, Ball, '#a3bfec', x, y, z, r, r, r, { o: 0, e: 0.2, sp: 0.1, rot: [0, -a, 0] }).s = [0.32, 1, 1];
      }
      for (const [a, y] of [
        [2.4, 5],
        [2.9, -4],
        [3.6, 3],
        [4.1, -6],
        [2.2, -8],
        [3.3, 10],
      ]) {
        const q = Math.sqrt(1 - (y * y) / 324);
        P(m, Star, '#ffe9a8', Math.cos(a) * 20.4 * q, y, Math.sin(a) * 19.4 * q, 1.7, 1.7, 0.8, {
          o: 0,
          e: 1.1,
          rot: [0, -a + 1.57, 0],
        });
      }
      for (let i = 0; i < 6; i++)
        P(n, LeafS, '#6f8f5c', Math.sin(i * 1.047) * 3.4, 37, Math.cos(i * 1.047) * 3.4, 2.4, 5, 1.7, {
          m: LF,
          o: 0.5,
          rot: [1.35, i * 1.047, 0],
        });
      P(n, Tail, '#7b9a63', -1, 36, 0, 10, 9.4, 10, { m: WD, o: 0.7 });
      P(n, Leaf, '#84b487', 11, 45, 1, 5.4, 7.6, 3.6, { m: LF, rot: [0.4, 0, -1.2], o: 0.7, sway: 0.04 });
      P(n, spiral, '#84b487', -9, 41, 3, 6, 7, 6, { o: 0.4, rot: [0.3, 0, 0.9], sway: 0.03 });
      P(n, spiral, '#84b487', 20, 8, 12, 4.6, 6, 4.6, { o: 0.4, rot: [0, 0, -1.1], sway: 0.03 });
      bud(n, -17, 9, 15, 3.4, '#fff0c4');
      dew(n, [
        [13, 33, 9, 1.4],
        [8, 12, 19, 1.1],
      ]);
    },
  },
  {
    n: 'Moonpearl Rose',
    col: '#fff0f6',
    cost: 40,
    give: 110,
    time: 45,
    z: -1,
    moon: 3,
    leaf: '#7f9fb8',
    bloom(n) {
      leaves(n, 7, '#6f92b4', 14);
      leafRing(n, 8, 5, 16, 8.4, 0.98, '#ff9fc4', { e: 0.24, alt: '#ffabcb', rad: 4 });
      leafRing(n, 8, 6.4, 15, 8, 0.7, '#ffb7d3', { e: 0.28, off: 0.4, rad: 4 });
      leafRing(n, 7, 8, 13.4, 7.4, 0.44, '#ffd0e2', { e: 0.32, rad: 4.4 });
      leafRing(n, 6, 10, 11.4, 6.6, 0.2, '#ffeaf3', { e: 0.36, off: 0.5, rad: 5.4 });
      stamens(n, 9, 15, 8, 9.4, GOLD);
      P(n, Ball, '#fffaf0', 0, 25.4, 0, 8.4, 8.4, 8.4, { e: 0.75, sp: 0.95 });
      P(n, Ball, '#ffffff', -2.6, 28.6, 5.8, 2.2, 2.6, 1.4, { e: 1.2, o: 0 });
      const h = G(n, 0, 31, 0, [0.32, 0, 0.24]);
      P(h, RingT, GOLD, 0, 0, 0, 14.4, 9, 14.4, { m: MET, e: 0.6, o: 0.3 });
      for (let i = 0; i < 5; i++) {
        const a = (i * TAU) / 5;
        P(h, Ball, '#fff3fa', Math.cos(a) * 14.4, 0, Math.sin(a) * 14.4, 2.2, 2.2, 2.2, {
          e: 1,
          o: 0.4,
          sp: 0.95,
        });
      }
      dew(n, [
        [13, 12, 14, 1.4],
        [-15, 11, 10, 1.2],
        [2, 9, 20, 1.5],
      ]);
    },
  },
];

CROPS.forEach((c, i) => {
  mk['crop' + i] = () => {
    const n = new Node();
    c.bloom(n);
    shine(n, c.col, 120, 0.36, 0, 24, 0);
    return n;
  };
});

const mound = (n, k = 1) => {
  P(n, Clump, '#7a5866', 0, 1, 0, 13.5 * k, 5.4, 11.4 * k, { m: SOI });
  for (let i = 0; i < 9; i++)
    P(
      n,
      RockS,
      tn('#8a6673', 0.85 + 0.35 * hz(i)),
      Math.sin(i * 2.4) * (9 + hz(i, 1) * 5) * k,
      4 - hz(i, 2) * 3,
      Math.cos(i * 2.4) * (7.6 + hz(i, 3) * 4) * k,
      1.5 + hz(i, 4),
      1.2,
      1.4,
      { m: SOI, o: 0.35 },
    );
};

mk.seed = (i = 0) => {
  const n = new Node(),
    c = CROPS[i];
  mound(n);
  P(n, Drop, c.col, 0, 10, 0, 5.2, 7, 5.2, { e: 0.35, sp: 0.9, o: 0.8 });
  for (let k = 0; k < 5; k++)
    P(n, Feather, tn(c.col, 0.78), Math.sin(k * 1.257) * 4.4, 8.6, Math.cos(k * 1.257) * 4.4, 0.7, 4.4, 0.7, {
      o: 0,
      rot: [-0.2 * Math.cos(k * 1.257), k * 1.257, 0],
    });
  P(n, Stem, '#93c47d', 0, 18.4, 0, 1.2, 3, 1.2, { o: 0.4, sway: 0.03 });
  for (const s of [-1, 1])
    P(n, LeafS, '#93c47d', s * 2.6, 21.4, 0, 1.8, 3, 1.4, { m: LF, o: 0.4, rot: [0, 0, -s * 1], sway: 0.03 });
  P(n, Dot, '#ffffff', -2, 13, 3.4, 1, 1.6, 0.6, { o: 0, e: 0.8 });
  return n;
};

mk.sprout = (i = 0) => {
  const n = new Node(),
    c = CROPS[i],
    l = c.leaf;
  mound(n);
  P(n, Stem, tn(l, 1.05), 0, 11, 0, 2.2, 10, 2.2, { o: 0.7, sway: 0.03 });
  for (const [y, len, w, t, o, k] of [
    [4, 9, 4.2, 1.2, 0.2, 3],
    [11, 12, 5.4, 0.98, 1.57, 2],
    [15, 8, 3.8, 0.7, 0, 2],
  ])
    leafRing(n, k, y, len, w, t, l, { off: o, geo: Leaf, rad: 1.4, alt: tn(l, 1.12), sway: 0.05 });
  P(n, Curl, tn(l, 1.2), 5.4, 24, 0, 2.6, 2.6, 2.6, { o: 0.3, sway: 0.05 });
  P(n, Drop, c.col, 0, 25, 0, 4.8, 6.4, 4.8, { e: 0.55, o: 0.7, sway: 0.03, sp: 0.8 });
  for (let k = 0; k < 4; k++)
    P(n, LeafS, l, Math.sin(k * 1.57) * 2.8, 22.6, Math.cos(k * 1.57) * 2.8, 2, 4, 1.4, {
      m: LF,
      o: 0.4,
      rot: [0.3, k * 1.57, 0],
      sway: 0.03,
    });
  dew(n, [
    [7, 16, 5],
    [-6, 19, 3, 0.9],
  ]);
  return n;
};

mk.bed = () => {
  const n = new Node();
  P(n, Cyl, '#6e4b58', 0, -1, 0, 40, 8, 31.5, { r: 5, m: SOI });
  P(n, Cyl, '#7f5565', 0, 3.6, 0, 35.5, 4.4, 26.5, { r: 3.5, o: 0, m: SOI });
  for (const z of [-15, -5, 5, 15])
    P(n, Ball, '#8d6070', 0, 6.4, z, 33 * Math.sqrt(1 - (z * z) / 780), 2.4, 3.2, { o: 0, m: SOI });
  for (let i = 0; i < 20; i++) {
    const a = (i * TAU) / 20 + hz(i, 9) * 0.1;
    P(
      n,
      RockS,
      tn(['#a39bb2', '#b5adbf', '#968ea8'][i % 3], 0.92 + 0.16 * hz(i)),
      Math.cos(a) * 41.6,
      2.6,
      Math.sin(a) * 32.6,
      5.2 + hz(i, 1) * 1.9,
      4.4 + hz(i, 2) * 1.4,
      4.6 + hz(i, 3) * 1.2,
      { m: ST, o: 0.75, rot: [0, -a + hz(i, 4), 0] },
    );
  }
  for (let i = 0; i < 7; i++)
    P(n, Dot, '#a5788a', Math.sin(i * 2.4) * 24, 8, Math.cos(i * 2.4) * 17, 1.8, 1.1, 1.5, { o: 0, m: SOI });
  for (const [a, s] of [
    [0.7, 1],
    [2.6, 0.9],
    [4.4, 1],
  ])
    for (let k = -1; k < 2; k++)
      P(n, BladeC, '#7fae90', Math.cos(a) * 45 + k * 2, 4.6, Math.sin(a) * 35.4, 1.3 * s, 5 * s, 1.4, {
        o: 0.35,
        m: LF,
        sway: 0.08,
        rot: [0, 0, -k * 0.35],
      });
  return n;
};

// --- scenery ---
const trunk = (n, c, h, r) => {
  P(n, Cone, c, 0, h * 0.55, 0, r * 1.25, h * 0.9, r * 1.25, { r: r * 0.6, m: WD });
  P(n, Cyl, c, 0, h * 0.6, 0, r * 0.82, h * 0.6, r * 0.82, { r: r * 0.4, m: WD, o: 0.8 });
  for (let i = 0; i < (lowPoly ? 3 : 5); i++) {
    const a = (i * TAU) / (lowPoly ? 3 : 5) + 0.4;
    P(n, Ball, c, Math.sin(a) * r * 1.1, 2, Math.cos(a) * r * 1.1, r * 0.42, r * 0.5, r * 0.95, {
      m: WD,
      rot: [0, a, 0],
      o: 0.7,
    });
  }
};

mk.tree = () => {
  const n = new Node(),
    lp = lowPoly;
  trunk(n, DARKW, 44, 8.6);
  if (!lp) {
    P(n, CylS, DARKW, 14, 40, 4, 3, 12, 3, { m: WD, rot: [0, 0, -0.9], o: 0.7 });
    P(n, Ball, '#5d3f3a', 0, 24, 8.4, 2.6, 3.6, 1.4, { o: 0.4 });
    P(n, RingF, tn(DARKW, 1.15), 0, 24, 8.2, 3, 3.6, 3.6, { rot: [1.57, 0, 0], o: 0, m: WD });
  }
  for (const [x, y, z, r, c] of [
    [0, 68, 0, 38, '#5c947f'],
    [-25, 54, 8, 25, '#548a78'],
    [26, 55, 6, 26, '#609a83'],
    [4, 92, -3, 25, '#74ab91'],
    ...(lp
      ? []
      : [
          [-15, 80, 12, 18, '#6aa189'],
          [17, 80, 10, 17, '#6fa58c'],
          [0, 50, 20, 18, '#548a78'],
        ]),
  ])
    P(n, Clump, c, x, y, z, r, r * 0.86, r * 0.92, { sway: 0.035, sp: 0.08, m: FOL, rot: [0, x * 0.1, 0] });
  const N = lp ? 4 : 16;
  for (let i = 0; i < N; i++) {
    const a = i * 2.399,
      y = 48 + hz(i, 3) * 50,
      q = Math.sqrt(Math.max(0.1, 1 - Math.pow((y - 68) / 42, 2))) * 37;
    if (lp)
      P(n, Dot, '#8fc0a0', Math.sin(a * 0.4 - 0.7) * q * 0.6, y, q * 0.82, 5, 3, 3, { o: 0, sway: 0.035 });
    else if (i % 2)
      bud(
        n,
        Math.sin(a * 0.42 - 1.2) * q * 0.8,
        y,
        Math.cos(a * 0.42 - 1.2) * q * 1.03 + 2,
        3,
        ['#ffc3d4', '#fff0c4', '#ffd9a8'][i % 3],
      );
    else
      P(
        n,
        LeafS,
        '#8fc0a0',
        Math.sin(a * 0.42 - 1.2) * q * 0.84,
        y,
        Math.cos(a * 0.42 - 1.2) * q * 1.02 + 2,
        3,
        4.6,
        2,
        { m: LF, o: 0.4, sway: 0.02, rot: [0.5, 0, a] },
      );
  }
  if (!lp) {
    for (let i = 0; i < 5; i++)
      P(n, BladeC, '#7fae90', Math.sin(i * 1.3) * 13, 7, Math.cos(i * 1.3) * 12, 1.8, 8, 1.6, {
        m: LF,
        o: 0.4,
        sway: 0.1,
        rot: [0, 0, (i - 2) * 0.12],
      });
    bud(n, 12, 5, 11, 2.8, '#c8b4ff');
  }
  return n;
};

mk.willow = () => {
  const n = new Node(),
    lp = lowPoly;
  trunk(n, '#8a6f72', 52, 8);
  P(n, Gill, '#8ff0d2', 0, 59, 0, 40, 6, 38, { e: 0.3, o: 0, sway: 0.03 });
  P(n, Cap, '#3f8f92', 0, 74, 0, 46, 26, 44, { r: 4, sway: 0.03, m: lp ? 0 : FOL, sp: 0.4, e: 0.05 });
  P(n, Cap, '#4ea19d', 0, 90, 0, 30, 17, 29, { r: 3, sway: 0.03, m: lp ? 0 : FOL, sp: 0.4, e: 0.07 });
  if (!lp) P(n, Cap, '#65b8b0', 0, 104, 0, 16, 11, 15, { r: 2.4, sway: 0.03, m: FOL, e: 0.1 });
  const k = lp ? 7 : 16;
  for (let i = 0; i < k; i++) {
    const a = (i * TAU) / k,
      L = lp ? 13 : 11 + hz(i, 2) * 16,
      x = Math.sin(a) * 41,
      z = Math.cos(a) * 39;
    if (!lp) {
      P(n, CylS, '#5fb0a6', x, 60 - L * 0.5, z, 0.6, L * 0.55, 0.6, { o: 0.3, sway: 0.04 });
      for (let j = 1; j < 4; j++)
        P(n, LeafS, '#6fc4b4', x + (j % 2 ? 1.4 : -1.4), 60 - L * j * 0.26, z, 1.3, 2.6, 1, {
          m: LF,
          o: 0,
          sway: 0.04,
          rot: [0, 0, j % 2 ? -2.2 : 2.2],
        });
    }
    P(n, Drop, '#a4f8dc', x, 57 - L, z, lp ? 3.8 : 2.9, lp ? 5 : 4.4, lp ? 3.8 : 2.9, {
      e: 1,
      sway: 0.04,
      o: 0.5,
    });
  }
  for (let i = 0; i < (lp ? 5 : 18); i++) {
    const a = i * 2.399,
      b = 0.3 + 0.62 * hz(i, 5);
    P(
      n,
      Ball,
      '#8ff0d2',
      Math.sin(a) * b * 42,
      75 + 25 * Math.sqrt(Math.max(0, 1 - b * b)) * 0.95,
      Math.cos(a) * b * 41,
      3.2 + hz(i) * 2.4,
      1.8,
      3.2 + hz(i) * 2,
      { o: 0, e: 0.5, sway: 0.03, rot: [Math.cos(a) * b * 0.8, 0, -Math.sin(a) * b * 0.8] },
    );
  }
  if (!lp)
    for (const [x, z, s] of [
      [13, 8, 1],
      [17, 3, 0.7],
      [-12, 10, 0.8],
    ]) {
      P(n, CylS, '#d9fff0', x, 4 * s, z, 1.6 * s, 5 * s, 1.6 * s, { o: 0.5 });
      P(n, Cap, '#6fe3bf', x, 11 * s, z, 5.6 * s, 3.8 * s, 5.6 * s, { r: 0.8, e: 0.5, o: 0.7 });
    }
  return n;
};

mk.pine = () => {
  const n = new Node(),
    lp = lowPoly;
  trunk(n, '#75607c', 26, 7.4);
  const T = [
    [44, 37, 23, '#62579e'],
    [68, 30, 21, '#7265b2'],
    [90, 22.5, 19, '#8577c6'],
    [108, 14.5, 15, '#9b8bd8'],
  ];
  for (const [y, r, h, c] of T) {
    P(n, Skirt, c, 0, y, 0, r, h, r, { sway: 0.02, m: FOL, sp: 0.3 });
    if (!lp) {
      for (let i = 0; i < 9; i++) {
        const a = ((i + 0.0) * TAU) / 9;
        P(
          n,
          Shard,
          i % 2 ? '#cbb8ff' : '#a9d8ff',
          Math.cos(a) * r * 1.04,
          y - h * 0.98,
          Math.sin(a) * r * 1.04,
          1.5,
          4.2,
          1.5,
          { e: 0.7, m: GEM, o: 0.3, sway: 0.02, rot: [Math.PI, 0, 0] },
        );
      }
      for (let i = 0; i < 4; i++) {
        const a = i * 1.57 + y;
        P(
          n,
          Ball,
          ['#ffb0e0', '#ffe08a', '#a9e6ff'][(i + y) % 3],
          Math.sin(a) * r * 0.72,
          y - h * 0.3,
          Math.cos(a) * r * 0.72,
          2.8,
          2.8,
          2.8,
          { e: 0.8, o: 0.5, sp: 0.95, sway: 0.02 },
        );
      }
      P(n, RingT, '#e9dcff', 0, y - h * 0.62, 0, r * 0.88, 9, r * 0.88, { o: 0, e: 0.25, sway: 0.02 });
    }
  }
  P(n, Star, '#ffe9b0', 0, 127, 0, 8, 8, 2.8, { e: 0.9, r: 1.6, sway: 0.02, m: MET });
  if (!lp) {
    P(n, RingT, GOLD, 0, 127, 0, 11, 8, 11, { rot: [1.2, 0, 0.3], e: 0.5, o: 0, sway: 0.02, m: MET });
    shine(n, '#ffe9b0', 60, 0.4, 0, 127, 2);
    for (const [x, z] of [
      [13, 9],
      [-14, 6],
    ])
      P(n, Shard, '#b79cff', x, 6, z, 3, 8, 3, { m: GEM, e: 0.4, o: 0.6, rot: [0, 0, -x * 0.02] });
  }
  return n;
};

mk.grass = (c = '#6fa78f') => {
  const n = new Node(),
    lp = lowPoly,
    B = [
      [-7, 8.4, 0.46],
      [-3.4, 12, 0.2],
      [0, 14.4, -0.02],
      [3.4, 12.4, -0.2],
      [6.8, 8.8, -0.48],
      [-1.8, 8.6, 0.34],
      [2, 9, -0.36],
    ];
  B.slice(0, lp ? 5 : 7).forEach(([x, h, r], i) =>
    P(n, BladeC, tn(c, i % 2 ? 0.9 : 1.1), x * 0.6, h * 0.82, i > 4 ? 3 : 0, 2.5, h, 2.3, {
      m: LF,
      rot: [i > 4 ? 0.3 : 0, hz(i, x) * 0.7 - 0.35, r],
      sway: 0.16,
      o: 0.48,
      sp: 0.1,
    }),
  );
  if (!lp) {
    P(n, CylS, tn(c, 1.1), 6, 8, 4, 0.5, 8, 0.5, { o: 0.3, sway: 0.16, rot: [0, 0, -0.3] });
    bud(n, 8.4, 16, 4.4, 2, '#fff0c4');
  }
  return n;
};

mk.flower = (c = '#ffb0c8') => {
  const n = new Node(),
    lp = lowPoly;
  P(n, CylS, '#6fa78f', 0, 8, 0, 1.2, 8.4, 1.2, { sway: 0.14, o: 0.5 });
  for (const s of [-1, 1])
    P(n, LeafS, '#7fb594', s * 3.2, 6.4, 0.6, 2.2, 5, 1.6, {
      m: LF,
      o: 0.45,
      sway: 0.14,
      rot: [0.3, 0, -s * 0.95],
    });
  const r = (k, y, len, w, t, cc, off) => {
    for (let i = 0; i < k; i++) {
      const a = (i * TAU) / k + off,
        l = G(n, Math.sin(a) * 1.4, y, Math.cos(a) * 1.4, [0, a, 0]),
        g = G(l, 0, 0, 0, [t, 0, 0]);
      P(g, lp ? LeafS : Petal, cc, 0, len * 0.9, 0, w, len, w * 0.6, { m: LF, o: 0.5, sway: 0.14, e: 0.08 });
    }
  };
  r(6, 16.4, 5.2, 3.3, 1.3, c, 0);
  if (!lp) r(5, 17, 3.8, 2.6, 0.8, tn(c, 1.12), 0.5);
  P(n, Ball, '#ffe59a', 0, 18.4, 0, 2.8, 2.2, 2.8, { sway: 0.14, e: 0.5, o: 0, m: FUR });
  if (!lp) {
    for (let i = 0; i < 6; i++)
      P(n, Dot, '#f3b04f', Math.sin(i) * 1.8, 20.2, Math.cos(i) * 1.8, 0.5, 0.5, 0.5, {
        o: 0,
        e: 0.4,
        sway: 0.14,
      });
    P(n, CylS, '#6fa78f', 5, 4.4, 2, 0.8, 4.6, 0.8, { o: 0.3, rot: [0, 0, -0.5], sway: 0.14 });
    P(n, Drop, c, 7.2, 9.6, 2, 2.1, 3.2, 2.1, { o: 0.5, sway: 0.14, m: LF, rot: [0, 0, -0.4] });
    dew(n, [[4, 18, 5, 0.8]]);
  }
  return n;
};

const shroom = (n, x, z, k, c, o = {}) => {
  const m = G(n, x, 0, z, [0, 0, o.r || 0]);
  m.s = [k, k, k];
  P(m, Barrel, '#f3e6d2', 0, 6, 0, 3.6, 7.2, 3.6, { m: FUR, o: 0.8 });
  if (!lowPoly) {
    P(m, SkirtS, '#fff6e6', 0, 8, 0, 5, 1.7, 5, { o: 0.4 });
    for (let i = 0; i < 10; i++) {
      const a = (i * TAU) / 10;
      P(m, BoxS, tn(c, 0.8), Math.sin(a) * 6, 11.6, Math.cos(a) * 6, 0.25, 0.7, 3.2, {
        o: 0,
        rot: [0, a, 0],
        r: 0.2,
      });
    }
  }
  P(m, Gill, '#ffe9d2', 0, 12.6, 0, 9.2, 1.7, 9.2, { o: 0 });
  P(m, Cap, c, 0, 16, 0, 11, 7.6, 11, { r: 1.2, e: o.e ?? 0.12, sp: 0.75 });
  const N = lowPoly ? 4 : 10;
  for (let i = 0; i < N; i++) {
    const a = i * 2.399 + 0.5,
      b = 0.25 + 0.65 * Math.sqrt((i + 0.5) / N);
    P(
      m,
      Dot,
      '#fff2e0',
      Math.cos(a) * b * 9.8,
      16 + 7.1 * Math.sqrt(Math.max(0, 1.05 - b * b)),
      Math.sin(a) * b * 9.8,
      1.7 - b * 0.6,
      0.8,
      1.7 - b * 0.6,
      { o: 0, e: o.e ? 0.4 : 0.1, rot: [Math.sin(a) * b * 0.9, 0, -Math.cos(a) * b * 0.9] },
    );
  }
  return m;
};

mk.mushroom = () => {
  const n = new Node();
  shroom(n, 0, 0, 1.05, '#ff9484', { r: 0.05 });
  shroom(n, 13, 5, 0.68, '#ffa08e', { r: -0.12 });
  shroom(n, -9.5, 6.5, 0.44, '#ffb09c', { r: 0.14 });
  if (!lowPoly) {
    for (let i = 0; i < 6; i++)
      P(n, BladeC, '#7fae90', -15 + i * 6, 5, -4 + (i % 2) * 12, 1.5, 6, 1.4, {
        m: LF,
        o: 0.4,
        sway: 0.1,
        rot: [0, 0, (2.5 - i) * 0.14],
      });
    const l = G(n, 5.4, 23.4, 5.4, [0.7, 0.6, 0]);
    P(l, Ball, '#e8564f', 0, 0, 0, 2.4, 1.8, 2.8, { o: 0.5, sp: 0.9 });
    P(l, Dot, INKY, 0, 0.2, 2.6, 1.4, 1.2, 1.2, { o: 0 });
    for (const [x, z] of [
      [-1.1, 0.6],
      [1.1, 0.6],
      [-0.9, -1.2],
      [0.9, -1.2],
    ])
      P(l, Dot, INKY, x, 1.4, z, 0.5, 0.4, 0.5, { o: 0 });
    P(n, Clump, '#5f8f78', 3, 1, 8, 9, 2.6, 5, { m: FOL, o: 0.6 });
  }
  return n;
};

mk.reeds = () => {
  const n = new Node(),
    lp = lowPoly;
  for (const [x, h, r, z] of [
    [-7, 24, 0.12, 0],
    [0, 31, -0.03, -2],
    [8, 22, -0.14, 0],
    ...(lp
      ? []
      : [
          [3, 17, -0.05, 5],
          [-3, 27, 0.07, -4],
        ]),
  ]) {
    P(n, CylS, '#5aa08e', x, h * 0.6, z, 1.3, h * 0.62, 1.3, { rot: [0, 0, r], sway: 0.09, o: 0.5 });
    P(n, Cyl, '#b07a54', x - r * h * 0.62, h * 1.32, z, 3.5, 7.6, 3.5, {
      r: 3.3,
      rot: [0, 0, r],
      sway: 0.09,
      m: FUR,
    });
    P(n, CylS, '#d9b27a', x - r * h * 0.8, h * 1.32 + 10, z, 0.6, 3.4, 0.6, {
      o: 0,
      rot: [0, 0, r],
      sway: 0.09,
    });
  }
  for (const [x, h, r] of [
    [-6, 17, 0.34],
    [6, 18, -0.32],
    [-1, 20, 0.1],
    ...(lp
      ? []
      : [
          [10, 13, -0.55],
          [-10, 13, 0.58],
          [3, 15, -0.16],
        ]),
  ])
    P(n, BladeC, h % 2 ? '#63b39c' : '#74c2aa', x * 0.6, h * 0.86, 3, 2.6, h, 2.6, {
      m: LF,
      rot: [0, 0, r],
      sway: 0.1,
      o: 0.55,
    });
  if (!lp) {
    rocks(n, 4, 12, 8, 4, '#8f9db0', 1);
    const d = G(n, 9, 40, 4, [0.2, 0.6, 0.1]);
    P(d, CylS, '#6fd0d8', 0, 0, 0, 0.9, 6, 0.9, { rot: [0, 0, 1.57], e: 0.4, o: 0.5 });
    P(d, Dot, '#8fe8e0', 6.4, 0, 0, 1.7, 1.7, 1.7, { e: 0.5, o: 0.5 });
    for (const s of [-1, 1])
      for (const k of [0, 1])
        P(d, Wing, '#e2f8ff', 3 - k * 3, 1, s * 4.6, 1.7, 5, 0.8, {
          a: 0.6,
          o: 0,
          e: 0.5,
          rot: [s * 1.4, 0, k * 0.3 - 0.15],
        });
  }
  return n;
};

mk.pool = () => {
  const n = new Node(),
    lp = false;
  P(n, Cyl, '#4a5f78', 0, -3.4, 0, 63, 6, 37.5, { r: 4, m: SOI });
  P(n, Cyl, '#3a93a6', 0, 1.6, 0, 60, 2.4, 35, { r: 1.4, o: 0, e: 0.2, sp: 0.2, m: WAT });
  for (let i = 0; i < 30; i++) {
    const a = (i * TAU) / 30 + hz(i) * 0.08;
    P(
      n,
      RockS,
      tn(['#8f9db0', '#a5afc0', '#7f8ea4'][i % 3], 0.94 + 0.15 * hz(i, 1)),
      Math.cos(a) * 62,
      2,
      Math.sin(a) * 36.6,
      6 + hz(i, 2) * 2.6,
      4.4 + hz(i, 3) * 2,
      5 + hz(i, 4) * 2,
      { m: ST, o: 0.75, rot: [0, -a, 0] },
    );
  }
  for (const [x, z, r, b] of [
    [-30, 9, 13, 0.4],
    [27, -9, 14, 2.6],
    [13, 19, 9, 4.4],
    [-10, -18, 8, 1.4],
    [-44, -8, 6.6, 3],
  ]) {
    P(n, Pad, '#5fae86', x, 5, z, r, r * 0.82, 1.2, { r: 0.8, m: PLA, o: 0.7, rot: [-1.57, 0, b] });
    for (let i = 0; i < 7; i++) {
      const a = 0.7 + i * 0.82 - b;
      P(
        n,
        BoxS,
        '#83cda2',
        x + Math.cos(a) * r * 0.42,
        6.3,
        z + Math.sin(a) * r * 0.42 * 0.9,
        r * 0.4,
        0.25,
        0.3,
        { o: 0, rot: [0, -a, 0], r: 0.2 },
      );
    }
  }
  for (const [x, z, k, c] of [
    [27, -9, 1, '#ffb3d4'],
    [-32, 8, 0.62, '#fff0f6'],
  ]) {
    const f = G(n, x, 6.4, z);
    f.s = [k, k, k];
    leafRing(f, 8, 0, 8.6, 3.8, 1, c, { e: 0.25, rad: 2 });
    leafRing(f, 7, 1, 7.6, 3.4, 0.62, tn(c, 1.06), { e: 0.3, off: 0.4, rad: 2 });
    leafRing(f, 5, 1.6, 6, 3, 0.28, '#fff0f6', { e: 0.35, rad: 1.6 });
    P(f, Dot, '#ffe59a', 0, 5, 0, 2.4, 2.6, 2.4, { e: 0.9, o: 0 });
  }
  for (const [x, z] of [
    [-52, -22],
    [-56, -15],
    [54, 18],
  ])
    for (let k = 0; k < 3; k++)
      P(n, BladeC, '#63b39c', x + k * 2.4, 11, z, 2, 11 + k * 2, 2, {
        m: LF,
        o: 0.5,
        sway: 0.1,
        rot: [0, 0, (1 - k) * 0.2],
      });
  const f = G(n, 14, 8.4, 20, [0, -0.5, 0]);
  P(f, Ball, '#8cc58e', 0, 1, 0, 3.8, 3, 3.6, { o: 0.6, sp: 0.8 });
  for (const s of [-1, 1]) {
    P(f, Dot, '#8cc58e', s * 1.9, 4, 1.4, 1.4, 1.4, 1.4, { o: 0.4 });
    P(f, Dot, INKY, s * 1.9, 4.2, 2.5, 0.7, 0.8, 0.4, { o: 0 });
  }
  for (const [x, z] of [
    [-14, 4],
    [40, 10],
    [5, -8],
  ])
    P(n, RingT, '#c4f4f0', x, 4, z, 7, 4, 5, { o: 0, a: 0.5, e: 0.3 });
  return n;
};

mk.crystals = () => {
  const n = new Node();
  for (const [x, z, h, r, q, c] of [
    [0, -4, 37, 0.05, 0, '#a084e8'],
    [-17, 3, 25, 0.36, 0.1, '#8a9ff0'],
    [16, 2, 28, -0.33, 0.08, '#cf92f0'],
    [6, 13, 16, -0.14, 0.3, '#9fe4ff'],
    [-8, 14, 12, 0.2, 0.35, '#d9b0ff'],
    [-27, -3, 13, 0.66, 0, '#b0a0ff'],
    [28, -4, 15, -0.62, 0, '#9fb4ff'],
    [8, -13, 24, -0.12, -0.2, '#8f78d8'],
  ]) {
    const g = G(n, x, 1, z, [q, hz(h, 1) * 2, r]);
    P(g, Gem, c, 0, h * 0.8, 0, h * 0.29, h, h * 0.29, { r: 0.9, e: 0.24, m: GEM, sp: 0.95 });
    if (h > 14)
      P(g, Gem, '#ffffff', 0, h * 0.76, 0, h * 0.08, h * 0.66, h * 0.08, { e: 0.35, o: 0, a: 0.35 });
  }
  rocks(n, 12, 29, 17, 8, '#7f7a9c', 2);
  P(n, Clump, '#8a83aa', 0, 1, 2, 24, 6.4, 15, { m: ST });
  for (let i = 0; i < 8; i++) {
    const a = i * 0.785;
    P(
      n,
      Shard,
      i % 2 ? '#cbb8ff' : '#a9ecff',
      Math.sin(a) * 22,
      6,
      Math.cos(a) * 14 + 1,
      1.8,
      5 + hz(i) * 3,
      1.8,
      { m: GEM, e: 0.6, o: 0.4, rot: [Math.cos(a) * 0.45, 0, -Math.sin(a) * 0.5] },
    );
  }
  for (const [x, y, z] of [
    [-10, 46, 4],
    [14, 52, 2],
    [22, 34, 8],
    [-22, 30, 8],
  ])
    P(n, Star, '#ffffff', x, y, z, 1.6, 1.6, 0.5, { e: 1.6, o: 0 });
  shine(n, '#b79cff', 130, 0.24, 0, 34, 0);
  return n;
};

mk.stone = () => {
  const n = new Node();
  P(n, ClumpS, '#b6b0c4', 0, -0.8, 0, 24.5, 7.2, 16.4, { m: ST });
  P(n, Cyl, '#c8c2d4', -0.6, 2.4, -0.6, 18.6, 4, 11.6, { m: ST, o: 0, r: 3.4 });
  if (!lowPoly || 1) {
    for (const [x, z, s] of [
      [-17, 8, 1],
      [15, 9, 0.8],
    ])
      P(n, ClumpS, '#6fa07f', x, 1.4, z, 6 * s, 2.8 * s, 3.8 * s, { m: FOL, o: 0.5 });
    for (let k = 0; k < 3; k++)
      P(n, BladeC, '#7fae90', 19 + k * 1.6, 4.6, 6 - k * 3, 1.2, 5, 1.2, {
        m: LF,
        o: 0.35,
        sway: 0.1,
        rot: [0, 0, -0.3 + k * 0.1],
      });
  }
  return n;
};

mk.fence = () => {
  const n = new Node();
  for (const x of [-19, 19]) {
    P(n, Box, PALEW, x, 14, 0, 4, 15, 4, { r: 1.6, m: WD });
    P(n, Cone, WOOD, x, 31.4, 0, 5.4, 3.6, 5.4, { r: 1.4, m: WD, o: 0.8 });
    P(n, Rock, '#a9a3b8', x, 0.6, 3, 5.4, 3, 4, { m: ST, o: 0.6 });
    P(n, RingF, '#e8c193', x, 20.6, 0, 4.7, 5, 4.7, { m: CLO, o: 0.35 });
  }
  for (const [y, r] of [
    [10.6, 0.015],
    [20.8, -0.02],
  ]) {
    P(n, Box, WOOD, 0, y, 1.4, 21.4, 2.7, 2, { r: 1.3, m: WD, rot: [0, 0, r] });
    for (const x of [-19, 19]) P(n, Dot, '#8f6047', x, y, 3.8, 0.9, 0.9, 0.5, { o: 0 });
  }
  for (const x of [-6.4, 6.4]) P(n, Box, PALEW, x, 14.6, -0.8, 2.8, 12.4, 1.3, { r: 1.1, m: WD, o: 0.6 });
  vine(
    n,
    [
      [15, 8, 5, 0.8],
      [18, 15, 5, 0.9],
      [14, 21, 5, 0.8],
    ],
    LEAFG,
    ['#ffc3d4', '#fff0c4'],
  );
  return n;
};

const base = (n, r, h = 4) => {
  P(n, Cyl, '#aaa3b8', 0, h * 0.4, 0, r * 1.18, h * 0.9, r * 1.18, { r: h * 0.6, m: ST });
  P(n, Cyl, '#bdb6c8', 0, h * 1.4, 0, r * 0.86, h * 0.6, r * 0.86, { r: h * 0.4, m: ST, o: 0.7 });
};

const ironHook = (n, x, y, sx, sy, sz) => {
  P(n, Hook, IRON, x, y, 0, sx, sy, sz, { m: MET });
  P(n, Curl, IRON, sx * 0.42, y + sy * 0.42, 0, sx * 0.2, sx * 0.2, sx * 0.24, {
    m: MET,
    o: 0.5,
    rot: [0, 0, 2.2],
  });
  P(n, Curl, IRON, -sx * 0.12, y - sy * 0.34, 0, sx * 0.16, sx * 0.16, sx * 0.2, {
    m: MET,
    o: 0.4,
    rot: [0, Math.PI, 0.6],
  });
  for (const k of [-0.62, -0.05])
    P(n, RingF, BRASS, 0, y + sy * k, 0, sx * 0.12, sx * 0.14, sx * 0.12, { m: MET, o: 0.4 });
  P(n, Dot, BRASS, sx * 0.9, y + sy * 0.5, 0, 1.7, 1.7, 1.7, { m: MET, o: 0.4 });
};

mk.post = () => {
  const n = new Node();
  base(n, 8);
  ironHook(n, 0, 38, 24, 38, 20);
  const l = G(n, 21.5, 56, 0);
  lantern(l, 0.82);
  vine(
    n,
    [
      [-1, 12, 3, 0.8],
      [1.4, 20, 3, 0.9],
      [-1.4, 28, 3, 0.8],
      [1, 36, 3, 0.7],
    ],
    LEAFG,
    ['#fff0c4', '#ffc3d4'],
  );
  for (let k = 0; k < 3; k++)
    P(n, BladeC, '#7fae90', -9 + k * 2, 5, 6, 1.4, 6, 1.4, {
      m: LF,
      o: 0.4,
      sway: 0.1,
      rot: [0, 0, 0.3 - k * 0.2],
    });
  return n;
};

// --- quest decorations ---
mk.garland = () => {
  const n = new Node();
  for (const s of [-1, 1]) {
    P(n, Box, PALEW, s * 70, 38, 0, 3.8, 40, 3.8, { r: 1.6, m: WD });
    P(n, Ball, GOLD, s * 70, 80, 0, 4, 4, 4, { m: MET, o: 0.7 });
    P(n, Rock, '#a9a3b8', s * 70, 1, 0, 8, 4.4, 7, { m: ST, o: 0.8 });
    vine(
      n,
      [
        [s * 70, 16, 4.4],
        [s * 71, 26, 4.4, 0.9],
        [s * 69, 36, 4.4],
        [s * 70, 48, 4.4, 0.9],
      ],
      LEAFG,
      ['#ffc3d4', '#fff0c4'],
    );
    P(n, LeafS, '#c96f62', s * 66, 70, 4.6, 2.6, 6, 1.4, { m: CLO, o: 0.4, rot: [0, 0, Math.PI - 0.4 * s] });
    P(n, LeafS, '#c96f62', s * 73, 70, 4.6, 2.6, 6, 1.4, { m: CLO, o: 0.4, rot: [0, 0, Math.PI + 0.4 * s] });
    P(n, RingF, '#c96f62', s * 70, 74, 0, 4.8, 5, 4.8, { m: CLO, o: 0.4 });
  }
  for (let i = 0; i < 16; i++) {
    const f = (k) => {
        const t = k / 8 - 1;
        return [t * 68, 74 - 23 * (1 - t * t)];
      },
      [x, y] = f(i),
      [x2, y2] = f(i + 1);
    P(n, CylS, DARKW, (x + x2) / 2, (y + y2) / 2, 0, 0.8, Math.hypot(x2 - x, y2 - y) / 2 + 0.4, 0.8, {
      rot: [0, 0, Math.atan2(x - x2, y2 - y)],
      o: 0.35,
    });
    if (i && i % 2 === 0) {
      const c = ['#ffd98a', '#ffb0c8', '#a9e6ff'][(i / 2) % 3];
      P(n, CylS, BRASS, x, y - 2.4, 0, 0.6, 2, 0.6, { o: 0, m: MET });
      P(n, Star, c, x, y - 11, 1, 7.4, 7.4, 2.6, { e: 0.6, r: 1.5, sp: 0.9 });
      P(n, Star, '#ffffff', x, y - 11, 3.4, 3.2, 3.2, 0.7, { e: 0.9, o: 0 });
      shine(n, c, 34, 0.3, x, y - 11, 4);
    } else if (i)
      P(n, Drop, '#fff3c4', x, y - 4.6, 0.6, 1.8, 3, 1.8, { e: 1.3, o: 0.3, rot: [Math.PI, 0, 0] });
  }
  return n;
};

mk.shroomring = () => {
  const n = new Node();
  const C3 = ['#8fe8d0', '#ffb0c8', '#c6a8ff'];
  for (let i = 0; i < 9; i++) {
    const a = (i * TAU) / 9;
    shroom(n, Math.cos(a) * 42, Math.sin(a) * 28, 1.02 + (i % 3) * 0.16, C3[i % 3], {
      e: 0.42,
      r: -Math.cos(a) * 0.08,
    });
  }
  for (let i = 0; i < 9; i++) {
    const a = ((i + 0.5) * TAU) / 9;
    shroom(n, Math.cos(a) * (38 + hz(i) * 8), Math.sin(a) * (25 + hz(i, 1) * 6), 0.46, C3[(i + 1) % 3], {
      e: 0.5,
    });
  }
  P(n, Clump, '#5f9f8c', 0, -0.4, 0, 26, 3, 16, { m: FOL, o: 0 });
  for (let i = 0; i < 14; i++)
    P(
      n,
      BladeC,
      '#74bfa6',
      Math.sin(i * 2.4) * (6 + i * 1.3),
      5,
      Math.cos(i * 2.4) * (4 + i * 0.9),
      1.5,
      5 + hz(i) * 3,
      1.5,
      { m: LF, o: 0.35, sway: 0.1, rot: [0, 0, (hz(i, 2) - 0.5) * 0.8] },
    );
  for (let i = 0; i < 4; i++) bud(n, Math.sin(i * 1.9) * 15, 5, Math.cos(i * 1.9) * 10, 2.4, '#fff0c4');
  for (let i = 0; i < 6; i++)
    P(n, Dot, '#d9fff0', Math.sin(i * 1.05) * 20, 14 + hz(i) * 18, Math.cos(i * 1.05) * 13, 1.1, 1.1, 1.1, {
      e: 1.8,
      o: 0,
    });
  shine(n, '#8fe8d0', 170, 0.3, 0, 14, 0);
  return n;
};

const cushion = (n, x, y, z, c, r) => {
  const p = G(n, x, y, z, [-0.22, 0, r]);
  P(p, Box, c, 0, 0, 0, 11, 10, 4.4, { r: 4.2, m: CLO });
  P(p, RingT, tn(c, 0.82), 0, 0, 0, 0.01, 0.01, 0.01, { o: 0 });
  for (const a of [-1, 1])
    for (const b of [-1, 1]) P(p, Dot, GOLD, a * 10.4, b * 9.4, 0, 1.5, 1.5, 1.5, { o: 0.35, m: CLO });
  return p;
};

mk.bench = () => {
  const n = new Node();
  for (const s of [-1, 1]) {
    P(n, Box, DARKW, s * 33, 13, 8, 3.4, 14, 3.4, { r: 1.8, m: WD });
    P(n, Box, DARKW, s * 33, 24, -9, 3.2, 28, 3.2, { r: 1.8, m: WD, rot: [-0.08, 0, 0] });
    P(n, Box, WOOD, s * 34, 32, 0, 3, 2.4, 12, { r: 1.8, m: WD, o: 0.8 });
    P(n, Curl, WOOD, s * 34, 29.6, 12, 3.6, 3.6, 6, { m: WD, o: 0.6, rot: [0, 1.57, 0] });
    P(n, Box, DARKW, s * 33, 30, 8, 2.2, 3, 2.2, { r: 1.2, m: WD, o: 0.5 });
  }
  for (let i = -1; i < 2; i++)
    P(n, Box, tn(PALEW, 0.95 + 0.1 * hz(i, 3)), 0, 20, i * 8.4, 42, 2.6, 3.9, { r: 1.7, m: WD, o: 0.8 });
  for (const y of [33, 42.5]) P(n, Box, PALEW, 0, y, -11.4, 40, 3.6, 2.2, { r: 1.6, m: WD, o: 0.8 });
  P(n, Awn, WOOD, 0, 53, -11.4, 42, 5, 2.6, { r: 2.4, m: WD });
  P(n, Heart, '#ff9f9f', 0, 52, -7.6, 4, 4, 1.3, { r: 1, o: 0.6 });
  P(n, Box, '#7f9fb8', 6, 23.2, 1, 9, 1.3, 13.4, { r: 1, m: CLO, o: 0.6 });
  P(n, Box, '#7f9fb8', 6, 17, 14.4, 9, 6.4, 1, { r: 0.8, m: CLO, o: 0.6 });
  for (const x of [0, 6, 12]) P(n, Box, '#f3e3cf', x, 17, 15.5, 0.7, 6.4, 0.3, { o: 0, r: 0.2 });
  for (let i = 0; i < 5; i++)
    P(n, Drop, '#f3e3cf', -1 + i * 3.5, 9.6, 14.4, 0.8, 2, 0.8, { o: 0, rot: [Math.PI, 0, 0], m: CLO });
  const a = cushion(n, -22, 32, -2, '#ff9f94', 0.12);
  P(a, Heart, '#fff1d2', 0, 0, 4.6, 3.8, 3.8, 0.6, { o: 0 });
  const b = cushion(n, 24, 32, -2, '#a9baf4', -0.14);
  P(b, Moonlet, '#fff1d2', -1, 0, 4.6, 4.6, 4.6, 2, { o: 0 });
  P(n, Box, '#8472c4', -4, 24, 7, 6, 1.4, 4.4, { r: 0.8, m: CLO, o: 0.5, rot: [0, 0.4, 0] });
  P(n, Box, '#fff6e6', -4, 24.2, 7.4, 5.6, 0.9, 4.3, { o: 0, rot: [0, 0.4, 0], r: 0.4 });
  bush(n, -47, 6, 0.4);
  return n;
};

mk.crystallamp = () => {
  const n = new Node();
  base(n, 14, 5);
  for (let i = 0; i < 6; i++)
    P(n, Shard, i % 2 ? '#c9b0ff' : '#a9e6ff', Math.sin(i * 1.05) * 14, 7, Math.cos(i * 1.05) * 14, 2, 6, 2, {
      m: GEM,
      e: 0.5,
      o: 0.4,
      rot: [Math.cos(i * 1.05) * 0.4, 0, -Math.sin(i * 1.05) * 0.4],
    });
  P(n, Cyl, '#a59fc0', 0, 27, 0, 4, 21, 4, { r: 1.6, m: ST });
  P(n, spiral, BRASS, 0, 27, 0, 13.4, 20, 13.4, { m: MET, o: 0.4 });
  for (const y of [10, 46]) P(n, Ring, BRASS, 0, y, 0, 5.4, 10, 5.4, { m: MET, o: 0.6 });
  P(n, Skirt, '#8c86a6', 0, 50, 0, 11, 4, 11, { rot: [Math.PI, 0, 0], m: ST, o: 0.8 });
  P(n, Ring, BRASS, 0, 52.6, 0, 9.6, 10, 9.6, { m: MET, o: 0.6 });
  P(n, Gem, '#c4a8ff', 0, 73, 0, 11, 21, 11, { r: 0.8, e: 0.55, sp: 0.95, m: GEM });
  P(n, Gem, '#ffffff', 0, 72, 0, 4, 14, 4, { e: 0.7, a: 0.5, o: 0 });
  for (let i = 0; i < 6; i++) {
    const a = i * 1.047 + 0.5;
    P(
      n,
      Gem,
      ['#a6e6ff', '#ffc0ee', '#b9b0ff'][i % 3],
      Math.sin(a) * 9.6,
      60,
      Math.cos(a) * 9.6,
      3.6,
      9 + 2 * hz(i),
      3.6,
      { r: 0.5, e: 0.55, m: GEM, o: 0.6, rot: [Math.cos(a) * 0.42, 0, -Math.sin(a) * 0.42] },
    );
  }
  P(n, RingT, GOLD, 0, 74, 0, 17.4, 9, 17.4, { rot: [0.3, 0, 0.25], m: MET, e: 0.5, o: 0.3 });
  for (let i = 0; i < 3; i++)
    P(
      n,
      Star,
      GOLD,
      Math.cos(i * 2.1) * 17.4,
      74 + Math.sin(i * 2.1) * 5,
      Math.sin(i * 2.1) * 16.4,
      2.4,
      2.4,
      0.9,
      { e: 1, o: 0.4 },
    );
  shine(n, '#c0a2ff', 170, 0.5, 0, 70, 0);
  return n;
};

mk.chimes = () => {
  const n = new Node();
  base(n, 9);
  ironHook(n, 0, 43, 30, 44, 24);
  vine(
    n,
    [
      [-1, 14, 3.4, 0.8],
      [1.4, 23, 3.4, 0.9],
      [-1.4, 32, 3.4, 0.8],
    ],
    LEAFG,
    ['#c8b4ff', '#fff0c4'],
  );
  const b = (n.bells = G(n, 27, 63, 0));
  for (let i = 0; i < 3; i++)
    P(b, CylS, '#e8c193', Math.sin(i * 2.1) * 4, 4, Math.cos(i * 2.1) * 4, 0.3, 6, 0.3, {
      o: 0,
      rot: [-Math.cos(i * 2.1) * 0.55, 0, Math.sin(i * 2.1) * 0.55],
    });
  P(b, Cyl, PALEW, 0, -1, 0, 13.4, 2, 13.4, { r: 1.4, m: END });
  P(b, RingT, BRASS, 0, -1, 0, 13.4, 14, 13.4, { m: MET, o: 0.4 });
  ['#a9e6ff', '#ffd98a', '#ffb0c8', '#c6a8ff', '#a6f2d6', '#ffe9c0'].forEach((c, i) => {
    const a = (i * TAU) / 6,
      h = 8.4 + i * 1.5,
      x = Math.cos(a) * 9.6,
      z = Math.sin(a) * 9.6;
    P(b, CylS, '#e8c193', x, -5, z, 0.25, 3, 0.25, { o: 0 });
    P(b, CylS, c, x, -8 - h, z, 1.7, h, 1.7, { r: 0.6, e: 0.22, sp: 0.95, o: 0.6, m: MET });
    P(b, RingT, '#ffffff', x, -9, z, 1.75, 5, 1.75, { o: 0, e: 0.3 });
  });
  P(b, CylS, '#e8c193', 0, -16, 0, 0.25, 14, 0.25, { o: 0 });
  P(b, Ball, WOOD, 0, -18, 0, 4, 2.2, 4, { m: WD, o: 0.5 });
  P(b, Moonlet, GOLD, -2, -37, 0, 8.4, 8.4, 7.4, { e: 0.45, m: MET });
  P(b, Star, '#fff6d8', 1.4, -37, 1, 2.6, 2.6, 0.9, { e: 0.9, o: 0.4 });
  for (const [k, x] of [
    [0, -15],
    [1, 15],
  ])
    P(b, Feather, ['#a9d8ff', '#ffc3d4'][k], x * 0.86, -9, 0, 2.4, 6.4, 1.4, {
      m: LF,
      o: 0.4,
      rot: [Math.PI, 0, 0],
    });
  return n;
};

mk.fountain = () => {
  const n = new Node();
  P(n, Cyl, '#9d96ae', 0, 2, 0, 50, 5, 42, { r: 3.4, m: ST });
  P(n, Cyl, '#8f88a4', 0, 10, 0, 43, 9, 35, { r: 3, m: ST });
  for (let i = 0; i < 22; i++) {
    const a = (i * TAU) / 22;
    P(
      n,
      Rock,
      tn(['#b5adc2', '#c6bfd0', '#a9a1b8'][i % 3], 0.95 + 0.12 * hz(i)),
      Math.cos(a) * 43.4,
      16.4,
      Math.sin(a) * 35.4,
      6.6,
      4.6,
      5.4,
      { m: ST, o: 0.65, rot: [0, -a, 0] },
    );
    if (i % 2)
      P(n, Rock, tn('#b0a8be', 0.92 + 0.18 * hz(i, 2)), Math.cos(a) * 44, 8, Math.sin(a) * 36, 5.4, 4.4, 3, {
        m: ST,
        o: 0.45,
        rot: [0, -a + 1.57, 0],
      });
  }
  P(n, Cyl, '#44b4c8', 0, 17.6, 0, 39, 2.4, 31, { r: 1.4, o: 0, e: 0.2, sp: 0.2, m: WAT });
  for (const [x, z] of [
    [20, 14],
    [-22, 12],
    [4, 22],
  ])
    P(n, RingT, '#d9fbff', x, 20.3, z, 6, 4, 4.6, { o: 0, a: 0.55, e: 0.4 });
  for (const [x, z, r] of [
    [-24, -8, 6],
    [24, -10, 5],
  ])
    P(n, Pad, '#5fae86', x, 20.6, z, r, r * 0.8, 0.8, { r: 0.5, m: PLA, o: 0.6, rot: [-1.57, 0, x] });
  bud(n, -24, 22.6, -8, 3, '#ffc3dd');
  P(n, Barrel, '#bdb6ca', 0, 31, 0, 8.4, 16, 8.4, { r: 2, m: ST });
  for (let i = 0; i < 8; i++) {
    const a = (i * TAU) / 8;
    P(n, Box, '#a59db6', Math.sin(a) * 7.8, 31, Math.cos(a) * 7.8, 0.9, 12, 0.9, {
      o: 0,
      rot: [0, a, 0],
      m: ST,
    });
  }
  for (const y of [19, 45]) P(n, Ring, BRASS, 0, y, 0, 8.4, 13, 8.4, { m: MET, o: 0.6 });
  P(n, Skirt, '#c6bfd2', 0, 49, 0, 24.4, 6.4, 21.4, { rot: [Math.PI, 0, 0], m: ST });
  P(n, Ring, '#d4cedd', 0, 54, 0, 22.6, 20, 19.4, { m: ST, o: 0.8 });
  P(n, Cyl, '#6fd4de', 0, 53.6, 0, 21.4, 1.4, 18.4, { r: 1, o: 0, e: 0.25, sp: 0.2, m: WAT });
  P(n, Cyl, '#c6bfd2', 0, 58, 0, 4.4, 5, 4.4, { r: 1.6, m: ST, o: 0.8 });
  const m = G(n, -3, 82, 0, [0, 0, 0.35]);
  P(m, Moonlet, '#ffdf8a', 0, 0, 0, 22, 22, 19, { e: 0.5, m: MET, sp: 0.95 });
  P(m, Moonlet, '#fff6d0', -0.8, 0, 4.4, 19, 19, 8, { e: 0.8, o: 0 });
  P(n, CylS, '#fff0c0', 3, 93, 2, 0.25, 5, 0.25, { o: 0, e: 0.5 });
  P(n, Star, '#fff6d8', 3, 84, 2.4, 5, 5, 1.8, { e: 1.1, r: 1.1, o: 0.5 });
  for (let i = 0; i < 9; i++) {
    const a = (i * TAU) / 9;
    for (let j = 0; j < 5; j++) {
      const t = j / 4;
      P(
        n,
        Ball,
        '#cdf8ff',
        Math.cos(a) * (22 + t * 9),
        52 - t * t * 33,
        Math.sin(a) * (19 + t * 7),
        1.5 - 0.3 * t,
        3.6,
        1.5 - 0.3 * t,
        { a: 0.62, o: 0, e: 0.5, sp: 0.9 },
      );
    }
    P(n, Dot, '#ffffff', Math.cos(a) * 32, 19, Math.sin(a) * 27, 2.4, 1.2, 2.2, { o: 0, e: 0.7, a: 0.8 });
  }
  vine(
    n,
    [
      [-38, 14, 20],
      [-34, 10, 26, 1.1],
      [36, 14, 22],
      [31, 9, 28, 1.1],
    ],
    '#6fa58c',
    ['#ffc3d4', '#fff0c4'],
  );
  shine(n, '#ffe08a', 150, 0.4, 0, 82, 0);
  return n;
};

// The top hoop and the posts share one thickness (4 units), so they meet cleanly
const ArchTop = tube(arcPts(33, 0, Math.PI), () => 4 / 48, 10);

mk.arch = () => {
  const n = new Node(),
    T = 4;
  for (const z of [-7, 7]) {
    P(n, ArchTop, PALEW, 0, 46, z, 48, 48, 48, { m: WD });
    for (const s of [-1, 1]) P(n, Cyl, PALEW, s * 48, 23, z, T, 25, T, { r: 1.2, m: WD });
  }
  for (const s of [-1, 1]) {
    for (const y of [8, 20, 32, 44])
      P(n, CylS, WOOD, s * 48, y, 0, 1.9, 8, 1.9, { m: WD, o: 0.6, rot: [1.57, 0, 0] });
    P(n, Rock, '#a9a3b8', s * 48, 1, 0, 9, 5, 14, { m: ST, o: 0.8 });
  }
  for (let i = 1; i < 10; i++) {
    const a = (Math.PI * i) / 10;
    P(n, CylS, WOOD, Math.cos(a) * 48, 46 + Math.sin(a) * 48, 0, 1.9, 8, 1.9, {
      m: WD,
      o: 0.6,
      rot: [1.57, 0, 0],
    });
  }
  const FL = ['#ffb0c8', '#fff0c4', '#c6a8ff', '#ffd0a8'];
  const put = (x, y, i) => {
    P(n, Clump, i % 2 ? '#6fa58c' : '#5f9a80', x, y, 2 + ((i % 3) - 1) * 4, 7.4 + hz(i) * 2, 6.4, 9, {
      m: FOL,
      sway: 0.008,
      o: 0.8,
      rot: [0, i, 0],
    });
    for (let k = 0; k < 3; k++) {
      const a = hz(i, k) * TAU;
      P(
        n,
        LeafS,
        k % 2 ? '#8cc09a' : '#7fb58e',
        x + Math.cos(a) * 7,
        y + Math.sin(a) * 6,
        8 + k * 1.4,
        2.4,
        4,
        1.8,
        { m: LF, o: 0.4, sway: 0.008, rot: [0.3, 0, a - 1.57] },
      );
    }
    bud(n, x + (hz(i, 4) - 0.5) * 8, y + (hz(i, 5) - 0.5) * 7, 12.4, 3.4 + hz(i, 6) * 1.4, FL[i % 4]);
    if (i % 2) bud(n, x + (hz(i, 7) - 0.5) * 11, y - 3, 11, 2.4, FL[(i + 2) % 4]);
  };
  for (let i = 0; i <= 18; i++) {
    const a = (Math.PI * i) / 18;
    put(Math.cos(a) * 48, 46 + Math.sin(a) * 48, i);
  }
  for (const s of [-1, 1])
    [7, 18, 29, 39].forEach((y, i) => {
      if (i % 2 === (s > 0 ? 0 : 1) || y > 30) put(s * 48, y, i + 20 + s);
    });
  for (let i = 0; i < 7; i++) {
    const x = (i - 3) * 9.4;
    P(n, CylS, LEAFG, x, 82 - Math.abs(i - 3) * 3, 6, 0.4, 8 - Math.abs(i - 3), 0.4, { o: 0, sway: 0.01 });
    bud(n, x, 73 - Math.abs(i - 3) * 2.4, 7, 2.6, FL[i % 4]);
  }
  const l = G(n, 0, 72, 0);
  lantern(l, 0.62);
  return n;
};

mk.frog = () => {
  const n = new Node(),
    f = '#8cc58e',
    d = '#6fae78';
  P(n, Cyl, '#a59eb4', 0, 3, 0, 28.6, 5.4, 22.6, { r: 3, m: ST });
  P(n, Cyl, '#bcb5c8', 0, 9, 0, 25.6, 3, 19.6, { r: 2, m: ST, o: 0.8 });
  P(n, Box, BRASS, 0, 4, 22.4, 9, 2.8, 0.9, { r: 0.7, m: MET, o: 0.5 });
  P(n, ClumpS, '#6fa07f', -22, 6, 12, 7, 3.4, 5, { m: FOL, o: 0.6 });
  P(n, Ball, f, 0, 25, 0, 20, 16, 17, { sp: 0.75, m: PLA });
  P(n, Ball, '#ecf4d4', 0, 22, 8.4, 14.4, 12, 10.6, { o: 0, sp: 0.5 });
  for (let i = 0; i < 3; i++)
    P(n, Smile, '#cfdcae', 0, 22 - i * 5, 18.6 - i * 0.9, 9 - i * 1.6, 3, 2, { o: 0 });
  P(n, Ball, f, 0, 41, 2, 20, 14, 16.4, { sp: 0.8, m: PLA });
  P(n, Ball, '#ecf4d4', 0, 36.4, 7, 16, 6.4, 11.6, { o: 0, sp: 0.6 });
  for (const s of [-1, 1]) {
    P(n, Ball, f, s * 10.6, 53, 4, 7.6, 7.6, 7.4, { sp: 0.85 });
    P(n, Ball, f, s * 18, 15, 5, 8.6, 7.4, 11.4, { sp: 0.7, m: PLA });
    P(n, Ball, f, s * 11, 17, 14.4, 3.6, 9, 4, { rot: [-0.2, 0, s * 0.12], sp: 0.7 });
    for (const k of [-1, 0, 1]) {
      P(n, Ball, f, s * 10 + k * 3.6, 11.4, 20, 1.7, 1.8, 4.4, { rot: [0, k * 0.4, 0], o: 0.6 });
      P(n, Dot, '#b8e0a4', s * 10 + k * 5, 11.2, 24, 1.9, 1.5, 1.9, { o: 0.5 });
    }
    for (let k = 0; k < 3; k++)
      P(n, Dot, d, s * (13 + k * 2.4), 44 - k * 4.6, -1 - k * 3, 2.6 - k * 0.4, 2, 2.4, { o: 0 });
  }
  for (const [x, y, z, r] of [
    [-6, 53.4, -4, 2.6],
    [5, 54, -6, 3.2],
    [0, 52, -9, 2],
  ])
    P(n, Ball, d, x, y - 1, z, r, 1.6, r, { o: 0 });
  n.eyes = mkface(n, 54, 10.2, 10.6, 3.7, { cheek: 0, iris: '#c98a2a' });
  P(n, Smile, INKY, 0, 43.6, 16.6, 8, 5.6, 6, { o: 0 });
  for (const s of [-1, 1]) {
    P(n, Ball, '#ff9c9c', s * 13.6, 38.6, 14, 3.8, 2.4, 2.4, { o: 0, e: 0.1, sp: 0 });
    P(n, Dot, INKY, s * 1.8, 42.6, 18, 0.5, 0.5, 0.3, { o: 0 });
  }
  P(n, Ring, GOLD, 0, 61, 1, 8.6, 14, 7.8, { m: MET, sp: 0.95, e: 0.15 });
  P(n, Cyl, '#c96f62', 0, 62.4, 1, 7, 3, 6.4, { r: 1.6, m: CLO, o: 0 });
  for (let i = 0; i < 7; i++) {
    const a = (i * TAU) / 7;
    P(n, Drop, GOLD, Math.sin(a) * 8.4, 66, 1 + Math.cos(a) * 7.6, 2.3, 4.6, 1.8, {
      m: MET,
      o: 0.6,
      sp: 0.95,
      e: 0.15,
    });
    P(n, Dot, i % 2 ? '#ff8f9f' : '#a9e6ff', Math.sin(a) * 8.8, 71.4, 1 + Math.cos(a) * 8, 1.3, 1.3, 1.3, {
      e: 0.7,
      o: 0.3,
    });
  }
  P(n, RingF, '#c96f62', 0, 31.4, 4, 15, 12, 13.4, { m: CLO, o: 0.6 });
  P(n, Ball, GOLD, 0, 28.4, 18.6, 2.8, 2.8, 2.6, { m: MET, e: 0.2, o: 0.6 });
  const p = G(n, -20, 24, 14, [0, 0, 0.2]);
  P(p, CylS, '#6fa78f', 0, 3, 0, 0.8, 12, 0.8, { o: 0.4 });
  P(p, Pad, '#5fae86', 0, 16, 0, 10, 8.6, 1, { rot: [-1.2, 0, 0.6], r: 0.7, o: 0.7, m: PLA });
  return n;
};

// --- gallery list: maker, name, note, biome (0 meadow, 1 marsh, 2 cavern, 3 home, 4 moonlight) ---
const MODELS = [
  ['luna', 'Luna', 'You! A little lantern gardener with a leaf sprout.', 3],
  ['owl', 'Hoots', 'The Owl Merchant. Sells seeds and buys Glow Dust.', 3],
  ['cat', 'Nimbus', 'The Cat Architect. Upgrades the cottage from its roof.', 3],
  ['fly', 'Pip', 'The Glow Bug Guide. Floats beside Luna and gives tips.', 4],
  ['cottage', 'Cottage', 'Luna’s home, with an arched glowing window.', 3],
  ['hearth', 'Cozy Hearth', 'Upgrade 1. Brighter lantern and warm windows.', 3],
  ['shed', 'Storage Shed', 'Upgrade 2. +2 Glow Dust from every harvest.', 3],
  ['dome', 'Attic Observatory', 'Upgrade 3. +6 Glow Dust and a slower lantern.', 4],
  ['stall', 'Hoots’ stall', 'Where Hoots trades.', 3],
  ['board', 'Task board', 'Holds three Nightly Tasks.', 3],
  ['seed', 'Planted seed', 'Stage 1 of every crop.', 0],
  ['sprout', 'Sprout', 'Stage 2 of every crop.', 0],
  ...CROPS.map((c, i) => [
    'crop' + i,
    c.n,
    c.moon === undefined
      ? ['Moonlit Meadow', 'Bioluminescent Marsh', 'Crystal Cavern'][c.z] + ' crop.'
      : ['New Moon', 'Crescent Moon', 'Half Moon', 'Full Moon'][c.moon] + ' rare crop.',
    c.moon === undefined ? c.z : 4,
  ]),
  ['bed', 'Log bed', 'Where crops grow, in a frame of honey-brown logs.', 0],
  ['tree', 'Meadow tree', 'Moonlit Meadow scenery.', 0],
  ['willow', 'Glow willow', 'Bioluminescent Marsh scenery.', 1],
  ['pine', 'Star pine', 'Crystal Cavern scenery.', 2],
  ['grass', 'Grass tuft', 'Sways in the wind.', 0],
  ['flower', 'Wildflower', 'Sways in the wind.', 0],
  ['mushroom', 'Mushrooms', 'Meadow scenery.', 0],
  ['reeds', 'Reeds', 'Marsh scenery.', 1],
  ['pool', 'Lily pool', 'Marsh scenery.', 1],
  ['crystals', 'Crystal cluster', 'Cavern scenery.', 2],
  ['stone', 'Stepping stone', 'Path scenery.', 0],
  ['fence', 'Garden fence', 'Meadow scenery.', 0],
  ['woodpile', 'Woodpile', 'Appears with the Cozy Hearth.', 3],
  ['post', 'Lantern post', 'Lights the paths.', 3],
  ['garland', 'Star garland', 'Task reward decoration.', 0],
  ['bench', 'Cozy bench', 'Task reward decoration.', 0],
  ['shroomring', 'Mushroom ring', 'Task reward decoration.', 1],
  ['arch', 'Flower arch', 'Task reward decoration.', 0],
  ['chimes', 'Wind chimes', 'Task reward decoration.', 1],
  ['crystallamp', 'Crystal lamp', 'Task reward decoration.', 2],
  ['fountain', 'Moon fountain', 'Task reward decoration.', 4],
  ['frog', 'Lucky frog', 'Task reward decoration.', 2],
];

/* ===== Landmarks and rocks for the wider world, built from the same pieces ===== */
const sub = (n, k, x, z, s = 1, r = 0, y = 0, arg) => {
  const q = G(n, x, y, z, [0, r, 0]);
  q.s = [s, s, s];
  q.k = [mk[k](arg)];
  return q;
};

mk.rocks = () => {
  const n = new Node();
  for (const [x, z, a, b, c, h] of [
    [-14, -3, 17, 15, 14, '#a8a2ba'],
    [11, 2, 14, 11, 12, '#b8b2c6'],
    [-2, 12, 9, 6.5, 8, '#c2bccd'],
    [25, 8, 7, 5, 6, '#a8a2ba'],
  ])
    P(n, Rock, h, x, b * 0.62, z, a, b, c, { rot: [0, x * 0.2, 0] });
  for (const [x, y, z, s] of [
    [-18, 17, 5, 5],
    [12, 13, 6, 4],
  ])
    P(n, Ball, '#7fb08f', x, y, z, s * 1.5, s * 0.5, s, { o: 0.6 });
  return n;
};

mk.greatoak = () => {
  const n = new Node();
  P(n, Cone, '#8d5f4c', 0, 70, 0, 44, 110, 40, { r: 22 });
  P(n, Cyl, '#8d5f4c', 0, 78, 0, 27, 80, 25, { r: 12, o: 0.8 });
  for (let i = 0; i < 6; i++) {
    const a = (i * TAU) / 6 + 0.3;
    P(n, Ball, '#8d5f4c', Math.sin(a) * 36, 5, Math.cos(a) * 33, 11, 11, 26, { rot: [0, a, 0] });
  }
  P(n, Arch, '#5d3f3a', 0, 24, 36, 14, 22, 4, { r: 3 });
  P(n, Ball, '#ffd98a', 5, 24, 40, 2, 2, 2, { e: 0.8, o: 0.4 });
  const win = G(n, 0, 70, 33, [-0.16, 0, 0]); // leans back with the trunk
  P(win, Arch, '#5d3f3a', 0, 0, 0, 10, 12.5, 4, { r: 2.6 });
  P(win, Arch, '#ffd98a', 0, -0.5, 2.4, 6.6, 9, 3, { e: 1.2, r: 2 });
  for (const [x, y, z, r, c] of [
    [0, 190, 0, 88, '#5c947f'],
    [-66, 158, 14, 56, '#548a78'],
    [68, 160, 10, 58, '#5c947f'],
    [8, 242, -6, 58, '#6fa58c'],
    [-30, 204, 44, 46, '#6aa189'],
    [40, 200, 46, 44, '#6fa58c'],
  ])
    P(n, Ball, c, x, y, z, r, r * 0.82, r * 0.88, { sway: 0.008, sp: 0.15 });
  for (let i = 0; i < 9; i++) {
    const a = i * 0.7 - 2.8,
      x = Math.sin(a) * 86,
      z = Math.cos(a) * 62,
      y = 112 + (i % 3) * 12;
    P(n, Cyl, '#8d5f4c', x, y + 20, z, 0.6, 20, 0.6, { o: 0.3 });
    P(n, Star, ['#ffd98a', '#ffb0c8', '#a9e6ff'][i % 3], x, y - 6, z, 8, 8, 3, { e: 0.9, r: 2 });
  }
  shine(n, '#ffd98a', 340, 0.26, 0, 110, 40);
  return n;
};

mk.giantcaps = () => {
  const n = new Node();
  for (const [x, z, s, h, r] of [
    [0, -14, 4.4, '#6fe3bf', 0.05],
    [-72, 20, 2.9, '#8fd6ff', 0.12],
    [66, 26, 3.2, '#c6a8ff', -0.1],
    [18, 54, 1.5, '#ffb0d0', -0.06],
    [-34, 58, 1.2, '#8ff0d2', 0.1],
  ]) {
    const m = G(n, x, 0, z, [0, 0, r]);
    P(m, Cyl, '#f3e6d2', 0, 13 * s, 0, 5.4 * s, 14 * s, 5.4 * s, { r: 3 * s, e: 0.12 });
    P(m, Cap, h, 0, 30 * s, 0, 19 * s, 11.5 * s, 19 * s, { r: 3 * s, e: 0.38 });
    P(m, Cyl, '#fff6e6', 0, 24 * s, 0, 14 * s, 1.4 * s, 14 * s, { e: 0.4, o: 0.4 });
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4,
        b = 0.3 + 0.6 * Math.sqrt(i / 9);
      P(
        m,
        Ball,
        '#f4fff6',
        Math.cos(a) * b * 17 * s,
        (30 + 11 * (1.02 - b * b * 0.75)) * s,
        Math.sin(a) * b * 17 * s,
        2.7 * s,
        1.3 * s,
        2.7 * s,
        { o: 0, e: 0.7 },
      );
    }
  }
  shine(n, '#7fe8d0', 420, 0.3, 0, 100, 20);
  return n;
};

mk.moonstones = () => {
  const n = new Node();
  for (let i = 0; i < 8; i++) {
    const a = (i * TAU) / 8 + 0.2,
      x = Math.sin(a) * 92,
      z = Math.cos(a) * 66,
      h = 26 + (i % 3) * 8,
      q = G(n, x, 0, z, [0, a, i % 2 ? 0.06 : -0.05]);
    P(q, Box, '#a8a2ba', 0, h, 0, 14, h + 3, 9, { r: 7 });
    P(q, Ball, '#7fb08f', -4, h * 2, 2, 9, 3.4, 7, { o: 0.6 });
    P(q, Moonlet, '#cfe0ff', 0, h * 1.1, 10, 7, 7, 6, { e: 1.2, o: 0 });
  }
  P(n, Cyl, '#b6b0c4', 0, 0, 0, 40, 6, 30, { r: 4 });
  P(n, Cyl, '#8f9fe0', 0, 4, 0, 31, 3.4, 22, { r: 2, e: 0.5, o: 0 });
  P(n, Cyl, '#b6b0c4', 0, 13, 0, 13, 7, 10, { r: 3 }); // the moon rests on a small plinth
  P(n, Moonlet, '#fff0c4', -4, 38, 0, 24, 24, 20, { e: 0.9, rot: [0, 0, 0.35] });
  shine(n, '#cfe0ff', 300, 0.4, 0, 40, 0);
  return n;
};

mk.spire = () => {
  const n = new Node();
  for (const [x, z, h, r, c] of [
    [0, -10, 120, 0.02, '#b48cf0'],
    [-44, 4, 74, 0.26, '#8fa4f0'],
    [42, 2, 84, -0.24, '#d79bf0'],
    [-16, 34, 46, 0.12, '#a6e6ff'],
    [26, 34, 38, -0.16, '#ffb0e8'],
    [-74, 20, 34, 0.5, '#b9a0ff'],
    [72, 22, 40, -0.48, '#9fc0ff'],
  ])
    P(n, Gem, c, x, h * 0.85, z, h * 0.27, h, h * 0.27, { r: 3, e: 0.36, rot: [0, 0, r], sp: 0.95 });
  for (let i = 0; i < 9; i++) {
    const a = (i * TAU) / 9;
    P(n, Rock, '#7f7a9c', Math.sin(a) * 78, 5, Math.cos(a) * 44, 18, 12, 14, { rot: [0, a, 0] });
  }
  shine(n, '#c79cff', 460, 0.36, 0, 110, 10);
  return n;
};

mk.lanterngrove = () => {
  const n = new Node();
  for (let i = 0; i < 6; i++) {
    const a = (i * TAU) / 6;
    sub(n, 'post', Math.sin(a) * 92, Math.cos(a) * 62, 1.15, a > Math.PI ? Math.PI : 0);
  }
  P(n, Cyl, '#b6b0c4', 0, 0, 0, 36, 6, 27, { r: 4 });
  sub(n, 'stone', 0, 0, 1.1, 0, 4);
  P(n, Heart, '#ff9fb8', 0, 27, 0, 15, 15, 6, { r: 4, e: 0.75 });
  for (let i = 0; i < 10; i++) {
    const a = (i * TAU) / 10;
    sub(n, 'flower', Math.sin(a) * 46, Math.cos(a) * 34, 1.1, 0, 0, ['#ffb0c8', '#fff0c4', '#c8b4ff'][i % 3]);
  }
  shine(n, '#ffc27a', 330, 0.34, 0, 40, 0);
  return n;
};

mk.mirrorpond = () => {
  const n = new Node();
  const p = sub(n, 'pool', 0, 0, 2.5);
  p.s = [2.5, 1.2, 2.5];
  for (const [x, z, s] of [
    [-150, -44, 1.3],
    [146, -52, 1.4],
    [-128, 72, 1.1],
    [154, 38, 1.2],
  ])
    sub(n, 'reeds', x, z, s);
  // the moon in the water is part of the water itself. See mir in engine.js
  shine(n, '#a9e6ff', 380, 0.26, 0, 20, 0);
  return n;
};

const LAND = [
  { k: 'greatoak', n: 'Grandmother Oak', x: -560, y: -20, hw: 62, hd: 46, h: 70, l: [1, 0.75, 0.45], b: 0 },
  {
    k: 'lanterngrove',
    n: 'Lantern Grove',
    x: -180,
    y: 1330,
    hw: 112,
    hd: 80,
    h: 46,
    l: [1, 0.65, 0.32],
    b: 0,
  },
  { k: 'giantcaps', n: 'Giant Glowcaps', x: 560, y: -560, hw: 100, hd: 62, h: 80, l: [0.4, 1, 0.8], b: 1 },
  { k: 'mirrorpond', n: 'Mirror Pond', x: 860, y: 1480, hw: 166, hd: 102, h: 30, l: [0.5, 0.85, 1], b: 1 },
  {
    k: 'moonstones',
    n: 'Moonstone Circle',
    x: 1700,
    y: -540,
    hw: 112,
    hd: 82,
    h: 46,
    l: [0.8, 0.85, 1],
    b: 4,
  },
  { k: 'spire', n: 'Starlight Spire', x: 2290, y: 520, hw: 100, hd: 62, h: 90, l: [0.8, 0.5, 1], b: 2 },
];

MODELS.push(
  ['rocks', 'Mossy rocks', 'Found all around the wider world.', 0],
  ...LAND.map((l) => [l.k, l.n, 'A landmark to discover.', l.b]),
);

/* ===== Secret hybrids: grown when two different crops ripen side by side ===== */
// Each one needs both parents in neighbouring beds. give = Glow Dust, coins = Moon Coins, hint = shown until discovered
const FIRST_HYB = CROPS.length,
  NEIGHBOUR = 135;

const pet = (n, k, y, len, w, tilt, c, e = 0.3, off = 0, rad = 4, o = 0.8) => {
  for (let i = 0; i < k; i++) {
    const a = (i * TAU) / k + off,
      l = G(n, Math.sin(a) * rad, y, Math.cos(a) * rad, [0, a, 0]),
      t = G(l, 0, 0, 0, [tilt, 0, 0]);
    P(t, Ball, c, 0, len * 0.85, 0, w, len, w * 0.5, { e, o, sway: 0.04 });
  }
};

CROPS.push(
  {
    n: 'Dewdrop Lantern',
    col: '#8ff5ff',
    mix: [0, 1],
    give: 45,
    coins: 10,
    time: 22,
    z: -1,
    leaf: '#4fa58c',
    hint: 'Side by side on a marsh pond, a blue flower and a glowing cap lean close.',
    bloom(n) {
      pet(n, 6, 2, 13, 5.4, 1.15, '#4fa39a', 0.12);
      for (const [x, h, s, r] of [
        [0, 1, 1, 0],
        [-3, 0.66, 0.68, 2.5],
        [4, 0.5, 0.52, 4.4],
      ]) {
        const g = G(n, x, 0, 0, [0, r, 0]);
        g.s = [s, (s * h) / (h > 0.9 ? 1 : h * 0.95), s];
        P(g, Hook, '#5d9f94', 0, 31, 0, 20, 31, 18, { sway: 0.02 });
        const b = G(g, 18, 43, 0);
        P(b, Cone, '#6f9ff5', 0, 0, 0, 8.5, 5, 8.5, { r: 2, e: 0.25, sway: 0.02 });
        pet(b, 6, 0, 8.4, 4.6, 2.25, '#8fb4ff', 0.4, 0, 3, 0.7);
        P(b, Ball, '#c4fbff', 0, -13, 0, 7.4, 8.6, 7.4, { e: 0.95, sp: 0.95, sway: 0.02 });
        P(b, Ball, '#ffffff', -2.4, -9.6, 5.4, 1.8, 2.3, 1, { o: 0, e: 1.2 });
        P(b, Cone, '#7fe3cf', 0, -23, 0, 2, 3.6, 2, { r: 0.8, e: 1, o: 0.4, rot: [Math.PI, 0, 0] });
        shine(b, '#8ff5ff', 46, 0.45, 0, -13, 0);
      }
      for (const [x, y, z] of [
        [-12, 9, 10],
        [13, 8, 7],
        [3, 7, 15],
      ])
        P(n, Ball, '#d9fdff', x, y, z, 2, 2.2, 2, { e: 1, o: 0.4, sp: 0.95 });
    },
  },
  {
    n: 'Starlight Sprout',
    col: '#ffe9a0',
    mix: [1, 2],
    give: 110,
    coins: 25,
    time: 30,
    z: -1,
    leaf: '#6fd0b8',
    hint: 'Under old moonlit glass, a glowing cap whispers to a crystal.',
    bloom(n) {
      pet(n, 5, 2, 12, 5.4, 1.15, '#6fbfae', 0.15, 0.3);
      P(n, Cyl, '#7fd6b8', 0, 23, 0, 3.2, 23.5, 3.2, { e: 0.15, sway: 0.02 });
      for (const s of [-1, 1]) {
        const l = G(n, s * 2, 25, 0, [0, 0, -s * 0.95]);
        P(l, Ball, s > 0 ? '#8ff0c8' : '#79e0ba', 0, 14, 0, 7.6, 15, 3.6, { e: 0.3, sway: 0.03 });
        P(l, Ball, '#d9ffe9', 0, 14, 2.6, 1, 10, 1.2, { o: 0, e: 0.6 });
      }
      P(n, Star, '#ffe27a', 0, 54, 0, 16, 16, 5.4, { r: 3.4, e: 0.75, sp: 0.8 });
      P(n, Star, '#fff8d8', 0, 54, 4.4, 8, 8, 1.8, { r: 1.4, e: 1.1, o: 0 });
      const h = G(n, 0, 54, 0, [0.42, 0, 0.28]);
      P(h, RingT, '#d9b0ff', 0, 0, 0, 24, 14, 24, { e: 0.9, o: 0.4 });
      for (let i = 0; i < 5; i++) {
        const a = (i * TAU) / 5;
        P(
          h,
          i % 2 ? Star : Ball,
          i % 2 ? '#ffffff' : '#e2c2ff',
          Math.cos(a) * 24,
          0,
          Math.sin(a) * 24,
          3,
          3,
          i % 2 ? 1.2 : 3,
          { e: 1.1, o: 0.5, r: 0.7 },
        );
      }
      for (const [x, z, r, c] of [
        [-13, 6, 0.35, '#c9a6ff'],
        [12, 8, -0.35, '#a9d8ff'],
        [2, 14, -0.05, '#e7a2ff'],
      ])
        P(n, Gem, c, x, 8.4, z, 3.2, 7.6, 3.2, { e: 0.6, r: 1, rot: [0, 0, r], sp: 0.95 });
    },
  },
  {
    n: 'Aurora Plume',
    col: '#a6ffd8',
    mix: [4, 5],
    give: 130,
    coins: 30,
    time: 32,
    z: -1,
    leaf: '#5f9a90',
    hint: 'A crescent and a half moon, side by side, paint the sky.',
    bloom(n) {
      pet(n, 6, 2, 12, 5.2, 1.18, '#4f8fa0', 0.12);
      P(n, Cyl, '#5fc4b8', 0, 22, 0, 4.2, 22, 4.2, { e: 0.25, sway: 0.02 }); // the stem
      const C5 = ['#6ff0c0', '#7fe3ff', '#9fb0ff', '#c99bff', '#ff9fd8'];
      for (let i = 0; i < 7; i++) {
        const a = (i * TAU) / 7,
          q = G(n, 0, 3, 0, [0, a, 0]);
        for (let j = 0; j < 7; j++) {
          const t = j / 6,
            z = 4 + t * t * 23,
            y = 9 + Math.sin(t * 2.15) * 41;
          P(
            q,
            Ball,
            C5[Math.min(4, (j * 0.75) | 0)],
            0,
            y,
            z,
            3.4 + Math.sin(t * 3) * 3,
            7.9 - t * 1.2, // long enough to overlap the next one
            3.1,
            { e: 0.45 + t * 0.45, o: 0.7, sway: 0.035, rot: [t * 1.7, 0, 0] },
          );
        }
        P(q, Ball, '#ffffff', 0, 42.6, 33.4, 2.4, 2.4, 2.4, { e: 1.3, o: 0.4, sway: 0.035 });
      }
      P(n, Ball, '#e9fff6', 0, 48, 0, 8.5, 8.5, 8.5, { e: 0.9, sp: 0.95 });
      P(n, Moonlet, '#ffe9a8', -1, 49, 8, 6.4, 6.4, 5, { e: 1, o: 0 });
      shine(n, '#c99bff', 96, 0.32, 0, 46, 0);
    },
  },
  {
    n: 'Eclipse Lotus',
    col: '#ffb45c',
    mix: [3, 6],
    give: 220,
    coins: 60,
    time: 40,
    z: -1,
    leaf: '#6a5a9a',
    hint: 'The darkest bell and the brightest pearl. New Moon seeds, kept until the Full Moon.',
    bloom(n) {
      pet(n, 7, 2, 14, 6, 1.18, '#574a86', 0.12);
      pet(n, 8, 5, 17, 8.4, 0.92, '#4a3a7c', 0.16, 0.2, 5);
      pet(n, 8, 7, 15.5, 7.6, 0.62, '#7a4fa8', 0.28, 0.55, 4);
      pet(n, 7, 9, 13, 6.4, 0.34, '#ff9f5a', 0.55, 0.1, 4);
      pet(n, 5, 11, 10, 5, 0.14, '#ffd98a', 0.8, 0.4, 3.4);
      P(n, Ball, '#2c2350', 0, 50, 0, 12.5, 12.5, 12.5, { sp: 0.9, e: 0.05 });
      P(n, Ball, '#6a5aa8', -4, 55, 9, 2.4, 3, 1.2, { o: 0, e: 0.3 });
      const h = G(n, 0, 50, -2, [1.35, 0, 0.2]);
      P(h, Ring, '#ffcf6a', 0, 0, 0, 17, 16, 17, { e: 1.25, o: 0.5 });
      for (let i = 0; i < 12; i++) {
        const a = (i * TAU) / 12;
        P(
          h,
          Ball,
          i % 2 ? '#ffe9b0' : '#ff9f5a',
          Math.cos(a) * (i % 2 ? 24 : 22),
          0,
          Math.sin(a) * (i % 2 ? 24 : 22),
          i % 2 ? 3.6 : 2.2,
          1.5,
          i % 2 ? 1.5 : 2.2,
          { e: 1.3, o: 0, rot: [0, -a, 0] },
        );
      }
      shine(n, '#ff9f4a', 120, 0.5, 0, 50, 0);
      for (const [x, y, z] of [
        [-20, 36, 8],
        [21, 40, 4],
        [-15, 66, 2],
        [17, 64, 3],
      ])
        P(n, Star, '#ffe9b0', x, y, z, 2.6, 2.6, 1, { e: 1.4, o: 0.3, r: 0.6 });
    },
  },
);

CROPS.forEach((c, i) => {
  if (c.mix) {
    mk['crop' + i] = () => {
      const n = new Node();
      c.bloom(n);
      shine(n, c.col, 130, 0.38, 0, 28, 0);
      return n;
    };
    MODELS.push([
      'crop' + i,
      c.n,
      'Secret hybrid of ' + CROPS[c.mix[0]].n + ' and ' + CROPS[c.mix[1]].n + '.',
      [1, 2, 4, 3][i - FIRST_HYB],
    ]);
  }
});

// which hybrid two crops can make, or -1. A hybrid still counts as either of its parents
const recipe = (a, b) => {
  const has = (c, k) => c === k || (CROPS[c].mix || []).includes(k);
  return a >= FIRST_HYB
    ? -1
    : CROPS.findIndex(
        (c) => c.mix && ((a === c.mix[0] && has(b, c.mix[1])) || (a === c.mix[1] && has(b, c.mix[0]))),
      );
};

/* ===== The original models, used in the garden ===== */
// Sits a small shape on the outside of a round body part, facing straight out, so it never floats or sinks.
// c: middle of the round part, r: its half-sizes, x and y: where on its front, lift: how far it stands off
function onBall(to, c, r, x, y, lift = 0) {
  const u = (x - c[0]) / r[0],
    v = (y - c[1]) / r[1],
    z = Math.sqrt(Math.max(0.02, 1 - u * u - v * v)),
    q = nrm([u / r[0], v / r[1], z / r[2]]);
  return G(to, x + q[0] * lift, y + q[1] * lift, c[2] + z * r[2] + q[2] * lift, [
    -Math.asin(q[1]),
    Math.atan2(q[0], q[2]),
    0,
  ]);
}

// a pair of soft cheeks that lie flat on the face
function blush(to, c, r, x, y, w, h, col = '#ff9c9c') {
  for (const s of [-1, 1])
    P(onBall(to, c, r, c[0] + s * x, y), Dot, col, 0, 0, 0, w, h, 0.45, { o: 0, e: 0.12, sp: 0 });
}

function classicModels() {
  const Big = ballG(26, 17),
    Ball = ballG(18, 12),
    Dot = ballG(10, 6),
    BoxS = extrude(
      [
        [1, -1],
        [1, 1],
        [-1, 1],
        [-1, -1],
      ],
      [0, 0],
      0.8,
      [-1, -0.5, 0, 0, 0.5, 1],
    ),
    CylS = lathe(
      [
        [0, -1],
        [1, -1],
        [1, 1],
        [0, 1],
      ],
      10,
      0.8,
    ),
    Box = extrude([
      [1, -1],
      [1, 1],
      [-1, 1],
      [-1, -1],
    ]),
    Cyl = lathe(
      [
        [0, -1],
        [1, -1],
        [1, 1],
        [0, 1],
      ],
      24,
      0.55,
    ),
    Cone = lathe([
      [0, -1],
      [1, -1],
      [0, 1],
    ]),
    Blade = lathe(
      [
        [0, -1],
        [1, -1],
        [0.75, 0],
        [0, 1],
      ],
      6,
      0.9,
    );
  const Pear = lathe(
      curve(
        [
          [0, -1],
          [0.62, -0.93],
          [0.98, -0.45],
          [0.92, 0.1],
          [0.66, 0.62],
          [0.36, 0.92],
          [0, 1],
        ],
        4,
      ),
    ),
    Barrel = lathe([
      [0, -1],
      ...curve(
        [
          [0.78, -1],
          [0.95, -0.45],
          [1, 0],
          [0.95, 0.45],
          [0.78, 1],
        ],
        3,
      ),
      [0, 1],
    ]);
  const Cap = lathe([
      [0, -0.55],
      [0.9, -0.6],
      ...curve(
        [
          [1, -0.35],
          [0.86, 0.3],
          [0.5, 0.8],
          [0, 1],
        ],
        4,
      ),
    ]),
    Bell = lathe([
      [0, -0.8],
      [0.8, -0.95],
      [1, -0.9],
      ...curve(
        [
          [0.72, -0.45],
          [0.62, 0.25],
          [0.4, 0.8],
          [0, 1],
        ],
        4,
      ),
    ]),
    Gem = lathe(
      [
        [0, -1],
        [0.55, -0.95],
        [1, 0.25],
        [0.55, 0.72],
        [0, 1],
      ],
      14,
    );
  const wallP = curve(
      [
        [0.76, -1],
        [0.76, -0.1],
        [0.7, 0.18],
        [0.5, 0.58],
        [0.26, 0.88],
        [0, 1],
      ],
      3,
    ),
    Gable = extrude(
      [
        ...wallP,
        ...wallP
          .slice(0, -1)
          .reverse()
          .map(([x, y]) => [-x, y]),
      ],
      [0, -0.2],
    );
  const archP = [
      [1, -1],
      [1, 0.25],
      ...[...Array(7)].map((_, i) => {
        const a = ((i + 1) * Math.PI) / 8;
        return [Math.cos(a), 0.25 + 0.75 * Math.sin(a)];
      }),
      [-1, 0.25],
      [-1, -1],
    ],
    Arch = extrude(archP);
  const Heart = extrude(
    [...Array(26)].map((_, i) => {
      const a = (i * TAU) / 26;
      return [
        Math.pow(Math.sin(a), 3) * -1,
        (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16,
      ];
    }),
    [0, 0.1],
  );
  const Star = extrude(
    [...Array(10)].map((_, i) => {
      const a = (i * Math.PI) / 5 + Math.PI / 2,
        r = i % 2 ? 0.52 : 1;
      return [Math.cos(a) * r, Math.sin(a) * r];
    }),
  );
  const roofP = [
      [-1, -1],
      [-0.87, -0.8],
      [-0.74, -0.36],
      [-0.6, 0.18],
      [-0.36, 0.72],
      [0, 1],
    ],
    Roof = sheet(
      curve(
        [
          ...roofP,
          ...roofP
            .slice(0, -1)
            .reverse()
            .map(([x, y]) => [-x, y]),
        ],
        3,
      ),
    ),
    Awn = sheet(
      curve(
        [
          [-1, -1],
          [-0.6, 0.35],
          [0, 1],
          [0.6, 0.35],
          [1, -1],
        ],
        4,
      ),
    );
  const Tail = tube(
      curve(
        [
          [0, 0],
          [0.5, -0.12],
          [0.85, 0.15],
          [0.78, 0.6],
          [0.95, 1],
        ],
        6,
      ),
      (t) => 0.15 - 0.05 * t,
    ),
    Smile = tube(
      [...Array(9)].map((_, i) => {
        const a = Math.PI * (1.12 + (0.76 * i) / 8);
        return [Math.cos(a), Math.sin(a)];
      }),
      () => 0.17,
      6,
    );
  const Hoop = tube(
      [...Array(25)].map((_, i) => {
        const a = (Math.PI * i) / 24;
        return [Math.cos(a), Math.sin(a)];
      }),
      () => 0.07,
      8,
    ),
    Hook = tube(
      curve(
        [
          [0, -1],
          [0, 0.4],
          [0.25, 0.9],
          [0.7, 0.9],
          [0.9, 0.5],
        ],
        5,
      ),
      () => 0.07,
      8,
    ),
    Moonlet = tube(
      [...Array(19)].map((_, i) => {
        const a = -1.9 + (3.8 * i) / 18;
        return [Math.cos(a) * 0.72, Math.sin(a) * 0.72];
      }),
      (t) => 0.02 + 0.27 * Math.sin(Math.PI * t),
      12,
    );
  const Half = lathe(
    [
      [0, -0.02],
      ...[...Array(9)].map((_, i) => [Math.cos((i * Math.PI) / 16), Math.sin((i * Math.PI) / 16)]),
    ],
    28,
  );
  const WOOD = '#b5805a',
    DARKW = '#8d5f4c',
    PALEW = '#cf9c70',
    GOLD = '#ffd98a',
    INKY = '#43292f';
  // add one part: shape, colour, position, half-size, options (r rounding, e self-glow, o outline, a see-through, sway wind)
  function P(to, geo, c, x, y, z, sx, sy = sx, sz = sx, q = {}) {
    const n = new Node(x, y, z),
      m = Math.min(sx, sy, sz);
    const M = Math.max(sx, sy, sz);
    if (geo === Ball) geo = M < 5 ? Dot : M >= 14 && !lowPoly ? Big : Ball;
    if (geo === Box && m < 4.5) geo = BoxS;
    if (geo === Cyl && Math.min(sx, sz) < 4.8) geo = CylS;
    const flat =
      geo.flat ||
      geo === Ball ||
      geo === Dot ||
      geo === Big ||
      geo === Tail ||
      geo === Smile ||
      geo === Hoop ||
      geo === Hook ||
      geo === Moonlet ||
      geo === Half;
    // the same wood as everywhere else
    const timber =
      q.m === undefined &&
      !q.e &&
      !q.a &&
      TIMBER.has(c) &&
      ![Ball, Dot, Big, Cone, Hoop, Smile, Heart, Star, Moonlet, Half].includes(geo);
    n.g = {
      geo,
      h: [sx, sy, sz],
      rad: flat ? 0 : (q.r ?? m * 0.55),
      c: C(c),
      e: q.e || 0,
      o: q.o === undefined ? (m < 2.2 ? 0.6 : 1) : q.o,
      a: q.a || 1,
      sway: q.sway || 0,
      sp: (q.m === WAT ? WAT : timber ? WD : 0) + Math.min(0.95, q.sp ?? (timber ? 0.16 : 0.35)),
      wd: timber,
    };
    if (q.rot) n.r = q.rot;
    return to.add(n);
  }
  const G = (to, x = 0, y = 0, z = 0, rot) => {
    const n = to.add(new Node(x, y, z));
    if (rot) n.r = rot;
    return n;
  };
  function shine(to, c, size, a, x = 0, y = 0, z = 0) {
    const n = to.add(new Node(x, y, z));
    n.glow = [size, C(c), a];
    return n;
  }
  function mkface(to, y, z, gap, n, o = {}) {
    const eyes = [-1, 1].map((s) => {
      const e = G(to, s * gap, y, z);
      P(e, Ball, INKY, 0, 0, 0, n, n * 1.3, n * 0.7, { o: 0, sp: 0.6 });
      P(e, Ball, '#ffffff', -n * 0.3, n * 0.5, n * 0.6, n * 0.36, n * 0.4, n * 0.25, { o: 0, e: 0.8 });
      return e;
    });
    if (o.cheek !== 0)
      for (const s of [-1, 1])
        P(
          to,
          Ball,
          '#ff9c9c',
          s * (gap + n * 1.9),
          y - n * 1.9,
          z - (o.back ?? 2.4),
          n * 1.35,
          n * 0.8,
          n * 0.8,
          { o: 0, e: 0.15, sp: 0 },
        );
    if (o.smile) P(to, Smile, INKY, 0, y - n * 1.1, z + (o.sz || 0), n * 0.95, n * 0.95, n * 0.95, { o: 0 });
    return eyes;
  }

  // --- Luna's own shapes. Every outfit is put on top of this one body, so a change here reaches all of them ---
  // half width of her body from the hem (-1) to the neck (1)
  const LUNA_BODY = curve(
      [
        [0, -1],
        [0.46, -0.96],
        [0.8, -0.76],
        [0.96, -0.4],
        [0.9, 0.1],
        [0.66, 0.62],
        [0.36, 0.92],
        [0, 1],
      ],
      4,
    ),
    LunaBody = lathe(LUNA_BODY),
    BODY_AT = { y: 24.6, w: 15.5, h: 19.4, d: 13.5 };

  // a point just outside her body. a: angle around her (0 is her lantern side, 90 degrees the front), y: height
  const onBody = (a, y, gap) => {
    const v = clamp((y - BODY_AT.y) / BODY_AT.h, -1, 1);
    let r = 0;
    for (let i = 0; i < LUNA_BODY.length - 1; i++) {
      const [r0, y0] = LUNA_BODY[i],
        [r1, y1] = LUNA_BODY[i + 1];
      if (v >= y0 && v <= y1) r = r0 + ((r1 - r0) * (v - y0)) / (y1 - y0 || 1);
    }
    return [(r * BODY_AT.w + gap) * Math.cos(a), y, (r * BODY_AT.d + gap) * Math.sin(a)];
  };

  // the satchel strap: from the front of the pouch, across her tummy, over the shoulder and down her back
  const STRAP_A = [-16.4, 18.6, 10.6], // where it meets the pouch, front and back
    STRAP_B = [-16.4, 18.6, -12.6],
    Strap = tube(
      curve(
        [
          STRAP_A,
          [-12.6, 19.6, 12.2],
          onBody(1.98, 21.4, 1.5),
          onBody(1.62, 23.8, 1.5),
          onBody(1.22, 26.6, 1.5),
          onBody(0.8, 29.6, 1.5),
          onBody(0.36, 32.2, 1.5),
          onBody(-0.05, 33.3, 1.5),
          onBody(-0.45, 32.2, 1.5),
          onBody(-0.85, 29.6, 1.5),
          onBody(-1.25, 26.6, 1.5),
          onBody(-1.65, 23.8, 1.5),
          onBody(-2.0, 21.4, 1.5),
          [-12.6, 19.6, -13],
          STRAP_B,
        ],
        5,
      ),
      () => 1.55,
      10,
    ),
    // the lantern's handle. Its very top is at 0, 0, 0, which is where she holds it
    Handle = tube(
      [...Array(21)].map((_, i) => {
        const a = (Math.PI * i) / 20;
        return [Math.cos(a) * 5.4, Math.sin(a) * 7 - 7];
      }),
      () => 0.75,
      8,
    );

  const mk = {}; // model makers
  mk.luna = () => {
    const n = new Node(),
      s = '#f6d2be',
      leaf = '#93c47d',
      stem = '#7fa86c';
    n.body = G(n);
    const b = n.body;
    n.feet = [-1, 1].map((k) => P(n, Ball, s, k * 8.9, 5.5, 1, 6.9, 5.9, 9.2, {}));
    P(b, LunaBody, s, 0, BODY_AT.y, 0, BODY_AT.w, BODY_AT.h, BODY_AT.d, { r: 0 });
    P(b, Ball, s, 0, 56, 0, 23, 22.5, 21.5, {});
    n.eyes = mkface(b, 54, 20.3, 8.5, 2.9, { smile: 1, back: 3.2, sz: 0.8 });
    // colours the Wardrobe can change are kept in n.tint, so every outfit dresses the same parts
    const tint = (n.tint = {
        leaf: [],
        stem: [],
        bag: [],
        flap: [],
        strap: [],
        cloak: [],
        trim: [],
        lamp: [],
        glow: [],
      }),
      T = (k, q) => (tint[k].push(q), q);
    // the sprout grows out of a little mound with a collar of leaves. Hats that cover the head hide it
    const top = (n.sprout = G(b));
    T('stem', P(top, Tail, stem, -1, 76, 0, 10, 11, 10, { rot: [0, 0, 0.35] }));
    T('leaf', P(top, Ball, leaf, 10, 88, 0, 7, 3.2, 4.5, { rot: [0, 0, 0.5] }));
    T('leaf', P(top, Ball, leaf, 4, 89, 0, 5, 2.6, 3.6, { rot: [0, 0, 2.5] }));
    T('stem', P(top, Ball, stem, 5.4, 77.9, 0, 3.6, 2.4, 3.6, { o: 0.6, rot: [0, 0, -0.22] }));
    for (let i = 0; i < 5; i++) {
      const t = G(top, 5.4, 78, 0, [0, 0, -0.22]),
        q = G(t, 0, 0, 0, [0, (i * TAU) / 5 + 0.3, 0]);
      T('leaf', P(q, Ball, leaf, 4.2, -0.5, 0, 3.5, 1, 2.1, { rot: [0, 0, -0.24], o: 0.5 }));
    }
    // satchel
    const strap = (n.strap = G(b)); // hidden under a cloak, so nothing shows through
    T('strap', P(strap, Strap, '#9a674e', 0, 0, 0, 1, 1, 1, { o: 0.6 }));
    const bag = G(b, -17, 14, -1);
    T('bag', P(bag, Box, '#bd8260', 0, 0, 0, 7.5, 9.5, 11, { r: 5 }));
    T('flap', P(bag, Box, '#a56d51', -1, 4, 0, 8, 5, 11.6, { r: 4 }));
    P(bag, Ball, GOLD, -8.6, 1, 0, 1.8, 2.2, 2.2, { e: 0.3 });
    // rounded leather ends with a brass stud
    for (const [[x, y, z], k] of [
      [STRAP_A, 1],
      [STRAP_B, -1],
    ]) {
      T('strap', P(strap, Ball, '#9a674e', x, y, z, 2.6, 2.6, 1.7, { o: 0.6 }));
      P(strap, Ball, GOLD, x, y, z + k * 1.5, 1.25, 1.25, 0.8, { e: 0.3, o: 0.4 });
    }
    // arms. The lantern hangs from its handle inside her hand
    P(b, Ball, s, -14, 27, 5, 5.5, 9, 5.5, { rot: [0, 0, -0.35] });
    P(b, Ball, s, 18, 30.6, 9, 9, 5.2, 5.4, { rot: [0, -0.4, 0.2] });
    n.lan = G(b, 26.6, 32.6, 12.6);
    P(b, Ball, s, 26.2, 32.4, 12.6, 4, 3.9, 4, {});
    const l = lantern(n.lan, 0.94);
    l.k.shift(); // the shared handle is swapped for one that reaches her hand
    l.p[1] = -1.6;
    P(n.lan, Handle, DARKW, 0, 0, 0, 1, 1, 1, { rot: [0, 0.75, 0] });
    const warm = C('#ffe6a0');
    (function find(q) {
      if (q.g && q.g.c === warm) T('lamp', q);
      if (q.glow) T('glow', q);
      q.k.forEach(find);
    })(n.lan);
    // the cloak: it sits over the shoulders and under the satchel's strap
    const cape = (n.cape = G(b));
    T('cloak', P(cape, Cone, '#c4603f', 0, 31.5, -0.5, 24, 14.5, 21, { r: 4 }));
    T('trim', P(cape, RingF, '#f3c06a', 0, 39, 0, 11, 9, 10, { o: 0.6 }));
    T('trim', P(cape, Star, '#f3c06a', 0, 34, 15.6, 4, 4, 1.6, { r: 1, e: 0.4, o: 0.6 }));
    for (let i = 0; i < 14; i++) {
      const a = ((i + 0.5) * TAU) / 14;
      T(
        'trim',
        P(cape, Ball, '#f3c06a', Math.sin(a) * 22.8, 19.6, Math.cos(a) * 19.8 - 0.5, 1.8, 1.8, 1.8, {
          o: 0.3,
        }),
      );
    }
    cape.on = false;
    // Pip's present: small glowing wings
    const wings = (n.wings = G(b, 0, 30, -17));
    for (const w of [-1, 1]) {
      P(wings, Ball, '#fff0b8', w * 13, 7, 0, 12, 8, 1.6, { e: 0.55, o: 0.6, rot: [0, w * 0.35, w * 0.5] });
      P(wings, Ball, '#d9ffe6', w * 10, -5, 0, 8, 5.6, 1.4, {
        e: 0.55,
        o: 0.6,
        rot: [0, w * 0.35, -w * 0.4],
      });
    }
    shine(wings, '#ffe59a', 70, 0.4, 0, 2, -6);
    wings.on = false;
    // one of each thing for her head. Only the one she wears is shown
    n.hats = {};
    for (const k in HATS) {
      const h = (n.hats[k] = G(b));
      HATS[k](h, T);
      h.on = false;
    }
    return n;
  };
  function lantern(to, k) {
    const n = G(to);
    n.s = [k, k, k];
    P(n, Hoop, DARKW, 0, -6.8, 0, 5, 10.8, 5); // both ends go into the lid
    P(n, Cone, '#c98a50', 0, -7, 0, 8.5, 3.5, 8.5, { r: 1.4 });
    P(n, Cyl, '#ffe6a0', 0, -17, 0, 6, 7, 6, { e: 1.5, r: 2.5, sp: 0.6 });
    for (let i = 0; i < 4; i++)
      P(
        n,
        Cyl,
        DARKW,
        Math.cos((i * TAU) / 4 + 0.78) * 6.4,
        -17,
        Math.sin((i * TAU) / 4 + 0.78) * 6.4,
        0.8,
        7.5,
        0.8,
        { o: 0.35 },
      );
    P(n, Cyl, '#c98a50', 0, -25.5, 0, 8, 1.9, 8, { r: 1.4 });
    shine(n, '#ffb45c', 74, 0.5, 0, -17, 0);
    return n;
  }
  mk.owl = () => {
    const n = new Node(),
      f = '#b18a70',
      d = '#8f6a59',
      c = '#f4e3cd';
    P(n, Pear, f, 0, 31, 0, 29, 33, 24, { r: 5 });
    P(n, Ball, c, 0, 23, 8.5, 20, 21, 18, { o: 0 });
    for (const [x, y] of [
      [-8, 28],
      [0, 28],
      [8, 28],
      [-4, 21],
      [4, 21],
      [-9, 14],
      [0, 14],
      [9, 14],
    ])
      P(onBall(n, [0, 23, 8.5], [20, 21, 18], x, y, 0.1), Smile, '#c7a184', 0, 1, 0, 3, 2.4, 3, { o: 0 }); // feather curls
    for (const s of [-1, 1]) {
      P(n, Cone, f, s * 17, 64, 0, 7, 11, 6, { rot: [0, 0, -s * 0.5], r: 2.5 });
      P(n, Ball, c, s * 9.5, 45, 14.5, 11.5, 12, 8, { o: 0.45 });
      P(n, Ball, '#f0b35c', s * 8, 1.5, 17, 6, 3, 6);
    }
    n.wings = [-1, 1].map((s) => {
      const w = G(n, s * 24, 38, 0);
      P(w, Ball, d, s * 3, -14, 1, 7.5, 19, 14, { rot: [0, 0, s * 0.22] });
      // a lighter layer of feathers over the shoulder
      const t = G(w, s * 3, -14, 1, [0, 0, s * 0.22]);
      P(t, Ball, f, s * 2.6, 7, 0, 6.2, 10.6, 10.4, { o: 0.7 });
      return w;
    });
    n.eyes = mkface(n, 46, 21.6, 9.5, 4.1, { cheek: 0 });
    P(n, Cone, '#f3b04f', 0, 37, 23, 4.2, 5.5, 4.4, { rot: [Math.PI + 0.25, 0, 0], r: 1.6 });
    for (const s of [-1, 1]) P(n, Ball, '#ff9c9c', s * 17.5, 37.5, 15.5, 4, 2.6, 3, { o: 0, e: 0.1 });
    return n;
  };
  // one smooth bend, thinner towards the tip
  const CatTail = tube(
    curve(
      [
        [0, 0],
        [9, -2.5],
        [18, -1.5],
        [24.5, 5],
        [26, 14],
        [25.5, 23],
        [29, 32],
      ],
      8,
    ),
    (t) => 4.8 - 1.5 * t,
    14,
  );
  mk.cat = () => {
    // He sits facing you with his body running straight back, so he fits along the narrow roof ridge
    const n = new Node(),
      f = '#a3979c',
      d = '#82757e',
      l = '#cfc5c6';
    const b = G(n, 4, 14, -15, [0, 1.36, 0]); // x runs along his back
    P(b, Ball, f, 0, 0, 0, 27, 15.5, 16, {});
    // stripes that follow the curve of his back and fade out down his sides
    for (const x of [-3, 6, 15]) {
      const k = Math.sqrt(1 - (x / 27) ** 2);
      P(b, Ball, d, x, 0.8, 0, 2, 15.5 * k, 15.7 * k, { o: 0 });
    }
    // the tail leaves from behind and curls round to his side
    n.tail = G(G(b, 21, -2, 2, [0, -2.3, 0]), 0, 0, 0);
    P(n.tail, CatTail, f, 0, 0, 0, 1);
    P(n.tail, Ball, d, 29, 32.5, 0, 4, 4.8, 4, { o: 0.6 });
    n.head = G(n, 0, 27, 7);
    const h = n.head;
    P(h, Ball, f, 0, 0, 0, 19.5, 16.5, 16);
    for (const s of [-1, 1]) {
      P(h, Cone, f, s * 11.5, 16, -1, 7.5, 9.5, 5, { rot: [0, 0, -s * 0.28], r: 2 });
      P(h, Cone, '#f0a7a0', s * 11.3, 15, 2.6, 4, 6, 2.6, { rot: [0, 0, -s * 0.28], r: 1, o: 0 });
      for (const y of [-1, 1])
        P(h, Cyl, d, s * 19.6, -4 + y * 2.2, 8, 5.4, 0.5, 0.5, { o: 0, rot: [0, -s * 0.35, s * y * 0.12] });
    }
    P(h, Ball, l, 0, -5, 11, 7, 5, 6, { o: 0 });
    P(h, Ball, '#e88f88', 0, -2.6, 17, 1.9, 1.4, 1.2, { o: 0 });
    n.eyes = mkface(h, 1, 14.4, 7.6, 2.7, { cheek: 0 });
    blush(h, [0, 0, 0], [19.5, 16.5, 16], 12.4, -4.2, 3.5, 2.2);
    P(h, Smile, INKY, -1.6, -4.6, 16.6, 1.7, 1.7, 1.7, { o: 0 });
    P(h, Smile, INKY, 1.6, -4.6, 16.6, 1.7, 1.7, 1.7, { o: 0 });
    P(n, Hoop, '#ff9a5a', 0, 17, 8, 13, 11, 40, { rot: [Math.PI, 0, 0], e: 0.25 });
    n.bell = n.bellGlow = P(n, Ball, GOLD, 0, 6, 21, 3.2, 3.2, 3.2, { e: 0.6 });
    P(n, Ball, l, -7.5, 4, 15, 6.5, 4.4, 8);
    P(n, Ball, l, 7.5, 4, 15, 6.5, 4.4, 8);
    return n;
  };
  mk.fly = () => {
    const n = new Node();
    P(n, Ball, '#ffe27a', 8, -1, 0, 11.5, 9.5, 9.5, { e: 1.1 });
    for (const x of [4, 10]) P(n, Ball, '#c98a50', x, -1, 0, 1.6, 9.9, 9.9, { o: 0 });
    P(n, Ball, '#fbe3b0', -7, 2, 0, 9.5, 9.5, 9.5, { e: 0.25 });
    const f = G(n, -7, 2, 0, [0, -0.35, 0]);
    n.eyes = mkface(f, 0.5, 8.6, 3.7, 1.7, { smile: 1, cheek: 0, sz: 0.5 });
    blush(f, [0, 0, 0], [9.5, 9.5, 9.5], 6.5, -2.7, 2.3, 1.4);
    for (const s of [-1, 1]) {
      P(n, Cyl, DARKW, -9, 14, s * 5, 0.8, 6, 0.8, { o: 0.4, rot: [s * 0.35, 0, 0.3] });
      P(n, Ball, GOLD, -11, 20, s * 7, 2.3, 2.3, 2.3, { e: 0.8, o: 0.5 });
    }
    n.wings = [-1, 1].map((s) => {
      const w = G(n, 4, 7, s * 3);
      P(w, Ball, '#d6efff', 4, 9, s * 7, 6, 11.5, 2.2, { a: 0.62, o: 0, e: 0.35, rot: [s * 0.55, 0, -0.35] });
      P(w, Ball, '#d6efff', 9, 3, s * 7, 5, 7.5, 2, { a: 0.62, o: 0, e: 0.35, rot: [s * 0.8, 0, -0.8] });
      return w;
    });
    shine(n, '#ffe07a', 92, 0.55, 5, 0, 0);
    return n;
  };

  const thatch = (n, w, h, d, y, c1, c2, c3) => {
    P(n, Roof, c1, 0, y, 0, w, h, d, { r: 6 });
    for (const [z, k] of [
      [d - 5, 1],
      [d * 0.45, 0.5],
      [-d * 0.1, 0.5],
      [-d * 0.6, 0.5],
    ])
      P(
        n,
        Roof,
        k === 1 ? c3 : c2,
        0,
        y + (k === 1 ? 1.5 : 0.9),
        z,
        w + (k === 1 ? 2 : 0.8),
        h + (k === 1 ? 2 : 0.8),
        k === 1 ? 6 : 3,
        { r: k === 1 ? 6.5 : 2.9, o: k === 1 ? 1 : 0 },
      );
    P(n, Cyl, c3, 0, y + h - 1, 0, 5.5, d + 2, 5.5, { rot: [Math.PI / 2, 0, 0], r: 4 });
  };
  const pane = (n, x, y, z, w, h, geo = Arch) => {
    P(n, geo, WOOD, x, y, z, w + 4.5, h + 4.5, 3.5, { r: 3 });
    const g = P(n, geo, '#ffd98a', x, y, z + 2, w, h, 3, { e: 1.1, r: 2, o: 0.4, sp: 0.1 });
    P(n, Box, WOOD, x, y, z + 4.6, 1.4, h, 1.2, { o: 0 });
    P(n, Box, WOOD, x, y - h * 0.05, z + 4.6, w, 1.4, 1.2, { o: 0 });
    return g;
  };
  const bush = (n, x, z, k = 1, c = '#5f8f78') => {
    for (const [a, b, e, r] of [
      [0, 12, 0, 15],
      [13, 9, 3, 11],
      [-13, 9, 2, 11],
    ])
      P(n, Ball, c, x + a * k, b * k, z + e * k, r * k, r * 0.9 * k, r * 0.9 * k, { sway: 0.02 });
    for (const [a, b] of [
      [-6, 17],
      [7, 14],
      [0, 8],
      [13, 10],
    ])
      P(n, Ball, '#ffc3d4', x + a * k, b * k, z + 13 * k, 2.2, 2.2, 2, { o: 0.4, e: 0.2, sway: 0.02 });
  };
  // leaves climbing a wall that faces the front. at: [across, up, size] for each clump
  const ivy = (n, x, z, at) =>
    at.forEach(([a, y, r], i) => {
      P(n, Ball, i % 2 ? '#6a9a7c' : '#5f8f78', x + a, y, z, r * 1.5, r * 1.25, r * 0.6, { o: 0.8 });
      if (i % 2) P(n, Ball, '#ffc3d4', x + a + r * 0.4, y + r * 0.2, z + r * 0.5, 1.8, 1.8, 1.4, { o: 0.4 });
    });
  mk.cottage = () => {
    const n = new Node();
    P(n, Gable, '#efe0d3', 0, 68, 0, 86, 68, 50, { r: 9 });
    for (const s of [-1, 1]) {
      P(n, Box, WOOD, s * 61, 36, 50, 5.5, 36, 4.5, { r: 3 });
      P(n, Box, '#cbbcc2', s * 44, 8, 51, 18, 8, 4, { r: 4 });
    }
    thatch(n, 96, 56, 66, 90, '#ab6c5c', '#96594b', '#c08468');
    P(n, Arch, WOOD, 0, 35, 51, 28, 37, 5, { r: 4 });
    P(n, Arch, '#9a6950', 0, 33, 54, 21.5, 31, 4, { r: 3 });
    for (const x of [-7, 7]) P(n, Box, '#84573f', x, 30, 58, 0.8, 27, 0.6, { o: 0 });
    P(n, Ball, '#ffe08a', 0, 47, 57, 7.5, 7.5, 3, { e: 1.1 });
    P(n, Ball, GOLD, 14, 28, 59, 3, 3, 3, { e: 0.2 });
    n.panes = [pane(n, -45, 38, 50, 9.5, 12), pane(n, 45, 38, 50, 9.5, 12), pane(n, 0, 101, 50, 13, 15)];
    P(n, Box, '#a9a3b8', 50, 131, -18, 14, 53, 14, { r: 5 }); // reaches down inside the roof
    for (const [x, y] of [
      [-6, 140],
      [7, 152],
      [-4, 165],
    ])
      P(n, Box, '#c0bacb', 50 + x, y, -3.6, 5.5, 3.4, 1.4, { r: 1.3, o: 0 });
    P(n, Box, '#c4becf', 50, 185, -18, 18, 5.5, 18, { r: 4 });
    P(n, Cyl, '#b9b2c4', 0, 3, 72, 24, 4, 14, { r: 3 });
    bush(n, -84, 40, 1.05);
    bush(n, 82, 48, 0.8, '#6a9a7c');
    // the back: corner timbers, two windows and some ivy, for when the camera turns
    const k = G(n, 0, 0, 0, [0, Math.PI, 0]);
    for (const q of [-1, 1]) P(k, Box, WOOD, q * 61, 36, 50, 5.5, 36, 4.5, { r: 3 });
    P(k, Box, '#cbbcc2', 0, 8, 51, 54, 8, 4, { r: 4 });
    n.panes.push(pane(k, 22, 42, 50, 13, 15), pane(k, 0, 101, 50, 11, 13));
    ivy(k, -34, 51, [
      [0, 6, 9],
      [-7, 19, 8],
      [2, 30, 8],
      [-4, 42, 7],
      [6, 53, 6.5],
      [-1, 64, 5.5],
      [7, 73, 4.5],
    ]);
    shine(n, '#ffb45c', 130, 0.2, 0, 60, 70);
    return n;
  };
  mk.hearth = () => {
    const n = new Node();
    P(n, Box, '#a9a3b8', 0, 30, 0, 34, 30, 20, { r: 11 });
    P(n, Box, '#c4becf', 0, 62, 0, 40, 6.5, 25, { r: 3.4 });
    P(n, Arch, '#4c3140', 0, 23, 17, 20, 20, 6, { r: 4 });
    for (const [x, r] of [
      [-7, 0.35],
      [7, -0.35],
    ])
      P(n, Cyl, DARKW, x, 9, 24, 4, 13, 4, { rot: [0, 0, 1.57 + r] });
    for (const [x, h, c] of [
      [0, 17, '#ffb04a'],
      [-7, 11, '#ff8a4a'],
      [7, 12, '#ffd36a'],
    ])
      P(n, Gem, c, x, 11 + h * 0.7, 23, 6, h, 5, { e: 1.4, r: 3, o: 0.5 });
    P(n, Pear, '#d98a6a', -22, 75, 2, 6, 8, 6);
    P(n, Cyl, '#7fb0c8', 20, 74, 2, 7, 6, 7);
    shine(n, '#ff9a4a', 130, 0.6, 0, 26, 26);
    return n;
  };
  mk.woodpile = () => {
    const n = new Node();
    for (const [x, y] of [
      [-15, 8],
      [0, 8],
      [15, 8],
      [-7.5, 21],
      [7.5, 21],
      [0, 34],
    ]) {
      P(n, Cyl, DARKW, x, y, 0, 7.6, 17, 7.6, { rot: [1.57, 0, 0], r: 2 });
      P(n, Cyl, '#e8c193', x, y, 17, 5.4, 0.8, 5.4, { rot: [1.57, 0, 0], o: 0 });
    }
    return n;
  };
  mk.shed = () => {
    const n = new Node();
    P(n, Gable, '#d8c3b4', 0, 40, 0, 46, 40, 34, { r: 6 });
    thatch(n, 54, 32, 44, 54, '#7f6f94', '#6d5e82', '#9a88ae');
    P(n, Arch, WOOD, 0, 22, 34, 19, 23, 4, { r: 3 });
    P(n, Arch, '#94664f', 0, 21, 37, 14, 19, 3, { r: 2 });
    P(n, Ball, GOLD, 8, 18, 41, 2.4, 2.4, 2.4);
    // both stand in front of the roof edge
    P(n, Barrel, '#a8734f', -39, 14, 58, 11, 14, 11, { r: 3 });
    P(n, Box, '#c0906a', 40, 10, 57, 12, 10, 10, { r: 3 });
    for (const x of [35, 44]) P(n, Ball, '#a6f2d6', x, 22, 57, 5.5, 5, 5.5, { e: 0.5 });
    // the back
    const k = G(n, 0, 0, 0, [0, Math.PI, 0]);
    P(k, Arch, WOOD, 6, 34, 34, 11, 13, 3.5, { r: 2.6 });
    P(k, Arch, '#ffd98a', 6, 34, 35.6, 7.5, 9.5, 3, { e: 0.55, r: 2, o: 0.4, sp: 0.1 });
    P(k, Box, WOOD, 6, 34, 38, 1.1, 9.5, 1, { o: 0 });
    ivy(k, -19, 34, [
      [0, 5, 7],
      [-4, 15, 6],
      [3, 24, 5.4],
      [-1, 33, 4.4],
    ]);
    return n;
  };
  // the open slot of the dome: a band that curves over the top
  const Shutter = tube(
    [...Array(17)].map((_, i) => {
      const a = 0.22 + (i * 1.75) / 16;
      return [0, Math.sin(a), Math.cos(a)];
    }),
    () => 0.13,
    12,
  );
  mk.dome = () => {
    const n = new Node();
    P(n, Cyl, WOOD, 0, 4, 0, 27, 7, 27, { r: 4 });
    // a round turret that goes down into the slope of the roof
    P(n, Cyl, '#efe0d3', 0, -14, 0, 22.5, 16, 22.5, { r: 4 });
    P(n, Half, '#86aede', 0, 9, 0, 25, 28, 25, { e: 0.15, sp: 0.9 });
    P(n, Shutter, '#ffe7a8', 0, 9, 0, 36, 28, 25, { e: 0.5 });
    P(n, Cyl, GOLD, 9, 35, 11, 4.6, 18, 4.6, { rot: [0.5, 0, -0.6], r: 2, sp: 0.8 });
    P(n, Cyl, '#c98a50', 18.5, 48.5, 18, 6.6, 3.6, 6.6, { rot: [0.5, 0, -0.6], r: 2 });
    P(n, Star, GOLD, 0, 45.4, -3, 6, 6, 2, { e: 0.7, r: 1.5 });
    return n;
  };
  mk.stall = () => {
    const n = new Node();
    P(n, Box, WOOD, 0, 18, 22, 62, 18, 17, { r: 5 });
    for (let i = -2; i < 3; i++) P(n, Box, '#9c6b4d', i * 22, 18, 39.3, 0.9, 14, 0.8, { o: 0 });
    P(n, Box, PALEW, 0, 40, 22, 72, 5, 23, { r: 4 });
    for (const s of [-1, 1])
      for (const z of [-26, 36]) P(n, Box, DARKW, s * 60, 66, z, 4.6, 66, 4.6, { r: 3 });
    const a = G(n, 0, 146, 4, [0.2, 0, 0]);
    P(a, Awn, '#c59069', 0, 0, 0, 84, 22, 46, { r: 5 });
    for (let i = -3; i < 4; i++) {
      const t = i / 3.5,
        y = 22 * (1 - Math.pow(Math.abs(t), 1.8) * 1.55);
      P(a, Box, i % 2 ? '#e9cfa6' : '#a8745a', i * 22, y + 2, 0, 9.5, 3.4, 46, {
        r: 3.2,
        o: 0,
        rot: [0, 0, -t * 0.62],
      });
    }
    for (let i = -4; i < 5; i++) {
      const t = i / 4.2,
        y = 22 * (1 - Math.pow(Math.abs(t), 1.8) * 1.6);
      P(a, Cyl, i % 2 ? '#a8745a' : '#e9cfa6', i * 18.6, y - 4, 46, 9.6, 3, 9.6, {
        rot: [1.57, 0, 0],
        r: 2.6,
      });
    }
    P(n, Cyl, DARKW, 72, 117.6, 44, 1.2, 4.4, 1.2, { o: 0.4 }); // the hook
    const l = G(n, 72, 112, 44);
    lantern(l, 0.9);
    P(n, Barrel, '#a8734f', -92, 21, 22, 18, 21, 18, { r: 4 });
    for (const y of [10, 32]) P(n, Cyl, '#8c88a3', -92, y, 22, 18.6, 2, 18.6, { o: 0, r: 1 });
    P(n, Pear, '#e7d8c0', 48, 52, 24, 7.5, 9, 7.5);
    P(n, Cyl, '#c98a50', 48, 58, 24, 4, 1.4, 4, { o: 0 });
    for (const [x, c] of [
      [-54, '#a9d8ff'],
      [-43, '#a6f2d6'],
    ])
      P(n, Ball, c, x, 49, 28, 5.5, 5, 5.5, { e: 0.55 });
    P(n, Box, '#f4e3cd', -24, 18, 41, 17, 11, 2, { r: 2 });
    P(n, Moonlet, '#e2a04c', -25, 18, 44, 8, 8, 6, { o: 0 });
    return n;
  };
  mk.board = () => {
    const n = new Node();
    for (const s of [-1, 1]) P(n, Box, DARKW, s * 40, 40, 0, 5, 40, 5, { r: 3 });
    P(n, Box, WOOD, 0, 52, 2, 42, 27, 4, { r: 4 });
    P(n, Awn, '#9c6a62', 0, 85, 0, 54, 11, 14, { r: 4 });
    for (const [x, y, c, r] of [
      [-24, 55, '#fff1d2', 0.08],
      [1, 50, '#ffdfc0', -0.06],
      [25, 56, '#e6f0ff', 0.05],
    ]) {
      P(n, Box, c, x, y, 6.5, 10, 13, 1.2, { r: 1, rot: [0, 0, r], o: 0.5 });
      P(n, Ball, '#ff8f7a', x, y + 10, 9, 2, 2, 2, { o: 0.4 });
      for (const j of [2, -2, -6])
        P(n, Box, '#b9a08e', x, y + j, 8, 6, 0.7, 0.4, { o: 0, r: 0.3, rot: [0, 0, r] });
    }
    P(n, Star, GOLD, 0, 97, 14, 7, 7, 2.4, { e: 0.8, r: 1.8 });
    // hangs on a hook under the end of the roof
    P(n, Cyl, DARKW, 51.5, 71.6, 7, 1, 4, 1, { o: 0.4 });
    const l = G(n, 51.5, 66, 7);
    lantern(l, 0.6);
    bush(n, -46, 8, 0.5);
    return n;
  };

  // --- crops ---
  const petals = (n, k, y, len, w, tilt, c, e, off = 0, rad = 4) => {
    for (let i = 0; i < k; i++) {
      const a = (i * TAU) / k + off,
        l = G(n, Math.sin(a) * rad, y, Math.cos(a) * rad, [0, a, 0]);
      const t = G(l, 0, 0, 0, [tilt, 0, 0]);
      P(t, Ball, c, 0, len * 0.85, 0, w, len, w * 0.5, { e, o: 0.8, sway: 0.04 });
    }
  };
  const leaves = (n, k, c, len = 12, off = 0.4) => petals(n, k, 2, len, 5.2, 1.15, c, 0.12, off, 4);
  const CROPS = [
    {
      n: 'Moonflower',
      col: '#a9c8ff',
      cost: 2,
      give: 5,
      time: 14,
      z: 0,
      leaf: '#5fa39a',
      bloom(n) {
        leaves(n, 6, '#4f9fb0', 13);
        petals(n, 6, 5, 14, 7, 0.75, '#7fb4ff', 0.5);
        petals(n, 5, 6, 15, 7, 0.32, '#b99cf5', 0.6, 0.5, 3);
        P(n, Ball, '#fff1b0', 0, 14, 0, 5, 6, 5, { e: 1 });
      },
    },
    {
      n: 'Glowcap',
      col: '#72ffc4',
      cost: 8,
      give: 18,
      time: 22,
      z: 1,
      leaf: '#4fa58c',
      bloom(n) {
        for (const [x, z, k] of [
          [-14, 7, 0.72],
          [14, 8, 0.62],
          [0, -4, 1.05],
        ]) {
          P(n, Cyl, '#f3e6d2', x, 13 * k, z, 5 * k, 13 * k, 5 * k, { r: 3 * k, e: 0.2 });
          P(n, Cap, '#6fe3bf', x, 29 * k, z, 18 * k, 11 * k, 18 * k, { r: 3 * k, e: 0.55 });
          for (const [a, b] of [
            [0.2, 0.4],
            [2.3, 0.5],
            [4.2, 0.45],
            [1.2, 0.75],
          ])
            P(
              n,
              Ball,
              '#f2fff2',
              x + Math.cos(a) * b * 17 * k,
              (29 + 11 * (1.02 - b * b * 0.75)) * k,
              z + Math.sin(a) * b * 17 * k,
              2.7 * k,
              1.5 * k,
              2.7 * k,
              { o: 0, e: 0.8 },
            );
        }
      },
    },
    {
      n: 'Starcrystal',
      col: '#d9a2ff',
      cost: 20,
      give: 48,
      time: 32,
      z: 2,
      leaf: '#8f7fd0',
      bloom(n) {
        leaves(n, 5, '#7a6fc9', 11);
        for (const [x, z, h, r, c] of [
          [0, -2, 27, 0, '#d7a8ff'],
          [-11, 3, 18, 0.35, '#a9b4ff'],
          [11, 3, 20, -0.35, '#f0b3f2'],
          [3, 10, 13, -0.1, '#b9f0ff'],
        ])
          P(n, Gem, c, x, h + 0.4, z, h * 0.28, h, h * 0.28, {
            e: 0.55,
            r: 2,
            rot: [z * 0.02, 0, r],
            sp: 0.9,
          });
        P(n, Star, '#fff1b0', 0, 57, -2, 5, 5, 1.8, { e: 1.1, r: 1.4, o: 0.6 });
      },
    },
    {
      n: 'Inkbell',
      col: '#9a8cff',
      cost: 14,
      give: 36,
      time: 30,
      z: -1,
      moon: 0,
      leaf: '#5c6bb0',
      bloom(n) {
        leaves(n, 5, '#4d5aa6', 13);
        for (const s of [-1, 1]) {
          // turned round for the left side, so both stems are drawn
          P(G(n, s, 21, 0, [0, s < 0 ? Math.PI : 0, 0]), Hook, '#5d8f94', 0, 0, 0, 17, 20, 17);
          P(n, Bell, '#5a4597', s * 16.5, 24, 0, 8.5, 9.5, 8.5, { r: 1.5, e: 0.25 });
          P(n, Ball, '#c9b8ff', s * 16.5, 14, 0, 4, 4, 4, { e: 1.5, o: 0.4 });
        }
        P(n, Bell, '#6d55b3', 0, 40, 0, 9.5, 10.5, 9.5, { r: 1.5, e: 0.3 });
        P(n, Ball, '#d8caff', 0, 29, 0, 4.4, 4.4, 4.4, { e: 1.5, o: 0.4 });
      },
    },
    {
      n: 'Crescent Lily',
      col: '#ffe08a',
      cost: 12,
      give: 30,
      time: 26,
      z: -1,
      moon: 1,
      leaf: '#6ba38f',
      bloom(n) {
        leaves(n, 6, '#5b9a94', 13);
        P(n, Cyl, '#7fb48f', 0, 13, 0, 3.1, 13, 3.1);
        P(n, Moonlet, '#ffd873', -3, 37.4, 0, 19, 19, 17, { e: 0.65, rot: [0, 0.25, 2.5] });
        P(n, Star, '#fff6d8', 5, 39.5, 2, 4.6, 4.6, 1.7, { e: 1, r: 1.3, o: 0.6 });
        petals(n, 5, 19, 9, 4.5, 1, '#fff0c4', 0.4, 0, 2);
      },
    },
    {
      n: 'Halfmoon Melon',
      col: '#bfe0ff',
      cost: 18,
      give: 44,
      time: 34,
      z: -1,
      moon: 2,
      leaf: '#5f9a80',
      bloom(n) {
        leaves(n, 5, '#5f9a80', 13, 0.1);
        // the light half is the same melon, a touch bigger, so the seam is one clean line
        const m = G(n, 0, 19, 0, [0, -0.6, 0]);
        P(m, Ball, '#4b4f8f', 0, 0, 0, 20, 17.5, 18.5, { e: 0.15 });
        P(m, Half, '#d8ebff', 0, 0, 0, 18.1, 20.7, 19.2, { o: 0.8, e: 0.45, rot: [0, 0, -Math.PI / 2] });
        for (const [x, y, k] of [
          [8, 6, 2.8],
          [12.5, -3.5, 3.4],
          [5, -6, 2],
        ])
          P(onBall(m, [0, 0, 0], [20.7, 18.1, 19.2], x, y), Dot, '#a9c4ee', 0, 0, 0, k, k, 0.5, {
            o: 0,
            e: 0.4,
          });
        P(n, Tail, '#6f8f5c', -1, 35, 0, 9, 8, 9);
        P(n, Ball, '#84b487', 8, 41, 0, 5.5, 2.4, 3.6);
      },
    },
    {
      n: 'Moonpearl Rose',
      col: '#fff0f6',
      cost: 40,
      give: 80,
      time: 45,
      z: -1,
      moon: 3,
      leaf: '#7f9fb8',
      bloom(n) {
        leaves(n, 6, '#6f8fb8', 13);
        petals(n, 7, 6, 14, 8.5, 0.85, '#ffb3cf', 0.35);
        petals(n, 6, 8, 13, 8, 0.45, '#ffcfe0', 0.4, 0.4, 4);
        petals(n, 5, 10, 10, 7, 0.12, '#fff6fa', 0.4, 0, 6);
        P(n, Ball, '#fffaf0', 0, 24, 0, 8.5, 8.5, 8.5, { e: 1.1, sp: 1 });
      },
    },
  ];
  CROPS.forEach((c, i) => {
    mk['crop' + i] = () => {
      const n = new Node();
      c.bloom(n);
      shine(n, c.col, 120, 0.4, 0, 24, 0);
      return n;
    };
  });
  mk.seed = (i = 0) => {
    const n = new Node();
    P(n, Ball, '#7f5637', 0, 2, 0, 13, 5, 11);
    P(n, Ball, CROPS[i].col, 0, 8, 0, 5, 6.5, 5, { e: 0.5 });
    return n;
  };
  mk.sprout = (i = 0) => {
    const n = new Node(),
      c = CROPS[i];
    P(n, Ball, '#7f5637', 0, 1, 0, 13, 4, 11);
    P(n, Cyl, c.leaf, 0, 9, 0, 2.4, 9, 2.4);
    petals(n, 2, 14, 9, 4.6, 0.95, c.leaf, 0.12, 1.57, 1);
    petals(n, 2, 8, 7, 4, 1.15, c.leaf, 0.12, 0.2, 1);
    P(n, Ball, c.col, 0, 20, 0, 4.6, 5.6, 4.6, { e: 0.6 });
    return n;
  };

  // --- scenery ---
  mk.tree = () => {
    const n = new Node();
    P(n, Cyl, DARKW, 0, 22, 0, 8.5, 26, 8.5, { r: 4 });
    for (const [x, y, z, r] of [
      [0, 70, 0, 38],
      [-25, 54, 8, 24],
      [26, 55, 6, 25],
      [4, 93, -3, 24],
    ])
      P(n, Ball, y > 80 ? '#6fa58c' : '#5c947f', x, y, z, r, r * 0.86, r * 0.9, { sway: 0.035, sp: 0.15 });
    for (const [x, y, z] of [
      [-14, 74, 35],
      [13, 60, 34],
      [4, 86, 28],
      [27, 66, 26],
    ])
      P(n, Ball, '#8fc0a0', x, y, z, 5, 3, 3, { o: 0, sway: 0.035 });
    return n;
  };
  mk.willow = () => {
    const n = new Node();
    P(n, Cyl, '#8a6f72', 0, 28, 0, 8, 30, 8, { r: 4 });
    P(n, Cap, '#3f8f92', 0, 74, 0, 46, 26, 44, { r: 7, sway: 0.03 });
    P(n, Cap, '#57aca6', 0, 92, 0, 28, 16, 27, { r: 6, sway: 0.03, e: 0.08 });
    for (let i = 0; i < 8; i++) {
      const a = (i * TAU) / 8;
      const x = Math.cos(a) * 37,
        z = Math.sin(a) * 35,
        y = 46 - (i % 3) * 6;
      // each drop hangs from the leaves on a thin strand
      P(n, Cyl, '#57aca6', x, (y + 68) / 2, z, 0.7, (68 - y) / 2, 0.7, { sway: 0.05, o: 0.4 });
      P(n, Ball, '#8ff0d2', x, y, z, 3.8, 5, 3.8, {
        e: 0.9,
        sway: 0.05,
        o: 0.5,
      });
    }
    return n;
  };
  mk.pine = () => {
    const n = new Node();
    P(n, Cyl, '#75607c', 0, 14, 0, 7.5, 16, 7.5, { r: 3 });
    for (const [y, r, h, c] of [
      [44, 36, 24, '#6a5fa6'],
      [70, 28, 22, '#7d70bc'],
      [94, 19, 20, '#9584d0'],
    ])
      P(n, Cone, c, 0, y, 0, r, h, r, { r: 7, sway: 0.02 });
    P(n, Star, '#ffe9b0', 0, 118.6, 0, 7, 7, 2.4, { e: 0.9, r: 1.8, sway: 0.02 });
    return n;
  };
  mk.grass = (c = '#6fa78f') => {
    const n = new Node();
    for (const [x, h, r] of [
      [-6, 9, 0.42],
      [-2.5, 13, 0.14],
      [2.5, 12, -0.16],
      [6.5, 8, -0.45],
    ])
      P(n, Blade, c, x, h * 0.85, 0, 2.5, h, 2, { r: 0.8, rot: [0, 0, r], sway: 0.16, o: 0.48, sp: 0.1 });
    return n;
  };
  mk.flower = (c = '#ffb0c8') => {
    const n = new Node();
    P(n, Cyl, '#6fa78f', 0, 8, 0, 1.4, 8, 1.4, { sway: 0.14, o: 0.5 });
    for (let i = 0; i < 5; i++) {
      const a = (i * TAU) / 5;
      P(n, Dot, c, Math.cos(a) * 5, 17, Math.sin(a) * 4.4, 4.4, 2.6, 4, { sway: 0.14, e: 0.12, o: 0.6 });
    }
    P(n, Dot, '#ffe59a', 0, 18.6, 0, 3, 2.4, 3, { sway: 0.14, e: 0.5, o: 0 });
    return n;
  };
  mk.mushroom = () => {
    const n = new Node();
    for (const [x, z, k] of [
      [0, 0, 1],
      [12, 5, 0.65],
    ]) {
      P(n, Cyl, '#f3e6d2', x, 6 * k, z, 3.6 * k, 7 * k, 3.6 * k, { r: 2 * k });
      P(n, Cap, '#ff9d8c', x, 16 * k, z, 11 * k, 7.5 * k, 11 * k, { r: 2 * k, e: 0.12 });
      for (const [a, b] of [
        [1.2, 0.55],
        [2.6, 0.5],
        [0.2, 0.55],
      ])
        P(
          n,
          Dot,
          '#fff2e0',
          x + Math.cos(a) * b * 10 * k,
          21.5 * k,
          z + Math.sin(a) * b * 10 * k,
          2.2 * k,
          1.2 * k,
          2.2 * k,
          { o: 0, rot: [Math.sin(a) * 0.55, 0, -Math.cos(a) * 0.55] },
        );
    }
    return n;
  };
  mk.reeds = () => {
    const n = new Node();
    for (const [x, h, r] of [
      [-7, 24, 0.12],
      [0, 31, -0.03],
      [8, 22, -0.14],
    ]) {
      P(n, Cyl, '#5aa08e', x, h * 0.6, 0, 1.5, h * 0.6, 1.5, { rot: [0, 0, r], sway: 0.09, o: 0.5 });
      P(n, Ball, '#c08a62', x - r * h * 0.6, h * 1.3, 0, 3.6, 8, 3.6, { rot: [0, 0, r], sway: 0.09 });
    }
    for (const s of [-1, 1])
      P(n, Blade, '#63b39c', s * 5, 15, 3, 2.6, 16, 2, { rot: [0, 0, -s * 0.3], sway: 0.1, o: 0.6 });
    return n;
  };
  mk.pool = () => {
    const n = new Node();
    P(n, Cyl, '#5b6f86', 0, -3, 0, 66, 6.5, 40, { r: 4 });
    P(n, Cyl, '#3f9fb0', 0, 2.4, 0, 60, 2.4, 35, { r: 1.4, o: 0, e: 0.2, sp: 0.2, m: WAT });
    for (const [x, z, r] of [
      [-30, 10, 12],
      [26, -9, 14],
      [14, 18, 9],
    ]) {
      P(n, Cyl, '#5fae86', x, 6, z, r, 1.8, r * 0.82, { r: 1.6 });
    }
    const f = G(n, 26, 8, -9);
    petals(f, 6, 0, 7, 3.6, 0.8, '#ffc3dd', 0.4, 0, 2);
    P(f, Dot, '#ffe59a', 0, 4, 0, 2.6, 3, 2.6, { e: 0.8, o: 0 });
    return n;
  };
  mk.crystals = () => {
    const n = new Node();
    for (const [x, z, h, r, c] of [
      [0, 2, 36, 0.05, '#a58be8'],
      [-17, 4, 24, 0.38, '#8fa4f0'],
      [16, 3, 27, -0.34, '#cf9bf0'],
      [6, 13, 15, -0.12, '#a6e6ff'],
    ])
      P(n, Gem, c, x, h * 0.85, z, h * 0.3, h, h * 0.3, { r: 3, e: 0.32, rot: [0, 0, r], sp: 1 });
    P(n, Ball, '#7f7a9c', -1, 3, 5, 26, 7, 18);
    shine(n, '#b79cff', 130, 0.28, 0, 34, 0);
    return n;
  };
  mk.stone = () => {
    const n = new Node();
    P(n, Cyl, '#b6b0c4', 0, -1, 0, 22, 7, 14.5, { r: 4.5 });
    P(n, Cyl, '#cbc5d6', -3, 3.6, -2, 15, 3.2, 8.5, { r: 3, o: 0 });
    return n;
  };
  const FencePost = lathe(
    [
      [0, -1],
      [0.86, -1],
      [1, -0.94],
      [1, 0.7],
      ...[...Array(6)].map((_, i) => {
        const a = ((i + 1) * Math.PI) / 12;
        return [Math.cos(a), 0.7 + 0.3 * Math.sin(a)];
      }),
    ],
    18,
  );
  mk.fence = () => {
    const n = new Node();
    for (const x of [-19, 19]) P(n, FencePost, PALEW, x, 14, 0, 4.7, 16, 4.7, { r: 0 });
    for (const y of [11, 21]) P(n, Box, WOOD, 0, y, 0, 20, 2.7, 2.4, { r: 2 });
    return n;
  };
  mk.post = () => {
    const n = new Node();
    P(n, Hook, DARKW, 0, 36, 0, 24, 38, 20);
    P(n, Cyl, '#b6b0c4', 0, 3, 0, 8, 4, 8, { r: 3 });
    // a small ring joins the lantern's handle to the tip of the post
    P(n, Ring, DARKW, 21.6, 51.2, 0, 2.9, 4.4, 2.9, { rot: [0, 0, Math.PI / 2], o: 0.5 });
    const l = G(n, 21.6, 45.8, 0);
    lantern(l, 0.8);
    return n;
  };
  // --- quest decorations ---
  mk.garland = () => {
    const n = new Node();
    for (const s of [-1, 1]) P(n, Box, PALEW, s * 70, 38, 0, 4, 40, 4, { r: 3 });
    for (let i = 0; i < 9; i++) {
      const t = i / 4 - 1,
        x = t * 68,
        y = 74 - 22 * (1 - t * t);
      if (i < 8) {
        const t2 = (i + 1) / 4 - 1,
          x2 = t2 * 68,
          y2 = 74 - 22 * (1 - t2 * t2);
        P(n, Cyl, DARKW, (x + x2) / 2, (y + y2) / 2, 0, 0.9, Math.hypot(x2 - x, y2 - y) / 2, 0.9, {
          rot: [0, 0, Math.atan2(x - x2, y2 - y)],
          o: 0.4,
        });
      }
      if (i && i < 8) {
        P(n, Star, ['#ffd98a', '#ffb0c8', '#a9e6ff'][i % 3], x, y - 7.4, 0.6, 7, 7, 2.6, { e: 0.9, r: 2 });
      }
    }
    shine(n, '#ffd98a', 150, 0.3, 0, 50, 4);
    return n;
  };
  mk.shroomring = () => {
    const n = new Node();
    for (let i = 0; i < 9; i++) {
      const a = (i * TAU) / 9,
        k = 0.75 + (i % 3) * 0.18,
        x = Math.cos(a) * 42,
        z = Math.sin(a) * 28;
      P(n, Cyl, '#f3e6d2', x, 7 * k, z, 3.8 * k, 8 * k, 3.8 * k, { r: 2 });
      P(n, Cap, ['#8fe8d0', '#ffb0c8', '#c6a8ff'][i % 3], x, 19 * k, z, 12 * k, 8 * k, 12 * k, {
        r: 2.4,
        e: 0.5,
      });
    }
    shine(n, '#8fe8d0', 170, 0.32, 0, 14, 0);
    return n;
  };
  mk.bench = () => {
    const n = new Node();
    for (const s of [-1, 1]) {
      P(n, Box, DARKW, s * 32, 9.5, 0, 4, 10, 11, { r: 3 });
      P(n, Box, DARKW, s * 29, 33, -13.6, 3, 16.5, 2.4, { r: 1.8 }); // holds up the back
    }
    P(n, Box, PALEW, 0, 20, 0, 42, 3.6, 13, { r: 3 });
    for (const y of [33, 44]) P(n, Box, PALEW, 0, y, -11, 42, 4, 3, { r: 2.6 });
    P(n, Ball, '#ffb7a8', -20, 30, -1, 11, 9.5, 6);
    P(n, Ball, '#b7c9ff', 20, 30, -1, 11, 9.5, 6);
    P(n, Heart, '#ff8f8f', -20, 30, 6, 4.4, 4.4, 1.6, { r: 1.2, o: 0.4 });
    return n;
  };
  mk.crystallamp = () => {
    const n = new Node();
    P(n, Cyl, '#8c86a6', 0, 4, 0, 14, 5, 14, { r: 3 });
    P(n, Cyl, '#a59fc0', 0, 26, 0, 4.4, 22, 4.4, { r: 3 });
    P(n, Cyl, '#8c86a6', 0, 48, 0, 10, 3, 10, { r: 2.4 });
    P(n, Gem, '#c9b0ff', 0, 70, 0, 11, 21, 11, { r: 3, e: 0.9, sp: 1 });
    for (const s of [-1, 1])
      P(n, Gem, '#a6e6ff', s * 10, 58, 3, 4.5, 10, 4.5, { r: 2, e: 0.8, rot: [0, 0, -s * 0.4] });
    shine(n, '#c0a2ff', 170, 0.55, 0, 68, 0);
    return n;
  };
  mk.chimes = () => {
    const n = new Node();
    P(n, Hook, DARKW, 0, 42, 0, 30, 44, 24);
    P(n, Cyl, '#b6b0c4', 0, 3, 0, 9, 4, 9, { r: 3 });
    n.bells = G(n, 27, 62, 0);
    P(n.bells, Cyl, PALEW, 0, 0, 0, 13, 2.4, 13, { r: 2 });
    for (let i = 0; i < 5; i++) {
      const a = (i * TAU) / 5;
      P(n.bells, Cyl, '#f3e6d2', Math.cos(a) * 9, -3.8, Math.sin(a) * 9, 0.5, 2.6, 0.5, { o: 0.3 });
      P(
        n.bells,
        Cyl,
        ['#a9e6ff', '#ffd98a', '#ffb0c8', '#c6a8ff', '#a6f2d6'][i],
        Math.cos(a) * 9,
        -14 - i * 1.6,
        Math.sin(a) * 9,
        1.8,
        9 + i * 1.6,
        1.8,
        { r: 1.4, e: 0.35, sp: 1, o: 0.6 },
      );
    }
    P(n.bells, Cyl, '#f3e6d2', -2, -14, 0, 0.5, 13, 0.5, { o: 0.3 });
    P(n.bells, Moonlet, GOLD, -2, -32, 0, 8, 8, 7, { e: 0.6 });
    return n;
  };
  mk.fountain = () => {
    const n = new Node();
    P(n, Cyl, '#a9a3b8', 0, 9, 0, 46, 10, 38, { r: 6 });
    P(n, Cyl, '#5cc3d2', 0, 17, 0, 39, 3.4, 31, { r: 1.6, o: 0, e: 0.2, sp: 0.2, m: WAT });
    P(n, Cyl, '#bdb7ca', 0, 30, 0, 8, 18, 8, { r: 4 });
    P(n, Cyl, '#c9c3d4', 0, 48, 0, 23, 4.6, 20, { r: 4 });
    P(n, Cyl, '#7fdce4', 0, 52, 0, 18.5, 2.2, 15.5, { r: 1.2, o: 0, e: 0.25, sp: 0.2, m: WAT });
    P(n, Moonlet, '#ffe59a', -4, 73, 0, 21, 21, 18, { e: 0.75, rot: [0, 0, 0.35] });
    P(n, Cyl, '#c9c3d4', 0, 55.5, 0, 5.4, 4.4, 5.4, { r: 2.4 }); // the moon's stand
    for (let i = 0; i < 6; i++) {
      const a = (i * TAU) / 6;
      P(n, Ball, '#c8f6ff', Math.cos(a) * 24, 34, Math.sin(a) * 20.6, 2.8, 16.5, 2.8, {
        a: 0.65,
        o: 0,
        e: 0.5,
      });
    }
    shine(n, '#ffe08a', 150, 0.45, 0, 76, 0);
    return n;
  };
  mk.arch = () => {
    const n = new Node();
    P(n, ArchTop, PALEW, 0, 46, 0, 48, 48, 48, {});
    for (const s of [-1, 1]) P(n, Box, PALEW, s * 48, 23, 0, 4, 25, 4, { r: 3 });
    for (let i = 0; i < 17; i++) {
      const a = (Math.PI * i) / 16,
        x = Math.cos(a) * 48,
        y = 46 + Math.sin(a) * 48;
      P(n, Ball, '#6fa58c', x, y, 0, 8, 7.4, 9.4, { sway: 0.01 }); // wraps right round the wood
      // flowers take turns between the front and the back
      if (i && i < 16)
        P(n, Ball, ['#ffb0c8', '#fff0c4', '#c6a8ff'][i % 3], x * 1.02, y + 2, i % 2 ? 8.6 : -8.6, 5, 5, 3.6, {
          e: 0.3,
          sway: 0.01,
        });
    }
    for (const s of [-1, 1]) for (const y of [10, 26, 40]) P(n, Ball, '#6fa58c', s * 48, y, 0, 7.5, 8.6, 9);
    return n;
  };
  mk.frog = () => {
    const n = new Node(),
      f = '#8cc58e';
    P(n, Cyl, '#b6b0c4', 0, 5, 0, 27, 6, 21, { r: 4 });
    P(n, Ball, f, 0, 24, 0, 20, 16, 17);
    P(n, Ball, '#e8f2cf', 0, 20, 8, 14, 11, 11, { o: 0 });
    P(n, Ball, f, 0, 41, 2, 19, 13.5, 16);
    for (const s of [-1, 1]) {
      P(n, Ball, f, s * 10.5, 53, 4, 7, 7, 7);
      P(n, Ball, f, s * 17, 14, 8, 8, 6, 10);
      P(n, Ball, f, s * 9, 12, 16, 6, 3.4, 7);
    }
    n.eyes = mkface(n, 54, 10, 10.5, 3.1, { cheek: 0 });
    P(n, Smile, INKY, 0, 43, 15.6, 7.5, 5, 6, { o: 0 });
    blush(n, [0, 41, 2], [19, 13.5, 16], 12.6, 38, 3.4, 2.2);
    // the crown rests on his head, just behind his eyes
    P(n, Cyl, GOLD, 0, 56.8, -3.4, 8, 3.8, 7, { r: 1.8, e: 0.35, sp: 1 });
    for (const a of [-1, 0, 1]) P(n, Ball, GOLD, a * 5.6, 62.6, -1.4, 2.4, 3.4, 2.4, { e: 0.4 });
    return n;
  };

  // --- gallery list: maker, name, note ---
  const MODELS = [
    ['luna', 'Luna', 'You! A little lantern gardener with a leaf sprout.'],
    ['owl', 'Hoots', 'The Owl Merchant. Sells seeds and buys Glow Dust.'],
    ['cat', 'Nimbus', 'The Cat Architect. Upgrades the cottage from its roof.'],
    ['fly', 'Pip', 'The Firefly Guide. Floats beside Luna and gives tips.'],
    ['cottage', 'Cottage', 'Luna’s home, with an arched glowing window.'],
    ['hearth', 'Cozy Hearth', 'Upgrade 1. Brighter lantern and warm windows.'],
    ['shed', 'Storage Shed', 'Upgrade 2. +2 Glow Dust from every harvest.'],
    ['dome', 'Attic Observatory', 'Upgrade 3. +6 Glow Dust and a slower lantern.'],
    ['stall', 'Hoots’ stall', 'Where Hoots trades.'],
    ['board', 'Task board', 'Holds three Nightly Tasks.'],
    ['seed', 'Planted seed', 'Stage 1 of every crop.'],
    ['sprout', 'Sprout', 'Stage 2 of every crop.'],
    ...CROPS.map((c, i) => [
      'crop' + i,
      c.n,
      c.moon === undefined
        ? ['Moonlit Meadow', 'Bioluminescent Marsh', 'Crystal Cavern'][c.z] + ' crop.'
        : ['New Moon', 'Crescent Moon', 'Half Moon', 'Full Moon'][c.moon] + ' rare crop.',
    ]),
    ['bed', 'Log bed', 'Where crops grow, in a frame of honey-brown logs.'],
    ['tree', 'Meadow tree', 'Moonlit Meadow scenery.'],
    ['willow', 'Glow willow', 'Bioluminescent Marsh scenery.'],
    ['pine', 'Star pine', 'Crystal Cavern scenery.'],
    ['grass', 'Grass tuft', 'Sways in the wind.'],
    ['flower', 'Wildflower', 'Sways in the wind.'],
    ['mushroom', 'Mushrooms', 'Meadow scenery.'],
    ['reeds', 'Reeds', 'Marsh scenery.'],
    ['pool', 'Lily pool', 'Marsh scenery.'],
    ['crystals', 'Crystal cluster', 'Cavern scenery.'],
    ['stone', 'Stepping stone', 'Path scenery.'],
    ['fence', 'Garden fence', 'Meadow scenery.'],
    ['woodpile', 'Woodpile', 'Appears with the Cozy Hearth.'],
    ['post', 'Lantern post', 'Lights the paths.'],
    ['garland', 'Star garland', 'Task reward decoration.'],
    ['bench', 'Cozy bench', 'Task reward decoration.'],
    ['shroomring', 'Mushroom ring', 'Task reward decoration.'],
    ['arch', 'Flower arch', 'Task reward decoration.'],
    ['chimes', 'Wind chimes', 'Task reward decoration.'],
    ['crystallamp', 'Crystal lamp', 'Task reward decoration.'],
    ['fountain', 'Moon fountain', 'Task reward decoration.'],
    ['frog', 'Lucky frog', 'Task reward decoration.'],
  ];
  return mk;
}

/* ===== Showing one model on its own: icons, pictures and the gallery turntable ===== */
// small idle movements, shared by the garden and the gallery
const shutEyes = (n, s) => {
  for (const e of n.eyes) e.s[1] = s ? 0.12 : 1;
};

const idle = {
  luna(n, T) {
    shutEyes(n, T % 4 < 0.14);
    const q = Math.sin(T * 2.2) * 0.02;
    n.body.s = [1 - q, 1 + q, 1 - q];
    n.lan.r = [Math.sin(T * 2.1) * 0.08, 0, Math.sin(T * 1.7) * 0.09];
  },
  owl(n, T) {
    shutEyes(n, (T + 1.3) % 3.7 < 0.16);
    n.wings.forEach((w, i) => (w.r[2] = (i ? 1 : -1) * Math.max(0, Math.sin(T * 0.9)) * 0.1));
    if (n.head) n.head.r = [0, Math.sin(T * 0.6) * 0.22, Math.sin(T * 0.43) * 0.12];
  },
  cat(n, T) {
    shutEyes(n, (T + 2.1) % 5 < 0.2);
    n.tail.r = [0, Math.sin(T * 1.3) * 0.3, -0.12 + Math.sin(T * 1.9) * 0.2];
    n.head.r = [0, Math.sin(T * 0.5) * 0.16, Math.sin(T * 0.8) * 0.05];
    if (n.bell) n.bell.r[2] = Math.sin(T * 2.4) * 0.12;
  },
  fly(n, T) {
    shutEyes(n, (T + 0.6) % 3.1 < 0.12);
    n.wings.forEach((w, i) => (w.r[0] = Math.sin(T * 28) * 0.45 * (i ? 1 : -1)));
  },
  chimes(n, T) {
    n.bells.r = [Math.sin(T * 1.4) * 0.1, 0, Math.sin(T * 1.8) * 0.12];
  },
  frog(n, T) {
    shutEyes(n, (T + 0.9) % 4.3 < 0.15);
  },
};

// measure a model so the gallery can frame it
function bounds(n) {
  const lo = [1e9, 1e9, 1e9],
    hi = [-1e9, -1e9, -1e9],
    o = [];
  o.gl = [];
  walkTree(n, ID, o);
  let flatR = 0;
  for (const [, a] of o) {
    const e = [0, 1, 2].map(
      (i) => Math.abs(a[i] * a[16]) + Math.abs(a[4 + i] * a[17]) + Math.abs(a[8 + i] * a[18]),
    );
    for (let i = 0; i < 3; i++) {
      lo[i] = Math.min(lo[i], a[12 + i] - e[i]);
      hi[i] = Math.max(hi[i], a[12 + i] + e[i]);
    }
  }
  const c = lo.map((v, i) => (v + hi[i]) / 2);
  for (const [, a] of o)
    flatR = Math.max(
      flatR,
      Math.hypot(a[12] - c[0], a[14] - c[2]) +
        Math.min(
          Math.hypot(a[0] * a[16], a[8] * a[18]),
          Math.hypot(a[2] * a[16], a[10] * a[18]) + Math.abs(a[8] * a[18]),
        ),
    );
  return { c, lo, hi, flatR, r: Math.hypot(...lo.map((v, i) => hi[i] - v)) / 2 };
}

// Which look the garden uses. Every model is the original one unless its name is in this list,
// for example const DETAILED=['fountain','stall'];
const DETAILED = ['fly'],
  detailMk = { ...mk },
  plainMk = classicModels();

for (const k in mk) if (plainMk[k] && !DETAILED.includes(k)) mk[k] = plainMk[k];

for (const k of ['seed', 'sprout']) {
  const f = mk[k];
  mk[k] = (i = 0) => (i < FIRST_HYB ? f(i) : detailMk[k](i));
}

const shown = {};

const getModel = (k, old) => {
  const id = (old ? 'old-' : '') + k;
  return (
    shown[id] ||
    (shown[id] = (() => {
      const n = (old ? (DETAILED.includes(k) ? plainMk : detailMk) : mk)[k]();
      n.b = bounds(n);
      return n;
    })())
  );
};

// mood lighting for each biome: sky, ground bounce, moon, warm key light, accent glow, page colours
const MOODS = [
  {
    n: 'Moonlit Meadow',
    sky: [0.4, 0.56, 0.62],
    gnd: [0.26, 0.27, 0.26],
    moon: [0.62, 0.66, 0.62],
    key: [1, 0.72, 0.42],
    acc: '#9ff0c0',
    c1: '#4f8f86',
    c2: '#233f56',
    c3: '#172540',
  },
  {
    n: 'Bioluminescent Marsh',
    sky: [0.3, 0.58, 0.68],
    gnd: [0.16, 0.3, 0.34],
    moon: [0.46, 0.68, 0.72],
    key: [0.5, 1, 0.82],
    acc: '#72ffc4',
    c1: '#2f8f96',
    c2: '#17455e',
    c3: '#0f2540',
  },
  {
    n: 'Crystal Cavern',
    sky: [0.54, 0.46, 0.86],
    gnd: [0.3, 0.2, 0.4],
    moon: [0.68, 0.58, 0.82],
    key: [1, 0.62, 0.92],
    acc: '#d9a2ff',
    c1: '#7d62b8',
    c2: '#3a2c6b',
    c3: '#1f1a45',
  },
  {
    n: 'Cottage glow',
    sky: [0.52, 0.48, 0.66],
    gnd: [0.38, 0.26, 0.26],
    moon: [0.72, 0.64, 0.6],
    key: [1, 0.62, 0.32],
    acc: '#ffc27a',
    c1: '#94688a',
    c2: '#463563',
    c3: '#231d47',
  },
  {
    n: 'Moonlight',
    sky: [0.5, 0.56, 0.86],
    gnd: [0.24, 0.24, 0.4],
    moon: [0.82, 0.84, 0.98],
    key: [0.8, 0.85, 1],
    acc: '#c9d8ff',
    c1: '#6f7fc0',
    c2: '#303a75',
    c3: '#1a1d48',
  },
];

const tables = {},
  TabC = lathe(CP, 80, 0.5),
  TabR = torus(0.045, 80, 8);

function turntable(m) {
  if (tables[m]) return tables[m];
  const n = new Node(),
    c = MOODS[m].acc;
  P(n, TabC, '#3a3263', 0, -0.075, 0, 1, 0.06, 1, { r: 0.05, sp: 0.7, m: 0, o: 0.018 });
  P(n, TabC, '#4c4380', 0, -0.03, 0, 0.93, 0.035, 0.93, { r: 0.03, o: 0, sp: 0.6 });
  P(n, TabR, BRASS, 0, -0.012, 0, 0.985, 0.6, 0.985, { m: MET, e: 0.15, o: 0, sp: 0.95 });
  n.ring = G(n, 0, 0.006, 0);
  P(n.ring, TabR, c, 0, 0, 0, 0.84, 0.13, 0.84, { e: 0.62, o: 0 });
  for (let i = 0; i < 12; i++) {
    const a = (i * TAU) / 12;
    P(
      n.ring,
      i % 3 ? Dot : Star,
      i % 3 ? c : GOLD,
      Math.sin(a) * 0.9,
      i % 3 ? 0.004 : 0.012,
      Math.cos(a) * 0.9,
      i % 3 ? 0.016 : 0.034,
      i % 3 ? 0.01 : 0.034,
      i % 3 ? 0.016 : 0.01,
      { e: 1.1, o: 0, r: 0.004, rot: i % 3 ? undefined : [-1.57, 0, a] },
    );
    if (i % 3 === 0) shine(n.ring, c, 0.42, 0.3, Math.sin(a) * 0.9, 0.03, Math.cos(a) * 0.9);
  }
  return (tables[m] = n);
}

// Draw a single model on its own. o: yaw and pitch (camera), spin (turntable), zoom, mood, stage, old
function drawModel(key, w, h, time, back, o = {}) {
  const n = getModel(key, o.old),
    b = n.b,
    wrap = new Node(),
    m = MOODS[o.mood ?? 3],
    st = o.stage;
  idle[key]?.(n, time);
  n.p = [-b.c[0], st ? -b.lo[1] : 0, -b.c[2]];
  wrap.r = [0, o.spin || 0, 0];
  wrap.k = [n];
  const R = Math.max(b.flatR * 1.13, b.r * 0.62),
    cy = st ? (b.hi[1] - b.lo[1]) / 2 : b.c[1],
    fr = st ? Math.hypot(R, (b.hi[1] - b.lo[1]) / 2) * 1.0 : b.r,
    dist = (((fr / Math.sin(0.3)) * (st ? 0.98 : 1.02)) / (o.zoom || 1)) * Math.max(1, h / w),
    yaw = o.yaw || 0,
    pit = o.pitch ?? 0.37,
    t = [0, cy * (st ? 0.94 : 1), 0],
    eye = [
      Math.sin(yaw) * Math.cos(pit) * dist,
      t[1] + Math.sin(pit) * dist,
      Math.cos(yaw) * Math.cos(pit) * dist,
    ],
    view = look(eye, t);
  walkTree(wrap, ID);
  for (let i = 0; i < sprN; i++) sprA[i * 8 + 3] = Math.min(sprA[i * 8 + 3], b.r * 1.75);
  if (st) {
    const tb = turntable(o.mood ?? 3);
    tb.s = [R, R, R];
    tb.r[1] = o.spin || 0;
    tb.ring.r[1] = time * 0.22;
    const before = sprN;
    walkTree(tb, ID);
    for (let i = before; i < sprN; i++) sprA[i * 8 + 3] *= R;
    const a = C(m.acc);
    for (let i = 0; i < 22; i++) {
      const q = i * 2.399 + time * 0.05 * (1 + (i % 3)),
        k = (i * 0.137 + time * 0.022 * (1 + (i % 4) * 0.3)) % 1,
        d = R * (0.55 + 0.75 * ((i * 0.618) % 1));
      spr(
        Math.sin(q) * d,
        k * fr * 2.1,
        Math.cos(q) * d,
        fr * (0.03 + 0.03 * (i % 3)),
        a[0],
        a[1],
        a[2],
        0.75 * Math.sin(Math.PI * k) * (0.5 + 0.5 * Math.sin(time * 1.7 + i)),
      );
    }
  }
  const s = st ? 1 : 1.12,
    vp = mul(M4(), persp(0.6, w / h, dist * 0.1, dist * 4), view);
  if (o.lift) for (let i = 0; i < 4; i++) vp[i * 4 + 1] += o.lift * vp[i * 4 + 3];
  render(
    {
      eye,
      focus: t,
      view,
      vp,
      sky: m.sky.map((v) => v * s),
      gnd: m.gnd,
      moon: m.moon,
      fog: [0, 0, 0],
      fogR: [1e5, 2e5],
      time,
      ink: clamp(b.r * 0.017, 0.28, 1.6),
      lights: [
        [b.r * 1.6, t[1] + b.r, b.r * 1.4, b.r * 5, m.key, 0.42, 1],
        [-b.r * 1.5, t[1] + b.r * 0.6, -b.r * 1.6, b.r * 4.6, C(m.acc), st ? 0.55 : 0.2, 1],
      ],
      glow: st ? 0.9 : 0.75,
      sd: st ? fr * 5 : 0,
      shadow: fr * 1.7,
      back,
    },
    w,
    h,
  );
  n.p = [0, 0, 0];
}

function snap(key, size = 160, yaw = -0.35, old) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const s = size * 2,
    W = glc.width,
    H = glc.height;
  if (W < s || H < s) {
    glc.width = Math.max(W, s);
    glc.height = Math.max(H, s);
  }
  // menu icons are kept for good, so they always use the original look
  const was = story;
  story = false;
  drawModel(key, s, s, 2, null, { yaw: -yaw, old });
  story = was;
  const x = c.getContext('2d');
  x.imageSmoothingQuality = 'high';
  x.drawImage(glc, 0, glc.height - s, s, s, 0, 0, size, size);
  if (glc.width !== W || glc.height !== H) {
    glc.width = W;
    glc.height = H;
  }
  return c;
}

mk.fragment = () => {
  const n = new Node();
  P(n, Star, '#ffe08a', 0, 17, 0, 12, 12, 4.4, { r: 2.6, e: 0.8, sp: 0.9 });
  P(n, Star, '#fffbe6', 0, 17, 3.6, 6, 6, 1.6, { r: 1.2, e: 1.2, o: 0 });
  const h = G(n, 0, 17, 0, [0.42, 0, 0.28]);
  P(h, RingT, '#c9b8ff', 0, 0, 0, 17, 26, 17, { e: 0.9, o: 0.4 });
  for (const [x, z, s] of [
    [-7, 1, 3.4],
    [7, 1.4, 3],
    [0, 2.4, 2.8],
  ])
    P(n, Gem, '#bfe6ff', x, x ? 6 : 8.6, z, s * 0.7, s * 1.6, s * 0.7, { e: 0.7, r: 0.6, o: 0.6 });
  shine(n, '#ffe08a', 95, 0.55, 0, 17, 0);
  return n;
};

MODELS.push(['fragment', 'Star Fragment', 'Lands during a Meteor Shower.', 4]);

/* ===== The story: the Great Lantern, Waylights, pond beds, Moonshards, essences and sky lanterns ===== */
// The Great Lantern is built in stages. game.js switches frame, heart, flame and ruin on and off
mk.beacon = () => {
  const n = new Node();
  P(n, Cyl, '#8f88a6', 0, 4, 0, 48, 6, 40, { r: 4 });
  P(n, Cyl, '#a9a3b8', 0, 13, 0, 37, 6, 31, { r: 4 });
  P(n, Cyl, '#bdb7ca', 0, 26, 0, 18, 12, 15, { r: 4 });
  P(n, Box, '#c9c3d4', 0, 39, 0, 26, 3.8, 20, { r: 3 }); // wide enough for all four posts
  n.gems = [-26, 0, 26].map((x, i) =>
    P(n, Gem, ['#a9c8ff', '#72ffc4', '#d9a2ff'][i], x, 24, 27 - Math.abs(x) * 0.22, 4.4, 8, 4.4, {
      r: 0.8,
      e: 0.9,
      o: 0.8,
    }),
  );
  n.ruin = G(n);
  for (const [x, z, h, r] of [
    [-19, -8, 15, 0.12],
    [18, -9, 9, -0.2],
    [20, 9, 6, 0.1],
  ])
    P(n.ruin, Box, '#9a7f6c', x, 41 + h, z, 3.4, h, 3.4, { r: 1.6, rot: [0, 0, r] });
  P(n.ruin, Ball, '#ffb870', 0, 47, 0, 5, 5.4, 5, { e: 0.7, o: 0.6 });
  shine(n.ruin, '#ffb45c', 70, 0.4, 0, 48, 0);
  n.frame = G(n);
  for (const [x, z] of [
    [-19, -13],
    [19, -13],
    [-19, 13],
    [19, 13],
  ]) {
    P(n.frame, Box, '#c98a50', x, 80, z, 2.8, 42, 2.8, { r: 1.6 });
    P(n.frame, Gem, '#d6e4ff', x, 128, z, 3.6, 7.4, 3.6, { r: 0.7, e: 0.8, o: 0.7 });
  }
  P(n.frame, Box, '#d9a066', 0, 121, 0, 25, 3, 19, { r: 2 });
  P(n.frame, Cone, '#b7744f', 0, 134, 0, 28, 13, 22, { r: 4 });
  P(n.frame, Cone, '#d98f5f', 0, 148, 0, 14, 10, 11, { r: 3 });
  P(n.frame, Star, '#ffe08a', 0, 164.5, 0, 11, 11, 3.6, { r: 2.4, e: 1, sp: 0.9 });
  n.heart = G(n, 0, 44, 0);
  for (let i = 0; i < 10; i++) {
    const a = (i * TAU) / 10,
      l = G(n.heart, Math.sin(a) * 4, 0, Math.cos(a) * 4, [0, a, 0]),
      t = G(l, 0, 0, 0, [i % 2 ? 1.05 : 0.6, 0, 0]);
    P(t, Ball, ['#8ff5ff', '#ffe59a', '#9dffc9', '#c9a2ff', '#ffb0d2'][i % 5], 0, 10, 0, 5, 11, 2.6, {
      e: 0.6,
      o: 0.7,
    });
  }
  n.flame = G(n, 0, 82, 0);
  P(n.flame, Ball, '#ffcf6a', 0, 0, 0, 13, 17, 12, { e: 1.2, o: 0.4 });
  P(n.flame, Ball, '#fff6d2', 0, -2, 7, 7, 10, 7, { e: 1.6, o: 0 });
  shine(n.flame, '#ffc46b', 270, 0.5);
  shine(n.flame, '#fff0c0', 90, 0.45);
  return n;
};

idle.beacon = (n, T) => {
  n.flame.p[1] = 82 + Math.sin(T * 1.8) * 2.4;
  n.flame.s[1] = 1 + Math.sin(T * 5.3) * 0.05;
  n.heart.r[1] = T * 0.25;
};

// a small stone lantern beside each wall of mist. It lights up when the way is open
mk.waylight = () => {
  const n = new Node();
  P(n, Cyl, '#8f88a6', 0, 3, 0, 15, 4, 13, { r: 3 });
  P(n, Box, '#a9a3b8', 0, 22, 0, 6.4, 17, 6.4, { r: 3 });
  P(n, Box, '#bdb7ca', 0, 41, 0, 11.4, 3, 11.4, { r: 2 });
  for (const x of [-8, 8]) P(n, Box, '#a9a3b8', x, 53, 0, 1.9, 10, 7, { r: 1.4 });
  P(n, Cone, '#7f789a', 0, 70, 0, 16, 8, 15, { r: 3 });
  n.cold = G(n);
  P(n.cold, Ball, '#7f8fc4', 0, 52, 0, 4.6, 6, 4.6, { e: 0.25, o: 0.5 });
  n.lit = G(n);
  P(n.lit, Ball, '#ffe6a0', 0, 52, 0, 5.6, 7.4, 5.6, { e: 1.5, o: 0.4 });
  shine(n.lit, '#ffc46b', 130, 0.7, 0, 53, 0);
  return n;
};

// a floating garden bed for ponds
mk.pond = () => {
  const n = new Node();
  P(n, Cyl, '#4f9d80', 0, 5.6, 0, 25, 2.2, 21, { r: 2 });
  P(n, Cyl, '#7fcfa2', 0, 7.2, 0, 21, 1.6, 17.5, { r: 1.4, o: 0 });
  P(n, Cyl, '#7a4f63', 0, 8.8, 0, 16, 2, 13, { r: 1.8, o: 0.6 });
  for (let i = 0; i < 5; i++) {
    const a = i * 1.257 + 0.4;
    P(n, Ball, '#ffc3dd', Math.sin(a) * 21, 10, Math.cos(a) * 17.5, 2.6, 2.4, 2.6, { e: 0.35, o: 0.5 });
  }
  return n;
};

mk.moonshard = () => {
  const n = new Node();
  for (const [x, z, h, r, c] of [
    [0, 0, 13, 0, '#b9d2ff'],
    [-7, 3, 8, 0.4, '#8fb4ff'],
    [7, 3, 9, -0.36, '#c0a8ff'],
  ]) {
    const q = G(n, x, 0, z, [0, 0, r]);
    P(q, Gem, c, 0, h * 0.9, 0, h * 0.34, h, h * 0.34, { r: 0.7, e: 0.3, sp: 0.95, o: 0.8 });
  }
  P(n, Ball, '#8f88b6', 0, 1.6, 1.4, 11.5, 3, 7); // one bed of rock for all three
  P(n, Star, '#ffffff', 0, 26.2, 0, 3.4, 3.4, 1.2, { e: 1.6, o: 0, r: 0.6 });
  shine(n, '#c4d8ff', 52, 0.7, 0, 20, 6);
  return n;
};

['#a9c8ff', '#72ffc4', '#d9a2ff'].forEach((c, i) => {
  mk['essence' + i] = () => {
    const n = new Node();
    P(n, Ball, c, 0, 17, 0, 9, 9, 9, { e: 0.8, sp: 0.9 });
    P(n, Ball, '#ffffff', -3, 20, 6.4, 2.6, 2.6, 1.6, { e: 1.2, o: 0 });
    const h = G(n, 0, 17, 0, [0.42, 0, 0.28]);
    P(h, RingT, '#ffe59a', 0, 0, 0, 15, 24, 15, { e: 0.9, o: 0.4 });
    shine(n, c, 80, 0.6, 0, 17, 0);
    return n;
  };
});

mk.skylantern = (i = 0) => {
  const n = new Node();
  P(n, Barrel, ['#ffcf8a', '#ffb9a0', '#ffe3a0', '#f7b7d2'][i % 4], 0, 0, 0, 11, 14, 11, {
    e: 0.95,
    o: 0.7,
    r: 4,
  });
  P(n, Cyl, '#a8623f', 0, -13, 0, 8, 1.6, 8, { r: 1, o: 0.6 });
  P(n, Ball, '#fff6d2', 0, -14.6, 0, 4.4, 4, 4.4, { e: 1.6, o: 0 });
  shine(n, '#ffb45c', 95, 0.7);
  return n;
};

MODELS.push(
  ['beacon', 'Great Lantern', 'Restored a little more in every act of the story.', 3],
  ['waylight', 'Waylight', 'Marks a path that is hidden by mist.', 4],
  ['pond', 'Pond bed', 'A floating bed. Crops grow 30% faster on water.', 1],
  ['moonshard', 'Moonshard', 'Grows on the outcrops of the Crystal Cavern.', 2],
  ['essence0', 'Full Moon essence', 'Gathered by harvesting under a Full Moon.', 4],
  ['skylantern', 'Sky lantern', 'Released at the Starlight Festival.', 3],
);

/* ===== Lantern Alchemy: the crafting table and the things you can make on it ===== */
const potion = (n, c, s = 1) => {
  const b = G(n);
  b.s = [s, s, s];
  P(b, Ball, c, 0, 10, 0, 10, 10, 9, { e: 0.55, sp: 0.95 });
  P(b, Ball, '#ffffff', -4, 13, 7.4, 2, 2.8, 1, { e: 0.7, o: 0 });
  P(b, Cyl, '#dfe9ff', 0, 21, 0, 4, 4, 4, { r: 1.2, e: 0.2 });
  P(b, Cyl, '#b5805a', 0, 26, 0, 4.4, 2.4, 4.4, { r: 1.2 });
  return b;
};

mk.alchemy = () => {
  const n = new Node();
  for (const [x, z] of [
    [-33, -11],
    [33, -11],
    [-33, 11],
    [33, 11],
  ])
    P(n, Box, '#8d6250', x, 15, z, 4.4, 15, 4.4, { r: 3 });
  P(n, Box, '#a3745a', 0, 12, 0, 33, 2.4, 11, { r: 2 });
  P(n, Box, '#c08a62', 0, 32, 0, 42, 4.4, 18, { r: 4 });
  P(n, Box, '#5b4a94', 0, 36.6, 2, 21, 1, 18.6, { r: 0.9, o: 0.6 });
  P(n, Box, '#5b4a94', 0, 30, 20.2, 21, 7, 1, { r: 0.9, o: 0.6 });
  P(n, Star, '#ffe08a', 0, 30, 21.6, 4.6, 4.6, 1, { r: 0.8, e: 0.6, o: 0 });
  // the little cauldron
  P(n, Ball, '#4b4672', 0, 47, 0, 14, 11, 13, { sp: 0.7 });
  P(n, Cyl, '#6a6396', 0, 55.5, 0, 13, 2.4, 12, { r: 2 });
  n.brew = P(n, Cyl, '#8ff5d6', 0, 57.4, 0, 10.6, 1.6, 9.8, { r: 1.2, e: 0.9, o: 0 });
  n.bub = [0, 1, 2].map((i) =>
    P(n, Ball, '#c9ffee', [-4, 4, 0][i], 60, [2, -2, 4][i], 2.4 - i * 0.3, 2.4, 2.4, { e: 0.9, o: 0.4 }),
  );
  // bottles, a book and a hanging lantern
  for (const [x, z, c, s] of [
    [-27, 6, '#ff9fc4', 0.62],
    [-33, -6, '#8fb4ff', 0.78],
    [22, -8, '#ffd27a', 0.6],
  ]) {
    const b = potion(n, c, s);
    b.p = [x, 36, z];
  }
  const k = G(n, 27, 38, 7, [0.12, -0.3, 0]);
  P(k, Box, '#8c5a78', 0, 0, 0, 10.4, 1.2, 7.4, { r: 1 });
  for (const s of [-1, 1])
    P(k, Box, '#fff1d2', s * 4.7, 1.8, 0, 4.5, 1, 6.2, { r: 0.8, o: 0.4, rot: [0, 0, s * 0.12] });
  P(n, Box, '#8d6250', 39, 58, -13, 2.4, 26, 2.4, { r: 1.6 });
  P(n, Box, '#8d6250', 32, 83, -13, 9, 2.2, 2.2, { r: 1.6 });
  P(n, Ball, '#ffe6a0', 25, 71, -13, 5.4, 6.4, 5.4, { e: 1.3, o: 0.6 });
  P(n, Cone, '#c98a50', 25, 80, -13, 7, 3.6, 7, { r: 1.4 });
  shine(n, '#ffc46b', 80, 0.5, 25, 71, -10);
  shine(n, '#8ff5d6', 70, 0.4, 0, 62, 6);
  return n;
};

idle.alchemy = (n, T) => {
  n.bub.forEach((b, i) => {
    const a = (T * 0.55 + i / 3) % 1;
    b.p[1] = 57 + a * 17;
    const s = Math.max(0.01, Math.sin(Math.PI * a));
    b.s = [s, s, s];
  });
  n.brew.g.e = 0.85 + Math.sin(T * 2.6) * 0.15;
};

const oilJar = (c, f) => {
  const n = new Node();
  P(n, Cyl, c, 0, 11, 0, 11, 11, 10, { r: 5, e: 0.4, sp: 0.95 });
  P(n, Cyl, '#c98a50', 0, 23.5, 0, 8.6, 2.6, 8, { r: 1.6, sp: 0.7 });
  P(n, Star, '#fff6dc', 0, 11, 9.6, 5, 5, 1.6, { r: 0.8, e: 0.6, o: 0 });
  P(n, Cyl, '#fff1d2', 0, 28, 0, 1.6, 3, 1.6, { r: 0.8, o: 0.5, e: 0.8 });
  P(n, Ball, f, 0, 35, 0, 4, 6, 4, { e: 1.2, o: 0.4 });
  shine(n, f, 60, 0.5, 0, 34, 0);
  return n;
};

for (const [k, c] of [
  ['dewdrop', '#7fe6f5'],
  ['glimmer', '#ffcf6a'],
  ['moonessence', '#cfd8ff'],
])
  mk[k] = () => {
    const n = new Node();
    potion(n, c, 1.2);
    if (k === 'moonessence') P(n, Moonlet, '#fff3c4', 0, 12.4, 10.8, 5, 5, 2, { e: 0.9, o: 0, r: 0.6 });
    shine(n, c, 72, 0.45, 0, 13, 0);
    return n;
  };

// the little picture for Glow Dust on cards
mk.dust = () => {
  const n = new Node();
  P(n, Star, '#ffd76a', 0, 12, 0, 12, 12, 4, { r: 2.6, e: 0.5, sp: 0.9 });
  P(n, Star, '#fff6d2', 0, 12, 3.6, 5, 5, 1.4, { r: 1, e: 1, o: 0 });
  return n;
};

mk.starlight = () => oilJar('#a98af0', '#fff3c4');

mk.evergleam = () => oilJar('#62bd96', '#c9ffb0');

mk.pipoil = () => oilJar('#f0a95a', '#ffe06a');

mk.dreamtea = () => {
  const n = new Node();
  P(n, Cyl, '#8c78c8', 0, 2, 0, 19, 2, 17, { r: 1.6 });
  P(n, Cyl, '#c9b8ff', 0, 12, 0, 12.4, 8.6, 11.6, { r: 5 });
  P(n, Cyl, '#ffb7cf', 0, 19.6, 0, 10, 1.6, 9.2, { r: 1.2, e: 0.5, o: 0 });
  P(n, RingF, '#c9b8ff', 13.6, 12, 0, 5, 5.6, 5.4, { rot: [Math.PI / 2, 0, 0], o: 0.8 }); // joined top and bottom
  P(n, Star, '#ffe08a', 0, 12, 11.8, 4, 4, 1, { r: 0.8, e: 0.6, o: 0 });
  for (const [x, y, s] of [
    [-3, 27, 2.6],
    [3, 32, 2],
  ])
    P(n, Ball, '#ffffff', x, y, 0, s, s * 1.5, s, { a: 0.6, e: 0.5, o: 0 });
  shine(n, '#ffb7cf', 60, 0.4, 0, 20, 0);
  return n;
};

mk.posy = () => {
  const n = new Node();
  P(n, Cone, '#fff1d2', 0, 12, 0, 11, 13, 10, { r: 2, rot: [Math.PI, 0, 0] });
  // the ribbon goes all the way round and ties in a bow
  P(n, Cyl, '#ff93b5', 0, 12, 0, 7.1, 2, 6.5, { r: 1 });
  for (const s of [-1, 1])
    P(n, Ball, '#ff93b5', s * 3.3, 12.4, 7, 3.2, 2.2, 1.5, { rot: [0, 0, s * 0.3], o: 0.6 });
  P(n, Ball, '#ffb3cc', 0, 12, 7.8, 1.5, 1.5, 1.3, { o: 0.5 });
  for (const [x, y, z, c] of [
    [-8, 27, 0, '#a9c8ff'],
    [8, 27, 0, '#c3a4f8'],
    [0, 32, -2, '#93a8fb'],
    [0, 25, 6, '#a9c8ff'],
  ]) {
    for (let i = 0; i < 6; i++) {
      const a = (i * TAU) / 6;
      P(n, Ball, c, x + Math.sin(a) * 4.4, y + Math.cos(a) * 4.4, z, 3.4, 3.4, 2, { e: 0.35, o: 0.6 });
    }
    P(n, Ball, '#fff1b0', x, y, z + 2, 2.4, 2.4, 1.6, { e: 0.9, o: 0 });
  }
  return n;
};

MODELS.push(
  ['alchemy', 'Alchemy table', 'Turns plants into elixirs, lantern oils and gifts.', 3],
  ['dewdrop', 'Dewdrop Elixir', 'Crops grow twice as fast for a minute.', 1],
  ['starlight', 'Starlight Oil', 'Makes Luna’s lantern shine further, for good.', 2],
  ['dreamtea', 'Dream Tea', 'The favourite gift of everyone in the Nightcrew.', 3],
);

/* ===== Spirit Critters, their homes and the Harvest Chest ===== */
mk.dewfrog = () => {
  const n = new Node(),
    f = '#8fd6b4';
  P(n, Ball, f, 0, 9, 0, 11, 9, 10);
  P(n, Ball, '#effbe0', 0, 7.6, 6.2, 6.9, 5.7, 5.3, { o: 0 });
  for (const s of [-1, 1]) {
    P(n, Ball, f, s * 6, 18, 2.4, 4.4, 4.4, 4.4);
    P(n, Ball, f, s * 9.6, 5, 1, 4.8, 4, 6);
    P(n, Ball, '#7cc4a2', s * 5.4, 2, 8.6, 3.6, 1.8, 3.8, { o: 0.6 });
  }
  blush(n, [0, 9, 0], [11, 9, 10], 7.2, 11.4, 1.9, 1.25, '#ffb0b8');
  n.eyes = mkface(n, 18.6, 6, 6, 2.1, { cheek: 0 });
  P(n, Smile, INKY, 0, 13, 9.4, 4, 2.6, 3, { o: 0 });
  // a tiny lily pad, worn like a hat between his eyes
  const pad = G(n, 0, 18.6, -1.6, [-0.1, 0, 0.08]);
  P(pad, Cyl, '#5f9f78', 0, 0, 0, 5.4, 0.9, 4.8, { r: 0.8, o: 0.6 });
  for (let i = 0; i < 5; i++) {
    const a = (i * TAU) / 5;
    P(pad, Dot, i % 2 ? '#ffc3dd' : '#ffd9ea', Math.sin(a) * 1.7, 2, Math.cos(a) * 1.7, 1.5, 1.8, 1.5, {
      o: 0.35,
      e: 0.15,
    });
  }
  P(pad, Dot, '#ffe59a', 0, 3, 0, 1.2, 1.1, 1.2, { o: 0, e: 0.7 });
  shine(n, '#a9f0ff', 60, 0.35, 0, 14, 0);
  return n;
};

// the seam between a beetle's wings: a thin line that follows its round back
const WingLine = tube(
  arcPts(19, 0.62, 2.95).map(([z, y]) => [0, y * 8.7, z * 12.7]),
  () => 0.42,
  8,
);

mk.beetle = () => {
  const n = new Node();
  P(n, Ball, '#9a95b4', 0, 9, -2, 11, 8.6, 12.6, { sp: 0.6 });
  P(n, Ball, '#c0bbd2', -3, 14, -4, 5, 3.4, 5.4, { o: 0, sp: 0.6 });
  P(n, WingLine, '#6f6a8c', 0, 9, -2, 1, 1, 1, { o: 0 });
  P(n, Clump, '#8fc79a', 4.4, 15.4, -7, 5, 2.6, 4.4, { o: 0.5 });
  P(n, Ball, '#75708f', 0, 7.6, 10, 7, 6.2, 5.8);
  n.legs = [];
  for (const s of [-1, 1]) {
    for (const z of [-7, 0, 7])
      n.legs.push(P(n, Ball, '#5b5675', s * 9.4, 2.4, z, 2.4, 2.6, 2.4, { o: 0.6 }));
    P(n, Box, '#5b5675', s * 3, 15.6, 11.6, 0.6, 3.6, 0.6, { o: 0.4, r: 0.4, rot: [0.35, 0, -s * 0.35] });
    P(n, Ball, '#ffe08a', s * 4.4, 19.4, 13, 1.7, 1.7, 1.7, { e: 1.1, o: 0.3 });
  }
  n.eyes = mkface(n, 8.6, 14.6, 3.4, 1.7, { cheek: 0 });
  // the little ball of light it carries home
  n.load = G(n, 0, 23, -4);
  P(n.load, Ball, '#ffe08a', 0, 0, 0, 5.4, 5.4, 5.4, { e: 1.2, o: 0.4 });
  shine(n.load, '#ffd27a', 58, 0.7);
  return n;
};

mk.moth = () => {
  const n = new Node();
  P(n, Ball, '#fff1e2', 0, 0, 0, 4.6, 7.4, 4.6);
  P(n, Ball, '#ffe3ee', 0, 8, 1, 5.4, 5, 5);
  P(n, Ball, '#ffd6e6', 0, 3.8, 1, 5.8, 2.6, 5.2, { o: 0.4 });
  for (const s of [-1, 1]) {
    P(n, Box, '#a58fce', s * 2.6, 14, 1, 0.5, 3.6, 0.5, { o: 0.3, r: 0.4, rot: [0, 0, -s * 0.4] });
    P(n, Ball, '#ffe08a', s * 4, 17.4, 1, 1.5, 1.5, 1.5, { e: 1, o: 0 });
  }
  n.eyes = mkface(n, 8.6, 5, 2.4, 1.4, { cheek: 0 });
  n.wings = [-1, 1].map((s) => {
    const w = G(n, s * 3, 2, -1.6);
    P(w, Ball, '#cdb6ff', s * 10, 6, 0, 10.4, 8, 1.8, { e: 0.35, rot: [0, 0, s * 0.45] });
    P(w, Ball, '#a9d8ff', s * 7.6, -5, 0, 7, 5.6, 1.6, { e: 0.35, rot: [0, 0, -s * 0.4] });
    P(w, Ball, '#fff3c4', s * 11, 7, 1.6, 3.4, 3.4, 0.8, { e: 0.8, o: 0 });
    return w;
  });
  shine(n, '#d9c2ff', 74, 0.5);
  return n;
};

// a mushroom hut beside a tiny pool
mk.frogHome = () => {
  const n = new Node(),
    q = G(n);
  q.s = [0.8, 0.8, 0.8]; // small enough to fit between two beds
  P(q, Cyl, '#8d9bb0', 0, 2, 15, 19, 2.6, 11, { r: 2.4 });
  P(q, Cyl, '#5cc3d2', 0, 4, 15, 15.6, 1.4, 8.4, { r: 1, o: 0, e: 0.25, sp: 0.2, m: WAT });
  P(q, Cyl, '#6fc294', 8, 5.6, 17, 4.6, 0.9, 3.8, { r: 0.8, o: 0.6 });
  P(q, Barrel, '#f6ead6', 0, 14, -5, 15, 14, 13);
  P(q, Ball, '#4a3f66', 0, 11, 6, 6.4, 8, 3, { o: 0.7 });
  P(q, Cap, '#5fbfa0', 0, 28, -5, 25, 14, 22, { r: 3 });
  for (const [x, y, z, s] of [
    [-12, 35, 4, 4],
    [6, 39, 4, 4.6],
    [15, 33, 5, 3],
    [-3, 33, 13, 3],
  ])
    P(q, Ball, '#e2fff0', x, y, z, s, s * 0.7, s, { o: 0, e: 0.35 });
  shine(q, '#8ff0d8', 80, 0.35, 0, 22, 16);
  return n;
};

// stacked pebbles with a round door
mk.beetleHome = () => {
  const n = new Node(),
    q = G(n);
  q.s = [0.78, 0.78, 0.78]; // small enough to fit between two beds
  P(q, Ball, '#a9a3b8', 0, 9, 0, 23, 14, 18);
  P(q, Ball, '#bdb6ca', -4, 24, -2, 16, 9.6, 13.4);
  P(q, Ball, '#cfc9da', 1, 35, -2, 10, 6.4, 9);
  P(q, Ball, '#8f88a4', 19, 4, 8, 7, 5, 6);
  P(q, Ball, '#9d96ae', -20, 4, 7, 6, 4.4, 5.6);
  P(q, Ball, '#7b5a4c', 0, 9, 15.4, 9, 9.4, 4);
  P(q, Ball, '#ffd98a', 0, 9, 18, 5.6, 6, 2.4, { e: 0.9, o: 0.4 });
  P(q, Clump, '#86c494', -7, 32, 2, 8, 3, 6, { o: 0.6 });
  P(q, Clump, '#86c494', 12, 18, 9, 6, 3, 4.4, { o: 0.6 });
  shine(q, '#ffc46b', 44, 0.5, 0, 18, 22);
  return n;
};

// a moonlit lantern house on a post
mk.mothHome = () => {
  const n = new Node(),
    q = G(n);
  q.s = [0.9, 0.9, 0.9]; // small enough to fit between two beds
  P(q, Cyl, '#b6b0c4', 0, 3, 0, 10, 4, 9, { r: 3 });
  P(q, Box, '#8d6a6a', 0, 22, 0, 3.4, 20, 3.4, { r: 2 });
  P(q, Cyl, '#8d6a6a', 0, 41, 0, 13, 2.2, 12, { r: 1.8 });
  P(q, Barrel, '#e6d8ff', 0, 54, 0, 12, 12, 11, { e: 0.35 });
  P(q, Ball, '#5b4a94', 0, 53, 9.4, 4.6, 5.6, 3, { o: 0.5 });
  P(q, Cone, '#8a72c8', 0, 72, 0, 18, 9, 16, { r: 4 });
  P(q, Moonlet, '#ffe59a', 0, 87, 0, 7, 7, 4, { e: 0.8, rot: [0, 0, 0.3] });
  for (const [x, z, c] of [
    [-10, 8, '#ffb0cf'],
    [9, 9, '#c9b8ff'],
    [2, 12, '#fff0c4'],
  ]) {
    P(q, Ball, '#6fae90', x, 3, z, 2, 4, 2, { o: 0.4 });
    P(q, Ball, c, x, 8, z, 3.6, 3, 3.6, { e: 0.35, o: 0.6 });
  }
  shine(q, '#c9b0ff', 92, 0.5, 0, 55, 4);
  return n;
};

mk.chest = () => {
  const n = new Node();
  P(n, Box, '#a3745a', 0, 12, 0, 24, 11, 15, { r: 4 });
  for (const x of [-17, 17]) P(n, Box, '#e0b071', x, 12, 0, 2.6, 11.8, 15.8, { r: 1.6, o: 0.5 });
  n.lid = G(n, 0, 23, -14);
  P(n.lid, Box, '#b98464', 0, 4, 14, 25, 6, 16, { r: 5 });
  for (const x of [-17, 17]) P(n.lid, Box, '#e0b071', x, 4, 14, 2.6, 6.8, 16.6, { r: 1.6, o: 0.5 });
  P(n.lid, Star, '#ffe08a', 0, 1, 31, 6, 6, 1.6, { r: 1.2, e: 0.5, o: 0.6 });
  n.full = G(n);
  for (const [x, z, s] of [
    [-9, 2, 6],
    [2, -2, 7],
    [11, 3, 5.4],
  ])
    P(n.full, Ball, '#ffe08a', x, 22, z, s, s * 0.8, s, { e: 1.1, o: 0.3 });
  shine(n.full, '#ffd27a', 105, 0.7, 0, 28, 6);
  return n;
};

idle.dewfrog = (n, T) => {
  const q = Math.sin(T * 2.6) * 0.035;
  n.s[1] = n.s[0] * (1 + q);
  shutEyes(n, (T + 0.7) % 3.4 < 0.13);
};

idle.beetle = (n, T) => {
  n.legs.forEach((l, i) => (l.p[1] = 2.4 + Math.max(0, Math.sin(T * 11 + i * 2.1)) * 1.6));
  shutEyes(n, (T + 1.9) % 4.1 < 0.13);
};

idle.moth = (n, T) => {
  n.wings.forEach((w, i) => (w.r[1] = (i ? -1 : 1) * (0.25 + Math.sin(T * 13) * 0.6)));
  shutEyes(n, (T + 0.2) % 3.7 < 0.12);
};

idle.chest = (n) => {
  n.lid.r[0] = n.full.on ? -0.5 : 0;
};

MODELS.push(
  ['dewfrog', 'Dew-Frog', 'Mists the soil beds near its home, so plants grow faster.', 1],
  ['beetle', 'Pebble-Beetle', 'Gathers Glow Dust from ripe plants for the Harvest Chest.', 0],
  ['moth', 'Moth-Sprite', 'Flutters between plants and helps them make hybrids.', 4],
  ['frogHome', 'Dew-Frog home', 'A mushroom hut with its own tiny pool.', 1],
  ['beetleHome', 'Pebble-Beetle home', 'A cosy stack of pebbles.', 0],
  ['mothHome', 'Moth-Sprite home', 'A moonlit house on a post.', 4],
  ['chest', 'Harvest Chest', 'Where Pebble-Beetles bring everything they gather.', 3],
);

/* ===== Friendship stories: things to find, and the blueprints they unlock ===== */
mk.telescope = () => {
  const n = new Node();
  for (let i = 0; i < 3; i++) {
    const g = G(n, 0, 0, 0, [0, (i * TAU) / 3 + 0.5, 0]);
    P(g, Box, '#8d6250', 0, 17.4, 9, 2, 19, 2, { r: 1.4, rot: [-0.42, 0, 0] });
    if (!i) P(g, Star, '#ffe08a', 0, 31, 5, 3.4, 3.4, 1.2, { r: 0.7, e: 0.6, o: 0.4 });
  }
  P(n, Ball, '#c98a50', 0, 36, 0, 5, 5, 5, { sp: 0.8 });
  const t = G(n, 0, 42, 0, [0.62, 0.5, 0]);
  P(t, Cyl, '#d9a050', 0, 0, 0, 7, 17, 7, { r: 2, sp: 0.95 });
  P(t, Cyl, '#e8bb6c', 0, 20, 0, 8.6, 8, 8.6, { r: 2, sp: 0.95 });
  P(t, Cyl, '#b57a3c', 0, 27.4, 0, 9.4, 1.8, 9.4, { r: 1.2, sp: 0.95 });
  P(t, Ball, '#bfe6ff', 0, 28.4, 0, 7, 1.8, 7, { o: 0, e: 0.5, sp: 0.95 });
  P(t, Cyl, '#b57a3c', 0, -19, 0, 4.4, 5, 4.4, { r: 1.4, sp: 0.95 });

  return n;
};

mk.tower = () => {
  const n = new Node();
  for (const [x, z] of [
    [-19, -15],
    [19, -15],
    [-19, 15],
    [19, 15],
  ])
    P(n, Box, '#8d6250', x, 44, z, 3.4, 45, 3.4, { r: 2 });
  for (const [y, s] of [
    [24, 0.5],
    [58, -0.5],
  ])
    P(n, Box, '#a3745a', 0, y, 15.6, 2, 24, 1.6, { r: 1, rot: [0, 0, s * 1.6] });
  P(n, Box, '#c08a62', 0, 90, 0, 29, 3.4, 23, { r: 2.6 });
  for (const s of [-1, 1]) {
    P(n, Box, '#e0b071', s * 27, 101, 0, 1.8, 8, 21, { r: 1.4, o: 0.7 });
    P(n, Box, '#8d6250', s * 23, 114, -17, 2.4, 22, 2.4, { r: 1.6 });
    P(n, Box, '#8d6250', s * 23, 114, 15, 2.4, 22, 2.4, { r: 1.6 });
  }
  P(n, Box, '#e0b071', 0, 101, 21, 26, 1.6, 1.8, { r: 1, o: 0.7 });
  P(n, Cone, '#5f5aa0', 0, 147, 0, 38, 15, 31, { r: 5 });
  P(n, Moonlet, '#ffe59a', 0, 168, 0, 9, 9, 5, { e: 0.9, rot: [0, 0, 0.3] });
  // the ladder
  for (const s of [-1, 1]) P(n, Box, '#a3745a', s * 8.4, 43.5, 19.4, 1.5, 44.5, 1.6, { r: 1, o: 0.6 });
  for (let i = 0; i < 6; i++) P(n, Box, '#c08a62', 0, 10 + i * 14, 19.4, 8, 1.4, 1.5, { r: 0.8, o: 0.5 });
  const t = G(n, 6, 105.4, 4, [0.6, 0.6, 0]);
  P(t, Cyl, '#d9a050', 0, 0, 0, 4.6, 14, 4.6, { r: 1.6, sp: 0.95 });
  P(t, Cyl, '#e8bb6c', 0, 14, 0, 6, 4, 6, { r: 1.4, sp: 0.95 });
  P(n, Ball, '#ffe6a0', 0, 127, 0, 5, 6, 5, { e: 1.3, o: 0.5 });
  shine(n, '#ffc46b', 120, 0.6, 0, 124, 4);
  return n;
};

// Nimbus's plans, rolled up and tied with a ribbon
mk.plans = () => {
  const n = new Node(),
    q = G(n, 0, 8, 0, [0, 0.5, 1.5]);
  P(q, Cyl, '#fff1d2', 0, 0, 0, 5.6, 17, 5.6, { r: 1.6 });
  P(q, Cyl, '#d9c49a', 0, 17, 0, 3.4, 0.8, 3.4, { r: 0.6, o: 0.3 });
  P(q, Cyl, '#7f9be0', 0, 0, 0, 6.2, 2.6, 6.2, { r: 1 });
  P(n, Star, '#ffe08a', 0, 9, 7.4, 4, 4, 1.2, { r: 0.8, e: 0.7, o: 0.5 });
  shine(n, '#9fc0ff', 60, 0.6, 0, 16, 4);
  return n;
};

// a little light that remembers Pip
mk.ember = () => {
  const n = new Node();
  for (let i = 0; i < 6; i++) {
    const a = (i * TAU) / 6,
      l = G(n, Math.sin(a) * 4, 3, Math.cos(a) * 4, [0, a, 0]),
      t = G(l, 0, 0, 0, [0.95, 0, 0]);
    P(t, Ball, i % 2 ? '#ffd98a' : '#ffb870', 0, 8, 0, 4.4, 9, 2.2, { e: 0.35, o: 0.7 });
  }
  P(n, Ball, '#fff3b0', 0, 14, 0, 6, 6, 6, { e: 1.4, o: 0.3 });
  shine(n, '#ffdf7a', 84, 0.8, 0, 16, 4);
  return n;
};

idle.ember = (n, T) => {
  n.s[1] = 1 + Math.sin(T * 3) * 0.05;
};

MODELS.push(
  ['telescope', 'Brass telescope', 'Blueprint from Hoots’ story.', 4],
  ['tower', 'Stargazing tower', 'Blueprint from Nimbus’s story.', 4],
  ['ember', 'Remembering light', 'Part of Pip’s story.', 3],
);

/* ===== The building catalogue: decorations for each area ===== */
const bloomDot = (n, x, y, z, c, s = 1) => {
  P(n, Ball, '#6fae90', x, y * 0.5, z, 1.1, y * 0.5, 1.1, { o: 0.3, sway: 0.05 });
  for (let i = 0; i < 5; i++) {
    const a = (i * TAU) / 5;
    P(n, Ball, c, x + Math.sin(a) * 3.2 * s, y, z + Math.cos(a) * 3.2 * s, 2.5 * s, 1.7 * s, 2.5 * s, {
      e: 0.28,
      o: 0.6,
      sway: 0.05,
    });
  }
  P(n, Ball, '#fff1b0', x, y + 1, z, 1.7 * s, 1.5 * s, 1.7 * s, { e: 0.7, o: 0, sway: 0.05 });
};

// Meadow
mk.flowers = () => {
  const n = new Node();
  P(n, Ball, '#6f9f86', 0, 0, 0, 23, 4.4, 15, { o: 0.7 });
  [
    [-14, 13, 2, '#ffb0c8'],
    [-5, 16, -5, '#fff0c4'],
    [5, 13, 5, '#c8b4ff'],
    [14, 15, -1, '#a9c8ff'],
    [-8, 11, 9, '#c8b4ff'],
    [9, 10, 10, '#ffb0c8'],
  ].forEach(([x, y, z, c]) => bloomDot(n, x, y, z, c));
  return n;
};

mk.stool = () => {
  const n = new Node();
  P(n, Barrel, '#f3e4cf', 0, 8, 0, 8, 9, 8);
  P(n, Cap, '#e88f8f', 0, 17, 0, 15, 8, 14, { r: 3 });
  for (const [x, z] of [
    [-6, 5],
    [6, 3],
    [0, -6],
    [1, 9],
  ])
    P(n, Ball, '#fff4e6', x, 25 - (x * x + z * z) * 0.03, z, 2.5, 1.2, 2.5, { o: 0 });
  return n;
};

mk.gazebo = () => {
  const n = new Node();
  P(n, Cyl, '#b6a4a0', 0, 3, 0, 58, 4, 50, { r: 3 });
  P(n, Cyl, '#c9966c', 0, 7, 0, 52, 2.4, 44, { r: 2, o: 0.6 });
  for (let i = 0; i < 6; i++) {
    const a = (i * TAU) / 6 + TAU / 12,
      x = Math.sin(a) * 45,
      z = Math.cos(a) * 38;
    P(n, Box, '#e9d7bd', x, 40, z, 2.8, 32, 2.8, { r: 1.8 });
    if (i !== 5 && i !== 0) P(n, Ball, i % 2 ? '#ffb0c8' : '#c8b4ff', x, 68, z, 5, 4, 5, { e: 0.25, o: 0.6 });
  }
  P(n, Cone, '#8a72b8', 0, 88, 0, 64, 18, 55, { r: 6 });
  P(n, Cone, '#a58fce', 0, 108, 0, 28, 11, 24, { r: 4 });
  P(n, Ball, '#ffe08a', 0, 124, 0, 5, 5, 5, { e: 0.9, o: 0.6 });
  P(n, Ball, '#ffe6a0', 0, 62, 0, 6, 7, 6, { e: 1.3, o: 0.5 });
  P(n, Cone, '#c98a50', 0, 71, 0, 7, 3.4, 7, { r: 1.4 });
  shine(n, '#ffc46b', 120, 0.55, 0, 60, 8);
  return n;
};

// Marsh
mk.glowstone = () => {
  const n = new Node();
  P(n, Cyl, '#6f8fa0', 0, 0.6, 0, 21, 3.4, 14, { r: 2.6 });
  P(n, Cyl, '#7fe6d2', 0, 3.4, 0, 14, 1, 9, { r: 0.8, o: 0, e: 0.75 });
  P(n, Ball, '#8fc79a', -15, 3, 7, 5, 2.4, 4, { o: 0.4 });
  shine(n, '#72ffd8', 46, 0.35, 0, 14, 2);
  return n;
};

mk.caplamp = () => {
  const n = new Node();
  P(n, Barrel, '#f3e6d2', 0, 26, 0, 6, 27, 6);
  P(n, Cap, '#5fd8b4', 0, 56, 0, 20, 12, 19, { r: 3, e: 0.4 });
  P(n, Cyl, '#d9fff0', 0, 49, 0, 15, 1.6, 14, { r: 1.2, e: 0.95, o: 0 });
  for (const [x, z] of [
    [-9, 8],
    [8, 9],
    [0, 14],
  ])
    P(n, Ball, '#efffee', x, 61, z, 2.8, 2, 2.4, { o: 0, e: 0.7 });
  P(n, Barrel, '#f3e6d2', 13, 9, 6, 3.4, 10, 3.4);
  P(n, Cap, '#72e6c4', 13, 20, 6, 9, 5.4, 8.6, { r: 2, e: 0.5 });
  shine(n, '#72ffc4', 120, 0.5, 0, 46, 8);
  return n;
};

mk.lilypond = () => {
  const n = new Node();
  P(n, Cyl, '#8f9db0', 0, 1, 0, 48, 4.4, 32, { r: 4 });
  P(n, Cyl, '#3f9fb0', 0, 4.4, 0, 42, 1.8, 26.5, { r: 1.2, o: 0, e: 0.2, sp: 0.2, m: WAT });
  for (const [x, z, r] of [
    [-20, 9, 10],
    [17, -8, 11],
    [15, 13, 7],
  ])
    P(n, Cyl, '#5fae86', x, 7.4, z, r, 1.4, r * 0.8, { r: 1.2, o: 0.7 });
  for (let i = 0; i < 6; i++) {
    const a = (i * TAU) / 6;
    P(n, Ball, '#ffc3dd', 17 + Math.sin(a) * 4.4, 11.4, -8 + Math.cos(a) * 4.4, 3.4, 3, 3.4, {
      e: 0.35,
      o: 0.6,
    });
  }
  P(n, Ball, '#ffe59a', 17, 13.4, -8, 2.6, 2.4, 2.6, { e: 0.8, o: 0 });
  return n;
};

// arched, so it can cross a pond. Its deck height is bridgeY in game.js
mk.bridge = () => {
  const n = new Node(),
    // the curve of the planks. Its ends rest on the ground (bridgeY in game.js uses the same numbers)
    y = (x) => 19.4 * Math.cos((x / 74) * 1.45) - 2.4,
    lean = (x) => -Math.atan(0.38 * Math.sin((x / 74) * 1.45));
  for (let i = -7; i <= 7; i++) {
    const x = i * 9.8;
    P(n, Box, i % 2 ? '#b98464' : '#c9966c', x, y(x), 0, 5.3, 2, 21, {
      r: 1.4,
      o: 0.7,
      rot: [0, 0, lean(x)],
    });
  }
  for (const s of [-1, 1]) {
    for (const x of [-68, -34, 0, 34, 68]) {
      P(n, Box, '#8d6250', x, y(x) + 10, s * 20, 2.4, 12, 2.4, { r: 1.5 });
      P(n, Ball, '#e0b071', x, y(x) + 23, s * 20, 3, 3, 3, { o: 0.6 });
    }
    for (const x of [-51, -17, 17, 51])
      P(n, Box, '#a3745a', x, y(x) + 16.4, s * 20, 18, 1.5, 1.5, {
        r: 1,
        o: 0.7,
        rot: [0, 0, lean(x)],
      });
  }
  return n;
};

// Cavern
mk.gempath = () => {
  const n = new Node();
  P(n, Cyl, '#8f86b0', 0, 0.6, 0, 21, 3.4, 14, { r: 2.6 });
  for (const [x, z, c, s] of [
    [-9, -2, '#d3a0ff', 1],
    [1, 4, '#a9ecff', 1.1],
    [10, -3, '#f0a9ee', 0.9],
  ])
    P(n, Ball, c, x, 3.6, z, 4.4 * s, 1.5, 3.6 * s, { e: 0.65, o: 0.4, sp: 0.95 });
  shine(n, '#d3a0ff', 44, 0.35, 0, 14, 2);
  return n;
};

mk.crystalarch = () => {
  const n = new Node();
  for (const s of [-1, 1]) {
    P(n, Ball, '#8a83aa', s * 45, 2, 0, 13, 6, 11);
    for (const [x, h, r, c] of [
      [45, 30, 0.02, '#a084e8'],
      [38, 19, -0.3, '#cf92f0'],
      [52, 16, 0.32, '#9fb4ff'],
    ]) {
      const q = G(n, s * x, 2, 0, [0, 0, -s * r]);
      P(q, Gem, c, 0, h * 0.9, 0, h * 0.26, h, h * 0.24, { r: 0.9, e: 0.35, sp: 0.95 });
    }
  }
  for (let i = 0; i <= 8; i++) {
    const a = (i / 8) * Math.PI,
      x = -Math.cos(a) * 42,
      h = 56 + Math.sin(a) * 30;
    const q = G(n, x, h, 0, [0, 0, Math.cos(a) * 1.1]);
    P(
      q,
      Gem,
      ['#d3a0ff', '#9fe4ff', '#f0a9ee'][i % 3],
      0,
      0,
      0,
      [6.4, 6.6, 8, 9.4, 9.8][4 - Math.abs(4 - i)],
      i === 4 ? 15 : 10.5,
      6.4,
      {
        r: 0.8,
        e: 0.5,
        sp: 0.95,
      },
    );
  }
  P(n, Star, '#ffe59a', 0, 106, 0, 8, 8, 2.6, { r: 1.6, e: 1, o: 0.7 });
  shine(n, '#c9a6ff', 150, 0.4, 0, 72, 4);
  return n;
};

mk.starbowl = () => {
  const n = new Node();
  P(n, Cyl, '#8f88a6', 0, 3, 0, 18, 4, 16, { r: 3 });
  P(n, Barrel, '#a9a3b8', 0, 17, 0, 8, 13, 8);
  P(n, Cyl, '#7f789a', 0, 32, 0, 21, 5, 19, { r: 4 });
  for (const [x, y, z, s] of [
    [0, 45, 0, 1],
    [-8, 40, 3, 0.7],
    [8, 40, 2, 0.75],
  ])
    P(n, Ball, '#ffe08a', x, y, z, 8 * s, 12 * s, 7.4 * s, { e: 1.2, o: 0.4 });
  P(n, Ball, '#fff8e0', 0, 42, 6, 4, 6.4, 3, { e: 1.5, o: 0 });
  P(n, Star, '#ffffff', 0, 60, 0, 5, 5, 1.6, { r: 1, e: 1.3, o: 0.4 });
  shine(n, '#ffd27a', 140, 0.6, 0, 46, 6);
  return n;
};

mk.moonharp = () => {
  const n = new Node();
  P(n, Cyl, '#8f88a6', 0, 3, 0, 24, 4, 14, { r: 3 });
  P(n, Moonlet, '#e6d8ff', -14, 36, 0, 38, 38, 13, { e: 0.35, sp: 0.8 });
  for (let i = 0; i < 6; i++) {
    const x = -17 + i * 5.4;
    P(n, Cyl, '#fff3c4', x, 36, 0, 0.55, 27 - i * 3.4, 0.55, { r: 0.4, o: 0, e: 0.9 });
  }
  P(n, Star, '#ffe08a', 11, 66, 0, 5.4, 5.4, 1.8, { r: 1, e: 0.9, o: 0.6 });
  shine(n, '#d9c2ff', 110, 0.4, 0, 36, 6);
  return n;
};

/* ===== Sionann and Silk, the newer friends. Both stand on the ground, at y 0.
   Sionann the otter keeps the short name 'marsh' in the code, so that every old save still works ===== */
const OtterTail = tube(
  [...Array(18)].map((_, i) => {
    const t = i / 17,
      a = t * 2.1;
    return [
      0.62 * (1 - Math.cos(a)),
      0.1 - 0.26 * Math.sin(t * 2.6) + 0.34 * t * t,
      -0.82 * Math.sin(a) - 0.1 * t,
    ];
  }),
  (t) => 0.24 * (1 - t * 0.72),
  12,
);

mk.marsh = () => {
  const n = new Node(),
    f = '#a87b5f', // warm river brown
    d = '#8a6250',
    c = '#f4e4cc',
    ink = '#4d3640';
  P(n, OtterTail, f, 0, 9.4, -5, 36, 30, 34);
  // broad webbed feet
  for (const s of [-1, 1]) {
    P(n, Ball, d, s * 8.6, 2.8, 8.4, 6.6, 2.8, 8);
    for (const t of [-1, 0, 1])
      P(n, Dot, d, s * 8.6 + t * 3.8, 2.1, 15 - Math.abs(t) * 1.2, 2.2, 2, 2.4, { o: 0.6 });
  }
  n.body = G(n);
  const b = n.body;
  P(b, Pear, f, 0, 21.5, 0, 15.6, 20.5, 13, { r: 4 });
  P(b, Ball, c, 0, 19, 4.6, 10.6, 16, 9.8, { o: 0 });
  // both paws hold a favourite smooth pebble
  n.arms = [-1, 1].map((s) => {
    const a = G(b, s * 12.4, 30, 3.4, [-0.5, 0, 0]);
    P(a, Ball, f, -s * 2.6, -6.2, 3.2, 4.2, 9, 4.4, { rot: [-0.45, 0, -s * 0.42] });
    P(a, Ball, d, -s * 6.6, -13, 7.2, 3.6, 3.3, 3.5, { o: 0.7 });
    return a;
  });
  P(b, Ball, '#a9c8cf', 0, 21.4, 17, 5.2, 4.6, 3.8, { sp: 0.9, o: 0.7 });
  P(b, Dot, '#eaf8f6', -1.7, 23.4, 20, 1.3, 0.9, 0.5, { o: 0 });
  // a long knitted scarf
  P(b, RingF, '#4f9a96', 0, 34.6, 0.6, 13.4, 15, 12.2, { m: CLO, o: 0.8 });
  const end = G(b, 7.6, 32.6, 12, [0.1, 0.3, 0.12]);
  P(end, Box, '#4f9a96', 0, -6.4, 0, 3.6, 7.6, 1.3, { r: 1.2, m: CLO, o: 0.7 });
  P(end, Box, '#f3dca4', 0, -8.4, 0.2, 3.7, 1.3, 1.4, { r: 0.6, m: CLO, o: 0 });
  for (const x of [-2.2, 0, 2.2]) P(end, Dot, '#3f827f', x, -14.4, 0, 0.9, 2, 0.8, { o: 0.3 });
  n.head = G(b, 0, 48.5, 1);
  const h = n.head,
    r = [19.4, 14.6, 15.6];
  P(h, Ball, f, 0, 0, 0, ...r);
  P(h, Ball, c, 0, -5.4, 4.4, 14.4, 8, 11.8, { o: 0 });
  // small round ears, low at the sides
  for (const s of [-1, 1]) {
    P(h, Ball, f, s * 16.4, 7.6, -1.6, 4.8, 4.8, 3.2);
    P(h, Ball, '#e8b7a6', s * 16.6, 7.6, 0.8, 2.6, 2.7, 1.4, { o: 0 });
  }
  n.eyes = mkface(h, 2.4, 13.4, 8.8, 3.5, { cheek: 0 });
  blush(h, [0, 0, 0], r, 14, -3, 3.3, 2.1);
  // the muzzle: two soft puffs, a wide nose and whiskers
  P(h, Ball, c, 0, -7.4, 13, 3.6, 2.8, 3.4, { o: 0 });
  for (const s of [-1, 1]) {
    P(h, Ball, c, s * 3.9, -4.2, 14.4, 4.9, 3.9, 4, { o: 0.35 });
    for (const t of [-1, 0, 1])
      P(h, Barrel, '#fff8ea', s * 11.6, -4 + t * 1.9, 15.4 - t * 0.2, 0.32, 5, 0.32, {
        o: 0.25,
        rot: [0, s * 0.35, Math.PI / 2 + s * t * 0.2],
      });
  }
  P(h, Ball, ink, 0, -1.3, 17.6, 3.3, 2.2, 1.9, { o: 0, sp: 0.9 });
  P(h, Dot, '#ffffff', -1, -0.4, 19.2, 0.9, 0.5, 0.3, { o: 0, e: 0.6 });
  P(h, Smile, INKY, 0, -6.4, 17.2, 2.9, 2.2, 1.7, { o: 0 });
  // a reed hat, with the lily that grew on it
  const hat = G(h, -1, 12.4, -3, [-0.2, 0, 0.1]);
  P(hat, Cyl, '#d9bd7a', 0, 0, 0, 15.6, 1.2, 14.4, { r: 1.1 });
  P(hat, Cone, '#e6cd8f', 0, 5, 0, 11.4, 5.6, 10.6, { r: 3 });
  P(hat, RingF, '#b8955a', 0, 1.6, 0, 10.4, 7, 9.7, { o: 0 });
  const lily = G(hat, 8.4, 2.6, 7.6, [0.3, 0.4, -0.2]);
  P(lily, Cyl, '#5f9f78', 0, -0.4, 0, 5.6, 0.7, 5, { r: 0.6, o: 0.5 });
  for (let i = 0; i < 6; i++) {
    const a = (i * TAU) / 6;
    P(lily, Ball, i % 2 ? '#ffc3dd' : '#ffd9ea', Math.sin(a) * 2.7, 1.8, Math.cos(a) * 2.7, 2, 2.6, 2, {
      o: 0.5,
      e: 0.12,
    });
  }
  P(lily, Dot, '#ffe59a', 0, 3.2, 0, 1.7, 1.6, 1.7, { e: 0.8, o: 0.3 });
  return n;
};

// Silk: a round, fluffy silk moth. No gown, no arms and legs, only fluff, wings and tiny feet
mk.silk = () => {
  const n = new Node(),
    cream = '#fdf0e2',
    snow = '#fffaf2',
    dark = '#7f619e',
    honey = '#f0c983';
  // each side has a big wing in front and a small one behind, which flutter a little apart
  n.wings = [-1, 1].map((s) => {
    const w = G(n, s * 5, 27, -8, [0, s * 0.4, 0]),
      low = (w.low = G(w, 0, -2, -1.4)),
      top = (w.top = G(w));
    P(low, Ball, '#a888c9', s * 15, -9, 0, 15.6, 12.6, 1.8, { rot: [0, 0, -s * 0.5] });
    P(top, Ball, '#b795d6', s * 21, 11, 0, 24, 15, 2, { rot: [0, 0, s * 0.5] });
    // the same marks front and back, so she looks right from every side
    for (const z of [-1, 1]) {
      P(low, Ball, '#d9c2ea', s * 14.6, -8.6, z * 1.1, 11.6, 9, 1.2, { o: 0, rot: [0, 0, -s * 0.5] });
      P(low, Dot, '#fbe0a8', s * 18.6, -11.6, z * 2.1, 3.8, 3.6, 0.7, { o: 0, e: 0.3 });
      P(top, Ball, '#d5bdea', s * 20, 10.4, z * 1.2, 19.4, 11.2, 1.4, { o: 0, rot: [0, 0, s * 0.5] });
      P(top, Ball, '#fbe0a8', s * 25.6, 13.4, z * 2.3, 6.2, 6.2, 0.9, { o: 0, e: 0.35 });
      P(top, Dot, '#8a62a6', s * 25.6, 13.4, z * 3, 3.2, 3.2, 0.7, { o: 0 });
      P(top, Dot, '#ffffff', s * 24.6, 14.6, z * 3.6, 1, 1, 0.4, { o: 0, e: 0.6 });
      P(top, Dot, honey, s * 12.4, 6, z * 2.4, 2.6, 2.6, 0.7, { o: 0, e: 0.3 });
    }
    // scallops along the edge of the big wing
    for (let i = 0; i < 5; i++) {
      const u = -0.5 + i * 0.42,
        x = Math.cos(u) * 23,
        y = Math.sin(u) * 14.2;
      P(
        top,
        Ball,
        '#f3dfc4',
        s * (21 + x * Math.cos(0.5) - y * Math.sin(0.5)),
        11 + x * Math.sin(0.5) + y * Math.cos(0.5),
        0,
        2.9,
        2.9,
        1.6,
        { o: 0.5 },
      );
    }
    return w;
  });
  // four small feet, half hidden under the fluff
  for (const [x, z] of [
    [-5.4, 9],
    [5.4, 9],
    [-9, 1.4],
    [9, 1.4],
  ])
    P(n, Ball, dark, x, 1.9, z, 3.1, 1.9, 3.7, { o: 0.7 });
  n.body = G(n);
  const b = n.body;
  P(b, Ball, cream, 0, 18.6, 0, 17, 17, 15, { m: FUR });
  // soft bands, like a bumblebee in its pyjamas
  for (const [y, k, c] of [
    [9.4, 16, '#c9abe0'],
    [17.8, 18.1, '#d9c2ea'],
  ])
    P(b, Ball, c, 0, y, 0, k, 3.4, k * 0.885, { o: 0, m: FUR });
  // two tiny feet tucked under her chin
  for (const s of [-1, 1]) P(b, Ball, dark, s * 4.4, 25.4, 14.6, 2.4, 2.6, 2.6, { o: 0.6 });
  // the ruff: a honey-coloured row, and a white one on top
  for (const [k, R0, y, z0, c, c2] of [
    [13, 14.4, 30.6, 5.4, honey, '#f7dba6'],
    [12, 12, 35.4, 5.6, snow, cream],
  ])
    for (let i = 0; i < k; i++) {
      const a = ((i + (k & 1) / 2) * TAU) / k;
      P(
        b,
        Ball,
        i % 2 ? c : c2,
        Math.sin(a) * R0,
        y - Math.cos(a) * 1.4,
        Math.cos(a) * R0 * 0.86,
        z0,
        z0 * 0.86,
        z0,
        {
          o: 0.5,
          m: FUR,
        },
      );
    }
  n.head = G(b, 0, 49, 1);
  const h = n.head,
    r = [18.4, 15.6, 15.8];
  P(h, Ball, cream, 0, 0, 0, ...r);
  for (const [x, y, z, k] of [
    [0, 14.6, 5, 4.6],
    [-4.6, 14, 3.4, 3.8],
    [4.6, 14, 3.4, 3.8],
    [0, 15.4, 0, 4.6],
  ])
    P(h, Ball, snow, x, y, z, k, k * 0.9, k, { o: 0.4, m: FUR }); // a tuft on her brow
  n.eyes = mkface(h, -0.4, 13.7, 7.4, 3.9, { cheek: 0 });
  blush(h, [0, 0, 0], r, 12.8, -5.6, 3.4, 2.1);
  P(h, Smile, INKY, 0, -5.6, 15, 2.6, 2.2, 2, { o: 0 });
  // feathery antennae, like two little ferns
  n.ants = [-1, 1].map((s) => {
    const a = G(h, s * 6.4, 12.6, 1.5, [0.12, 0, -s * 0.5]);
    P(a, Barrel, dark, 0, 10, 0, 0.9, 11.6, 0.9, { o: 0.4 });
    for (let i = 0; i < 8; i++) {
      const u = i / 7,
        w = 1.4 + 4.4 * Math.sin(Math.PI * (0.16 + u * 0.76));
      for (const q of [-1, 1])
        P(a, Ball, i % 2 ? '#c9a6dd' : '#d9bfea', q * w * 0.8, 4.6 + i * 2.35, 0, w, 1.05, 0.9, {
          o: 0.3,
          rot: [0, 0, q * 0.6],
        });
    }
    return a;
  });
  // a little lantern on a ribbon, tied to her ruff
  n.lan = G(b, 11.4, 27, 14.6);
  P(n.lan, Barrel, '#f3a6bd', 0, -2.6, 0, 0.8, 4.4, 0.8, { o: 0.3 });
  P(n.lan, Ball, '#ffdf9e', 0, -12, 1, 5.2, 6, 5.2, { e: 0.85, o: 0.8 });
  for (const y of [-6.4, -17.6]) P(n.lan, Cyl, '#c98a50', 0, y, 1, 2.9, 1.1, 2.9, { r: 0.8, o: 0.6 });
  for (const s of [-1, 1])
    P(n.lan, Ball, '#f3a6bd', s * 2.6, 0.6, 0.6, 2.8, 1.6, 1.2, { o: 0.5, rot: [0, 0, s * 0.5] });
  shine(n.lan, '#ffc987', 70, 0.45, 0, -12, 1);
  return n;
};

idle.marsh = (n, T) => {
  shutEyes(n, (T + 0.9) % 4.4 < 0.17);
  const q = Math.sin(T * 1.7) * 0.018;
  n.body.s = [1 - q, 1 + q, 1 - q];
  n.head.r = [Math.sin(T * 0.85) * 0.035, Math.sin(T * 0.5) * 0.1, Math.sin(T * 0.62) * 0.05];
  n.arms.forEach((a, i) => (a.r[0] = -0.5 + Math.sin(T * 1.7 + i * 0.6) * 0.03));
};

idle.silk = (n, T) => {
  shutEyes(n, (T + 2.4) % 3.9 < 0.15);
  const q = Math.sin(T * 2) * 0.015,
    // slow, sleepy wingbeats, and a quick flutter now and then
    fl = Math.sin(T * 1.6) * 0.13 + Math.max(0, Math.sin(T * 0.8)) ** 6 * Math.sin(T * 15) * 0.17;
  n.body.s = [1 - q, 1 + q, 1 - q];
  n.head.r = [Math.sin(T * 0.9) * 0.03, Math.sin(T * 0.55) * 0.09, Math.sin(T * 0.75) * 0.06];
  n.ants.forEach((a, i) => (a.r[2] = (i ? -1 : 1) * (0.5 + Math.sin(T * 2.3 + i) * 0.06)));
  n.wings.forEach((w, i) => {
    const s = i ? 1 : -1;
    w.r[1] = s * (0.4 + fl);
    w.low.r[1] = s * (0.1 + Math.sin(T * 1.6 - 0.7) * 0.07);
    w.top.r[2] = s * Math.sin(T * 1.6 + 0.5) * 0.04;
  });
  n.lan.r = [Math.sin(T * 1.6) * 0.07, 0, Math.sin(T * 1.9) * 0.08];
};

// Sionann's place: a toadstool seat with the watering can, a jar of glow, and some reeds
mk.marshspot = () => {
  const n = new Node();
  P(n, Cyl, '#8fa79f', 0, -0.6, 1, 42, 2.2, 20, { r: 1.8, o: 0.7 });
  P(n, Barrel, '#f3e6d2', -20, 9, -3, 6.4, 10, 6.4);
  P(n, Cap, '#7fbf9f', -20, 20, -3, 14, 7, 13, { r: 3 });
  for (const [x, z] of [
    [-26, 4],
    [-16, 6],
    [-21, -10],
  ])
    P(n, Ball, '#eafbe4', x, 24, z - 1, 2.4, 1.4, 2.2, { o: 0 });
  const c = mk.can();
  c.p = [-21, 27, -2];
  c.s = [0.62, 0.62, 0.62];
  c.r = [0, 0.5, 0];
  n.add(c);
  P(n, Cyl, '#b9e8df', -35, 8, 9, 4.4, 6.4, 4.4, { r: 1.8, a: 0.5, o: 0, sp: 0.9, e: 0.3 });
  P(n, Ball, '#b6ffd8', -35, 7, 9, 2.6, 3.2, 2.6, { e: 1.2, o: 0 });
  P(n, Cyl, '#a8734f', -35, 15.4, 9, 3.6, 1.6, 3.6, { r: 1, o: 0.6 });
  for (const [x, z, h] of [
    [-36, -11, 25],
    [-31, -14, 31],
    [-40, -7, 18],
  ]) {
    P(n, Cyl, '#5f9f86', x, h * 0.6, z, 1.1, h * 0.7, 1.1, { sway: 0.06, o: 0.5 });
    P(n, Barrel, '#a8734f', x, h * 1.32, z, 2.7, 6, 2.7, { sway: 0.06 });
  }
  shine(n, '#9dffcf', 70, 0.32, -35, 9, 12);
  return n;
};

// Silk's place: a small loom with a half-finished weave, and two paper lanterns
mk.silkspot = () => {
  const n = new Node();
  P(n, Cyl, '#8f86ad', 0, -0.6, 1, 43, 2.2, 20, { r: 1.8, o: 0.7 });
  for (const x of [-39, -5]) P(n, Barrel, WOOD, x, 28, -5, 2.9, 30, 2.9);
  P(n, Barrel, PALEW, -22, 56, -5, 2.6, 23, 2.6, { rot: [0, 0, Math.PI / 2] });
  P(n, Barrel, PALEW, -22, 12, -5, 2.2, 19, 2.2, { rot: [0, 0, Math.PI / 2] });
  // the weave: bands of colour, then bare threads waiting above
  for (const [y, h, c] of [
    [17, 3.4, '#9b7bb8'],
    [23.6, 3.2, '#f3a6bd'],
    [29.8, 3, '#f0c983'],
    [35, 2.2, '#c3a4dd'],
  ])
    P(n, Box, c, -22, y, -5, 13.4, h, 1, { r: 0.8, o: 0.5, m: CLO, e: 0.08 });
  for (let i = 0; i < 6; i++)
    P(n, Cyl, '#fff3dc', -33 + i * 4.4, 46, -5, 0.45, 9.4, 0.45, { r: 0.3, o: 0, e: 0.5 });
  // lanterns on the crossbar
  for (const [x, c, s] of [
    [-44, '#ffd08a', 1],
    [2, '#f6b0c6', 0.85],
  ]) {
    P(n, Cyl, '#8d5f4c', x, 53, -4, 0.7, 4, 0.7, { r: 0.4, o: 0.3 });
    P(n, Ball, c, x, 42, -4, 7 * s, 8 * s, 7 * s, { e: 0.75, o: 0.8 });
    for (const q of [-1, 1]) P(n, Cyl, '#c98a50', x, 42 + q * 7.6 * s, -4, 3.6, 1.1, 3.6, { r: 0.8, o: 0.5 });
  }
  // a basket of thread
  P(n, Barrel, '#c99a68', -24, 5.4, 10, 9, 5.6, 7.4, { r: 2 });
  for (const [x, z, c] of [
    [-28, 9, '#c3a4dd'],
    [-20, 9, '#f3a6bd'],
    [-24, 13, '#f0c983'],
  ])
    P(n, Ball, c, x, 11.4, z, 4, 3.6, 3.8, { o: 0.6, m: CLO });
  shine(n, '#ffc48a', 90, 0.34, -22, 44, 4);
  return n;
};

// a copper watering can, with a dent like a smile
mk.can = () => {
  const n = new Node();
  P(n, Barrel, '#c98a5a', 0, 9, 0, 10, 9, 8.6, { m: MET, r: 2.4 });
  P(n, Cyl, '#a86c46', 0, 17.4, 0, 7.4, 1.2, 6.4, { m: MET, r: 0.9, o: 0.6 });
  P(n, Barrel, '#c98a5a', 14.4, 13, 0, 2.1, 9.4, 2.1, { m: MET, rot: [0, 0, -0.85] });
  P(n, Cyl, '#a86c46', 21.6, 19.4, 0, 4, 1.5, 4, { m: MET, r: 1, rot: [0, 0, -0.85], o: 0.7 });
  P(n, Hoop, '#a86c46', 0, 17, 0, 8, 9.4, 14, { m: MET, o: 0.6 });
  P(n, Smile, '#8a5236', -0.4, 9, 8.6, 3.6, 2.6, 1.4, { o: 0 });
  P(n, Ball, '#bff6ff', 0, 17.8, 0, 5.4, 1, 4.6, { e: 0.9, o: 0 });
  return n;
};

// a spool of moonthread
mk.spool = () => {
  const n = new Node(),
    q = G(n, 0, 8.4, 0, [0, 0.5, 1.35]);
  for (const y of [-9, 9]) P(q, Cyl, PALEW, 0, y, 0, 8.4, 1.7, 8.4, { r: 1.1 });
  P(q, Barrel, '#e9e2ff', 0, 0, 0, 6.8, 8, 6.8, { e: 0.8, o: 0.7 });
  for (const y of [-4.6, -1.5, 1.6, 4.7]) P(q, RingT, '#b7a8ee', 0, y, 0, 7, 8, 7, { o: 0 });
  shine(n, '#d9d0ff', 80, 0.6, 0, 9, 0);
  return n;
};

// Sionann's and Silk's gifts: blueprints for Build Mode
mk.reedlamp = () => {
  const n = new Node();
  P(n, Ball, '#7fae7c', 0, 1.4, 0, 16, 3.4, 12.6, { o: 0.7 });
  for (const [x, z, t] of [
    [-6, 0, -0.1],
    [6, 1, 0.1],
    [0, -5, 0],
  ])
    P(n, Cyl, '#5f9f86', x, 27, z, 1.5, 27, 1.5, { rot: [0, 0, t], o: 0.6 });
  P(n, Ball, '#c4ffd9', 0, 46, 0, 9.4, 11, 9.4, { e: 0.95, o: 0.8 });
  for (let i = 0; i < 6; i++) {
    const a = (i * TAU) / 6;
    P(n, Leaf, i % 2 ? '#6fae8c' : '#5f9f86', Math.sin(a) * 8.4, 40, Math.cos(a) * 8.4, 3.6, 9, 1.7, {
      rot: [Math.cos(a) * 0.3, a, -Math.sin(a) * 0.3],
      o: 0.6,
    });
  }
  P(n, Barrel, '#a8734f', 0, 62, 0, 2.9, 7, 2.9);
  shine(n, '#9dffcf', 120, 0.5, 0, 46, 8);
  return n;
};

mk.silkline = () => {
  const n = new Node();
  for (const s of [-1, 1]) {
    P(n, Barrel, WOOD, s * 56, 38, 0, 3.4, 40, 3.4);
    P(n, Ball, GOLD, s * 56, 80, 0, 4, 4, 4, { e: 0.6, o: 0.6 });
    P(n, Ball, '#8a83aa', s * 56, 1.6, 0, 7.4, 3.4, 7, { o: 0.7 });
  }
  const Y = (x) => 74 - 15 * (1 - (x / 56) ** 2);
  for (let i = 0; i < 12; i++) {
    const x = -51.3 + i * 9.33;
    P(n, Ball, i % 2 ? '#f3a6bd' : '#c3a4dd', x, Y(x), 0, 5.4, 1.1, 1.1, {
      o: 0.3,
      rot: [0, 0, (30 * x) / 56 / 56],
      m: CLO,
    });
  }
  for (const [x, c, k] of [
    [-36, '#ffd08a', 0.9],
    [-12.5, '#f6b0c6', 1.08],
    [12.5, '#cdb4f2', 1.08],
    [36, '#ffd08a', 0.9],
  ]) {
    const l = G(n, x, Y(x), 0);
    P(l, Cyl, '#8d5f4c', 0, -3.6, 0, 0.6, 3.6, 0.6, { r: 0.4, o: 0.2, sway: 0.02 });
    P(l, Ball, c, 0, -7 - 8 * k, 0, 7.4 * k, 8.4 * k, 7.4 * k, { e: 0.8, o: 0.8, sway: 0.02 });
    P(l, Cyl, '#c98a50', 0, -7, 0, 3.4, 1.1, 3.4, { r: 0.8, o: 0.5, sway: 0.02 });
    P(l, Barrel, c, 0, -9 - 16.4 * k, 0, 1, 3.6, 1, { o: 0.3, sway: 0.03 });
  }
  shine(n, '#ffb9a0', 150, 0.42, 0, 50, 8);
  return n;
};

/* ===== Things for Luna's head. They are built around her head: its middle is 56 high and it is 23 wide, 22.5 tall
   and 21.5 deep, so anything that keeps above 63 at the front stays clear of her eyes. T marks a colour that changes ===== */
const HATS = {
  // a cap of leaves with a curly stem. It takes the colour of her sprout
  leaf(n, T) {
    T('leaf', P(n, Ball, '#93c47d', 0, 70, -1.5, 24.4, 12.4, 22.8, { r: 3 }));
    for (let i = 0; i < 9; i++) {
      const q = G(n, 0, 0, -1.5, [0, (i * TAU) / 9 + 0.35, 0]);
      T(
        i % 2 ? 'leaf' : 'stem',
        P(q, Leaf, '#93c47d', 0, 72.6, 20.2, 8.4, 9, 4, { rot: [2.05, 0, 0], o: 0.7 }),
      );
    }
    for (let i = 0; i < 5; i++) {
      const q = G(n, 0, 0, -1.5, [0, (i * TAU) / 5, 0]);
      T(i % 2 ? 'stem' : 'leaf', P(q, Leaf, '#93c47d', 0, 81.4, 8.4, 7, 8, 3, { rot: [1.72, 0, 0], o: 0.6 }));
    }
    T('stem', P(n, Tail, '#7fa86c', -1, 80, -1, 8, 9, 8, { rot: [0, 0, 0.3] }));
  },
  // a Moonflower tucked over one eye. The sprout stays
  clip(n) {
    const q = onBall(n, [0, 56, 0], [23, 22.5, 21.5], 13.5, 69.5, -0.6);
    for (const a of [0.5, 2.3, 4.3])
      P(q, Leaf, '#7fae7c', Math.sin(a) * 6.4, Math.cos(a) * 6.4, 0.6, 3.6, 5.4, 1.4, {
        rot: [0, 0, -a],
        o: 0.6,
      });
    for (let i = 0; i < 6; i++) {
      const a = (i * TAU) / 6;
      P(q, Ball, i % 2 ? '#c9c4ff' : '#dcd9ff', Math.sin(a) * 4.7, Math.cos(a) * 4.7, 1.8, 3.1, 4.5, 1.7, {
        rot: [0, 0, -a],
        o: 0.6,
        e: 0.22,
      });
    }
    P(q, Ball, '#ffe59a', 0, 0, 3.2, 2.7, 2.7, 2, { e: 0.8, o: 0.4 });
  },
  // a small witch hat with a bent tip
  witch(n) {
    const h = G(n, 0, 71.4, -2, [-0.1, 0, 0.09]);
    P(h, Cyl, '#5b478f', 0, 0, 0, 27.5, 1.8, 26, { r: 1.6 });
    P(h, Cone, '#6a55a2', 0, 10.4, 0, 18.6, 12, 17.6, { r: 4 });
    P(h, Cyl, '#f3c06a', 0, 3, 0, 18.9, 2.1, 17.9, { r: 1.6, o: 0.6 });
    const t = G(h, 0.4, 17.4, 0, [0, 0, -0.7]);
    P(t, Cone, '#6a55a2', 0, 5.4, 0, 6.8, 7.6, 6.4, { r: 2.4 });
    P(t, Star, '#ffe59a', 0, 14.4, 0, 3.8, 3.8, 1.5, { e: 0.9, r: 1, o: 0.6 });
  },
  // a bow with a tiny lantern hanging from it. The sprout stays
  ribbon(n, T) {
    const q = onBall(n, [0, 56, 0], [23, 22.5, 21.5], -14.5, 69, 0.5);
    for (const s of [-1, 1]) {
      P(q, Ball, '#e58aa6', s * 6, 1, 1.6, 5.6, 4.2, 2.4, { rot: [0, 0, s * 0.35], o: 0.7, m: CLO });
      P(q, Ball, '#c96a8a', s * 5.4, 0.8, 3, 2.6, 1.7, 1.4, { rot: [0, 0, s * 0.35], o: 0, m: CLO });
    }
    P(q, Ball, '#d9789a', 0, 0, 2.8, 2.7, 3, 2.2, { o: 0.6, m: CLO });
    // it hangs straight down beside her cheek
    P(n, Barrel, '#d9789a', -24.6, 62.4, 7.4, 0.8, 6, 0.8, { o: 0.4, rot: [0, 0, -0.34], m: CLO });
    P(n, Cone, '#c98a50', -26.6, 56, 7.6, 3.7, 1.6, 3.7, { r: 0.7, o: 0.6 });
    T('lamp', P(n, Barrel, '#ffe6a0', -26.6, 52, 7.6, 2.9, 3.3, 2.9, { e: 1.3, o: 0.6 }));
    P(n, Cyl, '#c98a50', -26.6, 48.4, 7.6, 3.4, 0.9, 3.4, { r: 0.6, o: 0.6 });
    T('glow', shine(n, '#ffb45c', 26, 0.4, -26.6, 52, 8));
  },
  // a small cloud that settled round her sprout, and a star that fell asleep on it
  cloud(n) {
    for (const [x, y, z, r] of [
      [-13, 75, 4, 7.4],
      [-4, 77, 9, 8.4],
      [7, 77, 8, 8],
      [14, 75, 1, 7],
      [7, 77, -8, 8.2],
      [-7, 77, -8, 8.4],
    ])
      P(n, Ball, '#fbf7ff', x, y, z, r, r * 0.74, r, { o: 0.6, e: 0.12 });
    P(n, Star, '#ffe59a', 10, 84, 7, 4.4, 4.4, 1.5, { rot: [-0.3, 0.3, -0.3], e: 0.9, o: 0.4, r: 1 });
  },
};

/* Dresses Luna. Every combination goes through here, for the Luna in the garden and the one in the Wardrobe.
   o: { leaf: [leaf, stem], bag, cape: [cloth, trim] or nothing, wings, hat: a key of HATS or nothing, lamp: { c, g } } */
function dressLuna(n, o) {
  const t = n.tint,
    paint = (k, h) => t[k].forEach((q) => (q.g.c = C(h))),
    plain = o.bag === '#bd8260';
  paint('leaf', o.leaf[0]);
  paint('stem', o.leaf[1]);
  paint('bag', o.bag);
  paint('flap', plain ? '#a56d51' : blend(o.bag, '#1d1430', 0.16));
  paint('strap', plain ? '#9a674e' : blend(o.bag, '#1d1430', 0.24));
  n.cape.on = !!o.cape;
  n.strap.on = !o.cape;
  if (o.cape) {
    paint('cloak', o.cape[0]);
    paint('trim', o.cape[1]);
  }
  n.wings.on = !!o.wings;
  for (const k in n.hats) n.hats[k].on = k === o.hat;
  n.sprout.on = o.hat !== 'leaf' && o.hat !== 'witch';
  paint('lamp', o.lamp.c);
  t.glow.forEach((q) => (q.glow[1] = C(o.lamp.g)));
}

// the Luna in the Wardrobe mirror, and a picture of each thing for her head
mk.mirror = () => {
  const n = mk.luna();
  n.hats.witch.on = true; // the tallest one, so the picture leaves room for it
  return n;
};
for (const k in HATS)
  mk['hat_' + k] = () => {
    const n = new Node();
    HATS[k](n, (_, q) => q);
    return n;
  };

/* ===== The village houses ===== */
const HalfRound = extrude(arcPts(23, 0, Math.PI), [0, 0.35]), // half a barrel: Nimbus's roof
  RoofLip = tube(
    arcPts(23, 0, Math.PI).map(([x, y]) => [x * 57, y * 41, 0]),
    () => 4,
    9,
  ),
  PerchRail = tube(
    arcPts(21, -Math.PI * 1.06, Math.PI * 0.06).map(([x, y]) => [x * 46, y * 38, 0]),
    () => 2.1,
    8,
  ),
  ReedRing = tube(
    arcPts(33, 0, TAU).map(([x, y]) => [x * 37.6, y * 31.6, 0]),
    () => 1.5,
    6,
  );

// a round window that glows, with a wooden rim and a cross
const roundWin = (n, x, y, z, s, turn = 0, rim = DARKW) => {
    const w = G(n, x, y, z, [0, turn, 0]);
    P(w, Cyl, rim, 0, 0, 0, s + 3.4, 2.6, s + 3.4, { rot: [Math.PI / 2, 0, 0], r: 2 });
    P(w, Cyl, '#ffdf96', 0, 0, 1.4, s, 2, s, { rot: [Math.PI / 2, 0, 0], r: 1.4, e: 1.05, o: 0.4 });
    P(w, Box, rim, 0, 0, 3.6, 0.9, s, 0.7, { o: 0 });
    P(w, Box, rim, 0, 0, 3.6, s, 0.9, 0.7, { o: 0 });
    return w;
  },
  // an arched door with boards and a knob
  arched = (n, x, y, z, w, h, turn = 0, col = '#a56d4a') => {
    const q = G(n, x, y, z, [0, turn, 0]);
    P(q, Arch, DARKW, 0, 0, 0, w + 4.4, h + 3.6, 3.4, { r: 3 });
    P(q, Arch, col, 0, -1.2, 2.4, w, h, 3, { r: 2.4, o: 0.7 });
    for (const t of [-0.34, 0.34]) P(q, Box, '#84573f', t * w, -3, 5.4, 0.6, h * 0.72, 0.4, { o: 0 });
    P(q, Ball, GOLD, w * 0.58, -h * 0.12, 6.2, 1.8, 1.8, 1.6, { e: 0.3, o: 0.4 });
    return q;
  },
  // a paper lantern on a string. y is the top of the string
  paper = (n, x, y, z, c, s = 1) => {
    P(n, Cyl, DARKW, x, y - 3, z, 0.6, 3.4, 0.6, { r: 0.4, o: 0.2, sway: 0.01 });
    P(n, Ball, c, x, y - 6 - 7 * s, z, 6.4 * s, 7.4 * s, 6.4 * s, { e: 0.8, o: 0.8, sway: 0.01 });
    P(n, Cyl, '#c98a50', x, y - 6.4, z, 3 * s, 1, 3 * s, { r: 0.7, o: 0.5, sway: 0.01 });
    P(n, Cyl, '#c98a50', x, y - 6 - 14.2 * s, z, 2.6 * s, 0.9, 2.6 * s, { r: 0.7, o: 0.5, sway: 0.01 });
  },
  tuftOf = (n, x, y, z, s, c = '#7fae7c') =>
    P(n, Ball, c, x, y, z, s * 1.4, s * 0.5, s, { o: 0.6, sp: 0.08 });

// Hoots: a hollow oak stump with a lookout on top
mk.owlhouse = () => {
  const n = new Node();
  P(n, Barrel, '#9c6b4d', 0, 42, 0, 43, 48, 36, { r: 6 });
  P(n, Cyl, '#8d5f4c', 0, 12, 0, 46, 16, 39, { r: 9 });
  for (let i = 0; i < 9; i++) {
    const a = (i * TAU) / 9 + 0.35,
      l = 10 + hz(i, 41) * 6;
    P(n, Ball, i % 2 ? '#8d5f4c' : '#9c6b4d', Math.sin(a) * 46, 5, Math.cos(a) * 38, 8, 7, l, {
      rot: [0, a, 0],
    });
  }
  // bark lines
  for (const [x, y, h] of [
    [-34, 48, 13],
    [-25, 26, 9],
    [31, 54, 14],
    [36, 30, 8],
  ]) {
    const z = 36 * Math.sqrt(Math.max(0.05, 1 - (x / 44) ** 2));
    P(n, Box, '#75503c', x, y, z + 0.4, 0.9, h, 0.8, {
      o: 0,
      r: 0.6,
      rot: [0, Math.atan2(x / 44, z / 36), 0],
    });
  }
  arched(n, -7, 25, 36.5, 13, 20);
  roundWin(n, 21, 53, 33, 8.4, 0.42);
  // the awning over his door
  for (let i = 0; i < 5; i++)
    P(n, Box, i % 2 ? '#fff0dc' : '#c9735f', -23 + i * 8, 51.4, 44, 4.2, 1.7, 10.6, {
      rot: [0.5, 0, 0],
      r: 1.3,
      o: 0.6,
    });
  // the lookout: a deck, a railing round the back and sides, and moss creeping over the edge
  P(n, Cyl, '#b5805a', 0, 94, 0, 52, 4, 44, { r: 2.6 });
  P(n, Cyl, '#cf9c70', 0, 98, 0, 46, 0.9, 38, { r: 0.7, o: 0 });
  for (let i = 0; i < 7; i++) {
    const a = 1.75 + (i * 2.78) / 6,
      x = Math.sin(a) * 46,
      z = Math.cos(a) * 38;
    P(n, Barrel, '#8d5f4c', x, 108, z, 2.3, 11, 2.3, { o: 0.7 });
  }
  P(n, PerchRail, '#b5805a', 0, 118, 0, 1, 1, 1, { o: 0.7, rot: [Math.PI / 2, 0, 0] });
  for (const [x, z, s] of [
    [-38, 25, 9],
    [-46, 6, 8],
    [40, 23, 8.4],
    [47, 0, 7],
  ])
    tuftOf(n, x, 97, z, s);
  for (const [x, l] of [
    [-43, 5],
    [41, 4],
  ])
    for (let i = 0; i < l; i++)
      P(
        n,
        Ball,
        i % 2 ? '#7fae7c' : '#6d9a72',
        x + Math.sin(i * 1.4) * 2,
        90 - i * 6.4,
        24 - Math.abs(i - 2),
        4.6 - i * 0.5,
        4 - i * 0.4,
        3.4,
        { o: 0.6, sway: 0.01 },
      );
  // a lantern hung from the branch at the side
  P(n, Barrel, '#8d5f4c', 51, 74, 10, 3.4, 13, 3.4, { rot: [0, 0, -1.15] });
  paper(n, 60, 78, 10, '#ffd08a', 0.95);
  shine(n, '#ffc46b', 150, 0.36, 0, 52, 48);
  return n;
};

// Nimbus: a pale cabin under a curved, starry roof, resting on a cloud
mk.cathouse = () => {
  const n = new Node(),
    ROOFS = ['#7d8cc9', '#97a6de'];
  for (const [x, z, s] of [
    [-50, 14, 15],
    [-30, 38, 14],
    [30, 39, 14],
    [51, 12, 15],
    [44, -26, 15],
    [-45, -26, 14],
    [0, -40, 15],
    [-10, 43, 8],
    [12, 44, 8],
  ])
    P(n, Ball, '#eef0fb', x, s * 0.42, z, s, s * 0.66, s * 0.86, { o: 0.8, sp: 0.08 });
  P(n, Box, '#e6d8c6', 0, 32, 0, 46, 30, 36, { r: 7 });
  for (const y of [18, 30, 42])
    for (const s of [-1, 1]) P(n, Box, '#c9b59f', 0, y, s * 36.2, 40, 0.7, 0.5, { o: 0, r: 0.4 });
  for (const x of [-43, 43]) for (const z of [-33, 33]) P(n, Barrel, '#cf9c70', x, 31, z, 4.4, 32, 4.4);
  // the roof is half a barrel, running from front to back
  P(n, HalfRound, ROOFS[0], 0, 58, 0, 57, 41, 45, { r: 2 });
  for (const z of [-44, 46]) P(n, RoofLip, ROOFS[1], 0, 58, z, 1, 1, 1, { o: 0.9 });
  // the gable under it, then the moon and stars
  P(n, HalfRound, '#f3e9dc', 0, 58, 44, 51, 35, 2.4, { o: 0.4, r: 1 });
  P(n, Moonlet, GOLD, 0, 76, 47.4, 9.4, 9.4, 3, { e: 0.6, o: 0.7 });
  for (const [x, y, z, s] of [
    [-37, 88, 20, 4.6],
    [38, 88, 4, 5],
    [-31, 92, -18, 4],
    [30, 93, -26, 4.4],
    [47, 78, 28, 3.6],
    [-48, 77, -2, 3.8],
  ])
    P(n, Star, '#fff0b8', x, y + 1, z, s, s, 1.6, { e: 0.9, o: 0.4, r: 1, rot: [-0.3, 0, -x * 0.018] });
  arched(n, -13, 24, 36.4, 12, 19, 0, '#8d7fb4');
  roundWin(n, 20, 36, 36, 8.6, 0, '#cf9c70');
  P(n, Box, '#cf9c70', 20, 24, 41, 11, 2, 3.4, { r: 1.4, o: 0.7 });
  for (const x of [13, 20, 27])
    P(n, Ball, ['#ffc3dd', '#fff0c4', '#cdb4f2'][(x - 13) / 7], x, 28, 42, 3.4, 3, 3, { o: 0.6, e: 0.15 });
  // wind chimes by the door
  const w = G(n, -44, 54, 46);
  P(w, Cyl, '#cf9c70', 0, 0, 0, 6.4, 1.2, 6.4, { r: 0.9, o: 0.6 });
  P(w, Cyl, DARKW, 0, 2.6, 0, 0.6, 3, 0.6, { r: 0.4, o: 0.3 }); // the hook under the roof
  P(w, Cyl, DARKW, 0, -12, 0, 0.35, 11.4, 0.35, { r: 0.2, o: 0, sway: 0.05 });
  for (let i = 0; i < 4; i++) {
    const a = (i * TAU) / 4 + 0.4;
    P(w, Cyl, DARKW, Math.sin(a) * 4, -2.6, Math.cos(a) * 4, 0.35, 2.6, 0.35, { r: 0.2, o: 0 });
    P(
      w,
      Barrel,
      ['#dfe6ff', '#cdb4f2'][i % 2],
      Math.sin(a) * 4,
      -10 - (i % 3) * 2,
      Math.cos(a) * 4,
      1.1,
      7.4 + (i % 3) * 1.6,
      1.1,
      { o: 0.4, e: 0.2, sway: 0.05 },
    );
  }
  P(w, Star, GOLD, 0, -25, 0, 3.4, 3.4, 1.3, { e: 0.7, o: 0.4, sway: 0.06 });
  shine(n, '#c9d2ff', 150, 0.34, 0, 50, 50);
  return n;
};

// Pip: an acorn-capped mushroom with a glowing chimney
mk.flyhouse = () => {
  const n = new Node();
  P(n, Barrel, '#f8ead2', 0, 26, 0, 32, 30, 28, { r: 5 });
  P(n, Cyl, '#7fae7c', 0, 1.4, 0, 40, 3, 34, { r: 2.4, o: 0.7 });
  for (let i = 0; i < 9; i++) {
    const a = (i * TAU) / 9 + 0.6;
    P(n, Leaf, i % 2 ? '#7fae7c' : '#6d9a72', Math.sin(a) * 34, 6, Math.cos(a) * 29, 5, 9.4, 2.4, {
      rot: [0.5, a, 0],
      o: 0.6,
    });
  }
  P(n, Cap, '#d98a52', 0, 66, 0, 52, 34, 46, { r: 6 });
  P(n, Cap, '#e6a066', 0, 82, 0, 36, 20, 32, { r: 5, o: 0 });
  // acorn scales, and the stalk
  for (const [k, y, q, s] of [
    [11, 62, 0.97, 6.4],
    [9, 74, 0.86, 5.8],
    [7, 85, 0.65, 5],
  ])
    for (let i = 0; i < k; i++) {
      const a = (i * TAU) / k + y;
      P(
        n,
        Ball,
        i % 2 ? '#c4743f' : '#cf8049',
        Math.sin(a) * 51 * q,
        y,
        Math.cos(a) * 45 * q,
        s,
        s * 0.8,
        s * 0.6,
        { rot: [0, a, 0], o: 0.3 },
      );
    }
  P(n, Barrel, '#8d5f4c', 3, 104, 0, 3.6, 8, 3.6, { rot: [0, 0, -0.3] });
  P(n, Leaf, '#7fae7c', 13, 108, 0, 4.6, 10, 2, { rot: [0, 0, -1.1], o: 0.7 });
  // the chimney glows, because a light lives here
  P(n, Barrel, '#b9a9b0', -28, 88, -6, 7, 14, 7);
  P(n, Cyl, '#cfc2c9', -28, 102, -6, 8.6, 2.6, 8.6, { r: 1.8 });
  P(n, Ball, '#ffe48a', -28, 105, -6, 5.4, 4, 5.4, { e: 1.4, o: 0 });
  arched(n, 0, 21, 28.6, 11, 17, 0, '#c9824a');
  roundWin(n, -21, 33, 21, 5.8, -0.72);
  roundWin(n, 21, 33, 21, 5.8, 0.72);
  // a leaf for a porch roof, and a ring of tiny lamps
  P(n, Leaf, '#8dbb86', 0, 43.6, 36, 9, 17, 3, { rot: [1.75, 0, 0], o: 0.8 });
  for (let i = 0; i < 7; i++) {
    const a = -1.2 + (i * 2.4) / 6;
    P(n, Dot, '#ffe08a', Math.sin(a) * 46, 47 - Math.cos(a) * 1.4, Math.cos(a) * 40.4, 2.6, 2.9, 2.6, {
      e: 1.2,
      o: 0.4,
    });
  }
  shine(n, '#ffd27a', 120, 0.5, -28, 108, -6);
  shine(n, '#ffc46b', 110, 0.3, 0, 34, 42);
  return n;
};

// Sionann: a reed hut on stilts, happiest beside water
mk.marshhouse = () => {
  const n = new Node(),
    REED = ['#a3b06a', '#8f9d5c', '#b7c27e'];
  for (const x of [-36, 36]) for (const z of [-28, 28]) P(n, Barrel, '#75594a', x, 11, z, 4.6, 14, 4.6);
  for (const z of [-28, 28])
    P(n, Barrel, '#8d6a55', 0, 10, z, 2.2, 36, 2.2, { rot: [0, 0, Math.PI / 2], o: 0.7 });
  P(n, Box, '#a8805f', 0, 24, 4, 49, 3.4, 42, { r: 2.4 });
  for (let i = -3; i < 4; i++) P(n, Box, '#84644c', i * 13, 27.4, 4, 0.7, 0.4, 40, { o: 0 });
  // woven walls
  P(n, Barrel, '#d8c69a', 0, 50, -3, 37, 25, 31, { r: 5 });
  for (const y of [38, 50, 62])
    P(n, ReedRing, '#a8805f', 0, y, -3, 1, 1, 1, { o: 0.3, rot: [Math.PI / 2, 0, 0] });
  // a shaggy roof in three layers
  for (const [y, w, h, k] of [
    [84, 56, 18, 0],
    [98, 42, 17, 1],
    [112, 27, 16, 2],
  ]) {
    P(n, Cone, REED[k], 0, y, -3, w, h, w * 0.86, { r: 5, sp: 0.08 });
    const c = Math.round(w / 3.4);
    for (let i = 0; i < c; i++) {
      const a = (i * TAU) / c;
      P(
        n,
        Barrel,
        REED[(k + 1 + (i % 2)) % 3],
        Math.sin(a) * w * 0.93,
        y - h - 1 - (i % 3),
        Math.cos(a) * w * 0.8 - 3,
        2.6,
        4.6,
        2.6,
        { o: 0.3, sp: 0.06 },
      );
    }
  }
  P(n, Ball, '#ffc3dd', 0, 129, -3, 5, 4.6, 5, { e: 0.2, o: 0.7 });
  for (let i = 0; i < 5; i++) {
    const a = (i * TAU) / 5;
    P(n, Ball, '#ffd9ea', Math.sin(a) * 5.4, 127, Math.cos(a) * 5.4 - 3, 3.6, 4, 3.6, { o: 0.5 });
  }
  arched(n, -9, 46, 28, 11.4, 18, 0, '#6f8f6c');
  roundWin(n, 19, 52, 24, 7.4, 0.5);
  // steps down, a railing, lily pads and a lantern on a reed
  for (let i = 0; i < 3; i++)
    P(n, Box, '#a8805f', -9, 18.4 - i * 7.6, 50 + i * 5, 13, 2.2, 4.4, { r: 1.6, o: 0.8 });
  for (const s of [-1, 1])
    P(n, Box, '#84644c', -9 + s * 9.6, 10.2, 54.4, 1.6, 12, 2.6, { r: 1, o: 0.6, rot: [-0.58, 0, 0] });
  for (const x of [-46, 14, 46]) P(n, Barrel, '#75594a', x, 34, 43, 2.3, 10, 2.3, { o: 0.7 });
  P(n, Barrel, '#a8805f', 30, 42, 43, 1.9, 17, 1.9, { rot: [0, 0, Math.PI / 2], o: 0.7 });
  for (const [x, z, s] of [
    [-50, 44, 9],
    [-40, 52, 6],
  ])
    P(n, Cyl, '#6fae7f', x, 1.4, z, s, 1.2, s * 0.8, { r: 1, o: 0.6 });
  paper(n, 46, 62, 43, '#b6ffd0', 0.9);
  P(n, Barrel, '#75594a', 46, 52, 41, 1.7, 13, 1.7, { o: 0.5 });
  shine(n, '#a9ffcf', 140, 0.34, 0, 52, 48);
  return n;
};

// Silk: a tent of draped silk, with banners and paper lanterns
mk.silkhouse = () => {
  const n = new Node(),
    SILKS = ['#a884c6', '#c3a4dd', '#f0c4d4'];
  P(n, Cyl, '#8f86ad', 0, 1, 0, 52, 3.4, 44, { r: 2.6, o: 0.8 });
  P(n, Barrel, '#fbeee4', 0, 32, 0, 42, 31, 35, { r: 6, m: CLO });
  for (let i = 0; i < 10; i++) {
    const a = (i * TAU) / 10 + 0.31;
    P(n, Barrel, i % 2 ? '#f0c4d4' : '#e3d3f0', Math.sin(a) * 41, 31, Math.cos(a) * 34, 4, 29, 4, {
      o: 0,
      m: CLO,
    });
  }
  P(n, Cone, SILKS[0], 0, 84, 0, 60, 27, 52, { r: 8, m: CLO });
  P(n, Cone, SILKS[1], 0, 108, 0, 34, 23, 30, { r: 6, m: CLO });
  // scallops along the edge of the canopy
  for (let i = 0; i < 18; i++) {
    const a = (i * TAU) / 18;
    P(n, Ball, SILKS[(i % 2) + 1], Math.sin(a) * 55, 57, Math.cos(a) * 47.6, 9.8, 6.4, 3.4, {
      rot: [0, a, 0],
      o: 0.6,
      m: CLO,
    });
    P(n, Dot, GOLD, Math.sin(a) * 56.4, 51.4, Math.cos(a) * 49, 1.7, 1.7, 1.7, { e: 0.6, o: 0 });
  }
  for (let i = 0; i < 12; i++) {
    const a = (i * TAU) / 12 + 0.2;
    P(n, Ball, SILKS[2], Math.sin(a) * 32, 87, Math.cos(a) * 28, 8, 4.4, 2.8, {
      rot: [0, a, 0],
      o: 0.5,
      m: CLO,
    });
  }
  P(n, Barrel, '#cf9c70', 0, 134, 0, 2, 7, 2, { o: 0.6 });
  P(n, Star, '#ffe59a', 0, 145, 0, 8, 8, 2.8, { e: 1, r: 1.5, o: 0.7 });
  // drapes tied back at the door
  P(n, Arch, '#5d4470', 0, 25, 34.6, 14, 23, 3, { r: 3, o: 0.7 });
  P(n, Arch, '#ffd9a0', 0, 22, 36, 9.4, 18, 2.4, { r: 2.4, o: 0, e: 0.6 });
  for (const s of [-1, 1]) {
    P(n, Ball, SILKS[1], s * 14, 34, 38, 6.4, 13, 4, { rot: [0, 0, s * 0.2], o: 0.7, m: CLO });
    P(n, Ball, SILKS[1], s * 17, 15, 38, 5, 11, 3.8, { rot: [0, 0, -s * 0.12], o: 0.7, m: CLO });
    P(n, Ball, GOLD, s * 17.6, 24, 40, 3.4, 2.2, 2.4, { e: 0.4, o: 0.4 });
    // a banner on a pole each side
    P(n, Barrel, '#cf9c70', s * 47, 28, 38, 2, 30, 2, { o: 0.7 });
    P(n, Box, s > 0 ? '#f3a6bd' : '#f0c983', s * 47 - s * 7, 42, 38.4, 6, 12, 0.9, {
      r: 0.8,
      o: 0.6,
      m: CLO,
      sway: 0.012,
    });
    P(n, Dot, '#fff3dc', s * 40, 43, 40, 3, 3, 0.8, { e: 0.4, o: 0 });
  }
  // a little arm on each pole, for the lanterns to hang from
  for (const s of [-1, 1]) {
    P(n, Barrel, '#cf9c70', s * 47, 54, 42.6, 1.5, 6.4, 1.5, { rot: [Math.PI / 2, 0, 0], o: 0.6 });
    P(n, Barrel, '#cf9c70', s * 38, 54, 46.6, 1.5, 13, 1.5, { rot: [0, 0, Math.PI / 2], o: 0.6 });
  }
  paper(n, -47, 53, 46, '#ffd08a', 0.85);
  paper(n, -30, 53, 46.6, '#f6b0c6', 0.72);
  paper(n, 30, 53, 46.6, '#cdb4f2', 0.72);
  paper(n, 47, 53, 46, '#ffd08a', 0.85);
  shine(n, '#ffb9a0', 170, 0.42, 0, 44, 50);
  return n;
};

/* ===== Seasons: tells the shaders which parts change with the time of year =====
   1 leaves, 2 evergreens, 3 grass, 4 roofs, 5 fences and posts, 6 ponds, 7 rocks. The colours are in season() in engine.js.
   The pink blossom tree is left out on purpose: it stays pink and snow-free all year */
function tagSeason(n, kind) {
  const codes = new Map(Object.entries(cols).map(([h, c]) => [c, h])),
    walk = (q) => {
      if (q.g && q.g.a === 1) {
        const [u, s] = hsl(codes.get(q.g.c) || '#808080'),
          green = u > 70 && u < 190 && s > 0.1;
        // leaves, grass and water are found by their colour. Lamps and windows never gather snow
        if (
          kind === 6
            ? q.g.c === cols['#3f9fb0']
            : kind < 4
              ? (green || kind === 2) && q.g.e < 0.3 && !(kind === 2 && u < 60)
              : q.g.e < 0.3
        )
          q.g.se = kind;
      }
      q.k.forEach(walk);
    };
  walk(n);
  return n;
}

/* ===== Recolouring: gives the wood and the cloth of a model the colours of one palette ===== */
const hexOf = new Map(), // finds a colour's code again from the numbers a part holds
  hsl = (h) => {
    const [a, b, c] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255),
      M = Math.max(a, b, c),
      m = Math.min(a, b, c),
      l = (M + m) / 2,
      d = M - m,
      s = d ? d / (1 - Math.abs(2 * l - 1)) : 0;
    let u = 0;
    if (d) u = M === a ? ((b - c) / d) % 6 : M === b ? (c - a) / d + 2 : (a - b) / d + 4;
    return [(u * 60 + 360) % 360, s, l];
  },
  blend = (a, b, t) =>
    '#' +
    [1, 3, 5]
      .map((i) => Math.round(lerp(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), t)))
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('');

// the new colour for one part, or null to leave it alone. house: greens count as cloth too, for thatch and reeds
function tintHex(h, p, house) {
  const [u, s, l] = hsl(h);
  // wood: warm browns that are not too bright. Dark stays dark and light stays light
  if (u > 8 && u < 46 && s > 0.12 && s < 0.68 && l < 0.82) {
    const t = clamp((l - 0.32) / 0.42, 0, 1);
    return t < 0.5 ? blend(p.wood[0], p.wood[1], t * 2) : blend(p.wood[1], p.wood[2], t * 2 - 1);
  }
  if (s < 0.2 || l > 0.9 || (!house && u > 70 && u < 175)) return null;
  // cloth: keeps how light or dark the part was
  return l > 0.55
    ? blend(p.cloth, '#ffffff', clamp((l - 0.55) * 1.3, 0, 0.6))
    : blend(p.cloth, '#2a1c3a', clamp((0.55 - l) * 1.2, 0, 0.45));
}

function tintModel(n, k, v) {
  const p = SWATCHES[v];
  if (!p?.wood) return;
  for (const h in cols) if (!hexOf.has(cols[h])) hexOf.set(cols[h], h);
  const keep = new Set((n.soil || []).map((q) => q.g)),
    house = /house$/.test(k),
    walk = (q) => {
      // lamps and stars keep shining in their own colour
      if (q.g && !keep.has(q.g) && q.g.e < 0.5) {
        const h = hexOf.get(q.g.c),
          to = h && tintHex(h, p, house);
        if (to) q.g.c = C(to);
      }
      q.k.forEach(walk);
    };
  walk(n);
}

/* ===== Stones: five shapes of outcrop, and four of ridge, so the same rock is not seen twice in a row ===== */
{
  const S1 = ['#a8a2ba', '#b8b2c6', '#c2bccd', '#9a94ae', '#b3a9b6'],
    MOS = '#7fb08f',
    pad = (n, x, y, z, s, c = MOS) => P(n, Ball, c, x, y, z, s * 1.5, s * 0.5, s, { o: 0.6 }),
    pile = mk.rocks;
  const shapes = [
    pile,
    // flat slabs, one on another
    () => {
      const n = new Node();
      for (const [x, y, z, a, b, c, t, q] of [
        [0, 5, 0, 34, 6, 20, 0.06, 0],
        [-4, 15.5, -2, 26, 5.4, 16, -0.24, 1],
        [5, 25, -1, 18, 4.8, 12, 0.32, 2],
        [27, 4, 12, 9, 4.6, 7, 0.5, 3],
      ])
        P(n, Rock, S1[q], x, y, z, a, b, c, { rot: [0, t, t * 0.16] });
      pad(n, -18, 21, 6, 5);
      pad(n, 8, 30, 1, 5.4);
      for (const x of [-26, -20]) P(n, Dot, '#ffc3d4', x, 13, 13 + x * 0.1, 2, 2, 2, { o: 0.4, e: 0.2 });
      return n;
    },
    // two standing stones, leaning together
    () => {
      const n = new Node();
      P(n, Rock, S1[3], -10, 22, -2, 12, 27, 10, { rot: [0, 0.4, 0.13] });
      P(n, Rock, S1[0], 14, 15, 2, 11, 19, 9, { rot: [0, -0.3, -0.2] });
      P(n, Rock, S1[2], 0, 4, 13, 12, 6, 8);
      P(n, Rock, S1[1], -27, 4, 8, 8, 5.4, 7);
      pad(n, -13, 48, -2, 5);
      pad(n, 17, 33, 2, 4.4);
      // an old spiral somebody carved, still faintly glowing
      for (let i = 0; i < 9; i++) {
        const a = i * 0.9,
          s = 0.9 + i * 0.55;
        P(
          n,
          Dot,
          '#cfe6ff',
          -9 + Math.cos(a) * s,
          25 + Math.sin(a) * s,
          8.6 - Math.abs(s) * 0.12,
          0.95,
          0.95,
          0.8,
          { o: 0, e: 0.75 },
        );
      }
      return n;
    },
    // one big mossy boulder with toadstools
    () => {
      const n = new Node();
      P(n, Rock, S1[1], 0, 15, 0, 28, 21, 19, { rot: [0, 0.5, 0] });
      P(n, Rock, S1[4], 25, 5, 11, 9, 7, 8);
      P(n, Ball, MOS, -3, 32, 0, 20, 5.4, 14, { o: 0.6, sp: 0.08 });
      P(n, Ball, '#6fa07f', -17, 24, 8, 9, 5, 7, { o: 0.5, sp: 0.08 });
      for (const [x, z, h] of [
        [-29, 11, 7],
        [-23, 16, 5],
      ]) {
        P(n, Cyl, '#fff1e2', x, h * 0.6, z, 2, h * 0.7, 2, { o: 0.5 });
        P(n, Cap, '#e8857c', x, h * 1.35, z, 5, 3.6, 5, { o: 0.7 });
      }
      return n;
    },
    // a little cairn, with wild flowers around it
    () => {
      const n = new Node();
      for (const [y, a, b, q, t] of [
        [6, 19, 8, 0, 0],
        [18, 14.5, 6.4, 2, 0.7],
        [28, 10.5, 5.2, 3, 1.6],
        [36, 7, 4, 1, 2.3],
      ])
        P(n, Rock, S1[q], Math.sin(t * 5) * 1.6, y, 0, a, b, a * 0.84, { rot: [0, t, 0] });
      P(n, Rock, S1[4], 24, 5, 8, 11, 7, 9);
      P(n, Rock, S1[3], -22, 4, 9, 9, 5.6, 8);
      pad(n, -8, 13, 11, 4.4);
      for (const [x, z, c] of [
        [-12, 17, '#fff0c4'],
        [11, 16, '#c8b4ff'],
        [29, 16, '#ffb0c8'],
      ]) {
        P(n, Cyl, '#6fa78f', x, 4, z, 0.9, 4.4, 0.9, { o: 0.3, sway: 0.08 });
        P(n, Dot, c, x, 9, z, 3, 2.4, 3, { o: 0.4, e: 0.2, sway: 0.08 });
      }
      return n;
    },
  ];
  mk.rocks = (v = 0) => shapes[Math.abs(Math.round(v) || 0) % shapes.length]();
}

/* ===== Greenery you can plant anywhere, for free ===== */
mk.bush = () => {
  const n = new Node();
  for (const [x, y, z, r, c] of [
    [0, 13, 0, 15, '#6fa58c'],
    [-13, 9, 4, 10.5, '#5c947f'],
    [13, 9, 3, 11, '#64998a'],
    [2, 8, 10, 10, '#79b096'],
  ])
    P(n, Ball, c, x, y, z, r, r * 0.88, r * 0.92, { sway: 0.025, sp: 0.12 });
  for (const [x, y, z] of [
    [-5, 21, 9],
    [8, 18, 11],
    [-14, 13, 12],
  ])
    P(n, Ball, '#97c8a8', x, y, z, 4, 2.4, 2.6, { o: 0, sway: 0.025 });
  return n;
};

mk.berrybush = () => {
  const n = new Node();
  for (const [x, y, z, r, c] of [
    [-6, 15, -2, 15, '#5a8f8a'],
    [11, 12, 1, 12.5, '#4f827f'],
    [-1, 9, 10, 11, '#6aa096'],
  ])
    P(n, Ball, c, x, y, z, r, r * 0.92, r * 0.92, { sway: 0.025, sp: 0.12 });
  // small blossoms, and berries that hold a little moonlight
  for (const [x, y, z] of [
    [-11, 24, 9],
    [6, 21, 11],
    [17, 15, 10],
    [-5, 12, 20],
  ]) {
    for (let i = 0; i < 5; i++) {
      const a = (i * TAU) / 5;
      P(n, Dot, '#efe2ff', x + Math.cos(a) * 2.4, y + Math.sin(a) * 2.4, z, 1.9, 1.9, 1.3, {
        o: 0.3,
        e: 0.25,
        sway: 0.025,
      });
    }
    P(n, Dot, '#ffe59a', x, y, z + 1, 1.4, 1.4, 1.2, { o: 0, e: 0.7, sway: 0.025 });
  }
  for (const [x, y, z] of [
    [-17, 17, 9],
    [0, 17, 16.5],
    [12, 9, 13],
    [7, 25, 6],
    [-9, 6, 18],
  ])
    P(n, Dot, '#9db4ff', x, y, z, 2.7, 2.7, 2.5, { o: 0.45, e: 0.7, sp: 0.9, sway: 0.025 });
  return n;
};

mk.mossbush = () => {
  const n = new Node();
  for (const [x, z, r, c] of [
    [-9, 0, 11, '#6d9a72'],
    [8, 2, 12, '#7fae7c'],
    [0, 8, 9, '#8dbb86'],
    [17, -4, 7, '#5b8a6c'],
  ])
    P(n, Ball, c, x, r * 0.36, z, r, r * 0.52, r * 0.82, { o: 0.7, sp: 0.06 });
  for (const [x, z, h] of [
    [-12, 6, 5],
    [-6, 9, 7],
    [11, 8, 6],
    [15, 4, 4.4],
  ]) {
    P(n, Cyl, '#a9cc94', x, 4 + h * 0.6, z, 0.6, h * 0.7, 0.6, { o: 0, sway: 0.09 });
    P(n, Dot, '#ffd9a0', x, 5 + h * 1.25, z, 1.5, 1.8, 1.5, { o: 0.3, e: 0.35, sway: 0.09 });
  }
  return n;
};

mk.weepwillow = () => {
  const n = new Node();
  P(n, Cyl, '#8d6a55', 0, 34, 0, 9.5, 38, 9.5, { r: 4 });
  for (const [s, y] of [
    [-1, 66],
    [1, 60],
  ])
    P(n, Cyl, '#8d6a55', s * 13, y, 0, 4.6, 19, 4.6, { rot: [0, 0, -s * 0.75], r: 2.4 });
  for (const [x, y, z, r, c] of [
    [0, 104, 0, 34, '#7cab78'],
    [-25, 92, 5, 24, '#6b9b70'],
    [26, 91, 3, 25, '#6b9b70'],
    [0, 90, 17, 25, '#8ab983'],
  ])
    P(n, Ball, c, x, y, z, r, r * 0.76, r * 0.92, { sway: 0.03, sp: 0.12 });
  // long curtains of leaves, open at the front so the trunk shows
  for (let i = 0; i < 15; i++) {
    const a = (i * TAU) / 15 + 0.2,
      x = Math.sin(a) * 41,
      z = Math.cos(a) * 34,
      front = Math.cos(a) > 0.72,
      top = 92 - (i % 3) * 3,
      end = front ? 62 : 26 + hz(i, 6) * 16;
    P(
      n,
      Barrel,
      ['#8ab983', '#74a676', '#9ac98e'][i % 3],
      x,
      (top + end) / 2,
      z,
      5.4 + hz(i, 2) * 2,
      (top - end) / 2,
      4.6,
      {
        o: 0.6,
        sp: 0.1,
        sway: 0.05,
      },
    );
    P(n, Dot, '#c3e6a8', x, end - 1, z, 2.6, 3.8, 2.6, { o: 0.4, e: 0.12, sway: 0.05 });
  }
  return n;
};

mk.evergreen = () => {
  const n = new Node();
  P(n, Cyl, DARKW, 0, 12, 0, 7, 15, 7, { r: 3 });
  for (const [y, r, h, c] of [
    [36, 36, 21, '#3f7a68'],
    [59, 29.5, 19, '#4a8872'],
    [80, 22.5, 17.5, '#57987e'],
    [100, 14.5, 16, '#68aa8c'],
  ])
    P(n, Cone, c, 0, y, 0, r, h, r * 0.96, { r: 6, sway: 0.018, sp: 0.1 });
  // cones, and a dusting of moonlight on the branch tips
  for (const [a, y, r] of [
    [0.4, 27, 30],
    [-0.8, 51, 24],
    [0.9, 73, 18],
  ])
    P(n, Dot, '#b57a4f', Math.sin(a) * r, y - 4, Math.cos(a) * r, 2.6, 4, 2.6, { o: 0.5, sway: 0.018 });
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4,
      l = i % 3,
      r = [32, 26, 19][l];
    P(n, Dot, '#d9f2e6', Math.sin(a) * r, [28, 51, 73][l], Math.cos(a) * r, 3.4, 1.7, 3, {
      o: 0,
      sway: 0.018,
    });
  }
  return n;
};

mk.blossomtree = () => {
  const n = new Node();
  P(n, Cyl, '#8a5f63', 0, 21, 0, 8, 25, 8, { r: 3.6 });
  P(n, Cyl, '#8a5f63', 14, 43, 2, 4.4, 15, 4.4, { rot: [0, 0, -0.8], r: 2.2 });
  P(n, Cyl, '#8a5f63', -13, 45, 1, 4.2, 14, 4.2, { rot: [0, 0, 0.75], r: 2.2 });
  for (const [x, y, z, r, c] of [
    [0, 76, -2, 32, '#f0a6c6'],
    [-27, 62, 5, 22, '#e694ba'],
    [28, 61, 4, 23, '#e694ba'],
    [2, 60, 19, 21, '#f7bcd6'],
    [8, 94, -3, 19, '#f9cadf'],
  ])
    P(n, Ball, c, x, y, z, r, r * 0.84, r * 0.9, { sway: 0.03, sp: 0.12, e: 0.08 });
  for (let i = 0; i < 9; i++) {
    const a = i * 0.72 - 2.6,
      q = i % 3;
    P(
      n,
      Dot,
      q ? '#fff0f6' : '#ffe59a',
      Math.sin(a) * (30 + q * 5),
      60 + ((i * 17) % 34),
      Math.cos(a) * 25 + 8,
      2.8,
      2.8,
      2.6,
      { o: 0.3, e: q ? 0.55 : 1, sway: 0.03 },
    );
  }
  // fallen petals
  for (const [x, z] of [
    [-17, 14],
    [12, 20],
    [24, 9],
    [-5, 24],
  ])
    P(n, Dot, '#f7bcd6', x, 1.2, z, 2.6, 0.8, 1.9, { o: 0 });
  shine(n, '#ffa6cf', 130, 0.28, 0, 68, 14);
  return n;
};

/* ===== The wild land between the biomes: a river, and a ridge with a crystal gate ===== */
mk.lilies = () => {
  const n = new Node();
  for (const [x, z, r] of [
    [-9, 3, 9],
    [8, -6, 11],
    [7, 10, 6.5],
  ])
    P(n, Cyl, '#5fae86', x, 3.4, z, r, 1.2, r * 0.82, { r: 1, o: 0.6 });
  for (let i = 0; i < 5; i++) {
    const a = (i * TAU) / 5;
    P(n, Dot, '#ffc3dd', 8 + Math.sin(a) * 3.4, 7, -6 + Math.cos(a) * 3.4, 2.7, 2.5, 2.7, {
      e: 0.35,
      o: 0.5,
    });
  }
  P(n, Dot, '#ffe59a', 8, 8.6, -6, 2, 1.8, 2, { e: 0.9, o: 0 });
  return n;
};

// heaped boulders
const cragA = (k = 1) => {
  const n = new Node(),
    s = (k * 97) % 1;
  for (const [x, z, a, h, b, c] of [
    [-20, -14, 40, 96, 36, '#77739a'],
    [22, -6, 38, 74, 34, '#8580a6'],
    [-6, 18, 34, 48, 28, '#918cb0'],
    [40, 22, 20, 26, 20, '#a09bbd'],
    [-46, 20, 20, 30, 20, '#86819f'],
  ])
    P(n, Rock, c, x, h * k * 0.55, z, a, h * k * 0.72, b, {
      rot: [0, x * 0.11 + s * 3, (s - 0.5) * 0.24],
      r: 4,
    });
  for (const [x, y, z, r] of [
    [-22, 98, -4, 17],
    [22, 78, 6, 15],
    [-4, 50, 28, 13],
  ])
    P(n, Ball, '#6f9c8c', x, y * k * 1.06, z - 5, r * 1.1, r * 0.5, r, { o: 0.5, sp: 0.08 });
  for (const [x, z, h, t, c] of [
    [46, 34, 17, -0.35, '#b58cf2'],
    [54, 26, 11, -0.6, '#8fb4ff'],
    [-54, 34, 14, 0.4, '#d79cf2'],
  ])
    P(n, Gem, c, x, h * 0.8, z, h * 0.3, h, h * 0.3, { r: 2, e: 0.45, rot: [0.15, 0, t], sp: 1 });
  return n;
};

// tall columns, packed together like organ pipes
const cragB = (k) => {
  const n = new Node();
  for (let i = 0; i < 13; i++) {
    const a = i * 2.4,
      r = 9 + 4.6 * Math.sqrt(i) * 3,
      x = Math.sin(a) * r * 1.05,
      z = Math.cos(a) * r * 0.74,
      h = (z < -4 ? 88 : z < 14 ? 62 : 32) * (0.82 + hz(i, 31) * 0.36) * k + 8;
    P(
      n,
      Log,
      ['#77739a', '#8580a6', '#918cb0', '#6d698f'][i % 4],
      x,
      h * 0.5 - 4,
      z,
      13.5,
      h * 0.5 + 4,
      12.5,
      { r: 3.4, sp: 0.12, rot: [0, i, 0] },
    );
    if (i % 3 === 0) P(n, Ball, '#6f9c8c', x, h + 0.6, z, 10.5, 2.6, 9.6, { o: 0.4, sp: 0.08 });
  }
  for (const [x, z, h, t, c] of [
    [44, 32, 15, -0.3, '#8fb4ff'],
    [-46, 33, 12, 0.35, '#d79cf2'],
  ])
    P(n, Gem, c, x, h * 0.8, z, h * 0.3, h, h * 0.3, { r: 2, e: 0.45, rot: [0.15, 0, t], sp: 1 });
  return n;
};

// wide shelves, worn by wind, with grass on the ledges
const cragC = (k) => {
  const n = new Node();
  for (const [x, y, z, a, b, c, q, t] of [
    [0, 10, 4, 60, 14, 40, '#6d698f', 0],
    [-8, 34, -4, 47, 13, 32, '#807ba2', 0.2],
    [4, 56, -9, 37, 12, 26, '#8d88ae', -0.25],
    [-5, 77, -12, 25, 11, 20, '#9c97ba', 0.4],
  ])
    P(n, Rock, q, x, y * k + (k < 0.6 ? 3 : 0), z, a, b * Math.max(k, 0.55), c, { rot: [0, t, 0], r: 4 });
  for (const [x, y, z, s] of [
    [-32, 45, 12, 10],
    [30, 66, 6, 9],
    [-6, 90, -10, 13],
    [40, 23, 22, 11],
  ])
    P(n, Ball, '#6f9c8c', x, y * k, z, s * 1.4, s * 0.34, s, { o: 0.5, sp: 0.08 });
  for (const [x, y, z] of [
    [-26, 49, 16],
    [36, 27, 28],
  ])
    P(n, Dot, '#c9b0ff', x, y * k, z, 3, 2.4, 3, { o: 0.4, e: 0.5 });
  return n;
};

// a split boulder with a crystal heart
const cragD = (k) => {
  const n = new Node();
  P(n, Rock, '#77739a', -30, 44 * k, -4, 30, 62 * k, 38, { rot: [0, 0.3, 0.14], r: 4 });
  P(n, Rock, '#8580a6', 31, 38 * k, -2, 29, 54 * k, 36, { rot: [0, -0.4, -0.17], r: 4 });
  P(n, Rock, '#918cb0', 2, 14 * k, 26, 34, 22 * k, 17, { r: 4 });
  for (const [x, z, h, t, c] of [
    [0, 4, 44, 0.02, '#a58be8'],
    [-10, 12, 30, 0.2, '#cf9bf0'],
    [11, 11, 33, -0.2, '#8fa4f0'],
    [2, 19, 19, -0.05, '#a6e6ff'],
  ])
    P(n, Gem, c, x, h * k + 6, z, h * 0.24, h * k, h * 0.24, { r: 2.4, e: 0.5, rot: [0, 0, t], sp: 1 });
  for (const [x, y, r] of [
    [-34, 100, 15],
    [35, 88, 14],
  ])
    P(n, Ball, '#6f9c8c', x, y * k, -4, r * 1.2, r * 0.36, r, { o: 0.5, sp: 0.08 });
  shine(n, '#b79cff', 120, 0.3, 0, 48 * k, 24);
  return n;
};

// one piece of the ridge. k is how tall it is, and v which of the four shapes
mk.crag = ({ k = 1, v = 0 } = {}) => [cragA, cragB, cragC, cragD][v % 4](k);

// a cluster of tall crystals, on each side of a pass
mk.gatepost = (k = 1) => {
  const n = new Node();
  P(n, Rock, '#77739a', 0, 7, 2, 28, 13, 22, { r: 4 });
  for (const [x, z, h, t, c] of [
    [0, 0, 47, 0.03, '#a084e8'],
    [-12, 6, 29, 0.24, '#cf92f0'],
    [13, 5, 32, -0.22, '#8fa8ff'],
    [3, 14, 17, -0.08, '#a9ecff'],
  ])
    P(n, Gem, c, x, h * k * 0.92, z, h * 0.26, h * k, h * 0.25, { r: 2, e: 0.42, rot: [0, 0, t], sp: 1 });
  shine(n, '#b79cff', 140, 0.35, 0, 44 * k, 8);
  return n;
};

// crystals that float over the main pass, from one post to the other
mk.gatearch = () => {
  const n = new Node();
  for (let i = 0; i <= 10; i++) {
    const a = (i / 10) * Math.PI,
      q = G(n, 0, 84 + Math.sin(a) * 62 + Math.cos(a) * 14, -Math.cos(a) * 94, [-Math.cos(a) * 1.05, 0, 0]);
    P(q, Gem, ['#d3a0ff', '#9fe4ff', '#f0a9ee'][i % 3], 0, 0, 0, 6, i === 5 ? 17 : 10 + (i % 2) * 2, 7, {
      r: 1,
      e: 0.6,
      sp: 0.95,
    });
  }
  P(n, Star, '#ffe59a', 0, 174, 0, 10, 10, 3.4, { r: 1.8, e: 1, o: 0.8 });
  shine(n, '#c9a6ff', 190, 0.45, 0, 130, 0);
  return n;
};

/* ===== The Moonlight Greenhouse: the gift for opening the Crystal Cavern ===== */
// Half its width, how high the walls go before they curve, and how far the roof rises above that
const GH = { w: 112, wall: 58, rise: 98, d: 84 };

// where the arch is at u: 0 is the top of a wall and 1 is the ridge
const archAt = (u) => [GH.w * (1 - Math.pow(u, 1.9)), GH.wall + GH.rise * (1.35 * u - 0.35 * u * u)],
  // how high the arch is, x away from the middle
  archH = (x) => archAt(Math.pow(clamp(1 - Math.abs(x) / GH.w, 0, 1), 1 / 1.9))[1],
  GhRib = ((side) =>
    [3.3, 5].map((r) =>
      tube([...side.map(([x, y]) => [-x, y]), ...side.slice(0, -1).reverse()], () => r, 8),
    ))([[GH.w, 0], [GH.w, 26], [GH.w, 46], ...[...Array(10)].map((_, i) => archAt(i / 9))]);

/* ===== Garden beds: a frame of logs, or a stone trim. Both hold the same soil ===== */
const BARK = ['#c79a68', '#bd8d5c', '#d0a673'], // honey-brown logs
  GRAIN = '#8f6240', // bark lines and tree rings
  CUT = '#e6c594', // the pale cut top of a post
  // lighter shapes than usual, because a garden can hold eighty beds
  Log = lathe(CP, 14, 0.55),
  TreeRing = torus(0.07, 12, 3);

for (const c of [...BARK, CUT]) WOODY.add(c);

// a flat square of earth, a little lower than its frame. n.soil lets game.js darken it when it is watered
function soilIn(n, w, d, y) {
  n.soil = [
    P(n, Box, '#6f4a38', 0, y - 4.6, 0, w, 4.4, d, { r: 2.4, o: 0 }),
    P(n, Box, '#96683f', 0, y - 2, 0, w - 1.6, 2, d - 1.6, { r: 1.6, o: 0, sp: 0.06 }),
  ];
  // small clods, kept near the edges so a crop never sits on one
  for (const [x, z, s, c] of [
    [-0.78, -0.6, 3, 0],
    [-0.3, -0.8, 2.1, 1],
    [0.52, -0.74, 2.7, 0],
    [0.84, -0.12, 2, 1],
    [0.74, 0.64, 3.1, 0],
    [0.16, 0.82, 2.2, 1],
    [-0.5, 0.74, 2.6, 0],
    [-0.86, 0.16, 1.9, 1],
  ])
    n.soil.push(
      P(n, Ball, c ? '#b28250' : '#7f5637', x * (w - 5), y + 0.3, z * (d - 5), s, s * 0.6, s * 0.85, {
        o: 0,
        sp: 0.08,
      }),
    );
  // the colour of each part when dry, and when wet
  n.soil = n.soil.map((q) => ({
    g: q.g,
    dry: [...q.g.c],
    wet: q.g.c.map((v, i) => v * [0.5, 0.47, 0.56][i]),
  }));
}

// w runs from 0 (dry) to 1 (freshly watered)
function wetSoil(n, w) {
  for (const { g, dry, wet } of n.soil) g.c = dry.map((v, i) => v + (wet[i] - v) * w);
  n.cache = null;
}

mk.bed = () => {
  const n = new Node();
  soilIn(n, 34, 25, 8);
  // four logs lying down, with bark lines along the parts you can see
  const log = (x, z, len, turn, i) => {
    const g = G(n, x, 6.6, z, [0, turn, 0]);
    P(g, Log, BARK[i % 3], 0, 0, 0, 5.7, len, 5.7, { rot: [0, 0, Math.PI / 2], r: 2.2, sp: 0.16 });
    for (const [a, from, to] of [
      [0.35, -0.86, 0.1],
      [0.95, -0.4, 0.84],
      [2.2, -0.2, 0.8],
      [2.8, -0.78, 0.5],
    ])
      P(
        g,
        Box,
        GRAIN,
        ((from + to) / 2) * (len - 5),
        Math.sin(a) * 5.6,
        Math.cos(a) * 5.6,
        ((to - from) / 2) * (len - 5),
        0.42,
        0.42,
        { r: 0.3, o: 0, sp: 0.05 },
      );
  };
  log(0, 28, 35, 0, 0);
  log(0, -28, 35, Math.PI, 1);
  log(37, 0, 26, Math.PI / 2, 2);
  log(-37, 0, 26, -Math.PI / 2, 0);
  // a taller post on each corner, with tree rings on its rounded top
  let i = 0;
  for (const x of [-36.4, 36.4])
    for (const z of [-27.4, 27.4]) {
      const h = 9.4 + hz(i, 3) * 1.2;
      P(n, Log, BARK[(i + 1) % 3], x, h - 1, z, 6.6, h, 6.6, { r: 2.8, sp: 0.16 });
      const y = h * 2 - 1;
      P(n, Log, CUT, x, y - 0.2, z, 5, 0.9, 5, { r: 0.8, o: 0, sp: 0.1 });
      for (const [q, k] of [
        [3.9, 0],
        [2.5, 0.35],
        [1.2, 0.6],
      ])
        P(n, TreeRing, GRAIN, x + k * (i % 2 ? 0.5 : -0.5), y + 0.7, z + k * 0.4, q, 4, q * 0.94, {
          o: 0,
          sp: 0.05,
        });
      for (const a of [0.4, -0.7])
        P(n, Box, GRAIN, x + Math.sin(a) * 6.5, h + 1 - a, z + Math.cos(a) * 6.5, 0.4, 4.4, 0.4, {
          r: 0.3,
          o: 0,
          sp: 0.05,
        });
      i++;
    }
  return n;
};

// The stone bed. The ones in the greenhouse also have star gems, which mean that any seed can grow there
mk.stonebed = (gems) => {
  const n = new Node();
  soilIn(n, 35.5, 26.5, 7);
  const edge = (x, z, w, d, i) =>
    P(n, Box, ['#c9c2d6', '#b5adc6', '#d6cfdf'][i % 3], x, 3.4 + hz(i, 3), z, w, 5 + hz(i, 5), d, {
      r: 2.6,
      o: 0.7,
    });
  for (let i = 0; i < 4; i++)
    for (const s of [-1, 1]) edge(-28.5 + i * 19, s * 29.5, 8.8, 4, i * 2 + (s > 0));
  for (let i = 0; i < 3; i++)
    for (const s of [-1, 1]) edge(s * 38.5, -18 + i * 18, 4, 8.3, i * 2 + (s > 0) + 9);
  for (const x of [-38.5, 38.5])
    for (const z of [-29.5, 29.5]) {
      P(n, Box, '#a59cb9', x, 4.5, z, 5, 6.5, 5, { r: 2.4, o: 0.7 });
      if (gems === true) P(n, Gem, '#cfe6ff', x, 14, z, 2.8, 4.6, 2.8, { e: 0.9, r: 0.8, o: 0.5 });
    }
  return n;
};

mk.glassbed = () => mk.stonebed(true);

mk.greenhouse = () => {
  const n = new Node(),
    BRZ = '#8b6a55', // weathered dark bronze
    AGED = '#9c6b4d', // old wood
    MOSS = ['#6d9a72', '#5b8a6c', '#82aa74'],
    // Each side is its own piece, so the one between Luna and the camera can fade. at: its middle
    side = (x, z) => {
      const g = G(n);
      n.sides.push({ g, x, z, f: 1, l: [] });
      return g;
    },
    glass = (to, x, y, z, w, h, t, q = {}) =>
      P(to, Box, '#cfe8ff', x, y, z, w, h, t, { a: 0.24, o: 0, r: 0.4, sp: 0.95, e: 0.16, ...q }),
    moss = (to, x, y, z, s, i) => {
      // a soft cushion made of three small tufts
      for (const [a, b, c, k] of [
        [0, 0, 0, 0.8],
        [-0.8, -0.16, 0.3, 0.56],
        [0.75, -0.14, -0.3, 0.6],
      ])
        P(
          to,
          k < 0.7 ? Dot : Mid,
          MOSS[(i + (k < 0.7 ? 1 : 0)) % 3],
          x + a * s,
          y + b * s,
          z + c * s,
          k * s,
          k * s * 0.66,
          k * s,
          {
            o: 0.5,
            sp: 0.08,
          },
        );
    },
    // a hanging vine: at is [across, up, deep] for its top, and it falls by len
    vine = (to, x, y, z, len, i, out = 0) => {
      for (let k = 0; k * 7 < len; k++) {
        const s = 5.6 - (k * 7 * 2.8) / len;
        P(
          to,
          Ball,
          MOSS[(k + i) % 3],
          x + Math.sin(k * 1.3 + i) * 3,
          y - k * 7,
          z + out + Math.cos(k * 1.7 + i) * 2,
          s * 1.2,
          s,
          s * 0.8,
          {
            o: 0.6,
            sp: 0.1,
            sway: 0.02,
          },
        );
        if (k % 3 === 1)
          P(
            to,
            Dot,
            k % 2 ? '#ffc3d4' : '#e6dcff',
            x + Math.sin(k * 1.3 + i) * 3 + 3,
            y - k * 7,
            z + out + 2.6,
            2,
            2,
            1.7,
            { o: 0.4, e: 0.25 },
          );
      }
    };
  n.sides = [];
  n.glints = [];

  // an old flagstone floor, worn lighter along the middle
  P(n, Box, '#7d748f', 0, -0.6, 2, 110, 1.6, 86, { r: 1.4, o: 0.6 });
  for (let i = 0; i < 9; i++)
    P(
      n,
      Box,
      i % 2 ? '#a69db6' : '#978ea9',
      hz(i, 7) * 3 - 1.5,
      1,
      -72 + i * 19.6,
      6 + hz(i, 2) * 2,
      0.9,
      8.4,
      { r: 0.8, o: 0, rot: [0, hz(i, 4) * 0.16 - 0.08, 0] },
    );
  // the doorstep
  P(n, Box, '#b5adc6', 0, 0.6, 96, 38, 2.6, 8, { r: 2, o: 0.8 });

  // uneven foundation stones, with moss in the joints
  const stone = (x, z, along, i) => {
    const h = 7 + hz(i, 1) * 5,
      l = 9.4 + hz(i, 2) * 2.4;
    P(
      n,
      Box,
      ['#a9a0ba', '#bdb5c9', '#968da9', '#b0a5b4'][(hz(i, 6) * 4) | 0],
      x,
      h - 2.5,
      z,
      along ? l : 6.5,
      h,
      along ? 6.5 : l,
      {
        r: 3.4,
        o: 0.8,
        rot: [0, hz(i, 9) * 0.14 - 0.07, 0],
      },
    );
    if (i % 3 === 0) moss(n, x + (along ? 6 : 0), h * 1.9 - 2.5, z + (along ? 0 : 6), 5 + hz(i, 8) * 3, i);
    if (i % 4 === 1) moss(n, x * (along ? 1 : 1.055), 2.5, z * (along ? 1.07 : 1), 6 + hz(i, 5) * 3, i + 1);
  };
  let i = 0;
  for (let z = -74; z < 80; z += 21) for (const s of [-1, 1]) stone(s * GH.w, z, false, i++);
  for (let x = -100; x <= 100; x += 20) stone(x, -GH.d, true, i++);
  for (const x of [-105, 105]) stone(x, GH.d, true, i++);

  // four arches
  const Z = [-GH.d, -28, 28, GH.d];
  Z.forEach((z, k) => {
    const g = side(0, z),
      end = k === 0 || k === 3;
    P(g, GhRib[+end], end ? AGED : BRZ, 0, 0, z, 1, 1, 1, { o: end ? 1 : 0.7, sp: 0.3 });
    if (!end) return;
    const o = k ? 1 : -1;
    // the brackets where the arch starts to curve
    for (const s of [-1, 1]) {
      P(g, Box, BRZ, s * GH.w, GH.wall, z, 6.4, 3.6, 6.4, { r: 2, o: 0.8 });
      P(g, Box, tn(BRZ, 0.85), s * GH.w, 12, z, 7, 8, 7, { r: 2.4, o: 0.8 });
      const [x, y] = archAt(0.42);
      moss(g, s * x, y + 5, z, 8, k + s + 1);
      vine(g, s * (GH.w - 1), k ? 84 : 92, z, k ? 62 : 74, k + s + 2, o * 5);
      vine(g, s * (GH.w - 13), 98, z, k ? 26 : 40, k + s + 5, o * 4);
    }
    moss(g, 9, 155, z, 9, 1);
    // a star and a moon over the ridge
    P(g, Ball, BRASS, 0, 160, z, 4, 4, 4, { o: 0.7 });
    k
      ? P(g, Star, '#ffe59a', 0, 171, z, 9, 9, 3, { e: 0.8, r: 1.6, o: 0.7 })
      : P(g, Moonlet, '#ffe9b8', -1.5, 169.6, z, 8, 8, 3, { e: 0.5, o: 0.7, rot: [0, 0, -0.35] });
  });

  // the walls and the lower part of the roof. The ridge is left open to the sky
  for (const s of [-1, 1]) {
    const g = side(s * GH.w, 0);
    for (const y of [32, GH.wall]) P(g, Box, BRZ, s * GH.w, y, 0, 2.4, 2.2, GH.d, { r: 1.2, o: 0.6 });
    for (let b = 0; b < 3; b++) {
      const z = -56 + b * 56;
      P(g, Box, BRZ, s * GH.w, 37, z, 1.8, 21, 1.8, { r: 1, o: 0.5 });
      for (const q of [-13.5, 13.5]) glass(g, s * GH.w, 38, z + q, 0.6, 19, 12);
      for (const [u, v] of [
        [0.04, 0.36],
        [0.38, 0.66],
      ]) {
        const [x0, y0] = archAt(u),
          [x1, y1] = archAt(v),
          // one pane has slipped out of the roof, and nobody has found it
          gone = s > 0 && b === 0 && u > 0.2;
        if (!gone)
          glass(g, (s * (x0 + x1)) / 2, (y0 + y1) / 2, z, 0.6, Math.hypot(x1 - x0, y1 - y0) / 2, 25.5, {
            rot: [0, 0, s * Math.atan2(x0 - x1, y1 - y0)],
          });
      }
    }
    for (const u of [0.37, 0.67]) {
      const [x, y] = archAt(u);
      P(g, Box, BRZ, s * x, y, 0, 2, 2, GH.d, { r: 1.1, o: 0.6 });
      for (const [z, r] of [
        [-52, 8],
        [-8, 6.5],
        [40, 7.5],
      ])
        moss(g, s * x, y + 2.5, z + s * 9 + u * 20, r, (z + 60) | 0);
    }
    vine(g, s * (GH.w + 4), 60, -28, 34, 3 + s);
    vine(g, s * (GH.w + 4), 60, 28 + s * 4, 26, 6 + s);
    n.glints.push([s * GH.w, 44, -44], [s * 96, 104, 20], [s * GH.w, 30, 60]);
  }
  P(side(0, 0), Box, AGED, 0, 154.5, 0, 3.4, 3, GH.d + 2, { r: 1.6, o: 0.8 });

  // the back wall, with a cracked pane and a mended one
  {
    const g = side(0, -GH.d),
      z = -GH.d;
    P(g, Box, BRZ, 0, 32, z, GH.w, 2, 2.2, { r: 1.2, o: 0.6 });
    P(g, Box, BRZ, 0, 82, z, 98, 2, 2.2, { r: 1.2, o: 0.6 });
    for (const x of [-74, -37, 0, 37, 74]) {
      const h = archH(x);
      P(g, Box, BRZ, x, (h + 12) / 2, z, 1.9, (h - 12) / 2, 1.9, { r: 1, o: 0.5 });
    }
    for (const x of [-92, -55.5, -18.5, 18.5, 55.5, 92]) {
      const h = archH(Math.abs(x) + 13);
      glass(g, x, (h + 14) / 2, z, 16.5, (h - 14) / 2, 0.6);
    }
    // the crack: three thin lines from one corner
    for (const [x, y, l, r] of [
      [-60, 66, 9, 0.7],
      [-52, 58, 6, -0.5],
      [-50, 70, 7, 1.5],
    ])
      P(g, Box, '#f2faff', x, y, z + 1.6, 0.6, l, 0.4, { r: 0.2, o: 0, e: 0.55, rot: [0, 0, r] });
    // the mended pane: two old boards and their nails
    for (const [y, r] of [
      [50, 0.32],
      [62, -0.2],
    ]) {
      P(g, Box, y > 55 ? '#8d5f4c' : '#b5805a', 55.5, y, z + (y > 55 ? 3 : 4.2), 19, 4.4, 1.5, {
        r: 1.2,
        o: 0.6,
        rot: [0, 0, r],
      });
      for (const q of [-14, 14])
        P(g, Dot, '#e2ab5c', 55.5 + q * Math.cos(r), y + q * Math.sin(r), z + 4.8, 1.3, 1.3, 1, { o: 0 });
    }
    n.glints.push([-18, 108, z + 3], [-52, 62, z + 3], [30, 60, z + 3]);
  }
  // moonlight lying across some of the panes
  const sheen = (g, x, y, z, l, rot, turn) => {
    const q = G(g, x, y, z, [0, turn, 0]);
    for (const [a, w] of [
      [0, 2.6],
      [6.5, 1.1],
    ])
      P(q, Box, '#e6f3ff', a, 0, 0, w, l, 0.3, { r: 0.2, o: 0, a: 0.34, e: 0.5, rot: [0, 0, rot] });
  };
  for (const [x, y, l] of [
    [-22, 110, 17],
    [16, 58, 15],
    [-94, 48, 14],
    [88, 54, 14],
    [50, 106, 13],
  ])
    sheen(n.sides[0].g, x, y, -GH.d + 1.4, l, -0.6, 0);
  for (const q of n.sides)
    if (q.x)
      for (const z of [-44, 12, 66])
        for (const o of [-1.4, 1.4]) sheen(q.g, q.x + o, 39, z, 14, -0.6, Math.PI / 2);

  // and one cracked pane in the side wall
  for (const [y, z, l, r] of [
    [45, 40, 8, 0.8],
    [38, 46, 6, -0.4],
  ])
    P(n.sides.find((q) => q.x < 0).g, Box, '#f2faff', -GH.w + 1.4, y, z, 0.4, l, 0.5, {
      r: 0.2,
      o: 0,
      e: 0.5,
      rot: [r, 0, 0],
    });

  // remember how solid every part was, so it can fade and come back
  const all = (q, l) => {
    if (q.g?.geo) l.push([q.g, q.g.a]);
    for (const c of q.k) all(c, l);
  };
  for (const q of n.sides) all(q.g, q.l);
  return n;
};

// Fades the sides that stand between Luna and the camera. want(side) says whether one should fade
function fadeGlass(n, dt, want) {
  let busy = false;
  for (const q of n.sides) {
    const to = want(q) ? 0.34 : 1;
    if (q.f === to) continue;
    busy = true;
    q.f = Math.abs(to - q.f) < 0.02 ? to : q.f + (to - q.f) * Math.min(1, dt * 7);
    for (const [g, a] of q.l) g.a = a * (a < 1 ? 0.45 + 0.55 * q.f : q.f);
  }
  if (busy) n.cache = null;
}

MODELS.push(
  [
    'greenhouse',
    'Moonlight Greenhouse',
    'Any seed from anywhere grows inside. A gift for opening the Cavern.',
    0,
  ],
  ['glassbed', 'Greenhouse bed', 'Stone trim and star gems. Every seed is welcome.', 0],
  ['marsh', 'Sionann', 'The Pond Keeper, a river otter. Brings rain, and knows how hybrids grow.', 1],
  ['silk', 'Silk', 'The Lantern Weaver. Mends your light, and knows the crystals.', 2],
  ['marshspot', 'Sionann’s waterside stool', 'Where Sionann waits, beside the pond.', 1],
  ['silkspot', 'Silk’s loom', 'Where Silk weaves light into lanterns.', 2],
  ['owlhouse', 'Hoots’ Treehouse', 'A hollow oak stump with a lookout on top.', 0],
  ['cathouse', 'Nimbus’s Starlight Cabin', 'The best roof in the village for naps.', 0],
  ['flyhouse', 'Pip’s Cozy Nook', 'You can always tell when Pip is home.', 0],
  ['marshhouse', 'Sionann’s Pondside Shack', 'Happiest on stilts, beside the water.', 1],
  ['silkhouse', 'Silk’s Lantern Cottage', 'Draped in silk and full of light.', 2],
  ['reedlamp', 'Reed lantern', 'Sionann’s blueprint.', 1],
  ['silkline', 'Silk lantern line', 'Silk’s blueprint.', 2],
  ['can', 'Copper watering can', 'Part of Sionann’s story.', 1],
  ['spool', 'Spool of moonthread', 'Part of Silk’s story.', 2],
  ['bush', 'Leafy bush', 'Free to plant, in Greenery.', 0],
  ['berrybush', 'Moonberry bush', 'Its berries hold a little moonlight.', 0],
  ['mossbush', 'Mossy shrub', 'Low enough to walk through.', 0],
  ['weepwillow', 'Weeping willow', 'Lovely beside water.', 0],
  ['evergreen', 'Cozy evergreen', 'With a dusting of moonlight.', 0],
  ['blossomtree', 'Blossom tree', 'It glows softly all night.', 0],
  ['crag', 'Ridge rocks', 'Part of the ridge between the marsh and the cavern.', 2],
  ['gatepost', 'Gate crystals', 'They stand on each side of a mountain pass.', 2],
  ['lilies', 'River lilies', 'They drift on the river between the meadow and the marsh.', 1],
  ['stonebed', 'Stone bed', 'The same soil, with a trim of old stone.', 0],
  ['flowers', 'Flower patch', 'Meadow blueprint.', 0],
  ['stool', 'Mushroom stool', 'Meadow blueprint.', 0],
  ['gazebo', 'Garden gazebo', 'Meadow blueprint.', 0],
  ['mapmaker', 'The Mapmaker', 'A fox who visits once a season, with half a chart.', 0],
  ['minstrel', 'The Traveling Minstrel', 'A cricket with a fiddle, and a tune for every fire.', 0],
  ['cloudwatcher', 'The Cloud-Watcher', 'A bunny who follows the falling stars.', 2],
  ['moonstring', 'Woven string lights', 'Silk wove them, and Nimbus worried about them.', 2],
  ['watchstand', 'Pebble’s old watch', 'It is not broken. It is only... pointing.', 0],
  ['snailcaravan', 'Dawdle', 'The Snail Caravan. He set off as soon as he heard the bell.', 1],
  ['tilestall', 'Silk’s tile stall', 'Two and two, until everything has a friend.', 1],
  ['marketfountain', 'Market fountain', 'The snail on top is asleep.', 1],
  ['marketarch', 'Market sign', 'A snail, a star and a heart.', 1],
  ['moongate', 'The Moon Gate', 'Very old, and very round.', 1],
  ['moonarch', 'Little Moon Gate', 'For a garden of your own.', 1],
  ['glowstone', 'Glowing path', 'Marsh blueprint.', 1],
  ['caplamp', 'Glowcap lamp', 'Marsh blueprint.', 1],
  ['lilypond', 'Little lily pond', 'Marsh blueprint.', 1],
  ['bridge', 'Wooden bridge', 'Marsh blueprint. Luna can cross ponds on it.', 1],
  ['gempath', 'Gemstone path', 'Cavern blueprint.', 2],
  ['crystalarch', 'Crystal arch', 'Cavern blueprint.', 2],
  ['starbowl', 'Starfire bowl', 'Cavern blueprint.', 2],
  ['moonharp', 'Moon harp', 'Cavern blueprint.', 2],
);

/* ===== Act 1: the postbox, the well and the old lanterns. Each has a sad look and a mended one ===== */
mk.postbox = () => {
  const n = new Node();
  P(n, Barrel, '#8d5f4c', 0, 17, 0, 4, 19, 4);
  P(n, Ball, '#7fae7c', 6, 2, 5, 8, 4, 6, { o: 0.6 });
  P(n, Ball, '#8dbb86', -7, 2, 3, 7, 3.4, 5, { o: 0.6 });
  const box = (n.box = G(n, 0, 43, 0));
  P(box, Box, '#b5805a', 0, 0, 0, 12.5, 9.5, 9.5, { r: 3 });
  P(box, HalfRound, '#c9735f', 0, 8, 0, 15, 9.5, 12, { r: 2 });
  P(box, Box, '#5d3f3a', 0, 2.4, 9.8, 7.4, 1.5, 0.8, { r: 0.8, o: 0 });
  P(box, Moonlet, '#ffe59a', 0, 13, 12.4, 3.6, 3.6, 1.2, { e: 0.5, o: 0.4 });
  // a little flag, up when a letter is waiting
  n.flag = G(box, 14, -3, 0);
  P(n.flag, Barrel, '#8d5f4c', 0, 7, 0, 1.2, 8, 1.2, { o: 0.4 });
  P(n.flag, Box, '#ffd98a', 4, 12.4, 0, 4.2, 3, 0.9, { r: 0.8, o: 0.6, e: 0.4 });
  // the letter itself, peeping out
  n.mail = G(box, 0, 3.4, 11.6, [0.25, 0, 0.06]);
  P(n.mail, Box, '#fff3dc', 0, 0, 0, 6, 3.8, 0.7, { r: 0.5, o: 0.6, e: 0.35 });
  P(n.mail, Heart, '#e58aa6', 0, 0.4, 0.9, 1.5, 1.5, 0.5, { o: 0, e: 0.3 });
  n.glowy = G(n);
  shine(n.glowy, '#ffd98a', 90, 0.45, 0, 46, 14);
  // cobwebs and a missing plank while it is broken
  n.sad = G(n);
  P(n.sad, Box, '#8d5f4c', 9, 34, 11, 7, 1.6, 1, { rot: [0, 0, 0.6], r: 0.8, o: 0.6 });
  P(n.sad, Ball, '#7fae7c', -9, 53, 4, 6, 3, 5, { o: 0.6 });
  return n;
};
idle.postbox = (n, T) => {
  const ok = !!S.glade.post,
    mail = ok && S.glade.wait >= 0;
  n.sad.on = !ok;
  n.box.r = ok
    ? [0, 0, mail ? Math.max(0, Math.sin(T * 5)) * Math.max(0, Math.sin(T * 0.9)) * 0.07 : 0]
    : [0.06, 0, -0.2];
  n.flag.on = ok;
  n.flag.r = [0, 0, mail ? 0 : -1.4];
  n.mail.on = n.glowy.on = mail;
};

mk.well = () => {
  const n = new Node();
  P(n, Cyl, '#8f88a6', 0, 9, 0, 32, 11, 28, { r: 4 });
  for (let i = 0; i < 12; i++) {
    const a = (i * TAU) / 12,
      up = i % 2;
    P(n, Box, up ? '#a9a3b8' : '#bdb7ca', Math.sin(a) * 30, 20, Math.cos(a) * 26, 8.4, 5, 5, {
      rot: [0, a, 0],
      r: 2.4,
    });
    P(n, Ball, '#7d7694', Math.sin(a + 0.26) * 32.6, 8, Math.cos(a + 0.26) * 28.4, 4, 2.6, 1.2, {
      rot: [0, a + 0.26, 0],
      o: 0,
    });
  }
  P(n, Cyl, '#2f2a52', 0, 20, 0, 24.5, 1.4, 21, { r: 1, o: 0 });
  n.water = G(n);
  P(n.water, Cyl, '#5cc4cb', 0, 21.4, 0, 24, 1.2, 20.5, { r: 1, o: 0, e: 0, sp: 0.1, m: WAT });
  shine(n.water, '#8fe3ff', 130, 0.4, 0, 30, 6);
  n.stars = [0, 1, 2, 3].map((i) => {
    const q = G(n.water, 0, 24, 0);
    P(q, Star, '#fff3c4', 0, 0, 0, 2.6, 2.6, 0.9, { e: 1.2, o: 0.2, r: 0.6 });
    q.a = i;
    return q;
  });
  for (const s of [-1, 1]) P(n, Barrel, '#8d5f4c', s * 27, 42, 0, 3.4, 26, 3.4);
  n.roof = G(n, 0, 66, 0);
  P(n.roof, Barrel, '#b5805a', 0, 0, 0, 2.4, 29, 2.4, { rot: [0, 0, Math.PI / 2] });
  P(n.roof, Cone, '#8a6fae', 0, 16, 0, 38, 14, 30, { r: 5 });
  P(n.roof, Cone, '#a488c8', 0, 25, 0, 21, 9, 17, { r: 4, o: 0.6 });
  P(n.roof, Moonlet, GOLD, 0, 39, 0, 6, 6, 2, { e: 0.6, o: 0.6 });
  // the bucket on its rope
  n.pail = G(n, 0, 65.4, 0); // tied to the beam under the roof
  P(n.pail, Cyl, '#d8c69a', 0, -9, 0, 0.7, 9, 0.7, { o: 0.3 });
  P(n.pail, Cyl, '#b5805a', 0, -22, 0, 5.6, 5, 5.6, { r: 1.6 });
  P(n.pail, Cyl, '#8d5f4c', 0, -20, 0, 6, 0.9, 6, { r: 0.6, o: 0.4 });
  for (const [x, z, s] of [
    [-33, 14, 9],
    [30, 20, 8],
    [35, -8, 7],
  ])
    P(n, Ball, '#7fae7c', x, 2, z, s * 1.3, s * 0.5, s, { o: 0.6 });
  n.sad = G(n);
  for (const [x, y, z, l, t] of [
    [-9, 23, 6, 21, 0.4],
    [8, 24, -5, 19, -0.5],
  ])
    P(n.sad, Box, '#8d5f4c', x, y, z, l, 1.6, 4, { rot: [0, t, 0.05], r: 1 });
  P(n.sad, Ball, '#6d9a72', 12, 22, 18, 12, 5, 7, { o: 0.6 });
  return n;
};
idle.well = (n, T) => {
  const ok = !!S.glade.well;
  n.water.on = n.pail.on = ok;
  n.sad.on = !ok;
  n.roof.r = ok ? [0, 0, 0] : [0.05, 0, 0.13];
  n.pail.r = [0, 0, Math.sin(T * 1.1) * 0.05];
  n.stars.forEach((q) => {
    const a = T * 0.5 + q.a * 1.57;
    q.p = [Math.cos(a) * 14, 24 + Math.sin(T * 1.6 + q.a * 2) * 2, Math.sin(a) * 11];
    q.r = [-0.9, 0, T + q.a];
  });
};

// three small stone lanterns, and the tall one in the middle of the meadow
const stoneLamp =
  (big, light = '#ffe6a0', halo = '#ffc46b') =>
  () => {
    const n = new Node(),
      k = big ? 2 : 1,
      B = (geo, c, x, y, z, sx, sy, sz, q) => P(n, geo, c, x * k, y * k, z * k, sx * k, sy * k, sz * k, q);
    B(Cyl, '#8f88a6', 0, 3, 0, 15.5, 4, 14, { r: 3 });
    if (big) B(Cyl, '#7f789a', 0, 1, 0, 18, 2, 16.4, { r: 2 });
    B(Barrel, '#a9a3b8', 0, 20, 0, 6.4, 16, 6.4);
    B(Cyl, '#bdb7ca', 0, 36, 0, 12, 3, 11.4, { r: 2 });
    for (const [x, z] of [
      [-8, -7],
      [8, -7],
      [-8, 7],
      [8, 7],
    ])
      B(Barrel, '#a9a3b8', x, 47, z, 1.8, 10, 1.8, { o: 0.7 });
    B(Cap, '#7f789a', 0, 57, 0, 17, 9, 16, { r: 3 });
    B(Ball, '#9d95b4', 0, 67, 0, 3.6, 4, 3.6, { o: 0.7 });
    B(Ball, '#7fae7c', -9, 60, 6, 6, 3, 5, { o: 0.6 });
    B(Ball, '#6d9a72', 11, 4, 9, 8, 3.6, 6, { o: 0.6 });
    B(Ball, '#8dbb86', -12, 4, 6, 7, 3.4, 6, { o: 0.6 });
    if (big) {
      // a crescent on top, and moonflowers carved around the middle
      P(n, Moonlet, GOLD, 0, 148, 0, 9, 9, 3, { e: 0.5, o: 0.6 });
      for (let i = 0; i < 6; i++) {
        const a = (i * TAU) / 6;
        P(n, Dot, '#cfd9ff', Math.sin(a) * 13.4, 42, Math.cos(a) * 13.4, 3.4, 3.4, 1.4, {
          rot: [0, a, 0],
          o: 0.4,
          e: 0.15,
        });
      }
    }
    n.cold = G(n);
    P(n.cold, Ball, '#6f79a8', 0, 45 * k, 0, 4 * k, 5 * k, 4 * k, { e: 0.12, o: 0.5 });
    n.lit = G(n);
    P(n.lit, Ball, light, 0, 47 * k, 0, 5.6 * k, 7 * k, 5.6 * k, { e: 1.5, o: 0.4 });
    shine(n.lit, halo, 120 * k, 0.7, 0, 48 * k, 0);
    return n;
  };
for (const i of [0, 1, 2]) {
  mk['oldlamp' + i] = stoneLamp(false);
  idle['oldlamp' + i] = (n) => (n.cold.on = !(n.lit.on = !!S.glade.lit[i]));
}
for (const i of [0, 1, 2]) {
  mk['mirelamp' + i] = stoneLamp(false, '#c8ffe6', '#6fe6c0');
  idle['mirelamp' + i] = (n) => (n.cold.on = !(n.lit.on = !!S.mire.lit[i]));
}
mk.marshlamp = stoneLamp(true, '#c8ffe6', '#6fe6c0');
idle.marshlamp = (n) => (n.cold.on = !(n.lit.on = !!S.mire.lamp));
for (const i of [0, 1, 2]) {
  mk['peaklamp' + i] = stoneLamp(false, '#e9dcff', '#b18cff');
  idle['peaklamp' + i] = (n) => (n.cold.on = !(n.lit.on = !!S.peak.lit[i]));
}
mk.cavernlamp = stoneLamp(true, '#e9dcff', '#b18cff');
idle.cavernlamp = (n) => (n.cold.on = !(n.lit.on = !!S.peak.lamp));
mk.meadowlamp = stoneLamp(true);
idle.meadowlamp = (n) => (n.cold.on = !(n.lit.on = !!S.glade.lamp));

/* ===== Act 2: the jetty, the fish and Bramble's bakery ===== */
// the bank is at z = 0, and it reaches out over the water, away from the camera
mk.jetty = () => {
  const n = new Node();
  n.ok = G(n);
  n.sad = G(n);
  for (let i = 0; i < 9; i++) {
    const z = 14 - i * 10;
    P(n.ok, Box, i % 2 ? '#b5805a' : '#c08a62', 0, 11, z, 26, 1.8, 4.5, { r: 1.4, o: 0.7 });
    if (![2, 4, 5, 7].includes(i))
      P(n.sad, Box, '#8d6a55', (i % 3) * 3 - 3, 10.4, z, 24, 1.6, 4.2, {
        r: 1.3,
        o: 0.7,
        rot: [0.06, 0.1 * (i % 2 ? 1 : -1), 0.07],
      });
  }
  // two long beams carry the planks
  for (const x of [-22.6, 22.6])
    P(n, Barrel, '#75594a', x, 7, -27, 2.4, 42, 2.4, { rot: [Math.PI / 2, 0, 0], o: 0.7 });
  for (const x of [-26, 26])
    for (const z of [12, -28, -66]) {
      P(n, Barrel, '#75594a', x, 9, z, 3.2, 14, 3.2);
      P(n, Ball, '#8d6a55', x, 23, z, 3.8, 2.4, 3.8, { o: 0.6 });
    }
  // a little lantern at the end, and a bucket for later
  const l = G(n.ok, -26, 31, -66);
  P(l, Barrel, '#75594a', 0, -4, 0, 1.4, 7, 1.4, { o: 0.4 });
  P(l, Barrel, '#c8ffe6', 0, 6, 0, 4, 5, 4, { e: 1.2, o: 0.6 });
  P(l, Cone, '#c98a50', 0, 13, 0, 5.4, 2.8, 5.4, { r: 0.8, o: 0.6 });
  shine(l, '#8ff0d2', 90, 0.5, 0, 6, 2);
  P(n.ok, Cyl, '#b5805a', 16, 18, -4, 6, 5.6, 6, { r: 1.4 });
  P(n.ok, Cyl, '#5cc4cb', 16, 23, -4, 5, 0.8, 5, { r: 0.6, o: 0, e: 0.25, sp: 0.2, m: WAT });
  return n;
};

// a float: a red cap and a white tummy
mk.bobber = () => {
  const n = new Node();
  P(n, Ball, '#fff3dc', 0, 0, 0, 3.6, 3.6, 3.6);
  P(n, Ball, '#e86a5c', 0, 1.2, 0, 3.8, 3, 3.8, { o: 0.5 });
  P(n, Barrel, '#8d5f4c', 0, 6, 0, 0.8, 3.4, 0.8, { o: 0.3 });
  shine(n, '#ffd98a', 40, 0.5, 0, 3, 0);
  return n;
};

const fishOf =
  (body, belly, fin, s = 1, tail) =>
  () => {
    const n = new Node(),
      q = G(n, 0, 14 * s, 0, [0, 0.25, 0.12]);
    q.s = [s, s, s];
    P(q, Ball, body, 0, 0, 0, 14, 9, 6, { e: 0.12 });
    P(q, Ball, belly, 1, -2.6, 0, 11.6, 6, 5.6, { o: 0, e: 0.12 });
    if (tail)
      P(q, Moonlet, fin, -20.4, 0, 0, 9, 9, 2.4, { e: 0.4 }); // the round side joins the body
    else
      for (const t of [-1, 1])
        P(q, Ball, fin, -16, t * 4, 0, 5.6, 3.4, 1.4, { rot: [0, 0, t * -0.7], e: 0.25 });
    P(q, Ball, fin, -1, 9, 0, 6, 3.4, 1.3, { rot: [0, 0, 0.35], e: 0.25 });
    P(q, Ball, fin, 2, -3, 5.8, 3.6, 2.2, 1.2, { rot: [0, 0.4, -0.5], e: 0.25 });
    P(q, Ball, '#ffffff', 8, 2.2, 4.4, 2.9, 2.9, 1.8, { o: 0.4 });
    P(q, Dot, INKY, 8.7, 2.2, 5.8, 1.6, 1.8, 1, { o: 0 });
    P(q, Dot, '#ffffff', 9.3, 3.1, 6.6, 0.6, 0.6, 0.4, { o: 0, e: 0.8 });
    P(q, Ball, '#ffb0c0', 6, -1.6, 5.2, 1.7, 1, 0.8, { o: 0 });
    shine(n, body, 60 * s, 0.4, 0, 14 * s, 6);
    n.q = q;
    return n;
  };
mk.fish_moonfin = fishOf('#9db8f2', '#eef2ff', '#ffe59a', 1, true);
mk.fish_gill = fishOf('#7fdcc0', '#eafff2', '#ffc3dd', 0.78);
mk.fish_whisker = () => {
  const n = fishOf('#8f86b8', '#e6def5', '#b9aede', 1.35)();
  for (const t of [-1, 1]) {
    P(n.q, Barrel, '#e6def5', 13, -2 - t * 0.6, t * 3, 0.7, 6.4, 0.7, { o: 0.3, rot: [t * 0.5, 0, -1.9] });
    P(n.q, Barrel, '#e6def5', 12, 0.4, t * 3.4, 0.6, 5, 0.6, { o: 0.3, rot: [t * 0.6, 0, -1.4] });
  }
  P(n.q, Ball, '#ffffff', 8, 6, 4.4, 2.8, 0.9, 1.2, { o: 0.3, rot: [0, 0, 0.3] });
  return n;
};
mk.fish_glass = () => {
  const n = new Node();
  for (const [x, y, h, t, col] of [
    [0, 13, 12, 0.15, '#bff3ff'],
    [-7, 9, 8, 0.6, '#ffe9b0'],
    [7, 8, 7, -0.5, '#d9c9ff'],
  ])
    P(n, Gem, col, x, y, 0, h * 0.5, h, h * 0.3, { r: 0.8, e: 0.4, sp: 0.95, o: 0.7, rot: [0, 0, t] });
  shine(n, '#bff3ff', 56, 0.45, 0, 12, 4);
  return n;
};
mk.fish_bottle = () => {
  const n = new Node(),
    q = G(n, 0, 12, 0, [0, 0, 0.35]);
  P(q, Barrel, '#8fd6c4', 0, 0, 0, 7, 9, 7, { sp: 0.9, e: 0.12 });
  P(q, Barrel, '#8fd6c4', 0, 11, 0, 3, 4.6, 3, { sp: 0.9 });
  P(q, Barrel, '#c98a50', 0, 16, 0, 2.6, 2.4, 2.6, { o: 0.6 });
  P(q, Box, '#fff3dc', 0, -1, 6.4, 4.6, 3.6, 0.8, { r: 0.8, o: 0.4 });
  for (const [x, y] of [
    [-1.8, -1],
    [1.4, 0.4],
    [0.4, -2.2],
  ])
    P(q, Dot, '#8a6a4a', x, y, 7.4, 0.9, 1.2, 0.5, { o: 0 });
  return n;
};
mk.fish_boot = () => {
  const n = new Node();
  P(n, Barrel, '#8d5f4c', -3, 15, 0, 6.4, 10, 6);
  P(n, Ball, '#9c6b4d', 3, 5.4, 0, 11, 5.4, 6.6);
  P(n, Cyl, '#5d3f3a', 2, 1.4, 0, 12, 1.6, 7, { r: 1.2, o: 0.5 });
  P(n, Cyl, '#c98a50', -3, 24, 0, 7.2, 1.8, 6.8, { r: 1.2, o: 0.6 });
  P(n, Ball, '#7fae7c', 1, 25.4, 2, 4.4, 2.4, 3.4, { o: 0.5 });
  P(n, Drop, '#a9e6ff', 5, 11.8, 3, 1.6, 2.4, 1.6, { e: 0.4, o: 0.3 });
  return n;
};
// --- Bramble's treats ---
mk.treat_tart = () => {
  const n = new Node();
  P(n, Cyl, '#d9a066', 0, 5, 0, 13, 4.4, 13, { r: 2.4 });
  P(n, Cyl, '#7d86e0', 0, 8.8, 0, 10.4, 1.4, 10.4, { r: 1, o: 0, e: 0.25, sp: 0.9 });
  for (let i = 0; i < 6; i++) {
    const a = (i * TAU) / 6;
    P(n, Ball, '#9db4ff', Math.sin(a) * 6, 10.6, Math.cos(a) * 6, 2.8, 2.6, 2.8, { e: 0.4, sp: 0.9, o: 0.5 });
  }
  P(n, Star, '#fff3dc', 0, 12, 0, 3.4, 3.4, 1.4, { rot: [-1.4, 0, 0], o: 0.5, r: 0.8 });
  return n;
};
mk.treat_bun = () => {
  const n = new Node();
  P(n, Ball, '#e6a860', 0, 7, 0, 13, 8.4, 12);
  P(n, Ball, '#f3c67f', 0, 10, 0, 10, 6, 9, { o: 0, e: 0.15 });
  for (const t of [-0.5, 0.5])
    P(n, Box, '#fff3dc', 0, 14.4, 0, 7, 0.9, 1.5, { rot: [0, t * 1.6, 0], r: 0.7, o: 0, e: 0.2 });
  shine(n, '#ffc46b', 60, 0.4, 0, 10, 4);
  return n;
};
mk.treat_pie = () => {
  const n = new Node();
  P(n, Cyl, '#a9b8d8', 0, 4, 0, 15, 3.6, 13, { r: 2.4 });
  P(n, Ball, '#e0b070', 0, 7, 0, 13.4, 5.6, 11.6);
  P(n, Moonlet, '#fff3dc', 0, 12.9, 1, 4.6, 4.6, 1.6, { rot: [-1.48, 0, 0], o: 0.4 });
  for (let i = 0; i < 9; i++) {
    const a = (i * TAU) / 9;
    P(n, Ball, '#d29a58', Math.sin(a) * 13.4, 6.6, Math.cos(a) * 11.6, 2.6, 2, 2.6, { o: 0.4 });
  }
  return n;
};
// Bramble the badger, beside a bakery on wheels
mk.bakery = () => {
  const n = new Node(),
    k = G(n, -10, 0, -4);
  for (const x of [-30, 30]) {
    P(k, Cyl, '#8d5f4c', x, 12, 20, 11, 2.6, 11, { rot: [Math.PI / 2, 0, 0], r: 1.6 });
    P(k, Cyl, '#c98a50', x, 12, 22.6, 4, 1.4, 4, { rot: [Math.PI / 2, 0, 0], r: 0.8, o: 0.5 });
  }
  P(k, Box, '#b5805a', 0, 24, 0, 44, 12, 20, { r: 4 });
  P(k, Box, '#cf9c70', 0, 37, 2, 46, 2.4, 23, { r: 1.8 });
  for (const x of [-28, 0, 28]) P(k, Box, '#8d5f4c', x, 24, 20.4, 0.8, 9, 0.6, { o: 0 });
  // the oven, with its warm mouth
  P(k, Ball, '#c4806a', -22, 48, -4, 17, 15, 13);
  P(k, Arch, '#5d3f3a', -22, 46, 8, 9, 8.4, 3, { r: 2 });
  P(k, Arch, '#ffb45c', -22, 45, 10, 6.4, 6, 2.4, { e: 1.2, r: 1.6, o: 0.4 });
  P(k, Barrel, '#a56d5a', -30, 68, -8, 4.6, 11, 4.6);
  P(k, Cyl, '#8d5f4c', -30, 79, -8, 6, 1.8, 6, { r: 1.2, o: 0.7 });
  for (const x of [-42, 42]) P(k, Barrel, '#8d5f4c', x, 60, -14, 2.6, 26, 2.6);
  // the striped awning
  for (let i = 0; i < 9; i++)
    P(k, Box, i % 2 ? '#fff0dc' : '#d9789a', -44 + i * 11, 86, -2, 5.7, 1.8, 21, {
      rot: [0.3, 0, 0],
      r: 1.4,
      o: 0.6,
    });
  for (let i = 0; i < 9; i++)
    P(k, Ball, i % 2 ? '#fff0dc' : '#d9789a', -44 + i * 11, 79.4, 18, 5.6, 4, 2, { o: 0.5 });
  // today's baking
  for (const [x, z, col] of [
    [6, 8, '#e6a860'],
    [18, 4, '#d9a066'],
    [30, 9, '#e6a860'],
    [18, 14, '#f3c67f'],
  ])
    P(k, Ball, col, x, 42, z, 5.4, 3.6, 5);
  P(k, Cyl, '#7d86e0', 18, 44.4, 4, 3.6, 0.8, 3.4, { r: 0.6, o: 0, e: 0.3 });
  shine(k, '#ffb45c', 130, 0.45, -22, 48, 18);
  // Bramble, as round and warm as a loaf. He stands beside his cart, clear of the awning
  const b = (n.bram = G(n, 73, 0, 16, [0, -0.22, 0]));
  const f = '#8d8798',
    w = '#fbf4ea',
    ink = '#4a4358',
    white = '#fff8ee';
  for (const s of [-1, 1]) P(b, Ball, ink, s * 11, 3.4, 6, 8.4, 4, 10);
  // big shoulders, and a bigger tummy
  P(b, Pear, f, 0, 29, -1, 21.6, 27, 19, { r: 6 });
  P(b, Ball, f, 0, 24, 3.4, 32, 22.4, 26);
  // the apron, its bib, a pocket and a wooden spoon
  P(b, Ball, '#fff0dc', 0, 23.6, 12.4, 23, 18.6, 19.4, { o: 0.5, m: CLO });
  P(b, Ball, '#fff0dc', 0, 38, 8.4, 11.6, 10, 12.2, { o: 0.4, m: CLO });
  P(b, RingF, '#e58aa6', 0, 47.6, 0, 16.4, 17, 14.6, { m: CLO, o: 0.8 }); // a neckerchief
  P(b, Cone, '#e58aa6', 0, 40, 14.4, 5.6, 5.4, 2, { rot: [Math.PI + 0.24, 0, 0], r: 1.4, m: CLO, o: 0.7 });
  const pk = G(b, 0, 17, 30.2, [0.3, 0, 0]);
  P(pk, Barrel, '#c98a50', 3, 5, -0.6, 1, 7, 1, { o: 0.4, rot: [0, 0, -0.16] });
  P(pk, Ball, '#d9a066', 4.4, 12.6, -0.6, 2.6, 3.4, 1.4, { o: 0.4, rot: [0, 0, -0.16] });
  P(pk, Box, '#e58aa6', 0, 0, 0, 7.4, 5.4, 1.6, { r: 1.6, o: 0.6, m: CLO });
  P(pk, Heart, '#fff0dc', -1, 0, 1.7, 2.6, 2.6, 0.7, { o: 0, r: 0.5 });
  n.arms = [-1, 1].map((s) => {
    const a = G(b, s * 23, 39, 12, [-0.9, 0, 0]);
    P(a, Ball, f, s * 3, -7.4, 1, 7, 11.4, 7.2, { rot: [0, 0, s * 0.1] });
    P(a, Ball, white, s * 1.6, -14, 1.4, 6.4, 3.2, 6.6, { m: CLO, o: 0.5 }); // rolled sleeves
    P(a, Ball, ink, -s * 0.6, -19.4, 1.6, 5.6, 5, 5.6, { o: 0.7 });
    return a;
  });
  // the evening's best bun, held out to you
  const bun = G(n.arms[0], 1, -23, 6.4, [1.1, 0, 0]);
  P(bun, Cyl, '#a9b8d8', 0, -1.6, 0, 8.4, 1, 8.4, { r: 0.8, o: 0.6 });
  P(bun, Ball, '#e6a860', 0, 2, 0, 6, 4.2, 5.8, { o: 0.7 });
  P(bun, Ball, '#fff3dc', 0, 5, 0, 3.8, 1.6, 3.8, { o: 0 });
  P(bun, Dot, '#ff8fb0', 0, 6.8, 0, 1.4, 1.3, 1.4, { o: 0.3 });
  const h = (n.head = G(b, 0, 61, 2));
  P(h, Ball, w, 0, 0, 0, 21.6, 16.8, 17.4);
  for (const s of [-1, 1]) {
    P(h, Ball, ink, s * 8.8, 3.6, 3.6, 5, 13, 14.2, { rot: [0, 0, s * 0.2], o: 0 });
    P(h, Ball, f, s * 18.4, 8.6, -2, 5.6, 5.6, 4);
    P(h, Ball, '#ffc3cf', s * 18.6, 8.6, 1.2, 3.1, 3.1, 1.6, { o: 0 });
    P(h, Ball, '#ffffff', s * 9, 2, 16.8, 3.2, 3.7, 1.6, { o: 0 });
    P(h, Dot, INKY, s * 8.8, 1.8, 18.2, 2, 2.5, 0.9, { o: 0 });
    P(h, Dot, '#ffffff', s * 8.8 + 0.8, 2.9, 19, 0.8, 0.8, 0.4, { o: 0, e: 0.8 });
    P(h, Ball, w, s * 9.6, 8.4, 16.2, 2.8, 1, 1.2, { o: 0, rot: [-0.3, 0, -s * 0.34] }); // kind brows
    P(h, Ball, '#ffb0b8', s * 14, -5, 13, 3.5, 2.2, 1.8, { o: 0 });
    P(h, Ball, w, s * 3.6, -5.4, 16, 5.2, 4.2, 4.6, { o: 0 }); // round cheeks under the nose
  }
  P(h, Ball, ink, 0, -2.4, 20.4, 3.3, 2.4, 2, { o: 0.4, sp: 0.9 });
  P(h, Smile, INKY, 0, -7, 20, 3.8, 2.7, 1.8, { o: 0 });
  // a tall baker's hat: a snug band, a pleated middle and a puffy top
  const t = G(h, 0, 13, -1.4, [-0.05, 0, -0.06]);
  P(t, Cyl, white, 0, 2.4, 0, 14.4, 5, 13, { r: 1.6, m: CLO });
  P(t, Barrel, white, 0, 12.6, 0, 14, 8.6, 12.8, { r: 3, m: CLO, o: 0.6 });
  for (let i = 0; i < 12; i++) {
    const a = (i * TAU) / 12;
    P(t, Barrel, '#ecdfd2', Math.sin(a) * 13.4, 12, Math.cos(a) * 12.2, 0.6, 6, 0.6, { o: 0, m: CLO });
  }
  for (let i = 0; i < 7; i++) {
    const a = (i * TAU) / 7;
    P(t, Ball, white, Math.sin(a) * 10.6, 22.4 + (i % 2), Math.cos(a) * 9.8, 8.4, 7.2, 8.2, {
      m: CLO,
      o: 0.7,
    });
  }
  P(t, Ball, white, 0, 26, 0, 13, 7.6, 12, { m: CLO, o: 0.7 });
  return n;
};
idle.bakery = (n, T) => {
  const q = Math.sin(T * 2);
  n.bram.s = [1 + q * 0.012, 1 + q * 0.014, 1 + q * 0.012]; // that tummy rises and falls
  n.head.r = [Math.sin(T * 0.8) * 0.04, Math.sin(T * 0.5) * 0.18, Math.sin(T * 0.9) * 0.05];
  n.arms[0].r[0] = -1.1 + Math.sin(T * 1.3) * 0.05; // he holds out a bun
  n.arms[1].r = [-0.8 + Math.max(0, Math.sin(T * 3)) * 0.14, 0, -0.42]; // and pats his tummy
};

/* ===== Act 3: Pebble, the compass stones, chimes and comets ===== */
mk.turtle = () => {
  const n = new Node(),
    f = '#9cc7a4',
    d = '#7fae8c';
  // a rug, with his map rolled out on it
  P(n, Cyl, '#8a6fae', 0, 0.8, 4, 50, 1.4, 27, { r: 1.2, o: 0.6, m: CLO });
  P(n, Cyl, '#a488c8', 0, 1.8, 4, 44, 0.8, 22.5, { r: 0.6, o: 0, m: CLO });
  const b = (n.body = G(n, -6, 2, -2));
  for (const [x, z] of [
    [-17, 12],
    [15, 13],
    [-17, -9],
    [15, -9],
  ])
    P(b, Ball, d, x, 5, z, 7.6, 5.6, 8.4);
  P(b, Ball, '#e9dcbc', 0, 12, 0, 25, 8, 20);
  // the shell, with a small village's worth of things on it
  P(b, Ball, '#8d6f5a', 0, 21, -2, 26, 17, 21, { r: 4 });
  for (const [x, y, z, s] of [
    [0, 36, -2, 8],
    [-14, 30, 5, 7],
    [14, 30, 4, 7],
    [-9, 26, 14, 6],
    [9, 26, 14, 6],
    [0, 31, 11, 6.4],
  ])
    P(b, Ball, '#b08d6c', x, y, z, s, s * 0.5, s, { o: 0.6 });
  P(b, Ball, '#7fae7c', -16, 36, -6, 8, 4, 7, { o: 0.6 });
  P(b, Barrel, '#cf9c70', 12, 45, -6, 1.6, 13, 1.6, { o: 0.6 });
  P(b, Barrel, '#ffe6a0', 12, 54, 2, 3.6, 4.6, 3.6, { e: 1.2, o: 0.6 });
  P(b, Barrel, '#cf9c70', 12, 57, -2, 1.2, 5, 1.2, { rot: [1.4, 0, 0], o: 0.4 });
  shine(b, '#ffd27a', 90, 0.5, 12, 54, 4);
  // rolled maps
  for (const [x, z, c, t] of [
    [-6, -8, '#fff3dc', 0.2],
    [0, -10, '#f0e2c4', -0.1],
  ])
    P(b, Barrel, c, x, 46, z, 2.6, 12, 2.6, { rot: [0.2, 0, t], o: 0.6 });
  // his head, with round glasses
  const h = (n.head = G(b, 27, 22, 10, [0, 0.45, 0]));
  P(b, Barrel, f, 21, 16, 7, 6, 9, 6, { rot: [0.3, 0, -0.9] });
  P(h, Ball, f, 0, 4, 2, 12.4, 11, 11.4);
  P(h, Ball, '#cfe6c4', 0, 0, 6.4, 9.6, 5.6, 7.6, { o: 0 });
  n.eyes = mkface(h, 5.6, 12, 4.7, 2.2, { cheek: 0, back: 1 });
  for (const s of [-1, 1]) P(h, Hoop, GOLD, s * 4.8, 5.8, 13, 3.8, 3.8, 1, { o: 0.2, e: 0.2 });
  for (const s of [-1, 1]) P(h, Ball, '#ffb0b8', s * 8, 1.4, 9.6, 2.2, 1.4, 1.3, { o: 0 });
  P(h, Smile, INKY, 0, 0.6, 13.6, 3, 2, 1.4, { o: 0 });
  // the open map
  const q = G(n, 24, 3.4, 20, [0, -0.2, 0]);
  P(q, Box, '#fff3dc', 0, 0, 0, 14, 0.7, 9, { r: 0.6, o: 0.7 });
  for (const s of [-1, 1])
    P(q, Barrel, '#e6cfa4', s * 14.4, 1.2, 0, 1.9, 9.4, 1.9, { rot: [Math.PI / 2, 0, 0], o: 0.5 });
  for (const [x, z, c] of [
    [-7, -2, '#7fae7c'],
    [0, 1.6, '#5cb8c4'],
    [7, -1, '#a488c8'],
  ])
    P(q, Dot, c, x, 0.9, z, 3, 0.5, 2.4, { o: 0 });
  return n;
};
idle.turtle = (n, T) => {
  n.body.s[1] = 1 + Math.sin(T * 1.2) * 0.012;
  n.head.r = [Math.sin(T * 0.5) * 0.08, 0.45 + Math.sin(T * 0.27) * 0.25, Math.sin(T * 0.4) * 0.05];
  shutEyes(n, T % 5.3 < 0.4);
};

// a flat stone with a compass star that glows
const wayStone = (col, halo) => () => {
  const n = new Node();
  P(n, Cyl, '#7f789a', 0, 3, 0, 23, 4, 19, { r: 3 });
  P(n, Cyl, '#a9a3b8', 0, 8, 0, 18, 4, 15, { r: 3 });
  P(n, Cyl, '#c3bdd0', 0, 12, 0, 14.4, 1.4, 12, { r: 1, o: 0.5 });
  n.star = G(n, 0, 22, 0);
  for (let i = 0; i < 4; i++) {
    const a = (i * TAU) / 4,
      q = G(n.star, 0, 0, 0, [0, 0, a]);
    P(q, Cone, col, 0, 7, 0, 3, i ? 7 : 9.4, 1.6, { e: 0.9, o: 0.5, r: 0.6 });
  }
  P(n.star, Ball, '#ffffff', 0, 0, 0, 3, 3, 2.2, { e: 1, o: 0.4 });
  shine(n, halo, 90, 0.6, 0, 22, 4);
  return n;
};
[
  ['#ffd98a', '#ffc46b'],
  ['#9dffd9', '#6fe6c0'],
  ['#d9c2ff', '#b18cff'],
].forEach((q, i) => {
  mk['waystone' + i] = wayStone(...q);
  idle['waystone' + i] = (n, T) => {
    n.star.p[1] = 23 + Math.sin(T * 1.4 + i) * 1.6;
    n.star.r[1] = T * 0.7 + i;
  };
});

// crystal tubes on a little frame. They swing and shine when Luna goes by
mk.echochime = () => {
  const n = new Node();
  for (const s of [-1, 1]) P(n, Barrel, '#b5805a', s * 17, 34, 0, 2.6, 35, 2.6);
  P(n, Barrel, '#cf9c70', 0, 68, 0, 2.8, 22, 2.8, { rot: [0, 0, Math.PI / 2] });
  for (const s of [-1, 1]) P(n, Ball, '#cf9c70', s * 21, 68, 0, 3.4, 3.4, 3.4, { o: 0.6 });
  n.tubes = [-10.5, -5.2, 0, 5.2, 10.5].map((x, i) => {
    const q = G(n, x, 66, 0),
      l = [15, 12, 18, 11, 14][i];
    P(q, Barrel, '#f3e6d2', 0, -4, 0, 0.5, 5, 0.5, { o: 0.2 });
    P(q, Barrel, ['#a9e6ff', '#d9c2ff', '#ffffff', '#bff0e0', '#cfd9ff'][i], 0, -8 - l, 0, 2, l, 2, {
      e: 0.12,
      sp: 0.95,
      o: 0.6,
    });
    return q;
  });
  n.glowy = G(n);
  shine(n.glowy, '#bfe6ff', 90, 0.4, 0, 42, 8);
  return n;
};
idle.echochime = (n, T) => {
  const a = Math.max(0, 1 - (T - (n.rung ?? -9)) / 2.4);
  n.tubes.forEach((q, i) => (q.r[2] = Math.sin(T * 1.1 + i) * 0.03 + Math.sin(T * 9 + i * 1.3) * 0.2 * a));
  n.glowy.on = a > 0.03;
  n.glowy.s = [1, 1, 1];
  if (n.glowy.k[0]) n.glowy.k[0].glow[2] = 0.4 * a;
};

mk.signpost = () => {
  const n = new Node();
  P(n, Barrel, '#8d5f4c', 0, 28, 0, 3.4, 30, 3.4);
  P(n, Ball, '#b5805a', 0, 58, 0, 4.4, 3.6, 4.4, { o: 0.7 });
  for (const [y, s, c] of [
    [47, 1, '#cf9c70'],
    [36, -1, '#b5805a'],
  ]) {
    P(n, Box, c, s * 7, y, 2.6, 14, 4.4, 1.7, { r: 1.4 });
    P(n, Cone, c, s * 23, y, 2.6, 5.4, 4.4, 1.9, { rot: [0, 0, -s * (Math.PI / 2)], r: 1 });
    for (const x of [-3, 2, 7]) P(n, Box, '#fff3dc', s * 7 + x - 2, y, 4.4, 1.7, 0.8, 0.4, { o: 0, r: 0.4 });
  }
  P(n, Ball, '#7fae7c', 4, 2, 3, 7, 3.6, 5, { o: 0.6 });
  P(n, Ball, '#8dbb86', -5, 2, 1, 6, 3, 5, { o: 0.6 });
  return n;
};

mk.maprug = () => {
  const n = new Node();
  P(n, Box, '#a56d5a', 0, 1, 0, 43, 1.1, 29, { r: 1, o: 0.6, m: CLO });
  P(n, Box, '#f0dcb8', 0, 2, 0, 39, 0.8, 25, { r: 0.7, o: 0, m: CLO });
  for (const [x, z, w, dd, c] of [
    [-22, -2, 13, 17, '#8dbb86'],
    [2, 1, 10, 18, '#6fc0c4'],
    [23, -1, 12, 16, '#a992cc'],
  ])
    P(n, Ball, c, x, 2.6, z, w, 0.8, dd, { o: 0, m: CLO });
  for (const [x, z] of [
    [-22, -6],
    [2, 4],
    [23, -4],
  ])
    P(n, Star, GOLD, x, 3.6, z, 3.4, 3.4, 0.8, { rot: [-Math.PI / 2, 0, 0], o: 0, e: 0.3, r: 0.5 });
  for (let i = 0; i < 9; i++)
    P(n, Dot, '#c9735f', -20 + i * 5, 3.2, 3 + Math.sin(i * 0.9) * 6, 1, 0.4, 0.8, { o: 0 });
  return n;
};

mk.comet = () => {
  const n = new Node(),
    q = (n.q = G(n, 0, 16, 0));
  P(n, Cyl, '#6b5f86', 0, 0.6, 0, 22, 1.4, 17, { r: 1, o: 0 });
  P(q, Ball, '#7fd0f2', 0, 0, 0, 9, 9, 9, { e: 0.35 });
  for (let i = 0; i < 6; i++) {
    const a = (i * TAU) / 6;
    P(q, Gem, ['#8fe0ff', '#c3a8ff'][i % 2], Math.cos(a) * 9, Math.sin(a) * 9, 0, 3, 7, 3, {
      rot: [0, 0, a - Math.PI / 2],
      e: 0.25,
      o: 0.6,
      r: 0.6,
    });
  }
  shine(q, '#bfeaff', 170, 0.42, 0, 0, 6);
  return n;
};
idle.comet = (n, T) => {
  n.q.p[1] = 17 + Math.sin(T * 1.8) * 3;
  n.q.r = [0, Math.sin(T * 0.6) * 0.4, T * 0.5];
};

mk.cometlamp = () => {
  const n = new Node();
  P(n, Cyl, '#8f88a6', 0, 4, 0, 17, 5, 15, { r: 3 });
  P(n, Barrel, '#a9a3b8', 0, 28, 0, 4, 22, 4);
  P(n, RingF, GOLD, 0, 64, 0, 17, 14, 17, { rot: [Math.PI / 2, 0, 0], e: 0.25, o: 0.6 });
  const q = (n.q = G(n, 0, 64, 0));
  P(q, Ball, '#7fd0f2', 0, 0, 0, 8, 8, 8, { e: 0.35 });
  for (let i = 0; i < 6; i++) {
    const a = (i * TAU) / 6;
    P(q, Gem, ['#8fe0ff', '#c3a8ff'][i % 2], Math.cos(a) * 8, Math.sin(a) * 8, 0, 2.4, 5.6, 2.4, {
      rot: [0, 0, a - Math.PI / 2],
      e: 0.25,
      o: 0.6,
      r: 0.5,
    });
  }
  shine(n, '#bfeaff', 150, 0.32, 0, 64, 6);
  return n;
};
idle.cometlamp = (n, T) => {
  n.q.p[1] = 64 + Math.sin(T * 1.6) * 2;
  n.q.r = [0, 0, T * 0.4];
};

/* ===== Act 4: what everyone brings to the festival ===== */
mk.festbook = () => {
  const n = new Node();
  P(n, Cyl, '#8a6fae', 0, 0.8, 2, 31, 1.4, 21, { r: 1.2, o: 0.6, m: CLO });
  P(n, Cyl, '#a488c8', 0, 1.8, 2, 26, 0.8, 17, { r: 0.6, o: 0, m: CLO });
  P(n, Cyl, '#8d5f4c', 0, 4, 0, 13, 3, 11, { r: 2 });
  P(n, Barrel, '#b5805a', 0, 20, 0, 3.6, 16, 3.6);
  const b = G(n, 0, 38, 2, [0.6, 0, 0]);
  P(b, Box, '#8d5f4c', 0, 0, 0, 20, 1.8, 13, { r: 1.4 });
  for (const s of [-1, 1]) {
    P(b, Box, '#6f5aa8', s * 8.6, 2.6, 0, 9, 1, 11, { rot: [0, 0, s * 0.12], r: 0.8 });
    P(b, Box, '#fff6df', s * 8.2, 4.4, 0, 8.2, 1.2, 10, { rot: [0, 0, s * 0.14], r: 1, o: 0.6, e: 0.12 });
    for (let i = 0; i < 4; i++)
      P(b, Box, '#b79ad0', s * 8.2, 5.8, -5.6 + i * 3.4, 5.6, 0.3, 0.5, {
        rot: [0, 0, s * 0.14],
        o: 0,
        r: 0.2,
      });
  }
  P(b, Box, '#ff9fbf', 0.4, 5, 8, 1, 0.6, 8, { o: 0.3, r: 0.3 });
  // a candle for reading late
  P(n, Cyl, GOLD, 22, 3.8, 6, 6, 1.4, 6, { r: 1 });
  P(n, Barrel, '#fff3dc', 22, 10.8, 6, 3, 7, 3);
  n.flame = G(n, 22, 20.8, 6);
  P(n.flame, Ball, '#ffd27a', 0, 0, 0, 2.4, 4, 2.4, { e: 1.4, o: 0.4 });
  shine(n.flame, '#ffc46b', 80, 0.6);
  return n;
};
idle.festbook = (n, T) => (n.flame.s = [1, 1 + Math.sin(T * 7) * 0.1, 1]);

mk.festbanner = () => {
  const n = new Node();
  for (const s of [-1, 1]) {
    P(n, Barrel, '#b5805a', s * 66, 44, 0, 3.6, 45, 3.6);
    P(n, Cyl, '#8d5f4c', s * 66, 3, 0, 9, 3, 9, { r: 2 });
    P(n, Moonlet, GOLD, s * 66, 94, 0, 7, 7, 6, { e: 0.4 });
  }
  n.flags = [];
  for (let i = 0; i < 7; i++) {
    const u = i / 3 - 1,
      y = 84 - (1 - u * u) * 15;
    const q = G(n, u * 57, y, 0);
    P(q, Barrel, '#f3e6d2', 0, 1, 0, 0.8, 11, 0.8, { rot: [0, 0, Math.PI / 2 + u * 0.5], o: 0.3 });
    if (i % 2) {
      P(q, Barrel, '#f3e6d2', 0, -1.8, 0.4, 0.5, 3, 0.5, { o: 0.2 });
      P(q, Moonlet, GOLD, 0, -9, 0.6, 6, 6, 4, { e: 0.35, o: 0.6 });
    } else {
      const col = ['#ff9fbf', '#8fd8ff', '#c6a8ff', '#9be8c4'][i / 2];
      P(q, Box, col, 0, -9, 0, 7.4, 8.6, 0.8, { r: 0.8, o: 0.6, m: CLO });
      P(q, Cone, col, 0, -21, 0, 7.4, 4.6, 0.9, { rot: [Math.PI, 0, 0], r: 0.6, o: 0.6, m: CLO });
      P(q, Star, '#fff3dc', 0, -9, 1.2, 4, 4, 0.8, { o: 0, e: 0.2, r: 0.5 });
    }
    n.flags.push(q);
  }
  return n;
};
idle.festbanner = (n, T) => n.flags.forEach((q, i) => (q.r[0] = Math.sin(T * 1.6 + i * 0.8) * 0.16));

mk.festdrums = () => {
  const n = new Node();
  n.pads = [
    [0, -4, 17, 15, '#cf7f6a'],
    [-24, 6, 11, 10, '#8a6fae'],
    [24, 6, 11, 10, '#5cb8a4'],
  ].map(([x, z, s, h, c]) => {
    const q = G(n, x, 0, z);
    P(q, Barrel, c, 0, h, 0, s, h, s);
    for (let i = 0; i < 6; i++) {
      const g = G(q, 0, h, 0, [0, (i * TAU) / 6 + 0.3, 0]);
      P(g, Barrel, '#fff3dc', 0, 0, s * 0.96, 0.9, h * 0.62, 0.9, {
        rot: [0, 0, i % 2 ? 0.25 : -0.25],
        o: 0,
      });
    }
    const p = G(q, 0, h * 2, 0);
    P(p, Cyl, '#7fc98a', 0, 0.6, 0, s * 1.12, 1.4, s * 1.12, { r: 1 });
    P(p, Cyl, '#a5e0a2', 0, 2, 0, s * 0.8, 0.6, s * 0.8, { r: 0.4, o: 0 });
    return p;
  });
  for (const s of [-1, 1]) {
    // the beaters rest across the big drum
    const q = G(G(n, 0, 34.4, -4, [0, s * 0.3, 0]), s * 5, 0, 0, [Math.PI / 2 - 0.12, 0, 0]);
    P(q, Barrel, '#b5805a', 0, -2, 0, 1.2, 10, 1.2, { o: 0.5 });
    P(q, Ball, '#fff3dc', 0, 9, 0, 3, 3, 3, { o: 0.6 });
  }
  return n;
};

mk.skystand = () => {
  const n = new Node();
  for (const s of [-1, 1]) {
    P(n, Barrel, '#8d5f4c', s * 34, 38, 0, 3.4, 40, 3.4);
    P(n, Ball, GOLD, s * 34, 79, 0, 4, 4, 4, { e: 0.3, o: 0.7 });
  }
  P(n, Barrel, '#b5805a', 0, 72, 0, 3, 40, 3, { rot: [0, 0, Math.PI / 2] });
  P(n, Box, '#b5805a', 0, 13, 4, 33, 2.4, 11, { r: 1.6 });
  P(n, Box, '#6f5aa8', 0, 8, 12, 31, 6, 1.4, { r: 1, m: CLO });
  n.hang = [-21, 0, 21].map((x, i) => {
    const q = G(n, x, 70, 0),
      l = mk.skylantern(i);
    P(q, Barrel, '#f3e6d2', 0, -6, 0, 0.5, 6, 0.5, { o: 0.2 });
    l.p = [0, -21, 0];
    l.s = [0.72, 0.72, 0.72];
    q.add(l);
    return q;
  });
  // paper and ribbon, for the next wish
  P(n, Box, '#ffe3a0', -14, 17, 5, 7, 1.6, 6, { rot: [0, 0.3, 0], r: 0.6, o: 0.6 });
  P(n, Hoop, '#ff9fbf', 12, 15.8, 6, 4, 4, 3, { rot: [Math.PI / 2, 0, 0], o: 0.5 });
  return n;
};
idle.skystand = (n, T) => n.hang.forEach((q, i) => (q.r[2] = Math.sin(T * 1.1 + i * 1.7) * 0.08));

mk.festtable = () => {
  const n = new Node();
  P(n, Box, '#cfa9c4', 0, 14, 0, 43, 12, 19, { r: 4, m: CLO });
  for (let i = 0; i < 7; i++) P(n, Ball, '#ffb0c8', -39 + i * 13, 6, 19, 6.4, 5, 1.6, { o: 0.5, m: CLO });
  P(n, Box, '#e6cfe0', 0, 27, 0, 44, 1.4, 20, { r: 1.2, o: 0.6, m: CLO });
  // a cake that leans a little
  const c = G(n, 0, 28, -2, [0, 0, 0.05]);
  P(c, Cyl, '#d9c2ff', 0, 1, 0, 15, 1, 15, { r: 0.8, o: 0.6 });
  [
    [12.6, 5, '#ffc3d6'],
    [9, 13.6, '#fff3dc'],
    [5.6, 21, '#c6e8ff'],
  ].forEach(([s, y, q]) => P(c, Cyl, q, 0, y, 0, s, 4.4, s, { r: 1.6 }));
  P(c, Star, GOLD, 0, 29, 0, 5, 5, 2, { e: 0.6 });
  for (let i = 0; i < 6; i++)
    P(c, Ball, '#ff8fb0', Math.sin(i * 1.05) * 10.6, 10, Math.cos(i * 1.05) * 10.6, 1.7, 1.7, 1.7, {
      o: 0.4,
    });
  // buns, and a jug
  for (const [x, z] of [
    [-30, 4],
    [-22, 8],
    [-27, -5],
  ]) {
    P(n, Ball, '#e0a469', x, 31, z, 5.4, 3.8, 5.4, { o: 0.7 });
    P(n, Ball, '#fff3dc', x, 34, z, 3.4, 1.4, 3.4, { o: 0 });
  }
  P(n, Barrel, '#6fb8d8', 27, 35, -3, 6, 7, 6);
  P(n, Hoop, '#6fb8d8', 34, 35, -3, 4, 4.6, 2, { o: 0.6 });
  for (const x of [20, 30]) P(n, Barrel, '#ffe3a0', x, 31.6, 9, 3, 3.4, 3, { e: 0.3, o: 0.6 });
  return n;
};

mk.festfire = () => {
  const n = new Node();
  P(n, Cyl, '#6b4f5c', 0, 0.7, 0, 24, 1.2, 20, { r: 1, o: 0 });
  for (let i = 0; i < 9; i++) {
    const a = (i * TAU) / 9;
    P(n, Ball, ['#a9a3b8', '#8f88a6', '#c3bdd0'][i % 3], Math.sin(a) * 21, 3, Math.cos(a) * 17, 6, 4.6, 5.4);
  }
  for (let i = 0; i < 5; i++) {
    const a = (i * TAU) / 5;
    P(n, Barrel, i % 2 ? '#8d5f4c' : '#a56d4c', Math.sin(a) * 6, 9, Math.cos(a) * 6, 2.8, 11, 2.8, {
      rot: [Math.cos(a) * -0.6, 0, Math.sin(a) * 0.6],
    });
  }
  n.fire = G(n, 0, 10, 0);
  for (const [x, h, w, c, z] of [
    [0, 17, 9, '#ff9a4a', -1],
    [-6, 11, 6, '#ff8a4a', 2],
    [6, 12, 6, '#ff8a4a', 1],
    [0, 11, 5.4, '#ffd97a', 5],
  ]) {
    P(n.fire, Ball, c, x, h * 0.4, z, w, h * 0.55, w * 0.8, { e: 0.7, o: 0.4 });
    P(n.fire, Cone, c, x, h * 1.12, z, w * 0.82, h * 0.62, w * 0.62, { e: 0.7, o: 0.4, r: 1 });
  }
  shine(n, '#ffae5a', 210, 0.55, 0, 24, 8);
  // log seats with cushions
  for (const [x, z, a, c1] of [
    [-44, 8, 1.4, '#c6a8ff'],
    [44, 8, -1.4, '#9be8c4'],
    [0, -36, 0, '#ff9fbf'],
  ]) {
    const q = G(n, x, 0, z, [0, a, 0]);
    P(q, Barrel, '#a56d4c', 0, 7, 0, 6.6, 18, 6.6, { rot: [0, 0, Math.PI / 2] });
    for (const s of [-1, 1])
      P(q, Cyl, '#e8c79a', s * 18, 7, 0, 5.4, 0.9, 5.4, { rot: [0, 0, Math.PI / 2], o: 0.4, r: 0.4 });
    P(q, Ball, c1, 0, 14, 0, 11, 3, 7, { o: 0.7, m: CLO });
  }
  return n;
};
idle.festfire = (n, T) => {
  n.fire.s = [1 + Math.sin(T * 6.1) * 0.05, 1 + Math.sin(T * 7.7) * 0.1 + Math.sin(T * 13) * 0.04, 1];
  n.fire.r[1] = Math.sin(T * 1.3) * 0.2;
};

/* ===== The clearing in the mist ===== */
mk.firstflower = () => {
  const n = new Node();
  P(n, Ball, '#7a5a4c', 0, 1, 0, 20, 5, 17, { r: 2 });
  P(n, Ball, '#8d6a58', 0, 3, 0, 14, 4.4, 12, { o: 0 });
  for (let i = 0; i < 9; i++) {
    const a = (i * TAU) / 9;
    P(
      n,
      Ball,
      ['#a9a3b8', '#8f88a6', '#c3bdd0'][i % 3],
      Math.sin(a) * 21,
      2.6,
      Math.cos(a) * 17.5,
      5.2,
      4,
      4.8,
      { o: 0.8 },
    );
  }
  const f = (n.f = mk.crop0());
  f.p = [0, 5, 0];
  f.s = [1.12, 1.12, 1.12];
  n.add(f);
  return n;
};
idle.firstflower = (n, T) => {
  n.f.r[2] = Math.sin(T * 1.2) * 0.05;
  const k = 1.12 + Math.sin(T * 1.7) * 0.03;
  n.f.s = [k, k, k];
};

// a knee-high stone light, for the way out of the mist
mk.pathlight = () => {
  const n = new Node();
  P(n, Cyl, '#8f88a6', 0, 2, 0, 8, 2.6, 7.4, { r: 2 });
  P(n, Barrel, '#a9a3b8', 0, 10, 0, 3.6, 8, 3.6, { o: 0.8 });
  P(n, Cap, '#7f789a', 0, 25, 0, 9.6, 5, 9, { r: 2 });
  n.lit = G(n);
  P(n.lit, Ball, '#ffe6a0', 0, 20, 0, 4.6, 4.8, 4.6, { e: 1.2, o: 0.5 });
  shine(n.lit, '#ffc46b', 80, 0.7, 0, 20, 2);
  n.cold = G(n);
  P(n.cold, Ball, '#6b6488', 0, 20, 0, 4.4, 4.6, 4.4, { o: 0.5 });
  return n;
};

// a few blades of glowing grass, with a bud of light
mk.glowtuft = () => {
  const n = new Node();
  for (let i = 0; i < 6; i++) {
    const a = (i * TAU) / 6 + 0.4,
      l = 9 + (i % 3) * 3;
    P(n, Barrel, i % 2 ? '#7fd8c0' : '#9be8c4', Math.sin(a) * 4, l * 0.8, Math.cos(a) * 4, 1.1, l, 1.1, {
      rot: [Math.cos(a) * 0.35, 0, -Math.sin(a) * 0.35],
      e: 0.35,
      o: 0.4,
    });
  }
  P(n, Ball, '#d6fff0', 0, 19, 0, 2.4, 2.8, 2.4, { e: 1, o: 0.4 });
  shine(n, '#8fffd8', 60, 0.45, 0, 16, 0);
  return n;
};

// the seed that waits beside the first bed
mk.firstseed = () => {
  const n = new Node();
  P(n, Ball, '#cfdcff', 0, 8, 0, 4, 5, 4, { e: 0.8 });
  P(n, LeafS, '#9be8c4', 3, 13, 0, 3, 4, 1.4, { rot: [0, 0, -0.6], o: 0.6 });
  shine(n, '#b9ccff', 80, 0.7, 0, 8, 2);
  return n;
};

/* ===== The Moon Gate, which comes after the festival. See S.mg in game.js ===== */
const MGATE = { R: 62, y: 87, n: 16, near: [11, 13, 12], far: [14, 15, 1, 0], k: 1.12 }, // near: the fallen stones beside it, far: the ones Luna has to find
  MGSTONE = ['#a9a3b8', '#bdb7ca', '#9c95b0'],
  MGPETAL = ['#dcd3ff', '#ffc3d6', '#a9f0e4', '#ffe0a0'], // the flowers on the ivy, which the player can choose
  MGLEAF = ['#6f9c78', '#7fae7c', '#5f8f72'];

// one stone of the ring. Every fourth one is larger, and carries a moon
function gateBlock(q, i) {
  const big = i % 4 === 0;
  P(q, Box, big ? '#cfc8da' : MGSTONE[i % 3], 0, 0, 0, big ? 14.6 : 12.3, big ? 14.5 : 11, big ? 13 : 10.4, {
    r: 3.4,
    m: ST,
  });
  if (!big)
    for (const z of [-1, 1]) {
      P(q, Box, '#7d7694', 0, 0, z * 10.2, 7.6, 1, 0.7, { r: 0.5, o: 0 });
      P(q, Dot, '#cfc8da', 0, 5, z * 10.3, 1.6, 1.6, 0.8, { o: 0 });
    }
}

// full at the top, then crescent, new and half. lit: glowing, or only carved
function gateMoon(to, ph, lit) {
  const q = G(to),
    back = lit ? '#4b4a8c' : '#6d6785',
    c = lit ? '#fff0c4' : '#a59fb6',
    e = lit ? 1.1 : 0;
  for (const z of [-1, 1]) {
    const m = G(q, 0, 0, z * 13);
    P(m, Ball, back, 0, 0, 0, 9, 9, 2, { o: 0.5, m: ST });
    if (ph > 1) P(m, Ball, c, 0, 0, z, 7.2, 7.2, 1.8, { o: 0, e });
    if (ph === 2) P(m, Box, back, -4.2, 0, z * 1.4, 4, 7.6, 1.6, { r: 1.4, o: 0 });
    if (ph === 1) P(m, Moonlet, c, -0.6, 0, z * 1.6, 7.4, 7.4, 2.4, { o: 0, e });
    if (ph === 0) P(m, RingT, c, 0, 0, z * 1.6, 7, 7, 7, { rot: [Math.PI / 2, 0, 0], o: 0, e });
    if (lit && z > 0) shine(m, '#ffe9b8', 40, 0.22, 0, 0, 4);
  }
  return q;
}

const gateAngle = (i) => (i / MGATE.n) * TAU + Math.PI / 2;

mk.gatestone = () => {
  const n = new Node(),
    q = (n.q = G(n, 0, 10, 0, [0.12, 0.5, 0.24]));
  gateBlock(q, 1);
  P(q, Ball, MGLEAF[1], 3, 10.6, 0, 9, 2.6, 7, { o: 0.5 });
  P(q, Moonlet, '#fff0c4', 0, 0, 11, 5, 5, 1.6, { o: 0, e: 1 });
  for (const [x, z, s] of [
    [-13, 9, 5],
    [14, 7, 4],
  ])
    P(n, Ball, MGLEAF[2], x, 1.6, z, s * 1.4, s * 0.55, s, { o: 0.5 });
  shine(n, '#d8e2ff', 90, 0.5, 0, 14, 10);
  return n;
};

mk.moongate = () => {
  const n = new Node(),
    b = G(n),
    { R, y: Y } = MGATE;
  b.s = [MGATE.k, MGATE.k, MGATE.k];
  P(b, Cyl, '#8f88a6', 0, 3, 2, 92, 4, 50, { r: 3, m: ST });
  P(b, Cyl, '#a39cb8', 0, 9, 1, 74, 4, 38, { r: 3, m: ST });
  P(b, Cyl, '#b6b0c4', 0, 15, 0, 56, 4, 26, { r: 3, m: ST });
  for (const s of [-1, 1]) {
    P(b, Box, '#a39cb8', s * 50, 26, 0, 11, 17, 13, { r: 5, m: ST, rot: [0, 0, s * 0.32] });
    P(b, Ball, MGLEAF[1], s * 54, 43, 2, 10, 3.4, 9, { o: 0.5 });
  }
  n.ring = [...Array(MGATE.n)].map((_, i) => {
    const a = gateAngle(i),
      q = G(b, Math.cos(a) * R, Y + Math.sin(a) * R, 0, [0, 0, a - Math.PI / 2]);
    gateBlock(q, i);
    if (i % 4 === 0) {
      const m = G(q, 0, 0, 0, [0, 0, Math.PI / 2 - a]),
        ph = [3, 1, 0, 2][i / 4];
      q.moon = [gateMoon(m, ph, false), gateMoon(m, ph, true)];
    }
    return q;
  });
  const leaf = (to, x, y, z, s, i) =>
    P(to, Ball, MGLEAF[i % 3], x, y, z, s * 1.2, s, s * 0.8, { o: 0.5, sway: 0.01 });
  for (const [x, z, s] of [
    [-80, 34, 12],
    [84, 30, 10],
    [-96, 4, 9],
    [70, 44, 8],
    [-30, 48, 7],
  ])
    P(b, Ball, MGLEAF[Math.abs(x) % 3], x, 3, z, s * 1.4, s * 0.55, s, { o: 0.6 });
  // before: thick ivy, cracks, rubble, and three stones in the grass
  n.old = G(b);
  for (let i = 0; i < 24; i++) {
    const a = Math.PI * (0.86 + (0.62 * i) / 23) + 0.1,
      r = R + Math.sin(i * 2.3) * 7;
    leaf(n.old, Math.cos(a) * r, Y + Math.sin(a) * r, 11.5 + Math.cos(i * 1.7) * 1.4, 5 + (i % 3), i);
  }
  for (const [x, y, r] of [
    [-62, 72, 0.4],
    [-36, 134, -0.6],
    [-44, 41, 0.9],
  ]) {
    P(n.old, Box, '#5d5874', x, y, 11, 0.8, 6, 1.2, { o: 0, r: 0.3, rot: [0, 0, r] });
    P(n.old, Box, '#5d5874', x + 2.4, y - 5, 11, 0.7, 3.6, 1.2, { o: 0, r: 0.3, rot: [0, 0, r + 0.9] });
  }
  for (const [x, z, s] of [
    [20, 58, 6],
    [-66, 56, 7],
    [86, 62, 5],
    [-20, 64, 4.4],
  ])
    P(n.old, Ball, '#9c95b0', x, s * 0.5, z, s * 1.2, s * 0.8, s, { m: ST });
  n.near = [
    [104, 9, 52, 1.1, -0.3],
    [40, 9, 64, 2, 0.15],
    [72, 22, 26, 0.3, 1.2],
  ].map(([x, y, z, u, t], i) => {
    const q = G(b, x, y, z, [0.1, u, t]);
    gateBlock(q, MGATE.near[i]);
    return q;
  });
  // after: thin ivy with flowers, moonlight in the ring, and a star
  n.fresh = G(b);
  n.petals = [];
  for (let i = 0; i < 11; i++) {
    const a = Math.PI * (0.6 + 0.052 * i) + 0.1,
      r = R + Math.sin(i * 2.3) * 7;
    if (Math.abs(a - Math.PI) < 0.2) continue;
    leaf(n.fresh, Math.cos(a) * r, Y + Math.sin(a) * r, 11.5 + Math.cos(i * 1.7) * 1.4, 5 + (i % 3), i);
    if (i % 2) continue;
    const q = G(n.fresh, Math.cos(a) * r + 3, Y + Math.sin(a) * r + 2, 17);
    for (let j = 0; j < 5; j++)
      n.petals.push(
        P(q, Dot, MGPETAL[0], Math.cos(j * 1.257) * 2.6, Math.sin(j * 1.257) * 2.6, 0, 2.1, 2.1, 1.1, {
          o: 0.2,
          e: 0.25,
        }),
      );
    P(q, Dot, '#ffe59a', 0, 0, 1, 1.5, 1.5, 1, { o: 0, e: 0.8 });
  }
  P(n.fresh, Star, '#fff0c4', 0, Y + R + 21.5, 0, 8, 8, 2.8, { e: 1, r: 1.4, o: 0.6 });
  n.light = G(b);
  n.film = P(n.light, Ball, '#b9c8ff', 0, Y, 0, R - 9, R - 9, 1.6, { a: 0.3, o: 0, e: 0.55, sp: 0.95 });
  n.spin = G(n.light, 0, Y, 3.4);
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4,
      r = 8 + i * 4.6,
      s = i % 3 ? 1.1 : 2.6;
    P(n.spin, i % 3 ? Dot : Star, '#ffffff', Math.cos(a) * r, Math.sin(a) * r, 0, s, s, 0.8, {
      o: 0,
      e: 1.4,
      r: 0.4,
    });
  }
  n.halo = shine(n.light, '#c4d4ff', 230, 0.1, 0, Y, 2);
  return n;
};

// n.lum: how brightly it shines just now, from 0 to 1
idle.moongate = (n, T) => {
  const M = (typeof S === 'object' && S.mg) || { s: 6, st: [1, 1, 1, 1], ph: [1, 1, 1, 1], fl: 0 },
    got = M.st.reduce((a, q) => a + q, 0),
    k = n.lum ?? 1;
  n.ring.forEach((q, i) => {
    const a = MGATE.near.indexOf(i),
      f = MGATE.far.indexOf(i);
    q.on = a >= 0 ? M.s > 2 && !n.fly : f >= 0 ? f < got : true;
    if (q.moon) {
      const on = M.s > 4 || !!M.ph[[3, 1, 0, 2][i / 4]];
      q.moon[0].on = !on;
      q.moon[1].on = on;
    }
  });
  n.old.on = M.s < 3;
  for (const q of n.near) q.on = M.s < 3 || !!n.fly;
  n.fresh.on = M.s > 5;
  n.light.on = M.s > 5 && k > 0.01;
  if (!n.light.on) return;
  n.film.g.a = 0.3 * k;
  n.film.g.e = 0.36 + Math.sin(T * 0.9) * 0.05;
  n.film.s = [0.2 + 0.8 * k, 0.2 + 0.8 * k, 1];
  n.spin.r = [0, 0, T * 0.05];
  n.spin.s = [k, k, 1];
  n.halo.glow[2] = (0.1 + Math.sin(T * 0.9) * 0.02) * k;
  if (n.fl !== M.fl) {
    n.fl = M.fl;
    for (const q of n.petals) q.g.c = C(MGPETAL[M.fl] || MGPETAL[0]);
  }
};

// the garden-sized one
mk.moonarch = () => {
  const n = new Node(),
    b = mk.moongate();
  b.lum = 1;
  const was = typeof S === 'object' ? S.mg : null;
  if (was) S.mg = { s: 6, st: [1, 1, 1, 1], ph: [1, 1, 1, 1], fl: was.fl };
  idle.moongate(b, 0);
  if (was) S.mg = was;
  b.s = [0.4, 0.4, 0.4];
  n.add(b);
  return n;
};

// what the light points to: something small, wrapped in a leaf
mk.keepsake = () => {
  const n = new Node();
  n.q = G(n, 0, 3, 0);
  P(n.q, Ball, '#7fae7c', 0, 4.6, 0, 8.4, 6, 7.4, { o: 0.7 });
  P(n.q, Leaf, '#9cc78f', -6, 7, 3, 3.4, 7, 1.4, { rot: [0.3, 0, 0.9], o: 0.5 });
  P(n.q, Leaf, '#8fbb84', 6, 7, 3, 3.4, 7, 1.4, { rot: [0.3, 0, -0.9], o: 0.5 });
  P(n.q, RingT, '#fff0c4', 0, 4.6, 0, 8.8, 8.8, 7.8, { o: 0, e: 0.8, rot: [Math.PI / 2, 0, 0] });
  P(n.q, Star, '#fff8dc', 0, 13, 0, 4, 4, 1.4, { e: 1.3, o: 0.3, r: 0.8 });
  shine(n, '#dfe8ff', 110, 0.55, 0, 10, 4);
  return n;
};
idle.keepsake = (n, T) => {
  n.q.p[1] = 4 + Math.sin(T * 2) * 1.6;
  n.q.r = [0, Math.sin(T * 0.8) * 0.4, 0];
};

// the keepsakes themselves, in the order they are found. Their words are in KEEPS in data.js
const keepModels = [
  (n) => {
    P(n, Cyl, '#8f88a6', 0, 2, 0, 7, 2, 7, { r: 1 });
    P(n, Cyl, '#ffe6a0', 0, 9, 0, 5, 6, 5, { r: 2, e: 0.9 });
    for (const x of [-5, 5]) P(n, Cyl, '#8f88a6', x, 9, 0, 0.8, 6, 0.8, { o: 0.4 });
    P(n, Cone, '#a9a3b8', 0, 18, 0, 8, 4, 8, { r: 1 });
    P(n, RingT, '#8f88a6', 0, 25, 0, 4, 4, 4, { rot: [Math.PI / 2, 0, 0], o: 0.5 });
  },
  (n) => {
    const q = G(n, 0, 14, 0, [-0.2, 0, -0.06]);
    P(q, Box, '#fff6df', 0, 0, 0, 14, 11, 0.8, { r: 0.8 });
    P(q, RingT, '#8a83aa', 2, 1, 1, 7, 7, 7, { rot: [Math.PI / 2, 0, 0], o: 0 });
    P(q, Moonlet, '#ffcf6a', -8, 6, 1, 3, 3, 0.6, { o: 0 });
    for (const [x, c] of [
      [-7, '#e58aa6'],
      [-3, '#6fb8d8'],
      [9, '#7fc98a'],
    ]) {
      P(q, Box, c, x, -6, 1, 0.8, 3, 0.4, { o: 0, r: 0.3 });
      P(q, Dot, c, x, -2, 1, 1.5, 1.5, 0.5, { o: 0 });
    }
  },
  (n) => {
    const q = G(n, 0, 14, 0, [0, 0, 0.7]);
    P(q, RingT, GOLD, 0, 9, 0, 6, 9, 6, { rot: [Math.PI / 2, 0, 0], sp: 0.9 });
    P(q, Cyl, GOLD, 0, -4, 0, 1.4, 9, 1.4, { sp: 0.9 });
    for (const y of [-11, -7]) P(q, Box, GOLD, 3, y, 0, 3, 1.2, 1, { r: 0.6, sp: 0.9 });
  },
  (n) => {
    const q = G(n, 0, 11, 0, [0, 0, 1.1]);
    P(q, Cyl, '#c98a50', 0, 0, 0, 2.8, 15, 2.8, { r: 1.2 });
    for (const y of [-6, 0, 6]) P(q, Dot, '#6b4636', 0, y, 2.6, 1, 1, 0.6, { o: 0 });
    P(q, Cyl, '#8d5f4c', 0, 13, 0, 3.4, 1.4, 3.4, { r: 0.8 });
  },
  (n) => {
    P(n, Cyl, '#8fb4d8', 0, 1.6, 0, 12, 1.2, 12, { r: 1 });
    P(n, Barrel, '#fff6ea', 0, 9, 0, 7.4, 6.4, 7.4);
    P(n, Cyl, '#b5805a', 0, 14.6, 0, 5.6, 0.8, 5.6, { o: 0 });
    P(n, RingT, '#fff6ea', 9, 9, 0, 4, 6, 4, { rot: [Math.PI / 2, 0, 0] });
    P(n, Heart, '#e58aa6', 0, 9, 7.2, 2.6, 2.6, 0.8, { o: 0 });
  },
  (n) => {
    P(n, Box, '#c3566a', 0, 15, 0, 7.4, 9, 3.4, { r: 3.2, m: CLO });
    P(n, Ball, '#c3566a', 8, 12, 0, 3, 5, 3, { rot: [0, 0, -0.5], m: CLO });
    P(n, Box, '#fff3dc', 0, 5, 0, 7.8, 2.8, 3.8, { r: 1.6, m: CLO });
    P(n, Star, '#fff3dc', 0, 16, 3.4, 3.6, 3.6, 0.6, { o: 0 });
  },
  (n) => {
    P(n, Cone, GOLD, 0, 12, 0, 10, 9, 10, { r: 4, sp: 0.9 });
    P(n, Cyl, GOLD, 0, 5, 0, 10.6, 1.4, 10.6, { r: 1.2, sp: 0.9 });
    P(n, Ball, '#8d5f4c', 0, 2.6, 0, 2.6, 2.6, 2.6);
    P(n, RingT, '#8d5f4c', 0, 23, 0, 3, 3, 3, { rot: [Math.PI / 2, 0, 0] });
  },
  (n) => {
    const q = G(n, 0, 12, 0, [-0.5, 0, 0]);
    for (const s of [-1, 1]) {
      P(q, Box, '#6f5aa8', s * 7, 0, -1, 7, 10, 1, { r: 0.8 });
      P(q, Box, '#fff6df', s * 6.6, 0, 0.4, 6, 9, 1, { r: 0.8, o: 0.4 });
    }
    for (let i = 0; i < 5; i++)
      P(q, Ball, '#b9c8ff', 6.6 + Math.cos(i * 1.257) * 2.8, Math.sin(i * 1.257) * 2.8 + 1, 1.8, 2, 2, 0.6, {
        o: 0,
        e: 0.3,
      });
    P(q, Dot, '#ffe59a', 6.6, 1, 2.2, 1.3, 1.3, 0.5, { o: 0 });
  },
  (n) => {
    P(n, Ball, '#b5805a', 0, 5, 0, 13, 4.4, 6);
    P(n, Cyl, '#8d5f4c', 0, 15, 0, 0.9, 9, 0.9, { o: 0.5 });
    P(n, Cone, '#fff6df', 4.6, 16, 0, 5, 7.6, 0.8, { r: 0.6, o: 0.6 });
    P(n, Heart, '#e58aa6', 4.6, 13.6, 1, 1.8, 1.8, 0.4, { o: 0 });
  },
  (n) => {
    for (const s of [-1, 1]) {
      P(n, RingT, GOLD, s * 7, 12, 0, 6, 6, 6, { rot: [Math.PI / 2, 0, 0], sp: 0.9 });
      P(n, Ball, '#cfe6ff', s * 7, 12, 0, 5.4, 5.4, 0.8, { a: 0.5, o: 0, sp: 0.95 });
      P(n, Cyl, GOLD, s * 13, 13, -6, 0.7, 6, 0.7, { rot: [Math.PI / 2, 0, 0], o: 0.4 });
    }
    P(n, Box, GOLD, 0, 13, 0, 1.6, 0.7, 0.7, { r: 0.4, o: 0.3 });
    P(n, Ball, '#a87c5c', 15, 18, -3, 1.8, 7, 0.9, { rot: [0, 0, -0.3], o: 0.5 });
  },
  (n) => {
    for (let i = 0; i < 7; i++) {
      const a = (i * TAU) / 7,
        q = G(n, Math.sin(a) * 10, 9, Math.cos(a) * 10, [0, a, 0]);
      P(q, Box, ['#ffd98a', '#ffc3d6'][i % 2], 0, 0, 0, 5, 4.6, 0.7, { r: 0.6, o: 0.5 });
      P(q, Cone, ['#ffd98a', '#ffc3d6'][i % 2], 0, 8, 0, 4.6, 4.4, 0.7, { r: 0.5, o: 0.5 });
    }
    P(n, Star, '#ffffff', 0, 11, 11, 3.4, 3.4, 0.8, { e: 0.6, o: 0.3 });
  },
  (n) => {
    const q = G(n, 0, 12, 0, [-0.35, 0, 0.05]);
    P(q, Box, '#f0dcae', 0, 0, 0, 15, 10, 0.8, { r: 0.8 });
    for (const s of [-1, 1]) P(q, Cyl, '#c98a50', s * 15, 0, 0, 1.6, 11, 1.6);
    for (const [x, y, c] of [
      [-9, 3, '#d98f5f'],
      [-4, -3, '#8a6fae'],
      [2, 4, '#7fae7c'],
      [6, -2, '#6fb8d8'],
      [10, 4, '#e58aa6'],
    ])
      P(q, Box, c, x, y, 1, 1.5, 1.5, 0.5, { o: 0, r: 0.3 });
    P(q, Moonlet, GOLD, 9, -6, 1, 2.4, 2.4, 0.5, { o: 0 });
  },
];

keepModels.forEach((f, i) => {
  mk['keep' + i] = () => {
    const n = new Node();
    f(n);
    shine(n, '#dfe8ff', 60, 0.3, 0, 12, 0);
    return n;
  };
});

/* ===== Wandering Travelers. Each stands on the ground at y 0. See TRAVELERS in data.js ===== */
// pointed ears, a white muzzle and a chart that is never quite finished
mk.mapmaker = () => {
  const n = new Node(),
    f = '#d9884e',
    d = '#8a5140',
    c = '#fff0dc';
  n.tail = G(n, 4, 9, -9);
  P(n.tail, Ball, f, 11, 5, -4, 15, 9, 8.6, { rot: [0, 0.3, 0.55] });
  P(n.tail, Ball, c, 22, 14, -7, 7, 8, 6.4, { rot: [0, 0.3, 0.3], o: 0.7 });
  for (const s of [-1, 1]) P(n, Ball, d, s * 7, 2.8, 7, 5.4, 2.8, 7);
  n.body = G(n);
  const b = n.body;
  P(b, Pear, f, 0, 20, 0, 14.6, 19, 12.4, { r: 4 });
  P(b, Ball, c, 0, 18, 4.6, 9.4, 13.4, 9.2, { o: 0 });
  // a teal scarf, and a satchel full of rolled maps
  P(b, RingF, '#4f8f9f', 0, 32.4, 0.6, 12.8, 15, 11.6, { m: CLO, o: 0.8 });
  P(b, Box, '#a56d51', -15, 15, 2, 4.6, 7, 7.4, { r: 2, o: 0.8 });
  for (const [x, z, t] of [
    [-16, -1, 0.1],
    [-14, 4, -0.12],
  ]) {
    P(b, Cyl, '#f4e4c4', x, 27, z, 2.2, 9, 2.2, { rot: [0, 0, t], o: 0.6 });
    P(b, Cyl, '#c9735f', x, 27, z, 2.5, 1, 2.5, { rot: [0, 0, t], o: 0 });
  }
  // the chart, held open in both paws
  n.arms = [-1, 1].map((s) => {
    const a = G(b, s * 12, 28, 3.4, [-0.62, 0, 0]);
    P(a, Ball, f, -s * 1, -6, 2, 4, 8.6, 4.2, { rot: [-0.3, 0, -s * 0.16] });
    P(a, Ball, d, -s * 1.6, -13, 4.6, 3.5, 3.2, 3.4, { o: 0.7 });
    return a;
  });
  n.chart = G(b, 0, 20, 17, [-0.62, 0, 0]);
  P(n.chart, Box, '#fbeccb', 0, 0, 0, 12.6, 8.6, 0.7, { r: 0.8, o: 0.7 });
  for (const s of [-1, 1]) P(n.chart, Cyl, '#c98a50', s * 12.6, 0, 0.3, 1.3, 9.6, 1.3, { o: 0.5 });
  P(n.chart, Ball, '#8dbb86', -5, 2, 0.9, 4.4, 3.4, 0.4, { o: 0 });
  P(n.chart, Ball, '#6fc0c4', 2, -2.4, 0.9, 3.4, 2.6, 0.4, { o: 0 });
  for (let i = 0; i < 5; i++)
    P(n.chart, Dot, '#c9735f', -6 + i * 3.1, -4 + Math.sin(i) * 2.4, 1.1, 0.8, 0.8, 0.3, { o: 0 });
  n.head = G(b, 0, 46, 1);
  const h = n.head,
    r = [18, 14.4, 15];
  P(h, Ball, f, 0, 0, 0, ...r);
  for (const s of [-1, 1]) {
    P(h, Cone, f, s * 11, 15.6, -1, 6.6, 9.6, 4.6, { rot: [0, 0, -s * 0.24], r: 2 });
    P(h, Cone, d, s * 11.4, 19, -0.6, 4, 5.4, 4, { rot: [0, 0, -s * 0.24], r: 1.4, o: 0 });
    P(h, Cone, '#ffc9b8', s * 10.8, 14, 2.6, 3.4, 5.4, 2.4, { rot: [0, 0, -s * 0.24], r: 1, o: 0 });
    P(h, Ball, c, s * 9, -5, 8, 7.6, 6.4, 6.6, { o: 0 }); // white cheeks
  }
  P(h, Ball, c, 0, -4.6, 12.6, 6.4, 4.8, 6, { o: 0 });
  P(h, Ball, '#4d3640', 0, -2.4, 18.6, 2.4, 1.8, 1.6, { o: 0, sp: 0.9 });
  P(h, Smile, INKY, 0, -6, 17.6, 2.5, 2, 1.6, { o: 0 });
  n.eyes = mkface(h, 1.8, 13.2, 7.8, 3.2, { cheek: 0 });
  blush(h, [0, 0, 0], r, 13.4, -3.4, 3, 2);
  // a soft explorer's cap between her ears, with a feather
  const cap = G(h, 0, 13.4, -1, [-0.1, 0, 0]);
  P(cap, Ball, '#6f9a68', 0, 1.6, 0, 8.4, 5, 8.4, { m: CLO, o: 0.8 });
  P(cap, Ball, '#5d8558', 0, 0, 6.6, 7, 1.4, 4, { m: CLO, o: 0.6 });
  P(cap, Leaf, '#ffe08a', 6, 7, -1, 2.2, 6.6, 1, { rot: [0, 0, -0.5], o: 0.5 });
  return n;
};
idle.mapmaker = (n, T) => {
  shutEyes(n, (T + 1.4) % 4.1 < 0.16);
  const q = Math.sin(T * 1.9) * 0.016;
  n.body.s = [1 - q, 1 + q, 1 - q];
  n.head.r = [
    0.06 + Math.max(0, Math.sin(T * 0.7)) * 0.14,
    Math.sin(T * 0.5) * 0.2,
    Math.sin(T * 0.8) * 0.04,
  ]; // up at the view, down at the chart
  n.tail.r = [0, Math.sin(T * 1.5) * 0.16, Math.sin(T * 1.1) * 0.08];
  n.chart.r[2] = Math.sin(T * 0.9) * 0.03;
};

// a cricket with a fiddle. Long legs, long feelers, and a small top hat
mk.minstrel = () => {
  const n = new Node(),
    f = '#7f9f62',
    d = '#56704a',
    c = '#dfe8b8';
  // he sits on his travelling case
  P(n, Box, '#8a5a6a', 0, 7, -3, 16, 7, 9, { r: 2.6 });
  for (const x of [-9, 9]) P(n, Box, '#e0b25c', x, 7, 6.4, 1.6, 7.2, 0.8, { r: 0.6, o: 0.3 });
  P(n, Box, '#e0b25c', 0, 8, 6.6, 2.6, 2, 0.8, { r: 0.8, o: 0.4, sp: 0.9 });
  // folded back legs, knees up
  for (const s of [-1, 1]) {
    P(n, Ball, f, s * 13, 20, 1, 4.6, 10.6, 5, { rot: [0.5, 0, -s * 0.3] });
    P(n, Barrel, d, s * 14.6, 14, 9, 1.9, 11.4, 1.9, { rot: [-0.34, 0, s * 0.06], o: 0.7 });
    P(n, Ball, d, s * 14.6, 2.4, 14.4, 3.6, 2.4, 5.4, { o: 0.7 });
  }
  n.body = G(n, 0, 13, 0);
  const b = n.body;
  P(b, Pear, f, 0, 13, -1, 10.4, 15, 9.6, { r: 3 });
  // a plum waistcoat with gold buttons
  P(b, Ball, '#9a5a86', 0, 11.6, 0.4, 11, 11.4, 9.8, { m: CLO, o: 0.8 });
  P(b, Ball, c, 0, 15, 5, 5, 9, 6.2, { o: 0 });
  for (const y of [6, 11]) P(b, Dot, GOLD, 0, y, 10.6, 1.2, 1.2, 0.8, { o: 0, e: 0.3 });
  for (const s of [-1, 1])
    P(b, Ball, '#e8c36a', s * 4, 24.6, 8, 4, 2.6, 2, { rot: [0, 0, s * 0.35], m: CLO, o: 0.6 });
  // the fiddle under his chin, and the bow
  n.fiddle = G(b, 9, 20, 10, [0.3, -0.5, -1.15]);
  P(n.fiddle, Ball, '#b8683c', 0, -2, 0, 5.4, 5.4, 2.2, { o: 0.8 });
  P(n.fiddle, Ball, '#b8683c', 0, 5.6, 0, 4.4, 4.4, 2, { o: 0.8 });
  P(n.fiddle, Box, '#5d3a30', 0, 14, 0.8, 1, 8, 0.9, { r: 0.5, o: 0.4 });
  P(n.fiddle, Ball, '#5d3a30', 0, 22.4, 0.8, 1.9, 2, 1.5, { o: 0.4 });
  P(n.fiddle, Box, '#fff3dc', 0, 6, 2.4, 0.5, 12, 0.3, { r: 0.2, o: 0 });
  const left = G(b, 10, 21, 3);
  P(left, Ball, f, 3.4, -2, 4, 2.7, 7, 2.7, { rot: [-0.9, 0, 0.5], o: 0.7 });
  n.bow = G(b, -9, 20, 5);
  P(n.bow, Ball, f, -1, -1.6, 4, 2.7, 7, 2.7, { rot: [-1, 0, -0.2], o: 0.7 });
  P(n.bow, Ball, d, 0, -2.6, 10.4, 2.5, 2.4, 2.5, { o: 0.5 });
  P(n.bow, Barrel, '#8d5f4c', 9, 0.6, 12.6, 0.7, 13, 0.7, { rot: [0, 0, -1.25], o: 0.4 });
  n.head = G(b, 0, 35, 1);
  const h = n.head,
    r = [14.6, 12.4, 12.6];
  P(h, Ball, f, 0, 0, 0, ...r);
  P(h, Ball, c, 0, -4, 4, 10.4, 7, 9.4, { o: 0 });
  n.eyes = mkface(h, 1.4, 10.8, 6.2, 3, { cheek: 0 });
  blush(h, [0, 0, 0], r, 10.4, -3.4, 2.6, 1.7);
  P(h, Smile, INKY, 0, -4, 12.8, 3.2, 2.5, 1.6, { o: 0 });
  // a small crooked top hat, and two long feelers
  const hat = G(h, 2, 11, -1, [-0.1, 0, -0.16]);
  P(hat, Cyl, '#5f4a7c', 0, 0, 0, 9.6, 1, 9.2, { r: 0.9, m: CLO });
  P(hat, Cyl, '#6f5890', 0, 6.4, 0, 6.2, 6.2, 6, { r: 1.6, m: CLO });
  P(hat, Cyl, '#e8c36a', 0, 2.4, 0, 6.5, 1.3, 6.3, { r: 0.6, o: 0, m: CLO });
  n.ants = [-1, 1].map((s) => {
    const a = G(h, s * 8, 8, 4, [0.3, 0, -s * 0.75]);
    P(a, Barrel, d, 0, 12, 0, 0.8, 13, 0.8, { o: 0.4 });
    P(a, Barrel, d, s * 3.6, 27, 1, 0.65, 6, 0.65, { rot: [0, 0, -s * 0.7], o: 0.3 });
    P(a, Dot, GOLD, s * 7.6, 31, 1.4, 1.5, 1.5, 1.5, { e: 0.6, o: 0.3 });
    return a;
  });
  return n;
};
idle.minstrel = (n, T) => {
  shutEyes(n, Math.sin(T * 0.55) > 0.5 || (T + 0.8) % 3.7 < 0.15); // he plays with his eyes closed
  const q = Math.sin(T * 2.6);
  n.body.s = [1 - q * 0.014, 1 + q * 0.016, 1 - q * 0.014];
  n.head.r = [0.04, Math.sin(T * 0.7) * 0.14, q * 0.07];
  n.bow.p[0] = -9 + Math.sin(T * 3.4) * 3.4;
  n.bow.r = [0, 0, Math.sin(T * 1.7) * 0.06];
  n.ants.forEach((a, i) => (a.r[2] = (i ? -1 : 1) * (0.75 + Math.sin(T * 2.1 + i * 2) * 0.1)));
};

// his own little fire, for nights when there is no bonfire in the garden
mk.campfire = () => {
  const n = new Node();
  for (let i = 0; i < 7; i++) {
    const a = (i * TAU) / 7;
    P(n, Ball, ['#a9a3b8', '#8f88a6', '#c3bdd0'][i % 3], Math.sin(a) * 13, 2, Math.cos(a) * 11, 4.2, 3.4, 4);
  }
  for (const t of [-1, 1]) P(n, Barrel, '#8d5f4c', t * 2, 5, 0, 2, 9, 2, { rot: [0.3, 0, t * 0.9] });
  n.fire = G(n, 0, 6, 0);
  for (const [x, h, w, c, z] of [
    [0, 10, 5.4, '#ff9a4a', -1],
    [0, 6.4, 3.4, '#ffd97a', 3],
  ]) {
    P(n.fire, Ball, c, x, h * 0.4, z, w, h * 0.55, w * 0.8, { e: 0.7, o: 0.4 });
    P(n.fire, Cone, c, x, h * 1.12, z, w * 0.82, h * 0.62, w * 0.62, { e: 0.7, o: 0.4, r: 1 });
  }
  shine(n, '#ffae5a', 130, 0.5, 0, 14, 5);
  return n;
};
idle.campfire = (n, T) => {
  n.fire.s = [1 + Math.sin(T * 6.1) * 0.06, 1 + Math.sin(T * 7.7) * 0.12, 1];
};

// a dreamy bunny, wrapped in a cloud-patterned blanket
mk.cloudwatcher = () => {
  const n = new Node(),
    f = '#d8cfe2',
    d = '#b9adc9',
    c = '#fff9f4';
  P(n, Cyl, '#7f78b0', 0, 1.6, 2, 25, 1.8, 20, { r: 1.5, m: CLO, o: 0.7 }); // a round cushion
  P(n, Ball, c, 0, 11, -15, 6, 5.6, 5); // a cotton tail
  for (const s of [-1, 1]) P(n, Ball, f, s * 9, 5.4, 11, 5.6, 3.8, 10, { rot: [0.05, s * 0.18, 0] });
  n.body = G(n, 0, 2, 0);
  const b = n.body;
  P(b, Pear, f, 0, 17, 0, 15, 16.6, 12.6, { r: 4 });
  // the blanket, with two small clouds and a moon
  P(b, Ball, '#8ea4dc', 0, 18, -0.6, 16.6, 13.6, 13.8, { m: CLO, o: 0.9 });
  P(b, Ball, c, 0, 14, 7, 8, 10.4, 8, { o: 0 });
  for (const [x, y] of [
    [-9.6, 19],
    [10.4, 15],
  ])
    for (const [a, k] of [
      [-2.2, 1.7],
      [0.4, 2.4],
      [2.8, 1.6],
    ])
      P(b, Dot, '#ffffff', x + a, y, 10.4 - Math.abs(x) * 0.02, k, k * 0.8, 0.9, { o: 0 });
  P(b, RingF, '#a9bcec', 0, 28.6, 0.4, 12, 15, 11, { m: CLO, o: 0.7 });
  // paws round a small brass spyglass
  for (const s of [-1, 1]) P(b, Ball, f, s * 5, 15.4, 14.6, 3.6, 3.2, 3.6, { o: 0.7 });
  n.glass = G(b, 0, 17, 18, [0.9, 0, 0]);
  P(n.glass, Cyl, '#c98a50', 0, 0, 0, 2.5, 5, 2.5, { sp: 0.8, o: 0.6 });
  P(n.glass, Cyl, GOLD, 0, 6, 0, 3.2, 2.2, 3.2, { sp: 0.9, o: 0.6 });
  P(n.glass, Dot, '#cfeaff', 0, 8.2, 0, 2.5, 0.7, 2.5, { o: 0, e: 0.5 });
  n.head = G(b, 0, 42, 1);
  const h = n.head,
    r = [17, 14.6, 14.6];
  P(h, Ball, f, 0, 0, 0, ...r);
  P(h, Ball, c, 0, -5, 8, 8.4, 5.6, 7.4, { o: 0 });
  // one ear stands up, and the other flops
  n.ears = [-1, 1].map((s) => {
    const e = G(h, s * 7, 11, -2, [0, 0, -s * 0.16]);
    P(e, Ball, f, 0, 13, 0, 4.6, 14, 3.4);
    P(e, Ball, '#ffc9d6', 0, 13, 2.2, 2.6, 10.4, 1.8, { o: 0 });
    return e;
  });
  const flop = n.ears[1];
  P(flop, Ball, f, 6, 24, 0.6, 7.6, 4.4, 3.2, { rot: [0, 0, -0.5] });
  P(h, Ball, '#e59aaa', 0, -2.2, 15, 1.9, 1.3, 1.1, { o: 0 });
  P(h, Smile, INKY, 0, -4.6, 14.9, 2.4, 1.9, 1.4, { o: 0 });
  n.eyes = mkface(h, 1, 12.6, 7.4, 3.5, { cheek: 0 });
  blush(h, [0, 0, 0], r, 12, -4, 3.3, 2.1);
  P(h, Star, '#ffe59a', -9, 10.4, 9.6, 3, 3, 1, { e: 0.8, o: 0.4, r: 0.6, rot: [-0.5, -0.5, 0.2] });
  return n;
};
idle.cloudwatcher = (n, T) => {
  shutEyes(n, (T + 1.9) % 5.2 < 0.22);
  const q = Math.sin(T * 1.3) * 0.02;
  n.body.s = [1 - q, 1 + q, 1 - q];
  n.head.r = [-0.16 + Math.sin(T * 0.4) * 0.08, Math.sin(T * 0.33) * 0.26, Math.sin(T * 0.6) * 0.06]; // always looking up
  n.ears.forEach((e, i) => (e.r[0] = Math.max(0, Math.sin(T * 0.9 + i * 2)) ** 8 * 0.3));
};

// Bramble without his cart, for when everybody is together
mk.bramble = () => {
  const n = new Node(),
    k = mk.bakery();
  n.bram = k.bram;
  n.arms = k.arms;
  n.head = k.head;
  n.bram.p = [0, 0, 0];
  n.bram.r = [0, 0, 0];
  n.add(n.bram);
  return n;
};
idle.bramble = idle.bakery;

/* ===== What the side stories need ===== */
mk.treat_moontart = () => {
  const n = new Node();
  P(n, Cyl, '#a9b8d8', 0, 2, 0, 17, 1.4, 17, { r: 1.2 });
  P(n, Cyl, '#d9a066', 0, 6.4, 0, 14, 4.6, 14, { r: 2.4 });
  P(n, Cyl, '#fff0c0', 0, 10.6, 0, 11.6, 1.4, 11.6, { r: 1, o: 0, e: 0.5, sp: 0.9 });
  for (const [x, z, s] of [
    [-4, -3, 2.4],
    [4, 2, 1.8],
    [-1, 5, 1.4],
  ])
    P(n, Cyl, '#f0d894', x, 11.8, z, s, 0.4, s, { o: 0, e: 0.3 }); // the craters
  for (let i = 0; i < 10; i++) {
    const a = (i * TAU) / 10;
    P(n, Ball, '#e6b478', Math.sin(a) * 13, 10, Math.cos(a) * 13, 3, 2.2, 3, { o: 0.4 });
  }
  P(n, Leaf, '#a9e8d0', 7, 14, -4, 2.6, 5, 1, { rot: [-0.5, 0, -0.7], o: 0.5, e: 0.2 });
  shine(n, '#fff0c0', 70, 0.35, 0, 12, 0);
  return n;
};
mk.pondmint = () => {
  const n = new Node();
  for (const [x, t, h] of [
    [-4, 0.3, 10],
    [0, 0, 13],
    [4, -0.3, 9],
  ]) {
    const q = G(n, x, 0, 0, [0, 0, t]);
    P(q, Cyl, '#7fbfae', 0, h * 0.7, 0, 0.8, h * 0.7, 0.8, { o: 0.4 });
    for (const s of [-1, 1])
      for (const y of [0.7, 1.1])
        P(q, Leaf, '#bff5e4', s * 3, h * y, 0, 2.6, 4.4, 1, {
          rot: [0, 0, -s * 0.9],
          o: 0.4,
          e: 0.25,
          sp: 0.8,
        });
    P(q, Leaf, '#d8fff2', 0, h * 1.5, 0, 2.4, 4, 1, { o: 0.4, e: 0.35, sp: 0.8 });
  }
  P(n, Ball, '#e8dcb4', 0, 1.6, 0, 5, 1.8, 3.4, { o: 0.5 });
  shine(n, '#bff5e4', 50, 0.35, 0, 12, 0);
  return n;
};
mk.windlog = () => {
  const n = new Node();
  for (const [x, y, z, t] of [
    [0, 4.6, -4, 0.06],
    [1, 4.6, 6, -0.08],
    [0, 12, 1, 0.02],
  ]) {
    P(n, Barrel, '#a56d4c', x, y, z, 4.6, 17, 4.6, { rot: [0, t, Math.PI / 2] });
    for (const s of [-1, 1])
      P(n, Cyl, '#e8c79a', x + s * 17, y, z - s * t * 17, 3.7, 0.7, 3.7, {
        rot: [0, t, Math.PI / 2],
        r: 0.3,
        o: 0.3,
      });
  }
  P(n, RingF, '#d8c69a', 0, 8, 1, 10, 7, 11, { rot: [0, 0, Math.PI / 2], o: 0.5 });
  P(n, Star, '#ffe59a', 0, 21, 1, 3, 3, 1, { e: 1, o: 0.3, r: 0.6 });
  shine(n, '#ffd98a', 80, 0.35, 0, 12, 6);
  return n;
};
mk.riverstone = () => {
  const n = new Node();
  for (const [x, y, z, s, c] of [
    [-7, 4.6, 0, 9, '#8f9fb8'],
    [7, 4, 3, 8, '#a9b4c6'],
    [0, 10.4, 1, 7, '#c3cddb'],
  ])
    P(n, Ball, c, x, y, z, s, s * 0.6, s * 0.8, { sp: 0.8 });
  P(n, Star, '#ffe59a', 0, 19, 1, 3, 3, 1, { e: 1, o: 0.3, r: 0.6 });
  shine(n, '#bfdcff', 80, 0.35, 0, 10, 6);
  return n;
};
const watchFace = (n, s) => {
  P(n, Cyl, '#d9a24a', 0, 0, 0, 10 * s, 2.2 * s, 10 * s, { rot: [Math.PI / 2, 0, 0], r: 1.6 * s, sp: 0.95 });
  P(n, Cyl, '#fff6df', 0, 0, 1.5 * s, 8 * s, 1.2 * s, 8 * s, { rot: [Math.PI / 2, 0, 0], r: 0.6 * s, o: 0 });
  for (let i = 0; i < 4; i++)
    P(
      n,
      Dot,
      '#8a6a4c',
      Math.sin(i * 1.571) * 6 * s,
      Math.cos(i * 1.571) * 6 * s,
      2.9 * s,
      0.8 * s,
      0.8 * s,
      0.4,
      { o: 0 },
    );
  P(n, Moonlet, '#8a83c4', 2.2 * s, 2.2 * s, 2.9 * s, 2 * s, 2 * s, 0.5, { o: 0 });
  n.hand = G(n, 0, 0, 3 * s);
  P(n.hand, Box, '#5d4470', 0, 2.6 * s, 0, 0.6 * s, 3 * s, 0.4, { r: 0.3, o: 0 });
  P(n, Ball, '#d9a24a', 0, 11.4 * s, 0, 2 * s, 2 * s, 1.6 * s, { sp: 0.95, o: 0.6 });
  P(n, RingT, '#d9a24a', 0, 15 * s, 0, 3 * s, 3 * s, 3 * s, { rot: [Math.PI / 2, 0, 0], sp: 0.9 });
};
mk.pocketwatch = () => {
  const n = new Node(),
    q = G(n, 0, 8, 0, [-0.7, 0, 0.3]);
  watchFace(q, 0.8);
  P(n, Ball, '#7fae7c', -8, 2, -3, 9, 3.2, 6, { o: 0.5 });
  P(n, Ball, '#6f9c78', 8, 2, -4, 8, 3, 5, { o: 0.5 });
  shine(n, '#ffe0a0', 90, 0.45, 0, 9, 6);
  return n;
};
// Pebble's old watch, hung on a little stand. Its hand does not turn with the time
mk.watchstand = () => {
  const n = new Node();
  P(n, Cyl, '#8d5f4c', 0, 2.6, 0, 14, 2.6, 11, { r: 1.8 });
  P(n, Barrel, '#b5805a', 0, 24, -3, 2.4, 22, 2.4);
  P(n, Barrel, '#b5805a', 0, 45, 1, 1.9, 7, 1.9, { rot: [Math.PI / 2, 0, 0], o: 0.7 });
  P(n, Ball, GOLD, 0, 48, -3, 3, 3, 3, { sp: 0.9, o: 0.6 });
  n.w = G(n, 0, 27.6, 5);
  watchFace(n.w, 1.1);
  P(n, Ball, '#7fae7c', 9, 5, 5, 5, 2.6, 4, { o: 0.5 });
  shine(n, '#ffe0a0', 80, 0.25, 0, 28, 8);
  return n;
};
idle.watchstand = (n, T) => {
  n.w.r = [0, 0, Math.sin(T * 1.2) * 0.05];
  n.w.hand.r = [0, 0, 1.35 + Math.sin(T * 0.8) * 0.12];
};
// Silk's weaving between two of Nimbus's posts
mk.moonstring = () => {
  const n = new Node();
  for (const s of [-1, 1]) {
    for (const [x, z, k] of [
      [-6, 3, 6.4],
      [6, 3, 6],
      [0, -5, 6.6],
    ])
      P(n, Ball, '#a9b4c6', s * 70 + x, 2.6, z, k, k * 0.66, k * 0.9, { m: ST });
    P(n, Barrel, '#a56d4c', s * 70, 42, 0, 3.8, 43, 3.8);
    P(n, Ball, '#cdb4f2', s * 70, 88, 0, 5, 5, 5, { e: 0.7, o: 0.7 });
    P(n, RingF, '#f3a6bd', s * 70, 74, 0, 5, 9, 5, { m: CLO, o: 0.5 });
  }
  const top = (x) => 80 - 15 * (1 - (x / 70) ** 2),
    low = (x) => 66 - 20 * (1 - (x / 70) ** 2);
  for (const [f, c] of [
    [top, '#c3a4dd'],
    [low, '#f0c983'],
  ])
    for (let i = 0; i < 12; i++) {
      const x = -64.2 + i * 11.67,
        y = f(x),
        t = Math.atan2(f(x + 5.8) - f(x - 5.8), 11.6);
      P(n, Ball, c, x, y, 0, 6.6, 1.1, 1.1, { rot: [0, 0, t], o: 0.3, m: CLO });
    }
  // moth-wing pennants in between, and a light on every one
  for (let i = 0; i < 7; i++) {
    const x = -54 + i * 18,
      y = (top(x) + low(x)) / 2,
      c = ['#b795d6', '#f6b0c6', '#9fd8e8', '#fbe0a8'][i % 4];
    for (const s of [-1, 1])
      P(n, Ball, c, x + s * 3.8, y, 0, 4.4, 6.2, 1.1, { rot: [0, 0, s * 0.45], o: 0.5, m: CLO, sway: 0.012 });
    P(n, Ball, '#fff3cf', x, y - 0.6, 1.6, 2.6, 3.4, 2, { e: 1.1, o: 0.4 });
    P(n, Ball, '#ffdf9e', x + 9, low(x + 9) - 5, 0, 3.2, 3.8, 3.2, { e: 0.9, o: 0.5, sway: 0.02 });
  }
  shine(n, '#ffd9b0', 190, 0.36, 0, 58, 8);
  return n;
};

/* ===== The Riverside Market, and everything that comes out of Dawdle's parcels (dw_) ===== */
// a swirl of round ridges, like the side of a snail shell. It lies in the x-y plane and faces the camera
function swirl(to, x, y, z, R, c, c2, o = {}) {
  for (let i = 0; i < 48; i++) {
    const u = i / 48,
      a = (o.a ?? 0.6) + i * 0.3,
      r = R * (1 - u) ** 1.25,
      s = R * 0.2 * (1 - u * 0.62);
    P(
      to,
      Ball,
      i % 2 ? c : c2,
      x + Math.cos(a) * r,
      y + Math.sin(a) * r,
      z + u * R * (o.deep ?? 0.3),
      s,
      s,
      s,
      {
        o: i < 30 ? 0.3 : 0,
        e: o.e || 0,
      },
    );
  }
}

// the old cobbles. Moss and roots lie on them until they are cleared
mk.marketsq = () => {
  const n = new Node();
  P(n, Cyl, '#7d7797', 0, 0.3, 0, 104, 1.1, 126, { r: 0.8, o: 0, m: ST });
  let k = 0;
  for (const [u, c] of [
    [0.3, 9],
    [0.5, 15],
    [0.7, 21],
    [0.89, 27],
  ])
    for (let i = 0; i < c; i++, k++) {
      const a = (i * TAU) / c + u * 3,
        s = 0.86 + hz(k, 3) * 0.24;
      P(
        n,
        Ball,
        ['#b5adc8', '#c8c1d6', '#a59dbb', '#bdb2c4'][(k * 7) % 4],
        Math.cos(a) * 104 * u,
        1.1,
        Math.sin(a) * 126 * u,
        11.6 * s,
        1.9,
        10.4 * s,
        { m: ST, o: 0.3, rot: [0, -a + hz(k, 5) * 0.5, 0] },
      );
    }
  n.moss = G(n);
  for (let i = 0; i < 17; i++) {
    const a = i * 2.399,
      r = 0.28 + 0.66 * Math.sqrt(i / 17);
    P(
      n.moss,
      Ball,
      ['#6f9f80', '#83b38c', '#5d8f78'][i % 3],
      Math.cos(a) * 104 * r,
      2,
      Math.sin(a) * 126 * r,
      9 + hz(i, 8) * 7,
      3.4,
      8 + hz(i, 9) * 6,
      { o: 0.4, m: PLA },
    );
  }
  return n;
};

// a stubborn tangle of roots and leaves, to pull up
mk.marketweed = () => {
  const n = new Node();
  n.bod = G(n);
  for (let i = 0; i < 8; i++) {
    const a = (i * TAU) / 8,
      h = 10 + hz(i, 21) * 8;
    P(
      n.bod,
      Leaf,
      ['#6fa57f', '#85bb8c', '#5b907a'][i % 3],
      Math.sin(a) * 9,
      h,
      Math.cos(a) * 8,
      4.6,
      h,
      1.6,
      {
        rot: [Math.cos(a) * 0.62, 0, -Math.sin(a) * 0.62],
        m: PLA,
        o: 0.6,
      },
    );
  }
  for (const s of [-1, 1])
    P(n.bod, Barrel, '#8a6a5c', s * 11, 3, 5, 1.7, 9, 1.7, { rot: [0.5, 0, s * 1.2], o: 0.5 });
  P(n.bod, Ball, '#7cb187', 0, 8, 0, 9, 8, 8, { m: PLA });
  for (const [x, y, z] of [
    [-5, 17, 5],
    [6, 14, 7],
    [1, 21, 1],
  ])
    P(n.bod, Ball, '#e9b7d6', x, y, z, 2.6, 2.6, 2.6, { e: 0.25, o: 0.5 });
  return n;
};
idle.marketweed = (n, T) => {
  n.bod.r = [0, 0, Math.sin(T * 1.3) * 0.04];
};

// a round brass bell. y is the height of its rim
function bellOn(to, x, y, z, k) {
  P(to, Cyl, '#e0a95c', x, y, z, 13 * k, 1.9 * k, 13 * k, { r: 1.4 * k, sp: 0.9, e: 0.1, o: 0.8 });
  P(to, Cyl, GOLD, x, y + 5 * k, z, 10.4 * k, 5 * k, 10.4 * k, { r: 2 * k, sp: 0.9, e: 0.1, o: 0.7 });
  P(to, Cap, GOLD, x, y + 9 * k, z, 10.4 * k, 11 * k, 10.4 * k, { sp: 0.9, e: 0.1, o: 0.7 });
  P(to, Ball, '#e0a95c', x, y + 21 * k, z, 3.6 * k, 3.4 * k, 3.6 * k, { sp: 0.9, o: 0.6 });
  P(to, Ball, '#8d5f4c', x, y - 3 * k, z, 3.6 * k, 3.6 * k, 3.6 * k, { o: 0.6 });
}

// two posts, a crooked sign, and a place for the bell
mk.marketarch = () => {
  const n = new Node();
  for (const s of [-1, 1]) {
    P(n, Ball, '#a79fbb', s * 46, 3, 0, 9, 5, 8, { m: ST });
    P(n, Barrel, '#9a6a52', s * 46, 46, 0, 4.4, 46, 4.4);
    P(n, Ball, '#f0c983', s * 46, 95, 0, 5.4, 5.4, 5.4, { e: 0.5, o: 0.7 });
    for (let i = 0; i < 4; i++)
      P(n, Leaf, i % 2 ? '#85bb8c' : '#6fa57f', s * (46 + (i % 2 ? 4 : -3)), 20 + i * 17, 3, 3.4, 6, 1, {
        rot: [0.4, 0, s * (i % 2 ? -0.8 : 0.8)],
        o: 0.4,
        m: PLA,
      });
  }
  P(n, Barrel, '#a97558', 0, 88, 0, 3.6, 50, 3.6, { rot: [0, 0, Math.PI / 2] });
  n.sign = G(n, 0, 71, 2);
  P(n.sign, Box, '#c08a62', 0, 0, 0, 33, 10, 2.6, { r: 3 });
  P(n.sign, Box, '#f7e3bd', 0, 0, 1.8, 29.6, 7.4, 1.6, { r: 2.4, o: 0.4 });
  for (const s of [-1, 1]) P(n.sign, Barrel, '#8d5f4c', s * 25, 12, 0, 0.9, 6, 0.9, { o: 0.4 });
  // a snail, a star and a heart, for anybody who can't read
  P(n.sign, Ball, '#b98fc4', -13, 0.6, 3.6, 4.2, 4.2, 1, { o: 0.4 });
  P(n.sign, Ball, '#8f6ba0', -13, 0.6, 4.4, 2, 2, 0.7, { o: 0 });
  P(n.sign, Ball, '#e6c9a0', -16, -3, 3.6, 5.6, 1.6, 1, { o: 0.3 });
  P(n.sign, Star, '#f2b75c', 2, 0, 3.6, 5, 5, 1, { o: 0.4, r: 0.5 });
  P(n.sign, Heart, '#e58aa6', 17, 0, 3.6, 4.4, 4.4, 1, { o: 0.4, r: 0.5 });
  n.bell = G(n, 0, 0, 0);
  for (const s of [-1, 1]) P(n.bell, Barrel, '#9a6a52', s * 14, 104, 0, 2.4, 15, 2.4, { o: 0.7 });
  P(n.bell, Barrel, '#a97558', 0, 119, 0, 2.6, 18, 2.6, { rot: [0, 0, Math.PI / 2], o: 0.7 });
  n.ding = G(n.bell, 0, 117, 0);
  bellOn(n.ding, 0, -19, 0, 0.72);
  return n;
};
idle.marketarch = (n, T) => {
  n.sign.r[2] = Math.sin(T * 0.9) * 0.018 + (n.bell.on === false ? 0.1 : 0);
  n.ding.r[2] = Math.sin(T * (n.ring ? 9 : 1.1)) * (n.ring ? 0.5 : 0.05);
};

// the bell on its own, as it comes out of the pond
mk.marketbell = () => {
  const n = new Node();
  bellOn(n, 0, 5.4, 0, 1.15);
  P(n, Leaf, '#6fa57f', 7, 13, 11.4, 3.4, 7, 1, { rot: [0.2, 0.5, -0.8], o: 0.4, m: PLA });
  shine(n, '#ffe3a0', 70, 0.3, 0, 14, 8);
  return n;
};

// a stone basin with a sleeping snail on top. n.wet: the water, n.dry: leaves and a bird's nest of twigs
mk.marketfountain = () => {
  const n = new Node();
  P(n, Cyl, '#9d96ae', 0, 2.4, 0, 34, 3, 29, { r: 2.4, m: ST });
  P(n, Cyl, '#8f88a4', 0, 8, 0, 29, 7, 24.4, { r: 2.6, m: ST });
  for (let i = 0; i < 16; i++) {
    const a = (i * TAU) / 16;
    P(
      n,
      Ball,
      ['#b5adc2', '#c9c2d4', '#aba3bb'][i % 3],
      Math.cos(a) * 29,
      14,
      Math.sin(a) * 24.4,
      6,
      4.2,
      5.2,
      { m: ST, o: 0.5, rot: [0, -a, 0] },
    );
  }
  P(n, Barrel, '#bdb6ca', 0, 24, 0, 6.4, 13, 6.4, { r: 2, m: ST });
  P(n, Skirt, '#c6bfd2', 0, 37, 0, 16.4, 5, 14.4, { rot: [Math.PI, 0, 0], m: ST });
  // the sleeping snail
  const s = G(n, 0, 44, 0);
  P(s, Ball, '#d4cedd', -2, 0, 0, 14, 3.4, 6, { m: ST });
  P(s, Ball, '#b9b1c9', 2, 9, 0, 9.6, 9.6, 6.4, { m: ST });
  swirl(s, 2, 9, 4.6, 7.4, '#d9d3e2', '#c9c2d6', { deep: 0.25 });
  P(s, Ball, '#d4cedd', -14, 3.4, 1, 5, 4.6, 4.6, { m: ST, o: 0.7 });
  for (const q of [-1, 1])
    P(s, Barrel, '#d4cedd', -16 + q * 1.6, 9.4, 1 + q * 1.6, 0.8, 3.4, 0.8, { m: ST, o: 0.5 });
  P(s, Smile, '#7d7590', -16.4, 2.2, 4.8, 1.5, 1.2, 0.8, { o: 0, rot: [0, -0.5, 0] });
  n.wet = G(n);
  P(n.wet, Cyl, '#5cc4d4', 0, 14.4, 0, 26, 1.4, 21.6, { r: 1, o: 0, e: 0.3, sp: 0.2, m: WAT });
  P(n.wet, Cyl, '#7fdbe4', 0, 41.4, 0, 14, 1.2, 12, { r: 1, o: 0, e: 0.35, sp: 0.2, m: WAT });
  n.fall = [];
  for (let i = 0; i < 8; i++) {
    const a = (i * TAU) / 8 + 0.2;
    n.fall.push(
      P(n.wet, Barrel, '#c9f6ff', Math.cos(a) * 17.6, 28, Math.sin(a) * 15, 1.3, 12.6, 1.3, {
        o: 0,
        a: 0.6,
        e: 0.45,
      }),
    );
  }
  for (const [x, z] of [
    [16, 11],
    [-17, 9],
    [2, 18],
  ])
    P(n.wet, RingT, '#e6fcff', x, 16.2, z, 5, 4, 3.8, { o: 0, a: 0.55, e: 0.4 });
  n.lit = shine(n, '#8fd8f4', 120, 0.24, 0, 34, 12);
  n.dry = G(n);
  for (let i = 0; i < 9; i++)
    P(
      n.dry,
      Leaf,
      ['#b98a5e', '#8a9f6a', '#a5755a'][i % 3],
      Math.cos(i * 2.4) * 17,
      13,
      Math.sin(i * 2.4) * 13,
      4.4,
      5.6,
      1,
      { rot: [1.3, i, 0], o: 0.4, m: PLA },
    );
  for (let i = 0; i < 4; i++)
    P(n.dry, Ball, '#7cae88', Math.cos(i * 1.7 + 0.5) * 29, 17, Math.sin(i * 1.7 + 0.5) * 24, 7, 3.4, 6, {
      o: 0.4,
      m: PLA,
    });
  return n;
};
idle.marketfountain = (n, T) => {
  n.fall.forEach((q, i) => (q.s[1] = 0.94 + 0.07 * Math.sin(T * 5 + i * 1.9)));
};

// Silk's table of tiles. n.old: how it is found. Awnings come in four colours, see MARKET_CLOTH in data.js
mk.tilestall = (cloth) => {
  const n = new Node(),
    W = [cloth?.[0] || '#f3a6bd', cloth?.[1] || '#fff0dc'];
  for (const s of [-1, 1])
    for (const z of [-13, 13]) P(n, Barrel, '#9a6a52', s * 32, z < 0 ? 39 : 33, z, 2.6, z < 0 ? 39 : 33, 2.6);
  P(n, Box, '#b5805a', 0, 14, 3, 32, 12, 11, { r: 3.4 });
  P(n, Box, '#cf9c70', 0, 27, 4, 35, 2.2, 15, { r: 1.7 });
  for (const x of [-16, 0, 16]) P(n, Box, '#8d5f4c', x, 14, 14.2, 0.7, 9, 0.5, { o: 0 });
  n.fix = G(n);
  for (let i = 0; i < 7; i++) {
    P(n.fix, Box, W[i % 2], -33 + i * 11, 73.4, 0, 5.7, 1.7, 21, {
      rot: [0.27, 0, 0],
      r: 1.4,
      o: 0.6,
      m: CLO,
    });
    P(n.fix, Ball, W[i % 2], -33 + i * 11, 66.4, 20, 5.6, 4.4, 2, { o: 0.5, m: CLO });
  }
  P(n.fix, Box, '#f9ecd2', 0, 29.6, 5, 27, 0.8, 11.4, { r: 0.7, o: 0.3, m: CLO });
  // tiles laid out, two of them turned over
  for (let i = 0; i < 8; i++) {
    const x = -18 + (i % 4) * 12,
      z = i < 4 ? 0 : 10,
      up = i === 1 || i === 6;
    P(n.fix, Box, up ? '#fff6e2' : '#8f78c0', x, 31.4, z, 4.4, 1.2, 4, {
      r: 1,
      o: 0.5,
      rot: [0, hz(i, 31) * 0.3 - 0.15, 0],
    });
    P(n.fix, up ? Heart : Star, up ? '#ee8fae' : '#d9c6f4', x, 32.9, z, 2.2, 2.2, 0.5, {
      o: 0,
      r: 0.3,
      rot: [-Math.PI / 2, 0, 0],
      e: 0.2,
    });
  }
  for (const s of [-1, 1]) {
    P(n.fix, Barrel, '#8d5f4c', s * 27, 60, 16, 0.6, 4, 0.6, { o: 0.3 });
    P(n.fix, Ball, '#ffe0a6', s * 27, 53, 16, 4.6, 5.4, 4.6, { e: 0.9, o: 0.6 });
  }
  // a silk moth cut out of cloth, over the middle
  for (const s of [-1, 1]) {
    P(n.fix, Ball, '#c3a4dd', s * 6, 63, 21.6, 6, 5, 1, { rot: [0, 0, s * 0.5], o: 0.5, m: CLO });
    P(n.fix, Ball, '#dcc6f2', s * 4.6, 58, 21.6, 4, 3.4, 1, { rot: [0, 0, -s * 0.5], o: 0.5, m: CLO });
  }
  P(n.fix, Ball, '#fff4e4', 0, 60.6, 22.4, 1.8, 5, 1.6, { o: 0.5 });
  n.lit = shine(n.fix, '#ffc98a', 90, 0.22, 0, 52, 18);
  n.old = G(n);
  P(n.old, Box, '#8a6a5c', 4, 62, 2, 36, 1.6, 7, { rot: [0.2, 0.1, 0.2], r: 1.2, o: 0.7 });
  P(n.old, Box, '#7f6156', -8, 33, 12, 30, 1.5, 4.4, { rot: [1.2, 0, 0.34], r: 1.2, o: 0.6 });
  for (let i = 0; i < 5; i++)
    P(
      n.old,
      Ball,
      i % 2 ? '#83b38c' : '#6f9f80',
      -28 + i * 14,
      29 + (i % 2) * 2,
      6 + (i % 3) * 3,
      6.4,
      3.4,
      5,
      { o: 0.4, m: PLA },
    );
  P(n.old, Ball, '#7cae88', 32, 62, 14, 6, 10, 4, { o: 0.4, m: PLA });
  return n;
};

// a lamp for each front corner of the square
mk.marketlamp = () => {
  const n = new Node();
  P(n, Ball, '#a79fbb', 0, 2.4, 0, 7, 4, 7, { m: ST });
  P(n, Barrel, '#9a6a52', 0, 35, 0, 2.8, 34, 2.8);
  P(n, Ball, '#f0c983', 0, 71, 0, 3.4, 3.4, 3.4, { e: 0.4, o: 0.6 });
  P(n, Skirt, '#8f78c0', 0, 62, 0, 10, 5, 10, { m: CLO });
  P(n, Ball, '#ffe0a6', 0, 54, 0, 6.6, 7.4, 6.6, { e: 1, o: 0.7 });
  n.lit = shine(n, '#ffbf74', 90, 0.34, 0, 54, 0);
  return n;
};

// strings of little lights for the Night Market. a, b: [x, z] of its two ends, in the square's own steps
mk.marketstring = (a = [-46, 0], b = [46, 0], ya = 88, yb = 70) => {
  const n = new Node(),
    L = Math.hypot(b[0] - a[0], b[1] - a[1]),
    k = Math.max(4, Math.round(L / 15)),
    yaw = -Math.atan2(b[1] - a[1], b[0] - a[0]);
  for (let i = 0; i < k; i++) {
    const u = (i + 0.5) / k,
      y = ya + (yb - ya) * u - Math.sin(u * Math.PI) * L * 0.11,
      x = a[0] + (b[0] - a[0]) * u,
      z = a[1] + (b[1] - a[1]) * u,
      t = Math.atan2(yb - ya - Math.cos(u * Math.PI) * Math.PI * L * 0.11, L);
    const g = G(n, x, y, z, [0, yaw, t]);
    P(g, Ball, '#a07c9c', 0, 0, 0, L / k / 1.9, 0.8, 0.8, { o: 0.2, m: CLO });
    P(n, Ball, ['#ffdf9e', '#ffb7cf', '#b5ecff', '#d2f7c8'][i % 4], x, y - 4.6, z, 3, 3.6, 3, {
      e: 1,
      o: 0.45,
    });
  }
  return n;
};

/* ===== Silk's Lantern Road: the wooden lamp posts, and the four shades Luna can choose from ===== */
// one shade, hanging from [0, 0, 0]. lit: with its light on
const roadShades = [
  // a round paper moon
  (g, e) => {
    P(g, Ball, '#fff0cf', 0, -14, 0, 11.4, 11.4, 11.4, { e, o: 0.8 });
    for (const [y, r] of [
      [-8, 9.8],
      [-14, 11.6],
      [-20, 9.8],
    ])
      P(g, RingT, '#e3c48f', 0, y, 0, r, r, r, { e: e * 0.5, o: 0 });
    P(g, Moonlet, '#f2b75e', 1, -14, 10.6, 5.4, 5.4, 2, { e: e * 0.8, o: 0.3 });
    for (const y of [-3, -25]) P(g, Cyl, '#a9765a', 0, y, 0, 4.4, 1.5, 4.4, { r: 0.8, o: 0.5 });
    P(g, Ball, '#f3a6bd', 0, -29, 0, 1.8, 2.8, 1.8, { o: 0.4 });
  },
  // a moth, asleep in its own silk
  (g, e) => {
    P(g, Ball, '#d3bcf7', 0, -15, 0, 8.6, 12.6, 8.6, { e, o: 0.8 });
    for (const [y, r, t] of [
      [-8, 7.2, 0.2],
      [-13, 8.7, -0.2],
      [-18, 8.6, 0.2],
      [-23, 6.6, -0.2],
    ])
      P(g, RingT, '#a58bd6', 0, y, 0, r, r, r, { rot: [0.1, 0, t], e: e * 0.5, o: 0 });
    for (const s of [-1, 1]) {
      P(g, Ball, '#f9b3cc', s * 9.6, -10, 2, 6.4, 7.6, 1.8, {
        rot: [0, s * -0.3, s * -0.5],
        e: e * 0.4,
        o: 0.6,
      });
      P(g, Ball, '#ee8fb0', s * 8.4, -20, 2.4, 4.6, 5.2, 1.6, {
        rot: [0, s * -0.3, s * 0.4],
        e: e * 0.4,
        o: 0.6,
      });
      P(g, Ball, '#fff6df', s * 10.2, -10, 3.6, 2, 2.4, 1, { e: e * 0.7, o: 0 });
    }
    P(g, Ball, '#8f78c0', 0, -2.6, 0, 3, 2, 3, { o: 0.4 });
  },
  // a flower that hangs its head
  (g, e) => {
    P(g, Ball, '#8fbf8c', 0, -4, 0, 5.4, 3.6, 5.4, { o: 0.6 });
    P(g, Skirt, '#f7a8c4', 0, -12.4, 0, 11.4, 9, 11.4, { e: e * 0.55, o: 0.8 });
    for (let i = 0; i < 6; i++) {
      const a = (i * TAU) / 6 + 0.26;
      P(g, Ball, '#ffc6d8', Math.sin(a) * 10, -20.6, Math.cos(a) * 10, 4.4, 3.6, 2.2, {
        rot: [0, a, 0],
        e: e * 0.5,
        o: 0.5,
      });
    }
    P(g, Ball, '#ffe9a8', 0, -22, 0, 5, 6, 5, { e, o: 0.5 });
  },
  // a small, fat star
  (g, e) => {
    P(g, Cyl, '#a9765a', 0, -1.6, 0, 2, 2, 2, { o: 0.4 });
    P(g, Star, '#ffe08a', 0, -16, 0, 14.6, 14.6, 7, { r: 3, e, o: 0.8 });
    P(g, Star, '#fff6d2', 0, -16, 6, 7, 7, 2.4, { r: 1.6, e: e * 1.1, o: 0 });
  },
];

// n.set(k): which shade, or -1 for a bare hook. n.light(on). n.tilt leans, n.hang swings, n.old is moss and years
mk.roadlamp = (k0 = 0, on0 = true) => {
  const n = new Node();
  for (const [x, z, s] of [
    [-5, 4, 5],
    [5.4, 3, 4.4],
    [0, -5, 5],
  ])
    P(n, Ball, '#a79fbb', x, 2, z, s * 1.15, s * 0.7, s, { m: ST, o: 0.7 });
  const t = (n.tilt = G(n)),
    w = '#a9765a';
  P(t, Cyl, w, 0, 36, 0, 3.7, 36, 3.7, { r: 1.6 });
  P(t, Cyl, w, 10, 72, 0, 2.5, 14, 2.5, { rot: [0, 0, Math.PI / 2], r: 1.4 });
  P(t, Cyl, w, 7, 61, 0, 1.9, 10, 1.9, { rot: [0, 0, -0.78], r: 1.2 });
  P(t, Ball, '#d9a06f', 0, 76, 0, 4.4, 4, 4.4, { o: 0.7 });
  // the moth that her grandmother carved
  const c = G(t, 0, 46, 3.8);
  for (const s of [-1, 1]) {
    P(c, Ball, '#f0c983', s * 2.7, 1, 0, 2.5, 2.9, 0.9, { rot: [0, 0, s * -0.5], o: 0.35 });
    P(c, Ball, '#e2b06c', s * 2.1, -2.6, 0, 1.7, 2, 0.8, { rot: [0, 0, s * 0.4], o: 0.35 });
  }
  P(c, Ball, '#8a5c48', 0, -0.4, 0.6, 0.9, 3.2, 0.9, { o: 0.2 });
  n.old = G(t);
  for (const [x, y, z, a, b] of [
    [-2, 20, 2, 3.4, 5],
    [1.6, 33, 1.6, 3, 4],
    [4, 75, 0, 5, 2],
    [15, 74.4, 0, 4, 1.8],
  ])
    P(n.old, Ball, '#7cae88', x, y, z, a, b, 3.4, { o: 0.4, m: PLA });
  for (const [x, h] of [
    [12, 7],
    [17, 4.6],
  ])
    P(n.old, Ball, '#8fbf8c', x, 72 - h, 0.6, 0.9, h, 0.9, { o: 0.3, m: PLA });
  n.hang = G(t, 19.5, 70, 0);
  P(n.hang, Cyl, '#8a5c48', 0, 0, 0, 0.8, 3, 0.8, { o: 0.3 });
  const d = roadShades.map((f) => {
      const g = G(n.hang);
      f(g, 0.08);
      return g;
    }),
    l = roadShades.map((f, i) => {
      const g = G(n.hang);
      f(g, [0.75, 0.82, 0.88, 0.78][i]);
      return g;
    });
  n.lum = shine(n.hang, '#ffc27a', 96, 0.34, 0, -15, 2);
  n.show = (k, on) => {
    d.forEach((g, i) => (g.on = i === k && !on));
    l.forEach((g, i) => (g.on = i === k && on));
    n.lum.on = k >= 0 && on;
  };
  n.show(k0, on0);
  n.old.on = false;
  return n;
};
mk.roadold = () => {
  const n = mk.roadlamp(-1, false);
  n.old.on = true;
  n.tilt.r[2] = 0.2;
  return n;
};
// only the shades, large enough to choose from
roadShades.forEach(
  (f, i) =>
    (mk['roadshade' + i] = () => {
      const n = new Node(),
        g = G(n, 0, 32, 0);
      P(g, Cyl, '#8a5c48', 0, 1.6, 0, 0.9, 3, 0.9, { o: 0.3 });
      f(g, 0.6);
      shine(g, '#ffc27a', 70, 0.3, 0, -15, 2);
      return n;
    }),
);
idle.roadlamp = (n, T) => {
  n.hang.r[2] = Math.sin(T * 1.3 + (n.p[0] || 0) * 0.02) * 0.06;
};

// a loose thread of moth silk, drifting on the air
mk.mothsilk = () => {
  const n = new Node();
  n.bits = [];
  for (let i = 0; i < 11; i++) {
    const u = i / 10 - 0.5;
    n.bits.push(
      P(n, Ball, i % 2 ? '#f6e6ff' : '#dcc6fb', u * 30, 0, 0, 3.9 - Math.abs(u) * 3, 1.5, 2, {
        e: 0.7,
        o: 0.3,
      }),
    );
  }
  shine(n, '#d9c2ff', 74, 0.5);
  idle.mothsilk(n, 0);
  return n;
};
idle.mothsilk = (n, T) => {
  n.bits.forEach((q, i) => {
    q.p[1] = Math.sin(T * 2.4 + i * 0.75) * 5;
    q.p[2] = Math.cos(T * 1.9 + i * 0.6) * 4;
  });
};

// the one flame that goes from lamp to lamp
mk.roadflame = () => {
  const n = new Node();
  P(n, Flame, '#ff9a4a', 0, 9, 0, 6, 11, 5, { e: 1.3, o: 0.5 });
  P(n, Flame, '#ffe9a0', 0, 5.6, 4.6, 3.2, 6, 1.8, { e: 1.5, o: 0 });
  shine(n, '#ffb35a', 92, 0.7, 0, 9, 2);
  return n;
};

// a breath of wind in the cave
mk.roadgust = () => {
  const n = new Node();
  n.arc = [];
  for (let i = 0; i < 4; i++)
    n.arc.push(
      P(n, Hoop, '#dff1ff', (i - 1.5) * 9, 24 + (i % 2) * 15, i * 5 - 8, 14 + i * 3, 14 + i * 3, 14, {
        rot: [Math.PI / 2, 0, i * 1.5],
        e: 0.7,
        o: 0.35,
      }),
    );
  shine(n, '#a9d4ff', 130, 0.34, 0, 30, 0);
  return n;
};
idle.roadgust = (n, T) => {
  n.arc.forEach((q, i) => {
    q.r[2] = T * (5 + i) + i * 1.6;
  });
};

/* Dawdle: a very large, very unhurried snail with a shop on his back.
   He looks to the left, so that the swirl of his shell faces the square */
mk.snailcaravan = () => {
  const n = new Node(),
    f = '#e9c9a4',
    d = '#d3ab86';
  n.foot = G(n);
  P(n.foot, Ball, f, 2, 6, 0, 50, 8.4, 18, { r: 3 });
  for (let i = 0; i < 9; i++)
    P(n.foot, Ball, d, -38 + i * 10, 2.6, 0, 6, 3, 18.6 - Math.abs(i - 4) * 1.4, { o: 0.3 });
  P(n.foot, Ball, f, 48, 4.4, 0, 12, 4.4, 8, { o: 0.6 });
  // neck and head
  n.neck = G(n, -36, 9, 0);
  P(n.neck, Ball, f, -3, 12, 0, 13, 19, 12.4, { rot: [0, 0, 0.3], r: 3 });
  const h = (n.head = G(n.neck, -12, 31, 2, [0, -0.72, 0]));
  P(h, Ball, f, 0, 0, 0, 16, 13.4, 14.4, { r: 3 });
  n.eyes = mkface(h, 0.6, 12.6, 6.8, 3.1, { cheek: 0 });
  blush(h, [0, 0, 0], [16, 13.4, 14.4], 11.4, -4, 3.2, 2.2);
  P(h, Smile, INKY, 0, -5, 13.4, 3.4, 2.6, 1.6, { o: 0 });
  n.horns = [-1, 1].map((s) => {
    const q = G(h, s * 7, 11, 0, [0, 0, -s * 0.24]);
    P(q, Barrel, f, 0, 7, 0, 1.9, 8, 1.9, { o: 0.7 });
    P(q, Ball, '#ffe2a0', 0, 16.4, 0, 3.6, 3.6, 3.6, { e: 0.8, o: 0.6 });
    return q;
  });
  // half-moon spectacles, a muffler, and a very small hat
  for (const s of [-1, 1])
    P(h, RingT, GOLD, s * 6.8, -0.6, 15.2, 5, 5, 4.6, { rot: [Math.PI / 2, 0, 0], o: 0, sp: 0.9 });
  P(h, Barrel, GOLD, 0, -0.4, 15.8, 0.5, 2, 0.5, { rot: [0, 0, Math.PI / 2], o: 0 });
  P(n.neck, RingF, '#c9637f', -7, 18, 0, 14, 17, 13, { rot: [0, 0, 0.3], m: CLO, o: 0.8 });
  P(n.neck, Box, '#c9637f', -12, 8, 12.4, 3.6, 8.4, 1.6, { rot: [0.1, 0, 0.16], r: 1.4, m: CLO, o: 0.6 });
  const hat = G(h, 1, 13, -2, [-0.08, 0, -0.1]);
  P(hat, Cyl, '#6b5a94', 0, 0, 0, 8.4, 0.9, 8, { r: 0.7, m: CLO, o: 0.6 });
  P(hat, Cyl, '#7d6aa8', 0, 5, 0, 5.2, 5, 5, { r: 1.2, m: CLO });
  P(hat, Cyl, '#f0c983', 0, 1.8, 0, 5.5, 1.1, 5.3, { r: 0.5, m: CLO, o: 0 });
  // the shell
  n.shell = G(n, 12, 44, 0);
  const s = n.shell;
  P(s, Ball, '#a67fb8', 0, 0, 0, 36, 35, 23, { r: 5 });
  P(s, Ball, '#8f6ba0', 3, -20, 0, 32, 15, 22, { r: 4 });
  swirl(s, 0, 2, 15.4, 29, '#d9b7e0', '#c49bd0', { deep: 0.28 });
  P(s, Ball, '#ffe6b0', 0, 2, 25, 4, 4, 2.4, { e: 0.8, o: 0.4 });
  // his shop: a counter with an awning on the front of the shell, and far too much luggage
  const c = (n.shop = G(s, 8, -26, 23));
  P(c, Box, '#b5805a', 0, 0, 2, 25, 8, 7, { r: 2.6 });
  P(c, Box, '#dba878', 0, 8.6, 3, 27.4, 1.6, 9.4, { r: 1.3, o: 0.6 });
  for (const q of [-1, 1]) P(c, Barrel, '#8d5f4c', q * 24, 20, 8, 1.3, 13, 1.3, { o: 0.5 });
  for (let i = 0; i < 6; i++)
    P(c, Box, i % 2 ? '#fff0dc' : '#5fa8ad', -22.5 + i * 9, 34.6, 4, 4.7, 1.3, 10, {
      rot: [0.3, 0, 0],
      r: 1.1,
      o: 0.5,
      m: CLO,
    });
  for (const [x, w, hh, col, rib] of [
    [-16, 5, 4.4, '#f3a6bd', '#fff0dc'],
    [-4, 4, 5.6, '#9fd8e8', '#f0c983'],
    [7, 5.4, 3.8, '#c9b2ec', '#fff0dc'],
    [18, 4, 4.8, '#f5d48e', '#e58aa6'],
  ]) {
    P(c, Box, col, x, 10.2 + hh, 4, w, hh, w * 0.9, { r: 1.2, o: 0.6 });
    P(c, Box, rib, x, 10.2 + hh, 4, 1, hh + 0.3, w * 0.9 + 0.3, { o: 0, r: 0.3 });
    P(c, Ball, rib, x, 11 + hh * 2, 4, 2.4, 1.4, 1.6, { o: 0.3 });
  }
  P(s, Box, '#9a6a52', 2, 38, -2, 15, 7, 10, { r: 2.4 });
  P(s, Cyl, '#f0c983', 2, 38, 8.4, 2.6, 0.8, 2.6, { rot: [Math.PI / 2, 0, 0], o: 0.3, sp: 0.9 });
  P(s, Ball, '#7fae9c', -6, 50, -2, 9, 6, 8, { m: CLO });
  P(s, Cyl, '#e6a06e', 11, 49, -2, 4, 11, 4, { rot: [0, 0, Math.PI / 2], m: CLO });
  n.flag = G(s, 20, 42, -4);
  P(n.flag, Barrel, '#8d5f4c', 0, 12, 0, 1.1, 14, 1.1, { o: 0.4 });
  P(n.flag, Cone, '#f2b75c', 7.4, 21, 0, 4.4, 8, 1, { rot: [0, 0, -Math.PI / 2], r: 0.8, o: 0.5, m: CLO });
  for (const [x, y] of [
    [-31, 14],
    [33, 8],
  ]) {
    const l = G(s, x, y, 12);
    P(l, Barrel, '#8d5f4c', 0, 4, 0, 0.6, 5, 0.6, { o: 0.3 });
    P(l, Ball, '#ffdf9e', 0, -4, 0, 4.8, 5.6, 4.8, { e: 1, o: 0.6 });
  }
  shine(n, '#ffc285', 130, 0.2, 10, 44, 34);
  return n;
};
idle.snailcaravan = (n, T) => {
  shutEyes(n, (T + 0.9) % 5.2 < 0.34); // he blinks slowly, too
  const q = Math.sin(T * 1.1) * 0.012;
  n.shell.s = [1 + q, 1 - q, 1 + q];
  n.neck.r = [0, 0, Math.sin(T * 0.7) * 0.035];
  n.head.r = [Math.sin(T * 0.6) * 0.05, -0.72 + Math.sin(T * 0.37) * 0.2, 0];
  n.horns.forEach((h, i) => (h.r[2] = (i ? -1 : 1) * 0.24 + Math.sin(T * 1.4 + i * 2) * 0.09));
  n.flag.r[2] = Math.sin(T * 1.7) * 0.06;
  n.foot.s = [1 + Math.sin(T * 2.2) * 0.012 * (n.go ? 4 : 1), 1, 1];
};

// a mystery parcel
mk.parcel = () => {
  const n = new Node();
  n.bod = G(n);
  P(n.bod, Box, '#c9b2ec', 0, 12, 0, 15, 11.4, 13, { r: 3 });
  for (const [x, y] of [
    [-10, 18],
    [-6.4, 10],
    [-11, 4],
    [7, 6],
    [11, 12],
  ])
    P(n.bod, Star, '#e6d8fa', x, y, 13.4, 2.1, 2.1, 0.5, { o: 0, r: 0.3 });
  P(n.bod, Box, '#f2b75c', 0, 12, 0, 2.6, 11.8, 13.4, { r: 0.6, o: 0.3, m: CLO });
  P(n.bod, Box, '#f2b75c', 0, 12, 0, 15.4, 11.8, 2.4, { r: 0.6, o: 0.3, m: CLO });
  for (const s of [-1, 1])
    P(n.bod, Ball, '#ffd07a', s * 6, 27, 0, 6.6, 4, 3.6, { rot: [0, 0, s * 0.4], m: CLO, o: 0.6 });
  P(n.bod, Ball, '#f2b75c', 0, 25.6, 0, 3, 3, 3, { m: CLO, o: 0.5 });
  P(n.bod, Box, '#fff6e2', 11, 20, 13.8, 4.4, 2.8, 0.6, { rot: [0, 0, -0.3], r: 0.6, o: 0.4 });
  shine(n, '#e3ccff', 60, 0.24, 0, 14, 8);
  return n;
};

/* --- what can be inside. Small, soft and a little strange --- */
mk.dw_teapot = () => {
  const n = new Node(),
    c = '#8fb7c9';
  P(n, Cyl, '#f4dfc0', 0, 1.6, 0, 25, 1.8, 21, { r: 1.5, m: CLO, o: 0.7 });
  P(n, Ball, c, 0, 21, 0, 23, 19, 20, { r: 4 });
  P(n, Cyl, '#6f9ab0', 0, 4.6, 0, 13, 2.4, 11, { r: 1.6 });
  P(n, Barrel, c, 25, 25, 0, 4.4, 13, 4.4, { rot: [0, 0, -0.75] });
  P(n, Ball, '#6f9ab0', 34, 35, 0, 4.8, 2.6, 4.8, { rot: [0, 0, -0.6], o: 0.6 });
  P(n, RingF, '#6f9ab0', -25, 23, 0, 11, 9, 12, { rot: [Math.PI / 2, 0, 0], o: 0.7 });
  n.lid = G(n, 0, 38, 0);
  P(n.lid, Ball, '#a9cbd9', 0, 0, 0, 13, 4.4, 11.6);
  P(n.lid, Ball, '#ffe6a4', 0, 6.4, 0, 4.4, 4.4, 4.4, { e: 0.7, o: 0.6 });
  for (const [x, y] of [
    [-10, 29],
    [9, 30],
    [-16, 17],
    [16, 19],
  ])
    P(onBall(n, [0, 21, 0], [23, 19, 20], x, y, 0.2), Star, '#fff3cf', 0, 0, 0, 2.6, 2.6, 0.7, {
      o: 0,
      r: 0.3,
      e: 0.35,
    });
  for (const s of [-1, 1]) P(n, Smile, INKY, s * 7, 20, 19.4, 2.6, 2, 1.4, { o: 0 }); // fast asleep
  P(n, Smile, INKY, 0, 16.4, 20, 2, 1.6, 1.2, { o: 0 });
  n.puff = [0, 1, 2].map(() => P(n, Ball, '#f4f6ff', 38, 40, 0, 4, 4, 4, { o: 0, a: 0.5, e: 0.2 }));
  return n;
};
idle.dw_teapot = (n, T) => {
  n.lid.p[1] = 38 + Math.max(0, Math.sin(T * 2.1)) * 1.6;
  n.lid.r[2] = Math.sin(T * 2.1) * 0.05;
  n.puff.forEach((p, i) => {
    const u = (T * 0.28 + i / 3) % 1,
      s = Math.sin(u * Math.PI) + 0.01;
    p.p = [37 + Math.sin(T + i * 2) * 3, 40 + u * 32, 0];
    p.s = [s, s, s];
  });
};

mk.dw_moonswing = () => {
  const n = new Node();
  for (const s of [-1, 1]) {
    P(n, Ball, '#a79fbb', s * 38, 3, 0, 8, 4.6, 8, { m: ST });
    P(n, Barrel, '#9a6a52', s * 38, 44, 0, 3.4, 43, 3.4);
    P(n, Ball, '#cdb4f2', s * 38, 89, 0, 4.6, 4.6, 4.6, { e: 0.5, o: 0.6 });
  }
  P(n, Barrel, '#a97558', 0, 84, 0, 3, 41, 3, { rot: [0, 0, Math.PI / 2] });
  n.w = G(n, 0, 84, 0);
  for (const s of [-1, 1]) P(n.w, Barrel, '#e6c9a0', s * 22, -24, 0, 0.9, 25, 0.9, { o: 0.3, m: CLO });
  // a fat crescent, lying on its back
  for (let i = 0; i < 13; i++) {
    const a = Math.PI * (1.06 + (0.88 * i) / 12),
      w = Math.sin((i / 12) * Math.PI) * 6.4 + 3;
    P(n.w, Ball, '#ffe9ae', Math.cos(a) * 24, -40 + Math.sin(a) * 20, 0, w, w, w * 1.15, { e: 0.55, o: 0.5 });
  }
  P(n.w, Ball, '#b795d6', 0, -50, 1, 15, 4, 9, { m: CLO, o: 0.6 });
  P(n.w, Ball, '#f6b0c6', -9, -45, 2, 6, 5, 5, { m: CLO, o: 0.6, rot: [0, 0, 0.4] });
  shine(n.w, '#ffe9ae', 150, 0.42, 0, -46, 6);
  return n;
};
idle.dw_moonswing = (n, T) => {
  n.w.r = [Math.sin(T * 1.2) * 0.12, 0, Math.sin(T * 0.8) * 0.02];
};

mk.dw_globe = () => {
  const n = new Node();
  P(n, Cyl, '#9a6a52', 0, 4, 0, 19, 4, 18, { r: 2.4 });
  P(n, Cyl, '#c08a62', 0, 9, 0, 16, 2.4, 15, { r: 1.6, o: 0.7 });
  for (let i = 0; i < 8; i++)
    P(n, Ball, GOLD, Math.cos((i * TAU) / 8) * 18.4, 4.4, Math.sin((i * TAU) / 8) * 17.4, 1.6, 1.6, 1.6, {
      o: 0,
      sp: 0.9,
    });
  // a hill, a tiny cottage and a tree
  P(n, Ball, '#eef2ff', 0, 14, 0, 16, 5, 15, { o: 0.3 });
  P(n, Box, '#f4dcb8', -4, 22, 0, 4.6, 4.4, 4.4, { r: 1.2, o: 0.4 });
  P(n, Cone, '#b56f86', -4, 29.6, 0, 7, 4.6, 6.6, { r: 1, o: 0.4 });
  P(n, Ball, '#ffd98a', -4, 22, 4.4, 1.4, 1.8, 0.6, { e: 1.2, o: 0 });
  P(n, Cone, '#6fa58c', 7, 25, 1, 4.4, 7.4, 4.4, { r: 1, o: 0.4 });
  P(n, Cone, '#dff0ec', 7, 30.4, 1, 2.6, 3, 2.6, { r: 0.8, o: 0 });
  n.snow = G(n, 0, 29, 0);
  for (let i = 0; i < 12; i++)
    P(
      n.snow,
      Dot,
      '#ffffff',
      Math.cos(i * 2.4) * (6 + (i % 4) * 3),
      -9 + ((i * 7) % 20),
      Math.sin(i * 2.4) * (6 + (i % 4) * 2.6),
      0.9,
      0.9,
      0.9,
      { o: 0, e: 0.9 },
    );
  P(n, Ball, '#cfe6ff', 0, 29, 0, 20, 20, 19, { o: 0.4, a: 0.2, sp: 1 });
  P(n, Ball, '#ffffff', -9, 40, 13, 3.4, 2.2, 1, { o: 0, a: 0.7, rot: [0, 0, 0.7], e: 0.4 });
  shine(n, '#dbe8ff', 130, 0.38, 0, 30, 8);
  return n;
};
idle.dw_globe = (n, T) => {
  n.snow.r[1] = T * 0.35;
  n.snow.k.forEach((q, i) => (q.p[1] = 13 - ((T * 3.4 + i * 2.3) % 24)));
};

mk.dw_jelly = () => {
  const n = new Node();
  P(n, Ball, '#8f88a6', 0, 2.6, 0, 14, 4, 12, { m: ST });
  P(n, Ball, '#8fd0c8', -7, 6, 5, 4, 3, 3.6, { o: 0.5, m: PLA });
  P(n, Ball, '#e9a8c6', 7, 6, 4, 3, 4, 3, { o: 0.5, m: PLA });
  n.bod = G(n, 0, 52, 0);
  P(n.bod, Cap, '#b9a4f4', 0, 0, 0, 21, 19, 21, { e: 0.25, o: 0.6 });
  P(n.bod, Ball, '#ffe7f4', 0, 4, 0, 11, 8, 11, { e: 0.45, o: 0 });
  for (let i = 0; i < 9; i++)
    P(
      n.bod,
      Ball,
      '#d9c9ff',
      Math.cos((i * TAU) / 9) * 15.4,
      -11,
      Math.sin((i * TAU) / 9) * 15.4,
      4.4,
      3.4,
      4.4,
      { e: 0.5, o: 0.3 },
    );
  for (const s of [-1, 1]) P(n.bod, Dot, INKY, s * 6, 5, 20, 1.7, 2.2, 1, { o: 0 });
  P(n.bod, Smile, INKY, 0, 1.4, 21.2, 1.9, 1.5, 1, { o: 0 });
  n.legs = [...Array(6)].map((_, i) => {
    const a = (i * TAU) / 6,
      g = G(n.bod, Math.cos(a) * 9, -2, Math.sin(a) * 9);
    for (let q = 0; q < 5; q++)
      P(
        g,
        Ball,
        i % 2 ? '#ffc6e2' : '#c9b8ff',
        Math.sin(q * 1.1) * 2,
        -12 - q * 5.4,
        0,
        2.5 - q * 0.3,
        3.6,
        2.5 - q * 0.3,
        { e: 0.55, o: 0.2 },
      );
    return g;
  });
  shine(n.bod, '#b79cff', 110, 0.26, 0, -6, 8);
  return n;
};
idle.dw_jelly = (n, T) => {
  const q = Math.sin(T * 1.7);
  n.bod.p[1] = 52 + Math.sin(T * 1.7 - 0.9) * 5;
  n.bod.s = [1 + q * 0.06, 1 - q * 0.08, 1 + q * 0.06];
  n.legs.forEach((g, i) => (g.r = [Math.sin(T * 1.7 + i) * 0.16, 0, Math.cos(T * 1.5 + i * 1.3) * 0.16]));
};

mk.dw_whale = () => {
  const n = new Node(),
    c = '#7f9bd0';
  for (const [x, y, z, s] of [
    [-13, 5, 0, 9],
    [0, 7, 2, 11],
    [13, 5, 0, 9],
    [4, 4, 9, 7],
  ])
    P(n, Ball, '#f4f1ff', x, y, z, s * 1.2, s * 0.8, s, { o: 0.4, e: 0.12 });
  n.bod = G(n, 0, 47, 0);
  P(n.bod, Ball, c, 0, 0, 0, 25, 16.4, 16, { r: 4 });
  P(n.bod, Ball, '#e9f0ff', -3, -5, 1, 21, 11.6, 14.4, { o: 0 });
  for (const s of [-1, 1]) {
    P(n.bod, Dot, INKY, -14, 1.6, s * 13.2, 2, 2.6, 1.2, { o: 0 });
    P(n.bod, Dot, '#ffffff', -14.6, 2.8, s * 14.2, 0.8, 0.8, 0.5, { o: 0, e: 0.8 });
    P(n.bod, Ball, '#ffb0c4', -17, -3, s * 11.6, 2.8, 1.8, 1.2, { o: 0 });
  }
  n.fins = [-1, 1].map((s) => {
    const g = G(n.bod, -2, -6, s * 14);
    P(g, Ball, c, 3, -2, s * 6, 5.4, 2, 9, { rot: [s * 0.4, 0, 0], o: 0.6 });
    return g;
  });
  n.tail = G(n.bod, 22, 3, 0);
  P(n.tail, Ball, c, 6, 2, 0, 10, 6, 6, { rot: [0, 0, 0.3], o: 0.6 });
  for (const s of [-1, 1]) P(n.tail, Ball, c, 16, 7, s * 7, 6, 2.2, 8.4, { rot: [0, s * 0.5, 0.3], o: 0.6 });
  for (let i = 0; i < 6; i++)
    P(
      onBall(n.bod, [0, 0, 0], [25, 16.4, 16], -5 + i * 4.6, 9 - Math.abs(i - 2) * 1.7, 0.2),
      Star,
      '#fff3cf',
      0,
      0,
      0,
      1.7,
      1.7,
      0.6,
      { o: 0, r: 0.3, e: 0.8 },
    );
  n.jet = [0, 1, 2].map(() => P(n.bod, Ball, '#dff6ff', -5, 18, 0, 2, 2, 2, { o: 0, e: 0.6, a: 0.8 }));
  shine(n.bod, '#b6cfff', 150, 0.34, 0, 0, 14);
  return n;
};
idle.dw_whale = (n, T) => {
  n.bod.p[1] = 47 + Math.sin(T * 0.9) * 5;
  n.bod.r = [0, Math.sin(T * 0.4) * 0.2, Math.sin(T * 0.9 + 1) * 0.07];
  n.tail.r = [0, 0, Math.sin(T * 1.8) * 0.22];
  n.fins.forEach((f, i) => (f.r = [(i ? 1 : -1) * Math.sin(T * 1.8) * 0.22, 0, 0]));
  n.jet.forEach((q, i) => {
    const u = (T * 0.5 + i / 3) % 1,
      s = Math.sin(u * Math.PI) + 0.01;
    q.p = [-5 + Math.sin(i * 2.1) * u * 7, 15 + Math.sin(u * 2.4) * 11, Math.cos(i * 2.1) * u * 5];
    q.s = [s, s, s];
  });
};

mk.dw_books = () => {
  const n = new Node();
  let y = 0;
  [
    ['#b56f86', 20, 4.6, 0.1],
    ['#5f8fa0', 18, 3.8, -0.22],
    ['#d9a35c', 19, 5, 0.3],
    ['#7f6bb0', 16.4, 4, -0.1],
    ['#6f9f7c', 17.4, 4.4, 0.42],
    ['#c9737a', 14.4, 3.6, -0.3],
  ].forEach(([c, w, h, r], i) => {
    const g = G(n, Math.sin(i * 2.2) * 2.4, y + h, 0, [0, r, 0]);
    P(g, Box, c, 0, 0, 0, w, h, w * 0.74, { r: 1.5 });
    P(g, Box, '#fbf0d8', 1, 0, 1.4, w - 0.6, h - 1.2, w * 0.74, { r: 0.6, o: 0 });
    P(g, Box, GOLD, -w * 0.5, 0, w * 0.74 + 0.9, 1, h - 0.6, 0.6, { o: 0, sp: 0.8 });
    y += h * 2;
  });
  // one left open, and a candle to read it by
  const o = G(n, -2, y, 1);
  for (const s of [-1, 1])
    P(o, Box, '#fff6e2', s * 7, 2.4, 0, 7, 1, 8.6, { rot: [0, 0, s * 0.2], r: 0.7, o: 0.5 });
  for (let i = 0; i < 3; i++)
    P(o, Box, '#b9a7a4', 7, 4, -4 + i * 3.6, 4.4, 0.3, 0.5, { rot: [0, 0, 0.2], o: 0 });
  P(n, Cyl, '#d8b06a', 12, y + 1.4, -3, 5, 1, 5, { r: 0.8, o: 0.5, sp: 0.6 });
  P(n, Cyl, '#fff3dc', 12, y + 7, -3, 2.8, 6, 2.8, { r: 1, o: 0.5 });
  n.fl = P(n, Ball, '#ffcf6a', 12, y + 16.4, -3, 1.9, 3.8, 1.9, { e: 1.3, o: 0 });
  shine(n, '#ffd08a', 140, 0.42, 12, y + 16, 2);
  return n;
};
idle.dw_books = (n, T) => {
  n.fl.s[1] = 1 + Math.sin(T * 7.3) * 0.13 + Math.sin(T * 11) * 0.07;
};

mk.dw_carousel = () => {
  const n = new Node();
  P(n, Cyl, '#9a6a52', 0, 3, 0, 32, 3.2, 29, { r: 2 });
  P(n, Cyl, '#f4dfc0', 0, 6.6, 0, 29, 1.4, 26, { r: 1, o: 0.5 });
  P(n, Barrel, GOLD, 0, 36, 0, 3.4, 30, 3.4, { sp: 0.8 });
  n.t = G(n, 0, 0, 0);
  P(n.t, Skirt, '#e58aa6', 0, 68, 0, 33, 9, 30, { m: CLO });
  for (let i = 0; i < 12; i++)
    P(
      n.t,
      Ball,
      i % 2 ? '#fff0dc' : '#e58aa6',
      Math.cos((i * TAU) / 12) * 32,
      59,
      Math.sin((i * TAU) / 12) * 29,
      7,
      4,
      4,
      { rot: [0, -(i * TAU) / 12 + 1.57, 0], o: 0.5, m: CLO },
    );
  P(n.t, Ball, '#ffe6a4', 0, 80, 0, 4.4, 4.4, 4.4, { e: 0.9, o: 0.6 });
  n.ride = [0, 1, 2, 3].map((i) => {
    const a = (i * TAU) / 4,
      g = G(n.t, Math.cos(a) * 20, 24, Math.sin(a) * 18, [0, -a, 0]),
      c = ['#9fd8e8', '#f6b0c6', '#c9b2ec', '#b9dfa6'][i];
    P(n.t, Barrel, '#f0c983', Math.cos(a) * 20, 34, Math.sin(a) * 18, 0.8, 26, 0.8, { o: 0.2 });
    P(g, Ball, c, 0, 0, 0, 5, 5.4, 8.4); // small round snails to ride on
    P(g, Ball, '#fff0dc', 0, -4.6, 2, 3.4, 2.2, 10, { o: 0.4 });
    P(g, Ball, '#fff0dc', 0, 0, 10.6, 3.2, 3.6, 3.2, { o: 0.5 });
    for (const s of [-1, 1]) P(g, Dot, INKY, s * 1.6, 0.6, 13.4, 0.7, 0.9, 0.4, { o: 0 });
    return g;
  });
  shine(n, '#ffdca6', 150, 0.42, 0, 52, 22);
  return n;
};
idle.dw_carousel = (n, T) => {
  n.t.r[1] = T * 0.5;
  n.ride.forEach((g, i) => (g.p[1] = 24 + Math.sin(T * 1.8 + i * 1.6) * 4));
};

mk.dw_glasstree = () => {
  const n = new Node(),
    b = '#b9c9e6';
  P(n, Ball, '#8f88a6', 0, 2.4, 0, 15, 4, 13, { m: ST });
  P(n, Barrel, b, 0, 27, 0, 4.4, 25, 4.4, { sp: 0.9 });
  for (const s of [-1, 1])
    P(n, Barrel, b, s * 9, 50, 2, 2.2, 13, 2.2, { rot: [0.1, 0, -s * 0.8], sp: 0.9, o: 0.6 });
  for (const [x, y, z, s] of [
    [0, 74, -2, 19],
    [-18, 66, 1, 15],
    [18, 67, 0, 15],
    [-7, 64, 9, 14],
    [9, 63, 9, 13],
  ])
    P(n, Ball, '#c6dcff', x, y, z, s, s * 0.74, s * 0.84, { a: 0.55, o: 0.4, sp: 1, e: 0.1 });
  // drops of coloured glass, which ring when the wind blows
  n.drops = [...Array(9)].map((_, i) => {
    const x = -26 + i * 6.5,
      g = G(n, x, 61 - Math.abs(i - 4) * 0.5, 9 - Math.abs(i - 4) * 1.6);
    P(g, Barrel, '#e9eefc', 0, -5 - (i % 3) * 3, 0, 0.5, 6 + (i % 3) * 3, 0.5, { o: 0.2 });
    P(g, Ball, ['#a9ecff', '#ffc3dd', '#d6c3ff', '#c9f6c8'][i % 4], 0, -14 - (i % 3) * 6, 0, 3.4, 4.8, 3.4, {
      e: 0.5,
      sp: 1,
      o: 0.5,
    });
    return g;
  });
  shine(n, '#a9c6ff', 110, 0.2, 0, 56, 14);
  return n;
};
idle.dw_glasstree = (n, T) => {
  n.drops.forEach((g, i) => (g.r[2] = Math.sin(T * 1.4 + i * 1.1) * 0.16));
};

mk.dw_mousehouse = () => {
  const n = new Node();
  P(n, Ball, '#7cae88', 0, 1.6, 0, 27, 3, 22, { m: PLA, o: 0.5 });
  P(n, Pear, '#fbeed6', 0, 20, 0, 15, 20, 14, { r: 4 });
  P(n, Cap, '#d9788a', 0, 31, 0, 27, 20, 25, { r: 4 });
  for (const [x, y, z, s] of [
    [-12, 42, 15, 4.4],
    [8, 46, 13, 3.6],
    [18, 38, 11, 4],
    [-2, 36.6, 21.6, 3],
    [0, 50, 2, 4],
  ])
    P(n, Ball, '#fff3e0', x, y, z, s, s * 0.8, s, { o: 0 });
  P(n, Arch, '#9a6a52', 0, 9, 13, 5, 7.4, 2, { r: 1.4, o: 0.6 });
  P(n, Dot, GOLD, 2.6, 8.6, 15.4, 0.8, 0.8, 0.6, { o: 0 });
  for (const s of [-1, 1]) {
    P(n, Ball, '#ffd98a', s * 10, 14, 11.4, 2.8, 3, 1.4, { e: 1, o: 0.4, rot: [0, s * 0.6, 0] });
    P(n, Ball, '#8f88a6', s * 5, 2.8, 20, 3, 1.4, 2.6, { m: ST, o: 0.4 });
  }
  P(n, Barrel, '#a56d5a', 13, 52, -5, 3, 7, 3, { o: 0.7 });
  n.puff = [0, 1].map(() => P(n, Ball, '#f4f1ff', 13, 62, -5, 3, 3, 3, { o: 0, a: 0.5 }));
  // somebody is peeking out
  n.m = G(n, 19, 0, 12, [0, 0.3, 0]);
  P(n.m, Pear, '#a9a0b8', 0, 6, 0, 4.4, 6, 4.2, { o: 0.6 });
  P(n.m, Ball, '#a9a0b8', 0, 13.6, 1, 5, 4.4, 4.6, { o: 0.6 });
  for (const s of [-1, 1]) {
    P(n.m, Ball, '#a9a0b8', s * 4.4, 17.6, 0, 3, 3, 1.4, { o: 0.5 });
    P(n.m, Ball, '#ffc3cf', s * 4.4, 17.6, 1, 1.9, 1.9, 0.9, { o: 0 });
    P(n.m, Dot, INKY, s * 1.9, 14, 5.4, 0.8, 1, 0.5, { o: 0 });
  }
  P(n.m, Dot, '#ff9db0', 0, 12.6, 6, 0.9, 0.7, 0.6, { o: 0 });
  shine(n, '#ffd9a0', 120, 0.38, 0, 22, 18);
  return n;
};
idle.dw_mousehouse = (n, T) => {
  n.m.p[1] = Math.max(0, Math.sin(T * 1.9)) * 2.2;
  n.m.r[1] = 0.3 + Math.sin(T * 0.7) * 0.4;
  n.puff.forEach((p, i) => {
    const u = (T * 0.24 + i / 2) % 1,
      s = Math.sin(u * Math.PI) + 0.01;
    p.p = [13 + u * 6, 60 + u * 22, -5];
    p.s = [s, s, s];
  });
};

mk.dw_dragon = () => {
  const n = new Node(),
    c = '#86b8a4',
    d = '#6a9c8e',
    w = '#f4efd2';
  // a heap of treasure: buttons and coins
  for (let i = 0; i < 16; i++)
    P(
      n,
      Cyl,
      [GOLD, '#f6d48a', '#e0a95c'][i % 3],
      Math.cos(i * 2.4) * (8 + i * 1.3),
      1.8 + (i % 3),
      Math.sin(i * 2.4) * (6 + i),
      4,
      0.9,
      4,
      { rot: [hz(i, 41) * 0.5, 0, hz(i, 42) * 0.5], o: 0.3, sp: 0.9 },
    );
  n.bod = G(n, 0, 5, 0);
  P(n.bod, Ball, c, 3, 9, -3, 21, 13, 15, { r: 4 });
  // the tail curls round to his nose
  for (let i = 0; i < 12; i++) {
    const a = 0.2 + i * 0.235,
      s = 7.4 - i * 0.42;
    P(n.bod, Ball, c, Math.cos(a) * 24 + 1, 4.6 - i * 0.1, Math.sin(a) * 17 + 1, s, s * 0.84, s, { o: 0.45 });
  }
  P(n.bod, Heart, '#e9a8b6', -25, 4, 7, 4.4, 4.4, 1.2, { rot: [0, -0.5, 1.2], o: 0.5, r: 0.5 });
  for (let i = 0; i < 5; i++)
    P(n.bod, Cone, '#f3c67f', -7 + i * 6, 22 - Math.abs(i - 2) * 1.6, -4, 2.6, 3.6, 2, { o: 0.4, r: 0.8 });
  for (const s of [-1, 1])
    P(n.bod, Ball, '#a9d3c0', 8, 17, s * 9 - 3, 9, 2, 7, { rot: [s * 0.7, 0.3, 0.3], o: 0.5 });
  n.head = G(n.bod, -15, 10, 10, [0, -0.35, 0]);
  const h = n.head;
  P(h, Ball, c, 0, 0, 0, 13, 9.6, 11, { r: 3 });
  P(h, Ball, '#a4cdb8', 0, -2.4, 8, 8.4, 5.4, 6, { o: 0.4 });
  for (const s of [-1, 1]) {
    P(h, Cone, w, s * 7, 10, -3, 2.2, 4.6, 2.2, { rot: [-0.3, 0, -s * 0.3], o: 0.5, r: 0.8 });
    P(h, Smile, INKY, s * 6, 1.6, 9.4, 2.6, 2, 1.4, { o: 0 });
    P(h, Dot, d, s * 2.6, -0.6, 13.6, 0.8, 0.7, 0.5, { o: 0 });
    P(h, Ball, '#ffb0b8', s * 9, -2.6, 7.4, 2.4, 1.6, 1.2, { o: 0 });
  }
  n.puff = [0, 1].map(() => P(n, Ball, '#ffe0c4', -20, 14, 26, 2, 2, 2, { o: 0, a: 0.6, e: 0.3 }));
  shine(n, '#ffe3a0', 90, 0.28, 0, 8, 14);
  return n;
};
idle.dw_dragon = (n, T) => {
  const q = Math.sin(T * 1.3);
  n.bod.s = [1 + q * 0.016, 1 + q * 0.035, 1 + q * 0.016];
  n.puff.forEach((p, i) => {
    const u = (T * 0.21 + i * 0.16) % 1,
      s = (u < 0.7 ? Math.sin((u / 0.7) * Math.PI) : 0) + 0.01;
    p.p = [-21 - u * 7, 15 + u * 20, 27 + u * 5];
    p.s = [s, s, s];
  });
};

mk.dw_shell = () => {
  const n = new Node();
  P(n, Ball, '#e6d3ae', 0, 1.8, 0, 24, 3.4, 18, { m: ST, o: 0.5 });
  for (const [x, z, c] of [
    [-15, 9, '#f3a6bd'],
    [14, 11, '#9fd8e8'],
  ])
    P(n, Star, c, x, 5, z, 4, 4, 1, { rot: [-1.3, 0, 0.3], o: 0.4, r: 0.5 });
  P(n, Ball, '#f2c0ae', 0, 25, 0, 20, 21, 13, { r: 4, e: 0.18 });
  swirl(n, 0, 26, 8, 18, '#ffe6d2', '#f9cdb9', { deep: 0.34, e: 0.3 });
  P(n, Ball, '#ffdcc9', 17, 12, 4, 9, 7, 9, { rot: [0, 0, 0.5], e: 0.2, o: 0.6 });
  P(n, Ball, '#fff1b8', 21, 12, 8, 5, 4.4, 5, { e: 1.1, o: 0 });
  shine(n, '#ffc39a', 110, 0.28, 4, 24, 16);
  return n;
};

mk.dw_cloud = () => {
  const n = new Node(),
    c = '#f6f3ff';
  n.bod = G(n, 0, 17, 0);
  for (const [x, y, z, s] of [
    [-22, 0, 0, 12],
    [-9, 1, 6, 13],
    [8, 1, 6, 13],
    [22, 0, 0, 12],
    [-13, 9, -8, 13],
    [3, 12, -9, 15],
    [17, 8, -7, 12],
  ])
    P(n.bod, Ball, c, x, y, z, s * 1.16, s * 0.86, s, { o: 0.45, e: 0.14 });
  P(n.bod, Ball, '#b795d6', -10, 14, 4, 9, 5, 5, { rot: [0, 0.3, 0.2], m: CLO, o: 0.6 });
  P(n.bod, Ball, '#f0c983', 9, 13, 5, 8, 4.6, 4.6, { rot: [0, -0.3, -0.2], m: CLO, o: 0.6 });
  for (const s of [-1, 1]) P(n.bod, Smile, INKY, s * 5, 0.6, 18.6, 2.6, 2, 1.4, { o: 0 });
  P(n.bod, Smile, INKY, 0, -2.6, 19, 1.8, 1.4, 1, { o: 0 });
  n.rain = [0, 1, 2, 3].map((i) =>
    P(n, Star, '#ffe9a8', -18 + i * 12, 8, 2, 2, 2, 0.6, { o: 0, r: 0.3, e: 0.9 }),
  );
  shine(n, '#e3dcff', 130, 0.34, 0, 20, 12);
  return n;
};
idle.dw_cloud = (n, T) => {
  n.bod.p[1] = 18 + Math.sin(T * 1.1) * 2.4;
  n.rain.forEach((q, i) => {
    const u = (T * 0.3 + i * 0.27) % 1;
    q.p[1] = 13 - u * 12;
    q.r[2] = T + i;
    const s = Math.sin(u * Math.PI) + 0.01;
    q.s = [s, s, 1];
  });
};

mk.dw_puff = () => {
  const n = new Node();
  P(n, Ball, '#7cae88', 0, 1.6, 0, 15, 2.8, 12, { m: PLA, o: 0.5 });
  for (const s of [-1, 1])
    P(n, Leaf, '#85bb8c', s * 9, 8, 3, 4, 10, 1.4, { rot: [0.3, 0, -s * 0.8], m: PLA, o: 0.6 });
  P(n, Barrel, '#8fbf8a', 0, 27, 0, 2, 27, 2);
  n.bod = G(n, 0, 60, 0);
  P(n.bod, Ball, '#ffe9ae', 0, 0, 0, 5, 5, 5, { e: 0.8, o: 0.4 });
  for (let i = 0; i < 34; i++) {
    const y = 1 - (2 * (i + 0.5)) / 34,
      r = Math.sqrt(1 - y * y),
      a = i * 2.399,
      v = [Math.cos(a) * r, y, Math.sin(a) * r];
    P(n.bod, Ball, '#fdfcff', v[0] * 18, v[1] * 18, v[2] * 18, 3, 3, 3, { e: 0.25, o: 0.2 });
    const g = G(n.bod, 0, 0, 0, [-Math.asin(v[1]), Math.atan2(v[0], v[2]), 0]);
    P(g, Barrel, '#d8e6cf', 0, 0, 10, 0.5, 7, 0.5, { rot: [Math.PI / 2, 0, 0], o: 0.15 });
  }
  n.fly = [0, 1, 2].map(() => P(n, Ball, '#ffffff', 0, 60, 0, 2, 2, 2, { e: 0.8, o: 0 }));
  shine(n.bod, '#d9ccff', 110, 0.24, 0, 0, 8);
  return n;
};
idle.dw_puff = (n, T) => {
  n.bod.r = [Math.sin(T * 0.9) * 0.05, T * 0.12, Math.sin(T * 0.7) * 0.06];
  n.fly.forEach((q, i) => {
    const u = (T * 0.16 + i / 3) % 1,
      s = Math.sin(u * Math.PI) + 0.01;
    q.p = [14 + u * 36, 62 + u * 24 + Math.sin(T * 1.5 + i) * 4, Math.sin(i * 2) * 10];
    q.s = [s, s, s];
  });
};

mk.dw_piano = () => {
  const n = new Node();
  for (const s of [-1, 1]) P(n, Barrel, '#fbeed6', s * 20, 9, 2, 5.6, 9, 5.6, { r: 2 });
  P(n, Box, '#8a6a9c', 0, 25, -3, 28, 9, 11, { r: 4 });
  P(n, Box, '#9d7cb0', 0, 40, -8, 28, 12, 6, { r: 4 });
  P(n, Box, '#a98a5c', 0, 29, 11, 27, 1.8, 7, { r: 1.4, o: 0.6 });
  n.keys = [...Array(9)].map((_, i) =>
    P(n, Box, '#fff6e2', -21.6 + i * 5.4, 31.6, 11.6, 2.4, 1.2, 5.6, { r: 0.8, o: 0.4 }),
  );
  for (const i of [0, 1, 3, 4, 5, 7])
    P(n, Box, '#5d4a78', -18.9 + i * 5.4, 33.2, 8.8, 1.3, 1.2, 3.2, { r: 0.5, o: 0 });
  // little mushrooms grow along the top
  for (const [x, s, c] of [
    [-19, 1, '#d9788a'],
    [-7, 0.7, '#7fb7c4'],
    [8, 0.8, '#e6b062'],
    [20, 1.1, '#b795d6'],
  ]) {
    P(n, Barrel, '#fff3e0', x, 53 + s * 4, -8, 2 * s, 5 * s, 2 * s, { o: 0.5 });
    P(n, Cap, c, x, 55 + s * 7, -8, 7 * s, 5.4 * s, 7 * s, { o: 0.5, e: 0.3 });
  }
  P(n, Box, '#fff6e2', 0, 42, 0, 9, 6.4, 0.7, { rot: [-0.16, 0, 0], r: 0.6, o: 0.4 });
  for (let i = 0; i < 3; i++) P(n, Dot, INKY, -4 + i * 4, 42 + (i % 2) * 2.4, 1, 1.1, 0.9, 0.4, { o: 0 });
  P(n, Barrel, '#fbeed6', 0, 6, 30, 4.4, 6, 4.4, { o: 0.6 });
  P(n, Cap, '#d9788a', 0, 10, 30, 11, 6, 10, { o: 0.6 });
  shine(n, '#e9c9ff', 120, 0.34, 0, 48, 10);
  return n;
};
idle.dw_piano = (n, T) => {
  const k = Math.floor(T * 1.6) % 14;
  n.keys.forEach((q, i) => (q.p[1] = 31.6 - ((k * 5) % 9 === i && k < 9 ? 0.9 : 0)));
};

// which models the seasons touch. This stays at the end of the file, so every model above already exists
const SEASONAL = {
  1: ['tree', 'willow', 'bush', 'berrybush', 'mossbush', 'weepwillow', 'greatoak'],
  2: ['pine', 'evergreen'],
  3: ['grass', 'reeds', 'flower'],
  4: ['gazebo', 'tower', 'owlhouse', 'cathouse', 'flyhouse', 'marshhouse', 'silkhouse'],
  5: [
    'fence',
    'post',
    'peaklamp0',
    'peaklamp1',
    'peaklamp2',
    'cavernlamp',
    'signpost',
    'jetty',
    'mirelamp0',
    'mirelamp1',
    'mirelamp2',
    'marshlamp',
    'bakery',
    'postbox',
    'well',
    'oldlamp0',
    'oldlamp1',
    'oldlamp2',
    'meadowlamp',
  ],
  6: ['pool', 'pond', 'lilypond'],
  7: ['rocks', 'crag'],
};

for (const kind in SEASONAL)
  for (const k of SEASONAL[kind]) {
    const make = mk[k];
    if (make) mk[k] = (...a) => tagSeason(make(...a), +kind);
  }

/* ===== What stands below the ground in water. The surface is 15 down and the bed about 38 ===== */
const LEGS = {
  stone: '#b6b0c4',
  glowstone: '#6f8fa0',
  gempath: '#8f86b0',
};

/* ===== Bramble's Bakehouse: an old watermill on the river, and the three mice who help him ===== */
const millRoofs = [
  ['#b9657a', '#cf7f92', '#a4536a'],
  ['#5f8f9a', '#7badb4', '#4d7a86'],
  ['#8a72b8', '#a78fd0', '#735ca0'],
  ['#7f9a5e', '#9bb578', '#6a834c'],
];

// a field mouse in an apron, standing on [0, 0, 0]
function mousie(to, x, y, z, turn, c, s = 1) {
  const n = G(to, x, y, z, [0, turn, 0]),
    f = '#cbb39c';
  n.s = [s, s, s];
  for (const q of [-1, 1]) P(n, Ball, '#e8a9a4', q * 2.6, 0.9, 1.4, 2.2, 1, 2.8, { o: 0.4 });
  P(n, Pear, f, 0, 6, 0, 5, 6.2, 4.6, { r: 1.5, o: 0.7 });
  P(n, Ball, c, 0, 5.4, 2.2, 4, 4, 3.3, { o: 0.4, m: CLO });
  const h = (n.head = G(n, 0, 13.6, 0.6));
  P(h, Ball, f, 0, 0, 0, 5.2, 4.7, 4.7, { o: 0.7 });
  for (const q of [-1, 1]) {
    P(h, Ball, f, q * 4.6, 4.8, -0.6, 3.5, 3.5, 1.1, { o: 0.6 });
    P(h, Ball, '#f0b9b4', q * 4.6, 4.8, 0.3, 2.3, 2.3, 0.7, { o: 0 });
  }
  P(h, Ball, '#f6e9dc', 0, -1.3, 3.5, 2.7, 2, 1.8, { o: 0 });
  P(h, Ball, '#e8858c', 0, -0.4, 5.4, 0.9, 0.7, 0.6, { o: 0.2 });
  n.eyes = mkface(h, 0.9, 4.1, 2.3, 1, { cheek: 0, lid: 0 });
  // a tiny baker's hat
  P(h, Cyl, '#fff8ee', 0, 4.9, -0.4, 2.7, 1.1, 2.7, { o: 0.4, m: CLO });
  P(h, Ball, '#fff8ee', 0, 7, -0.4, 3.5, 2.1, 3.5, { o: 0.5, m: CLO });
  n.tail = G(n, 0, 3, -4);
  P(n.tail, Ball, '#e8a9a4', 0, 1.6, -3.4, 0.8, 0.8, 4, { rot: [0.5, 0, 0], o: 0.3 });
  n.paws = [-1, 1].map((q) => {
    const a = G(n, q * 4, 8.4, 2, [-0.8, 0, 0]);
    P(a, Ball, f, 0, -2, 0, 1.5, 2.7, 1.5, { o: 0.4 });
    return a;
  });
  return n;
}
mk.fieldmouse = () => {
  const n = new Node();
  n.m = mousie(n, 0, 0, 0, 0, '#e58aa6', 1.5);
  return n;
};
idle.fieldmouse = (n, T) => mouseIdle(n.m, T);
const mouseIdle = (m, T, busy = 1) => {
  m.head.r[2] = Math.sin(T * 1.7) * 0.1;
  m.head.r[1] = Math.sin(T * 0.9) * 0.3;
  m.tail.r[1] = Math.sin(T * 3) * 0.4;
  m.paws.forEach((a, i) => (a.r[0] = -0.9 + Math.sin(T * 6 + i * 2.4) * 0.45 * busy));
  shutEyes(m, (T + m.p[0]) % 3.1 < 0.13);
};

// k: which roof. The mill is wider than it is deep, and the river runs along its left side
mk.bakehouse = (k = 0) => {
  const n = new Node(),
    R = millRoofs[k] || millRoofs[0],
    W = '#8d5f4c',
    W2 = '#a9765a';
  // a stone foot, warm plaster and dark beams
  P(n, Box, '#a79fbb', 0, 7, 0, 60, 8, 38, { m: ST, r: 3 });
  P(n, Box, '#f6e2c8', 0, 35, 0, 55, 24, 33, { r: 2.4 });
  for (const x of [-54, -18, 18, 54]) P(n, Box, W, x, 35, 33.4, 2.5, 24, 1.8, { r: 1, o: 0.7 });
  for (const y of [14, 57.4]) P(n, Box, W, 0, y, 33.8, 57, 2.3, 1.9, { r: 1, o: 0.7 });
  for (const s of [-1, 1]) {
    P(n, Box, W, s * 55.4, 35, -32, 1.8, 24, 2.4, { r: 1, o: 0.7 });
    P(n, Box, W, s * 55.6, 57.4, 0, 1.8, 2.3, 34, { r: 1, o: 0.7 });
  }
  // the loft, and a little round window in it
  const loft = G(n, 0, 57, 0, [Math.PI / 4, 0, 0]);
  P(loft, Box, '#f6e2c8', 0, 0, 0, 51, 23.6, 23.6, { r: 1.5 });
  for (const s of [-1, 1]) {
    for (const q of [-1, 1])
      P(n, Box, W, s * 53, 74, q * 17.4, 2, 24.4, 2.4, { rot: [(q * -Math.PI) / 4, 0, 0], r: 1, o: 0.7 });
    P(n, Box, W, s * 53, 68, 0, 1.6, 11, 2, { r: 1, o: 0.5 });
  }
  n.fix = G(n);
  n.old = G(n);
  // the roof: two slopes with three rows of round tiles on each
  for (const q of [-1, 1]) {
    const r = G(n, 0, 76.4, q * 19.4, [(q * Math.PI) / 4, 0, 0]);
    P(r, Box, R[2], 0, 0, 0, 62, 2.4, 29, { r: 1.6 });
    if (q > 0)
      for (let row = 0; row < 4; row++)
        for (let i = 0; i < 9; i++) {
          const gone = (i * 5 + row * 3) % 7 === 0;
          P(
            gone ? n.fixTiles || (n.fixTiles = G(r)) : r,
            Ball,
            R[(i + row * 2) % 3],
            -55 + i * 13.4 + (row % 2) * 4,
            3 + (3 - row) * 0.8,
            -18 + row * 14,
            7.6,
            2.4,
            9.4,
            { o: 0.5 },
          );
        }
  }
  P(n, Barrel, R[1], 0, 98, 0, 3.4, 63, 3.4, { rot: [0, 0, Math.PI / 2], r: 2 });
  for (const s of [-1, 1]) P(n, Ball, '#f0c983', s * 63, 98, 0, 4.4, 4.4, 4.4, { o: 0.7 });
  // a fat chimney at the back
  P(n, Box, '#b98b84', 30, 98, -14, 9, 26, 9, { m: ST, r: 2.4 });
  P(n, Box, '#8f6a6a', 30, 124, -14, 11, 2.6, 11, { r: 2 });
  n.smoke = [0, 1, 2].map((i) =>
    P(n.fix, Ball, '#e9e2f2', 30 + i * 3, 134 + i * 10, -14, 6 + i * 2, 5 + i * 1.6, 6 + i * 2, {
      o: 0.3,
      e: 0.12,
      a: 0.75 - i * 0.16,
    }),
  );
  // the door, with the oven glowing behind it
  arched(n, 0, 34, 35, 11.6, 19, 0, '#a5664e');
  P(n, Box, '#a79fbb', 0, 3.4, 42, 15, 3, 7, { m: ST, r: 2, o: 0.7 });
  // big windows: dark at first, lit and full of bread once it opens
  for (const s of [-1, 1]) {
    const g = G(n, s * 36, 38, 34.4);
    P(g, Box, W, 0, 0, 0, 13.6, 12, 2, { r: 2 });
    P(n.old, Box, '#4a4468', s * 36, 38, 36, 11, 9.6, 1, { r: 1.6, o: 0 });
    for (const t of [-0.3, 0.34])
      P(n.old, Box, '#7f6156', s * 36, 38 + t * 14, 38, 15, 2, 0.9, { rot: [0, 0, t], r: 0.8, o: 0.5 });
    P(n.fix, Box, '#ffdf96', s * 36, 38, 36, 11, 9.6, 1, { r: 1.6, e: 0.95, o: 0 });
    P(n.fix, Box, W, s * 36, 38, 37.4, 0.8, 9.6, 0.6, { o: 0 });
    for (let i = -1; i < 2; i++)
      P(n.fix, Ball, i ? '#d99a58' : '#e9b877', s * 36 + i * 6.6, 31.4, 38.4, 3.4, 2.5, 2, { o: 0.4 });
    P(n.fix, Box, W2, s * 36, 27.4, 38.6, 14.4, 1.4, 3.6, { r: 1, o: 0.6 });
    for (let i = 0; i < 5; i++)
      P(n.fix, Box, i % 2 ? '#fff3df' : R[1], s * 36 - 12.4 + i * 6.2, 53.4, 41, 3.3, 1, 7.6, {
        rot: [0.45, 0, 0],
        r: 0.8,
        o: 0.5,
        m: CLO,
      });
  }
  // the sign: a loaf with a moon cut into it
  const sg = (n.sign = G(n.fix, 0, 73, 38));
  P(n.fix, Cyl, W, 0, 74, 34, 1.4, 6, 1.4, { rot: [Math.PI / 2, 0, 0], r: 0.8, o: 0.5 });
  P(sg, Ball, '#d99a58', 0, -8, 0, 12.6, 7.4, 2.8, { o: 0.8 });
  P(sg, Moonlet, '#fff3cf', 1, -8, 2.6, 4, 4, 1, { e: 0.6, o: 0.3 });
  // bunting of wheat, and a table on each side
  for (const s of [-1, 1]) {
    const t = G(n.fix, s * 66, 0, 66);
    P(t, Cyl, W2, 0, 15, 0, 15, 1.7, 15, { r: 1.2 });
    P(t, Cyl, W, 0, 7.4, 0, 2.4, 7.4, 2.4, { r: 1 });
    P(t, Cyl, '#fff3df', 0, 16.8, 0, 9.4, 0.5, 9.4, { r: 0.4, o: 0.2, m: CLO });
    P(t, Cyl, '#a9b8d8', -3, 18, 2, 3.6, 0.6, 3.6, { o: 0.4 });
    P(t, Ball, '#e6a860', -3, 20, 2, 2.7, 1.9, 2.6, { o: 0.4 });
    P(t, Cyl, '#f3a6bd', 4.6, 19.4, -2, 1.9, 2.2, 1.9, { r: 0.6, o: 0.5 });
    for (const [x, z] of [
      [-21, 4],
      [20, 6],
    ]) {
      P(t, Cyl, W2, x, 8, z, 6.4, 1.6, 6.4, { r: 1.2 });
      for (const q of [-1, 1]) P(t, Cyl, W, x + q * 3.6, 3.4, z, 1.1, 3.6, 1.1, { o: 0.5 });
      P(t, Ball, s > 0 ? '#f3a6bd' : '#9fc8d8', x, 10, z, 5.6, 1.6, 5.6, { o: 0.4, m: CLO });
    }
  }
  // the wheel. It turns in the river, on the left
  const w = (n.wheel = G(n, -76, 30, 0));
  for (const x of [-7, 7]) {
    P(w, Ring, W2, x, 0, 0, 33, 33, 33, { rot: [0, 0, Math.PI / 2], o: 0.7 });
    for (let i = 0; i < 4; i++)
      P(w, Cyl, W, x, 0, 0, 1.7, 32, 1.7, { rot: [(i * Math.PI) / 4, 0, 0], r: 1, o: 0.5 });
  }
  for (let i = 0; i < 12; i++) {
    const a = (i * TAU) / 12;
    P(w, Box, W2, 0, Math.cos(a) * 33, Math.sin(a) * 33, 9, 4.8, 1.4, { rot: [a, 0, 0], r: 1, o: 0.6 });
  }
  P(n, Cyl, W, -68, 30, 0, 3, 17, 3, { rot: [0, 0, Math.PI / 2], r: 1.4 });
  // as it was found: moss, ivy and a sleepy sort of droop
  for (const [x, y, z, a, b] of [
    [-30, 92, 20, 12, 4],
    [24, 70, 40, 15, 4],
    [-52, 16, 36, 11, 8],
    [50, 12, 36, 12, 7],
    [8, 99, 2, 12, 5],
  ])
    P(n.old, Ball, '#7cae88', x, y, z, a, b, 7, { o: 0.5, m: PLA });
  vine(
    n.old,
    [-26, -22, -25, -20, -23, -19].map((x, i) => [x, 20 + i * 8, 36, 1.5]),
  );
  // the mice
  n.mice = [
    mousie(n.fix, -66, 17, 58, 0.3, '#9fc8d8', 0.95),
    mousie(n.fix, 50, 0, 46, -0.3, '#e58aa6', 1.05),
    mousie(n.fix, 92, 0, 50, -0.5, '#b7c27e', 1.05),
  ];
  shine(n.fix, '#ffb86a', 190, 0.34, 0, 40, 46);
  return n;
};
idle.bakehouse = (n, T) => {
  n.wheel.r[0] = n.spin === undefined ? T * 0.5 : n.spin;
  if (!n.fix.on) return;
  n.sign.r[2] = Math.sin(T * 1.2) * 0.06;
  n.smoke.forEach((q, i) => {
    const u = (T * 0.16 + i / 3) % 1;
    q.p = [30 + u * 14 + Math.sin(T + i) * 2, 130 + u * 40, -14];
    const s = (0.5 + u * 1.2) * Math.min(1, (1 - u) * 3);
    q.s = [s, s, s];
  });
  n.mice.forEach((m, i) => mouseIdle(m, T + i * 1.7));
};
mk.bakeold = () => {
  const n = mk.bakehouse(0);
  n.fix.on = false;
  n.fixTiles.on = false;
  return n;
};
millRoofs.forEach(
  (c, i) =>
    (mk['millroof' + i] = () => {
      const n = new Node();
      for (let row = 0; row < 4; row++)
        for (let k = 0; k < 4; k++)
          P(n, Ball, c[(k + row * 2) % 3], -19 + k * 12 + (row % 2) * 5, 34 - row * 9, row * 2, 7.4, 8, 3, {
            o: 0.6,
          });
      return n;
    }),
);

// Gladys: a sourdough starter with a great deal of character
mk.starter = () => {
  const n = new Node();
  P(n, Cyl, '#cfe3ee', 0, 11, 0, 9.4, 11, 9.4, { r: 3, sp: 0.9, a: 0.85 });
  P(n, Cyl, '#f3e2c0', 0, 9.6, 0, 8.2, 8.6, 8.2, { r: 2, o: 0 });
  const t = (n.top = G(n, 0, 21, 0));
  P(t, Ball, '#f7e9cb', 0, 0, 0, 10, 5.4, 10, { o: 0.7 });
  for (const [x, z, s] of [
    [-5, 4, 2.4],
    [5, 3, 1.8],
    [1, -4, 2.6],
  ])
    P(t, Ball, '#fff6e0', x, 4, z, s, s * 0.8, s, { o: 0.3 });
  n.eyes = mkface(n, 12, 9, 3.2, 1.7, { cheek: 1 });
  const l = G(t, 3, 7.4, 0, [0, 0, -0.3]);
  P(l, Cyl, '#d98a96', 0, 0, 0, 8.4, 1.5, 8.4, { r: 1.2, m: CLO });
  P(l, Ball, '#d98a96', 0, 2, 0, 2, 1.7, 2, { o: 0.5 });
  P(n, RingF, '#d98a96', 0, 19, 0, 9.6, 6, 9.6, { o: 0.4 });
  shine(n, '#ffe9b0', 80, 0.34, 0, 14, 4);
  return n;
};
idle.starter = (n, T) => {
  const u = Math.sin(T * 2.2) * 0.08;
  n.top.s = [1 + u, 1 - u * 1.6, 1 + u];
  shutEyes(n, T % 3 < 0.14);
};
mk.breadcard = () => {
  const n = new Node(),
    q = G(n, 0, 11, 0, [-0.5, 0.2, 0.1]);
  P(q, Box, '#fff3d6', 0, 0, 0, 12, 9.4, 0.8, { r: 1, o: 0.7 });
  P(q, Ball, '#d99a58', 0, -1.4, 1, 6, 3.4, 0.5, { o: 0.3 });
  P(q, Heart, '#ee8fae', 0, 4.6, 1.1, 1.8, 1.8, 0.4, { o: 0, r: 0.3 });
  for (const s of [-1, 1]) P(q, Cyl, '#8d5f4c', s * 8, -5.4, 1, 0.6, 2, 0.6, { o: 0 });
  shine(n, '#ffe0a0', 80, 0.45, 0, 11, 2);
  return n;
};
mk.bakingtin = () => {
  const n = new Node();
  P(n, Skirt, '#b9c4dc', 0, 8, 0, 15, 7, 15, { m: MET, rot: [Math.PI, 0, 0], r: 1.5 });
  P(n, RingF, '#dfe6f4', 0, 14.4, 0, 14, 9, 14, { m: MET, o: 0.6 });
  P(n, Ball, '#e6b074', 0, 15, 0, 12.6, 5.4, 12.6, { o: 0.6 });
  P(n, Heart, '#fff3df', 0, 20.6, 1, 4, 4, 1, { rot: [-1.2, 0, 0], o: 0, r: 0.5 });
  return n;
};

// Bramble's present: a clay oven for the garden
mk.clayoven = () => {
  const n = new Node();
  P(n, Cyl, '#a79fbb', 0, 5, 0, 25, 6, 21, { m: ST, r: 2.4 });
  for (let i = 0; i < 9; i++) {
    const a = -1.2 + i * 0.3 + (i > 4 ? 0.9 : 0);
    P(n, Ball, i % 2 ? '#b9b1cb' : '#958dae', Math.sin(a) * 24, 4, Math.cos(a) * 20, 6, 4.4, 4.4, {
      m: ST,
      o: 0.6,
    });
  }
  P(n, Ball, '#d98f74', 0, 24, -2, 23, 20, 18.6, { r: 4 });
  P(n, Ball, '#e7a78c', -6, 33, 4, 11, 8, 10, { o: 0 });
  P(n, Arch, '#a5664e', 0, 20, 14, 11.6, 10.4, 4, { r: 2 });
  P(n, Arch, '#5a3632', 0, 19.4, 16, 9, 8.4, 3, { r: 1.6, o: 0.3 });
  n.fire = G(n, 0, 13, 18);
  for (const [x, h] of [
    [-3.4, 5],
    [3.2, 4.4],
    [0, 7],
  ])
    P(n.fire, Flame, x ? '#ff9a4a' : '#ffd06a', x, h * 0.7, 0, h * 0.5, h, 1.6, { e: 1.4, o: 0 });
  P(n, Barrel, '#c07a62', 8, 46, -6, 4.4, 9, 4.4, { o: 0.8 });
  P(n, Cyl, '#8f6a6a', 8, 55, -6, 5.6, 1.4, 5.6, { r: 1, o: 0.6 });
  P(n, Box, '#a9765a', 0, 9.4, 25, 17, 1.6, 5.6, { r: 1.2, o: 0.8 });
  for (const [x, c] of [
    [-8, '#e6a860'],
    [1, '#d99a58'],
    [9, '#e9b877'],
  ])
    P(n, Ball, c, x, 13, 25.4, 4.2, 3, 3.6, { o: 0.5 });
  P(n, Barrel, '#8d5f4c', 27, 20, 8, 1.2, 20, 1.2, { rot: [-0.1, 0, -0.16], o: 0.5 });
  P(n, Ball, '#a9765a', 30.4, 41, 6, 5.6, 7, 1.2, { rot: [-0.1, 0, -0.16], o: 0.6 });
  shine(n, '#ff9f55', 120, 0.45, 0, 18, 20);
  return n;
};
idle.clayoven = (n, T) => {
  n.fire.s = [1, 0.9 + 0.16 * Math.sin(T * 9) + 0.08 * Math.sin(T * 13.7), 1];
};

/* ===== Sionann's Boathouse, her rowing boat and the landings ===== */
// one board of the hull at a time, so that it looks built and not poured
function hull(n, c, c2, hole) {
  for (const s of [-1, 1])
    for (let r = 0; r < 3; r++) {
      const y = 3 + r * 4.4,
        w = 10 + r * 3.6;
      for (let i = 0; i < 6; i++) {
        if (hole && s > 0 && r === 1 && (i === 2 || i === 3)) continue;
        const u = (i - 2.5) / 2.5,
          b = Math.sqrt(1 - 0.72 * u * u);
        P(n, Box, r === 2 ? c2 : c, s * w * b, y + u * u * 3.4, u * 27, 1.5, 2.5, 6.4, {
          rot: [-u * 0.2, -s * u * 0.52, s * -0.3],
          r: 1.2,
          o: 0.6,
        });
      }
    }
  P(n, Box, '#8d5f4c', 0, 3, 0, 9, 1.4, 23, { r: 1.2, o: 0.5 });
  for (const s of [-1, 1]) {
    P(n, Box, c2, 0, 13.4, s * 33, 6, 4.4, 2.2, { r: 1.6, rot: [s * 0.3, 0, 0] });
    P(n, Ball, '#f0c983', 0, 19.4, s * 35, 2.4, 2.4, 2.4, { o: 0.5 });
  }
  for (const z of [-13, 12]) P(n, Box, '#a9765a', 0, 9.6, z, 15, 1.4, 4.4, { r: 1.2, o: 0.6 });
}
const BOATC = [
  ['#7fb3bd', '#f4efe2'],
  ['#e2909f', '#fff0dc'],
  ['#8a77bd', '#f0c983'],
  ['#e5b45f', '#7d5444'],
];
// long side along z. The front points to +z
mk.rowboat = (k = 0) => {
  const n = new Node();
  n.rock = G(n);
  hull(n.rock, ...(BOATC[k] || BOATC[0]));
  n.oars = [-1, 1].map((s) => {
    const a = G(n.rock, s * 16.4, 15, -3);
    P(a, Cyl, '#a9765a', s * 9, 0, 0, 0.9, 15, 0.9, { rot: [0, 0, Math.PI / 2], r: 0.6, o: 0.5 });
    P(a, Ball, '#d9a06f', s * 24, 0, 0, 5.4, 0.9, 2.9, { o: 0.5 });
    return a;
  });
  // a lantern on the bow
  P(n.rock, Cyl, '#8d5f4c', 0, 27, 32, 0.9, 10, 0.9, { r: 0.6, o: 0.4 });
  paper(n.rock, 0, 41, 32, '#ffe0a6', 0.62);
  shine(n.rock, '#ffc77d', 100, 0.22, 0, 30, 32);
  return n;
};
idle.rowboat = (n, T) => {
  n.rock.r[2] = Math.sin(T * 1.3) * 0.045;
  n.rock.r[0] = Math.sin(T * 0.9 + 1) * 0.025;
  n.rock.p[1] = Math.sin(T * 1.6) * 0.7;
  const go = n.go || 0;
  n.oars.forEach((a, i) => {
    const s = i ? 1 : -1;
    a.r[1] = s * Math.sin(T * 2.6) * 0.5 * go;
    a.r[2] = s * (-0.22 - Math.cos(T * 2.6) * 0.2 * go);
  });
};
// only the hull, and a little larger, to choose the colour from
BOATC.forEach(
  (c, i) =>
    (mk['boatpaint' + i] = () => {
      const n = new Node(),
        g = G(n, 0, 0, 0, [0, 0.7, 0]);
      hull(g, ...c);
      return n;
    }),
);

mk.boathouse = () => {
  const n = new Node(),
    W = '#75594a',
    W2 = '#a9765a';
  // a shed on posts, open towards the water on the left
  for (const x of [-50, 46]) for (const z of [-32, 32]) P(n, Barrel, W, x, 32, z, 3.6, 33, 3.6);
  P(n, Box, W2, 2, 9, 0, 52, 2, 36, { r: 1.6 });
  for (let i = -3; i < 4; i++) P(n, Box, '#84644c', 2, 11.2, i * 9.6, 50, 0.4, 0.6, { o: 0 });
  P(n, Box, '#c9a184', 2, 36, -32, 47, 26, 2.2, { r: 1.4 });
  for (let i = -4; i < 5; i++) P(n, Box, '#a07a62', 2 + i * 10.4, 36, -29.6, 0.5, 25, 0.4, { o: 0 });
  P(n, Box, '#c9a184', 46, 36, 0, 2.2, 26, 30, { r: 1.4 });
  n.fix = G(n);
  n.old = G(n);
  // the roof is a boat, upside down. It has always been a boat, upside down
  const r = (n.roof = G(n, -2, 64, 0));
  for (let row = 0; row < 5; row++) {
    const a = -1.25 + row * 0.62;
    for (let i = 0; i < 6; i++) {
      const u = (i - 2.5) / 2.5,
        w = 42 * Math.sqrt(1 - 0.5 * u * u);
      const gone = (row === 3 && i === 2) || (row === 2 && i === 4);
      P(
        gone ? n.fix : r,
        Box,
        row % 2 ? '#7fa9b0' : '#90bac0',
        u * 50 - (gone ? 2 : 0),
        Math.cos(a) * 25 + (gone ? 64 : 0) - u * u * 7,
        Math.sin(a) * w,
        11.4,
        2,
        12.6,
        {
          rot: [a * 0.78, 0, -u * 0.26],
          r: 1.6,
          o: 0.6,
        },
      );
    }
  }
  P(r, Barrel, W2, 0, 27, 0, 3, 50, 3, { rot: [0, 0, Math.PI / 2], r: 2 });
  // inside: coils of rope, a bucket, a float or two, an oar on the wall
  P(n, RingF, '#d8c69a', 30, 14, -12, 9, 9, 9, { o: 0.6 });
  P(n, RingF, '#cdb987', 30, 17.4, -12, 8, 8, 8, { rot: [0.1, 0, 0.1], o: 0.6 });
  P(n, Cyl, '#7fb3bd', 28, 17, 14, 6.4, 6.4, 6.4, { r: 1.4 });
  P(n.fix, Ball, '#e86a5c', 10, 46, -27, 4.4, 4.4, 4, { o: 0.6 });
  P(n.fix, Ball, '#fff3dc', -2, 42, -27, 4.4, 4.4, 4, { o: 0.6 });
  P(n.fix, Cyl, W, -22, 40, -28, 1, 18, 1, { rot: [0, 0, 1.2], r: 0.6, o: 0.5 });
  // a sign with an otter's tail on it, and lanterns along the front
  const sg = (n.sign = G(n.fix, 20, 56, 35));
  P(sg, Box, W2, 0, -6, 0, 17, 6.6, 1.6, { r: 2, o: 0.8 });
  P(sg, Ball, '#8f6b57', -6, -6, 2, 4.4, 2.8, 0.8, { rot: [0, 0, 0.5], o: 0.3 });
  for (let i = 0; i < 3; i++)
    P(sg, Ball, '#7fd3d8', 2 + i * 4.4, -6 + Math.sin(i * 2) * 1.2, 2, 2, 1, 0.5, { o: 0, e: 0.3 });
  paper(n.fix, -46, 60, 33, '#b6ffd0', 0.8);
  paper(n.fix, 42, 60, 33, '#ffe0a6', 0.8);
  shine(n.fix, '#bdf2d0', 150, 0.3, -6, 46, 34);
  for (const [x, y, z, a, b] of [
    [-24, 78, 32, 14, 4],
    [26, 84, 24, 12, 4],
    [40, 12, 34, 12, 5],
  ])
    P(n.old, Ball, '#7cae88', x, y, z, a, b, 7, { o: 0.5, m: PLA });
  P(n.old, Box, '#7f6156', 6, 30, 34, 30, 2, 1.6, { rot: [0, 0, 0.5], r: 1, o: 0.6 });
  // reeds on the bank
  for (let i = 0; i < 7; i++)
    P(n, Ball, '#8f9d5c', 52 + (i % 3) * 5, 9, -24 + i * 8, 1.1, 11 + (i % 3) * 3, 1.1, {
      o: 0.3,
      rot: [0, 0, 0.1 - (i % 3) * 0.1],
      sway: 0.02,
    });
  return n;
};
idle.boathouse = (n, T) => {
  n.sign.r[2] = Math.sin(T * 1.1) * 0.06;
};

// the boat as it was found: dry, upside down, and with a hole in it
mk.brokenboat = () => {
  const n = new Node(),
    b = G(n, 0, 19, 0, [0, 0, Math.PI - 0.14]);
  hull(b, '#8f8a86', '#b0a79c', true);
  for (const [x, z, a] of [
    [-10, -12, 7],
    [4, 18, 6],
    [12, -20, 5],
  ])
    P(n, Ball, '#7cae88', x, 18, z, a, 2.6, a, { o: 0.5, m: PLA });
  return n;
};

// a small landing that reaches out over the water to the left. n.lamp burns once the boat calls there
mk.landing = () => {
  const n = new Node();
  for (let i = 0; i < 8; i++)
    P(n, Box, i % 2 ? '#b5805a' : '#c08a62', -44 + i * 9.4, 8, 0, 4.2, 1.7, 17, { r: 1.3, o: 0.7 });
  for (const x of [-42, -12, 18])
    for (const z of [-15, 15]) {
      P(n, Barrel, '#75594a', x, 6, z, 2.7, 11, 2.7, { o: 0.8 });
      P(n, Ball, '#8d6a55', x, 17, z, 3.2, 2, 3.2, { o: 0.5 });
    }
  P(n, Barrel, '#75594a', 18, 26, -15, 2.4, 26, 2.4);
  P(n, Box, '#75594a', 9, 50, -15, 11, 1.6, 1.6, { r: 1, o: 0.6 });
  n.lamp = G(n);
  paper(n.lamp, 1, 49, -15, '#b6ffd0', 0.85);
  shine(n.lamp, '#a9ffcf', 120, 0.45, 1, 36, -12);
  P(n, RingF, '#d8c69a', -42, 13, 15, 4.6, 4.6, 6, { rot: [Math.PI / 2, 0, 0], o: 0.5 });
  return n;
};
mk.driftplank = () => {
  const n = new Node();
  P(n, Box, '#b5805a', 0, 0, 0, 7, 1.8, 20, { r: 1.5, rot: [0, 0.3, 0.06] });
  P(n, Box, '#d3a077', -1, 1.8, 1, 4.6, 0.5, 15, { r: 0.4, o: 0, rot: [0, 0.3, 0.06] });
  P(n, LeafS, '#8fbf8c', 4, 3, -8, 3, 5, 2, { rot: [-1.1, 0, 0.5], o: 0.4 });
  shine(n, '#ffd98a', 74, 0.4, 0, 4, 0);
  return n;
};
// the logs that block the river in the north
mk.logjam = () => {
  const n = new Node();
  n.logs = [
    [0, 4, 0, 0.1, 46, 8],
    [-6, 5, 17, -0.24, 44, 7],
    [6, 5, -17, 0.3, 42, 7],
    [-10, 15, 7, 0.5, 38, 6.4],
    [10, 15, -7, -0.42, 40, 6.4],
    [0, 24, 2, 0.06, 32, 6],
  ].map(([x, y, z, t, l, r]) => {
    const q = G(n, x, y, z, [0, t, 0]);
    P(q, Barrel, '#a56d4c', 0, 0, 0, r, l, r, { rot: [0, 0, Math.PI / 2] });
    for (const s of [-1, 1])
      P(q, Cyl, '#e8c193', s * l, 0, 0, r * 0.8, 0.8, r * 0.8, { rot: [0, 0, Math.PI / 2], r: 0.4, o: 0.3 });
    return q;
  });
  for (const [x, z] of [
    [-20, 26],
    [18, 24],
    [2, 28],
  ])
    P(n, Ball, '#7cae88', x, 12, z * 0.5, 9, 3, 6, { o: 0.5, m: PLA });
  return n;
};

/* ===== The prize stall, and what is on its shelves ===== */
// Button: a hedgehog who is nearly always asleep
mk.prizestall = () => {
  const n = new Node(),
    W = '#8d5f4c';
  for (const s of [-1, 1])
    for (const z of [-12, 12]) P(n, Barrel, '#9a6a52', s * 30, z < 0 ? 42 : 36, z, 2.5, z < 0 ? 42 : 36, 2.5);
  P(n, Box, '#b5805a', 0, 13, 4, 31, 11, 10, { r: 3.2 });
  P(n, Box, '#cf9c70', 0, 25.4, 5, 34, 2.1, 14, { r: 1.7 });
  P(n, Box, '#9a7ac0', 0, 40, -13, 29, 25, 1.4, { r: 1, m: CLO });
  for (const y of [38, 55]) P(n, Box, W, 0, y, -9, 28, 1.2, 4.6, { r: 1, o: 0.6 });
  // a cloth of stars
  for (let i = 0; i < 6; i++) {
    const c = ['#f2c14e', '#fff3df'][i % 2];
    P(n, Box, c, -28.4 + i * 11.4, 77.4, 1, 5.9, 1.7, 20, { rot: [0.25, 0, 0], r: 1.4, o: 0.6, m: CLO });
    P(n, Ball, c, -28.4 + i * 11.4, 71, 20.4, 5.8, 4.4, 2, { o: 0.5, m: CLO });
  }
  P(n, Star, '#ffe59a', 0, 88, 12, 9, 9, 3, { r: 1.6, e: 0.9 });
  for (const [x, y, c] of [
    [-20, 43, '#8fd3c0'],
    [-8, 43, '#ee8fae'],
    [20, 43, '#a9c8ff'],
    [-18, 60, '#ffe59a'],
    [6, 60, '#c6a5e6'],
    [19, 60, '#f3a6bd'],
  ]) {
    P(n, Box, c, x, y, -8, 4.2, 4, 3.4, { r: 1.2, o: 0.6 });
    P(n, Box, '#fff6e2', x, y, -4.4, 0.8, 4.1, 0.4, { o: 0 });
  }
  // he sleeps on the counter, with one button on his waistcoat
  const b = (n.hog = G(n, 2, 27.6, 7));
  P(b, Ball, '#8a6a5c', 0, 7.4, -2, 11, 9.4, 9, { o: 0.9 });
  for (let i = 0; i < 26; i++) {
    const a = i * 2.399,
      u = 0.15 + (i / 26) * 0.85,
      s = Math.sqrt(1 - (1 - u) * (1 - u)),
      x = Math.cos(a) * s,
      z = Math.sin(a) * s;
    if (z > 0.5 && u > 0.5) continue;
    P(b, Cone, i % 3 ? '#a58573' : '#c4a48c', x * 11, 7.4 + (1 - u) * 9.4, z * 9 - 2, 1.5, 3.2, 1.5, {
      rot: [z * 1.1, 0, -x * 1.1],
      r: 0.4,
      o: 0.25,
    });
  }
  const h = (n.head = G(b, 0, 5.6, 7));
  P(h, Ball, '#f0d9bd', 0, 0, 0, 6.6, 5.4, 5, { o: 0.7 });
  P(h, Ball, '#f0d9bd', 0, -1, 4.4, 2.8, 2.2, 2.6, { o: 0 });
  P(h, Ball, '#5a4048', 0, 0, 6.8, 1.5, 1.2, 1.1, { o: 0.2, sp: 0.7 });
  n.eyes = mkface(h, 1, 4.2, 3, 1.1, { lid: 0 });
  for (const s of [-1, 1]) P(h, Ball, '#8a6a5c', s * 5.2, 4, -0.6, 1.9, 1.9, 1, { o: 0.4 });
  for (const s of [-1, 1]) P(b, Ball, '#e0c2a2', s * 5, 1.4, 9.4, 2.4, 1.4, 2, { o: 0.4 });
  for (const s of [-1, 1]) paper(n, s * 26, 66, 15, s > 0 ? '#ffe0a6' : '#ffc3dd', 0.6);
  shine(n, '#ffd08a', 110, 0.3, 0, 46, 18);
  return n;
};
idle.prizestall = (n, T) => {
  const up = n.awake || 0;
  n.hog.s = [1, 1 + Math.sin(T * 1.5) * 0.035, 1];
  n.head.r[0] = 0.3 * (1 - up) + Math.sin(T * 1.5) * 0.03;
  shutEyes(n, up < 0.5 || T % 3.4 < 0.14);
};
mk.ticket = () => {
  const n = new Node(),
    q = G(n, 0, 12, 0, [0, 0.2, -0.2]);
  P(q, Box, '#ffe08a', 0, 0, 0, 13, 7.6, 0.8, { r: 1.2, e: 0.2 });
  for (const s of [-1, 1])
    P(q, Cyl, '#ffe08a', s * 13, 0, 0, 2.6, 1, 2.6, { rot: [Math.PI / 2, 0, 0], e: 0.2, o: 0.6 });
  P(q, Star, '#c2557e', 0, 0, 1.2, 4, 4, 0.5, { r: 0.4, o: 0 });
  return n;
};

// a jar on a stump in the Lantern Grove, and the wisps that go in it
function jar(n, y, s = 1) {
  P(n, Cyl, '#cfeaf2', 0, y + 9 * s, 0, 8 * s, 9.4 * s, 8 * s, { r: 2.6 * s, sp: 0.9, a: 0.42 });
  P(n, Cyl, '#c98a50', 0, y + 19.4 * s, 0, 6.4 * s, 1.4 * s, 6.4 * s, { r: 0.8, o: 0.6 });
  P(n, Hoop, '#8d5f4c', 0, y + 19 * s, 0, 7.4 * s, 9 * s, 7, { o: 0.4 });
}
mk.jarstand = () => {
  const n = new Node();
  P(n, Cyl, '#a9765a', 0, 9, 0, 13, 9, 12.4, { r: 2.4 });
  for (let i = 0; i < 5; i++) {
    const a = i * 1.3;
    P(n, Ball, '#8d5f4c', Math.sin(a) * 13, 3, Math.cos(a) * 12, 5, 3, 5, { o: 0.6 });
  }
  jar(n, 18);
  n.in = [0, 1, 2].map((i) =>
    P(n, Ball, ['#ffe89a', '#a9ffcf', '#c9b6ff'][i], 0, 27, 0, 1.9, 1.9, 1.9, { e: 1.4, o: 0 }),
  );
  n.net = G(n, 15, 0, 6, [0, 0, -0.26]);
  P(n.net, Cyl, '#8d5f4c', 0, 21, 0, 1, 21, 1, { r: 0.6, o: 0.5 });
  P(n.net, RingF, '#c98a50', 0, 49, 0, 8, 8, 5, { o: 0.5 });
  P(n.net, Cone, '#f4efff', 0, 46, -3, 7, 7, 4, { rot: [-1.2, 0, 0], a: 0.6, o: 0.3, m: CLO });
  shine(n, '#d6ffd0', 90, 0.45, 0, 28, 4);
  return n;
};
idle.jarstand = (n, T) =>
  n.in.forEach((q, i) => {
    const a = T * (1.1 + i * 0.3) + i * 2.1;
    q.p = [Math.cos(a) * 4, 26 + Math.sin(a * 1.7) * 5, Math.sin(a) * 4];
  });
mk.glowwisp = (c = '#d9ffb0') => {
  const n = new Node();
  P(n, Ball, '#fffbe0', 0, 0, 0, 3.4, 3.4, 3.4, { e: 1.5, o: 0 });
  for (const s of [-1, 1])
    P(n, Ball, '#eafff6', s * 4.4, 2.4, -1, 4, 2, 1.2, { rot: [0, 0, s * 0.5], e: 0.6, o: 0, a: 0.6 });
  shine(n, c, 72, 0.4);
  return n;
};

// the prizes
mk.pz_wispjar = () => {
  const n = new Node();
  P(n, Cyl, '#a79fbb', 0, 2.4, 0, 12, 2.6, 12, { m: ST, r: 1.4 });
  jar(n, 5, 1.5);
  n.in = [0, 1, 2, 3, 4].map((i) =>
    P(n, Ball, ['#ffe89a', '#a9ffcf', '#c9b6ff', '#ffc3dd', '#b5ecff'][i], 0, 20, 0, 2.3, 2.3, 2.3, {
      e: 1.5,
      o: 0,
    }),
  );
  shine(n, '#e6ffc8', 130, 0.5, 0, 20, 6);
  return n;
};
idle.pz_wispjar = (n, T) =>
  n.in.forEach((q, i) => {
    const a = T * (0.8 + i * 0.16) + i * 1.3;
    q.p = [Math.cos(a) * 6.4, 19 + Math.sin(a * 1.4) * 8, Math.sin(a) * 6.4];
  });
mk.pz_cairn = () => {
  const n = new Node();
  [
    [14, 5.4, '#8f88a6'],
    [11.4, 4.6, '#a9c4d0'],
    [9, 4, '#b9b1cb'],
    [6.6, 3.4, '#9fd0cf'],
    [4.2, 2.6, '#cfc6e4'],
  ].reduce((y, [r, h, c], i) => {
    P(n, Ball, c, (i % 2 ? 1 : -1) * 1.1, y + h * 0.84, 0, r, h, r * 0.86, { m: ST, sp: 0.5 });
    return y + h * 1.62;
  }, 0);
  P(n, Ball, '#d8fbff', 0, 37, 0, 2.2, 2.2, 2.2, { e: 1.2, o: 0.3 });
  for (const s of [-1, 1]) P(n, Ball, '#7fae7c', s * 13, 1.6, 7, 5, 2.2, 4, { o: 0.5 });
  shine(n, '#a9ecff', 70, 0.4, 0, 36, 2);
  return n;
};
mk.pz_pinwheel = () => {
  const n = new Node();
  P(n, Cyl, '#a9765a', 0, 27, 0, 1.6, 27, 1.6, { r: 0.8 });
  P(n, Ball, '#8fbf8c', 0, 1.6, 0, 7, 2.4, 6, { o: 0.5 });
  n.spin = G(n, 0, 54, 3);
  for (let i = 0; i < 6; i++) {
    const g = G(n.spin, 0, 0, 0, [0, 0, (i * TAU) / 6]);
    P(g, Ball, ['#f3a6bd', '#ffe08a', '#9fd8e8'][i % 3], 4.4, 10, 0.4, 5.4, 9, 1.4, {
      rot: [0, 0.4, -0.4],
      o: 0.6,
      m: CLO,
    });
  }
  P(n.spin, Ball, '#fff3cf', 0, 0, 2, 3.4, 3.4, 2, { e: 0.6, o: 0.5 });
  P(n, Ball, '#f3a6bd', 3, 38, 0.6, 4, 2.4, 1, { rot: [0, 0, 0.5], o: 0.4, m: CLO });
  return n;
};
idle.pz_pinwheel = (n, T) => {
  n.spin.r[2] = T * 1.1 + Math.sin(T * 0.7) * 1.4;
};
mk.pz_pipplush = () => {
  const n = new Node();
  P(n, Ball, '#c9a07a', 0, 2, 0, 21, 2.4, 17, { o: 0.6, m: CLO });
  P(n, Ball, '#ffd766', 0, 14, -11, 12, 11, 11, { m: CLO, e: 0.3 });
  P(n, Ball, '#a5745a', 0, 13, 0, 12.4, 11, 10.4, { m: CLO });
  for (const s of [-1, 1]) {
    P(n, Ball, '#a9c47e', s * 7, 4, 9, 4.4, 3.2, 5, { m: CLO, o: 0.6 });
    P(n, Ball, '#cdeee6', s * 13, 21, -5, 8, 10, 1.8, { rot: [0, 0, s * -0.6], m: CLO, o: 0.6 });
  }
  const h = G(n, 0, 30, 3);
  P(h, Ball, '#a9c47e', 0, 0, 0, 14, 12.4, 12, { m: CLO });
  for (const s of [-1, 1]) {
    P(h, Ball, '#3f3444', s * 5.6, 1, 10.6, 2.3, 2.3, 1.2, { o: 0.3, sp: 0.6 });
    P(h, Ball, '#ff9c9c', s * 9, -3, 8.4, 2, 1.3, 1, { o: 0 });
    P(h, Cyl, '#4c5a38', s * 4, 14, 0, 0.8, 4, 0.8, { rot: [0, 0, -s * 0.3], o: 0.3 });
    P(h, Ball, '#ffd25e', s * 5.4, 18.6, 0, 2.4, 2.4, 2.4, { e: 0.6, o: 0.5 });
  }
  P(h, Box, '#6f8a52', 0, 7, 9, 0.5, 4, 0.5, { rot: [-0.6, 0, 0], o: 0 }); // a row of stitches
  P(n, Heart, '#ee8fae', 0, 14, 10.4, 3.4, 3.4, 0.9, { r: 0.5, o: 0.4, m: CLO });
  return n;
};
mk.pz_kite = () => {
  const n = new Node();
  P(n, Ball, '#a79fbb', 0, 4, 0, 8, 5, 7, { m: ST });
  P(n, Cyl, '#8d5f4c', 0, 10, 0, 1.4, 5, 1.4, { o: 0.5 });
  n.line = G(n, 0, 14, 0);
  for (let i = 0; i < 11; i++)
    P(n.line, Ball, '#fff3df', i * 1.5, i * 6.6, i * 0.4, 0.6, 3.6, 0.6, { rot: [0, 0, -0.22], o: 0 });
  const k = (n.kite = G(n.line, 20, 86, 5));
  P(k, Moonlet, '#ffe59a', 0, 0, 0, 19, 19, 3, { e: 0.55, r: 1.4, m: CLO });
  P(k, Star, '#f3a6bd', 7, 1, 1.4, 6, 6, 1.6, { e: 0.4, r: 1, m: CLO });
  n.tail = [0, 1, 2, 3].map((i) =>
    P(k, Ball, ['#9fd8e8', '#f3a6bd', '#c6a5e6', '#ffe08a'][i], 3 + i * 3, -19 - i * 8, 0, 4.4, 2.4, 1.2, {
      o: 0.5,
      m: CLO,
    }),
  );
  shine(k, '#ffe59a', 110, 0.34, 0, 0, 4);
  return n;
};
idle.pz_kite = (n, T) => {
  n.line.r[2] = Math.sin(T * 0.8) * 0.1;
  n.kite.r[2] = Math.sin(T * 1.1 + 1) * 0.16;
  n.tail.forEach((q, i) => (q.p[0] = 3 + i * 3 + Math.sin(T * 2.2 - i * 0.8) * (2 + i * 1.3)));
};
mk.pz_toyboat = () => {
  const n = new Node();
  P(n, Cyl, '#8d6a55', 0, 3, 0, 25, 3.6, 19, { r: 2.4 });
  P(n, Cyl, '#5cc4cb', 0, 5.4, 0, 22, 1.6, 16.4, { r: 1, e: 0.2, sp: 0.5, o: 0.2, m: WAT });
  const b = (n.boat = G(n, 0, 9, 0));
  P(b, Ball, '#e2909f', 0, 0, 0, 13, 5, 6.4, { r: 2 });
  P(b, Box, '#fff0dc', 0, 3.6, 0, 11.4, 1, 5, { r: 1, o: 0.5 });
  P(b, Cyl, '#8d5f4c', 0, 16, 0, 0.9, 13, 0.9, { o: 0.4 });
  P(b, Cone, '#fff6e2', 5, 17, 0, 7.4, 10, 1.4, { o: 0.6, m: CLO });
  P(b, Cone, '#9fd8e8', -4.4, 15, 0, 5, 7.4, 1.4, { o: 0.6, m: CLO });
  P(b, Ball, '#ffe08a', 0, 30, 0, 1.9, 1.9, 1.9, { e: 0.9, o: 0.4 });
  for (const [x, z] of [
    [-16, 7],
    [15, -8],
  ])
    P(n, Cyl, '#6fae7f', x, 7.2, z, 4.4, 0.6, 3.6, { o: 0.4 });
  return n;
};
idle.pz_toyboat = (n, T) => {
  n.boat.p = [Math.sin(T * 0.5) * 3, 9 + Math.sin(T * 1.7) * 0.6, Math.cos(T * 0.5) * 2];
  n.boat.r = [0, Math.sin(T * 0.5) * 0.5, Math.sin(T * 1.4) * 0.09];
};

// ends: which ends of a bridge need posts, 1 for the left, 2 for the right, 3 for both
function legModel(k, v, ends) {
  const n = new Node();
  if (k === 'fence' || k === 'bridge') {
    const w = k === 'fence' ? 4.4 : 3.6,
      c = k === 'fence' ? '#cf9c70' : '#8d6250';
    for (const x of k === 'fence' ? [-19, 19] : [-66, 66].filter((_, i) => ends & (i + 1)))
      for (const z of k === 'fence' ? [0] : [-19, 19]) P(n, Cyl, c, x, -19, z, w, 21, w, { r: 0.6 });
    if (v) tintModel(n, k, v);
  } else {
    // a pile of rock, wider towards the bottom
    P(n, Cyl, LEGS[k], 0, -13, 0, 19.6, 14, 13, { r: 2 });
    P(n, Ball, LEGS[k], -4, -29, 1, 25, 13, 17);
    P(n, Ball, LEGS[k], 13, -34, 5, 15, 9, 11);
  }
  return n;
}
