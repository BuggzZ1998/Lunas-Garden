/* Luna's Garden: game.js (load last, needs all the others)
   Contents: world, journal, saving, farming, tasks, layout, sky events, styles, menus, critters, alchemy, friendship, Cozy Score, story, Build Mode, camera and Luna arrow, input, main loop. */

/* ===== The world: a wide valley with soft forest edges, painted ground, ponds, outcrops and landmarks ===== */
// The three biomes were once side by side. Now a strip of wild land, GAP wide, lies between each two of them:
// a river between the meadow and the marsh, and a rocky ridge between the marsh and the cavern.
// Places in data.js and models.js are still written for the old, narrow valley. spread() moves them to the wide one
// After that the whole valley grew once more: growX() and growY() in engine.js lead from that valley to this one, and wasX() and wasY() back.
// zoneEdges, cutA, cutB, spread and narrow all speak of the valley before it grew. Everything after them speaks of the valley as it is
const WX = 1650,
  WY = 520,
  WRX = 3080,
  WRY = 1790;

// where the meadow and the marsh used to end. They fan out and curve once you leave the old garden
const zoneEdges = (y) => {
  const k = clamp((Math.abs(y - 490) - 400) / 420, 0, 1),
    w = k * (70 * Math.sin(y * 0.006) + 40 * Math.sin(y * 0.013 + 1));
  return [560 - 230 * k + w, 1120 + 250 * k + w * 0.8];
};

// where the meadow ends (bending around the task board) and where the cavern began
const cutA = (y) => {
    const u = clamp((y - 222) / 24, 0, 1) * clamp((456 - y) / 24, 0, 1);
    return zoneEdges(y)[0] + 30 + 120 * u * u * (3 - 2 * u);
  },
  cutB = (y) => zoneEdges(y)[1];

const spread = (x, y) => (x < cutA(y) ? x : x < cutB(y) ? x + GAP : x + GAP * 2),
  // and back again: the whole strip becomes one line
  narrow = (x, y) => {
    const a = cutA(y),
      b = cutB(y);
    if (x < a + GAP) return Math.min(x, a);
    return x < b + GAP * 2 ? Math.min(x - GAP, b) : x - GAP * 2;
  };

// edgeD is 0 at the middle of the valley and 1 at the tree line, which is a rounded, wobbly shape
const edgeD = (x1, y1) => {
  const x = wasX(x1),
    y = wasY(y1),
    u = (narrow(x, y) - 850) / 1760,
    v = (y - 520) / 1400,
    a = Math.atan2(v, u);
  return (
    Math.cbrt(Math.abs(u) ** 3 + Math.abs(v) ** 3) /
    (1 + 0.045 * Math.sin(3 * a + 1) + 0.035 * Math.sin(5 * a + 2.4) + 0.02 * Math.sin(9 * a))
  );
};

// a place written for the old, narrow valley, as it is now
const place = (x, y) => [growX(spread(x, y)), growY(y)],
  // the hidden wood moved west in one piece, together with the tree line
  WOODX = growX(-720) + 720;

CLEAR.x += WOODX;
PLACES.firstflower[0] = CLEAR.x;
for (const q of SECRET) q[0] += WOODX;

// places that were written for the wide valley, before it grew
for (const L of [GLADE, MIRE, PEAK, STAND, AFTER])
  for (const k in L) {
    L[k][0] = Math.round(growX(L[k][0]));
    L[k][1] = Math.round(growY(L[k][1]));
  }
for (const q of GATESTONES) q.at = [Math.round(growX(q.at[0])), Math.round(growY(q.at[1]))];
for (const q of PICKS) q.splice(1, 2, Math.round(growX(q[1])), Math.round(growY(q[2])));
WATCHAT.splice(0, 2, Math.round(growX(WATCHAT[0])), Math.round(growY(WATCHAT[1])));
MARKET.x = Math.round(growX(MARKET.x));

/* The hidden wood, west of the valley: a winding way through the forest to the clearing where Luna woke up.
   It is outside the tree line, so nothing can be built there and nothing else in the game goes there. */
const TRAILW = (() => {
    // a smooth line through the points of SECRET. l is how far along it is
    const P = [];
    for (let i = 0; i < SECRET.length - 1; i++) {
      const [a, b, c, d] = [-1, 0, 1, 2].map((q) => SECRET[clamp(i + q, 0, SECRET.length - 1)]);
      for (let k = 0; k < 6; k++) {
        const t = k / 6;
        P.push(
          [0, 1, 2].map(
            (j) =>
              0.5 *
              (2 * b[j] +
                (c[j] - a[j]) * t +
                (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t +
                (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t),
          ),
        );
      }
    }
    P.push(SECRET.at(-1));
    let l = 0;
    return P.map(([x, y, h], i) => ({
      x,
      y,
      h,
      l: (l += i ? Math.hypot(x - P[i - 1][0], y - P[i - 1][1]) : 0),
    }));
  })(),
  GLADER = 272, // how wide the clearing is
  // how far outside the wood a point is (below 0: inside), the nearest point of its middle line, and how far along that is
  woodNear = (x, y) => {
    const g = Math.hypot(x - CLEAR.x, y - CLEAR.y);
    let m = { d: g - GLADER, x: CLEAR.x, y: CLEAR.y, h: GLADER, l: 0 };
    for (let i = 1; i < TRAILW.length; i++) {
      const a = TRAILW[i - 1],
        b = TRAILW[i],
        u = b.x - a.x,
        v = b.y - a.y,
        t = clamp(((x - a.x) * u + (y - a.y) * v) / (u * u + v * v), 0, 1),
        q = { x: a.x + u * t, y: a.y + v * t, h: a.h + (b.h - a.h) * t, l: a.l + (b.l - a.l) * t };
      q.d = Math.hypot(x - q.x, y - q.y) - q.h;
      if (q.d < m.d) m = q;
    }
    return m;
  },
  woodOut = (x, y) => (x > -560 + WOODX ? 1e9 : woodNear(x, y).d),
  inWood = (p, k = 0.99) => p.x < -560 + WOODX && edgeD(p.x, p.y) > k && woodOut(p.x, p.y) < 40;

// the middle of the river and of the ridge, smoothed and worked out once for every 10 steps
const smoothLine = (f) => {
    const T0 = [...Array(480)].map((_, i) => {
      let s = 0;
      for (let q = -5; q < 6; q++) s += f(-1900 + i * 10 + q * 45);
      return s / 11;
    });
    return (y) => {
      const u = clamp((y + 1900) / 10, 0, 478.99),
        i = u | 0;
      return T0[i] + (T0[i + 1] - T0[i]) * (u - i);
    };
  },
  riverX = smoothLine((y1) => {
    const y = wasY(y1);
    return growX(zoneEdges(y)[0] + GAP * 0.6 + 30 * Math.cos((y - 437) * 0.011));
  }),
  ridgeX = smoothLine((y) => growX(zoneEdges(wasY(y))[1] + GAP * 1.54));

const RIVER = 52; // half the width of the water

const zoneAt = (x, y) => (x < riverX(y) ? 0 : x < ridgeX(y) ? 1 : 2);

// which strip of wild land this is: 1 the river, 2 the ridge, 0 neither. pad shrinks the strip
const wildAt = (x, y, pad = 0) => {
  const o = wasY(y),
    a = cutA(o),
    b = cutB(o) + GAP;
  return x > growX(a) + pad && x < growX(a + GAP) - pad
    ? 1
    : x > growX(b) + pad && x < growX(b + GAP) - pad
      ? 2
      : 0;
};

// open up everything that data.js and models.js placed
for (const l of LAND) {
  l.was = [spread(l.x, l.y), l.y];
  [l.x, l.y] = place(l.x, l.y).map(Math.round);
}
for (const o of DECOR) o.splice(2, 2, ...place(o[2], o[3]).map(Math.round));
for (const k in QUESTS)
  for (const s of QUESTS[k].steps)
    if (s.find) s.find.splice(1, 2, ...place(s.find[1], s.find[2]).map(Math.round));
PATHS.forEach((p, i) => {
  // the long path beside the marsh now follows the foot of the ridge
  const q = p.map(([x, y]) => [i === 8 ? cutB(y) + GAP + 50 : spread(x, y), y]);
  p.length = 0;
  q.forEach((a, j) => {
    const b = q[j + 1];
    if (!b) return p.push(a);
    const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 27));
    for (let k = 0; k < n; k++) p.push([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]);
  });
  for (const a of p) [a[0], a[1]] = [growX(a[0]), growY(a[1])];
});

// the three places where a path crosses the river, and the three where one crosses the ridge
const crossing = (p, line) => {
    for (let i = 1; i < p.length; i++) {
      const [a, b] = [p[i - 1], p[i]],
        u = a[0] - line(a[1]),
        v = b[0] - line(b[1]);
      if (u <= 0 && v > 0) {
        const t = u / (u - v);
        return {
          x: a[0] + (b[0] - a[0]) * t,
          y: a[1] + (b[1] - a[1]) * t,
          rot: (-Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI,
        };
      }
    }
  },
  FORDS = [0, 4, 7].map((i) => crossing(PATHS[i], riverX)),
  PASSES = [0, 4, 7].map((i) => crossing(PATHS[i], ridgeX));

// Every placed object keeps its turn as rot, in degrees from 0 to 360. Missing means 0.
// Gardens from before scroll-wheel turning used r, which counted steps of 22.5 degrees. They are converted when loaded
const RAD = Math.PI / 180,
  STEP22 = 22.5,
  wrap360 = (a) => (((Math.round(a * 2) / 2) % 360) + 360) % 360,
  ang = (o) => (o.rot || 0) * RAD,
  rotOf = (o) =>
    Number.isFinite(o.rot) ? wrap360(o.rot) : wrap360(clamp(Math.floor(Number(o.r)) || 0, 0, 15) * STEP22);

const at = (o, lx, lz) => {
  const c = Math.cos(ang(o)),
    s = Math.sin(ang(o));
  return { x: o.x + c * lx + s * lz, y: o.y - s * lx + c * lz };
};

// filled in from the saved layout, so they follow wherever you move them
const HOME = { x: 160, y: 215, rot: 0, door: { x: 160, y: 312 } },
  OWL = { x: 470, y: 225, rot: 0, door: { x: 470, y: 300 } },
  BOARD = { x: 640, y: 262, rot: 0, door: { x: 640, y: 308 } };

const plotsFor = () =>
  ZONES.flatMap((z, i) =>
    Array.from({ length: 12 }, (_, k) => ({
      x: growX(i * (560 + GAP) + 85 + (k % 4) * 130),
      y: 510 + Math.floor(k / 4) * 118,
      rot: 0,
      z: i,
      c: i,
      s: 0,
      t: 0,
    })),
  );

const PPT = PATHS.flat(),
  pathD = (x, y) => {
    let m = 1e9;
    for (const q of PPT) {
      const d = (q[0] - x) * (q[0] - x) + (q[1] - y) * (q[1] - y);
      if (d < m) m = d;
    }
    return Math.sqrt(m);
  };

const GA = [-3250, -2500, 8900, 5850];

function paintGround() {
  const cw = Math.min(innerWidth < 800 ? 2816 : 4096, gl.getParameter(gl.MAX_TEXTURE_SIZE)),
    k = cw / GA[2],
    c = document.createElement('canvas');
  c.width = cw;
  c.height = Math.round(GA[3] * k);
  const x = c.getContext('2d');
  // soft colour of each area, blended where they meet
  const s = document.createElement('canvas');
  s.width = 220;
  s.height = 200;
  const sx = s.getContext('2d'),
    im = sx.createImageData(220, 200),
    rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)),
    // meadow, marsh, cavern, then the river valley and the ridge
    B = ['#64997f', '#3c8791', '#7a69a6', '#476f7e', '#5a5a7c'].map(rgb),
    land = (x, y) => [zoneAt(x, y), 3, 4][wildAt(x, y, 40)];
  for (let j = 0; j < 200; j++)
    for (let i = 0; i < 220; i++) {
      const px = GA[0] + ((i + 0.5) / 220) * GA[2],
        py = GA[1] + ((j + 0.5) / 200) * GA[3];
      let r = 0,
        g = 0,
        b = 0;
      for (let q = -3; q < 4; q++) {
        const z = B[land(px + q * 42, py)];
        r += z[0] / 7;
        g += z[1] / 7;
        b += z[2] / 7;
      }
      const o = (j * 220 + i) * 4;
      im.data[o] = r;
      im.data[o + 1] = g;
      im.data[o + 2] = b;
      im.data[o + 3] = 255;
    }
  sx.putImageData(im, 0, 0);
  x.imageSmoothingQuality = 'high';
  x.drawImage(s, 0, 0, c.width, c.height);
  x.scale(k, k);
  x.translate(-GA[0], -GA[1]);
  const dabs = {
    0: ['#75a98d', '#598d75', '#84b08e'],
    1: ['#4f9ea2', '#357682', '#459790'],
    2: ['#8a7cba', '#695b97', '#9278bd'],
    3: ['#55828c', '#3a6170', '#5b8a86'],
    4: ['#6d6c90', '#494a6b', '#7a7296'],
  };
  const blob = (a, b, s, h, al) => {
    x.globalAlpha = al;
    x.fillStyle = h;
    x.beginPath();
    x.ellipse(a, b, s, s * sr(0.35, 0.6), sr(-0.3, 0.3), 0, TAU);
    x.fill();
  };
  for (let i = 0; i < 8200; i++) {
    const a = sr(GA[0], GA[0] + GA[2]),
      b = sr(GA[1], GA[1] + GA[3]);
    blob(a, b, sr(14, 72), dabs[land(a + sr(-60, 60), b)][i % 3], sr(0.05, 0.17));
  }
  for (const l of LAND)
    for (let i = 0; i < 9; i++)
      blob(
        l.x + sr(-60, 60),
        l.y + 30 + sr(-40, 40),
        sr(110, 210),
        ['#8fc0a4', '#7fc4bc', '#a59bd0'][zoneAt(l.x, l.y)],
        0.07,
      ); // clearings
  x.lineCap = x.lineJoin = 'round';
  const run = (p, w, c, a) => {
    x.globalAlpha = a;
    x.strokeStyle = c;
    x.lineWidth = w;
    x.beginPath();
    p.forEach((q, i) => (i ? x.lineTo(...q) : x.moveTo(...q)));
    x.stroke();
  };
  // the river bed: damp sand, darker towards the water
  const bed = [...Array(112)].map((_, i) => [riverX(-1700 + i * 41), -1700 + i * 41]);
  for (const [w, col, a] of [
    [250, '#5d7f86', 0.35],
    [190, '#8b9a92', 0.45],
    [150, '#5c7480', 0.8],
  ])
    run(bed, w, col, a);
  for (const [w, col, a] of [
    [66, '#4f5f74', 0.28],
    [56, '#8a6d6e', 0.75],
    [48, '#b08d80', 1],
    [34, '#c4a18e', 0.7],
  ])
    for (const p of PATHS) run(p, w, col, a);
  for (const p of PATHS)
    for (let i = 0; i < p.length * 7; i++) {
      const q = p[sr(0, p.length) | 0],
        a = q[0] + sr(-26, 26),
        b = q[1] + sr(-22, 22);
      x.globalAlpha = sr(0.2, 0.5);
      x.fillStyle = i % 2 ? '#d9b9a2' : '#94756f';
      x.beginPath();
      x.ellipse(a, b, sr(2, 7), sr(1.4, 3.5), 0, 0, TAU);
      x.fill();
    }
  // softer, paler grass in the hidden wood
  for (let i = 0; i < 90; i++) {
    const q = TRAILW[i % TRAILW.length],
      w = i % 3 ? q : CLEAR,
      R = i % 3 ? q.h : GLADER * 0.8;
    x.globalAlpha = 0.09;
    x.fillStyle = i % 2 ? '#9ac9b4' : '#8fb4b4';
    x.beginPath();
    x.ellipse(
      w.x + (hz(i, 41) - 0.5) * 2 * R,
      w.y + (hz(i, 42) - 0.5) * 2 * R,
      50 + hz(i, 43) * 60,
      28 + hz(i, 44) * 30,
      0,
      0,
      TAU,
    );
    x.fill();
  }
  x.globalAlpha = 1;
  setGround(c, GA);
}

paintGround();

// what an object is. Beds have no k: w marks a pond bed, g one of the four in the greenhouse, and st a stone bed
const kindOf = (o) => o.k || (o.w ? 'pond' : o.g ? 'glassbed' : o.st ? 'stonebed' : 'bed'),
  isBed = (k) => k === 'bed' || k === 'stonebed'; // a bed you can place yourself

const foot = (o, k = kindOf(o)) => {
  const [cx, cz, w, d] = KIND[k].f,
    q = o.sc && !KIND[k].fix ? o.sc : 1,
    c = at(o, cx * q, cz * q);
  return { x: c.x, y: c.y, a: ang(o), w: w * q, d: d * q, R: Math.hypot(w, d) * q };
};

const local = (b, x, y) => {
  const c = Math.cos(b.a),
    s = Math.sin(b.a),
    dx = x - b.x,
    dy = y - b.y;
  return [c * dx - s * dy, s * dx + c * dy];
};

function overlap(a, b) {
  const dx = b.x - a.x,
    dy = b.y - a.y;
  if (Math.hypot(dx, dy) > a.R + b.R) return false;
  for (const [p, q] of [
    [a, b],
    [b, a],
  ]) {
    const c = Math.cos(p.a),
      s = Math.sin(p.a),
      k = Math.abs(Math.cos(q.a - p.a)),
      l = Math.abs(Math.sin(q.a - p.a));
    if (
      Math.abs(c * dx - s * dy) > p.w + q.w * k + q.d * l - 1.5 ||
      Math.abs(s * dx + c * dy) > p.d + q.w * l + q.d * k - 1.5
    )
      return false;
  }
  return true;
}

// --- nature that stays put: ponds, crystal outcrops, rocks and landmarks ---
const NATURE = [],
  // x1: across, if it is already known. was: where it stood before the valley grew
  nat = (k, x0, y0, r, s, w, d, n, x1, was) => {
    const [x, y] = x1 === undefined ? place(x0, y0) : [x1, y0];
    NATURE.push({ k, s, r, n, x, y, a: r, w: w * s, d: d * s, R: Math.hypot(w, d) * s });
    if (was || x1 === undefined) NATURE.at(-1).was = was || [spread(x0, y0), y0];
  };

for (const [x, y, s] of [
  [730, 180, 1],
  [1015, 350, 1],
  [-240, 640, 1.3],
  [90, -300, 1.15],
  [980, -250, 1.35],
  [420, 960, 1.2],
  [1290, 1010, 1.25],
  [1900, -110, 1],
])
  nat('pool', x, y, 0, s, 66, 41, 'the pond');

for (const [x, y, r, s] of [
  [1200, 170, 0.4, 1],
  [1420, 190, -0.4, 1],
  [1560, 180, 0.9, 1],
  [1470, 345, 0.2, 1],
  [1244, 330, 1.2, 1],
  [1840, 150, 0, 1.5],
  [1990, 240, 0.6, 1.1],
  [2280, 60, 0.3, 1.7],
  [1560, -150, 1, 1.4],
  [1330, -260, 0.2, 1.1],
  [2020, -560, 0.5, 1.5],
  [1640, 960, 0.2, 1.6],
  [1900, 700, 0.8, 1.3],
  [2330, 840, 0.4, 1.5],
  [1560, 1480, 0.7, 1.4],
])
  nat('crystals', x, y, r, s, 32, 21, 'the crystals');

for (const [x, y, r, s] of [
  [-700, 330, 0, 1.5],
  [-210, 60, 0.5, 1.1],
  [-600, 760, 1, 1.4],
  [-130, 900, 0.3, 1.2],
  [-300, -300, 0.8, 1.4],
  [240, 1420, 0.2, 1.3],
  [330, -240, 0.6, 1],
  [620, 1010, 0.1, 1.1],
  [1130, -60, 0.9, 1],
  [1000, 1130, 0, 1],
  [-560, 1130, 0.4, 1.3],
  [1180, -760, 0.4, 1.3],
])
  nat('rocks', x, y, r, s, 36, 24, 'the rocks');

for (const l of LAND) nat(l.k, 0, l.y, 0, 1, l.hw, l.hd, l.n, l.x, l.was);

// the river, as a chain of short pieces that Luna cannot walk through, except on a bridge
for (let y = -1360; y < 2480; y += 60) {
  const a = Math.atan2(riverX(y + 30) - riverX(y - 30), 60);
  nat('river', 0, y, a, 1, RIVER / 0.9, 40, 'the river', riverX(y));
}

// the ridge: a wall of tall rocks with a pass at each path. Rocks just south of a pass are low, so they never hide it
let ridgeN = 0;

const crag = (y, x, i, low) => {
  nat('crag', 0, y, (hz(i, 3) - 0.5) * 0.5, low ? 0.82 : 1 + hz(i, 5) * 0.22, 70, 54, 'the ridge', x);
  NATURE.at(-1).arg = { k: low ? 0.42 : 0.85 + hz(i, 9) * 0.4, v: ridgeN++ };
};

// rocks at even steps between one pass and the next, so there is never a hole to squeeze through
{
  const ys = PASSES.map((p) => p.y).sort((a, b) => a - b),
    ends = [-1670, ...ys.flatMap((y) => [y - 246, y + 246]), 2850];
  for (let k = 0, i = 0; k < ends.length; k += 2) {
    const a = ends[k],
      b = ends[k + 1],
      n = Math.ceil((b - a) / 80);
    for (let q = 1; q < n; q++, i++) {
      const y = a + ((b - a) * q) / n;
      if (edgeD(ridgeX(y), y) > 1.06) continue;
      const low = k > 0 && y - a < 90;
      crag(y, ridgeX(y) + (hz(i, 7) - 0.5) * 30, i, low);
    }
  }
}

// Crystal pillars on each side of every pass, straight across the path, with the ridge starting right behind them
PASSES.forEach((p, i) => {
  for (const s of [-1, 1]) {
    nat('gatepost', 0, p.y + s * 94, 0, 1, 26, 22, 'the crystal gate', ridgeX(p.y));
    NATURE.at(-1).arg = s > 0 ? 0.72 : 1; // the near one is shorter, so it never hides Luna
    crag(p.y + s * 166, ridgeX(p.y), 40 + i * 2 + (s > 0), s > 0);
    crag(p.y + s * 246, ridgeX(p.y + s * 246), 50 + i * 2 + (s > 0), s > 0);
  }
});

// trees that belong to the wild land
for (let i = 0; i < 44; i++) {
  const y = -1090 + i * 78 + hz(i, 2) * 40,
    wet = i % 2 < 1,
    side = i % 4 < 2 ? -1 : 1,
    x = wet ? riverX(y) + side * (112 + hz(i, 4) * 40) : ridgeX(y) + side * (128 + hz(i, 4) * 50),
    b = { x, y, a: 0, w: 30, d: 26, R: 40 };
  if (edgeD(x, y) > 1 || pathD(x, y) < 95 || !wildAt(x, y, 24) || NATURE.some((n) => overlap(n, b))) continue;
  if (Math.abs(x - MARKET.x - 40) < 190 && y > MARKET.y - 190 && y < MARKET.y + 330) continue; // the market needs a clear view
  if (Math.abs(x - riverX(MILL.y) - 128) < 150 && y > MILL.y - 200 && y < MILL.y + 300) continue; // and so do the mill
  if (Math.abs(x - riverX(BOAT.y) - 112) < 140 && y > BOAT.y - 170 && y < BOAT.y + 260) continue; // and the boathouse
  nat(wet ? 'willow' : 'pine', 0, y, 0, 0.95 + hz(i, 6) * 0.3, 13, 13, 'a wild tree', x);
}

// --- the layout a new garden starts with. You can move all of it in Build Mode ---
const LAYOUT = [
  { k: 'home', x: 160, y: 215, rot: 0 },
  { k: 'stall', x: 470, y: 225, rot: 0 },
  { k: 'board', x: 640, y: 262, rot: 0 },
];

{
  const put = (k, x, y, r = 0, sc) =>
    LAYOUT.push(
      sc
        ? {
            k,
            x: Math.round(place(x, y)[0]),
            y: Math.round(place(x, y)[1]),
            rot: r * STEP22,
            sc: Math.round(sc * 100) / 100,
          }
        : { k, x: Math.round(place(x, y)[0]), y: Math.round(place(x, y)[1]), rot: r * STEP22 },
    );
  for (let i = 0; i < 11; i++) if (i !== 6 && i !== 7) put('fence', 62 + i * 41, 462);
  for (const [x, y] of [
    [160, 322],
    [176, 358],
    [204, 391],
    [470, 322],
    [466, 360],
    [640, 332],
    [638, 372],
  ])
    put('stone', x, y);
  for (const [x, y] of [
    [60, 400],
    [560, 350],
    [904, 385],
    [1190, 392],
    [1540, 392],
    [-250, 418],
    [-400, 560],
    [330, 1130],
    [1180, 1150],
    [-90, -510],
    [960, -420],
    [1800, 430],
    [2170, 250],
    [1700, 1140],
  ])
    put('post', x, y);
  const beds = plotsFor().map((p) => foot(p)),
    deco = DECOR.map(([k, , x, y, r]) => foot({ k, x, y, rot: r * STEP22 })),
    tree = (x, y, gap) => {
      const z = zoneAt(x, y),
        k = ['tree', 'willow', 'pine'][z],
        o = {
          k,
          x: Math.round(x),
          y: Math.round(y),
          rot: (sr(0, 16) | 0) * STEP22,
          sc: Math.round(sr(0.9, 1.25) * 100) / 100,
        },
        b = foot(o);
      b.w += gap;
      b.d += gap;
      b.R += gap * 1.5;
      if (
        edgeD(x, y) > 0.93 ||
        wildAt(x, y) ||
        pathD(x, y) < 58 ||
        [...beds, ...deco, ...NATURE].some((q) => overlap(q, b)) ||
        LAYOUT.some((q) => overlap(foot(q), b))
      )
        return;
      LAYOUT.push(o);
    };
  for (let i = 0; i < 19; i++) tree(place(-70 + i * 98, 34)[0] + sr(-14, 14), 34 + sr(-16, 16), 6);
  for (let c = 0; c < 92; c++) {
    const a = c * 2.399,
      q = 0.24 + 0.7 * Math.sqrt((c + 0.5) / 92),
      cx = WX + Math.cos(a) * q * WRX * 0.95,
      cy = WY + Math.sin(a) * q * WRY * 0.95,
      n = 3 + (sr(0, 4) | 0);
    if (wasX(cx) > -130 && wasX(cx) < 1720 + GAP * 2 && cy > 70 && cy < 900) continue;
    for (let i = 0; i < n; i++) tree(cx + sr(-95, 95), cy + sr(-75, 75), 12);
  }
}

// --- scenery that is never moved ---
const world = [],
  still = (k, x, z, ry = 0, s = 1, arg) => {
    lowPoly = true;
    const n = mk[k](arg);
    lowPoly = false;
    n.p = [x, 0, z];
    n.r[1] = ry;
    n.s = [s, s, s];
    n.still = true;
    n.wide = 130 * s;
    world.push(n);
    return n;
  };

let rockN = 0;

for (const n of NATURE) {
  if (n.k === 'river') continue;
  // no two outcrops near each other share a shape
  const q = still(n.k, n.x, n.y, n.r, n.s, n.k === 'rocks' ? rockN++ : n.arg);
  if (LAND.some((l) => l.k === n.k)) q.wide = 330;
}

// things that live in the river. The water itself is part of the ground, see showTiles()
{
  for (let i = 0; i < 33; i++) {
    const y = -1250 + i * 112 + hz(i, 1) * 60,
      s = i % 2 ? 1 : -1;
    if (FORDS.some((f) => Math.abs(f.y - y) < 70)) continue;
    if (i % 3) still('lilies', riverX(y) + s * 27, y, i * 1.9, 0.8 + hz(i, 2) * 0.4);
    else still('rocks', riverX(y) + s * (RIVER + 6), y, i, 0.42 + hz(i, 3) * 0.2, i / 3);
  }
}

let gateArch = null; // the floating crystals over the main pass

// bridges over the river, with a lantern at each end. They cannot be moved
const FIXED = FORDS.map((f) => {
    const n = still('bridge', f.x, f.y, f.rot * RAD);
    n.s = [1.22, 1.12, 1.45];
    n.wide = 170;
    return { x: f.x, y: f.y, a: f.rot * RAD, w: 74 * 1.22, d: 20 * 1.45, R: 95, h: 1.12 };
  }),
  WILDLAMPS = [];

for (const f of FORDS)
  for (const s of [-1, 1]) {
    const c = at(f, s * 112, -48),
      n = still('post', c.x, c.y, s > 0 ? Math.PI : 0);
    n.wide = 130;
    WILDLAMPS.push([c.x - s * 21, 42, c.y + 8, 210, [1, 0.61, 0.29], 0.9]);
  }

PASSES.forEach((p, i) => {
  if (!i) {
    gateArch = still('gatearch', ridgeX(p.y), p.y, 0);
    gateArch.wide = 190;
  }
  WILDLAMPS.push([ridgeX(p.y), 70, p.y, i ? 230 : 330, [0.72, 0.5, 1], i ? 0.8 : 1.1]);
});

// the forest edge: loose, uneven rows of trees and rocks that melt into the mist
const MIST = [],
  HIDERS = []; // the trees around the hidden way. They fade while Luna is among them, and never before that

for (let row = 0; row < 4; row++) {
  const n = [158, 146, 128, 113][row];
  for (let i = 0; i < n; i++) {
    const a = ((i + (row % 2) * 0.5 + sr(-0.28, 0.28)) / n) * TAU;
    let r = 1;
    for (let q = 0; q < 22; q++) {
      const d = edgeD(WX + Math.cos(a) * r * WRX, WY + Math.sin(a) * r * WRY);
      r *= (1.02 + row * 0.075 + sr(-0.004, 0.004)) / d;
    }
    r += sr(-0.018, 0.022);
    const x = WX + Math.cos(a) * r * WRX,
      y = WY + Math.sin(a) * r * WRY;
    if (row === 0 && i % 9 === 4) {
      const s = sr(1.3, 2);
      if (woodOut(x, y) > 55) still('rocks', x, y, a, s, i);
      continue;
    }
    const t = sr(0, 6),
      s = sr(1, 1.45) + row * 0.06;
    const n1 = still(['tree', 'willow', 'pine'][zoneAt(x, y)], x, y, t, s);
    if (woodOut(x, y) < 260) HIDERS.push(n1);
    if (row === 1 && i % 2) MIST.push([x, y, sr(0, TAU)]);
  }
}

// The way into the hidden wood is closed off with trees like every other part of the edge. Luna can push through them
for (let j = 0; j < 8; j++)
  for (let i = 0; i < 11; i++) {
    const n = j * 11 + i,
      x = WOODX - 1370 + i * 58 + (hz(n, 51) - 0.5) * 34,
      y = 790 + j * 50 + (hz(n, 52) - 0.5) * 34,
      d = edgeD(x, y);
    if (d < 1.018 || woodOut(x, y) > 50 || HIDERS.some((q) => Math.hypot(q.p[0] - x, q.p[2] - y) < 66))
      continue;
    HIDERS.push(still('tree', x, y, hz(n, 53) * 6, 1.05 + hz(n, 54) * 0.4));
  }

// the trees and plants of the hidden wood. They are only drawn while Luna is in there
const WOODS = [],
  WMIST = [];

for (let j = 0; j < 17; j++)
  for (let i = 0; i < 22; i++) {
    const n = j * 22 + i,
      x = WOODX - 2330 + i * 76 + (hz(n, 21) - 0.5) * 58,
      y = 60 + j * 78 + (hz(n, 22) - 0.5) * 58,
      d = woodOut(x, y);
    if (edgeD(x, y) < 1.27 || d < 30 || d > 430) continue;
    // whatever stands just south of the way is low, so it never hides Luna
    const low = d < 52 || [50, 90, 130, 165].some((q) => woodOut(x, y - q) < 0),
      k = low ? ['bush', 'mossbush', 'bush'][n % 3] : n % 9 === 4 ? 'pine' : n % 4 === 1 ? 'willow' : 'tree';
    if (HIDERS.some((q) => Math.hypot(q.p[0] - x, q.p[2] - y) < 50)) continue;
    const t = still(k, x, y, hz(n, 23) * 6, (low ? 0.8 : 1.05) + hz(n, 24) * 0.4);
    WOODS.push(t);
    if (d < 260) HIDERS.push(t);
  }

for (let i = 0; i < 150; i++) {
  const q = TRAILW[i % TRAILW.length],
    home = i % 3 === 0,
    R = home ? GLADER : q.h * 1.3,
    a = hz(i, 25) * TAU,
    s = Math.sqrt(hz(i, 26)) * R,
    x = (home ? CLEAR : q).x + Math.cos(a) * s,
    y = (home ? CLEAR : q).y + Math.sin(a) * s;
  if (edgeD(x, y) < 1.05 || (home && s < 60)) continue;
  const k = i % 11 === 5 ? 'mushroom' : i % 7 === 3 ? 'flower' : 'grass';
  WOODS.push(
    still(
      k,
      x,
      y,
      0,
      0.75 + hz(i, 27) * 0.5,
      k === 'grass' ? '#8cc0a0' : k === 'flower' ? ZONES[0].fl[i % 3] : undefined,
    ),
  );
}
TRAILW.forEach((q, i) => i % 3 === 1 && WMIST.push([q.x, q.y, i]));
for (let i = 0; i < 7; i++)
  WMIST.push([CLEAR.x + Math.cos(i * 0.9) * 300, CLEAR.y + Math.sin(i * 0.9) * 270, i]);

// grass, flowers, reeds and mushrooms. They tuck themselves away under anything you build
const tufts = [],
  tuft = (k, x, y, s, arg) =>
    tufts.push({ n: still(k, x, y, 0, s, arg), k, x, y, thin: k === 'grass' || k === 'reeds' });

for (const [k, x, y] of [
  ['reeds', 648, 165],
  ['reeds', 815, 205],
  ['reeds', 930, 330],
  ['reeds', 1090, 375],
  ['reeds', 1088, 190],
  ['mushroom', 30, 350],
  ['mushroom', 370, 130],
  ['mushroom', 560, 170],
  ['mushroom', 830, 140],
])
  tuft(k, ...place(x, y), 1);

for (const n of NATURE)
  if (n.k === 'pool')
    for (let i = 0; i < 4; i++) {
      const a = i * 1.7 + n.x;
      tuft('reeds', n.x + Math.cos(a) * n.w * 1.25, n.y + Math.sin(a) * n.d * 1.3, sr(0.9, 1.2));
    }

// reeds along the river
for (let i = 0; i < 95; i++) {
  const y = -1200 + i * 37 + hz(i, 12) * 20,
    x = riverX(y) + (i % 2 ? 1 : -1) * (RIVER + 12 + hz(i, 13) * 26);
  if (pathD(x, y) > 62) tuft(i % 7 === 3 ? 'mushroom' : 'reeds', x, y, 0.8 + hz(i, 14) * 0.5);
}

for (let i = 0, t = 0; i < 3500 && t < 16000; t++) {
  const x = sr(WX - WRX, WX + WRX),
    z = sr(WY - WRY, WY + WRY);
  if (
    edgeD(x, z) > 1.03 ||
    pathD(x, z) < 34 ||
    NATURE.some(
      (n) => Math.hypot(n.x - x, n.y - z) < n.R && Math.abs(n.x - x) < n.w + 8 && Math.abs(n.y - z) < n.d + 8,
    )
  )
    continue;
  const q = zoneAt(x, z);
  // the ridge is bare rock, with a little grass
  if (wildAt(x, z, 60) === 2 && i % 3) {
    i++;
    continue;
  }
  if (i % 6 === 5) tuft('flower', x, z, sr(0.8, 1.1), ZONES[q].fl[i % 3]);
  else if (i % 37 === 7) tuft('mushroom', x, z, sr(0.8, 1.3));
  else tuft('grass', x, z, sr(0.75, 1.3), i % 2 ? ZONES[q].leaf : ['#8cc0a0', '#74c9b8', '#a59ad8'][q]);
  i++;
}

// living things and buildings that change
const house = mk.cottage();

house.wide = 240;

const shed = G(house, 148, 0, 8); // clear of the cottage's roof

shed.k = [mk.shed()];

shed.s = [0.86, 0.86, 0.86];

const dome = G(house, -52, 112, 18, [0, 0, 0.3]);

dome.k = [mk.dome()];

dome.s = [0.95, 0.95, 0.95];

const pile = G(house, -118, 0, 38);

pile.k = [mk.woodpile()];

pile.s = [0.72, 0.72, 0.72];

const cat = mk.cat();

cat.s = [1.15, 1.15, 1.15];

const stall = mk.stall();

stall.still = true;

stall.wide = 160;

const owl = mk.owl();

owl.s = [0.95, 0.95, 0.95];

// the friends who stand on the ground. settleNode puts them beside their own object
const crew = {};

for (const w of Object.keys(SPOTS)) {
  crew[w] = mk[w]();
  crew[w].on = false;
  crew[w].wide = 130;
  crew[w].turn = 0;
}

const board = mk.board();

board.still = true;

const luna = mk.luna(),
  fly3 = mk.fly();

fly3.s = [0.8, 0.8, 0.8];

world.push(...Object.values(crew));

world.push(house, cat, stall, owl, board, luna, fly3);
for (const n of [house, stall, board]) tagSeason(n, 4);

/* ===== Garden Journal: crop log, Nightcrew memories and milestone stamps ===== */
// S.jr: h harvests per crop, chat talks with [Hoots, Nimbus, Pip], dust ever earned, moved buildings, full moon bursts, best combo,
// mem and st unlocked memory and stamp numbers, nw new things not yet looked at in each tab
const MOVED = ['home', 'stall', 'board']; // moving one of these counts for a stamp and a memory

const freshJr = () => ({
  h: CROPS.map(() => 0),
  chat: FRIENDS.map(() => 0),
  dust: 0,
  moved: 0,
  full: 0,
  combo: 0,
  frag: 0,
  sky: [0, 0, 0, 0],
  mem: [],
  st: [],
  nw: [0, 0, 0],
});

const up3 = () => S.up.filter((u) => u).length,
  grown = () => CROPS.filter((c, i) => known(i)).length,
  known = (i) => S.jr.h[i] > 0 || (i >= FIRST_HYB && S.hyb[i - FIRST_HYB] > 0);

function tidyJr(v, g) {
  const n = (x, hi) => {
      x = Math.floor(Number(x));
      return x > 0 ? Math.min(x, hi) : 0;
    },
    A = (x) => (Array.isArray(x) ? x : []),
    j = freshJr(),
    pickN = (l, m) => [...new Set(A(l).filter((i) => Number.isInteger(i) && i >= 0 && i < m))];
  const o =
    v && typeof v === 'object'
      ? v
      : { dust: g.dust + [30, 120, 350].reduce((a, c, i) => a + (g.up[i] ? c : 0), 0) };
  j.h = j.h.map((_, i) => n(A(o.h)[i], 1e7));
  j.chat = j.chat.map((_, i) => n(A(o.chat)[i], 1e6));
  j.sky = j.sky.map((_, i) => n(A(o.sky)[i], 1e6));
  for (const k of ['dust', 'moved', 'full', 'combo', 'frag']) j[k] = n(o[k], 1e9);
  j.mem = pickN(o.mem, MEM.length);
  j.st = pickN(o.st, STAMPS.length);
  j.nw = j.nw.map((_, i) => n(A(o.nw)[i], 99));
  if (
    !j.moved &&
    g.objs.some(
      (q) =>
        MOVED.includes(q.k) &&
        KIND[q.k].fix &&
        !LAYOUT.some((l) => l.k === q.k && l.x === q.x && l.y === q.y && l.rot === q.rot),
    )
  )
    j.moved = 1;
  return j;
}

const earn = (n) => {
  S.dust += n;
  S.jr.dust += n;
};

// runs twice a second: adds anything newly earned, one at a time so each gets its moment
let jrT = 0,
  jTab = 0;

function checkJournal(dt) {
  if ((jrT -= dt) > 0) return;
  jrT = 0.5;
  const j = S.jr,
    m = MEM.map((_, i) => i).filter((i) => !j.mem.includes(i) && MEM[i][3]()),
    s = STAMPS.map((_, i) => i).filter((i) => !j.st.includes(i) && (([a, b]) => a >= b)(STAMPS[i][3]()));
  if (!m.length && !s.length) return;
  if (m.length + s.length > 3) {
    j.mem.push(...m);
    j.st.push(...s);
    j.nw[1] += m.length;
    j.nw[2] += s.length;
    say(m.length + s.length + ' new pages in your Garden Journal!');
    msgT = 4;
    sfx.chime();
    save(true);
    return;
  }
  if (msgT > 0.6 || open) return;
  if (s.length) {
    j.st.push(s[0]);
    j.nw[2]++;
    say('New stamp: ' + STAMPS[s[0]][1] + '! See it in your journal.');
    pop(S.x, 112, S.y, 'New stamp!', '#ffd0dc', 1.05);
    sfx.big();
  } else {
    const q = MEM[m[0]];
    j.mem.push(m[0]);
    j.nw[1]++;
    say('New memory from ' + CAST[q[0]].n + ': ' + q[1] + '.');
    sfx.chime();
  }
  msgT = 4;
  save(true);
}

function journal(b) {
  const T = ['Crop Log', 'Nightcrew Memories', 'Milestone Stamps', 'Pip’s Tips'],
    j = S.jr;
  b.append(el('h2', 'jh', 'Garden Journal'));
  const bar = el('div', 'tabs');
  bar.setAttribute('role', 'tablist');
  T.forEach((t, i) => {
    const q = el('button', 'tab' + (i === jTab ? ' on' : ''), t);
    q.type = 'button';
    q.id = 'tab' + i;
    q.setAttribute('role', 'tab');
    q.setAttribute('aria-selected', i === jTab);
    q.tabIndex = i === jTab ? 0 : -1;
    if (j.nw[i] && i !== jTab) q.append(el('i', 'dot', j.nw[i]));
    const go = (k) => {
      jTab = k;
      sfx.tap();
      $('shop').scrollTop = 0;
      panel('journal');
      $('tab' + k).focus();
    };
    q.onclick = () => go(i);
    q.onkeydown = (e) => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? 2 : 0;
      if (d) {
        e.preventDefault();
        go((i + (d === 2 ? T.length - 1 : d)) % T.length);
      }
    };
    bar.append(q);
  });
  b.append(bar);
  if (jTab < 3) j.nw[jTab] = 0;
  const page = el('div', 'page');
  page.setAttribute('role', 'tabpanel');
  page.setAttribute('aria-labelledby', 'tab' + jTab);
  b.append(page);
  if (jTab === 3) {
    tipsPage(page);
    return;
  }
  if (jTab === 0) {
    page.append(
      el('p', 'sub', 'Discovered ' + grown() + ' of ' + CROPS.length + '. Harvest a crop once to log it.'),
    );
    const G2 = el('div', 'jgrid');
    CROPS.forEach((c, i) => {
      const k = known(i),
        d = el('div', 'jc' + (k ? '' : ' secret'));
      d.append(icon('crop' + i), el('b', '', k ? c.n : '???'));
      if (k)
        d.append(
          el('span', 'big', S.jr.h[i] + ' harvested'),
          el('span', '', c.give + ' Glow Dust' + (c.coins ? ', ' + c.coins + ' Moon Coins' : '')),
          el(
            'span',
            'dim',
            c.mix
              ? CROPS[c.mix[0]].n + ' + ' + CROPS[c.mix[1]].n
              : c.moon === undefined
                ? ZONES[c.z].n
                : PHASES[c.moon] + ', double when full',
          ),
        );
      else
        d.append(
          el(
            'span',
            'dim',
            c.mix
              ? c.hint
              : c.moon === undefined
                ? 'Something glows in the ' + ZONES[c.z].n + '.'
                : 'Hoots only has this seed under a ' + PHASES[c.moon] + '.',
          ),
        );
      G2.append(d);
    });
    page.append(G2);
  }
  if (jTab === 1) {
    page.append(
      el(
        'p',
        'sub',
        j.mem.length +
          ' of ' +
          MEM.filter((q) => here(FRIENDS.indexOf(q[0]))).length +
          ' memories collected.',
      ),
    );
    for (const w of FRIENDS) {
      if (!here(FRIENDS.indexOf(w))) continue;
      const h = el('div', 'jwho'),
        c = el('canvas');
      c.width = c.height = 128;
      c.setAttribute('aria-hidden', 'true');
      portrait(c, w, 'happy', false);
      const who = el('div');
      who.append(el('h3', '', CAST[w].n), el('small', 'role', CAST[w].t));
      h.append(c, who);
      page.append(h);
      MEM.forEach((m, i) => {
        if (m[0] !== w) return;
        const k = j.mem.includes(i),
          d = el('div', 'note1' + (k ? '' : ' shut'));
        d.append(
          el('b', '', k ? m[1] : 'A memory yet to come'),
          el('p', '', k ? m[4] : m[2] + ' to unlock.'),
        );
        page.append(d);
      });
    }
    keepShelf(page);
  }
  if (jTab === 2) {
    page.append(el('p', 'sub', j.st.length + ' of ' + STAMPS.length + ' stamps collected.'));
    const G2 = el('div', 'jgrid');
    STAMPS.forEach(([k, n, t, f], i) => {
      const on = j.st.includes(i),
        [a, z] = f(),
        d = el('div', 'jc st' + (on ? ' on' : '')),
        r = el('div', 'seal');
      r.append(icon(k));
      d.append(r, el('b', '', n), el('span', 'dim', t));
      if (!on && z > 1) {
        const q = el('div', 'bar'),
          x = el('i');
        x.style.width = Math.min(100, (a / z) * 100) + '%';
        q.append(x);
        d.append(q, el('span', '', Math.min(a, z) + ' of ' + z));
      }
      G2.append(d);
    });
    page.append(G2);
  }
}

/* ===== Your garden: saving, farming, moon phases and Nightly Tasks ===== */

/* ===== The story: Restoring the Great Lantern. Mist walls, Waylights, Moonshards, the Beacon and the festival ===== */
const zoneOpen = (z, s = S) => !!s.unlockedZones[ZKEY[z]],
  // the area a place counts as while some of the valley is still hidden
  openZone = (x, y, s = S) => {
    let z = zoneAt(x, y);
    while (z && !zoneOpen(z, s)) z--;
    return z;
  };

// where each wall of mist stands: on the near side of the river, and of the ridge
const fogX = (z, y) => growX(z === 2 ? cutB(wasY(y)) + GAP + 130 : cutA(wasY(y)) + 90),
  FOGPAD = 26,
  wallAt = (x, y, s = S) => {
    for (const z of [1, 2]) if (!zoneOpen(z, s) && x > fogX(z, y) - FOGPAD) return z;
    return 0;
  },
  fogged = (x, y, s = S) => wallAt(x, y, s) > 0;

const WAY = [
  null,
  { x: growX(738), y: 386, d: { x: growX(750), y: 425 } },
  { x: growX(1744), y: 392, d: { x: growX(1754), y: 432 } },
];

// floating beds: two to a pond, one for Moonflowers and one for Glowcaps
const POND = [
  [1015, 350, 25, 15],
  [980, -250, 33, 21],
  [730, 180, 25, 15],
  [860, 1480, 40, 72],
]
  .map(([x, y, dx, dy]) => [...place(x, y).map(Math.round), dx, dy])
  .flatMap(([x, y, dx, dy]) => [
    { x: x - dx, y: y + dy },
    { x: x + dx, y: y + dy },
  ]);

const PONDX = place(1015, 350)[0]; // the pond where the first beds are set out

const pondBed = (i) => ({ x: POND[i].x, y: POND[i].y, rot: 0, z: i % 2, c: i % 2, s: 0, t: 0, w: i + 1 });

// one Moonshard beside every outcrop in the Cavern
const SHARDS = NATURE.filter((n) => n.k === 'crystals' && zoneAt(n.x, n.y) === 2).map((n) => ({
  x: n.x + n.w * 0.25,
  y: n.y + n.R * 0.78 + 13,
}));

const shardUp = (i) => zoneOpen(2) && S.act > 2 && !(S.sh[i] > 0);

const freshStory = () => ({
  act: 1,
  storyStep: 0,
  unlockedZones: { meadow: true, marsh: false, cavern: false },
  shown: 0, // the last act whose opening words were read
  stall: 0,
  pond: 0,
  shards: 0,
  shardAll: 0,
  sh: SHARDS.map(() => 0),
  ess: [0, 0, 0],
  bloom: 0,
  beacon: [0, 0, 0],
  fest: 0,
  sc: { plant: 0, build: 0, pond: 0 },
  tiles: '', // the ground you painted. See packTiles
  world: 3, // 2 was the wide valley, with wild land between the biomes. 3 is the same valley after it grew
  glassSeen: 0, // 1 once Luna has stepped into the Moonlight Greenhouse
});

let awake = false; // true once a garden is loaded, and S and its painted water can be asked about

// a free place for something new, as near to a chosen point as possible
// edge: how close to the trees around the valley it may be
function freeSpot(g, k, cx, cy, ok = (o) => o.x < 480, edge = 0.85) {
  const F = [...g.objs.map((o) => foot(o)), ...g.plots.map((o) => foot(o)), ...NATURE];
  for (let i = 0; i < 900; i++) {
    const a = i * 2.399,
      r = 11 * Math.sqrt(i),
      o = { k, x: Math.round(cx + Math.cos(a) * r), y: Math.round(cy + Math.sin(a) * r), rot: 0 },
      f = foot(o);
    f.w += 14;
    f.d += 14;
    f.R += 20;
    if (
      ok(o) &&
      !(awake && g === S && (wetUnder(f) || doorstep(o, foot(o)))) &&
      !wildAt(o.x, o.y, -40) &&
      edgeD(o.x, o.y) < edge &&
      pathD(o.x, o.y) > f.d + 6 &&
      !F.some((b) => overlap(f, b))
    )
      return o;
  }
  return { k, x: cx, y: cy, rot: 0 };
}

const beaconSpot = (g) => freeSpot(g, 'beacon', growX(-75), 585);

/* ===== The glade: what Luna has brought back to life in Act 1 =====
   lit: the three old lanterns, post and well: mended or not, lamp: the Meadow Lantern, wishes: how many so far,
   read: letters by their place in LETTERS, wait: the one in the postbox or -1, mailAt and wishAt: the night of the last one,
   spark: the night that gives more dust, hush: Pip's quiet moments that have been seen */
const freshGlade = () => ({
  lit: [0, 0, 0],
  post: 0,
  well: 0,
  lamp: 0,
  wishes: 0,
  read: [],
  wait: -1,
  mailAt: -1,
  wishAt: -1,
  spark: -1,
  hush: [0, 0, 0, 0, 0, 0],
});

function tidyGlade(v, g) {
  const q = v.glade,
    out = freshGlade(),
    now = Math.floor(g.moon / PHASE_T),
    bit = (x) => (x ? 1 : 0),
    int = (x, lo, hi) => (Number.isInteger(x) ? clamp(x, lo, hi) : lo);
  if (q && typeof q === 'object') {
    out.lit = out.lit.map((_, i) => bit(q.lit?.[i]));
    for (const k of ['post', 'well', 'lamp']) out[k] = bit(q[k]);
    out.wishes = int(q.wishes, 0, 1e6);
    out.read = [...new Set((Array.isArray(q.read) ? q.read : []).filter((i) => LETTERS[i]))];
    out.wait = LETTERS[q.wait] ? q.wait : -1;
    for (const k of ['mailAt', 'wishAt', 'spark']) out[k] = int(q[k], -1, now);
    out.hush = out.hush.map((_, i) => bit(q.hush?.[i]));
  } else if (g.act > 1) {
    // gardens that were already past Act 1: everything in the meadow is mended, with a letter waiting
    Object.assign(out, { lit: [1, 1, 1], post: 1, well: 1, lamp: 1, wait: 0, mailAt: now, hush: [1, 1, 1] });
  } else if (g.started) {
    // Act 1 has new steps. Begin at the top, and pass over the ones that are already done
    g.storyStep = 0;
    g.catchUp = 1;
  }
  g.glade = out;
}

/* ===== The mire: Act 2 =====
   lit: the three old lanterns, jetty and lamp: mended or not, lesson: Sionann has explained hybrids, gift: the plant for the pond has been given,
   treats: how many from Bramble, fish: how many of each, casts: catches so far, late: tries for Old Whiskers, swift: seconds left of a tart */
const freshMire = () => ({
  lit: [0, 0, 0],
  jetty: 0,
  lamp: 0,
  lesson: 0,
  gift: 0,
  treats: 0,
  fish: Object.fromEntries(Object.keys(FISH).map((k) => [k, 0])),
  casts: 0,
  late: 0,
  swift: 0,
});

function tidyMire(v, g) {
  const q = v.mire,
    out = freshMire(),
    bit = (x) => (x ? 1 : 0),
    int = (x) => (Number.isInteger(x) ? clamp(x, 0, 1e6) : 0);
  if (q && typeof q === 'object') {
    out.lit = out.lit.map((_, i) => bit(q.lit?.[i]));
    for (const k of ['jetty', 'lamp', 'lesson', 'gift']) out[k] = bit(q[k]);
    for (const k of ['treats', 'casts', 'late']) out[k] = int(q[k]);
    for (const k in out.fish) out.fish[k] = int(q.fish?.[k]);
    out.swift = clamp(Number(q.swift) || 0, 0, 600);
  } else if (g.act > 2) Object.assign(out, { lit: [1, 1, 1], jetty: 1, lamp: 1, lesson: 1, gift: 1 });
  else if (g.act === 2) {
    g.storyStep = 0;
    g.catchUp = 1;
  }
  g.mire = out;
}

/* ===== The peak: Act 3 =====
   lit and lamp: the lanterns, looked: Luna has seen the sky, stars: the constellations she has joined, by id,
   skyAt: the night of the last blessing, heard: how often a chime has rung for her, own: compass stones that are awake,
   shop: visits to Pebble, comets: how many she has found, cores: how many she still has, fall: where one is lying now, fallAt: that night */
const freshPeak = () => ({
  lit: [0, 0, 0],
  lamp: 0,
  looked: 0,
  stars: [],
  skyAt: -1,
  heard: 0,
  gift: 0,
  own: [0, 0, 0],
  shop: 0,
  comets: 0,
  cores: 0,
  fall: null,
  fallAt: -1,
});

function tidyPeak(v, g) {
  const q = v.peak,
    out = freshPeak(),
    now = Math.floor(g.moon / PHASE_T),
    bit = (x) => (x ? 1 : 0),
    int = (x) => (Number.isInteger(x) ? clamp(x, 0, 1e6) : 0),
    night = (x) => (Number.isInteger(x) ? clamp(x, -1, now) : -1);
  if (q && typeof q === 'object') {
    for (const k of ['lit', 'own']) out[k] = out[k].map((_, i) => bit(q[k]?.[i]));
    for (const k of ['lamp', 'looked', 'gift']) out[k] = bit(q[k]);
    for (const k of ['heard', 'shop', 'comets', 'cores']) out[k] = int(q[k]);
    for (const k of ['skyAt', 'fallAt']) out[k] = night(q[k]);
    out.stars = CONST.map((s) => s.id).filter((id) => Array.isArray(q.stars) && q.stars.includes(id));
    if (q.fall && Number.isFinite(q.fall.x) && Number.isFinite(q.fall.y))
      out.fall = { x: q.fall.x, y: q.fall.y };
  } else if (g.act > 3)
    Object.assign(out, { lit: [1, 1, 1], lamp: 1, own: [1, 1, 1], gift: 1, comets: 1, cores: 1 });
  else if (g.act === 3) {
    g.storyStep = 0;
    g.catchUp = 1;
  }
  g.peak = out;
}

function addPeak(g) {
  if (!g.unlockedZones.cavern) return;
  for (const k in PEAK) {
    if (g.objs.some((o) => o.k === k)) continue;
    if (k === 'turtle' && !(g.act > 3 || (g.act === 3 && partOf(3, g.storyStep).n > 1))) continue;
    if (k.startsWith('waystone') && !g.peak.own[+k.at(-1)]) continue;
    const z = k === 'waystone0' ? 0 : k === 'waystone1' ? 1 : 2;
    g.objs.push(
      freeSpot(
        g,
        k,
        ...PEAK[k],
        (o) =>
          zoneAt(o.x, o.y) === z &&
          !wildAt(o.x, o.y) &&
          clearView(g, o) &&
          (k !== 'cavernlamp' || dryFront(g, o)),
      ),
    );
  }
}

/* ===== The star: Act 4 =====
   ink: the invitations are written, inv: who has one, fav: who is ready (both in the order of GUESTS), supper: catches for the festival,
   wish: her wish by its place in WISHES or -1, wishAt: the night of the last sky lantern, up: how many she has sent,
   ember: which lanterns have given one, carry: the one in her lantern or -1, gave: she has given her light away */
const freshStar = () => ({
  ink: 0,
  inv: GUESTS.map(() => 0),
  fav: GUESTS.map(() => 0),
  supper: 0,
  wish: -1,
  wishAt: -1,
  up: 0,
  ember: [0, 0, 0],
  carry: -1,
  gave: 0,
});

function tidyStar(v, g) {
  const q = v.star,
    out = freshStar(),
    bit = (x) => (x ? 1 : 0),
    int = (x, a, b) => (Number.isInteger(x) ? clamp(x, a, b) : a);
  if (q && typeof q === 'object') {
    for (const k of ['inv', 'fav', 'ember']) out[k] = out[k].map((_, i) => bit(q[k]?.[i]));
    for (const k of ['ink', 'gave']) out[k] = bit(q[k]);
    for (const k of ['supper', 'up']) out[k] = int(q[k], 0, 1e6);
    out.wish = int(q.wish, -1, WISHES.length - 1);
    out.carry = int(q.carry, -1, 2);
    out.wishAt = int(q.wishAt, -1, Math.floor(g.moon / PHASE_T));
  } else if (g.fest) {
    // the festival has been held already, so everyone was there
    const all = GUESTS.map(() => 1);
    g.storyStep = STORY[3].steps.length;
    Object.assign(out, { ink: 1, inv: all, fav: [...all], supper: 5, wish: 0, ember: [1, 1, 1], gave: 1 });
  } else if (g.act === 4) {
    g.storyStep = 0;
    g.catchUp = 1;
  }
  g.star = out;
}

// something a guest brings, set down near the Great Lantern
function bring(g, i) {
  const q = GUESTS[i],
    b = g.objs.find((o) => o.k === 'beacon');
  if (!b) return;
  const o = freeSpot(
    g,
    q.g,
    b.x + q.at[0],
    b.y + q.at[1],
    (o) => zoneAt(o.x, o.y) === 0 && clearView(g, o) && Math.hypot(o.x - b.x, o.y - b.y - 60) > 170,
  );
  g.objs.push(o);
  return o;
}

// the sky lantern stand can not be put away, so it is never missing. The other gifts are ordinary decorations
function addStar(g) {
  if (g.star.fav[3] && !g.objs.some((o) => o.k === 'skystand')) bring(g, 3);
}

// has Bramble arrived? He comes with the third part of Act 2
const bakeryOpen = (g) => g.act > 2 || (g.act === 2 && partOf(2, g.storyStep).n > 2);

function addMire(g) {
  if (!g.unlockedZones.marsh) return;
  for (const k in MIRE) {
    if (g.objs.some((o) => o.k === k) || (k === 'bakery' && !bakeryOpen(g))) continue;
    const z = k === 'bakery' ? 0 : 1,
      [x, y] = MIRE[k];
    g.objs.push(
      freeSpot(
        g,
        k,
        x,
        y,
        (o) =>
          zoneAt(o.x, o.y) === z &&
          !wildAt(o.x, o.y) &&
          !wallAt(o.x + 60, o.y, g) &&
          clearView(g, o) &&
          (k !== 'marshlamp' || dryFront(g, o)),
      ),
    );
  }
}

// something new in the story has arrived: put it in the garden without rebuilding anything else
function arrive() {
  const n = S.objs.length;
  addMire(S);
  addPeak(S);
  addStar(S);
  addGate(S);
  for (const o of S.objs.slice(n)) {
    settleNode(o);
    sparkle(o.x, 40, o.y, '#ffd98a', 40, 1.4);
  }
  if (S.objs.length > n) refresh();
}

// no tall tree right in front, so a thing can always be seen
const clearView = (g, o) =>
    !g.objs.some(
      (q) =>
        /tree|willow|pine|evergreen/.test(q.k) &&
        Math.abs(q.x - o.x) < 105 &&
        q.y > o.y - 30 &&
        q.y < o.y + 230,
    ) &&
    !g.objs.some(
      (q) =>
        (PLACES[q.k] || ['alchemy', 'beacon', 'board', 'stall'].includes(q.k)) &&
        Math.abs(q.x - o.x) < 120 &&
        q.y > o.y - 20 &&
        q.y < o.y + 150,
    ),
  // everybody gathers in front of the big lanterns, so they need dry ground there
  dryFront = (g, o) =>
    !g.objs.some((q) => (PLACES[q.k] || q.k === 'beacon') && Math.hypot(q.x - o.x, q.y - o.y) < 260) &&
    !NATURE.some((n) => overlap(n, { x: o.x, y: o.y + 78, a: 0, w: 112, d: 44, R: 121 })) &&
    !g.plots.some((q) => Math.abs(q.x - o.x) < 150 && q.y > o.y && q.y < o.y + 150);

// puts them in the garden if they are missing, on free ground in the meadow
function addGlade(g) {
  for (const k in GLADE)
    if (!g.objs.some((o) => o.k === k))
      g.objs.push(
        freeSpot(
          g,
          k,
          ...GLADE[k],
          (o) => o.x < 640 && !zoneAt(o.x, o.y) && clearView(g, o) && (k !== 'meadowlamp' || dryFront(g, o)),
        ),
      );
}

// the lamps, the postbox and the well only shine once they are mended
const gladeLit = (k) =>
  k === 'moongate'
    ? S.mg.s > 5
    : k === 'postbox'
      ? !!S.glade.post
      : k === 'well'
        ? !!S.glade.well
        : k === 'meadowlamp'
          ? !!S.glade.lamp
          : k === 'marshlamp'
            ? !!S.mire.lamp
            : k.startsWith('oldlamp')
              ? !!S.glade.lit[+k.at(-1)]
              : k.startsWith('mirelamp')
                ? !!S.mire.lit[+k.at(-1)]
                : k === 'cavernlamp'
                  ? !!S.peak.lamp
                  : k.startsWith('peaklamp')
                    ? !!S.peak.lit[+k.at(-1)]
                    : true;

// checks the story part of a saved garden. Gardens from before the story begin at Act 1, but keep what they have done
function tidyStory(v, g) {
  const n = (x, hi) => {
      x = Math.floor(Number(x));
      return x > 0 ? Math.min(x, hi) : 0;
    },
    A = (x) => (Array.isArray(x) ? x : []),
    old = v.act === undefined;
  g.act = clamp(n(v.act, 4), 1, 4);
  g.storyStep = n(v.storyStep, STORY[g.act - 1].steps.length);
  const u = v.unlockedZones || {};
  g.unlockedZones = {
    meadow: true,
    marsh: !!u.marsh || g.act > 2 || (g.act === 2 && g.storyStep > 0),
    cavern: !!u.cavern || g.act > 3 || (g.act === 3 && g.storyStep > 0),
  };
  for (const k of ['stall', 'pond', 'fest', 'glassSeen']) g[k] = n(v[k], 1);
  g.tiles = cleanTiles(v.tiles);
  g.shown = n(v.shown, 4);
  for (const k of ['shards', 'shardAll', 'bloom']) g[k] = n(v[k], 1e6);
  g.sh = SHARDS.map((_, i) => clamp(Number(A(v.sh)[i]) || 0, 0, SHARD_T));
  g.ess = g.ess.map((_, i) => n(A(v.ess)[i], 1e6));
  g.beacon = g.beacon.map((_, i) => n(A(v.beacon)[i], 1));
  for (const k in g.sc) g.sc[k] = n(v.sc?.[k], 1e6);
  if (old && g.started) {
    g.stall = 1;
    if (g.done || g.up.some((u) => u)) g.sc.build = 2;
  }
  if (!g.objs.some((o) => o.k === 'beacon')) g.objs.push(beaconSpot(g));
  // never leave the cottage, the stall, the board or the lantern out of reach
  for (const o of g.objs)
    if (KIND[o.k].fix && !PLACES[o.k] && !NEWER.some((w) => SPOTS[w].k === o.k))
      for (let z; (z = wallAt(o.x, o.y, g));) g.unlockedZones[ZKEY[z]] = true;
}

// floating beds are stored with the other beds. This adds any that are missing
function addPonds(g) {
  if (!g.pond) return;
  POND.forEach((_, i) => {
    if (!g.plots.some((p) => p.w === i + 1)) g.plots.push(pondBed(i));
  });
}

/* ===== The Moonlight Greenhouse: the gift for opening the Cavern. Any seed grows in its four beds ===== */
// where the beds stand inside it. All four are close enough to cross with each other
const GLASS = [
    [-46, -37],
    [46, -37],
    [-46, 37],
    [46, 37],
  ],
  houseOf = (g) => g.objs.find((o) => o.k === 'greenhouse'),
  glassAt = () => houseOf(S);

// keeps the beds in their places, wherever the greenhouse goes
function placeGlass(g, o) {
  for (const p of g.plots)
    if (p.g) {
      const c = at(o, ...GLASS[p.g - 1]);
      Object.assign(p, { x: c.x, y: c.y, rot: o.rot || 0 });
    }
}

// A free place near the cottage. If trees are in the way, they are put away in Build Mode, free to plant again
function glassSpot(g) {
  const home = g.objs.find((o) => o.k === 'home') || LAYOUT[0],
    all = [...g.objs, ...g.plots.filter((p) => !p.g)],
    isTree = (o) => FREE.includes(o.k),
    trees = all.filter(isTree).map((o) => [o, foot(o)]),
    hard = [...all.filter((o) => !isTree(o)).map((o) => foot(o)), ...NATURE],
    paths = PPT.filter(([x, y]) => Math.hypot(x - home.x, y - home.y) < 1400);
  // a tree on the spot, or just in front of the beds
  const inWay = (f, o, b) =>
    overlap(f, b) ||
    (Math.abs(b.x - f.x) < f.w + 24 && b.y > f.y && b.y - f.y - f.d < KIND[o.k].h * (o.sc || 1) * 0.85);
  let best = null,
    score = 1e9;
  for (let i = 0; i < 2600; i++) {
    const a = i * 2.399,
      r = 19 * Math.sqrt(i),
      o = {
        k: 'greenhouse',
        x: Math.round((home.x + Math.cos(a) * r) / 10) * 10,
        y: Math.round((home.y + Math.sin(a) * r) / 10) * 10,
        rot: 0,
      };
    if (r > score) break;
    if (edgeD(o.x, o.y) > 0.84 || wildAt(o.x, o.y, -110) || wallAt(o.x + 125, o.y, g)) continue;
    const f = foot(o);
    f.w += 12;
    f.d += 12;
    f.R += 17;
    if (hard.some((b) => overlap(f, b)) || (g === S && wetUnder(f))) continue;
    if (paths.some(([x, y]) => Math.abs(x - f.x) < f.w + 14 && Math.abs(y - f.y) < f.d + 14)) continue;
    // leave room to walk in at the front
    const door = { ...f, y: f.y + f.d + 22, d: 22, w: 60, R: 64 };
    if (hard.some((b) => overlap(door, b))) continue;
    const cut = trees.filter(([o, b]) => inWay(f, o, b)).length;
    // from above, tall things hide what is behind them, so pick a spot where neither hides the other
    let hide = 0;
    for (const q of all) {
      const h = KIND[kindOf(q)].h;
      if (h < 60 || isTree(q)) continue;
      const b = foot(q),
        up = (b.y - f.y - b.d - f.d) / 1.2, // the gap in front of the greenhouse, as the height that fits it
        down = (f.y - b.y - b.d - f.d) / 1.2;
      if (Math.abs(b.x - f.x) > b.w + f.w) continue;
      if (b.y > f.y && up < h) hide += 500;
      if (b.y < f.y && down < 60) hide += 200;
    }
    const v = r + cut * 28 + hide;
    if (v < score) {
      score = v;
      best = o;
    }
  }
  best ||= { k: 'greenhouse', x: home.x - 340, y: home.y, rot: 0 };
  const f = foot(best);
  for (const [o, b] of trees)
    if (inWay(f, o, b)) {
      g.objs.splice(g.objs.indexOf(o), 1);
      g.store[o.k] = (g.store[o.k] || 0) + 1;
    }
  return best;
}

// adds whatever is missing once the Cavern is open. Gardens that opened it long ago get theirs too
function addGlass(g) {
  if (!g.unlockedZones.cavern) {
    g.objs = g.objs.filter((o) => o.k !== 'greenhouse');
    g.plots = g.plots.filter((p) => !p.g);
    return;
  }
  let o = houseOf(g);
  if (!o) g.objs.push((o = glassSpot(g)));
  GLASS.forEach((_, i) => {
    if (!g.plots.some((p) => p.g === i + 1))
      g.plots.push({ g: i + 1, x: 0, y: 0, rot: 0, z: 0, c: 0, s: 0, t: 0 });
  });
  placeGlass(g, o);
}

// is Luna inside, or at the door?
function inGlass(x = S.x, y = S.y) {
  const o = glassAt();
  if (!o) return false;
  const [u, v] = local({ x: o.x, y: o.y, a: ang(o) }, x, y);
  return Math.abs(u) < 118 && v > -90 && v < 128;
}

// The seed a greenhouse bed would get: the one you picked, or else one that could cross with what already grows there
function glassSeed(p) {
  if (S.sel >= 0 && S.seeds[S.sel] > 0) return S.sel;
  const have = (c) => S.seeds[c] > 0,
    own = S.seeds.map((_, c) => c).filter((c) => c < FIRST_HYB && have(c)),
    pairs = CROPS.map((c, i) => ({ mix: c.mix, h: i }))
      .filter((q) => q.mix)
      .sort((a, b) => !!S.hyb[a.h - FIRST_HYB] - !!S.hyb[b.h - FIRST_HYB]),
    near = S.plots.filter((q) => q.g && q !== p && q.s && !ripe(q));
  // finish the pair of a neighbour that has no partner yet
  for (const q of [...near].sort((a, b) => partners(a).length - partners(b).length))
    for (const { mix } of pairs) {
      const c = mix[0] === q.c ? mix[1] : mix[1] === q.c ? mix[0] : -1;
      if (c >= 0 && have(c)) return c;
    }
  for (const { mix } of pairs) if (mix.every(have)) return mix[0];
  return own[0] ?? 0;
}

const seedOf = (p) => (p.g ? glassSeed(p) : seedFor(p.z));

// what the label under a bed says before you plant
function plantLabel(p) {
  const c = seedOf(p);
  if (!p.g) return 'Plant ' + CROPS[c].n;
  if (!S.seeds[c]) return 'Any seed grows here';
  const q = S.plots.find((q) => q.g && q !== p && q.s && !ripe(q) && recipe(q.c, c) >= 0);
  if (vw <= 760) return 'Plant ' + CROPS[c].n + (q ? ' + ' + CROPS[q.c].n : ' (any seed)');
  return 'Plant ' + CROPS[c].n + (q ? ' beside the ' + CROPS[q.c].n : '. Any seed grows here');
}

let glassT = 0; // counts up to the moment the news is told

// tells you about the gift, and explains it on your first visit
function glassTick(dt) {
  if (S.glassSeen || open || !glassAt()) {
    glassT = 0;
    return;
  }
  const was = glassT;
  glassT += dt;
  if (inGlass()) {
    S.glassSeen = 1;
    say(
      'Any seed grows in these four beds! Plant two different crops side by side, and they may cross into a hybrid.',
    );
    msgT = 9;
    sfx.hybrid();
    for (const p of S.plots) if (p.g) sparkle(p.x, 14, p.y, '#cfe6ff', 22, 1.1);
    save(true);
  } else if (was < 6.5 && glassT >= 6.5) {
    say(
      'A gift from the Cavern! The Moonlight Greenhouse now stands near your cottage. Follow the arrow to see it.',
    );
    msgT = 7;
    sfx.chime();
  }
}

/* ===== Sionann (called marsh in the code) and Silk: friends who appear when their biome opens, and stand beside their own object ===== */
const NEWER = Object.keys(SPOTS),
  // somebody's village house, if it stands in this garden
  homeOf = (w, g = S) => g.objs.find((o) => o.k === HOUSES[w]?.k),
  isHouse = (k) => Object.values(HOUSES).some((h) => h.k === k),
  // what Sionann or Silk stand beside: their house, or else the stool or the loom
  spotOf = (w, g = S) => homeOf(w, g) || g.objs.find((o) => o.k === SPOTS[w].k),
  spotInfo = (w, o) => (o.k === SPOTS[w].k ? SPOTS[w] : HOUSES[w]),
  // is this friend in the valley yet? The first three always are
  here = (i, g = S) =>
    FRIENDS[i] === 'bram'
      ? g.objs.some((o) => o.k === 'bakery')
      : !SPOTS[FRIENDS[i]] || !!spotOf(FRIENDS[i], g),
  friendDoor = (w) => {
    const o = spotOf(w);
    return at(o, ...spotInfo(w, o).door);
  };

// adds the place of anybody whose biome is open. It can be moved, but it is never missing
function addSpots(g) {
  for (const w of NEWER) {
    const q = SPOTS[w],
      open = g.unlockedZones[ZKEY[q.zone]];
    // a house takes the place of the stool or the loom
    if (!open || homeOf(w, g)) g.objs = g.objs.filter((o) => o.k !== q.k);
    else if (!spotOf(w, g))
      g.objs.push(
        freeSpot(g, q.k, q.x, q.y, (o) => zoneAt(o.x, o.y) === q.zone && !wallAt(o.x + 50, o.y, g)),
      );
  }
}

// a house was placed or put away: bring the stool or loom back or tidy it away, and move everybody to their seats
function syncHouses() {
  addSpots(S);
  for (const o of [...nodes.keys()]) if (o.k && o !== bld.held && !S.objs.includes(o)) dropNode(o);
  for (const w of NEWER) {
    crew[w].on = false;
    if (spotOf(w)) settleNode(spotOf(w));
  }
  seatNimbus();
  seatOwl();
}

// Nimbus naps on his own roof if he has one, and on the cottage if not
function seatNimbus() {
  const h = homeOf('cat'),
    [x, y, z] = h ? HOUSES.cat.seat : [0, 146.5, 33],
    o = h || HOME,
    c = at(o, x, z);
  cat.p = [c.x, y, c.y]; // his tummy rests on the ridge
  cat.r[1] = ang(o);
}

// where Hoots is right now: at the stall, or on the lookout of his treehouse
let perch = OWL,
  flight = 0, // 1 when he sets off, 0 when he has landed
  flewFrom = [0, 0, 0];

const owlSeat = (o) => {
  const [x, y, z] =
      o === OWL ? [0, 45, 12] : [HOUSES.owl.seat[0], HOUSES.owl.seat[1] - 2, HOUSES.owl.seat[2]],
    c = at(o, x, z);
  return [c.x, y, c.y];
};

// Hoots flies to whichever Luna is nearer to: his stall or his house. title: he stays where he is
function seatOwl(title, dt = 0) {
  const h = homeOf('owl');
  if (perch !== OWL && perch !== h) {
    perch = OWL;
    flight = 0;
  }
  if (h && !title && !open && !flight) {
    const d = (o) => Math.hypot(S.x - o.x, S.y - o.y),
      to = d(h) + 70 < d(OWL) ? h : d(OWL) + 70 < d(h) ? OWL : perch;
    if (to !== perch) {
      flewFrom = [...owl.p];
      perch = to;
      flight = 1;
    }
  }
  const to = owlSeat(perch);
  if (flight > 0) {
    const far = Math.hypot(to[0] - flewFrom[0], to[2] - flewFrom[2]);
    flight = Math.max(0, flight - dt / clamp(far / 420, 0.9, 2.6));
    const t = 1 - flight,
      e = t * t * (3 - 2 * t);
    owl.p = [
      lerp(flewFrom[0], to[0], e),
      lerp(flewFrom[1], to[1], e) + Math.sin(e * Math.PI) * Math.min(120, 50 + far * 0.12),
      lerp(flewFrom[2], to[2], e),
    ];
  } else owl.p = to;
}

let metT = 0;

const newsTold = new Set();

// lets you know, once, that somebody new is waiting
function meetTick(dt) {
  if (open || msgT > 0) metT = 0;
  else if ((metT += dt) > 2.5)
    for (const w of NEWER) {
      const i = NEWER.indexOf(w);
      if (S.met[i] || newsTold.has(w) || !spotOf(w)) continue;
      newsTold.add(w);
      say(SPOTS[w].news);
      msgT = 6;
      sfx.chime();
      return;
    }
}

/* ===== The shovel: painted ground, on the same grid that Build Mode shows ===== */
// The valley is 118 by 72 tiles of 40. turf holds one number for each: 0 as it was, 1 grass, 2 dirt path, 3 water.
// The save keeps it as text, S.tiles: runs of the same tile, each a length and a letter
const TILE = 40,
  TG0 = { x: -960, y: -920, w: 118, h: 72 }, // before the valley grew
  TG = { x: -1360, y: -1280, w: 150, h: 92 },
  TKEY = 'NGDW',
  turf = new Uint8Array(TG.w * TG.h);

function packTiles() {
  let t = '',
    n = 0;
  turf.forEach((v, i) => {
    n++;
    if (turf[i + 1] !== v) {
      if (v || i < turf.length - 1) t += n.toString(36) + TKEY[v];
      n = 0;
    }
  });
  return t;
}

// '' for anything that is not a proper map
const cleanTiles = (t) => {
  if (typeof t !== 'string' || t.length > 40000 || !/^(?:[0-9a-z]{1,4}[NGDW])*$/.test(t)) return '';
  let n = 0;
  for (const q of t.match(/[0-9a-z]+/g) || []) n += parseInt(q, 36);
  return n > turf.length ? '' : t;
};

/* A garden from before the valley grew moves along with its land. Things that stand close together stay exactly as they were,
   as one group, and the new space opens up between the groups. In the middle of each biome nothing moves apart at all */
function regrow(v) {
  if (!v || v.world === 3 || v.v !== 3) return v && v.world !== 3 ? { ...v, world: 3, tiles: '' } : v;
  const A = (q) => (Array.isArray(q) ? q : []),
    ok = (o) => o && Number.isFinite(Number(o.x)) && Number.isFinite(Number(o.y)),
    wide = v.world === 2 ? (x) => Number(x) : (x, y) => spread(Number(x), Number(y)),
    here = (o) => ({ ...o, x: wide(o.x, o.y), y: Number(o.y) }),
    objs = A(v.objs).map((o) => (ok(o) && Object.hasOwn(KIND, o.k) ? here(o) : o)),
    plots = A(v.plots).map((p) => (ok(p) && !p.w && !p.g ? here(p) : p)),
    I = []; // everything that can move: o, x, y, and how far it reaches
  for (const o of [...objs, ...plots]) {
    if (!ok(o) || o.w || o.g || (o.k && !Object.hasOwn(KIND, o.k))) continue;
    const q = { ...o, rot: rotOf(o) },
      f = foot(q);
    I.push({ o, x: f.x, y: f.y, r: Math.max(f.w, f.d), f, q });
  }
  const old = typeof v.tiles === 'string' && v.world === 2 ? v.tiles : '';
  let at0 = 0;
  for (const [, n, k] of old.matchAll(/([0-9a-z]+)([NGDW])/g)) {
    const c = parseInt(n, 36);
    if (k !== 'N')
      for (let i = at0; i < Math.min(at0 + c, TG0.w * TG0.h); i++)
        I.push({
          tile: k,
          i: i % TG0.w,
          j: (i / TG0.w) | 0,
          x: TG0.x + ((i % TG0.w) + 0.5) * TILE,
          y: TG0.y + (((i / TG0.w) | 0) + 0.5) * TILE,
          r: 20,
        });
    at0 += c;
  }
  // groups: anything less than a step apart belongs together
  const up = I.map((_, i) => i),
    root = (i) => {
      while (up[i] !== i) i = up[i] = up[up[i]];
      return i;
    },
    grid = new Map(),
    cell = (x, y) => Math.floor(x / 200) + ',' + Math.floor(y / 200);
  I.forEach((a, i) => {
    const X = Math.floor(a.x / 200),
      Y = Math.floor(a.y / 200);
    for (let u = -1; u < 2; u++)
      for (let w = -1; w < 2; w++)
        for (const j of grid.get(X + u + ',' + (Y + w)) || []) {
          const b = I[j];
          if (Math.hypot(a.x - b.x, a.y - b.y) - a.r - b.r < 40) up[root(i)] = root(j);
        }
    const k = cell(a.x, a.y);
    grid.set(k, [...(grid.get(k) || []), i]);
  });
  const sets = new Map();
  I.forEach((a, i) => sets.set(root(i), [...(sets.get(root(i)) || []), a]));
  const still1 = NATURE.filter((n) => n.was),
    mid = [0, 2, 4].map((i) => [GROWX[i][0], GROWX[i + 1][0], GROWX[i][1] - GROWX[i][0]]),
    map = old ? new Uint8Array(TG.w * TG.h) : null;
  for (const set of sets.values()) {
    const has = mid.map(
        ([a, b]) =>
          set.filter((q) => q.x >= a && q.x <= b && q.y >= GROWY[0][0] && q.y <= GROWY[1][0]).length,
      ),
      most = Math.max(...has);
    let dx, dy;
    if (most) {
      dx = mid[has.indexOf(most)][2];
      dy = 0;
    } else {
      // beside a pond, some rocks or a landmark: move along with it
      let b = null,
        bd = 90;
      for (const n of still1)
        for (const q of set) {
          const e = Math.hypot(n.was[0] - q.x, n.was[1] - q.y) - Math.max(n.w, n.d) - q.r;
          if (e < bd) {
            bd = e;
            b = n;
          }
        }
      const x = b ? b.was[0] : set.reduce((a, q) => a + q.x, 0) / set.length,
        y = b ? b.was[1] : set.reduce((a, q) => a + q.y, 0) / set.length;
      dx = growX(x) - x;
      dy = growY(y) - y;
    }
    const step = set.some((q) => q.tile) ? TILE : 1;
    dx = Math.round(dx / step) * step;
    dy = Math.round(dy / step) * step;
    for (const q of set)
      if (q.tile) {
        const i = q.i + (TG0.x - TG.x + dx) / TILE,
          j = q.j + (TG0.y - TG.y + dy) / TILE;
        if (i >= 0 && j >= 0 && i < TG.w && j < TG.h) map[j * TG.w + i] = TKEY.indexOf(q.tile);
      } else {
        q.o.x = Math.round(q.o.x + dx);
        q.o.y = Math.round(q.o.y + dy);
        q.dx = dx;
        q.dy = dy;
      }
  }
  // the few things that ended up in a pond or on wild land find the nearest free place
  const all = I.filter((q) => q.o),
    now = (q) => foot({ ...q.q, x: q.o.x, y: q.o.y }),
    hit = (f, n) => overlap(f, n),
    bad = (q, f) =>
      edgeD(f.x, f.y) > 0.955 ||
      wildAt(f.x, f.y, 30) > 0 ||
      NATURE.some((n) => !(n.k === 'pool' && (q.q.k === 'bridge' || HANGS[q.q.k])) && hit(f, n)),
    wasBad = (q) => still1.some((n) => hit(q.f, { ...n, x: n.was[0], y: n.was[1] }));
  let stray = 0;
  const gone = new Set();
  for (const q of all) q.now = now(q);
  for (const q of all) {
    if (!bad(q, q.now) || wasBad(q)) continue;
    const x0 = q.o.x,
      y0 = q.o.y;
    let found = false;
    for (let i = 1; i < 700 && !found; i++) {
      const a = i * 2.399,
        r = 12 * Math.sqrt(i);
      q.o.x = Math.round(x0 + Math.cos(a) * r);
      q.o.y = Math.round(y0 + Math.sin(a) * r);
      const f = now(q);
      if (bad(q, f) || pathD(f.x, f.y) < f.d + 4) continue;
      if (
        all.some(
          (p) =>
            p !== q &&
            !gone.has(p) &&
            Math.hypot(p.now.x - f.x, p.now.y - f.y) < p.now.R + f.R &&
            hit(p.now, f),
        )
      )
        continue;
      q.now = f;
      found = true;
    }
    stray++;
    if (found) continue;
    q.o.x = x0;
    q.o.y = y0;
    if (!q.o.k || KIND[q.o.k].fix || KIND[q.o.k].one) continue;
    gone.add(q); // put away, ready to place again
  }
  const store = { ...(v.store || {}) };
  for (const q of gone) if (!KIND[q.o.k].free) store[q.o.k] = (Number(store[q.o.k]) || 0) + 1;
  const lost = new Set([...gone].map((q) => q.o));
  let tiles = '',
    n = 0;
  if (map)
    map.forEach((k, i) => {
      n++;
      if (map[i + 1] !== k) {
        if (k || i < map.length - 1) tiles += n.toString(36) + TKEY[k];
        n = 0;
      }
    });
  // Luna, fallen stars and visitors stay beside whatever was beside them
  const moved = (x, y) => {
      let b = null,
        bd = 220;
      for (const q of all) {
        const e = Math.hypot(q.x - x, q.y - y) - q.r;
        if (e < bd) {
          bd = e;
          b = q;
        }
      }
      return b ? [x + b.dx, y + b.dy] : [growX(x), growY(y)];
    },
    spot = (o) => {
      if (!ok(o)) return o;
      const [x, y] = moved(wide(o.x, o.y), Number(o.y));
      return { ...o, x, y };
    },
    pair = (q) => (Array.isArray(q) && q.length === 2 ? moved(q[0], q[1]) : q),
    trav = {};
  for (const k in v.travelers || {}) trav[k] = { ...v.travelers[k], at: pair(v.travelers[k]?.at) };
  return {
    ...v,
    ...spot({ x: v.x, y: v.y }),
    world: 3,
    grown: stray, // only for testing
    objs: objs.filter((o) => !lost.has(o)),
    plots,
    store,
    tiles,
    frags: A(v.frags).map(spot),
    ...(v.peak && { peak: { ...v.peak, fall: spot(v.peak.fall) } }),
    ...(v.mg && { mg: { ...v.mg, at: pair(v.mg.at) } }),
    ...(v.travelers && { travelers: trav }),
  };
}

// where autumn leaves gather: a soft ring of tiles around every tree that drops them
const LEAFY = ['tree', 'willow', 'weepwillow', 'bush', 'berrybush'];
let leafKey = '';

function leafyTrees() {
  return [...S.objs, ...NATURE].filter((o) => LEAFY.includes(o.k) || o.k === 'greatoak');
}

// only when a tree has been moved, planted or dug up
function syncLeaves() {
  const key = leafyTrees()
    .map((o) => o.x + ',' + o.y)
    .join();
  if (key !== leafKey) showTiles();
}

function showTiles() {
  const px = new Uint8Array(turf.length * 4),
    L = leafyTrees();
  leafKey = L.map((o) => o.x + ',' + o.y).join();
  for (const o of L) {
    const R = o.k === 'greatoak' ? 190 : /bush/.test(o.k) ? 34 : 78,
      y0 = o.y + 6;
    for (let y = y0 - R; y <= y0 + R; y += TILE)
      for (let x = o.x - R; x <= o.x + R; x += TILE) {
        const i = tileIx(x, y);
        if (i < 0) continue;
        const v = 255 * Math.max(0, 1 - Math.hypot(x - o.x, (y - y0) * 1.25) / R);
        px[i * 4 + 3] = Math.max(px[i * 4 + 3], v);
      }
  }
  turf.forEach((v, i) => {
    if (v) px[i * 4 + v - 1] = 255;
  });
  // the river: deepest in the middle, and gone a little way past its banks
  for (let i = 0; i < turf.length; i++) {
    const x = TG.x + ((i % TG.w) + 0.5) * TILE,
      y = TG.y + (((i / TG.w) | 0) + 0.5) * TILE,
      d = RIVER * (1 + 0.1 * Math.sin(y * 0.021)) - Math.abs(x - riverX(y));
    px[i * 4 + 2] = Math.max(px[i * 4 + 2], 255 * clamp(0.35 + (d / RIVER) * 0.8, 0, 1));
  }
  syncLegs();
  setTiles(px, TG.w, TG.h, [TG.x, TG.y, TG.w * TILE, TG.h * TILE]);
}

function loadTiles(t) {
  turf.fill(0);
  let i = 0;
  for (const [, n, k] of cleanTiles(t).matchAll(/([0-9a-z]+)([NGDW])/g)) {
    const e = i + parseInt(n, 36);
    turf.fill(TKEY.indexOf(k), i, e);
    i = e;
  }
  showTiles();
}

const tileIx = (x, y) => {
    const i = Math.floor((x - TG.x) / TILE),
      j = Math.floor((y - TG.y) / TILE);
    return i < 0 || j < 0 || i >= TG.w || j >= TG.h ? -1 : j * TG.w + i;
  },
  tileAt = (x, y) => turf[tileIx(x, y)] || 0,
  tileMid = (i) => ({ x: TG.x + ((i % TG.w) + 0.5) * TILE, y: TG.y + (((i / TG.w) | 0) + 0.5) * TILE }),
  tileBox = (i, w = 17) => ({ ...tileMid(i), a: 0, w, d: w, R: w * 1.42 });

// is this spot in any water at all?
function waterAt(x, y) {
  if (tileAt(x, y) === 3 || Math.abs(x - riverX(y)) < RIVER) return true;
  for (const n of [
    ...NATURE.filter((n) => n.k === 'pool'),
    ...S.objs.filter((o) => o.k === 'lilypond').map((o) => foot(o)),
  ]) {
    const [u, v] = local(n, x, y);
    if (Math.hypot(u / n.w, v / n.d) < 0.94) return true;
  }
  return false;
}

/* Bridges have to reach land at both ends. Several can be joined end to end, so each end needs land or another bridge */
const SPAN = 74, // from the middle of a bridge to its end
  endsOf = (o) => [-1, 1].map((s) => at(o, s * SPAN, 0)),
  onLand = (o, s) => {
    const c = at(o, s * (SPAN - 7), 0);
    return !waterAt(c.x, c.y);
  },
  joins = (a, b) => endsOf(a).some((p) => endsOf(b).some((q) => Math.hypot(p.x - q.x, p.y - q.y) < 22)),
  allBridges = (o) => [...new Set([...S.objs.filter((q) => q.k === 'bridge'), ...(o ? [o] : [])])];

// the ends of a bridge that rest on nothing
function looseEnds(o, L) {
  return endsOf(o).filter(
    (p, i) =>
      !onLand(o, i ? 1 : -1) &&
      !L.some((b) => b !== o && endsOf(b).some((q) => Math.hypot(p.x - q.x, p.y - q.y) < 22)),
  ).length;
}

// does this bridge, or any bridge it is joined to, touch land?
function reachesLand(o) {
  const L = allBridges(o),
    seen = [o];
  for (const q of seen) {
    if (onLand(q, 1) || onLand(q, -1)) return true;
    for (const b of L) if (!seen.includes(b) && joins(q, b)) seen.push(b);
  }
  return false;
}

// when Build Mode closes, bridges that never got to the other side go back into storage
function clearBridges() {
  let L = allBridges(),
    n = 0;
  for (;;) {
    const bad = L.filter((o) => looseEnds(o, L) || (!onLand(o, 1) && !onLand(o, -1) && !reachesLand(o)));
    if (!bad.length) break;
    for (const o of bad) {
      S.objs.splice(S.objs.indexOf(o), 1);
      dropNode(o);
      S.store.bridge = (S.store.bridge || 0) + 1;
      n++;
    }
    L = allBridges();
  }
  if (n) {
    say(
      (n > 1 ? n + ' bridges' : 'A bridge') +
        ' did not reach the other side, so ' +
        (n > 1 ? 'they are' : 'it is') +
        ' back in your storage.',
    );
    msgT = 6;
  }
}

// close to the end of another bridge, a held bridge clicks onto it
function besideBridge(o, x, y) {
  let best = null,
    bd = 34;
  const [a, b] = endsOf({ x: 0, y: 0, rot: o.rot });
  for (const q of S.objs)
    if (q.k === 'bridge' && q !== o)
      for (const p of endsOf(q))
        for (const e of [a, b]) {
          const c = { x: Math.round(p.x - e.x), y: Math.round(p.y - e.y) },
            d = Math.hypot(c.x - x, c.y - y);
          if (d < bd && Math.hypot(c.x - q.x, c.y - q.y) > 100) {
            bd = d;
            best = c;
          }
        }
  return best;
}

/* What holds things up in water: the rock under stepping stones, and the posts of fences and bridges */
const legs = new WeakMap();
let legL = []; // everything that is standing in painted water right now

const wetSpot = (o) =>
  o.k === 'bridge'
    ? endsOf(o).some((p) => tileAt(p.x, p.y) === 3)
    : [
        [0, 0],
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ].some(([u, v]) => {
        const c = at(o, u * 26, v * 20);
        return tileAt(c.x, c.y) === 3;
      });

function syncLegs() {
  legL = S.objs.filter((o) => (LEGS[o.k] || o.k === 'fence' || o.k === 'bridge') && wetSpot(o));
}

function legNodes() {
  const h = bld.held,
    L = h && (LEGS[h.k] || h.k === 'fence' || h.k === 'bridge') ? legL.filter((o) => o !== h) : legL,
    out = [];
  for (const o of h && L !== legL && wetSpot(h) ? [...L, h] : L) {
    if (Math.hypot(o.x - cam.x, o.y - cam.y) > 1500) continue;
    let q = legs.get(o);
    const e =
      o.k === 'bridge' ? endsOf(o).reduce((a, p, i) => a + (tileAt(p.x, p.y) === 3 ? i + 1 : 0), 0) : 0;
    if (!q || q.v !== o.v || q.e !== e) legs.set(o, (q = { v: o.v, e, n: legModel(o.k, o.v, e) }));
    q.n.p = [o.x, 0, o.y];
    q.n.r[1] = ang(o === h ? heldLook() : o);
    const s = nodes.get(o)?.s;
    if (s) q.n.s = s;
    out.push(q.n);
  }
  return out;
}

// Luna steps from stone to stone without getting wet
const dryStep = (x, y) =>
  legL.some((o) => {
    if (!LEGS[o.k]) return false;
    const [u, v] = local(foot(o), x, y);
    return Math.hypot(u / 25, v / 18) < 1;
  });

// is there painted water under this footprint?
function wetUnder(b) {
  for (let y = b.y - b.R; y < b.y + b.R + TILE; y += TILE)
    for (let x = b.x - b.R; x < b.x + b.R + TILE; x += TILE) {
      const i = tileIx(x, y);
      if (i >= 0 && turf[i] === 3 && overlap(b, tileBox(i, 14))) return true;
    }
  return false;
}

// '' when this tile may be painted, otherwise the reason it may not. feet: the footprints water has to stay clear of
function whyNotTile(i, t, feet) {
  if (i < 0) return 'That is outside the valley';
  const { x, y } = tileMid(i);
  if (edgeD(x, y) > 0.955) return 'Too close to the forest edge';
  if (fogged(x + 20, y)) return 'The mist is too thick here';
  if (wildAt(x, y, 30)) return 'This land stays wild. Paint in one of the three biomes';
  if (t === 3) {
    const b = tileBox(i);
    for (const f of feet) if (overlap(b, f.b)) return 'Water cannot go under ' + f.n;
  }
  return '';
}

const waterFeet = () => [
  ...things()
    .filter((o) => !WATEROK.includes(kindOf(o)))
    .flatMap((o) => (postsOf(o) || [foot(o)]).map((b) => ({ b, n: theName(kindOf(o)) }))),
  ...NATURE.map((n) => ({ b: n, n: n.n })),
];

/* ===== Lantern Alchemy: the crafting table, elixirs, lantern oils, gifts and friendship ===== */
// S.basket holds one of every plant you harvest. S.inv holds what you have made
const freshCraft = () => ({
  basket: CROPS.map(() => 0),
  inv: Object.fromEntries(RECIPES.filter((r) => !r.home).map((r) => [r.k, 0])),
  oil: Object.fromEntries(RECIPES.filter((r) => r.max).map((r) => [r.k, 0])),
  fx: { dewdrop: 0, glimmer: 0 }, // seconds left of each elixir
  chest: { dust: 0, coins: 0, n: 0 }, // what Pebble-Beetles have gathered
  // friendship, in the order of FRIENDS in data.js
  cozyBest: 0, // the highest Sanctuary Level so far
  cozyTold: FRIENDS.map(() => 1), // the last level each friend has talked about
  sellR: 0, // parts of a coin left over from selling
  hv: 2, // which scale fr uses. Older gardens had 3 points to a heart, and are converted once
  fr: FRIENDS.map(() => 0), // points. 5 make a heart
  chatP: FRIENDS.map(() => -1), // the moon phase of the last chat that counted
  giftP: FRIENDS.map(() => -1), // the moon phase of the last gift
  quest: FRIENDS.map(() => 0), // story steps finished, 3 is the end
  met: Object.keys(SPOTS).map(() => 0), // 1 once Luna has spoken with Sionann, and with Silk
  favP: Object.keys(SPOTS).map(() => -1), // the moon phase of the last favour from each of them
  qseen: FRIENDS.map(() => 0), // story steps they have told Luna about
});

function tidyCraft(v, g) {
  const n = (x, hi) => {
    x = Math.floor(Number(x));
    return x > 0 ? Math.min(x, hi) : 0;
  };
  g.basket = g.basket.map((_, i) => n(v.basket?.[i], 1e6));
  g.cozyBest = n(v.cozyBest, LEVELS.length);
  g.cozyTold = g.cozyTold.map((_, i) => Math.max(1, n(v.cozyTold?.[i], LEVELS.length)));
  g.sellR = clamp(Number(v.sellR) || 0, 0, 0.999);
  const k5 = v.hv === 2 ? 1 : HEART / 3;
  g.fr = g.fr.map((_, i) => n(Math.round((Number(v.fr?.[i]) || 0) * k5), HEART * 5));
  g.quest = g.quest.map((_, i) => n(v.quest?.[i], 3));
  g.qseen = g.qseen.map((_, i) => n(v.qseen?.[i], 3));
  g.met = g.met.map((_, i) => n(v.met?.[i], 1));
  for (const k of ['chatP', 'giftP', 'favP'])
    g[k] = g[k].map((_, i) =>
      Number.isInteger(v[k]?.[i]) ? clamp(v[k][i], -1, Math.floor(g.moon / PHASE_T)) : -1,
    );
  for (const k in g.inv) g.inv[k] = n(v.inv?.[k], 1e6);
  for (const k in g.oil) g.oil[k] = n(v.oil?.[k], RECIPES.find((r) => r.k === k).max);
  for (const k in g.fx) g.fx[k] = clamp(Number(v.fx?.[k]) || 0, 0, FX_MAX);
  for (const k in g.chest) g.chest[k] = n(v.chest?.[k], 1e9);
  for (const k in CRITTERS) {
    let c = 0;
    g.objs = g.objs.filter((o) => o.k !== k || ++c <= MAXHOMES);
    if (g.store[k]) g.store[k] = Math.min(g.store[k], MAXHOMES - Math.min(c, MAXHOMES));
  }
  const bh = g.objs.find((o) => o.k === 'beetleHome');
  if (bh) addChest(g, bh);
  // everyone owns one table: in the garden, or put away
  if (g.objs.some((o) => o.k === 'alchemy')) delete g.store.alchemy;
  else if (g.store.alchemy) g.store.alchemy = 1;
  else g.objs.push(freeSpot(g, 'alchemy', growX(-45), 330));
}

const copyLayout = () => LAYOUT.map((o) => ({ ...o }));

// what the Wardrobe remembers. unlocked can hold the id of anything in SKINS, COTTAGE_THEMES or COMPANIONS
const freshCosmetics = () => ({
  skin: 'classic',
  theme: 'classic',
  pet: null,
  unlocked: ['classic'],
  wear: {},
});

function tidyCosmetics(v) {
  const g = freshCosmetics(),
    known = (list, id) => list.some((o) => o.id === id);
  if (!v || typeof v !== 'object') return g;
  if (known(SKINS, v.skin)) g.skin = v.skin;
  if (known(COTTAGE_THEMES, v.theme)) g.theme = v.theme;
  if (known(COMPANIONS, v.pet)) g.pet = v.pet;
  for (const k in WEAR) if (WEAR[k].o.some((o) => o.id === v.wear?.[k])) g.wear[k] = v.wear[k];
  if (Array.isArray(v.unlocked))
    g.unlocked = [
      ...new Set([
        'classic',
        ...v.unlocked.filter((id) => typeof id === 'string' && /^[\w-]{1,40}$/.test(id)),
      ]),
    ].slice(0, 200);
  return g;
}

const fresh = () => {
  const g = {
    v: 3,
    started: false,
    dust: 0,
    coins: 6,
    seeds: [4, 0, 0, 0, 0, 0, 0],
    sel: -1,
    up: [0, 0, 0],
    x: 300,
    y: 430,
    lan: 100,
    plots: plotsFor(),
    objs: copyLayout(),
    store: {},
    found: [],
    hyb: [0, 0, 0, 0],
    near: [0, 0, 0, 0], // how many times each undiscovered hybrid has been missed
    called: {}, // the night on which Luna called the moon, for each reason in MOONCALLS
    jr: freshJr(),
    sky: { k: 0, t: 0, next: 40, last: 0 },
    frags: [],
    look: { roof: 0, cloth: 0, lamp: 0 },
    cosmetics: freshCosmetics(),
    season: 'spring',
    seasonAt: 0, // the moon phase it began on
    moon: 0,
    stock: STOCK,
    q: [],
    done: 0,
    past: [],
    seen: [1, 0, 0],
    ...freshStory(),
    ...freshCraft(),
    glade: freshGlade(),
    mire: freshMire(),
    peak: freshPeak(),
    star: freshStar(),
    mg: freshGate(),
    travelers: freshTravelers(),
    arcs: freshArcs(),
    market: freshMarket(),
    road: freshRoad(),
    mill: freshMill(),
    boat: freshBoat(),
    play: freshPlay(),
    wx: freshWx(),
    pro: 0, // 1 once Luna has found her way out of the clearing
    told: [], // which of Pip's tips have been shown
  };
  g.objs.push(beaconSpot(g));
  g.objs.push(freeSpot(g, 'alchemy', growX(-45), 330));
  addGlade(g);
  return g;
};

let S = fresh(),
  hasSave = false,
  mode = 'title',
  set = {
    music: 0.4,
    sfx: 0.6,
    amb: 0.5,
    ambOn: true,
    mute: false,
    glow: 1,
    zoom: 1,
    edge: true,
    back: true,
    tips: true,
  };

/* Checks any saved garden, old or new, and returns a safe version 3 one.
   Version 3 keeps every object: plots [{x,y,r,z,c,s,t}] and objs [{k,x,y,r,sc}], where r counts 22.5 degree turns.
   Older gardens had fixed places, so their beds, crops and decorations start in the standard layout. */
function tidy(v) {
  v = regrow(v);
  const n = (x, lo, hi, d = lo) => {
      x = Number(x);
      return Number.isFinite(x) ? clamp(x, lo, hi) : d;
    },
    w = (x, hi) => Math.floor(n(x, 0, hi)),
    A = (x) => (Array.isArray(x) ? x : []),
    g = fresh();
  g.started =
    v.v >= 2
      ? !!v.started
      : !!(
          v.dust ||
          v.coins !== 6 ||
          A(v.up).some((u) => u) ||
          A(v.plots).some((p) => p?.s) ||
          A(v.seeds)[0] !== 4
        );
  g.dust = w(v.dust, 1e9);
  g.coins = w(v.coins, 1e9);
  g.seeds = g.seeds.map((_, i) => w(A(v.seeds)[i], 1e6));
  g.sel = Math.floor(n(v.sel, -1, 6));
  g.up = g.up.map((_, i) => w(A(v.up)[i], 1));
  g.lan = n(v.lan, 0, 100, 100);
  // a night used to be half as long. Twice the time keeps the same night and the same moon
  g.moon = n(v.moon, 0, 1e9) * (v.glade ? 1 : 2);
  g.stock = w(v.stock ?? STOCK, STOCK);
  g.done = w(v.done, 1e6);
  g.hyb = g.hyb.map((_, i) => w(A(v.hyb)[i], 1e6));
  g.past = A(v.past).slice(-5).map(String);
  g.seen = [0, 1, 2].map((i) => w(A(v.seen)[i], 1));
  g.q = A(v.q)
    .filter((q) => q && Object.hasOwn(TASKS, q.t))
    .slice(0, 3)
    .map((o) => {
      const q = { t: o.t, n: Math.max(1, w(o.n, 1e4)), r: w(o.r, 1e4), h: 0 };
      if (o.a !== undefined || TASKS[o.t]) q.a = w(o.a, TASKS[o.t]);
      q.h = w(o.h, q.n);
      return q;
    });
  // Gardens from before the biomes were moved apart: each thing moves along with the land it stands on
  const wide = (x) => Number(x); // regrow() has already moved everything
  if (v.v >= 2) {
    g.x = n(wide(v.x, v.y), CLEAR.x - GLADER, WX + WRX, 300);
    g.y = n(v.y, WY - WRY, WY + WRY, 430);
  }
  const crop = (p, o) => {
      if (o?.s) {
        p.s = 1;
        p.t = n(o.t, 0, 1e6);
        p.c = w(o.c ?? p.z, CROPS.length - 1);
        if (CROPS[p.c].mix) p.t = Math.max(p.t, CROPS[p.c].time);
      }
      return p;
    },
    pos = (o) => ({
      x: Math.round(n(wide(o.x, o.y), WX - WRX * 1.1, WX + WRX * 1.1, WX)),
      y: Math.round(n(o.y, WY - WRY * 1.1, WY + WRY * 1.1, WY)),
      rot: rotOf(o),
    });
  if (v.v === 3) {
    const hue = (v) => w(v, SWATCHES.length - 1),
      wet = new Set(),
      dry = new Set();
    g.plots = A(v.plots)
      .slice(0, MAXBEDS + POND.length + GLASS.length)
      .filter((p) => p && (!p.w || (POND[p.w - 1] && !wet.has(p.w) && wet.add(p.w))))
      .filter((p) => !p.g || (GLASS[p.g - 1] && !dry.has(p.g) && dry.add(p.g)))
      .map((p) => {
        if (p.w) return crop(pondBed(p.w - 1), p);
        if (p.g) return crop({ g: p.g, x: 0, y: 0, rot: 0, z: 0, c: 0, s: 0, t: 0 }, p);
        const q = { ...pos(p), z: 0, c: 0, s: 0, t: 0 };
        q.z = q.c = zoneAt(q.x, q.y);
        if (p.st) q.st = 1;
        else if (p.v) q.v = hue(p.v);
        if (!q.v) delete q.v;
        return crop(q, p);
      });
    const one = new Set();
    g.objs = [];
    for (const o of A(v.objs).slice(0, MAXOBJ)) {
      if (!o || !Object.hasOwn(KIND, o.k) || isBed(o.k) || o.k === 'pond' || o.k === 'glassbed') continue;
      const d = DECOR.findIndex((q) => q[0] === o.k);
      if (KIND[o.k].fix || KIND[o.k].one || d >= 0 || o.k === 'alchemy') {
        if (d >= g.done || (d < 0 && one.has(o.k))) continue;
        one.add(o.k);
      }
      const q = { k: o.k, ...pos(o) };
      if (o.sc) q.sc = n(o.sc, 0.6, 1.6, 1);
      if (o.v && TINTED.has(o.k) && hue(o.v)) q.v = hue(o.v);
      g.objs.push(q);
    }
    for (const o of LAYOUT) if (KIND[o.k].fix && !one.has(o.k)) g.objs.push({ ...o });
    for (const k in KIND)
      if (!KIND[k].fix) {
        const c = w(v.store?.[k], 999);
        if (c) g.store[k] = c;
        // there is only one of each village house: standing, or put away
        if (KIND[k].one && c) one.has(k) ? delete g.store[k] : (g.store[k] = 1);
      }
    DECOR.forEach(([k], i) => {
      if (i >= g.done) delete g.store[k];
      else if (!one.has(k) && !g.store[k]) g.store[k] = 1;
    });
    for (const k of ['pond', 'glassbed', 'greenhouse']) delete g.store[k];
    g.found = LAND.map((l) => l.k).filter((k) => A(v.found).includes(k));
  } else {
    g.objs = copyLayout();
    g.plots.forEach((p, i) => crop(p, A(v.plots)[i]));
    DECOR.forEach(([k, , x, y, r], i) => {
      if (i < g.done) g.objs.push({ k, x, y, rot: r * STEP22 });
    });
  }
  g.jr = tidyJr(v.jr, g);
  const k = v.sky || {};
  g.sky = { k: w(k.k, 4), t: n(k.t, 0, EVENT_T), next: v.sky ? n(k.next, 0, 200) : 40, last: w(k.last, 4) };
  if (!g.sky.t) g.sky.k = 0;
  g.frags = A(v.frags)
    .slice(0, MAXFRAG)
    .filter((f) => f && Number.isFinite(f.x) && Number.isFinite(f.y))
    .map((f) => ({ x: wide(f.x, f.y), y: f.y }));
  for (const q in g.look) g.look[q] = w(v.look?.[q], LOOKN[q]);
  g.cosmetics = tidyCosmetics(v.cosmetics);
  // gardens from before there were seasons begin in spring, tonight
  g.season = SEASONS.some((q) => q.k === v.season) ? v.season : 'spring';
  {
    const now = Math.floor(g.moon / PHASE_T);
    g.seasonAt = Math.floor(n(v.seasonAt, 0, now, now));
  }
  tidyStory(v, g);
  tidyCraft(v, g);
  addPonds(g);
  addGlass(g);
  addSpots(g);
  tidyGlade(v, g);
  tidyMire(v, g);
  tidyPeak(v, g);
  tidyStar(v, g);
  tidyGate(v, g);
  tidySides(v, g);
  tidyMarket(v, g);
  tidyRoad(v, g);
  tidyRiver(v, g);
  g.pro = v.pro === 0 && g.act === 1 && !g.storyStep ? 0 : 1;
  g.near = g.near.map((_, i) => (Number.isInteger(v.near?.[i]) ? clamp(v.near[i], 0, 4) : 0));
  for (const k of MOONCALLS)
    if (Number.isInteger(v.called?.[k])) g.called[k] = clamp(v.called[k], 0, Math.floor(g.moon / PHASE_T));
  g.told = Array.isArray(v.told) ? TIPS.map((q) => q.id).filter((id) => v.told.includes(id)) : null;
  addGlade(g);
  addMire(g);
  addPeak(g);
  addStar(g);
  addGate(g);
  addFirst(g);
  for (const p of g.plots) if (!p.w && !p.s) p.z = p.c = openZone(p.x, p.y, g);
  return g;
}

try {
  Object.assign(set, JSON.parse(localStorage.getItem('luna1set')) || {});
} catch (e) {}

try {
  const v = JSON.parse(localStorage.getItem('luna1'));
  if (v && Array.isArray(v.plots)) {
    if (v.v !== 3) localStorage.setItem('luna1-before-world', JSON.stringify(v));
    // a copy of the garden as it was before the valley grew, just in case
    if (v.world === 2 && !localStorage.getItem('luna1-before-grow'))
      localStorage.setItem('luna1-before-grow', JSON.stringify(v));
    S = tidy(v);
    hasSave = S.started;
  }
} catch (e) {
  // a garden that can not be read is never thrown away: it is kept beside the new one
  try {
    const v = localStorage.getItem('luna1');
    if (v) localStorage.setItem('luna1-rescue', v);
  } catch (e) {}
  console.error('The saved garden could not be read', e);
  S = fresh();
}

let savedT = 0;

/* ============================================================================================================
   TESTING SWITCH (the V key). Not part of the game: it will be taken out later.
   While it is on everything is free, crops grow at once, and nothing in shops, Build Mode or the Wardrobe is locked.
   Luna's own dust, coins, seeds and flowers are put aside, and come back when it is switched off.
   To remove it: delete this block and the second one with setAdmin(), then follow the word "admin" through this file.
   ============================================================================================================ */
let admin = null; // what Luna really owns, while the switch is on

const PURSE = { dust: 99999, coins: 99999, shards: 999, bloom: 99, seeds: 99, basket: 99, ess: 9 },
  purse = () => Object.fromEntries(Object.keys(PURSE).map((k) => [k, structuredClone(S[k])])),
  // runs f with what Luna really owns, so saves and codes never hold the free riches
  asReal = (f) => {
    if (!admin || admin.of !== S) return f();
    const now = purse();
    Object.assign(S, structuredClone(admin.own));
    try {
      return f();
    } finally {
      Object.assign(S, now);
    }
  };

function adminTick() {
  if (!admin) return;
  if (admin.of !== S) admin = { of: S, own: purse() }; // another garden was loaded
  for (const k in PURSE) S[k] = Array.isArray(S[k]) ? S[k].map(() => PURSE[k]) : PURSE[k];
}
/* ===== end of the testing switch ===== */

function save(quiet) {
  if (!S.started || pro) return; // the clearing is not saved. It simply begins again
  const was = [S.x, S.y];
  if (ride) [S.x, S.y] = [STOPS[ride.to].door.x, STOPS[ride.to].door.y]; // never saved in the middle of the river
  try {
    localStorage.setItem(
      'luna1',
      asReal(() => JSON.stringify(S)),
    );
    hasSave = true;
    if (!quiet) savedT = 1.6;
  } catch (e) {}
  [S.x, S.y] = was;
}

function saveSet() {
  try {
    localStorage.setItem('luna1set', JSON.stringify(set));
  } catch (e) {}
  mixer();
  save();
}

// --- save codes: the whole garden packed into one line of text, with a check number to catch typing mistakes ---
const sum = (t) => {
    let h = 7;
    for (const c of t) h = (h * 31 + c.charCodeAt(0)) % 1679616;
    return h.toString(36).padStart(4, '0');
  },
  KN = Object.keys(KIND),
  STD = () => [...copyLayout(), ...DECOR.map(([k, , x, y, r]) => ({ k, x, y, rot: r * STEP22 }))],
  oKey = (o) => [o.k, o.x, o.y, o.rot || 0, o.sc || 1, o.st || 0, o.v || 0].join();

// only the differences from the standard layout go in the code, which keeps it short
function diffFrom(std, list, pack) {
  const left = new Map();
  list.forEach((o) => {
    const k = oKey(o);
    left.set(k, [...(left.get(k) || []), o]);
  });
  const gone = [],
    same = [];
  std.forEach((o, i) => {
    const m = left.get(oKey(o));
    m?.length ? same.push(m.shift()) : gone.push(i);
  });
  const extra = [...left.values()].flat();
  return { gone, extra: extra.map(pack), order: [...same, ...extra] };
}

function exportCode() {
  const r = Math.round,
    o = diffFrom(STD(), S.objs, (o) => [
      KN.indexOf(o.k),
      o.x,
      o.y,
      o.rot || 0,
      r((o.sc || 1) * 100),
      ...(o.v ? [o.v] : []),
    ]),
    b = diffFrom(
      plotsFor(),
      S.plots.filter((p) => !p.w && !p.g),
      (p) =>
        p.v ? [p.x, p.y, p.rot || 0, 0, p.v] : p.st ? [p.x, p.y, p.rot || 0, 1] : [p.x, p.y, p.rot || 0],
    ),
    d = [
      3,
      S.dust,
      S.coins,
      S.seeds,
      S.sel,
      S.up,
      r(S.x),
      r(S.y),
      r(S.lan),
      r(S.moon),
      S.stock,
      S.q.map((q) => [q.t, q.a ?? -1, q.n, q.r, q.h]),
      S.done,
      S.past,
      S.seen,
      b.order.flatMap((p, i) => (p.s ? [[i, p.c, r(p.t)]] : [])),
      o.gone,
      o.extra,
      b.gone,
      b.extra,
      S.store,
      S.found,
      S.hyb,
      ((j) => [j.h, j.chat, j.dust, j.moved, j.full, j.combo, j.mem, j.st, j.frag, j.sky])(S.jr),
      [S.sky.k, r(S.sky.t), r(S.sky.next), S.sky.last],
      S.frags.map((f) => [f.x, f.y]),
      [S.look.roof, S.look.cloth, S.look.lamp],
      [
        S.act,
        S.storyStep,
        +S.unlockedZones.marsh,
        +S.unlockedZones.cavern,
        S.shown,
        S.stall,
        S.pond,
        S.shards,
        S.shardAll,
        S.bloom,
        S.fest,
        S.ess,
        S.beacon,
        [S.sc.plant, S.sc.build, S.sc.pond],
        S.plots.flatMap((p) => (p.w && p.s ? [[p.w, p.c, r(p.t)]] : [])),
      ],
      [S.basket, RECIPES.map((q) => [S.inv[q.k] || 0, S.oil[q.k] || 0, r(S.fx[q.k] || 0)]), S.fr],
      [S.chest.dust, S.chest.coins, S.chest.n],
      [S.hv, S.quest, S.qseen, S.chatP, S.giftP],
      [S.cozyBest, S.cozyTold],
      1, // turns in this code are in degrees
      [
        S.cosmetics.skin,
        S.cosmetics.theme,
        S.cosmetics.pet,
        S.cosmetics.unlocked,
        Object.keys(WEAR).map((k) => S.cosmetics.wear[k] || 0),
      ],
      [S.glassSeen, S.plots.flatMap((p) => (p.g && p.s ? [[p.g, p.c, r(p.t)]] : []))],
      3, // the grown valley
      S.tiles,
      [S.met, S.favP],
      [seasonNo(), S.seasonAt],
      S.glade,
      S.mire,
      S.peak,
      S.star,
      S.pro,
      S.told,
      S.near,
      S.called,
      S.mg,
      S.travelers,
      S.arcs,
      S.market,
      S.road,
      S.mill,
      S.boat,
      S.play,
      S.wx,
    ];
  const t = btoa(JSON.stringify(d)).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
  return 'LUNA-' + sum(t) + '-' + t;
}

function readCode(text) {
  // returns a checked garden, or null if the code is damaged. Codes from before the wider world still work
  try {
    const m = /^LUNA-([0-9a-z]{4})-([\w-]+)$/.exec(text.replace(/\s+/g, ''));
    if (!m || sum(m[2]) !== m[1]) return null;
    const d = JSON.parse(atob(m[2].replace(/-/g, '+').replace(/_/g, '/')));
    if (d[0] !== 2 && d[0] !== 3) return null;
    const minus = (l, g) => {
      const s = new Set(g);
      return l.filter((_, i) => !s.has(i));
    };
    const deg = (r) => (d[32] ? r : r * STEP22), // older codes count steps
      // a code only lists what differs from the starting garden, so older ones need the starting garden of their time
      old = d[35] === 3 ? null : d[35] === 2 ? OLDSTD2 : OLDSTD,
      std = old
        ? old.map(([k, x, y, rot, c]) => ({ k: KN[k], x, y, rot, ...(c !== 100 && { sc: c / 100 }) }))
        : STD(),
      beds = plotsFor().map((p) => (old ? { ...p, x: wasX(p.x) - (old === OLDSTD ? p.z * GAP : 0) } : p));
    const plots =
      d[0] === 3
        ? [
            ...minus(beds, d[18]),
            ...d[19].map(([x, y, r, st, v]) => ({
              x,
              y,
              rot: deg(r),
              ...(st && { st: 1 }),
              ...(v && { v }),
            })),
          ]
        : beds;
    for (const [i, c, t] of d[15]) if (plots[i]) Object.assign(plots[i], { s: 1, c, t });
    const y = d[27],
      z = d[28],
      part = (i) => Object.fromEntries(RECIPES.map((q, k) => [q.k, z[1][k]?.[i]]));
    if (y) for (const [w, c, t] of y[14]) plots.push({ w, c, t, s: 1 });
    if (d[34]) for (const [g, c, t] of d[34][1]) plots.push({ g, c, t, s: 1 });
    return tidy({
      ...(y && {
        act: y[0],
        storyStep: y[1],
        unlockedZones: { marsh: y[2], cavern: y[3] },
        shown: y[4],
        stall: y[5],
        pond: y[6],
        shards: y[7],
        shardAll: y[8],
        bloom: y[9],
        fest: y[10],
        ess: y[11],
        beacon: y[12],
        sc: { plant: y[13][0], build: y[13][1], pond: y[13][2] },
      }),
      ...(d[34] && { glassSeen: d[34][0] }),
      ...(z && { basket: z[0], inv: part(0), oil: part(1), fx: part(2), fr: z[2] }),
      ...(d[31] && { cozyBest: d[31][0], cozyTold: d[31][1] }),
      ...(d[30] && { hv: d[30][0], quest: d[30][1], qseen: d[30][2], chatP: d[30][3], giftP: d[30][4] }),
      ...(d[29] && { chest: { dust: d[29][0], coins: d[29][1], n: d[29][2] } }),
      v: d[0],
      world: d[35],
      tiles: d[36],
      ...(d[37] && { met: d[37][0], favP: d[37][1] }),
      ...(d[38] && { season: SEASONS[d[38][0]]?.k, seasonAt: d[38][1] }),
      ...(d[39] && { glade: d[39] }),
      ...(d[40] && { mire: d[40] }),
      ...(d[41] && { peak: d[41] }),
      ...(d[42] && { star: d[42] }),
      ...(d[43] !== undefined && { pro: d[43] }),
      ...(d[44] && { told: d[44] }),
      ...(d[45] && { near: d[45] }),
      ...(d[46] && { called: d[46] }),
      ...(d[47] && { mg: d[47] }),
      ...(d[48] && { travelers: d[48] }),
      ...(d[49] && { arcs: d[49] }),
      ...(d[50] && { market: d[50] }),
      ...(d[51] && { road: d[51] }),
      ...(d[52] && { mill: d[52] }),
      ...(d[53] && { boat: d[53] }),
      ...(d[54] && { play: d[54] }),
      ...(d[55] && { wx: d[55] }),
      started: true,
      dust: d[1],
      coins: d[2],
      seeds: d[3],
      sel: d[4],
      up: d[5],
      x: d[6],
      y: d[7],
      lan: d[8],
      moon: d[9],
      stock: d[10],
      q: d[11].map(([t, a, n, r, h]) => (a >= 0 ? { t, a, n, r, h } : { t, n, r, h })),
      done: d[12],
      past: d[13],
      seen: d[14],
      plots,
      objs:
        d[0] === 3
          ? [
              ...minus(std, d[16]),
              ...d[17].map(([k, x, y, r, c, v]) => ({
                k: KN[k],
                x,
                y,
                rot: deg(r),
                ...(c !== 100 && { sc: c / 100 }),
                ...(v && { v }),
              })),
            ]
          : [],
      store: d[20],
      found: d[21],
      hyb: d[22],
      jr:
        d[23] &&
        (([h, chat, dust, moved, full, combo, mem, st, frag, sky]) => ({
          h,
          chat,
          dust,
          moved,
          full,
          combo,
          mem,
          st,
          frag,
          sky,
        }))(d[23]),
      sky: d[24] && { k: d[24][0], t: d[24][1], next: d[24][2], last: d[24][3] },
      frags: (d[25] || []).map(([x, y]) => ({ x, y })),
      look: d[26] && { roof: d[26][0], cloth: d[26][1], lamp: d[26][2] },
      cosmetics: d[33] && {
        skin: d[33][0],
        theme: d[33][1],
        pet: d[33][2],
        unlocked: d[33][3],
        wear: Object.fromEntries(Object.keys(WEAR).map((k, i) => [k, d[33][4]?.[i]])),
      },
    });
  } catch (e) {
    return null;
  }
}

const phase = () => Math.floor(S.moon / PHASE_T) % 4,
  ripe = (p) => p.s && p.t >= CROPS[p.c].time,
  rareNow = () => CROPS.findIndex((c) => c.moon === phase());

const seedFor = (z) => (S.sel > 2 && S.seeds[S.sel] > 0 ? S.sel : z);

// --- play state ---
let keys = {},
  goal = null,
  queue = [],
  plantQ = [],
  parts = [],
  pops = [],
  trail = [],
  mark = null,
  mouse = null,
  open = false,
  T = 0,
  cam = { x: 300, y: 380 },
  zoom = 1,
  face = 0,
  walk = 0,
  stepN = 0,
  hop = 0,
  combo = 0,
  comboT = 0,
  holdT = 0,
  sweep = false,
  follow = false,
  zone = 0,
  zoneT = 0,
  routeT = 0,
  tint = [...ZONES[0].sky],
  vw = 1,
  vh = 1,
  dpr = 1;

let fly = { x: 330, y: 380 },
  tip = 'Hi Luna! Plant your Moonflower seeds in the soil below.',
  tipT = 8,
  msgT = 0;

function say(t) {
  $('msg').textContent = t;
  $('msg').classList.add('on');
  msgT = 3.2;
}

function sparkle(x, y, z, c, n, pow = 1) {
  for (let i = 0; i < n; i++) {
    const a = rnd(0, TAU),
      v = rnd(20, 95) * pow;
    parts.push({
      x,
      y,
      z,
      vx: Math.cos(a) * v,
      vy: rnd(50, 170) * pow,
      vz: Math.sin(a) * v,
      l: rnd(0.6, 1.4),
      m: 1.4,
      c: C(c),
      s: rnd(9, 20),
    });
  }
}

const pop = (x, y, z, t, c = '#ffe9ae', k = 1) => pops.push({ x, y, z, t, c, k, a: 0 });

function tend(p, quiet, helper) {
  // helper is true when a Pebble-Beetle does it: the dust goes to the Harvest Chest
  // plant or harvest one bed
  if (!p.s) {
    const c = seedOf(p);
    if (S.seeds[c] < 1) {
      if (!quiet) {
        say('No ' + CROPS[c].n + ' seeds. Hoots sells them.');
        sfx.no();
      }
      return false;
    }
    S.seeds[c]--;
    Object.assign(p, { s: 1, t: 0, c });
    sparkle(p.x, 14, p.y, '#c9b8ff', 9, 0.6);
    sfx.plant(S.plots.indexOf(p));
    hop = 1;
    ev('plant', c);
    S.sc.plant++;
    if (c > 2) ev('rare', c);
    save(true);
    return true;
  }
  const c = CROPS[p.c];
  if (!ripe(p)) {
    if (!quiet) say(c.n + ' is still growing: ' + Math.ceil(c.time - p.t) + 's left.');
    return false;
  }
  if (!helper) {
    combo = comboT > 0 ? combo + 1 : 1;
    comboT = 3.5;
  }
  const full = c.moon !== undefined && phase() === 3,
    n =
      Math.round((c.give + (S.up[1] ? 2 : 0) + (S.up[2] ? 6 : 0)) * (full ? 2 : 1) * (skyIs(4) ? 1.5 : 1)) +
      (S.glade.spark === phaseNo() ? 2 : 0); // a wish from the well
  const mix = c.mix,
    coins = c.coins || 0,
    got = p.c;
  const J = S.jr;
  if (helper) {
    S.chest.dust += n;
    S.chest.coins += coins;
    S.chest.n++;
  } else {
    earn(n);
    S.coins += coins;
  }
  if (!known(got)) J.nw[0]++;
  J.h[got]++;
  S.basket[got]++;
  J.combo = Math.max(J.combo, combo);
  if (full) J.full++;
  p.s = 0;
  p.t = 0;
  if (mix) {
    p.c = p.z;
    pop(p.x, 86, p.y, '+' + coins + ' Moon Coins', '#d9e4ff', 0.85);
    if (!helper) sfx.chime();
  }
  sparkle(p.x, 26, p.y, c.col, full ? 46 : 22, full ? 1.5 : 1);
  if (full) sparkle(p.x, 30, p.y, '#fff3c4', 30, 1.8);
  pop(p.x, 52, p.y, '+' + n + ' Dust', full ? '#fff6d2' : '#ffe08a', full ? 1.35 : 1);
  if (full) pop(p.x, 86, p.y, 'Full Moon burst!', '#d9e4ff', 0.8);
  if (combo > 2 && !helper) pop(p.x + 34, 30, p.y, 'x' + combo, '#ffb7cf', 0.85);
  for (let i = 0; i < 3; i++) pops.push({ x: p.x + rnd(-24, 24), y: 34, z: p.y, heart: 1, a: -i * 0.08 });
  storyHarvest(p, c);
  if (!helper) {
    sfx.harvest(combo - 1);
    if (full) sfx.chime();
    hop = 1;
  } else if (Math.hypot(p.x - S.x, p.y - S.y) < 420) sfx.harvest(0);
  for (const k of mix || [got]) ev('harvest', k);
  if (full) ev('fullmoon', 0);
  if (combo >= 5 && !helper) ev('combo', 0, 5);
  save(helper);
  return true;
}

// --- cross-pollination: different crops in neighbouring beds may ripen into a secret hybrid ---
const neighbours = (p) =>
  S.plots.filter((q) => q !== p && q.s && Math.hypot(q.x - p.x, q.y - p.y) <= NEIGHBOUR);

const partners = (p) =>
  p.s && !ripe(p)
    ? neighbours(p)
        .map((q) => ({ q, h: recipe(p.c, q.c) }))
        .filter((o) => o.h >= 0)
    : [];

// Every miss makes a hybrid that is still undiscovered more likely: 30%, 50%, 70%, 90%, and then it is certain
const nearly = (mates) =>
  mates.reduce((a, m) => Math.max(a, S.hyb[m.h - FIRST_HYB] ? 0 : S.near[m.h - FIRST_HYB]), 0);

const mixChance = (n, p, mates = partners(p)) =>
  n
    ? Math.min(
        nearly(mates) ? 1 : 0.95,
        (Math.min(0.8, 0.3 + 0.15 * (n - 1) + (phase() === 3 ? 0.2 : 0)) + 0.2 * nearly(mates)) *
          (skyIs(3) ? 2 : 1) *
          (mothed.has(p) ? CRITTERS.mothHome.luck : 1),
      )
    : 0; // 30%, more with extra partners and under a Full Moon

let links = [],
  linkT = 0;

function findLinks() {
  links = [];
  const done = new Set();
  S.plots.forEach((p, i) => {
    for (const { q, h } of partners(p)) {
      const j = S.plots.indexOf(q),
        k = Math.min(i, j) + '-' + Math.max(i, j);
      if (!done.has(k)) {
        done.add(k);
        links.push({ p, q, h });
      }
    }
  });
}

function ripen(p, mates) {
  if (!mates.length) return;
  const most = nearly(mates);
  if (Math.random() >= mixChance(mates.length, p, mates)) {
    const k = [...new Set(mates.map((m) => m.h - FIRST_HYB))].filter((i) => !S.hyb[i]);
    for (const i of k) S.near[i] = Math.min(4, S.near[i] + 1);
    if (k.length && !pro) {
      tip = pick(
        Math.max(...k.map((i) => S.near[i])) > 2
          ? [
              'So close! I have a very good feeling about the next one.',
              'Those two nearly had it! Once more, Luna.',
            ]
          : ['Ooh, that was close! Try those two again.', 'Did you see that? They almost mixed!'],
      );
      tipT = 5;
    }
    return;
  }
  // the one that has been missed the most comes first
  const h = pick(
      most ? mates.filter((m) => !S.hyb[m.h - FIRST_HYB] && S.near[m.h - FIRST_HYB] === most) : mates,
    ).h,
    c = CROPS[h],
    i = h - FIRST_HYB,
    first = !S.hyb[i];
  S.hyb[i]++;
  S.near[i] = 0;
  if (first) S.jr.nw[0]++;
  p.c = h;
  p.t = c.time;
  sparkle(p.x, 34, p.y, c.col, 60, 1.7);
  sparkle(p.x, 40, p.y, '#ffffff', 26, 1.2);
  pop(p.x, 74, p.y, c.n + '!', '#fff3c4', 1.45);
  pop(p.x, 112, p.y, first ? 'New hybrid discovered!' : 'Cross-pollinated!', c.col, 0.95);
  for (let k = 0; k < 6; k++) pops.push({ x: p.x + rnd(-40, 40), y: 40, z: p.y, heart: 1, a: -k * 0.09 });
  sfx.hybrid();
  say(
    (first ? 'New hybrid discovered: ' : 'Your crops made a hybrid: ') +
      c.n +
      '! Harvest it for ' +
      c.give +
      ' Glow Dust and ' +
      c.coins +
      ' Moon Coins.',
  );
  msgT = 5.5;
  links = links.filter((l) => l.p !== p || !ripe(l.q));
  save();
}

function plantAll() {
  if (inGlass()) {
    const beds = S.plots.filter((p) => p.g && !p.s),
      left = S.sel >= 0 && S.seeds[S.sel] ? S.seeds[S.sel] : S.seeds.reduce((a, b) => a + b, 0);
    if (!beds.length) say('Every bed in the greenhouse is planted.');
    else if (!left) {
      say('You have no seeds. Hoots sells them.');
      sfx.no();
    } else {
      plantQ = beds.slice(0, left).map((p, i) => ({ p, t: i * 0.16 }));
      say('Planting ' + plantQ.length + (plantQ.length > 1 ? ' seeds' : ' seed') + ' in the greenhouse.');
    }
    return;
  }
  const z = openZone(S.x, S.y),
    e = S.plots
      .filter((p) => (p.w ? z === 1 : p.z === z) && !p.g && !p.s && !fogged(p.x, p.y))
      .sort((a, b) => Math.hypot(a.x - S.x, a.y - S.y) - Math.hypot(b.x - S.x, b.y - S.y));
  if (!e.length) {
    say('Every bed in the ' + ZONES[z].n + ' is planted.');
    return;
  }
  const rare = S.sel > 2 ? S.seeds[S.sel] : 0,
    have = S.seeds[z] + rare + (z === 1 && e.some((p) => p.w) ? S.seeds[0] : 0);
  if (!have) {
    say('No ' + CROPS[z].n + ' seeds. Hoots sells them.');
    sfx.no();
    return;
  }
  plantQ = e.slice(0, have).map((p, i) => ({ p, t: i * 0.11 }));
  say('Planting ' + plantQ.length + (plantQ.length > 1 ? ' seeds' : ' seed') + ' in the ' + ZONES[z].n + '.');
}

function newTask() {
  const pool = taskPool();
  const ok = pool.filter(
    (q) => canDo(q) && !S.q.some((o) => qKey(o) === qKey(q)) && !S.past.includes(qKey(q)),
  );
  return { ...pick(ok.length ? ok : pool.filter(canDo)), h: 0 };
}

// tasks that need a hidden area or the closed stall wait until the story opens them
const canDo = (q) =>
  q.t === 'harvest' || q.t === 'visit'
    ? q.a > 2 || zoneOpen(q.a)
    : q.t === 'talk'
      ? here(q.a)
      : q.t === 'sell' || q.t === 'buy'
        ? !!S.stall
        : q.t === 'rare' || q.t === 'fullmoon'
          ? rareOpen()
          : q.t !== 'up' || !UPS[q.a].shards || S.act > 2;

function fillTasks() {
  if (!S.q.length && !S.done) {
    S.q = [
      { t: 'harvest', a: 0, n: 5, r: 15, h: 0 },
      S.up[0] ? newTask() : { t: 'up', a: 0, n: 1, r: 25, h: 0 },
      { t: 'plant', n: 8, r: 12, h: 0 },
    ];
  }
  S.q = S.q.filter((q) => q.h >= q.n || canDo(q));
  while (S.q.length < 3) S.q.push(newTask());
}

function ev(t, a, n = 1) {
  for (const q of S.q)
    if (q.t === t && (q.a === undefined || q.a === a) && q.h < q.n) {
      q.h = Math.min(q.n, q.h + n);
      if (q.h >= q.n) {
        say('Task done: ' + qText(q) + '. Collect it at the task board.');
        sfx.chime();
        pop(S.x, 100, S.y, 'Task done!', '#bdf5dc', 0.95);
      }
    }
}

function claim(i) {
  const q = S.q[i];
  if (!q || q.h < q.n) return;
  earn(q.r);
  const friend = taskFriend(q),
    extra = befriend(friend, LOVE_TASK);
  S.done++;
  S.past = [...S.past, qKey(q)].slice(-5);
  S.q.splice(i, 1);
  S.q.splice(i, 0, newTask());
  sfx.big();
  const d = DECOR[S.done - 1];
  if (d) {
    const o = { k: d[0], x: d[2], y: d[3], rot: d[4] * STEP22 },
      fits = !whyNot(o);
    if (fits) {
      S.objs.push(o);
      settleNode(o);
      refresh();
      sparkle(o.x, 40, o.y, '#ffe9ae', 50, 1.4);
    } else S.store[d[0]] = 1;
    say('+' + q.r + ' Glow Dust. New decoration: ' + d[1] + (fits ? '!' : ', ready to place in Build Mode!'));
  } else say('+' + q.r + ' Glow Dust. ' + CAST[FRIENDS[friend]].n + ' is grateful!' + extra);
  pop(S.x, 90, S.y, '+' + q.r + ' Dust');
  save();
}

/* ===== Your layout: puts every saved object into the world, and works out what is in the way ===== */
const nodes = new Map(),
  lamps = [],
  things = () => [...S.objs, ...S.plots];

let solids = [],
  nav = null;

// place one object's model where its saved position says
function settleNode(o) {
  for (const w of NEWER)
    if (o.k && (HOUSES[w].k === o.k || (SPOTS[w].k === o.k && !homeOf(w)))) {
      const c = at(o, ...spotInfo(w, o).stand);
      crew[w].p = [c.x, 0, c.y];
      crew[w].face = ang(o);
      crew[w].on = true;
    }
  const k = kindOf(o),
    y = ang(o);
  if (k === 'home') {
    Object.assign(HOME, { x: o.x, y: o.y, rot: o.rot || 0, door: at(o, 0, 99) });
    house.p = [o.x, 0, o.y];
    house.r[1] = y;
    seatNimbus();
    return;
  }
  if (k === 'stall') {
    Object.assign(OWL, { x: o.x, y: o.y, rot: o.rot || 0, door: at(o, 0, 77) });
    stall.p = [o.x, 0, o.y];
    stall.r[1] = y;
    stall.cache = null;
    seatOwl();
    return;
  }
  if (k === 'board') {
    Object.assign(BOARD, { x: o.x, y: o.y, rot: o.rot || 0, door: at(o, 0, 48) });
    board.p = [o.x, 0, o.y];
    board.r[1] = y;
    board.cache = null;
    return;
  }
  let n = nodes.get(o);
  if (!n) {
    lowPoly = /tree|willow|pine|evergreen|bush/.test(k);
    n = mk[k]();
    lowPoly = false;
    if (o.v) tintModel(n, k, o.v);
    n.still = !idle[k];
    n.wide = 130;
    if (isBed(k) || k === 'pond' || k === 'glassbed') {
      n.crop = new Node();
      n.crop.wide = 110;
      n.key = '';
      world.push(n.crop);
    }
    nodes.set(o, n);
    world.push(n);
  }
  n.p = [o.x, 0, o.y];
  n.r[1] = y;
  const s = o.sc || 1;
  n.s = [s, s, s];
  n.cache = null;
  if (n.crop) n.crop.p = [o.x, o.w ? 9 : 7, o.y];
  if (isHouse(k)) n.wide = 170;
  if (k === 'moongate') n.wide = 260;
  if (k === HOUSES.cat.k) seatNimbus();
  if (k === 'greenhouse') {
    n.wide = 190;
    placeGlass(S, o);
    for (const p of S.plots) if (p.g) settleNode(p);
  }
}

function dropNode(o) {
  const n = nodes.get(o);
  if (!n) return;
  nodes.delete(o);
  for (const q of [n, n.crop]) {
    const i = world.indexOf(q);
    if (q && i >= 0) world.splice(i, 1);
  }
}

function relight() {
  lamps.length = 0;
  for (const o of S.objs) {
    const g = GLOWS[o.k];
    if (g && (o.k !== 'stall' || S.stall) && gladeLit(o.k)) {
      const p = at(o, g[0], g[2]);
      lamps.push([p.x, g[1], p.y, g[3], g[4], o.k === 'board' ? 0.7 : 0.9]);
    }
  }
  for (const l of LAND) lamps.push([l.x, l.h, l.y + l.hd * 0.8, 330, l.l, 0.85]);
  lamps.push(...WILDLAMPS, ...marketLamps(), ...roadLamps(), ...riverLamps());
}

// after anything has moved: tuck grass away, and note what Luna has to walk around
function refresh() {
  marketShow();
  roadShow();
  riverShow();
  relight();
  syncLegs();
  syncLeaves();
  const F = things().map((o) => foot(o));
  for (const t of tufts) {
    // no grass on paths or in water, but reeds like to stand in it
    const under = tileAt(t.x, t.y);
    t.n.on =
      (under < 2 || (under === 3 && t.k === 'reeds')) &&
      Math.hypot((t.x - MARKET.x) / 108, (t.y - MARKET.y) / 131) > 1 && // nothing grows through the market
      !riverTaken(t.x, t.y) &&
      !F.some((b) => {
        if (Math.abs(b.x - t.x) > b.R || Math.abs(b.y - t.y) > b.R) return false;
        const [u, v] = local(b, t.x, t.y);
        return Math.abs(u) < b.w + 3 && Math.abs(v) < b.d + 3;
      });
  }
  solids = [];
  const box = (o, [cx, cz, w, d]) => {
    const c = at(o, cx, cz);
    solids.push({ x: c.x, y: c.y, a: ang(o), w, d, R: Math.hypot(w, d) });
  };
  for (const o of S.objs) {
    const s = KIND[o.k].s;
    if (typeof s === 'number') solids.push({ x: o.x, y: o.y, c: s * (o.sc || 1), R: s * (o.sc || 1) });
    else if (s)
      for (const b of s) {
        box(o, b);
        solids[solids.length - 1].water = o.k === 'lilypond';
      }
    if (o.k === 'home' && S.up[1]) box(o, [148, 14, 46, 46]);
  }
  for (const n of NATURE)
    solids.push({
      x: n.x,
      y: n.y,
      a: n.a,
      w: n.w * 0.9,
      d: n.d * 0.88,
      R: n.R,
      water: n.k === 'pool' || n.k === 'river',
    });
  marketSolids();
  roadSolids();
  riverSolids();
  bridges = S.objs
    .filter((o) => o.k === 'bridge')
    .map((o) => ({ x: o.x, y: o.y, a: ang(o), w: 74, d: 20, R: 77 }))
    .concat(FIXED);
  nav = null;
  syncCritters();
  updateCozy();
  syncClearing();
}

function syncLayout() {
  awake = true;
  for (const w of NEWER) crew[w].on = false;
  loadTiles(S.tiles);
  applyLook();
  for (const o of [...nodes.keys()]) dropNode(o);
  for (const o of things()) settleNode(o);
  syncStory();
  clearOfMist();
  refresh();
}

// 'the soil bed', but 'Hoots’ stall'
const theName = (k) => (k === 'stall' ? KIND[k].n : 'the ' + KIND[k].n.toLowerCase());

// the feet of the two posts of anything in HANGS, or null
function postsOf(o) {
  const w = HANGS[o.k];
  return w ? [-w, w].map((x) => ({ ...at(o, x, 0), a: ang(o), w: 8, d: 7, R: 10.7 })) : null;
}

// '' when an object fits, otherwise the reason it does not
function whyNot(o) {
  const b = foot(o),
    c = Math.cos(b.a),
    s = Math.sin(b.a);
  for (const [u, v] of [
    [0, 0],
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1],
  ])
    if (edgeD(b.x + c * u * b.w + s * v * b.d, b.y - s * u * b.w + c * v * b.d) > 0.955)
      return 'Too close to the forest edge';
  if (wildAt(b.x, b.y, 44)) return 'This land stays wild. Build in one of the three biomes';
  if (fogged(b.x + Math.abs(c) * b.w + Math.abs(s) * b.d, b.y)) return 'The mist is too thick here';
  const [u, v] = local(b, S.x, S.y);
  if (Math.hypot(Math.max(0, Math.abs(u) - b.w), Math.max(0, Math.abs(v) - b.d)) < 15)
    return 'Luna is standing here';
  for (const f of S.frags) {
    const [p, q] = local(b, f.x, f.y);
    if (Math.abs(p) < b.w + 12 && Math.abs(q) < b.d + 12) return 'A Star Fragment is here';
  }
  // something that hangs between two posts only needs dry ground under the posts
  const posts = postsOf(o);
  if (!WATEROK.includes(kindOf(o)) && (posts ? posts.some((q) => tileAt(q.x, q.y) === 3) : wetUnder(b)))
    return posts ? 'Both posts have to stand on dry ground' : 'There is water here';
  if (o.k === 'bridge' && !reachesLand(o))
    return 'A bridge has to reach land, or join the end of another bridge';
  const over = (a, c) => (a === 'bridge' && c === 'lilypond') || (a === 'greenhouse' && c === 'glassbed');
  for (const n of NATURE)
    if (
      !(o.k === 'bridge' && n.k === 'pool') &&
      (posts && n.k === 'pool' ? posts : [b]).some((q) => overlap(q, n))
    )
      return 'Too close to ' + n.n;
  if (overlap(b, { x: JARAT.x, y: JARAT.y, a: 0, w: 16, d: 14, R: 22 })) return 'Too close to the glow jar';
  if (roadN.some((n) => overlap(b, roadFoot(n.p[0], n.p[2])))) return 'Too close to a lamp post';
  for (const q of things())
    if (
      q !== o &&
      !(o.k === 'bridge' && q.k === 'bridge' && Math.hypot(o.x - q.x, o.y - q.y) > 100 && joins(o, q)) &&
      !over(kindOf(o), kindOf(q)) &&
      !over(kindOf(q), kindOf(o)) &&
      overlap(b, foot(q))
    )
      return 'Too close to ' + theName(kindOf(q));
  return doorstep(o, b);
}

// nobody can be walled in by accident: the place where Luna stands to talk, or to use something, stays free
function doorstep(o, b) {
  const own = { owl: 'stall', cat: 'cottage', tasks: 'board' },
    house = /house$/.test(o.k),
    on = (f, d) => {
      const [u, v] = local(f, d.x, d.y);
      return Math.abs(u) < f.w + 8 && Math.abs(v) < f.d + 8;
    },
    front = (q) => at(q, KIND[q.k].dx || 0, q.k === 'alchemy' ? 44 : KIND[q.k].f[3] + 16),
    spots = S.objs.filter((q) => q !== o && (q.k === 'alchemy' || (PLACES[q.k] && !/lamp\d$/.test(q.k))));
  if (KIND[kindOf(o)]?.s) {
    for (const [k, d] of NEAR())
      if (!house && own[k] !== o.k && on(b, d))
        return 'Leave a little room in front of ' + (k === 'tasks' ? 'the Task Board' : CAST[k].n);
    for (const q of spots)
      if (on(b, front(q)))
        return (
          'Leave a little room in front of ' + (/^(turtle|bakery)$/.test(q.k) ? nameOf(q.k) : theName(q.k))
        );
  }
  if (o.k === 'alchemy' || PLACES[o.k]) {
    const d = front(o);
    for (const q of S.objs)
      if (q !== o && KIND[q.k].s && on(foot(q), d))
        return 'It needs a little room in front, so Luna can use it';
  }
  return '';
}

// --- walking: slide around solid things, and find a way round when something is between Luna and her goal ---
const PAD = 12;

// bridges let Luna cross water
let bridges = [];

const bridgeAt = (x, y, pad = 0) =>
    bridges.find((b) => {
      const [u, v] = local(b, x, y);
      return Math.abs(u) < b.w + pad && Math.abs(v) < b.d + pad;
    }),
  bridgeY = (x, y) => {
    const b = bridgeAt(x, y);
    return b ? (19.4 * Math.cos((local(b, x, y)[0] / b.w) * 1.45) - 0.4) * (b.h || 1) : 0;
  };

function pushOut(p) {
  for (const b of solids) {
    const dx = p.x - b.x,
      dy = p.y - b.y;
    if (Math.abs(dx) > b.R + PAD || Math.abs(dy) > b.R + PAD) continue;
    if (b.water) {
      const q = bridgeAt(p.x, p.y, 12);
      if (q) {
        // the rails only matter over the water. On the bank Luna may step off to the side
        const [e, f] = local(b, p.x, p.y);
        if (Math.abs(e) > b.w + 2 || Math.abs(f) > b.d + PAD) continue;
        // stay between the rails
        const [u, v] = local(q, p.x, p.y),
          m = clamp(v, 3 - q.d, q.d - 3),
          c = Math.cos(q.a),
          s = Math.sin(q.a);
        if (m !== v && Math.abs(u) < q.w) {
          p.x = q.x + c * u + s * m;
          p.y = q.y - s * u + c * m;
        }
        continue;
      }
    }
    if (b.c) {
      const d = Math.hypot(dx, dy),
        r = b.c + PAD;
      if (d < r) {
        const k = r / (d || 1);
        p.x = b.x + (d ? dx : 1) * k;
        p.y = b.y + dy * k;
      }
      continue;
    }
    const [u, v] = local(b, p.x, p.y),
      w = b.w + PAD,
      h = b.d + PAD;
    if (Math.abs(u) < w && Math.abs(v) < h) {
      let U = u,
        V = v;
      if (w - Math.abs(u) < h - Math.abs(v)) U = Math.sign(u || 1) * w;
      else V = Math.sign(v || 1) * h;
      const c = Math.cos(b.a),
        s = Math.sin(b.a);
      p.x = b.x + c * U + s * V;
      p.y = b.y - s * U + c * V;
    }
  }
  for (const z of [1, 2])
    if (!zoneOpen(z) && p.x > fogX(z, p.y) - FOGPAD) {
      p.x = fogX(z, p.y) - FOGPAD;
      if (mistT <= 0 && p === S) {
        mistT = 9;
        tip = 'The mist is too thick. Look for the Waylight on the path.';
        tipT = 4;
      }
    }
  if (edgeD(p.x, p.y) <= 0.965) return;
  const w = p.x < -560 ? woodNear(p.x, p.y) : null;
  if (w && w.d <= 0) return;
  let { x, y } = p;
  for (let i = 0; i < 8 && edgeD(x, y) > 0.965; i++) {
    x += (WX - x) * 0.006;
    y += (WY - y) * 0.006;
  }
  // back to the valley or back to the hidden wood, whichever is nearer
  if (w && w.d < 200 && (edgeD(x, y) > 0.965 || w.d < Math.hypot(x - p.x, y - p.y))) {
    const k = w.h / (w.d + w.h);
    x = w.x + (p.x - w.x) * k;
    y = w.y + (p.y - w.y) * k;
  }
  p.x = x;
  p.y = y;
}

const CS = 26,
  WEST = 42, // extra columns for the hidden wood
  NX = Math.ceil((WRX * 2.2) / CS) + WEST,
  NY = Math.ceil((WRY * 2.2) / CS),
  OX = WX - WRX * 1.1 - WEST * CS,
  OY = WY - WRY * 1.1,
  cellOf = (x, y) => clamp(((y - OY) / CS) | 0, 0, NY - 1) * NX + clamp(((x - OX) / CS) | 0, 0, NX - 1),
  midOf = (i) => ({ x: OX + ((i % NX) + 0.5) * CS, y: OY + (((i / NX) | 0) + 0.5) * CS });

let rim = null;

function buildNav() {
  if (!rim) {
    rim = new Uint8Array(NX * NY);
    for (let i = 0; i < rim.length; i++) {
      const m = midOf(i);
      rim[i] = edgeD(m.x, m.y) > 0.96 && woodOut(m.x, m.y) > -6 ? 1 : 0;
    }
  }
  nav = rim.slice();
  if (!zoneOpen(1) || !zoneOpen(2))
    for (let i = 0; i < nav.length; i++) {
      const m = midOf(i);
      if (fogged(m.x + 6, m.y)) nav[i] = 1;
    }
  for (const b of solids) {
    const R = b.R + PAD + CS;
    for (let y = b.y - R; y <= b.y + R; y += CS)
      for (let x = b.x - R; x <= b.x + R; x += CS) {
        const i = cellOf(x, y),
          m = midOf(i);
        if (b.water && bridgeAt(m.x, m.y, -2)) continue;
        if (
          b.c
            ? Math.hypot(m.x - b.x, m.y - b.y) < b.c + PAD + 3
            : (([u, v]) => Math.abs(u) < b.w + PAD + 3 && Math.abs(v) < b.d + PAD + 3)(local(b, m.x, m.y))
        )
          nav[i] = 1;
      }
  }
}

const openLine = (a, b) => {
  const d = Math.hypot(b.x - a.x, b.y - a.y),
    n = Math.ceil(d / 11);
  for (let i = 0; i <= n; i++)
    if (nav[cellOf(a.x + ((b.x - a.x) * i) / n, a.y + ((b.y - a.y) * i) / n)]) return false;
  return true;
};

function freeNear(p) {
  const c = cellOf(p.x, p.y);
  if (!nav[c]) return c;
  let best = -1,
    bd = 1e9;
  for (let r = 1; r < 9 && best < 0; r++)
    for (let y = -r; y <= r; y++)
      for (let x = -r; x <= r; x++) {
        const i = c + y * NX + x;
        if (i < 0 || i >= nav.length || nav[i]) continue;
        const m = midOf(i),
          d = Math.hypot(m.x - p.x, m.y - p.y);
        if (d < bd) {
          bd = d;
          best = i;
        }
      }
  return best;
}

// Everywhere that Luna can walk to from her own front door. Worked out again when the layout changes
let walked = null,
  walkedOf = null;

function canReach(x, y) {
  if (!nav) buildNav();
  if (walkedOf !== nav) {
    walkedOf = nav;
    walked = new Uint8Array(nav.length);
    const s0 = freeNear(HOME.door),
      Q = s0 < 0 ? [] : [s0];
    if (s0 >= 0) walked[s0] = 1;
    while (Q.length) {
      const i = Q.pop(),
        X = i % NX;
      for (const j of [X ? i - 1 : -1, X < NX - 1 ? i + 1 : -1, i - NX, i + NX])
        if (j >= 0 && j < nav.length && !nav[j] && !walked[j]) {
          walked[j] = 1;
          Q.push(j);
        }
    }
  }
  const c = cellOf(x, y);
  for (const d of [0, 1, -1, NX, -NX, NX + 1, NX - 1, 1 - NX, -1 - NX]) if (walked[c + d]) return true;
  return false;
}

// plain: keep to the middle of every step instead of cutting corners
function route(a, b, plain, again) {
  if (!nav) buildNav();
  const e0 = freeNear(b);
  if (e0 < 0) return [b];
  if (nav[cellOf(b.x, b.y)]) b = midOf(e0);
  if (!plain && openLine(a, b)) return [b];
  const s0 = freeNear(a);
  if (s0 < 0) return [b];
  const g = new Float32Array(nav.length).fill(1e9),
    from = new Int32Array(nav.length).fill(-1),
    E = midOf(e0),
    H = [],
    h = (i) => Math.hypot((i % NX) - (e0 % NX), ((i / NX) | 0) - ((e0 / NX) | 0));
  const up = (f, i) => {
      let k = H.push([f, i]) - 1;
      while (k) {
        const p = (k - 1) >> 1;
        if (H[p][0] <= H[k][0]) break;
        [H[p], H[k]] = [H[k], H[p]];
        k = p;
      }
    },
    down = () => {
      const t = H[0],
        l = H.pop();
      if (H.length) {
        H[0] = l;
        let k = 0;
        for (;;) {
          let c = k * 2 + 1;
          if (c >= H.length) break;
          if (c + 1 < H.length && H[c + 1][0] < H[c][0]) c++;
          if (H[k][0] <= H[c][0]) break;
          [H[c], H[k]] = [H[k], H[c]];
          k = c;
        }
      }
      return t;
    };
  g[s0] = 0;
  up(h(s0), s0);
  while (H.length) {
    const [f, i] = down();
    if (i === e0) break;
    if (f > g[i] + h(i) + 0.01) continue;
    const x = i % NX;
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
      [1, 1],
      [1, -1],
      [-1, 1],
      [-1, -1],
    ]) {
      if (x + dx < 0 || x + dx >= NX) continue;
      const j = i + dx + dy * NX;
      if (j < 0 || j >= nav.length || nav[j] || (dx && dy && (nav[i + dx] || nav[i + dy * NX]))) continue;
      const q = g[i] + (dx && dy ? 1.414 : 1);
      if (q < g[j] - 1e-4) {
        g[j] = q;
        from[j] = i;
        up(q + h(j), j);
      }
    }
  }
  if (from[e0] < 0) {
    // one of the two ends is in a narrow corner, such as behind a stall or beside the fountain. Go by way of the open ground next to it
    if (again) return [b];
    canReach(E.x, E.y); // works out where the open ground is
    const near = (q) => {
      const c0 = cellOf(q.x, q.y);
      let m1 = null,
        d1 = 1e9;
      for (let y = -6; y <= 6; y++)
        for (let x = -6; x <= 6; x++) {
          const i = c0 + y * NX + x;
          if (!walked[i]) continue;
          const m = midOf(i),
            d = Math.hypot(m.x - q.x, m.y - q.y);
          if (d < d1) {
            d1 = d;
            m1 = m;
          }
        }
      return m1;
    };
    const m0 = walked[s0] ? a : near(a),
      m1 = walked[e0] ? b : near(b);
    if (!m0 || !m1) return [b];
    return [...(m0 === a ? [] : [m0]), ...route(m0, m1, plain, true), ...(m1 === b ? [] : [b])];
  }
  const P = [b];
  for (let i = from[e0]; i >= 0 && i !== s0; i = from[i]) P.push(midOf(i));
  P.reverse();
  if (plain) return P;
  const out = [];
  let c = a,
    i = 0;
  while (i < P.length) {
    let j = P.length - 1;
    while (j > i && !openLine(c, P[j])) j--;
    out.push(P[j]);
    c = P[j];
    i = j + 1;
  }
  return out;
}

/* ===== Nightly weather and rare sky events ===== */

const wx = [0, 0, 0, 0, 0];

const skyIs = (k) => S.sky.k === k,
  growRate = () => (skyIs(2) ? 1.25 : 1);

let falls = [],
  streaks = [],
  fallT = 0;

const fragNodes = new Map();

// Moonbow Nights come to well-loved gardens, and more often at the highest level
const pickSky = (last) =>
  pick(
    [1, 2, 3, ...(cozy.level >= BOW_LEVEL ? [4] : []), ...(cozy.level > 4 ? [4] : [])].filter(
      (k) => k !== last,
    ),
  );

function skyPhase() {
  if (!S.sky.k && Math.random() < 0.6 + SKY_BONUS * (cozy.level - 1)) S.sky.next = rnd(5, 28);
} // each new moon phase may bring something

function startSky(k) {
  S.sky = { k, t: EVENT_T, next: 0, last: k };
  S.jr.sky[k - 1]++;
  say(SKIES[k].n + '! ' + SKIES[k].d);
  msgT = 6;
  sfx.chime();
  fallT = 2.5;
  save(true);
}

function skyTick(dt) {
  const s = S.sky;
  if (s.k) {
    if ((s.t -= dt) <= 0) {
      say('The ' + SKIES[s.k].n.toLowerCase() + ' fades away.');
      S.sky = { k: 0, t: 0, next: 0, last: s.k };
    } else if (s.k === 1 && (fallT -= dt) <= 0) {
      fallT = rnd(6, 10);
      const p = S.frags.length + falls.length < MAXFRAG && landing();
      if (p) falls.push({ ...p, t: 1.25 });
    }
  } else if (s.next > 0 && (s.next -= dt) <= 0) startSky(pickSky(s.last));
  for (const f of falls)
    if ((f.t -= dt) <= 0) {
      f.done = 1;
      S.frags.push({ x: f.x, y: f.y });
      sparkle(f.x, 16, f.y, '#ffe9ae', 44, 1.4);
      sfx.land();
      say('A Star Fragment landed nearby!');
      save(true);
    }
  falls = falls.filter((f) => !f.done);
}

function landing() {
  for (let i = 0; i < 40; i++) {
    const a = rnd(0, TAU),
      r = rnd(150, 480),
      x = Math.round(S.x + Math.cos(a) * r),
      y = Math.round(S.y + Math.sin(a) * r);
    if (fragFits(x, y)) return { x, y };
  }
  return null;
}

function fragFits(x, y) {
  if (edgeD(x, y) > 0.9) return false;
  if (tileAt(x, y) === 3) return false;
  const b = { x, y, a: 0, w: 20, d: 18, R: 27 };
  if (!nav) buildNav();
  return (
    !nav[cellOf(x, y)] &&
    canReach(x, y) &&
    !NATURE.some((n) => overlap(b, n)) &&
    !things().some((o) => overlap(b, foot(o)))
  );
}

function collectFrag(f) {
  const i = S.frags.indexOf(f);
  if (i < 0) return;
  S.frags.splice(i, 1);
  S.jr.frag++;
  const wisp = S.travelers.cloudwatcher.s === 2;
  sparkle(f.x, 20, f.y, '#fff3c4', 50, 1.6);
  hop = 1;
  sfx.big();
  if (Math.random() < 0.35) {
    const k = 3 + ((Math.random() * 4) | 0);
    S.seeds[k]++;
    pop(f.x, 60, f.y, '+1 ' + CROPS[k].n + ' seed', CROPS[k].col, 1.1);
    say('The Star Fragment held a rare ' + CROPS[k].n + ' seed!');
  } else {
    const n = 10 + ((Math.random() * 11) | 0);
    S.coins += n;
    pop(f.x, 60, f.y, '+' + n + ' Moon Coins', '#d9e4ff', 1.1);
    say('The Star Fragment turned into ' + n + ' Moon Coins!');
  }
  if (wisp) tvDone('cloudwatcher', 'It is still warm. Wisp would love to hold it for a moment.');
  save();
}

const syncFrags = () => {
  for (const [f, n] of fragNodes)
    if (!S.frags.includes(f)) {
      world.splice(world.indexOf(n), 1);
      fragNodes.delete(f);
    }
  for (const f of S.frags) {
    let n = fragNodes.get(f);
    if (!n) {
      n = mk.fragment();
      fragNodes.set(f, n);
      world.push(n);
    }
    n.p = [f.x, 4 + Math.sin(T * 2 + f.x) * 3, f.y];
    n.r[1] = T * 0.9 + f.x;
  }
};

// how each event looks. wx fades each one in and out
function skyColour(sky) {
  const a = wx[3],
    s = 0.5 + 0.5 * Math.sin(T * 0.22),
    d = wx[2];
  return sky.map((v, i) => {
    v += ([0.16 + 0.22 * s, 0.46 - 0.14 * s, 0.6 + 0.08 * s][i] - v) * 0.5 * a;
    return v + ([0.3, 0.42, 0.56][i] - v) * 0.45 * d;
  });
}

function drawSky(cm, dt, title) {
  for (let k = 1; k < 5; k++) wx[k] += ((!title && S.sky.k === k ? 1 : 0) - wx[k]) * Math.min(1, dt * 1.1);
  const g = Math.max(0.35, set.glow);
  syncFrags();
  drawFog(cm, dt);
  fogN = sprN;
  if (wx[2] > 0.02)
    for (let i = 0; i < 26; i++) {
      const wide = vw > vh ? Math.max(cm.hx * 3.2, cm.hy * 4) : 0, // square, so it fills the view at any angle
        W2 = Math.max(wide, cm.hx * 3.2) + 300,
        D2 = Math.max(wide, cm.hy * 4) + 300,
        x = ((((i * 0.618 * W2 + T * (7 + (i % 5) * 3) - cam.x) % W2) + W2) % W2) - W2 / 2 + cam.x,
        z = (((((i / 26) * D2 + Math.sin(T * 0.1 + i) * 50 - cam.y) % D2) + D2) % D2) - D2 / 2 + cam.y;
      spr(
        x,
        15,
        z,
        250 + (i % 4) * 70,
        0.55,
        0.72,
        0.86,
        (0.24 * wx[2] * (0.75 + 0.25 * Math.sin(T * 0.4 + i))) / g,
      );
    }
  if (wx[3] > 0.02)
    for (let r = 0; r < 3; r++)
      for (let i = 0; i < 24; i++) {
        const u = i / 23 - 0.5,
          q = turned(
            u * cm.hx * 3.4,
            -cm.hy * (1.5 - r * 1.0) + Math.sin(u * 7 + T * 0.32 + r * 2) * cm.hy * 0.34,
          ),
          v = 0.5 + 0.5 * Math.sin(u * 5 + T * 0.25 + r * 1.7);
        spr(
          cam.x + q.x,
          150 + 30 * Math.sin(u * 9 + T * 0.5 + r),
          cam.y + q.y,
          cm.hy * 0.62,
          0.1 + 0.62 * v,
          0.95 - 0.7 * v,
          0.62 + 0.33 * v,
          (0.075 * wx[3] * (0.7 + 0.3 * Math.sin(T * 0.9 + i * 0.8 + r))) / g,
        );
      }
  if (wx[4] > 0.02) {
    // a wide, soft arch of moonlight
    const B = [
      [1, 0.5, 0.66],
      [1, 0.78, 0.5],
      [1, 0.96, 0.62],
      [0.55, 1, 0.76],
      [0.5, 0.8, 1],
      [0.78, 0.6, 1],
    ];
    B.forEach((c, r) => {
      const R = cm.hx * 0.95 - r * cm.hy * 0.085;
      for (let i = 0; i <= 34; i++) {
        const a = (i / 34) * Math.PI,
          e = Math.min(1, Math.sin(a) * 2.6 + 0.12),
          q = turned(Math.cos(a) * R, cm.hy * 0.25 - Math.sin(a) * (cm.hy * 1.55 - r * cm.hy * 0.12));
        spr(
          cam.x + q.x,
          120,
          cam.y + q.y,
          cm.hy * 0.24,
          c[0],
          c[1],
          c[2],
          (0.19 * e * wx[4] * (0.85 + 0.15 * Math.sin(T * 0.7 + i * 0.5))) / g,
        );
      }
    });
  }
  veilN = sprN;
  drawCritters(cm);
  const tail = (x, y, z, dx, dy, dz, n, s, a) => {
    for (let i = 0; i < n; i++) {
      const k = 1 - i / n;
      spr(
        x + dx * i,
        y + dy * i,
        z + dz * i,
        s * (0.25 + 0.75 * k),
        1,
        0.86 + 0.1 * k,
        0.55 + 0.4 * k,
        a * k * k,
      );
    }
  };
  if (wx[1] > 0.05) {
    if (dt && streaks.length < 5 && Math.random() < dt * 1.5) {
      const q = turned(rnd(-0.4, 1.4) * cm.hx, rnd(-1.6, 0.5) * cm.hy);
      streaks.push({
        x: cam.x + q.x,
        z: cam.y + q.y,
        y: rnd(170, 300),
        l: 1,
        v: turned(-560, 170), // always falls to the lower left of the screen
        t: turned(13, -4),
      });
    }
  }
  for (const q of streaks) {
    q.l -= dt * 1.05;
    q.x += dt * q.v.x;
    q.z += dt * q.v.y;
    q.y -= dt * 60;
    if (q.l > 0) tail(q.x, q.y, q.z, q.t.x, 1.6, q.t.y, 16, 30, 1.1 * Math.sin(Math.PI * q.l));
  }
  streaks = streaks.filter((q) => q.l > 0);
  for (const f of falls) tail(f.x + f.t * 330, 14 + f.t * 520, f.y - f.t * 90, 9, 14, -2.4, 20, 54, 1.3);
}

/* ===== Styles: cottage themes, Luna's outfits and lantern colours ===== */

const lookOf = (k) => {
  const o = LOOKS[k].o,
    i = S.look[k];
  return o[i] && (admin || o[i].u[0]()) ? o[i] : o[0];
};

// remember which parts of the models each colour belongs to
const partsOf = (root, hex) => {
  const out = [],
    c = C(hex),
    w = (n) => {
      if (n.g && n.g.c === c) out.push(n.g);
      n.k.forEach(w);
    };
  w(root);
  return out;
};

const RP = LOOKS.roof.o[0].c.map((h, i) => partsOf(i > 3 ? shed : house, h));

// extra touches for each theme, hidden until chosen
const trimG = [null, G(house), G(house), G(house)],
  onRoof = (s, t, z) => {
    const i = clamp(Math.round((s < 0 ? t : 1 - t) * (roofC.length - 1)), 0, roofC.length - 1),
      [x, y] = roofC[i];
    return [x * 99, 90 + y * 58, z];
  };

for (let i = 0; i < 16; i++) {
  const p = onRoof(i % 2 ? 1 : -1, 0.1 + 0.36 * hz(i, 1), -52 + hz(i, 2) * 108);
  P(trimG[1], Star, ['#ffcf6a', '#e8703f', '#f5a04c'][i % 3], p[0], p[1] + 5, p[2], 5, 5, 1.6, {
    r: 1,
    o: 0.6,
    rot: [-1.2, hz(i) * 3, 0],
  });
}

for (const [x, z, s] of [
  [-46, 78, 1],
  [-62, 72, 0.7],
  [48, 80, 0.85],
]) {
  P(trimG[1], Ball, '#f08a3c', x, 9 * s, z, 12 * s, 9.5 * s, 11 * s);
  P(trimG[1], Cyl, '#7fa06a', x, 19 * s, z, 1.8 * s, 3.4 * s, 1.8 * s, { o: 0.5 });
}

for (let i = 0; i < 13; i++) {
  const p = onRoof(i % 2 ? 1 : -1, 0.08 + 0.38 * hz(i, 3), -50 + hz(i, 4) * 104);
  P(trimG[2], Ball, i % 3 ? '#8fc47f' : '#a9d68c', p[0], p[1] + 2, p[2], 9 + hz(i) * 7, 5, 8 + hz(i, 5) * 6, {
    o: 0.7,
  });
  if (i % 2)
    P(trimG[2], Ball, ['#ffc3d4', '#fff0c4'][i % 4 > 1 ? 1 : 0], p[0], p[1] + 8, p[2] + 3, 2.6, 2.4, 2.6, {
      e: 0.25,
      o: 0.4,
    });
}

for (const s of [-1, 1])
  for (let i = 0; i < 5; i++)
    P(trimG[2], Ball, i % 2 ? '#7fb07a' : '#96c987', s * (88 - i * 1.5), 42 - i * 8, 66, 5.4, 6, 4, {
      o: 0.6,
    });

for (let i = 0; i < 9; i++) {
  const s = i % 2 ? 1 : -1,
    z = -54 + i * 11,
    p = i % 3 ? onRoof(s, 0.2 + 0.18 * hz(i), z) : [0, 148, Math.min(-14, z - 30)];
  P(trimG[3], Gem, ['#d9b8ff', '#a9d8ff', '#ffc0ee'][i % 3], p[0], p[1] + 9, p[2], 5, 14 + hz(i, 2) * 6, 5, {
    e: 0.55,
    r: 1,
    sp: 0.95,
    rot: [0, 0, i % 3 ? -s * 0.6 : 0],
  });
}

for (const s of [-1, 1])
  P(trimG[3], Gem, '#c9b0ff', s * 98, 48, 62, 4.4, 12, 4.4, { e: 0.6, r: 1, sp: 0.95 });

shine(trimG[3], '#b79cff', 210, 0.2, 0, 120, 30);

let lampC = LOOKS.lamp.o[0].l;

// --- the Wardrobe: something can be worn once locked is false, or its id is in S.cosmetics.unlocked ---
const canWear = (o) =>
    o.locked === false || (!o.locked && !o.cost) || !!admin || S.cosmetics.unlocked.includes(o.id),
  worn = (list, id) => list.find((o) => o.id === id && canWear(o)) || list[0];

// the choice made for one part of Luna, if there is one
const wearing = (k) => WEAR[k].o.find((o) => o.id === S.cosmetics.wear[k] && canWear(o));

// everything Luna has on. over: something she is only trying on, [part, option]
function outfit(over = []) {
  const sk = worn(SKINS, S.cosmetics.skin).colors,
    c = sk.leaf ? sk : lookOf('cloth'),
    w = (k) => (over[0] === k ? over[1] : wearing(k)),
    hat = w('hat')?.k;
  return {
    leaf: c.leaf,
    bag: w('bag')?.c || c.bag,
    cape: w('cloak') ? w('cloak').c : c.cape,
    wings: c.wings,
    hat: hat === 'sprout' ? null : hat,
    lamp: w('glow')?.l || sk.lamp || lookOf('lamp'),
  };
}

function applyLook() {
  // a Wardrobe choice goes over the styles earned from Nimbus. Classic lets those show
  const th = worn(COTTAGE_THEMES, S.cosmetics.theme).colors,
    r = th.roof ? { c: th.roof, e: th.glow } : lookOf('roof'),
    me = outfit(),
    extra = th.roof ? th.extra : LOOKS.roof.o.indexOf(r);
  RP.forEach((g, i) =>
    g.forEach((q) => {
      q.c = C(r.c[i]);
      if (i !== 3) q.e = r.e || 0;
    }),
  );
  trimG.forEach((n, i) => {
    if (n) n.on = i === extra;
  });
  dressLuna(luna, me);
  lampC = me.lamp.l;
  syncBuddy();
}

// --- the companion that follows Luna ---
let buddy = null;

function syncBuddy() {
  const o = COMPANIONS.find((q) => q.id === S.cosmetics.pet && canWear(q) && mk[q.modelKey]);
  if (buddy?.o === o) return;
  if (buddy) world.splice(world.indexOf(buddy.n), 1);
  buddy = o ? { o, n: mk[o.modelKey](), x: S.x - 46, y: S.y + 14, f: 0, w: 0 } : null;
  if (!buddy) return;
  if (buddy.n.load) buddy.n.load.on = false; // a beetle on a walk carries nothing
  world.push(buddy.n);
}

function buddyTick(dt) {
  if (!buddy) return;
  const dx = S.x - buddy.x,
    dy = S.y - buddy.y,
    d = Math.hypot(dx, dy),
    near = 52;
  if (d > 600) Object.assign(buddy, { x: S.x - 46, y: S.y + 14 });
  else if (d > near) {
    const v = Math.min(d - near, Math.max(60, (d - near) * 4) * dt);
    buddy.x += (dx / d) * v;
    buddy.y += (dy / d) * v;
    if (v > 0.2) buddy.w += dt;
    turnTo(buddy, Math.atan2(dx, dy), dt * 7);
  } else buddy.w = Math.ceil(buddy.w * 2.2) / 2.2; // finish the last hop
  const still = d <= near + 1,
    fl = buddy.o.flies;
  idle[buddy.o.modelKey]?.(buddy.n, buddy.o.modelKey === 'beetle' && still ? 0 : T);
  buddy.n.r[1] = buddy.f;
  buddy.n.p = [
    buddy.x,
    bridgeY(buddy.x, buddy.y) +
      (fl ? fl + Math.sin(T * 2.3) * 7 : still ? 0 : Math.abs(Math.sin(buddy.w * 2.2 * Math.PI)) * 8),
    buddy.y,
  ];
}

// the Style page, beside the real cottage and the real Luna
let catTab = 0,
  styleOn = 'roof';

const styling = () => mode === 'play' && open === 'cat' && catTab === 1;

function catTabs(b, again) {
  const bar = el('div', 'tabs');
  bar.setAttribute('role', 'tablist');
  ['Upgrades', 'Style'].forEach((t, i) => {
    const q = el('button', 'tab' + (i === catTab ? ' on' : ''), t);
    q.type = 'button';
    q.setAttribute('role', 'tab');
    q.setAttribute('aria-selected', i === catTab);
    q.onclick = () => {
      catTab = i;
      sfx.tap();
      again();
    };
    bar.append(q);
  });
  b.append(bar);
}

function stylePage(b, again) {
  b.append(
    el(
      'p',
      'sub',
      S.up.some((u) => u)
        ? 'Pick a look and see it straight away.'
        : 'Build a cottage upgrade and I can start decorating!',
    ),
  );
  for (const k in LOOKS) {
    const L = LOOKS[k];
    b.append(el('h3', 'lkh', L.n));
    const row = el('div', 'lk');
    L.o.forEach((o, i) => {
      const ok = !!admin || !!o.u[0](),
        on = lookOf(k) === o,
        q = el('button', 'sw' + (on ? ' on' : '') + (ok ? '' : ' shut'));
      q.type = 'button';
      q.setAttribute('aria-pressed', on);
      const c = el('i');
      c.style.background = `linear-gradient(135deg,${o.s[0]} 50%,${o.s[1]} 50%)`;
      q.append(c, el('b', '', o.n));
      if (!ok) {
        q.append(el('span', '', o.u[1]));
        q.setAttribute('aria-disabled', 'true');
      }
      q.onclick = () => {
        styleOn = k;
        if (!ok) {
          sfx.no();
          say(o.n + ': ' + o.u[1] + ' to unlock.');
          return;
        }
        S.look[k] = i;
        // the newest choice wins, so a Wardrobe piece in the same spot comes off
        if (k === 'roof') S.cosmetics.theme = 'classic';
        else if (worn(SKINS, S.cosmetics.skin).colors[k === 'lamp' ? 'lamp' : 'leaf'])
          S.cosmetics.skin = 'classic';
        if (k === 'cloth') (delete S.cosmetics.wear.cloak, delete S.cosmetics.wear.bag);
        if (k === 'lamp') delete S.cosmetics.wear.glow;
        applyLook();
        sfx.chime();
        if (k === 'roof') sparkle(HOME.x, 120, HOME.y + 50, o.s[0], 40, 1.4);
        else sparkle(S.x, 40, S.y, o.s[0], 24, 1);
        save();
        again();
      };
      row.append(q);
    });
    b.append(row);
  }
}

/* ===== Menus, shop, dialogue and portraits ===== */
const el = (tag, cls, text) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
};

const icons = {},
  icon = (k) => {
    if (!icons[k]) icons[k] = snap(k, 96).toDataURL();
    const i = el('img');
    i.src = icons[k];
    i.alt = '';
    return i;
  };

const pill = (text, fn, cls = '') => {
  const b = el('button', 'pill ' + cls, text);
  b.type = 'button';
  b.onclick = () => {
    wake();
    if (performance.now() - openedAt < 260) return;
    fn(b);
  };
  b.onpointerenter = () => {
    const a = document.activeElement;
    if (a && a !== b && a.classList.contains('pill')) a.blur();
  };
  return b;
};

let openedAt = 0;

// --- portraits, drawn live so faces can blink, talk and change mood ---
const LINE = '#6b3f35';

function portrait(cv2, who, mood, talk) {
  const x = cv2.getContext('2d'),
    t = performance.now() / 1000,
    k = cv2.width / 100,
    mv = talk ? Math.abs(Math.sin(t * 15)) : 0,
    blink = t % 3.6 < 0.13;
  x.setTransform(k, 0, 0, k, 0, 0);
  x.clearRect(0, 0, 100, 100);
  x.lineCap = x.lineJoin = 'round';
  const E = (a, b, rx, ry, f, ln = 3, r = 0) => {
      x.beginPath();
      x.ellipse(a, b, rx, ry, r, 0, TAU);
      x.fillStyle = f;
      x.fill();
      if (ln) {
        x.strokeStyle = LINE;
        x.lineWidth = ln;
        x.stroke();
      }
    },
    L = (p, w = 3, c = LINE, f) => {
      x.beginPath();
      x.moveTo(p[0], p[1]);
      for (let i = 2; i < p.length; i += 4) x.quadraticCurveTo(p[i], p[i + 1], p[i + 2], p[i + 3]);
      if (f) {
        x.closePath();
        x.fillStyle = f;
        x.fill();
      }
      x.strokeStyle = c;
      x.lineWidth = w;
      x.stroke();
    };
  x.save();
  x.beginPath();
  x.arc(50, 50, 47, 0, TAU);
  x.clip();
  const g = x.createLinearGradient(0, 0, 0, 100);
  g.addColorStop(0, '#2f2f62');
  g.addColorStop(1, '#6a4f8a');
  x.fillStyle = g;
  x.fillRect(0, 0, 100, 100);
  for (const [a, b, r] of [
    [16, 24, 1.4],
    [82, 18, 1.7],
    [88, 44, 1.1],
    [10, 52, 1.1],
    [66, 9, 1.2],
  ]) {
    x.globalAlpha = 0.5 + 0.5 * Math.sin(t * 2 + a);
    E(a, b, r, r, '#fff3c9', 0);
  }
  x.globalAlpha = 1;
  const y = Math.sin(t * 2) * 1.2 + (mood === 'wow' ? -2 : 0);
  x.translate(0, y);
  const eye = (a, b, n, side) => {
      const shut = blink && mood !== 'wow';
      if (mood === 'happy' || (mood === 'wink' && side > 0)) {
        L([a - n, b + n * 0.4, a, b - n * 1.1, a + n, b + n * 0.4], 3.4);
      } else if (shut || mood === 'sleepy') {
        L([a - n, b, a, b + n * 0.9, a + n, b], 3.2);
      } else {
        const q = mood === 'wow' ? 1.22 : 1;
        E(a, b, n * 0.85 * q, n * 1.1 * q, '#43292f', 0);
        E(a - n * 0.25, b - n * 0.4, n * 0.32 * q, n * 0.36 * q, '#fff', 0);
        E(a + n * 0.3, b + n * 0.45, n * 0.16, n * 0.16, '#fff', 0);
      }
    },
    cheek = (a, b) => {
      x.globalAlpha = 0.65;
      E(a, b, 6, 3.8, '#ff9c9c', 0);
      x.globalAlpha = 1;
    },
    shade = (a, b, rx, ry) => {
      x.globalAlpha = 0.16;
      E(a, b, rx, ry, '#3c235a', 0);
      x.globalAlpha = 1;
    };
  if (who === 'owl') {
    E(50, 104, 33, 30, '#b18a70');
    E(50, 106, 21, 24, '#f4e3cd', 0);
    L([26, 34, 14, 22, 17, 8, 32, 16, 42, 22], 3.4, LINE, '#b18a70');
    L([74, 34, 86, 22, 83, 8, 68, 16, 58, 22], 3.4, LINE, '#b18a70');
    E(50, 49, 33, 30, '#b18a70');
    shade(56, 66, 28, 12);
    E(36, 49, 15.5, 16, '#fbeedb', 2.4);
    E(64, 49, 15.5, 16, '#fbeedb', 2.4);
    eye(37, 49, 8, -1);
    eye(63, 49, 8, 1);
    L([50, 57, 44, 58, 45, 62, 50, 70 + mv * 3, 55, 62], 2.6, LINE, '#f3b04f');
    if (mv > 0.3) L([46, 64, 50, 66, 54, 64], 2);
    cheek(24, 64);
    cheek(76, 64);
    x.globalAlpha = 0.5;
    E(38, 28, 8, 3.4, '#fff', 0, -0.35);
    x.globalAlpha = 1;
    if (mood === 'proud') {
      L([28, 33, 36, 29, 44, 34], 3);
      L([72, 33, 64, 29, 56, 34], 3);
    }
  } else if (who === 'cat') {
    E(52, 106, 30, 28, '#a3979c');
    for (const s of [-1, 1]) {
      L(
        [50 + s * 13, 32, 50 + s * 20, 10, 50 + s * 31, 12, 50 + s * 37, 20, 50 + s * 32, 44],
        3.4,
        LINE,
        '#a3979c',
      );
      L(
        [50 + s * 20, 29, 50 + s * 24, 18, 50 + s * 28, 20, 50 + s * 31, 26, 50 + s * 28, 34],
        0.1,
        '#f0a7a0',
        '#f0a7a0',
      );
    }
    E(50, 53, 34, 28, '#a3979c');
    shade(56, 70, 28, 10);
    for (const a of [-9, 0, 9]) L([50 + a, 27, 50 + a * 0.9, 33, 50 + a * 0.8, 37], 3.6, '#82757e');
    E(50, 66, 13, 9.5, '#d6cccd', 0);
    eye(35, 53, 7.5, -1);
    eye(65, 53, 7.5, 1);
    E(50, 61, 3, 2.2, '#e88f88', 2);
    L([42, 67, 46, 71, 50, 66, 54, 71, 58, 67], 2.4);
    if (mv > 0.25) E(50, 71 + mv, 3, 2.4 * mv + 1, '#a0504e', 1.6);
    cheek(24, 64);
    cheek(76, 64);
    for (const s of [-1, 1])
      for (const a of [0, 5])
        L([50 + s * 30, 62 + a, 50 + s * 38, 60 + a * 1.3, 50 + s * 46, 60 + a * 1.8], 1.6, '#82757e');
    x.save();
    L([28, 81, 50, 92, 72, 81], 7);
    L([28, 81, 50, 92, 72, 81], 4, '#ff9a5a');
    E(50, 89, 4.6, 4.6, '#ffd98a', 2.2);
    if (open === 'cat') {
      const s = 0.55 + 0.45 * Math.sin(t * 6);
      x.globalAlpha = 0.55 * s;
      E(50, 89, 9, 9, '#ffe9a0', 0);
      x.globalAlpha = 1;
      for (let i = 0; i < 4; i++) {
        const k = Math.max(0, Math.sin(t * 5 + i * 1.7)),
          a = t + i * 1.57,
          X = 50 + Math.cos(a) * 10,
          Y = 87 + Math.sin(a) * 7,
          q = 3.6 * k;
        x.beginPath();
        x.moveTo(X, Y - q);
        x.quadraticCurveTo(X, Y, X + q, Y);
        x.quadraticCurveTo(X, Y, X, Y + q);
        x.quadraticCurveTo(X, Y, X - q, Y);
        x.quadraticCurveTo(X, Y, X, Y - q);
        x.fillStyle = '#fff8dc';
        x.fill();
      }
    }
    x.restore();
  } else if (who === 'marsh') {
    // Sionann: an otter with a scarf and a reed hat
    const fur = '#a87b5f',
      cream = '#f4e4cc';
    E(50, 110, 28, 30, fur);
    E(50, 114, 18, 24, cream, 0);
    for (const s of [-1, 1]) {
      E(50 + s * 32, 39, 9, 9, fur);
      E(50 + s * 32.4, 39.6, 4.8, 5, '#e8b7a6', 0);
    }
    E(50, 55, 36, 27.5, fur);
    E(50, 67, 26, 14, cream, 0);
    shade(55, 73, 27, 8);
    // the reed hat, and the lily that grew on it
    E(48, 30, 28, 6.4, '#d9bd7a', 2.8, -0.09);
    L([26, 29, 34, 21, 46, 9, 49, 8, 53, 9, 62, 17, 69, 25], 2.8, LINE, '#e6cd8f');
    L([27, 30.6, 48, 33, 69, 26.4], 3.4, '#b8955a');
    E(65, 25, 8, 3.2, '#5f9f78', 2, -0.1);
    for (const [p, q] of [
      [-4, 0],
      [4, 0],
      [-2, -3],
      [2, -3],
    ])
      E(65 + p, 21.4 + q, 3.2, 3.8, '#ffc3dd', 1.6, p * 0.07);
    E(65, 21.4, 2, 2, '#ffe59a', 1.2);
    eye(34, 50, 6.8, -1);
    eye(66, 50, 6.8, 1);
    cheek(22, 62);
    cheek(78, 62);
    for (const s of [-1, 1]) {
      for (const [p, q] of [
        [60, 57],
        [64, 64],
        [68, 71],
      ])
        L([50 + s * 13, p, 50 + s * 25, (p + q) / 2 - 0.6, 50 + s * 37, q], 1.4, '#fff8ea');
    }
    if (mv > 0.25) E(50, 73 + mv * 1.6, 4.4, 2.6 * mv + 1.4, '#a0504e', 2);
    for (const s of [-1, 1]) E(50 + s * 6.6, 65, 8.4, 6.6, cream, 0);
    L([42, 69.6, 46, 73, 50, 68.6, 54, 73, 58, 69.6], 2.4);
    E(50, 60, 5.4, 3.8, '#4d3640', 0);
    E(48.4, 58.8, 1.5, 0.9, '#fff', 0);
    // the scarf
    L([25, 82, 50, 93, 75, 82], 11);
    L([25, 82, 50, 93, 75, 82], 7.4, '#4f9a96');
    E(64, 96, 5.4, 10, '#4f9a96', 2.4, -0.12);
    L([59.4, 98, 64, 99.4, 69, 98], 2.4, '#f3dca4');
  } else if (who === 'silk') {
    const f = Math.sin(t * 2.4) * 0.05;
    for (const s of [-1, 1]) {
      E(50 + s * 33, 88, 13, 15, '#a888c9', 2.6, -s * (0.5 + f));
      E(50 + s * 33.4, 89, 8, 10, '#d9c2ea', 0, -s * (0.5 + f));
      E(50 + s * 36, 58, 17, 25, '#b795d6', 2.8, s * (0.5 + f));
      E(50 + s * 36, 58, 12, 19, '#d5bdea', 0, s * (0.5 + f));
      E(50 + s * 39.4, 52, 6.6, 6.8, '#fbe0a8', 0);
      E(50 + s * 39.4, 52, 3.2, 3.4, '#8a62a6', 0);
      E(50 + s * 39.4 - 1, 50.8, 1.1, 1.1, '#fff', 0);
    }
    // a round, fluffy body, with two tiny feet under the ruff
    E(50, 112, 27, 28, '#fdf0e2');
    L([25, 104, 50, 109, 75, 104], 5, '#d9c2ea');
    for (const s of [-1, 1]) {
      const X = 50 + s * 27,
        Y = 9 + Math.sin(t * 2.6 + s) * 1.2;
      for (let i = 1; i < 9; i++) {
        const u = i / 8.6,
          p = (1 - u) * (1 - u) * 9 + 2 * u * (1 - u) * 13 + u * u * (X - 50) * s,
          q = (1 - u) * (1 - u) * 33 + 2 * u * (1 - u) * 18 + u * u * Y,
          w = 1.6 + 5 * Math.sin(Math.PI * (0.14 + u * 0.78));
        for (const o of [-1, 1])
          E(50 + s * p + o * w * 0.75, q - w * 0.35, w, 1.3, i % 2 ? '#c9a6dd' : '#d9bfea', 0.8, o * -0.6);
      }
      L([50 + s * 9, 33, 50 + s * 13, 18, X, Y], 2.4, '#7f619e');
    }
    for (const s of [-1, 1]) E(50 + s * 7, 97, 3.4, 3.8, '#7f619e', 2);
    for (let i = -3; i < 4; i++)
      E(50 + i * 8.4, 90 - Math.abs(i) * 1.8, 7.4, 6.4, i % 2 ? '#f0c983' : '#f7dba6', 2);
    for (let i = -3; i < 4; i++)
      E(50 + i * 7.8, 82 - Math.abs(i) * 1.8, 7, 6.2, i % 2 ? '#fffaf2' : '#fdf0e2', 2);
    E(50, 54, 30, 26.5, '#fdf0e2');
    shade(55, 70, 23, 8);
    for (const p of [-7, 7, 0]) E(50 + p, 29 - (p ? 0 : 1.6), 6.4, 5.4, '#fffaf2', p ? 1.8 : 0);
    eye(37, 55, 8, -1);
    eye(63, 55, 8, 1);
    L([44.5, 66.5, 50, 71 + mv * 4, 55.5, 66.5], 2.6, LINE, mv > 0.25 ? '#a0504e' : undefined);
    cheek(26, 66);
    cheek(74, 66);
  } else if (who === 'bram') {
    // broad shoulders, an apron, and a hat that only just fits in the picture
    E(50, 110, 37, 30, '#8d8798');
    E(50, 112, 25, 27, '#fff0dc', 2);
    L([27, 88, 50, 99, 73, 88], 7, '#e58aa6');
    for (const s of [-1, 1]) {
      E(50 + s * 27, 37, 8, 8, '#4a4358');
      E(50 + s * 27, 38, 4.4, 4.4, '#e8a9a4', 0);
    }
    E(50, 57, 33, 26, '#fbf4ea');
    for (const s of [-1, 1]) E(50 + s * 15.5, 53, 9.4, 17, '#4a4358', 0, s * 0.3);
    for (const q of [
      [38, 17],
      [62, 17],
      [50, 12],
    ])
      E(q[0], q[1], 13, 11, '#fff8ee', 2.6);
    E(50, 20, 17, 10, '#fff8ee', 0);
    L([32, 33, 50, 27, 68, 33], 9, LINE);
    L([32, 33, 50, 27, 68, 33], 5, '#fff8ee');
    for (const s of [-1, 1]) {
      if ((blink && mood !== 'wow') || mood === 'sleepy' || mood === 'happy' || (mood === 'wink' && s > 0))
        L([50 + s * 14 - 5.5, 56, 50 + s * 14, 49, 50 + s * 14 + 5.5, 56], 3, '#fbf4ea');
      else {
        E(50 + s * 14, 54, 6.4, 7, '#241f30', 0);
        E(50 + s * 14 - 1.8, 51.4, 2.3, 2.5, '#fff', 0);
        E(50 + s * 14 + 1.9, 56.6, 1.1, 1.1, '#fff', 0);
      }
    }
    E(50, 65, 11, 8, '#fff8ee', 0);
    E(50, 61, 5, 3.8, '#4a4358', 0);
    L([43, 68, 50, 73 + mv * 4, 57, 68], 2.6, LINE, mv > 0.25 ? '#a0504e' : undefined);
    cheek(25, 67);
    cheek(75, 67);
  } else {
    // his tail hangs behind him, and it shines while he talks
    const lit1 = talk ? 0.72 + 0.28 * Math.sin(t * 11) : 0.35,
      q = x.createRadialGradient(73, 82, 4, 73, 82, 52);
    q.addColorStop(0, `rgba(255,222,110,${0.45 + 0.55 * lit1})`);
    q.addColorStop(1, 'rgba(255,222,110,0)');
    x.fillStyle = q;
    x.fillRect(0, 0, 100, 100);
    const f = Math.sin(t * 22) * 0.12;
    x.globalAlpha = 0.75;
    E(17, 46, 12, 25, '#cdeee6', 2.4, -0.7 + f);
    E(83, 46, 12, 25, '#cdeee6', 2.4, 0.7 - f);
    x.globalAlpha = 1;
    E(76, 85, 16, 14.5, '#ffd766', 2.8, 0.3);
    x.globalAlpha = 0.35 + 0.65 * lit1;
    E(77, 87, 10.5, 9.5, '#fff6c4', 0, 0.3);
    x.globalAlpha = 1;
    E(52, 98, 23, 22, '#a5745a');
    for (const s of [-1, 1]) {
      L([50 + s * 7, 31, 50 + s * 7, 18, 50 + s * 14, 15.5], 3.2, '#4c5a38');
      E(50 + s * 15.5, 14.5, 4.8, 4.8, talk ? '#ffe894' : '#ffd25e', 2.4);
    }
    E(50, 54, 30, 27, '#a9c47e');
    E(50, 66, 21, 13, '#c6da9c', 0);
    eye(37, 55, 7.2, -1);
    eye(63, 55, 7.2, 1);
    L([44, 66, 50, 71 + mv * 4, 56, 66], 2.6, LINE, mv > 0.25 ? '#a0504e' : undefined);
    cheek(26, 66);
    cheek(74, 66);
    x.globalAlpha = 0.5;
    E(40, 37, 7, 3, '#fff', 0, -0.35);
    x.globalAlpha = 1;
  }
  x.restore();
  x.beginPath();
  x.arc(50, 50, 47, 0, TAU);
  x.strokeStyle = '#e0b071';
  x.lineWidth = 3.4;
  x.stroke();
}

let talkS = null,
  flyTip = 0;

const canUp = (i) => S.dust >= UPS[i].cost && S.shards >= (UPS[i].shards || 0);

function hello(who) {
  {
    // a new part of their own story comes first
    const i = FRIENDS.indexOf(who),
      st = questStep(i),
      nw = NEWER.indexOf(who);
    if (nw >= 0 && !S.met[nw]) {
      S.met[nw] = 1;
      save(true);
      return SPOTS[who].intro;
    }
    if (st && S.qseen[i] <= S.quest[i]) {
      S.qseen[i] = S.quest[i] + 1;
      return [who === 'cat' ? 'proud' : 'wow', st.ask];
    }
    // then, once, what they think of the growing Sanctuary
    if (S.cozyTold[i] < S.cozyBest && (who !== 'owl' || S.stall)) {
      S.cozyTold[i] = S.cozyBest;
      return COZY_TALK[who][S.cozyBest - 2];
    }
  }
  const ph = phase(),
    r = CROPS[rareNow()];
  if (who === 'bram')
    return !S.mire.treats && !S.jr.chat[5]
      ? ['happy', BRAMBLE[0]]
      : raining()
        ? ['happy', 'Come in under the awning, dear, you’re dripping. I’ve something warm just coming out.']
        : S.mill.s > 3
          ? ['proud', 'The mice are minding the mill. I only hope that somebody is minding the mice.']
          : ['happy', BRAMBLE[1 + (phaseNo() % (BRAMBLE.length - 1))]];
  if (who === 'owl' && !S.stall)
    return [
      'sleepy',
      'The dark took my lantern, so the stall is closed. ' +
        STALL_COST +
        ' Glow Dust would light it again. Hoo. Please.',
    ];
  if (who === 'owl')
    return [
      ['sleepy', 'wink', 'proud', 'wow'][ph],
      PHASES[ph] + ' tonight, so I have ' + many(rareNow()) + '. They leave when the moon turns.',
    ];
  if (who === 'cat')
    return S.up.every((u) => u)
      ? ['happy', 'Purrfect. The cottage is finished. Now I nap professionally.']
      : [
          'wink',
          canUp(S.up.indexOf(0))
            ? 'You have enough dust for the ' + UPS[S.up.indexOf(0)].n + '. Shall we build?'
            : 'Next up: the ' +
              UPS[S.up.indexOf(0)].n +
              '. Bring me ' +
              UPS[S.up.indexOf(0)].cost +
              ' Glow Dust' +
              (UPS[S.up.indexOf(0)].shards
                ? ' and ' + UPS[S.up.indexOf(0)].shards + ' Moonshards from the Cavern.'
                : '.'),
        ];
  if (who === 'marsh')
    return skyIs(2)
      ? ['wow', 'A Dew Night! No can needed. Sit with me and watch everything grow.']
      : S.favP[0] !== phaseNo() && S.plots.some((p) => p.s && !ripe(p))
        ? ['wink', 'Your beds look thirsty. I could call a little rain, if you like.']
        : ['happy', 'The water is still tonight. That means it is listening.'];
  if (who === 'silk')
    return S.lan < 55 && S.favP[1] !== phaseNo()
      ? ['wow', 'Oh, your poor lantern! Hold still. I can mend that light.']
      : SHARDS.some((_, i) => shardUp(i))
        ? ['wink', 'The crystals are chiming. There are Moonshards waiting, if you listen for them.']
        : ['happy', 'I am trying a new pattern. It is called Luna Walking Home.'];
  // Pip gathers every hint that is true right now and gives the next one each time you visit
  const tips = [],
    up = S.up.indexOf(0),
    task = S.q.find((q) => q.h >= q.n),
    moonPlant = S.plots.filter((p) => p.s && CROPS[p.c].moon !== undefined);
  const st = storyNow();
  if (st) tips.push(['wink', st.t + '. ' + st.h]);
  if (ph === 3)
    tips.push(
      moonPlant.some(ripe)
        ? ['wow', 'Full Moon! Your moon crop is ripe, so harvest it now for double dust!']
        : moonPlant.length
          ? ['wow', 'Full Moon tonight! If your moon crops ripen before it passes, they give double dust.']
          : S.seeds.slice(3).some((n) => n)
            ? ['wow', 'Full Moon tonight! Plant your rare seeds soon. Moon crops give double dust.']
            : ['wow', 'Full Moon tonight! Moon crops give double dust, and Hoots has Moonpearl Roses.'],
    );
  if (task)
    tips.push(['proud', 'You finished a task: ' + qText(task) + '. Collect your reward at the task board!']);
  if (up >= 0 && canUp(up))
    tips.push(['wink', 'You have enough dust for the ' + UPS[up].n + '. Nimbus can build it right now!']);
  if (S.sky.k) tips.push(['wow', SKIES[S.sky.k].n + '! ' + SKIES[S.sky.k].d]);
  if (S.plots.some(ripe)) tips.push(['wow', 'Something is glowing! A plant is ready to harvest.']);
  if (S.found.length < LAND.length && S.done > 0)
    tips.push([
      'happy',
      'There is more valley to see! You have found ' +
        S.found.length +
        ' of ' +
        LAND.length +
        ' landmarks. Follow the paths.',
    ]);
  if (links.length)
    tips.push([
      'wow',
      'See the sparkles between your beds? Those crops might make a hybrid when they ripen!',
    ]);
  else if (!S.hyb.some((n) => n) && S.done > 1)
    tips.push([
      'wink',
      'Psst. Each marsh pond has two beds, side by side. Plant both, and watch what happens.',
    ]);
  if (tableAt() && RECIPES.some(canCraft) && !RECIPES.some((r) => S.inv[r.k]))
    tips.push(['wink', 'You have enough in your basket to craft something at the alchemy table.']);
  if (S.lan < 40) tips.push(['sleepy', 'Your lantern is getting low. Come stand by a glowing plant.']);
  if (!S.seeds.some((n) => n) && !S.plots.some((p) => p.s))
    tips.push(['happy', 'You are out of seeds. Hoots can help with that!']);
  return tips.length
    ? tips[flyTip++ % tips.length]
    : ['happy', 'Hi Luna! Click me any time you want a hint.'];
}

function talkBox(who) {
  const d = el('div', 'talk'),
    c = el('canvas');
  c.width = c.height = 200;
  c.setAttribute('aria-hidden', 'true');
  const m = el('div', 'say'),
    p = el('p');
  p.setAttribute('aria-live', 'polite');
  m.append(el('b', '', CAST[who].n), el('small', 'role', CAST[who].t), p);
  d.append(c, m);
  if (!talkS || talkS.who !== who) {
    const [mood, line] = hello(who);
    talkS = { who, mood, line, n: 0, at: 0 };
  }
  talkS.c = c;
  talkS.p = p;
  p.textContent = talkS.line.slice(0, talkS.n);
  return d;
}

function chat(who) {
  const L = [...CHAT[who], ...COZY_TALK[who].slice(0, Math.max(0, S.cozyBest - 1))];
  talkS.i = (talkS.i ?? ((Math.random() * L.length) | 0) - 1) + 1;
  [talkS.mood, talkS.line] = L[talkS.i % L.length];
  talkS.n = 0;
  {
    const i = FRIENDS.indexOf(who);
    if (S.chatP[i] !== phaseNo()) {
      S.chatP[i] = phaseNo();
      talkS.line += befriend(i, LOVE_CHAT);
    }
  }
  S.jr.chat[FRIENDS.indexOf(who)]++;
  ev('talk', FRIENDS.indexOf(who));
  save(true);
}

function tickTalk(dt) {
  if (!talkS || !open) return;
  if (talkS.n < talkS.line.length) {
    talkS.at += dt * 42;
    while (talkS.at > 1 && talkS.n < talkS.line.length) {
      talkS.at--;
      talkS.n++;
      if (talkS.n % 3 === 0 && /\w/.test(talkS.line[talkS.n - 1])) sfx.talk(CAST[talkS.who].p);
    }
    talkS.p.textContent = talkS.line.slice(0, talkS.n);
  }
  portrait(talkS.c, talkS.who, talkS.mood, talkS.n < talkS.line.length);
}

// --- shop, upgrades, tasks, firefly ---
function row(k, name, note, ...btns) {
  const r = el('div', 'row'),
    t = el('div', 'txt');
  t.append(el('b', '', name), el('span', '', note));
  const b = el('div', 'btns');
  b.append(...btns);
  r.append(icon(k), t, b);
  return r;
}

function panel(kind) {
  if (kind === 'bram') kind = 'bakery'; // his page is at his stall
  const was = open,
    at = was ? [...$('shop').querySelectorAll('button')].indexOf(document.activeElement) : -1,
    top = was === kind ? $('shop').scrollTop : 0;
  if (!was) {
    openedAt = performance.now();
    kind === 'cat' ? sfx.jingle() : sfx.tap();
  }
  if (was !== kind) talkS = arcSay = null;
  let sides = null; // the rows of a side story go in once the page is ready
  open = kind;
  keys = {};
  goal = null;
  queue = [];
  follow = sweep = false;
  look3.vx = look3.vy = 0;
  $('wrap').hidden = false;
  const b = $('shop');
  b.classList.toggle('wide', kind === 'journal');
  $('wrap').classList.toggle('side', kind === 'cat' && catTab === 1);
  if (kind === 'cat' && was !== kind) styleOn = 'roof';
  b.innerHTML = '';
  const again = () => panel(kind),
    x = el('button', 'x', '×');
  x.setAttribute('aria-label', 'Close');
  x.onclick = close;
  b.append(x);
  if (storyPages[kind]) storyPanel(kind, b);
  else if (kind === 'tasks') {
    storyCard(b);
    sideBoard(b);
    b.append(
      el('h2', '', 'Nightly Tasks'),
      el('p', 'sub', 'Finish a task for Glow Dust. Each one you collect also unlocks a garden decoration.'),
    );
    S.q.forEach((q, i) => {
      const d = el('div', 'task' + (q.h >= q.n ? ' done' : '')),
        bar = el('div', 'bar'),
        f = el('i');
      f.style.width = (q.h / q.n) * 100 + '%';
      bar.append(f);
      const t = el('div', 'txt');
      t.append(
        el('b', '', qText(q)),
        bar,
        el(
          'span',
          '',
          q.h + ' of ' + q.n + ', reward ' + q.r + ' Glow Dust. For ' + CAST[FRIENDS[taskFriend(q)]].n,
        ),
      );
      d.append(t);
      if (q.h >= q.n)
        d.append(
          pill(
            'Collect',
            () => {
              claim(i);
              again();
            },
            'small gold',
          ),
        );
      b.append(d);
    });
    const n = DECOR[S.done];
    b.append(
      n
        ? row(n[0], 'Next decoration: ' + n[1], S.done + ' of ' + DECOR.length + ' unlocked')
        : el(
            'p',
            'sub',
            'All ' + DECOR.length + ' decorations are unlocked. Arrange them any way you like in Build Mode!',
          ),
    );
    friendList(b);
    b.append(
      el('h2', 'hyb', 'Hybrids'),
      el(
        'p',
        'sub',
        'Grow two different crops in neighbouring beds. When one ripens, it may cross into something secret.',
      ),
    );
    CROPS.forEach((c, i) => {
      if (!c.mix) return;
      const n = S.hyb[i - FIRST_HYB],
        r = row(
          'crop' + i,
          n ? c.n : '???',
          n
            ? CROPS[c.mix[0]].n +
                ' and ' +
                CROPS[c.mix[1]].n +
                '. ' +
                c.give +
                ' dust and ' +
                c.coins +
                ' coins. Grown ' +
                n +
                (n > 1 ? ' times.' : ' time.')
            : c.hint,
        );
      if (!n) r.classList.add('secret');
      b.append(r);
    });
  } else if (kind === 'journal') journal(b);
  else {
    b.append(talkBox(kind));
    giftRow(b, kind, again);
    questCard(b, kind, again);
    sides = () => arcRows(kind, b, again);
    const bar = el('div', 'bar2');
    if (kind === 'owl' && !S.stall) {
      const p = pill(
        STALL_COST + ' dust',
        () => {
          S.dust -= STALL_COST;
          S.stall = 1;
          refresh();
          sfx.big();
          sparkle(OWL.x + 40, 90, OWL.y + 60, '#ffd27a', 70, 1.6);
          talkS = null;
          fillTasks();
          save();
          again();
          talkS.mood = 'wow';
          talkS.line = 'Hoo! Light on the awning! The stall is open, and you are my very first customer.';
          talkS.n = 0;
        },
        'small gold',
      );
      p.disabled = S.dust < STALL_COST;
      b.append(
        el('p', 'sub', 'You have ' + S.dust + ' Glow Dust.'),
        row('stall', 'Mend the stall', 'Opens the shop, so you can buy seeds and sell Glow Dust', p),
      );
      if (S.dust < STALL_COST && !S.seeds.some((n) => n) && !S.plots.some((p) => p.s && !fogged(p.x, p.y)))
        bar.append(
          pill(
            'Take a free seed',
            () => {
              S.seeds[0]++;
              save();
              again();
            },
            'small gold',
          ),
        );
    } else if (kind === 'owl') {
      const money = el(
        'p',
        'sub',
        'You have ' +
          S.dust +
          ' Glow Dust and ' +
          S.coins +
          ' Moon Coins.' +
          (cozy.level > 1
            ? ' Your Sanctuary makes 100 dust worth ' + Math.round(100 * dustPrice()) + ' coins.'
            : ''),
      );
      b.append(money);
      mgDrawing(b);
      mgSeeds(b, again);
      const buy = (i, n) => {
        S.coins -= CROPS[i].cost * n;
        S.seeds[i] += n;
        if (i > 2) S.stock -= n;
        ev('buy', 0, n);
        sfx.chime();
        save();
        again();
      };
      const line = (i) => {
        const c = CROPS[i],
          shut = i < 3 && !zoneOpen(i),
          max = shut ? 0 : i > 2 ? S.stock : 99,
          one = pill(c.cost + ' coins', () => buy(i, 1), 'small'),
          five = pill('5 for ' + c.cost * 5, () => buy(i, 5), 'small');
        one.disabled = S.coins < c.cost || max < 1;
        five.disabled = S.coins < c.cost * 5 || max < 5;
        one.setAttribute('aria-label', 'Buy 1 ' + c.n + ' seed for ' + c.cost + ' coins');
        five.setAttribute('aria-label', 'Buy 5 ' + c.n + ' seeds for ' + c.cost * 5 + ' coins');
        return row(
          'crop' + i,
          c.n + (i > 2 ? ' (rare)' : ''),
          shut
            ? 'Grows beyond the mist. Clear the way to the ' + ['', 'Marsh', 'Cavern'][i] + ' first.'
            : c.give +
                ' dust, ' +
                c.time +
                's' +
                (i > 2 ? ', grows anywhere, ' + S.stock + ' left' : ', ' + ['Meadow', 'Marsh', 'Cavern'][i]) +
                '. You have ' +
                S.seeds[i] +
                '.',
          one,
          five,
        );
      };
      if (rareOpen()) b.append(line(rareNow()));
      b.append(line(0), line(1), line(2));
      const s5 = pill(
          'Sell 5 dust',
          () => {
            S.dust -= 5;
            S.coins += sellFor(5);
            ev('sell', 0, 5);
            sfx.chime();
            save();
            again();
          },
          'small',
        ),
        sa = pill(
          'Sell all ' + S.dust + ' dust',
          () => {
            const n = S.dust;
            S.coins += sellFor(n);
            S.dust = 0;
            ev('sell', 0, n);
            sfx.chime();
            save();
            again();
          },
          'small',
        );
      s5.disabled = S.dust < 5;
      sa.disabled = !S.dust;
      bar.append(s5, sa);
      if (S.coins + S.dust < 2 && !S.seeds.some((n) => n) && !S.plots.some((p) => p.s && !fogged(p.x, p.y)))
        bar.append(
          pill(
            'Take a free seed',
            () => {
              S.seeds[0]++;
              save();
              again();
            },
            'small gold',
          ),
        );
    }
    starExtra(kind, b, again);
    if (kind === 'marsh') marshPage(b, bar, again);
    if (kind === 'silk') silkPage(b, bar, again);
    if (kind === 'cat') catTabs(b, again);
    if (kind === 'cat' && catTab === 1) stylePage(b, again);
    else if (kind === 'cat') {
      b.append(el('p', 'sub', 'You have ' + S.dust + ' Glow Dust.'));
      UPS.forEach((u, i) => {
        const p = pill(
          S.up[i] ? 'Built' : u.cost + ' dust' + (u.shards ? ', ' + u.shards + ' shards' : ''),
          () => {
            S.dust -= u.cost;
            S.shards -= u.shards || 0;
            S.up[i] = 1;
            refresh();
            sfx.big();
            ev('up', i);
            sparkle(HOME.x, 90, HOME.y + 60, '#ffd27a', 70, 1.6);
            talkS = null;
            save();
            again();
            talkS.mood = 'wow';
            talkS.line =
              'The ' +
              u.n +
              ' is ready! ' +
              [
                'Feel that glow in the windows?',
                'So. Many. Shelves.',
                'You can see the whole sky from up there.',
              ][i];
            talkS.n = 0;
          },
          'small',
        );
        p.disabled = !!S.up[i] || !canUp(i);
        b.append(
          row(u.k, u.n, u.d + (u.shards && !S.up[i] ? '. You have ' + S.shards + ' Moonshards' : ''), p),
        );
      });
    }
    if (kind === 'cat' && (S.up[2] || admin) && !catTab)
      bar.append(pill('Look at the sky', openSky, 'small' + (storyNow()?.at === 'sky' ? ' gold' : '')));
    if (kind === 'fly' && zone === 0 && (S.act > 1 || S.storyStep > 4))
      bar.append(pill('Play tag', startTag, 'small gold'));
    bar.append(
      pill(
        'Chat',
        () => {
          chat(kind);
          again();
        },
        'small' + (S.chatP[FRIENDS.indexOf(kind)] !== phaseNo() ? ' gold' : ''),
      ),
      pill('Goodbye', close, 'small'),
    );
    b.append(bar);
  }
  if (sides) sides();
  b.scrollTop = top;
  const bs = [...b.querySelectorAll('button')],
    f = bs[at];
  if (f && !f.disabled) f.focus({ preventScroll: true });
}

// says something new without starting the visit over
function reply(kind, mood, line) {
  panel(kind);
  Object.assign(talkS, { mood, line, n: 0 });
  talkS.p.textContent = '';
}

let rainy = false; // the extra growth came from Sionann, not from an elixir

// Sionann: rain once every moon phase, Glowcap seeds for dust, and some advice about hybrids
function marshPage(b, bar, again) {
  const at0 = S.act === 2 && storyNow()?.t;
  if (at0 === 'Ask Sionann how to mix light')
    bar.append(
      pill(
        'How do I mix light?',
        () => {
          S.mire.lesson = 1;
          sfx.chime();
          save();
          reply(
            'marsh',
            'happy',
            'Each plant has a home. Moonflowers in the meadow, Glowcaps here, Starcrystals in the cavern. But water belongs to nobody, so on the ponds, two kinds can grow side by side. Let them ripen together, and now and then their light gets mixed up. That is a hybrid. If it does not work, plant again. The pond is patient.',
          );
        },
        'small gold',
      ),
    );
  if (at0 === 'Bring Sionann a hybrid plant') {
    const k = S.basket.findIndex((n, i) => i >= FIRST_HYB && n > 0),
      p = pill(
        k < 0 ? 'Bring a hybrid plant' : 'Give a ' + CROPS[k].n,
        () => {
          S.basket[k]--;
          S.mire.gift = 1;
          sfx.jingle();
          save();
          reply(
            'marsh',
            'wow',
            'Oh, look at it float. Two lights in one. The pond has been waiting for that. Under the next Full Moon, bring some glass to the tall lantern, and we will see if it still remembers the song.',
          );
        },
        'small gold',
      );
    p.disabled = k < 0;
    bar.append(p);
  }
  const used = S.favP[0] === phaseNo(),
    rain = pill(
      used ? 'Next moon phase' : 'Ask for rain',
      () => {
        S.favP[0] = phaseNo();
        rainy = S.fx.dewdrop <= 0;
        S.fx.dewdrop = Math.max(S.fx.dewdrop, 40);
        for (const p of S.plots) if (p.s && !fogged(p.x, p.y)) sparkle(p.x, 40, p.y, '#a9f5ff', 8, 0.7);
        sfx.chime();
        save();
        reply(
          'marsh',
          'happy',
          'There. Soft rain, all over the garden. Everything will grow twice as fast for a little while.',
        );
      },
      'small gold',
    ),
    seeds = pill(
      '3 for 9 dust',
      () => {
        S.dust -= 9;
        S.seeds[1] += 3;
        sfx.chime();
        save();
        again();
      },
      'small',
    ),
    i = S.hyb.findIndex((n) => !n),
    c = CROPS[FIRST_HYB + i];
  rain.disabled = used;
  seeds.disabled = S.dust < 9;
  b.append(
    el('p', 'sub', 'You have ' + S.dust + ' Glow Dust.'),
    row(
      'dewdrop',
      'Pond rain',
      'Every crop grows twice as fast for 40 seconds. Once each moon phase, for free',
      rain,
    ),
    row('crop1', 'Glowcap seeds', 'Fresh from the pond. You have ' + S.seeds[1], seeds),
    i < 0
      ? row(
          'crop' + (FIRST_HYB + 3),
          'Hybrid wisdom',
          'You have found all four. Sionann would like to know how you did it.',
        )
      : row(
          'crop' + c.mix[0],
          'Hybrid wisdom',
          'Try a ' +
            CROPS[c.mix[0]].n +
            ' right beside a ' +
            CROPS[c.mix[1]].n +
            '. ' +
            (glassAt()
              ? 'The greenhouse suits any pair.'
              : c.mix[0] < 2 && c.mix[1] < 2
                ? 'My pond beds are made for it.'
                : 'Watch them as they ripen.'),
        ),
  );
}

// Silk: mends your light once every moon phase, and knows about Moonshards and the alchemy table
function silkPage(b, bar, again) {
  const used = S.favP[1] === phaseNo(),
    mend = pill(
      used ? 'Next moon phase' : 'Mend my lantern',
      () => {
        S.favP[1] = phaseNo();
        S.lan = 100;
        S.fx.glimmer = Math.max(S.fx.glimmer, 60);
        sparkle(S.x, 40, S.y, '#ffd98a', 60, 1.5);
        sfx.jingle();
        save();
        reply(
          'silk',
          'proud',
          'One stitch here, one there. It will burn bright for a good while, wherever you roam.',
        );
      },
      'small gold',
    ),
    up = SHARDS.filter((_, i) => shardUp(i)).length,
    wait = Math.ceil(Math.min(...S.sh.filter((n) => n > 0))),
    make = RECIPES.find((q) => canCraft(q) && (!q.max || S.oil[q.k] < q.max)),
    near = RECIPES.find((q) => q.max && S.oil[q.k] < q.max);
  mend.disabled = used;
  if (S.act > 3 || S.peak.lamp) {
    const p = pill(
      '1 core, 40 dust',
      () => {
        S.peak.cores--;
        S.dust -= 40;
        S.store.cometlamp = (S.store.cometlamp || 0) + 1;
        sfx.hybrid();
        refresh();
        save();
        again();
      },
      'small',
    );
    p.disabled = S.peak.cores < 1 || S.dust < 40;
    b.append(
      row(
        'cometlamp',
        'Comet lamp',
        'Woven around a Comet Core. You have ' +
          S.peak.cores +
          (S.store.cometlamp ? ', and a lamp waiting in Build Mode' : ''),
        p,
      ),
    );
  }
  b.append(
    row(
      'glimmer',
      'Mended light',
      'Fills your lantern and keeps it full for 60 seconds. Once each moon phase, for free',
      mend,
    ),
    row(
      'moonshard',
      'Crystal notes',
      up
        ? up +
            (up > 1 ? ' Moonshards are' : ' Moonshard is') +
            ' ready beside the crystals. You have ' +
            S.shards +
            '.'
        : S.act > 2
          ? 'All gathered. The next Moonshard grows back in about ' +
            (wait < 90 ? wait + ' seconds.' : Math.round(wait / 60) + ' minutes.')
          : 'The crystals are still sleeping. They will wake as the story goes on.',
    ),
    make
      ? row(make.home || make.k, 'Alchemy hint', 'You have everything for ' + make.n + '. ' + make.d)
      : row(
          (near || RECIPES[0]).k,
          'Alchemy hint',
          near
            ? near.n + ' is worth saving up for. ' + near.d
            : 'You have brewed every oil there is. Your lantern is the envy of the cavern.',
        ),
  );
}

function close() {
  catTab = 0; // Nimbus always opens on Upgrades
  open = false;
  talkS = null;
  $('wrap').hidden = true;
  document.activeElement?.blur();
  keys = {};
}

$('wrap').addEventListener('pointerdown', (e) => {
  if (e.target === $('wrap') && performance.now() - openedAt > 260) {
    e.preventDefault();
    close();
  }
});

function showMute() {
  const b = $('mu'),
    t = set.mute ? 'Unmute sound' : 'Mute sound';
  b.classList.toggle('muted', set.mute);
  b.setAttribute('aria-pressed', set.mute);
  b.setAttribute('aria-label', t);
  b.title = t + ' (M)';
}

function toggleMute() {
  set.mute = !set.mute;
  saveSet();
  showMute();
  if (!set.mute) sfx.tap();
  say(set.mute ? 'Sound off' : 'Sound on');
}

showMute();

const storyNow = () => STORY[S.act - 1].steps[S.storyStep],
  stepDone = (s) => (s.d ? s.d() : (([a, b]) => a >= b)(s.p())),
  storyText = () => {
    const s = storyNow();
    if (!s) return (S.fest && mgText()) || 'The Great Lantern is lit';
    const [a, b] = s.p();
    return s.t + (b > 1 ? ' ' + Math.min(a, b) + '/' + b : '');
  };

const beaconAt = () => S.objs.find((o) => o.k === 'beacon') || { x: 0, y: 0, rot: 0 },
  beaconDoor = () => at(beaconAt(), 0, 66),
  essDone = () => essShort() <= S.inv.moonessence;

// the parts of an act
function partOf(act, step) {
  const L = STORY[act - 1].steps,
    all = L.map((s, i) => (s.part ? i : -1)).filter((i) => i >= 0);
  if (!all.length) return null;
  const n = all.filter((i) => i <= step).length;
  return { n, of: all.length, name: L[all[n - 1]].part, from: all[n - 1], to: all[n] ?? L.length };
}

// moon seeds wait until Luna knows her way around
const rareOpen = () => S.act > 1 || (partOf(1, S.storyStep)?.n || 0) > 2;

const gladeAt = (k) => S.objs.find((o) => o.k === k);

function gladeSpot(at) {
  if (at === 'invite' || at === 'favour') {
    // the closest guest who is still waiting. For a favour, somebody Luna can help right now comes first
    const X = S.star,
      l = GUESTS.map((_, i) => i)
        .filter((i) => (at === 'invite' ? !X.inv[i] : !X.fav[i]) && guestAt(i))
        .sort((a, b) => (at === 'favour' ? canHelp(b) - canHelp(a) : 0) || guestFar(a) - guestFar(b))[0];
    if (l === undefined) return null;
    const p = guestAt(l);
    return [GUESTS[l].n, p.x, p.y];
  }
  if (at === 'ember') {
    if (S.star.carry >= 0) return ['Great Lantern', beaconAt().x, beaconAt().y];
    const l = EMBERS.filter((_, i) => !S.star.ember[i])
      .map((k) => gladeAt(k))
      .filter((o) => o)
      .sort((a, b) => Math.hypot(a.x - S.x, a.y - S.y) - Math.hypot(b.x - S.x, b.y - S.y))[0];
    return l ? [KIND[l.k].n, l.x, l.y] : null;
  }
  if (at === 'silk' || at === 'spool') {
    const q = at === 'spool' && S.qseen[4] > S.quest[4] && questSpot(4);
    if (q) return ['Moonthread', q.x, q.y];
    const o = spotOf('silk');
    return o ? [S.met[1] ? 'Silk' : 'Soft light', o.x, o.y] : null;
  }
  if (at === 'sky') return ['Nimbus', HOME.x, HOME.y];
  if (at === 'spire') {
    const l = LAND.find((q) => q.k === 'spire');
    return ['Starlight Spire', l.x, l.y];
  }
  if (at === 'comet') return S.peak.fall ? ['Fallen comet', S.peak.fall.x, S.peak.fall.y] : null;
  if (at === 'marsh' || at === 'can') {
    const q = at === 'can' && S.qseen[3] > S.quest[3] && questSpot(3);
    if (q) return ['Watering can', q.x, q.y];
    const o = spotOf('marsh');
    return o ? [S.met[0] ? 'Sionann' : 'Someone humming', o.x, o.y] : null;
  }
  if (at === 'jetty') return ['Fishing pond', JETTY.x, JETTY.y];
  if (at === 'caps') {
    const l = LAND.find((q) => q.k === 'giantcaps');
    return ['Giant Glowcaps', l.x, l.y];
  }
  if (at === 'oldlamp' || at === 'mirelamp' || at === 'peaklamp') {
    const l = [0, 1, 2]
      .filter((i) => !gladeLit(at + i))
      .map((i) => gladeAt(at + i))
      .sort((a, b) => Math.hypot(a.x - S.x, a.y - S.y) - Math.hypot(b.x - S.x, b.y - S.y))[0];
    return l ? ['Old lantern', l.x, l.y] : null;
  }
  if (at === 'chat') return S.jr.chat[0] ? ['Nimbus', HOME.x, HOME.y] : ['Hoots’ stall', OWL.x, OWL.y];
  if (at === 'cat') return ['Nimbus', HOME.x, HOME.y];
  if (at === 'oak') {
    const l = LAND.find((q) => q.k === 'greatoak');
    return ['Grandmother Oak', l.x, l.y];
  }
  if (at === 'hoots1') {
    const q = S.qseen[0] > S.quest[0] && questSpot(0);
    return q ? ['Telescope', q.x, q.y] : ['Hoots’ stall', OWL.x, OWL.y];
  }
  const o = gladeAt(at);
  return o ? [KIND[at].n, o.x, o.y] : null;
}

// where the arrow for the current step points: [name, x, y]
function storySpot() {
  const s = storyNow();
  if (firstMoon()) return gladeSpot('well');
  if (!s && S.fest) return mgSpot();
  if (!s || !s.at) return null;
  if (s.at === 'owl') return ['Hoots’ stall', OWL.x, OWL.y];
  // short of Moonshards for the Observatory or the Beacon's frame? Then those come first
  const want =
    s.at === 'cat' && S.act === 3 ? UPS[2].shards : s.at === 'beacon' && !S.beacon[0] ? BEACON[0].shards : 0;
  if (s.at === 'cat' && S.shards >= want) return ['Nimbus', HOME.x, HOME.y];
  if (s.at === 'gate1') return ['Waylight', WAY[1].x, WAY[1].y];
  if (s.at === 'gate2') return ['Waylight', WAY[2].x, WAY[2].y];
  if (s.at === 'pondsite') return ['Pond', PONDX, 350];
  if (s.at === 'beacon' && S.shards >= want) return ['Great Lantern', beaconAt().x, beaconAt().y];
  if (S.act < 3 || (S.act === 3 && s.at !== 'shard' && s.at !== 'cat') || (S.act === 4 && s.at !== 'beacon'))
    return gladeSpot(s.at);
  const near = SHARDS.filter((_, i) => shardUp(i)).sort(
    (a, b) => Math.hypot(a.x - S.x, a.y - S.y) - Math.hypot(b.x - S.x, b.y - S.y),
  )[0];
  if (near) return ['Moonshard', near.x, near.y];
  // all gathered for now, and growing back
  return s.at === 'cat'
    ? ['Nimbus', HOME.x, HOME.y]
    : s.at === 'beacon'
      ? ['Great Lantern', beaconAt().x, beaconAt().y]
      : null;
}

// places Luna can use that belong to the story: [kind, door, number]
function storySites() {
  const l = [['beacon', beaconDoor()]],
    t = tableAt();
  if (t) l.push(['alchemy', at(t, 0, 44)]);
  if (chestAt()) l.push(['chest', at(chestAt(), 0, 32)]);
  FRIENDS.forEach((w, i) => {
    const q = questSpot(i);
    if (q) l.push(['quest', { x: q.x, y: q.y + 14 }, i]);
  });
  if (!zoneOpen(1)) l.push(['gate', WAY[1].d, 1]);
  else if (!zoneOpen(2)) l.push(['gate', WAY[2].d, 2]);
  if (!S.pond && zoneOpen(1) && S.act > 1) l.push(['pondsite', { x: PONDX, y: 408 }]);
  if (zoneOpen(1)) l.push(['jetty', JETTY.door]);
  if (S.peak.fall) l.push(['comet', { x: S.peak.fall.x, y: S.peak.fall.y + 26 }]);
  {
    const o = gladeAt('moongate');
    if (o) l.push(['moongate', at(o, clamp(local({ x: o.x, y: o.y, a: ang(o) }, S.x, S.y)[0], -70, 70), 84)]);
  }
  if (S.mg.s === 3)
    GATESTONES.forEach((_, i) => {
      const q = mgStone(i);
      if (!S.mg.st[i]) l.push(['gatestone', { x: q.x, y: q.y + 14 }, i]);
    });
  for (const k in tvN)
    if (S.travelers[k].s && tvN[k].on) l.push([k, { x: tvN[k].p[0], y: tvN[k].p[2] + 36 }]);
  pickN.forEach((n, i) => n.on && l.push(['sidepick', { x: n.p[0], y: n.p[2] + 16 }, i]));
  if (watchN.on) l.push(['sidewatch', { x: watchN.p[0], y: watchN.p[2] + 12 }]);
  choirN.forEach((n, i) => n.on && l.push(['choirchime', { x: n.p[0], y: n.p[2] + 22 }, i]));
  l.push(...marketSites(), ...roadSites(), ...riverSites());
  if (S.mg.at && S.mg.s > 5) l.push(['keepsake', { x: S.mg.at[0], y: S.mg.at[1] + 10 }]);
  for (const k in PLACES) {
    const o = gladeAt(k),
      i = +k.at(-1);
    if (o && !(/lamp\d$/.test(k) && gladeLit(k)) && k !== 'moongate')
      l.push([k, at(o, KIND[k].dx || 0, KIND[k].f[3] + 16), i]);
  }
  return l;
}

let storyT = 0,
  gateZ = 1,
  mistT = 0;

function storyTick(dt) {
  for (let i = 0; i < S.sh.length; i++) if (S.sh[i] > 0) S.sh[i] = Math.max(0, S.sh[i] - dt);
  mistT -= dt;
  if (open || (storyT -= dt) > 0) return;
  storyT = 0.6;
  if (S.shown < S.act) {
    S.shown = S.act;
    save(true);
    panel('act');
    return;
  }
  if (S.catchUp) {
    delete S.catchUp;
    while (storyNow() && stepDone(storyNow()) && S.storyStep < STORY[S.act - 1].steps.length - 1)
      S.storyStep++;
    save(true);
  }
  const s = storyNow();
  if (!s || !stepDone(s)) return;
  S.storyStep++;
  if (S.act === 4 && !storyNow()) {
    save(true);
    return;
  }
  pop(S.x, 112, S.y, 'Story step done!', '#ffe7a8', 1);
  sfx.chime();
  if (S.storyStep >= STORY[S.act - 1].steps.length && S.act < 4) {
    const a = STORY[S.act - 1];
    earn(a.gift);
    S.act++;
    S.storyStep = 0;
    syncStory();
    const b = beaconAt();
    sparkle(b.x, 60, b.y, '#ffe08a', 70, 1.8);
    sfx.big();
    say(a.n + ' is complete! +' + a.gift + ' Glow Dust. The Great Lantern glows a little brighter.');
    msgT = 5;
    storyT = 3.2;
  } else {
    const q = storyNow().part && partOf(S.act, S.storyStep);
    if (q) {
      arrive();
      // a new part of the act: its name crosses the screen, like the name of an area does
      const v = $('veil');
      v.classList.remove('go');
      void v.offsetWidth;
      v.classList.add('go');
      $('vname').textContent = q.name;
      sfx.hybrid();
    }
    say((q ? 'Part ' + q.n + ' of ' + q.of + '. ' : '') + 'Next: ' + storyText() + '.');
    msgT = q ? 6 : 4;
  }
  save(true);
}

// --- models that show how far the story has come ---
const wayN = [null, mk.waylight(), mk.waylight()],
  shardN = SHARDS.map((p, i) => {
    const n = mk.moonshard();
    n.p = [p.x, 0, p.y];
    n.r[1] = i;
    return n;
  });

for (const z of [1, 2]) wayN[z].p = [WAY[z].x, 0, WAY[z].y];

world.push(wayN[1], wayN[2], ...shardN);

function syncStory() {
  for (const z of [1, 2]) {
    wayN[z].lit.on = zoneOpen(z);
    wayN[z].cold.on = !zoneOpen(z);
  }
  const n = nodes.get(beaconAt());
  if (!n) return;
  const any = S.beacon.some((b) => b);
  n.ruin.on = !any;
  n.frame.on = !!S.beacon[0];
  n.heart.on = !!S.beacon[1];
  n.flame.on = !!S.beacon[2];
  n.gems.forEach((q, i) => (q.g.e = S.act > i + 1 ? 1.1 : 0.05));
}

// if Luna wakes up inside the mist, bring her home
function clearOfMist() {
  if (fogged(S.x, S.y)) {
    S.x = HOME.door.x;
    S.y = HOME.door.y + 18;
  }
  S.frags = S.frags.filter((f) => !fogged(f.x, f.y));
}

function openGate(z) {
  const c = GATES[z];
  if (zoneOpen(z) || (S.act <= z && !admin) || S.dust < c.dust || S.seeds[c.seeds[0]] < c.seeds[1]) return;
  S.dust -= c.dust;
  S.seeds[c.seeds[0]] -= c.seeds[1];
  S.unlockedZones[ZKEY[z]] = true;
  S.seeds[z] += 3;
  if (z === 2) {
    addGlass(S);
    const o = glassAt();
    for (const q of [...nodes.keys()]) if (q.k && !S.objs.includes(q)) dropNode(q);
    settleNode(o);
    sparkle(o.x, 60, o.y, '#cfe6ff', 60, 2);
  }
  addSpots(S);
  arrive();
  for (const w of NEWER) if (spotOf(w)) settleNode(spotOf(w));
  for (const p of S.plots) if (!p.w && !p.s) p.z = p.c = openZone(p.x, p.y);
  close();
  syncStory();
  refresh();
  const w = WAY[z];
  sparkle(w.x, 54, w.y, '#ffd98a', 70, 2);
  for (let i = -4; i < 5; i++) sparkle(fogX(z, 430 + i * 60), 40, 430 + i * 60, '#dfe6ff', 12, 1.6);
  sfx.hybrid();
  say('The mist lifts! The ' + ZONES[z].n + ' is open. You found 3 ' + CROPS[z].n + ' seeds.');
  msgT = 6;
  save();
}

function setPonds() {
  if (S.pond || S.dust < POND_COST) return;
  S.dust -= POND_COST;
  S.pond = 1;
  addPonds(S);
  for (const p of S.plots) if (p.w) settleNode(p);
  close();
  refresh();
  for (const p of POND) sparkle(p.x, 14, p.y, '#9dffd9', 14, 0.9);
  sfx.big();
  say('Eight pond beds are floating! Each pond grows Moonflowers on the left and Glowcaps on the right.');
  msgT = 6;
  save();
}

function takeShard(i) {
  if (!shardUp(i)) return;
  const p = SHARDS[i],
    n = Math.random() < 0.3 ? 2 : 1;
  S.sh[i] = SHARD_T;
  S.shards += n;
  S.shardAll += n;
  hop = 1;
  sparkle(p.x, 18, p.y, '#d6e4ff', 34, 1.3);
  pop(p.x, 48, p.y, '+' + n + (n > 1 ? ' Moonshards' : ' Moonshard'), '#d6e4ff', 1);
  sfx.harvest(4 + n);
  say('You have ' + S.shards + (S.shards > 1 ? ' Moonshards.' : ' Moonshard.') + ' This one will grow back.');
  save();
}

// called for every harvest: pond plants, blooms and Full Moon essence
function storyHarvest(p, c) {
  if (p.w) S.sc.pond++;
  if (S.act < 4 || S.fest) return;
  if (c.mix) {
    S.bloom++;
    pop(p.x, 120, p.y, '+1 hybrid bloom', '#ffc3dd', 0.85);
  }
  if (phase() === 3) {
    const z = p.w ? 1 : openZone(p.x, p.y);
    S.ess[z]++;
    pop(p.x + 10, 104, p.y, '+1 ' + ['Meadow', 'Marsh', 'Cavern'][z] + ' essence', '#d9e4ff', 0.85);
  }
}

function buildBeacon(i) {
  const c = BEACON[i];
  if (S.act < 4 || S.beacon[i]) return;
  if (S.dust < (c.dust || 0) || S.shards < (c.shards || 0) || S.bloom < (c.bloom || 0)) return;
  if (c.ess && !essDone()) return;
  S.dust -= c.dust || 0;
  S.shards -= c.shards || 0;
  S.bloom -= c.bloom || 0;
  if (c.ess) {
    S.inv.moonessence -= essShort();
    S.ess = S.ess.map((n) => Math.max(0, n - c.ess));
  }
  S.beacon[i] = 1;
  syncStory();
  const b = beaconAt();
  sparkle(b.x, 80, b.y + 20, ['#d6e4ff', '#ffb0d2', '#ffe08a'][i], 80, 2);
  sfx.big();
  save();
}

// --- story pages: acts, Waylights, the pond and the Beacon ---
const need = (k, name, have, want) => {
  const r = row(k, name, Math.min(have, want) + ' of ' + want);
  if (have >= want) r.classList.add('have');
  return r;
};

// the story part of the task board
function storyCard(b) {
  const a = STORY[S.act - 1],
    s = storyNow(),
    d = el('div', 'story');
  const part = partOf(S.act, S.storyStep);
  d.append(
    el('small', '', 'Story: act ' + S.act + ' of 4' + (part ? ', part ' + part.n + ' of ' + part.of : '')),
    el('h2', '', part ? part.name : a.n),
  );
  if (s) {
    const [n, m] = s.p(),
      bar = el('div', 'bar'),
      f = el('i');
    f.style.width = Math.min(1, n / m) * 100 + '%';
    bar.append(f);
    d.append(el('b', '', storyText()), bar, el('p', '', s.h));
  } else {
    if (S.fest && mgText()) d.append(el('b', '', mgText()));
    d.append(el('p', '', 'The Great Lantern is lit. Visit it any time to hold the festival again.'));
  }
  const l = el('ol', 'steps');
  a.steps.forEach((q, i) => {
    // only the part Luna is in, so the list stays short and the rest stays a surprise
    if (part && (i < part.from || i >= part.to)) return;
    const e = el('li', i < S.storyStep ? 'ok' : i === S.storyStep ? 'now' : '', q.t);
    if (i < S.storyStep) e.setAttribute('aria-label', q.t + ', done');
    l.append(e);
  });
  d.append(l);
  b.append(d);
}

// --- the old lanterns, the postbox, the well and the Meadow Lantern ---
function relightLamp(k) {
  const L = k.startsWith('mire') ? S.mire.lit : k.startsWith('peak') ? S.peak.lit : S.glade.lit,
    i = +k.at(-1);
  if (L[i]) return;
  if (S.lan < LANTERN_COST + 5) {
    say('Your own lantern is too dim to share. Stand by a glowing plant for a moment.');
    sfx.no();
    return;
  }
  S.lan -= LANTERN_COST;
  L[i] = 1;
  const o = gladeAt(k);
  sparkle(o.x, 52, o.y + 8, L === S.mire.lit ? '#a9ffdc' : L === S.peak.lit ? '#d9c2ff' : '#ffd98a', 60, 1.7);
  sfx.big();
  hop = 1;
  relight();
  const left = L.filter((q) => !q).length;
  say(left ? 'It remembers how to glow! ' + left + ' to go.' : 'All three old lanterns are awake again!');
  if (!left && L === S.glade.lit) hush(1);
  save();
}

// Pip has quiet moments. He never explains them
const HUSH = [
  'Oh. This tree. I... no. Never mind. Let’s keep going!',
  'That last one was still warm, Luna. Who kept it warm?',
  'Shh. Can you hear singing? No? Then it was nothing. I am sure it was nothing.',
  'It is so warm here. It feels like... I don’t know. Like a room I used to sleep in. Isn’t that silly?',
  'Luna? Can we stay here for a bit? I don’t know why. I just... I would like to stay for a bit.',
  'Luna? I feel ever so awake all of a sudden. Do you feel awake? It is probably nothing.',
];

function hush(i) {
  if (S.glade.hush[i]) return;
  S.glade.hush[i] = 1;
  tip = HUSH[i];
  tipT = 7;
}

let gladeT = 0;

// a letter arrives each night, and Pip goes quiet now and then
function gladeTick(dt) {
  if ((gladeT -= dt) > 0) return;
  gladeT = 0.7;
  hushTick(); // his quiet moments come before any tips
  teachTick();
  cometTick();
  if (S.act === 3 && S.quest[4] && !S.peak.gift) {
    S.peak.gift = 1;
    S.store.echochime = (S.store.echochime || 0) + 1;
    save(true);
  }
  const G1 = S.glade;
  if (G1.post && G1.wait < 0 && G1.mailAt < phaseNo()) {
    const L = LETTERS.map((_, i) => i).filter((i) => !G1.read.includes(i) && (LETTERS[i].act || 1) <= S.act);
    if (L.length) {
      G1.wait = G1.read.length ? pick(L) : 0;
      G1.mailAt = phaseNo();
      if (msgT <= 0) say('A letter has arrived in the Dream Postbox!');
      sfx.chime();
      save(true);
    }
  }
}

function hushTick() {
  if (open || tipT > 0) return;
  if (S.act === 2 && S.found.includes('giantcaps')) hush(3);
  if (S.act === 3 && S.found.includes('spire')) hush(4);
  if (S.act > 1) return;
  if (S.found.includes('greatoak')) hush(0);
  if (phase() === 3 && rareOpen()) hush(2);
}

/* ===== The Starlight Fishing Pond ===== */
const JETTY = (() => {
    const p = LAND.find((l) => l.k === 'mirrorpond'),
      x = p.x + 112, // clear of the two flower beds on this pond
      y = p.y + 78;
    // x, y: the end of the jetty by the bank. seat: where Luna sits, fl: where the float lands
    return { x, y, door: { x, y: y + 34 }, seat: { x, y: y - 44 }, fl: { x: p.x + 4, y: p.y + 6 } };
  })(),
  jettyN = mk.jetty(),
  floatN = mk.bobber(),
  // the thing on the hook, one of each
  hookN = Object.fromEntries(Object.keys(FISH).map((k) => [k, mk['fish_' + k]()]));

jettyN.p = [JETTY.x, 0, JETTY.y];
jettyN.wide = 150;
floatN.on = false;
for (const k in hookN) hookN[k].on = false;
world.push(jettyN, floatN, ...Object.values(hookN));

let fishing = null; // t: seconds left of this moment, s: 'cast', 'wait', 'bite' or 'show', got: what came up

const reelBox = el('div', 'reel'),
  reelText = el('p');

reelText.setAttribute('role', 'status');
reelBox.hidden = true;
{
  const bar = el('div', 'bar2');
  bar.append(
    pill('Reel in', () => reel(), 'small gold'),
    pill('Stop', () => stopFishing(), 'small'),
  );
  reelBox.append(reelText, bar);
}
$('hud').append(reelBox);

function castLine(words) {
  Object.assign(fishing, { s: 'cast', t: 0.7, got: null });
  reelText.textContent = words || 'Wait for the float to dip...';
  sfx.plant(3);
}

function startFishing() {
  close();
  goal = null;
  queue = [];
  keys = {};
  S.x = JETTY.seat.x;
  S.y = JETTY.seat.y;
  fishing = {};
  reelBox.hidden = false;
  $('hud').classList.add('fishing');
  castLine();
}

function stopFishing() {
  if (!fishing) return;
  fishing = null;
  S.x = JETTY.door.x;
  S.y = JETTY.door.y;
  reelBox.hidden = true;
  $('hud').classList.remove('fishing');
  floatN.on = false;
  for (const k in hookN) hookN[k].on = false;
  save(true);
}

function pickFish() {
  const M = S.mire,
    step = S.act === 2 && storyNow();
  M.casts++;
  if (starOn()) S.star.supper++;
  if (!M.fish.moonfin && M.casts > 1) return 'moonfin';
  if (step && step.t === 'Catch Old Whiskers' && !M.fish.whisker) {
    M.late++;
    if (M.late > 3 || Math.random() < 0.3) return 'whisker';
  }
  // the glass for the Marsh Lantern never takes too long
  if (S.act === 2 && M.fish.glass < MIRE_COST[1] && M.casts % 3 === 0) return 'glass';
  if (M.fish.whisker && phase() === 3 && Math.random() < 0.06) return 'whisker';
  let n = Math.random() * Object.values(FISH).reduce((a, q) => a + q.w, 0);
  for (const k in FISH) if ((n -= FISH[k].w) < 0) return k;
  return 'gill';
}

function reel() {
  const f = fishing;
  if (!f) return;
  if (f.s === 'wait') {
    sfx.no();
    castLine('A little too soon. Try again...');
    return;
  }
  if (f.s !== 'bite') return;
  const k = pickFish(),
    q = FISH[k],
    first = !S.mire.fish[k];
  S.mire.fish[k]++;
  let gift = '';
  if (q.dust) {
    earn(q.dust);
    gift = '+' + q.dust + ' Glow Dust';
  }
  if (q.coins) {
    S.coins += q.coins;
    gift = '+' + q.coins + ' Moon Coins';
  }
  if (q.seeds) {
    const c = Math.random() < 0.35 && rareOpen() ? rareNow() : pick([0, 1].concat(zoneOpen(2) ? 2 : []));
    S.seeds[c] += q.seeds;
    gift = '+' + q.seeds + ' ' + CROPS[c].n + ' seeds';
  }
  Object.assign(f, { s: 'show', t: k === 'whisker' || first ? 3.4 : 2, got: k });
  reelText.innerHTML = '';
  const B1 = S.arcs.bake,
    mint = B1.s === 1 && B1.ask && !B1.mint;
  if (mint) {
    B1.mint = 1;
    hudKey = '';
    f.t = 4;
  }
  const M1 = S.market,
    rang = M1.s === 3 && M1.bell === 1;
  if (rang) {
    M1.bell = 2;
    hudKey = '';
    f.t = 5;
    sfx.hybrid();
  }
  reelText.append(
    el('b', '', (first ? 'New! ' : '') + q.n + '. '),
    q.t +
      ' ' +
      gift +
      '.' +
      (mint ? ' And a sprig of silver pondmint, tangled in the line!' : '') +
      (rang ? ' And something heavy... It is the market bell!' : ''),
  );
  sparkle(JETTY.fl.x, 12, JETTY.fl.y, '#bff0ff', 30, 1.1);
  k === 'whisker' ? sfx.big() : sfx.jingle();
  hop = 1;
  refresh();
  save(true);
}

function fishTick(dt) {
  const f = fishing;
  if (!f) return;
  if (open || mode !== 'play') {
    stopFishing();
    return;
  }
  goal = null;
  queue = [];
  S.x = JETTY.seat.x;
  S.y = JETTY.seat.y;
  face = -2.2;
  tipT = Math.min(tipT, 0);
  if ((f.t -= dt) > 0) return;
  if (f.s === 'cast') Object.assign(f, { s: 'wait', t: rnd(2, 5.2) });
  else if (f.s === 'wait') {
    Object.assign(f, { s: 'bite', t: 1.5 });
    reelText.textContent = 'Now!';
    sfx.chime();
    sparkle(JETTY.fl.x, 6, JETTY.fl.y, '#e8fbff', 14, 0.7);
  } else if (f.s === 'bite') castLine('It slipped away. No hurry, there are plenty more...');
  else castLine();
}

// the float, the line and whatever is on the hook
function drawFishing(title) {
  jettyN.ok.on = !!S.mire.jetty;
  jettyN.sad.on = !S.mire.jetty;
  const f = title ? null : fishing;
  floatN.on = !!f && f.s !== 'show';
  for (const k in hookN) hookN[k].on = !!f && f.s === 'show' && f.got === k;
  if (!f) return;
  const { x, y: z } = JETTY.fl,
    far = clamp(1 - f.t / 0.7, 0, 1);
  if (f.s === 'cast')
    floatN.p = [lerp(S.x + 10, x, far), 40 + Math.sin(far * Math.PI) * 40 - far * 33, lerp(S.y - 10, z, far)];
  else
    floatN.p = [
      x,
      f.s === 'bite'
        ? 2.5 + Math.sin(T * 26) * 1.6
        : 7 + Math.sin(T * 2.2) * 0.9 - Math.max(0, Math.sin(T * 1.3)) ** 24 * 2,
      z,
    ];
  const tip3 = [S.x - 18, 58, S.y - 8];
  if (f.s === 'show') {
    const n = hookN[f.got],
      u = clamp(((f.got === 'whisker' ? 3.4 : 2) - f.t) * 2.4, 0, 1);
    n.p = [lerp(x, S.x - 26, u * 0.5), 14 + Math.sin(u * 1.9) * 62, lerp(z, S.y - 10, u * 0.5)];
    n.r = [0, Math.sin(T * 3) * 0.35, Math.sin(T * 9) * 0.07];
  }
  const to = f.s === 'show' ? hookN[f.got].p : floatN.p;
  // the line, as a row of tiny glints
  for (let i = 0; i <= 14; i++) {
    const u = i / 14;
    spr(
      lerp(tip3[0], to[0], u),
      lerp(tip3[1], to[1] + 5, u) - Math.sin(u * Math.PI) * (f.s === 'bite' || f.s === 'show' ? 2 : 9),
      lerp(tip3[2], to[2], u),
      3.4,
      0.8,
      0.86,
      1,
      0.5,
    );
  }
  // rings on the water
  if (f.s !== 'show' && f.s !== 'cast')
    for (let i = 0; i < 10; i++) {
      const u = (T * (f.s === 'bite' ? 1.6 : 0.5)) % 1,
        a = (i * TAU) / 10;
      spr(x + Math.cos(a) * (5 + u * 18), 5, z + Math.sin(a) * (4 + u * 12), 6, 0.75, 0.95, 1, 0.6 * (1 - u));
    }
}

// while fishing, E, Space, a click or a tap reels in, and walking away stops
addEventListener(
  'keydown',
  (e) => {
    if (!fishing || mode !== 'play' || open) return;
    const c = e.code;
    if (c === 'KeyE' || c === 'Space' || c === 'Enter') {
      if (e.target.tagName === 'BUTTON') e.target.blur();
      e.preventDefault();
      e.stopImmediatePropagation();
      if (!e.repeat) reel();
    } else if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'Escape'].includes(c)) {
      if (c === 'Escape') e.stopImmediatePropagation();
      stopFishing();
    }
  },
  true,
);

$('c').addEventListener(
  'pointerdown',
  (e) => {
    if (!fishing || mode !== 'play' || open || e.button) return;
    e.stopImmediatePropagation();
    wake();
    reel();
  },
  true,
);

function jettyPage(b) {
  const M = S.mire,
    bar = el('div', 'bar2');
  b.append(el('h2', 'jh', 'Starlight Fishing Pond'));
  if (!M.jetty) {
    const p = pill('Mend the jetty', mendJetty, 'small gold');
    p.disabled = S.dust < JETTY_COST[0] || S.basket[1] < JETTY_COST[1];
    b.append(
      el('p', 'sub', 'Half the planks are gone. Under the water, something small and bright darts away.'),
      need('dust', 'Glow Dust', S.dust, JETTY_COST[0]),
      need('crop1', 'Glowcaps from your basket', S.basket[1], JETTY_COST[1]),
    );
    bar.append(p);
  } else {
    b.append(
      el('p', 'sub', 'Wait for the float to dip, then press E, click or tap. If you miss, just try again.'),
    );
    const box = el('div', 'creel');
    for (const k in FISH) {
      const n = M.fish[k],
        d = el('div', n ? '' : 'unmet');
      d.append(
        n ? icon('fish_' + k) : el('i', '', '?'),
        el('b', '', n ? FISH[k].n : 'Not yet met'),
        el('small', '', n ? 'x' + n : ''),
      );
      box.append(d);
    }
    b.append(box);
    bar.append(
      pill('Cast a line', startFishing, 'small gold'),
      pill('Skip a stone', startSkip, 'small gold'),
    );
    if (S.up[2] || admin) bar.append(pill('Look up', openSky, 'small'));
  }
  bar.append(pill('Goodbye', close, 'small'));
  b.append(bar);
}

function mendJetty() {
  if (S.mire.jetty || S.dust < JETTY_COST[0] || S.basket[1] < JETTY_COST[1]) return;
  S.dust -= JETTY_COST[0];
  S.basket[1] -= JETTY_COST[1];
  S.mire.jetty = 1;
  sparkle(JETTY.x, 20, JETTY.y - 20, '#a9ffdc', 60, 1.6);
  sfx.big();
  refresh();
  save();
  panel('jetty');
}

/* ===== The Starlight Festival: guests, favours, wishes and embers ===== */
const EMBERS = ['meadowlamp', 'marshlamp', 'cavernlamp'],
  EMBER_C = [
    [1, 0.76, 0.42],
    [0.45, 1, 0.78],
    [0.78, 0.6, 1],
  ];

function guestAt(i) {
  const k = GUESTS[i].k;
  return k === 'owl' ? OWL : k === 'cat' ? HOME : k === 'marsh' || k === 'silk' ? spotOf(k) : gladeAt(k);
}

const guestFar = (i) => {
    const p = guestAt(i);
    return p ? Math.hypot(p.x - S.x, p.y - S.y) : 1e9;
  },
  canHelp = (i) => {
    const q = GUESTS[i];
    return +(
      (q.crops || []).every(([c, n]) => S.basket[c] >= n) &&
      S.dust >= (q.dust || 0) &&
      S.coins >= (q.coins || 0) &&
      S.shards >= (q.shards || 0) &&
      S.found.length >= (q.marks || 0)
    );
  };

const starOn = () => S.act === 4 && !S.fest;

function helpGuest(i) {
  const q = GUESTS[i];
  if (S.star.fav[i] || !canHelp(i)) return false;
  for (const [c, n] of q.crops || []) S.basket[c] -= n;
  S.dust -= q.dust || 0;
  S.coins -= q.coins || 0;
  S.shards -= q.shards || 0;
  S.star.fav[i] = 1;
  const o = bring(S, i);
  if (o) settleNode(o);
  const w = FRIENDS.indexOf(q.k);
  if (w >= 0) befriend(w, 3);
  sfx.big();
  refresh();
  save();
  return true;
}

// what the festival adds to a page: an invitation, a favour, some writing paper or an ember
function starExtra(kind, b, again) {
  if (!starOn()) return;
  const X = S.star,
    put = (...e) => {
      // first on the list, so nobody has to scroll for it
      const bar = b.querySelector(':scope > .row:not(.fest1)') || b.querySelector(':scope > .bar2');
      for (const q of e) {
        q.classList.add('fest1');
        bar ? b.insertBefore(q, bar) : b.append(q);
      }
    },
    i = GUESTS.findIndex((q) => q.k === kind);
  if (kind === 'postbox' && S.beacon[0] && !X.ink) {
    const p = pill(
      'Write them',
      () => {
        if (S.basket[0] < INVITE_COST || X.ink) return;
        S.basket[0] -= INVITE_COST;
        X.ink = 1;
        sfx.jingle();
        refresh();
        save();
        close();
        say('Six invitations, and only one ink blot. Time to deliver them!');
        msgT = 5;
      },
      'small gold',
    );
    p.disabled = S.basket[0] < INVITE_COST;
    put(
      row(
        'crop0',
        'Festival invitations',
        INVITE_COST + ' Moonflowers for the paper. You have ' + S.basket[0],
        p,
      ),
    );
  }
  if (i >= 0 && X.ink) {
    const q = GUESTS[i];
    if (!X.inv[i])
      put(
        row(
          'festbanner',
          'An invitation for ' + q.n,
          'It smells of Moonflowers',
          pill(
            'Give it',
            () => {
              X.inv[i] = 1;
              sfx.jingle();
              hop = 1;
              save();
              starSay = [i, q.i];
              again();
            },
            'small gold',
          ),
        ),
      );
    else if (!X.fav[i]) {
      const p = pill(
        q.marks ? 'Show him' : 'Help',
        () => {
          if (!helpGuest(i)) return;
          starSay = [i, q.y];
          again();
        },
        'small gold',
      );
      p.disabled = !canHelp(i);
      const cost = [
        ...(q.crops || []).map(([c, n]) => n + ' ' + CROPS[c].n + 's (you have ' + S.basket[c] + ')'),
        ...(q.shards ? [q.shards + ' Moonshards (you have ' + S.shards + ')'] : []),
        ...(q.dust ? [q.dust + ' dust'] : []),
        ...(q.coins ? [q.coins + ' Moon Coins (you have ' + S.coins + ')'] : []),
        ...(q.marks ? ['You have found ' + S.found.length + ' of ' + q.marks] : []),
      ].join(', ');
      put(row(q.g, 'For the festival: ' + KIND[q.g].n, q.w + '. ' + cost + '.', p));
    }
    if (starSay && starSay[0] === i) put(el('p', 'bram', starSay[1]));
  }
  const e = EMBERS.indexOf(kind);
  if (e >= 0 && storyNow()?.at === 'ember' && !X.ember[e]) {
    const p = pill(
      X.carry === e ? 'In your lantern' : 'Take an ember',
      () => {
        X.carry = e;
        sparkle(S.x, 40, S.y, ['#ffd98a', '#a9ffdc', '#d9c2ff'][e], 60, 1.6);
        sfx.hybrid();
        save();
        close();
        say('An ember is glowing in your lantern. Carry it to the Great Lantern.');
        msgT = 5;
      },
      'small gold',
    );
    p.disabled = X.carry >= 0;
    put(
      row(
        kind,
        'An ember of its light',
        X.carry < 0 || X.carry === e ? 'For the Great Lantern' : 'Your lantern can only hold one at a time',
        p,
      ),
    );
  }
}

let starSay = null; // [guest, words]: the last thing a guest said about the festival

// the last parts of the Great Lantern's page in Act 4
function starBeacon(b, bar) {
  const X = S.star,
    at1 = storyNow()?.at === 'ember';
  if (at1 || X.ember.some((q) => q)) {
    const d = el('div', 'part' + (X.ember.every((q) => q) ? ' ok' : ''));
    d.append(
      el('b', '', 'The embers: ' + X.ember.reduce((a, q) => a + q, 0) + ' of 3'),
      el('p', '', 'One from each of the three big lanterns. Your own lantern can carry one at a time.'),
    );
    if (X.carry >= 0)
      d.append(
        pill(
          'Add the ' + ['Meadow', 'Marsh', 'Cavern'][X.carry] + ' ember',
          () => {
            const q = beaconAt();
            X.ember[X.carry] = 1;
            sparkle(q.x, 90, q.y + 20, ['#ffd98a', '#a9ffdc', '#d9c2ff'][X.carry], 90, 2.2);
            X.carry = -1;
            sfx.big();
            save();
            if (X.ember.every((e) => e)) {
              close();
              hush(5);
            } else panel('beacon');
          },
          'small gold',
        ),
      );
    b.append(d);
  }
  if (!S.beacon.every((q) => q) || !X.ember.every((q) => q)) return;
  if (!X.gave) {
    b.append(
      el(
        'p',
        'sub',
        'Everything is in its place, but the flame will not catch. It is waiting for something. There is a small hook inside, just the right size for Luna’s own lantern.',
      ),
    );
    const p = pill('Give it your light', giveLight, 'small gold');
    p.disabled = S.lan < 90;
    if (p.disabled) b.append(el('p', 'sub', 'Your lantern is not full. Rest by some glowing plants first.'));
    bar.append(p);
    return;
  }
  const full = phase() === 3 || !!admin,
    p = pill('Light the Grand Beacon', () => festival(), 'small gold');
  p.disabled = !full;
  b.append(
    el(
      'p',
      'sub',
      full
        ? 'The moon is full, and everyone you know is here.'
        : 'It is ready. It only needs a Full Moon. Tonight is a ' + PHASES[phase()] + '.',
    ),
  );
  if (!full) bar.append(callPill('beacon'));
  bar.append(p);
}

function giveLight() {
  if (S.star.gave || S.lan < 90) return;
  S.star.gave = 1;
  S.lan = 0;
  startScene('gift', beaconAt(), GIFT_LIT, 48, 0);
}

// --- sky lanterns: one wish, and then one more each night for the fun of it ---
const lifting = [];

function standPage(b) {
  const X = S.star,
    bar = el('div', 'bar2'),
    done = X.wishAt === phaseNo();
  b.append(
    el('h2', 'jh', 'Sky lantern stand'),
    el(
      'p',
      'sub',
      done
        ? 'Your lantern is up there somewhere. Silk will have another one ready tomorrow night.'
        : 'Write a wish, light the paper, and let go. What will you wish for?',
    ),
  );
  if (X.up) b.append(el('p', 'sub', 'Lanterns sent up: ' + X.up));
  if (!done)
    WISHES.forEach((w, i) =>
      bar.append(
        pill(
          w.n,
          () => {
            X.wish = i;
            X.wishAt = phaseNo();
            X.up++;
            close();
            liftLantern();
            earn(10);
            save();
            say('Up it goes! +10 Glow Dust.');
          },
          'small gold',
        ),
      ),
    );
  bar.append(pill('Goodbye', close, 'small'));
  b.append(bar);
}

function liftLantern() {
  const o = gladeAt('skystand') || S,
    n = mk.skylantern(S.star.up % 4);
  n.wide = 420;
  world.push(n);
  lifting.push({ n, x: o.x, y: o.y + 34, t: T });
  sparkle(o.x, 40, o.y + 30, '#ffd98a', 30, 1.2);
  sfx.jingle();
}

function drawStar() {
  for (let i = lifting.length - 1; i >= 0; i--) {
    const q = lifting[i],
      a = T - q.t;
    if (a > 16) {
      world.splice(world.indexOf(q.n), 1);
      lifting.splice(i, 1);
      continue;
    }
    const k = Math.min(1, a * 1.4) * clamp((16 - a) / 3, 0, 1);
    q.n.s = [k, k, k];
    q.n.p = [q.x + Math.sin(a * 0.7) * 16, 30 + a * 20 + a * a * 0.8, q.y - a * 3];
    q.n.r = [0, a * 0.3, Math.sin(a * 1.2) * 0.1];
  }
  // an ember colours the light she carries, with a few sparks behind her
  const e = S.star.carry;
  if (e < 0) return;
  const [r, gg, bb] = EMBER_C[e];
  spr(S.x, 30, S.y + 8, 120 + Math.sin(T * 4) * 8, r, gg, bb, 0.5);
  for (let i = 0; i < 7; i++) {
    const u = (T * 0.5 + i / 7) % 1;
    spr(
      S.x + Math.sin(i * 2.4 + T * 1.6) * (14 + u * 18),
      24 + u * 60,
      S.y + Math.cos(i * 2.4 + T) * 12,
      11,
      r,
      gg,
      bb,
      1.1 * (1 - u),
    );
  }
}

// --- the end of the story: a page to look back on ---
function endPage(b) {
  const bar = el('div', 'bar2'),
    sum1 = (l) => l.reduce((a, q) => a + q, 0),
    line = (k, n, t) => b.append(row(k, n, t));
  b.append(
    el('p', 'actn', 'The end of the story'),
    el('h2', 'actt', 'And the night goes on'),
    el('p', 'sub', 'The Great Lantern is lit, but a garden is never finished. This is yours so far.'),
  );
  line('crop0', 'Nights in the valley', String(phaseNo() + 1));
  line('crop2', 'Flowers and plants picked', String(sum1(S.jr.h)));
  line('crop7', 'Hybrids discovered', S.hyb.filter((n) => n > 0).length + ' of ' + S.hyb.length);
  line('fish_moonfin', 'Things caught in the pond', String(S.mire.casts));
  line('oldlamp0', 'Constellations', S.peak.stars.length + ' of ' + CONST.length);
  line('postbox', 'Letters kept', S.glade.read.length + ' of ' + LETTERS.length);
  line(
    'silk',
    'Hearts with your friends',
    sum1(FRIENDS.map((_, i) => hearts(i))) + ' of ' + FRIENDS.length * 5,
  );
  bar.append(pill('Back to the garden', close, 'small gold'));
  b.append(bar);
}

/* ===== The Moon Gate: after the festival =====
   s: 0 nothing yet, 1 Hoots has shown the drawing, 2 found, 3 the ivy is cleared, 4 all stones are back, 5 the carvings are awake, 6 lit
   st: the 4 stones, ph: the 4 carvings (new, crescent, half, full), fl: the colour of the flowers,
   kp: how many keepsakes are found, at: where tonight's is, night: the night of the last one, gaze: the last Full Moon that Pip looked */
function freshGate() {
  return {
    s: 0,
    st: [0, 0, 0, 0],
    ph: [0, 0, 0, 0],
    fl: 0,
    kp: 0,
    at: null,
    night: -1,
    gaze: -1,
  };
}

function tidyGate(v, g) {
  const q = v.mg,
    out = freshGate(),
    bit = (x) => (x ? 1 : 0),
    int = (x, a, b) => (Number.isInteger(x) ? clamp(x, a, b) : a);
  g.mg = out;
  if (!q || typeof q !== 'object' || !g.fest) return;
  out.s = int(q.s, 0, 6);
  for (const k of ['st', 'ph']) out[k] = out[k].map((_, i) => bit(q[k]?.[i]));
  if (out.s > 3) out.st = [1, 1, 1, 1];
  if (out.s > 4) out.ph = [1, 1, 1, 1];
  out.fl = int(q.fl, 0, MGPETAL.length - 1);
  out.kp = int(q.kp, 0, KEEPS.length);
  const now = Math.floor(g.moon / PHASE_T);
  out.night = int(q.night, -1, now);
  out.gaze = int(q.gaze, -1, now);
  if (Array.isArray(q.at) && Number.isFinite(q.at[0]) && Number.isFinite(q.at[1]) && edgeD(...q.at) < 0.97)
    out.at = [q.at[0], q.at[1]];
}

// it stands in an empty glade at the far end of the valley
function addGate(g) {
  if (!g.fest || g.objs.some((o) => o.k === 'moongate')) return;
  g.objs.push(
    freeSpot(g, 'moongate', ...AFTER.moongate, (o) => zoneAt(o.x, o.y) === 2 && !wildAt(o.x, o.y), 0.93),
  );
}

const mgNews = () => !!S.fest && S.mg.s === 0,
  mgGot = () => S.mg.st.reduce((a, q) => a + q, 0),
  // what the story card says once the main story is over
  mgText = () =>
    [
      'Hoots has found something',
      'Find the place in the drawing',
      'Clear the ivy from the Moon Gate',
      'Find the 4 missing stones ' + mgGot() + '/4',
      'Wake the 4 carvings ' + S.mg.ph.reduce((a, q) => a + q, 0) + '/4',
      'Light the Moon Gate',
    ][S.mg.s],
  // the arrow leads Luna there. Once it is found, the rest is up to her
  mgSpot = () => {
    if (S.mg.s === 0) return ['Hoots’ stall', OWL.x, OWL.y];
    const o = S.mg.s === 1 && gladeAt('moongate');
    return o ? ['A strange place', o.x, o.y] : null;
  },
  mgStone = (i) => rollClear(...GATESTONES[i].at);

// the drawing, on Hoots' page
function mgDrawing(b) {
  if (!mgNews()) return;
  b.append(
    row(
      'festbook',
      'Grandmother’s drawing',
      'It was hiding between two pages of her book, all this time',
      pill(
        'Look at it',
        () => {
          S.mg.s = 1;
          hudKey = '';
          sfx.hybrid();
          save();
          reply('owl', 'wow', GATE_SAY.drawing);
        },
        'small gold',
      ),
    ),
  );
}

// Hoots keeps an old box of moon seeds, so nobody has to wait for the right night
function mgSeeds(b, again) {
  if (S.mg.s !== 4) return;
  S.mg.ph.forEach((on, i) => {
    const c = 3 + i;
    if (on || S.basket[c] || S.seeds[c] || (c === rareNow() && S.stock > 0)) return;
    const p = pill(
      CROPS[c].cost + ' coins',
      () => {
        S.coins -= CROPS[c].cost;
        S.seeds[c]++;
        sfx.chime();
        save();
        again();
      },
      'small gold',
    );
    p.disabled = S.coins < CROPS[c].cost;
    b.append(
      row('crop' + c, 'One old ' + CROPS[c].n + ' seed', 'From Grandmother’s seed box, for the Moon Gate', p),
    );
  });
}

let mgTrack = -1, // the stone that the arrow points to
  mgFly = 0, // seconds left while the three fallen stones float back
  mgKeepNew = -1; // the keepsake on the card

function mgPage(b) {
  const M = S.mg,
    bar = el('div', 'bar2');
  b.append(el('h2', 'jh', 'The Moon Gate'));
  if (M.s < 2) {
    M.s = 2;
    hudKey = '';
    sfx.hybrid();
    save();
  }
  b.append(
    el('p', 'sub', M.s > 5 && !M.at ? GATE_SAY[M.kp < KEEPS.length ? 'quiet' : 'all'] : GATE_SAY[M.s]),
  );
  if (M.s === 2) bar.append(pill('Clear the ivy', mgClear, 'small gold'));
  else if (M.s === 3)
    GATESTONES.forEach((q, i) => {
      const r = row(
        'gatestone',
        M.st[i] ? q.n : 'A missing stone',
        q.t,
        M.st[i]
          ? ''
          : pill(
              'Show me the way',
              () => {
                mgTrack = i;
                close();
              },
              'small',
            ),
      );
      if (M.st[i]) r.classList.add('have');
      b.append(r);
    });
  else if (M.s === 4) {
    M.ph.forEach((on, i) => {
      const c = 3 + i,
        p = pill('Offer it', () => mgWake(i), 'small gold');
      p.disabled = S.basket[c] < 1;
      const r = row(
        'crop' + c,
        PHASES[i],
        on ? 'It is glowing' : 'It would like one ' + CROPS[c].n + '. You have ' + S.basket[c],
        on ? '' : p,
      );
      if (on) r.classList.add('have');
      b.append(r);
    });
    b.append(el('p', 'sub', 'Hoots keeps an old box of moon seeds, if you are missing one.'));
  } else if (M.s === 5) {
    const full = phase() === 3 || !!admin,
      p = pill('Light the gate', mgLight, 'small gold');
    p.disabled = !full || S.dust < GATE_COST;
    b.append(
      need('dust', 'Glow Dust', S.dust, GATE_COST),
      el('p', 'sub', full ? 'The Full Moon is right above it.' : 'Tonight is a ' + PHASES[phase()] + '.'),
    );
    if (!full && S.dust >= GATE_COST) bar.append(callPill('gate'));
    bar.append(p);
  } else {
    if (M.at) b.append(el('p', 'bram', mgWhere()));
    const d = el('div', 'bbar');
    d.append(el('small', '', 'Flowers:'));
    GATE_FLOWERS.forEach((n, i) => {
      const q = pill(
        n,
        () => {
          M.fl = i;
          sfx.tap();
          save();
          panel('moongate');
        },
        'small' + (M.fl === i ? ' gold' : ''),
      );
      q.setAttribute('aria-pressed', M.fl === i);
      d.append(q);
    });
    b.append(
      d,
      el('p', 'sub', 'Keepsakes found: ' + M.kp + ' of ' + KEEPS.length + '. They are in your Journal.'),
    );
  }
  bar.append(pill('Goodbye', close, 'small'));
  b.append(bar);
}

// which way the light falls, in words
function mgWhere() {
  const o = gladeAt('moongate'),
    [x, y] = S.mg.at,
    d = Math.hypot(x - o.x, y - o.y);
  return (
    'Tonight the light falls towards the ' +
    ['meadow', 'marsh', 'cavern'][zoneAt(x, y)] +
    (d < 900 ? '. It is not far.' : d < 2000 ? '. It is a good walk.' : '. It is a long way.')
  );
}

function mgClear() {
  const o = gladeAt('moongate');
  S.mg.s = 3;
  close();
  for (let i = 0; i < 24; i++) {
    const a = Math.PI * (0.86 + (0.62 * i) / 23) + 0.1;
    sparkle(o.x + Math.cos(a) * 70, 97 + Math.sin(a) * 70, o.y + 14, i % 2 ? '#8fcf9a' : '#6fae7c', 5, 1.1);
  }
  mgFly = 2.6;
  sfx.big();
  hop = 1;
  say('The ivy lets go, and three of the stones float back into place!');
  msgT = 5;
  refresh();
  save();
}

function mgTake(i) {
  const q = mgStone(i);
  if (S.mg.st[i] || S.mg.s !== 3) return;
  S.mg.st[i] = 1;
  if (mgTrack === i) mgTrack = -1;
  mgStones();
  sparkle(q.x, 30, q.y, '#dfe8ff', 70, 2);
  mgRise = { x: q.x, y: q.y, t: 0 };
  sfx.hybrid();
  hop = 1;
  const left = 4 - mgGot();
  if (!left) S.mg.s = 4;
  say(
    left
      ? 'It wakes up, and floats home over the trees. ' + left + ' to go.'
      : 'The last stone floats home. The ring is whole again!',
  );
  msgT = 5;
  hudKey = '';
  save();
}

function mgWake(i) {
  const c = 3 + i,
    o = gladeAt('moongate');
  if (S.mg.ph[i] || S.basket[c] < 1) return;
  S.basket[c]--;
  S.mg.ph[i] = 1;
  const a = gateAngle([8, 4, 12, 0][i]);
  sparkle(o.x + Math.cos(a) * 70, 97 + Math.sin(a) * 70, o.y + 18, '#fff0c4', 50, 1.5);
  bell(note(5 + i * 2), 0.12, 0);
  if (S.mg.ph.every((q) => q)) {
    S.mg.s = 5;
    sfx.big();
  }
  hudKey = '';
  save();
  panel('moongate');
}

function mgLight() {
  if (S.mg.s !== 5 || S.dust < GATE_COST || (phase() !== 3 && !admin)) return;
  S.dust -= GATE_COST;
  S.mg.s = 6;
  const o = gladeAt('moongate');
  relight();
  refresh();
  save(true);
  startScene('gate', { x: o.x, y: o.y + 26 }, GATE_LIT, 37, 16);
}

// --- what lies about in the world: the stones, and tonight's keepsake ---
const mgStoneN = GATESTONES.map(() => mk.gatestone()),
  mgRiseN = mk.gatestone(),
  mgKeepN = mk.keepsake();
let mgRise = null,
  mgBeam = 0, // how strong the moonbeam is, from 0 to 1
  mgT = 0,
  mgGazeT = 0;

for (const n of [...mgStoneN, mgRiseN, mgKeepN]) {
  n.on = false;
  world.push(n);
}

function mgStones() {
  mgStoneN.forEach((n, i) => {
    n.on = S.mg.s === 3 && !S.mg.st[i];
    if (!n.on) return;
    const q = mgStone(i);
    n.p = [q.x, 0, q.y];
  });
  mgKeepN.on = S.mg.s > 5 && !!S.mg.at;
  if (mgKeepN.on) mgKeepN.p = [S.mg.at[0], 0, S.mg.at[1]];
}

// a new keepsake each night, until all of them are found. One that is not found yet stays where it is
function mgHide() {
  const M = S.mg;
  if (M.s < 6 || M.at || M.kp >= KEEPS.length || phaseNo() <= M.night) return;
  const z = KEEPS[M.kp].z,
    g = gladeAt('moongate'),
    // to one side of the gate, so that the light is never hidden behind it, and always where Luna can walk
    ok = (q) =>
      zoneAt(q.x, q.y) === z &&
      !wildAt(q.x, q.y) &&
      clearView(S, q) &&
      Math.abs(q.x - g.x) > 420 &&
      canReach(q.x, q.y + 14);
  for (let i = 0; i < 12 && !M.at; i++) {
    const o = freeSpot(
      S,
      'stool',
      growX([150, 1340, 2450][z] + rnd(-420, 420)),
      growY(pick([rnd(-420, -60), rnd(900, 1300)])),
      ok,
    );
    if (ok(o) && !wetUnder(foot(o)) && !NATURE.some((n) => overlap(foot(o), n))) M.at = [o.x, o.y];
  }
  if (!M.at) return; // the next try is in a moment
  mgStones();
  save();
}

function mgPick() {
  const M = S.mg;
  if (!M.at) return;
  const [x, y] = M.at;
  mgKeepNew = M.kp++;
  M.at = null;
  M.night = phaseNo();
  mgStones();
  sparkle(x, 20, y, '#fff3cf', 70, 1.8);
  sfx.hybrid();
  hop = 1;
  hudKey = '';
  save();
  panel('keepsake');
}

function keepPage(b) {
  const q = KEEPS[mgKeepNew];
  if (!q) return close();
  const bar = el('div', 'bar2'),
    pic = el('div', 'keep');
  pic.append(icon('keep' + mgKeepNew));
  b.append(
    el('p', 'actn', 'Keepsake ' + (mgKeepNew + 1) + ' of ' + KEEPS.length),
    el('h2', 'actt', q.n),
    pic,
    el('p', 'sub', q.t),
  );
  if (mgKeepNew === KEEPS.length - 1) b.append(el('p', 'bram', GATE_SAY.last));
  bar.append(pill('Keep it safe', close, 'small gold'));
  b.append(bar);
}

// the part of the Journal where they are kept
function keepShelf(page) {
  if (S.mg.s < 6) return;
  page.append(
    el('h3', 'lkh', 'Keepsakes from the old village'),
    el('p', 'sub', S.mg.kp + ' of ' + KEEPS.length + ' found.'),
  );
  const G2 = el('div', 'jgrid');
  KEEPS.forEach((q, i) => {
    const on = i < S.mg.kp,
      d = el('div', 'jc' + (on ? '' : ' secret'));
    d.append(icon(on ? 'keep' + i : 'keepsake'), el('b', '', on ? q.n : '???'));
    if (on) d.append(el('span', '', q.t));
    G2.append(d);
  });
  page.append(G2);
}

// every frame of play
function gateTick(dt) {
  if (!S.fest) return;
  if (mgFly > 0) mgFly -= dt;
  if ((mgT -= dt) < 0) {
    mgT = 0.7;
    if (!gladeAt('moongate')) {
      arrive();
      say('The mist in the far corner of the valley has lifted.');
      msgT = 5;
    }
    if (S.mg.at && !canReach(S.mg.at[0], S.mg.at[1] + 14)) S.mg.at = null; // something was built around it, or it fell into a pond
    mgHide();
    mgStones();
    // it twinkles, and Pip notices when it is close
    if (mgKeepN.on) {
      const d = Math.hypot(S.mg.at[0] - S.x, S.mg.at[1] - S.y);
      if (d < 620) sparkle(S.mg.at[0], 18, S.mg.at[1], '#fff3cf', 2, 0.7);
      if (d < 300 && mgKeepN.near !== S.mg.kp && !open && tipT <= 0) {
        mgKeepN.near = S.mg.kp;
        if (set.tips !== false) {
          tip = GATE_SAY.near[S.mg.kp % GATE_SAY.near.length];
          tipT = 4;
          sfx.talk(CAST.fly.p);
        }
      }
    }
  }
  // Under a Full Moon, Pip goes quiet and looks through the gate. Nobody ever explains it
  const o = S.mg.s > 5 && gladeAt('moongate');
  if (mgGazeT > 0) mgGazeT -= dt;
  else if (
    o &&
    phase() === 3 &&
    S.mg.gaze !== phaseNo() &&
    !open &&
    Math.hypot(o.x - S.x, o.y + 70 - S.y) < 210
  ) {
    S.mg.gaze = phaseNo();
    mgGazeT = 8;
    tipT = 0;
  }
}

const mgGaze = () => {
  const o = mgGazeT > 0 && gladeAt('moongate');
  return o && { x: o.x + 6, y: o.y + 84 };
};

// called while the scene is drawn: the floating stones, and the moonbeam, which only shows close to the gate
function gateDraw(dt) {
  const o = gladeAt('moongate'),
    n = o && nodes.get(o);
  if (!n || mode === 'title') return;
  n.fly = mgFly > 0;
  n.lum = fest?.kind === 'gate' ? clamp((fest.t - 3) / 5, 0, 1) : 1;
  const u = clamp(1 - mgFly / 2.6, 0, 1),
    e = u * u * (3 - 2 * u);
  n.near.forEach((q, i) => {
    q.home ??= [...q.p, ...q.r];
    const a = gateAngle(MGATE.near[i]),
      to = [Math.cos(a) * MGATE.R, MGATE.y + Math.sin(a) * MGATE.R, 0, 0, 0, a - Math.PI / 2 - TAU],
      v = n.fly ? q.home.map((h, j) => h + (to[j] - h) * e) : q.home;
    q.p = [v[0], v[1] + (n.fly ? Math.sin(e * Math.PI) * 34 : 0), v[2]];
    q.r = [v[3], v[4], v[5]];
  });
  if (mgRise) {
    const t = (mgRise.t += dt);
    mgRiseN.on = t < 4;
    mgRiseN.p = [mgRise.x + t * t * 9, t * 26 + t * t * 20, mgRise.y - t * t * 5];
    mgRiseN.r = [0, t * 0.8, Math.sin(t * 2) * 0.2];
    if (t < 4 && Math.random() < dt * 20)
      sparkle(mgRiseN.p[0], mgRiseN.p[1], mgRiseN.p[2], '#dfe8ff', 2, 0.7);
    if (t >= 4) mgRise = null;
  }
  const M = S.mg,
    on = M.s > 5 && M.at && mode === 'play' && Math.hypot(o.x - S.x, o.y + 40 - S.y) < 270;
  mgBeam += ((on ? 1 : 0) - mgBeam) * Math.min(1, dt * 2.4);
  if (mgBeam < 0.02 || !M.at) return;
  // the light spills out at the front, flows round the side of the steps, and then falls towards the keepsake
  const side = M.at[0] < o.x ? -1 : 1,
    bx = o.x + side * 124,
    by = o.y + 46,
    d = Math.hypot(M.at[0] - bx, M.at[1] - by) || 1,
    ex = bx + ((M.at[0] - bx) / d) * 210,
    ey = by + ((M.at[1] - by) / d) * 210,
    way = (k) => {
      const a = (1 - k) * (1 - k),
        b = 2 * k * (1 - k),
        c = k * k;
      return [a * (o.x + side * 24) + b * bx + c * ex, a * (o.y + 72) + b * by + c * ey];
    };
  for (let i = 0; i < 22; i++) {
    const k = i / 21,
      [x, y] = way(k);
    spr(
      x,
      5,
      y,
      72 - k * 30,
      0.8,
      0.88,
      1,
      mgBeam * 0.42 * (1 - k * 0.8) * (0.9 + 0.1 * Math.sin(T * 1.7 - i * 0.6)),
    );
  }
  // little lights drift along it, so it is clear which way it goes
  for (let i = 0; i < 5; i++) {
    const k = (T * 0.14 + i / 5) % 1,
      [x, y] = way(k);
    spr(x, 10, y, 14, 1, 0.96, 0.8, mgBeam * Math.sin(k * Math.PI));
  }
}

/* ===== Wandering Travelers and side stories. Their words are in TRAVELERS and ARCS in data.js =====
   S.travelers: n: visits finished, s: 0 away, 1 arrived, 2 asked for a favour, 3 the favour is done,
     at: where they stand, sea: the season of the last visit (mapmaker), m and g: the places on the chart and the ones seen, t: seconds left,
     hint: the constellation that the mapmaker sketched
   S.arcs: s: how far along, 0 to the end. bake: spice, ask, mint. string: p, the six things to gather. choir: r, the round */
function freshTravelers() {
  return {
    mapmaker: { n: 0, s: 0, at: null, sea: -1, m: [], g: [], t: 0, hint: '' },
    minstrel: { n: 0, s: 0, at: null },
    cloudwatcher: { n: 0, s: 0, at: null },
  };
}

function freshArcs() {
  return {
    bake: { s: 0, spice: 0, ask: 0, mint: 0 },
    string: { s: 0, p: [0, 0, 0, 0, 0, 0] },
    oldmap: { s: 0 },
    choir: { s: 0, r: 0 },
  };
}

function tidySides(v, g) {
  const t = freshTravelers(),
    a = freshArcs(),
    obj = (x) => (x && typeof x === 'object' ? x : {}),
    int = (x, lo, hi) => (Number.isInteger(x) ? clamp(x, lo, hi) : lo),
    T0 = obj(v.travelers),
    A0 = obj(v.arcs);
  for (const k in t) {
    const q = obj(T0[k]);
    t[k].n = int(q.n, 0, 999);
    t[k].s = int(q.s, 0, 3);
    if (Array.isArray(q.at) && q.at.every(Number.isFinite) && q.at.length === 2 && edgeD(...q.at) < 0.97)
      t[k].at = [q.at[0], q.at[1]];
    else t[k].s = 0;
  }
  const m = t.mapmaker,
    q = obj(T0.mapmaker);
  m.sea = int(q.sea, -1, 1e6);
  m.m = (Array.isArray(q.m) ? q.m : []).filter((k) => LAND.some((l) => l.k === k)).slice(0, 3);
  m.g = m.m.map((_, i) => (q.g?.[i] ? 1 : 0));
  m.t = Number.isFinite(q.t) ? clamp(q.t, 0, NIGHT_WALK) : NIGHT_WALK;
  m.hint = CONST.some((c) => c.id === q.hint) ? q.hint : '';
  if (m.s === 2 && !m.m.length) m.s = 1;
  for (const k in a) a[k].s = int(obj(A0[k]).s, 0, ARC_END[k]);
  for (const k of ['spice', 'ask', 'mint']) a.bake[k] = obj(A0.bake)[k] ? 1 : 0;
  a.string.p = a.string.p.map((_, i) => (obj(A0.string).p?.[i] ? 1 : 0));
  a.choir.r = int(obj(A0.choir).r, 0, 1);
  g.travelers = t;
  g.arcs = a;
}

// --- what the presents unlock ---
const arcDone = (k) => S.arcs[k].s >= ARC_END[k],
  swatchOk = (v, k) =>
    !SWATCHES[v].only || (SWATCHES[v].only === k && (!!admin || S.travelers.mapmaker.n > 0)),
  // the tunes Luna knows, for audio.js
  valleyTunes = () => [
    0,
    ...(S.travelers.minstrel.n > 0 ? [1] : []),
    ...(S.travelers.minstrel.n > 1 ? [2] : []),
  ],
  choirSings = () => mode !== 'title' && arcDone('choir');

// --- when somebody comes, and where ---
const tvSpot = (x, y) => {
  // not right in front of something else that Luna can use, or the E key would pick the wrong one
  const D = [...NEAR(), ...storySites()].map((q) => q[1]),
    ok = (o) =>
      !fogged(o.x, o.y) &&
      !wildAt(o.x, o.y) &&
      !D.some((d) => Math.hypot(d.x - o.x, d.y - o.y - 30) < 80) &&
      clearView(S, o) &&
      canReach(o.x, o.y + 20);
  let o;
  // a crowded garden: a little further out each time
  for (const [a, b] of [
    [0, 0],
    [0, 260],
    [260, 0],
    [-260, 0],
    [0, -260],
  ]) {
    o = freeSpot(S, 'stool', x + a, y + b, ok, 0.9);
    if (ok(o)) return o;
  }
  return o;
};

function tvWhen(k) {
  const q = S.travelers[k],
    b = beaconAt();
  if (k === 'mapmaker') {
    // once a season, by the Wishing Well or under Grandmother Oak
    if (S.act < 2 || S.storyStep < 3 - S.act || q.sea === S.seasonAt) return null;
    const w = gladeAt('well'),
      o = LAND.find((l) => l.k === 'greatoak');
    return q.n % 2 || !w ? tvSpot(o.x + 150, o.y + 110) : tvSpot(w.x + 105, w.y + 40);
  }
  if (k === 'minstrel') {
    // once after Act 2, and once after the festival. By the bonfire, or beside a little fire of his own
    if (!((q.n === 0 && S.act > 2) || (q.n === 1 && S.fest))) return null;
    const f = S.objs.find((o) => o.k === 'festfire');
    return f ? tvSpot(f.x + 86, f.y + 24) : tvSpot(b.x + 190, b.y + 130);
  }
  // only under a Meteor Shower, by the Starlight Spire or near the Attic Observatory
  if (!skyIs(1) || q.n > 1 || S.act < 2) return null;
  const s = LAND.find((l) => l.k === 'spire'),
    L = [
      ...(zoneOpen(2) ? [[s.x - 30, s.y + s.hd + 80]] : []),
      ...(S.up[2] ? [[HOME.x + 150, HOME.y + 215]] : []),
    ].sort((a, c) => Math.hypot(a[0] - S.x, a[1] - S.y) - Math.hypot(c[0] - S.x, c[1] - S.y))[0];
  return L ? tvSpot(...L) : null;
}

const tvN = {},
  tvGone = {}; // the ones who are walking away: { t, x, y }

for (const k in TRAVELERS) {
  tvN[k] = mk[k]();
  tvN[k].on = false;
  world.push(tvN[k]);
}
const campN = mk.campfire(),
  pickN = PICKS.map(([m]) => mk[m]()),
  watchN = mk.pocketwatch(),
  choirN = CHOIRAT.map(() => mk.echochime()),
  frogN = [0, 1, 2].map(() => mk.dewfrog()),
  bramN = mk.bramble(),
  tableN = mk.festtable();
for (const n of [campN, ...pickN, watchN, ...choirN, ...frogN, bramN, tableN]) {
  n.on = false;
  world.push(n);
}

// where the good wood and the stones lie: the nearest open place, found once for each garden
let pickC = { of: null, l: [] };
const sideSpot = (i, x, y) => {
    if (pickC.of !== S) pickC = { of: S, l: [] };
    const o = (pickC.l[i] ||= tvSpot(x, y));
    return rollClear(o.x, o.y);
  },
  pickSpot = (i) => sideSpot(i, PICKS[i][1], PICKS[i][2]),
  watchSpot = () => sideSpot(PICKS.length, ...WATCHAT),
  chimeAt = (i) => rollClear(PONDX + CHOIRAT[i][0], 350 + CHOIRAT[i][1]),
  frogAt = (i) => rollClear(PONDX + [-84, 0, 84][i], 350 - 108 - (i === 1 ? 16 : 0));

// --- every story that can be told just now: [id, who begins it, may it begin] ---
const arcOpen = (k) => {
    const later = (n) => S.act > 3 || (S.act === 3 && (partOf(3, S.storyStep)?.n || 0) > n);
    if (S.arcs[k].s) return true;
    if (k === 'choir') return S.act > 2 && !!S.met[0];
    if (k === 'bake') return later(1) && !!gladeAt('bakery') && !!S.mire.jetty;
    if (k === 'string') return later(2) && !!S.met[1];
    return S.act > 3 && !!gladeAt('turtle');
  },
  // who has something to say about a side story, so that an exclamation mark can show it
  arcNews = (w) =>
    tinsOf(w) ||
    Object.keys(ARCS).some((k) => {
      const q = S.arcs[k];
      if (arcDone(k) || !arcOpen(k)) return false;
      if (!q.s) return ARCS[k].who === w;
      if (k === 'bake')
        return w === 'bakery'
          ? !!(q.spice && q.mint)
          : w === 'owl'
            ? !q.spice && S.basket[1] >= SPICE
            : w === 'marsh' && !q.ask;
      if (k === 'string') return q.s === 1 ? w === 'silk' : w === 'cat' && q.p.every((p) => p);
      if (k === 'oldmap') return q.s === 2 ? w === 'fly' : q.s === 3 && w === 'turtle';
      return false;
    }),
  whoAt = (w) => {
    if (w === 'owl') return ['Hoots’ stall', OWL.x, OWL.y];
    if (w === 'cat') return ['Nimbus', HOME.x, HOME.y];
    if (w === 'fly') return null; // he is always right here
    const o = w === 'bakery' || w === 'turtle' ? gladeAt(w) : spotOf(w);
    return o ? [w === 'bakery' ? 'Bramble' : w === 'turtle' ? 'Pebble' : CAST[w].n, o.x, o.y] : null;
  },
  nameOf = (w) => (w === 'bakery' ? 'Bramble' : w === 'turtle' ? 'Pebble' : CAST[w].n);

// the list on the Task Board: id, icon, name, what to do next, and the places for the arrow
function sideList() {
  const L = [];
  for (const k in TRAVELERS) {
    const q = S.travelers[k],
      t = TRAVELERS[k];
    if (!q.s || !q.at) continue;
    const here1 = [t.n, q.at[0], q.at[1]];
    let d = q.s === 1 ? 'Say hello to ' + t.n : q.s === 3 ? 'Go back to ' + t.n + ' and say goodbye' : '',
      at = [here1];
    if (q.s === 2 && k === 'mapmaker') {
      const left = q.m.filter((_, i) => !q.g[i]).map((m) => LAND.find((l) => l.k === m));
      d =
        'Visit ' +
        left
          .map((l) => 'the ' + l.n)
          .join(' and ')
          .replace('the Grandmother', 'Grandmother') +
        '. ' +
        clock(q.t);
      at = left.map((l) => [l.n, l.x, l.y + l.hd]);
    } else if (q.s === 2)
      d =
        k === 'minstrel'
          ? 'Play the tune back to him'
          : 'Bring a Star Fragment, or watch three stars together';
    L.push({ id: k, pic: k, n: t.n + ', ' + t.t.replace('The ', 'the '), d, at });
  }
  if (marketNext()) {
    const M = S.market;
    L.push({
      id: 'market',
      pic: M.s > 2 ? 'marketbell' : 'marketarch',
      n: M.s ? 'The Riverside Market' : 'Old stones by the river',
      d: marketNext(),
      at:
        M.s === 1
          ? MARKET.weeds.filter((_, i) => !M.w[i]).map((q) => ['Weeds', MARKET.x + q[0], MARKET.y + q[1]])
          : M.s === 3 && M.bell === 1
            ? [['Fishing pond', JETTY.x, JETTY.y]]
            : [[M.s ? 'Riverside Market' : 'Old stones', MARKET.x, MARKET.y + 40]],
    });
  }
  if (roadNext()) {
    const R = S.road,
      P = (i, t) => [t, roadN[i].p[0], roadN[i].p[2] + 24];
    L.push({
      id: 'road',
      pic: R.s ? 'roadshade' + R.k : 'roadold',
      n: R.s > 1 ? 'Silk’s Lantern Road' : 'The old lamp posts',
      d: R.s === 6 && !flame ? 'Take a flame from the last lamp that is lit ' + R.fl + '/' + RD2 : roadNext(),
      at:
        R.s === 1
          ? R.up.flatMap((q, i) => (q < 3 ? [P(i, 'Lamp post')] : []))
          : R.s === 3
            ? silkN.filter((n) => n.on).map((n) => ['Silk', n.p[0], n.p[2]])
            : R.s === 6
              ? [P(RDC - 1 + R.fl + (flame ? 1 : 0), flame ? 'Next lamp' : 'Flame')]
              : [P(roadMain(), 'Lamp post')],
    });
  }
  L.push(...riverList());
  for (const k in ARCS) {
    const q = S.arcs[k],
      a = ARCS[k];
    if (arcDone(k) || !arcOpen(k)) continue;
    let d = 'Talk to ' + nameOf(a.who),
      at = [whoAt(a.who)];
    if (q.s && k === 'bake') {
      const w =
        q.spice && q.mint ? ['bakery'] : [...(q.spice ? [] : ['owl']), ...(q.mint || q.ask ? [] : ['marsh'])];
      d =
        q.spice && q.mint
          ? 'Take everything to Bramble'
          : [
              ...(q.spice ? [] : ['Glowcap spice from Hoots']),
              ...(q.mint
                ? []
                : [
                    q.ask
                      ? 'Catch silver pondmint at the Mirror Pond'
                      : 'Ask Sionann about the secret ingredient',
                  ]),
            ].join('. ');
      at = w.map(whoAt);
      if (q.ask && !q.mint) at.push(['Fishing pond', JETTY.x, JETTY.y]);
    } else if (q.s && k === 'string') {
      const got = q.p.reduce((x, y) => x + y, 0);
      d =
        q.s === 1
          ? 'Finish the weaving with Silk'
          : got < 6
            ? 'Gather wood and river stones ' + got + '/6'
            : 'Take them to Nimbus';
      at =
        q.s === 1
          ? [whoAt('silk')]
          : got < 6
            ? PICKS.map((_, i) => i)
                .filter((i) => !q.p[i])
                .map((i) => [
                  PICKS[i][0] === 'windlog' ? 'Good wood' : 'River stones',
                  pickSpot(i).x,
                  pickSpot(i).y,
                ])
            : [whoAt('cat')];
    } else if (q.s && k === 'oldmap') {
      const w = watchSpot();
      d = [
        '',
        'Look for Pebble’s watch by the oldest tree',
        'Show the watch to Pip',
        'Tell Pebble what Pip said',
      ][q.s];
      at = q.s === 1 ? [['Pebble’s watch', w.x, w.y]] : q.s === 2 ? [] : [whoAt('turtle')];
    } else if (q.s && k === 'choir') {
      d = 'Tap the chimes in the order of the song';
      at = [['Marsh pond', PONDX, 350]];
    }
    L.push({
      id: k,
      pic: { bake: 'treat_moontart', string: 'moonstring', oldmap: 'pocketwatch', choir: 'dewfrog' }[k],
      n: q.s ? a.n : nameOf(a.who) + ' has a little story',
      d,
      at: at.filter((p) => p),
    });
  }
  return L;
}

const clock = (t) => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');

let sideOn = ''; // the one that the blue arrow follows, and that is shown under the Nightly Tasks

const sideNow = () => (sideOn && sideList().find((q) => q.id === sideOn)) || null,
  sideLine = () => {
    const q = sideNow();
    return q ? q.d : '';
  };

function follow1(id) {
  sideOn = id;
  hudKey = '';
}

// on the Task Board
function sideBoard(b) {
  const L = sideList();
  if (!L.length) return;
  b.append(
    el('h2', 'hyb', 'Valley stories'),
    el('p', 'sub', 'Little stories from neighbours and travelers. There is never any hurry.'),
  );
  for (const q of L) {
    const p = q.at.length
        ? pill(
            'Show me the way',
            () => {
              follow1(q.id);
              close();
            },
            'small' + (sideOn === q.id ? ' gold' : ''),
          )
        : '',
      r = row(q.pic, q.n, q.d + '.', p);
    b.append(r);
  }
}

// --- the travelers' own page ---
function tvPage(k, b) {
  const q = S.travelers[k],
    t = TRAVELERS[k],
    bar = el('div', 'bar2'),
    pic = el('div', 'keep small'),
    again = () => panel(k),
    line = (w) => b.append(el('p', 'bram', w));
  pic.append(icon(k));
  b.append(el('p', 'actn', t.t), el('h2', 'actt', t.n), pic);
  if (q.s === 1) {
    line(t.hi[Math.min(q.n, t.hi.length - 1)]);
    bar.append(
      pill(
        'I would love to help',
        () => {
          tvAccept(k);
          again();
        },
        'small gold',
      ),
    );
  } else if (q.s === 2) {
    line(t.ask);
    if (k === 'mapmaker') {
      q.m.forEach((m, i) => {
        const r = row(
          'maprug',
          LAND.find((l) => l.k === m).n,
          q.g[i] ? 'It is on the map' : 'Still a blank corner',
        );
        if (q.g[i]) r.classList.add('have');
        b.append(r);
      });
      b.append(
        el('p', 'sub', 'Time left tonight: ' + clock(q.t) + '. If it runs out, you can simply start again.'),
      );
    }
    if (k === 'minstrel')
      bar.append(pill(q.n ? 'Sit at the drums' : 'Listen', () => startTune(q.n > 0), 'small gold'));
    if (k === 'cloudwatcher') bar.append(pill('Watch the stars together', startStars, 'small gold'));
  } else {
    line(t.done);
    bar.append(pill('Say goodbye', () => tvReward(k), 'small gold'));
  }
  bar.append(pill(q.s === 3 ? 'In a moment' : 'Not just now', close, 'small'));
  b.append(bar);
}

function tvAccept(k) {
  const q = S.travelers[k];
  q.s = 2;
  if (k === 'mapmaker') {
    // two places the first time, and then three. Different ones each season, and only where Luna can walk
    const L = LAND.filter((l) => !fogged(l.x, l.y) && Math.hypot(l.x - q.at[0], l.y - q.at[1]) > 420),
      n = Math.min(L.length, q.n ? 3 : 2),
      a = q.n % Math.max(1, L.length);
    q.m = [...L.slice(a), ...L.slice(0, a)].slice(0, n).map((l) => l.k);
    q.g = q.m.map(() => 0);
    q.t = NIGHT_WALK;
  }
  follow1(k);
  save();
}

// the favour is done
function tvDone(k, words) {
  const q = S.travelers[k];
  if (q.s !== 2) return;
  q.s = 3;
  hudKey = '';
  sfx.hybrid();
  hop = 1;
  if (words) {
    say(words);
    msgT = 5;
  }
  save();
}

function tvReward(k) {
  const q = S.travelers[k],
    t = TRAVELERS[k],
    gift = (id) => S.cosmetics.unlocked.includes(id) || S.cosmetics.unlocked.push(id);
  if (q.s !== 3) return;
  let w = '';
  if (k === 'mapmaker') {
    const L = skyList().filter((c) => !S.peak.stars.includes(c.id));
    if (!q.n) {
      S.store.maprug = (S.store.maprug || 0) + 1;
      w = 'A map rug, and new colours for it: ' + SWATCHES[CHART_SWATCH].n + '. Both are in Build Mode.';
      bld.style.maprug = CHART_SWATCH;
    } else if (q.n === 1 && L.length) {
      q.hint = pick(L).id;
      w =
        'A sketch of ' +
        CONST.find((c) => c.id === q.hint).n +
        '. Its lines now show faintly in the night sky.';
    } else {
      const c = 3 + ((Math.random() * 4) | 0);
      S.coins += 40;
      S.seeds[c] += 2;
      w = '40 Moon Coins, and 2 ' + CROPS[c].n + ' seeds.';
    }
    q.sea = S.seasonAt;
    q.m = [];
    q.g = [];
  } else if (k === 'minstrel')
    w = 'A new tune for the valley: ' + TUNES[q.n + 1].n + '. You can choose tunes in Settings.';
  else if (!q.n) {
    gift('gl-comet');
    w = 'A new lantern glow: Falling Star. It is in the Wardrobe, in the pause menu.';
  } else {
    gift('ha-cloud');
    w = 'A small cloud to wear as a hat. It is in the Wardrobe, in the pause menu.';
  }
  q.n++;
  q.s = 0;
  tvGone[k] = { t: 0, x: q.at[0], y: q.at[1] };
  q.at = null;
  if (sideOn === k) follow1('');
  sfx.big();
  hop = 1;
  refresh();
  save(true);
  const b = $('shop'),
    bar = el('div', 'bar2'),
    pic = el('div', 'keep small');
  // the goodbye stays on the same card
  panel(k + 'bye');
  pic.append(icon(k));
  bar.append(pill('Safe travels!', close, 'small gold'));
  b.append(
    el('p', 'actn', t.t),
    el('h2', 'actt', t.n),
    pic,
    el('p', 'bram', t.bye),
    el('p', 'sub', 'A present: ' + w),
    bar,
  );
}

// --- the side stories, on the pages of the people in them ---
function arcRows(w, b, again) {
  const A = S.arcs,
    put = (pic, n, d, ...p) => {
      const r = row(pic, n, d, ...p);
      r.classList.add('fest1');
      // first on the list, like the festival
      const bar = b.querySelector(':scope > .row:not(.fest1)') || b.querySelector(':scope > .bar2');
      bar ? bar.before(r) : b.append(r);
      return r;
    },
    go = (t, f, off) => {
      const p = pill(t, f, 'small gold');
      p.disabled = !!off;
      return p;
    },
    // friends answer in their speech bubble, Bramble and Pebble on a card
    tell = (mood, line) => {
      if (CAST[w] || w === 'bakery') reply(w === 'bakery' ? 'bram' : w, mood, line);
      else {
        arcSay = [w, line];
        again();
      }
    },
    next = (k, s, mood, line) => {
      A[k].s = s;
      follow1(arcDone(k) ? '' : k);
      sfx.chime();
      save();
      tell(mood, line);
    };
  // what they just said takes the place of their greeting
  const hello = arcSay && arcSay[0] === w && b.querySelector('.bram');
  if (hello) hello.textContent = arcSay[1];
  else if (arcSay && arcSay[0] === w) put(w, nameOf(w), arcSay[1]);
  for (const k in ARCS)
    if (ARCS[k].who === w && !A[k].s && arcOpen(k))
      put(
        { bake: 'treat_moontart', string: 'moonstring', oldmap: 'maprug', choir: 'dewfrog' }[k],
        ARCS[k].n,
        'A little story, if you have a moment',
        go('Tell me', () => next(k, 1, 'happy', ARCS[k].hi)),
      );
  if (tinsOf(w))
    put(
      'bakingtin',
      'The baking tin',
      'Bramble’s gran lent it out, forty years ago',
      go('Ask for it', () => {
        tinTake(w);
        tell('wink', MILL.ask[w]);
      }),
    );
  if (A.bake.s === 1) {
    const q = A.bake,
      t = ARCS.bake;
    if (w === 'bakery') {
      if (q.spice && q.mint) put('treat_moontart', t.n, t.ready, go('Start baking', startOven));
      else put('treat_moontart', t.n, t.need);
    }
    if (w === 'owl' && !q.spice) {
      const kept = S.basket[1] >= SPICE && savedFor({ crops: [[1, SPICE]] });
      put(
        'crop1',
        'Rare Glowcap spice',
        t.owl +
          ' You have ' +
          S.basket[1] +
          '.' +
          (kept ? ' (You also need these for ' + kept.n + '’s festival favour.)' : ''),
        go(
          SPICE + ' Glowcaps',
          () => {
            if (S.basket[1] < SPICE) return;
            S.basket[1] -= SPICE;
            q.spice = 1;
            next('bake', 1, 'proud', t.owlDone);
          },
          S.basket[1] < SPICE,
        ),
      );
    }
    if (w === 'marsh' && !q.mint)
      put(
        'pondmint',
        'A secret ingredient',
        q.ask ? 'Silver pondmint. It comes up at the Mirror Pond when you fish' : 'For Bramble’s tart',
        ...(q.ask
          ? []
          : [
              go('Ask', () => {
                q.ask = 1;
                next('bake', 1, 'happy', t.marsh);
              }),
            ]),
      );
  }
  if (A.string.s === 1 && w === 'silk')
    put('moonstring', ARCS.string.n, ARCS.string.loom, go('Sit at the loom', startLoom));
  if (A.string.s === 2 && w === 'cat') {
    const got = A.string.p.reduce((x, y) => x + y, 0);
    put(
      'windlog',
      ARCS.string.n,
      got < 6 ? ARCS.string.cat : 'Good wood, and heavy stones. Acceptable.',
      go(
        'Hand over ' + got + '/6',
        () => {
          S.store.moonstring = (S.store.moonstring || 0) + 1;
          befriend(1, 3);
          befriend(4, 3);
          next('string', 3, 'proud', ARCS.string.done);
          say('Woven string lights unlocked. The first one is waiting in Build Mode.');
          msgT = 6;
        },
        got < 6,
      ),
    );
  }
  if (A.oldmap.s === 2 && w === 'fly')
    put(
      'pocketwatch',
      'Pebble’s watch',
      'You could show it to him',
      go('Show him', () => next('oldmap', 3, 'sleepy', ARCS.oldmap.fly)),
    );
  if (A.oldmap.s === 3 && w === 'turtle')
    put(
      'pocketwatch',
      'Pebble’s watch',
      'He has been waiting, without hurrying',
      go('Tell him about Pip', () => {
        S.store.watchstand = (S.store.watchstand || 0) + 1;
        befriend(2, 3);
        next('oldmap', 4, 'happy', ARCS.oldmap.back);
        say('Pebble’s old watch is yours. It is waiting in Build Mode.');
        msgT = 6;
      }),
    );
  if (A.choir.s === 1 && w === 'marsh')
    put(
      'dewfrog',
      ARCS.choir.n,
      'The chimes are around the pond here. The frogs will sing when you come close',
    );
}

let arcSay = null; // [who, words]: what Bramble or Pebble just said

// --- things to pick up, and the chimes around the pond ---
function sidePick(i) {
  const q = S.arcs.string,
    p = pickSpot(i);
  if (q.s !== 2 || q.p[i]) return;
  q.p[i] = 1;
  const n = q.p.reduce((x, y) => x + y, 0);
  sparkle(p.x, 20, p.y, '#ffe59a', 40, 1.3);
  sfx.jingle();
  hop = 1;
  say(
    (PICKS[i][0] === 'windlog' ? 'Good, dry wood. ' : 'Smooth, heavy river stones. ') +
      (n < 6 ? n + ' of 6.' : 'That is everything! Nimbus can stop worrying.'),
  );
  hudKey = '';
  sideShow();
  save();
}

function sideWatch() {
  if (S.arcs.oldmap.s !== 1) return;
  const p = watchSpot();
  S.arcs.oldmap.s = 2;
  sparkle(p.x, 14, p.y, '#ffe0a0', 50, 1.5);
  sfx.hybrid();
  hop = 1;
  say(ARCS.oldmap.found);
  msgT = 6;
  follow1('oldmap');
  sideShow();
  save();
}

/* The choir. song: the order of the chimes, at: how many were right so far, show: the one that is singing now, or -1 when it is Luna's turn */
let choir = null;
const SONGS = [
  [0, 2, 1],
  [3, 1, 2, 0],
];

function choirStart(wait = 0.8) {
  choir = { song: SONGS[S.arcs.choir.r], at: 0, show: 0, t: wait, idle: 0 };
}

function choirSing(i, loud) {
  const p = chimeAt(i);
  choirN[i].rung = T;
  bell(note(5 + i * 2), loud ? 0.15 : 0.1, 0);
  sfx.croak(i, loud ? 0.1 : 0.07);
  sparkle(p.x, 44, p.y, '#cfffe6', loud ? 16 : 9, 0.9);
  frogN.forEach((n, j) => j === i % 3 && (n.hopT = 0.5));
}

function choirTap(i) {
  if (S.arcs.choir.s !== 1) return;
  if (!choir) choirStart();
  if (choir.show >= 0) {
    say('Listen first. They are still singing.');
    return;
  }
  choirSing(i, true);
  choir.idle = 0;
  if (i !== choir.song[choir.at]) {
    say(pick(ARCS.choir.wrong));
    choirStart(1.6);
    return;
  }
  if (++choir.at < choir.song.length) return;
  if (S.arcs.choir.r < 1) {
    S.arcs.choir.r++;
    say(ARCS.choir.half);
    sfx.chime();
    choirStart(2.4);
  } else {
    S.arcs.choir.s = 2;
    choir = null;
    S.coins += 25;
    befriend(3, 3);
    sfx.hybrid();
    for (let j = 0; j < 3; j++) {
      const p = frogAt(j);
      sparkle(p.x, 24, p.y, '#a9ffdc', 40, 1.6);
      frogN[j].hopT = 1;
    }
    say(ARCS.choir.done + ' +25 Moon Coins.');
    msgT = 7;
    follow1('');
  }
  hudKey = '';
  save();
}

function choirTick(dt) {
  if (S.arcs.choir.s !== 1) return;
  const near = Math.hypot(S.x - PONDX, S.y - 400) < 340;
  if (!near || open) {
    if (!near) choir = null;
    return;
  }
  if (!choir) choirStart(1.2);
  const c = choir;
  if (c.show < 0) {
    // they sing it again if Luna has been thinking for a while
    if ((c.idle += dt) > 16) choirStart();
    return;
  }
  if ((c.t -= dt) > 0) return;
  if (c.show < c.song.length) {
    choirSing(c.song[c.show]);
    c.show++;
    c.t = c.show < c.song.length ? 0.85 : 1;
  } else {
    c.show = -1;
    if (msgT <= 0) say('Your turn. Tap the chimes in the same order.');
  }
}

// shows or hides everything that belongs to a side story
function sideShow() {
  const A = S.arcs;
  pickN.forEach((n, i) => {
    n.on = A.string.s === 2 && !A.string.p[i] && !fogged(PICKS[i][1], PICKS[i][2]);
    if (!n.on) return;
    const p = pickSpot(i);
    n.p = [p.x, 0, p.y];
  });
  watchN.on = A.oldmap.s === 1;
  if (watchN.on) {
    const p = watchSpot();
    watchN.p = [p.x, 0, p.y];
  }
  choirN.forEach((n, i) => {
    n.on = A.choir.s === 1;
    if (!n.on) return;
    const p = chimeAt(i);
    n.p = [p.x, 0, p.y];
  });
  frogN.forEach((n, i) => {
    n.on = A.choir.s === 1;
    if (!n.on) return;
    const p = frogAt(i);
    n.p = [p.x, n.p[1], p.y];
  });
  for (const k in tvN) {
    const q = S.travelers[k];
    if (q.s && q.at) {
      const p = rollClear(...q.at);
      tvN[k].on = true;
      tvN[k].p = [p.x, 0, p.y];
    } else if (!tvGone[k]) tvN[k].on = false;
  }
  const m = tvN.minstrel;
  campN.on =
    m.on &&
    !tvGone.minstrel &&
    !S.objs.some((o) => o.k === 'festfire' && Math.hypot(o.x - m.p[0], o.y - m.p[2]) < 190);
  if (campN.on) campN.p = [m.p[0] - 46, 0, m.p[2] + 20];
}

let sideT = 0;

function sideTick(dt) {
  choirTick(dt);
  const q = S.travelers.mapmaker;
  if (q.s === 2) {
    q.m.forEach((m, i) => {
      const l = LAND.find((k) => k.k === m);
      if (q.g[i] || Math.abs(l.x - S.x) > l.hw + 95 || Math.abs(l.y - S.y) > l.hd + 95) return;
      q.g[i] = 1;
      sfx.chime();
      sparkle(l.x, l.h, l.y + l.hd, '#9fe0e8', 40, 1.6);
      if (q.g.every((g) => g))
        tvDone('mapmaker', 'Every corner of the chart is filled in! Saffron will be so pleased.');
      else
        say(
          'The ' +
            l.n.replace('Grandmother', 'great') +
            ' is on the chart. ' +
            q.g.filter((g) => !g).length +
            ' to go.',
        );
      hudKey = '';
    });
    if (q.s === 2 && !open && (q.t -= dt) <= 0) {
      q.t = NIGHT_WALK;
      q.g = q.m.map(() => 0);
      say(TRAVELERS.mapmaker.late);
      msgT = 5;
    }
  }
  if ((sideT -= dt) > 0) return;
  sideT = 0.7;
  // a fallen star that Luna can not get to comes down again nearer to her
  for (const f of S.frags)
    if (!canReach(f.x, f.y)) {
      const p = landing();
      if (p) Object.assign(f, p);
    }
  // one visitor arrives at a time, and never in the middle of something
  if (!open && msgT <= 0 && !calling && !fishing)
    for (const k in TRAVELERS) {
      const t = S.travelers[k];
      if (t.s || tvGone[k]) continue;
      const o = tvWhen(k);
      if (!o) continue;
      t.at = [o.x, o.y];
      t.s = 1;
      if (k === 'mapmaker') t.sea = S.seasonAt;
      say(TRAVELERS[k].here);
      msgT = 6;
      sfx.chime();
      if (!sideNow()) follow1(k);
      save();
      break;
    }
  sideShow();
}

// Photo Mode near a place on the chart counts as a very good drawing
function sidePhoto() {
  const q = S.travelers.mapmaker;
  if (q.s !== 2 || shot.t > 2.2) return;
  const l = q.m
    .map((m) => LAND.find((k) => k.k === m))
    .find((l) => Math.hypot(l.x - cam.x, l.y - cam.y) < l.hw + 260);
  if (!l) return;
  q.g = q.m.map(() => 1);
  tvDone('mapmaker', 'What a picture! Saffron can draw the whole chart from that.');
}

// every frame, while the scene is drawn
function sideDraw(dt) {
  for (const k in tvN) {
    const n = tvN[k],
      go = tvGone[k];
    if (go) {
      // off they go: a few happy hops away, and then only a little dust
      go.t += dt;
      const u = go.t,
        x = go.x + (k === 'cloudwatcher' ? u * 34 : u * 62),
        y = go.y + u * 20;
      n.p = [x, k === 'cloudwatcher' ? u * u * 26 : Math.abs(Math.sin(u * 7)) * 9, y];
      n.r[1] = 1.1;
      const s = clamp((3.4 - u) / 0.8, 0, 1);
      n.s = [s, s, s];
      if (Math.random() < dt * 12)
        sparkle(x, 12 + n.p[1], y, k === 'cloudwatcher' ? '#dfeaff' : '#ffe2ae', 2, 0.7);
      if (u > 3.4) {
        delete tvGone[k];
        n.on = false;
        n.s = [1, 1, 1];
      }
    }
    if (!n.on) continue;
    idle[k](n, T);
    if (!go) {
      const x = S.x - n.p[0],
        y = S.y - n.p[2],
        to = Math.hypot(x, y) < 210 ? clamp(Math.atan2(x, y), -0.9, 0.9) : 0;
      n.r[1] += (to - n.r[1]) * Math.min(1, dt * 4);
    }
  }
  if (campN.on) idle.campfire(campN, T);
  choirN.forEach((n) => n.on && idle.echochime?.(n, T));
  frogN.forEach((n, i) => {
    if (!n.on) return;
    n.s = [1.1, 1.1, 1.1];
    idle.dewfrog(n, T + i);
    n.hopT = Math.max(0, (n.hopT || 0) - dt);
    n.p[1] = Math.sin(Math.min(1, n.hopT * 2) * Math.PI) * 14;
  });
  const bake = fest?.kind === 'bake',
    sup = fest?.kind === 'nightmarket';
  if (bramN.on !== (bake || sup)) {
    bramN.on = bake || sup;
    const o = nodes.get(gladeAt('bakery'));
    if (o) o.bram.on = !bramN.on; // he can not be in two places at once
  }
  if (sup) {
    bramN.p = [fest.b.x - 30, Math.abs(Math.sin(fest.t * 2.1)) * 3, fest.b.y + 78];
    idle.bramble(bramN, T);
  }
  if (bake) {
    bramN.p = [fest.b.x + 10, Math.abs(Math.sin(fest.t * 2.1)) * 3, fest.b.y - 52];
    idle.bramble(bramN, T);
  }
  tableN.on = bake && !fest.table;
  if (tableN.on) tableN.p = [fest.b.x, 0, fest.b.y - 4];
}

/* ===== Small games on a card. mini: k: which one, and what it needs. miniTick runs every frame of play, and nothing can be lost in any of them ===== */
let mini = null;
const miniEnd = () => {
  mini = null;
};

function miniOpen(q) {
  mini = q;
  panel('mini');
}

function miniPage(b) {
  if (!mini) return close();
  const M = mini,
    bar = el('div', 'bar2');
  M.say = el('p', 'sub minisay');
  M.say.setAttribute('role', 'status');
  ({
    tune: tuneCard,
    oven: ovenCard,
    loom: loomCard,
    stars: starsCard,
    tiles: tilesCard,
    weave: weaveCard,
    pipes: pipesCard,
    hull: hullCard,
    jam: jamCard,
    plates: platesCard,
    skip: skipCard,
  })[M.k](M, b, bar);
  bar.append(pill('Another time', close, 'small'));
  b.append(bar);
}

function miniTick(dt) {
  if (!mini) return;
  if (open !== 'mini') {
    miniEnd();
    return;
  }
  ({
    tune: tuneTick,
    oven: ovenTick,
    stars: starsTick,
    tiles: tilesTick,
    weave: weaveTick,
    pipes: pipesTick,
    hull: hullTick,
    jam: jamTick,
    plates: platesTick,
    skip: skipTick,
  })[mini.k]?.(mini, dt);
}

// --- Fennel's tune: listen, and play it back. drum: on the lily drums, or else on an Echo Chime ---
const TUNE_SEQ = [
  [
    [0, 2, 4],
    [4, 2, 3, 1],
    [0, 2, 3, 2, 4],
  ],
  [
    [0, 0, 3],
    [0, 2, 0, 3],
    [0, 3, 2, 3, 0],
  ],
];

function startTune(drum) {
  miniOpen({ k: 'tune', drum, round: 0, at: 0, show: 0, t: 0.8, lit: -1, off: 0 });
}

const tuneHit = (M, i) => {
  M.drum ? sfx.drum(i) : bell(note(5 + i), 0.16, 0);
  M.lit = i;
  M.off = 0.3;
};

function tuneCard(M, b, bar) {
  b.append(el('h2', 'jh', M.drum ? 'The lily drums' : 'Tuning the chime'));
  const d = el('div', 'pads' + (M.drum ? ' drums' : ''));
  M.pads = [0, 1, 2, 3, 4].map((i) => {
    const p = el('button', 'pad p' + i);
    p.type = 'button';
    p.setAttribute('aria-label', (M.drum ? 'Drum ' : 'Chime ') + (i + 1));
    p.onclick = () => tunePress(i);
    d.append(p);
    return p;
  });
  M.say.textContent = 'Listen...';
  b.append(d, M.say);
  bar.append(
    pill(
      'Hear it again',
      () => {
        Object.assign(M, { at: 0, show: 0, t: 0.3 });
        M.say.textContent = 'Listen...';
      },
      'small',
    ),
  );
}

function tunePress(i) {
  const M = mini;
  if (!M || M.k !== 'tune' || M.show >= 0) return;
  const q = TUNE_SEQ[+M.drum][M.round];
  tuneHit(M, i);
  if (q[M.at] !== i) {
    Object.assign(M, { at: 0, show: 0, t: 1.2 });
    M.say.textContent = 'So close! Listen once more...';
    return;
  }
  if (++M.at < q.length) {
    M.say.textContent = 'Yes! ' + (q.length - M.at) + ' more.';
    return;
  }
  if (++M.round < 3) {
    Object.assign(M, { at: 0, show: 0, t: 1.3 });
    M.say.textContent = ['', 'Lovely! And now a little more...', 'You have a good ear! One last time...'][
      M.round
    ];
    return;
  }
  miniEnd();
  tvDone('minstrel');
  panel('minstrel');
}

function tuneTick(M, dt) {
  if (M.off > 0 && (M.off -= dt) <= 0) M.lit = -1;
  if (M.show >= 0 && (M.t -= dt) <= 0) {
    const q = TUNE_SEQ[+M.drum][M.round];
    if (M.show < q.length) {
      tuneHit(M, q[M.show++]);
      M.t = M.show < q.length ? 0.55 : 0.7;
    } else {
      M.show = -1;
      M.say.textContent = 'Your turn.';
    }
  }
  M.pads.forEach((p, i) => p.classList.toggle('lit', M.lit === i));
}

// --- Bramble's oven: stop the light in the golden part, three times ---
const OVEN = [
  { w: 0.28, v: 0.55 },
  { w: 0.23, v: 0.7 },
  { w: 0.18, v: 0.85 },
]; // w: how wide the golden part is, v: how fast the light moves, in widths each second

function startOven() {
  miniOpen({ k: 'oven', round: 0, x: 0, d: 1, z: 0.5 });
}

function ovenCard(M, b, bar) {
  b.append(el('h2', 'jh', 'Bramble’s oven'), el('p', 'sub', ARCS.bake.oven));
  const d = el('div', 'oven'),
    z = el('i', 'gold'),
    m = el('i', 'mark'),
    trays = el('div', 'trays');
  d.append(z, m);
  M.zone = z;
  M.mark = m;
  M.trays = [0, 1, 2].map(() => {
    const t = el('span');
    t.append(icon('treat_moontart'));
    trays.append(t);
    return t;
  });
  ovenZone(M);
  b.append(d, trays, M.say);
  bar.append(pill('Take it out!', ovenStop, 'gold'));
}

function ovenZone(M) {
  const w = OVEN[M.round].w;
  M.z = rnd(0.2, 0.8 - w);
  M.zone.style.left = M.z * 100 + '%';
  M.zone.style.width = w * 100 + '%';
}

function ovenStop() {
  const M = mini;
  if (!M || M.k !== 'oven' || M.won) return;
  const w = OVEN[M.round].w;
  if (M.x < M.z - 0.015 || M.x > M.z + w + 0.015) {
    sfx.no();
    M.say.textContent = pick(ARCS.bake.pale);
    return;
  }
  M.trays[M.round].classList.add('on');
  M.say.textContent = ARCS.bake.good[M.round];
  sfx.chime();
  if (++M.round < 3) ovenZone(M);
  else M.won = 1.3;
}

function ovenTick(M, dt) {
  if (M.won) {
    if ((M.won -= dt) <= 0) {
      miniEnd();
      bakeParty();
    }
    return;
  }
  M.x += M.d * OVEN[M.round].v * dt;
  if (M.x > 1) [M.x, M.d] = [1, -1];
  if (M.x < 0) [M.x, M.d] = [0, 1];
  M.mark.style.left = M.x * 100 + '%';
}

// everybody round the table. Uses the Festival Table if it is out, or brings one to the Great Lantern
function bakeParty() {
  const o = S.objs.find((q) => q.k === 'festtable' && !fogged(q.x, q.y)),
    g1 = beaconAt(),
    f =
      o ||
      freeSpot(
        S,
        'festtable',
        g1.x,
        g1.y + 130,
        (q) => !fogged(q.x, q.y) && !wildAt(q.x, q.y) && clearView(S, q),
      ),
    b = { x: f.x, y: f.y + 4 };
  S.arcs.bake.s = 3;
  follow1('');
  eatTart();
  for (const i of [0, 3]) befriend(i, 3);
  save(true);
  startScene('bake', b, ARCS.bake.scene, 42, 8);
  fest.table = !!o;
}

function eatTart() {
  const long1 = TREATS.find((t) => t.k === 'moontart').s * (S.mill.s > 3 ? MILL.longer : 1);
  S.mire.swift = Math.max(S.mire.swift, long1);
  S.fx.glimmer = Math.max(S.fx.glimmer, long1);
  S.fx.dewdrop = Math.max(S.fx.dewdrop, long1);
}

// --- Silk's loom: make the right half a mirror of the left ---
const THREADS = ['#f3a6bd', '#9fd8e8', '#f0c983'],
  THREADN = ['rose', 'sky', 'honey'];

function startLoom() {
  const left = [...Array(4)].map(() => [0, 1, 2].map(() => (Math.random() * 3) | 0));
  miniOpen({ k: 'loom', left, right: left.map((r) => r.map(() => -1)) });
}

function loomCard(M, b, bar) {
  b.append(el('h2', 'jh', 'Silk’s loom'), el('p', 'sub', ARCS.string.loom));
  const d = el('div', 'loom');
  M.left.forEach((r, y) => {
    r.forEach((c) => {
      const q = el('i');
      q.style.background = THREADS[c];
      d.append(q);
    });
    d.append(el('u'));
    M.right[y].forEach((_, x) => {
      const q = el('button'),
        paint = () => {
          const c = M.right[y][x];
          q.style.background = c < 0 ? '' : THREADS[c];
          q.classList.toggle('ok', c === M.left[y][2 - x]);
          q.setAttribute(
            'aria-label',
            'Row ' + (y + 1) + ', thread ' + (x + 1) + ': ' + (c < 0 ? 'empty' : THREADN[c]),
          );
        };
      q.type = 'button';
      q.onclick = () => {
        M.right[y][x] = (M.right[y][x] + 1) % 3;
        pluck(note(6 + M.right[y][x] * 2 + y), 0.14);
        paint();
        loomDone(M);
      };
      paint();
      d.append(q);
    });
  });
  b.append(d, M.say);
}

function loomDone(M) {
  const left = M.right.flatMap((r, y) => r.map((c, x) => c === M.left[y][2 - x])).filter((q) => !q).length;
  M.say.textContent = left ? left + ' to go.' : 'It matches!';
  if (left) return;
  miniEnd();
  S.arcs.string.s = 2;
  follow1('string');
  sfx.hybrid();
  sideShow();
  save();
  reply('silk', 'wow', ARCS.string.woven);
}

// --- three stars with Wisp. Press when one is falling. There is always another ---
const STARS = { need: 3, fall: 1.7, gap: [0.7, 2] };

function startStars() {
  miniOpen({ k: 'stars', n: 0, t: 1.2, fall: 0, p: null, hit: 0 });
}

function starsCard(M, b, bar) {
  b.append(
    el('h2', 'jh', 'Watching with Wisp'),
    el('p', 'sub', 'Press the button, or tap the sky, whenever you see a star fall.'),
  );
  const c = el('canvas', 'starsky');
  c.width = 640;
  c.height = 300;
  c.setAttribute('aria-hidden', 'true');
  c.onclick = starSeen;
  M.cv = c;
  M.say.textContent = 'Wait for it...';
  b.append(c, M.say);
  bar.append(pill('There!', starSeen, 'gold'));
}

function starSeen() {
  const M = mini;
  if (!M || M.k !== 'stars' || M.won) return;
  if (!(M.fall > 0) || M.hit) {
    M.say.textContent = 'Not yet...';
    return;
  }
  M.hit = 1;
  M.n++;
  bell(note(7 + M.n * 2), 0.16, 0);
  M.say.textContent =
    M.n < STARS.need
      ? 'Wisp: ' + ['One!', 'Two! Oh, that was a good one.'][M.n - 1]
      : 'Wisp: Three. That makes it a proper night.';
  if (M.n >= STARS.need) M.won = 1.6;
}

function starsTick(M, dt) {
  if (M.won && (M.won -= dt) <= 0) {
    miniEnd();
    tvDone('cloudwatcher');
    panel('cloudwatcher');
    return;
  }
  if (M.fall > 0) {
    if ((M.fall -= dt) <= 0) {
      M.t = rnd(...STARS.gap);
      if (!M.hit) M.say.textContent = 'That one was shy. There is always another.';
    }
  } else if (!M.won && (M.t -= dt) <= 0) {
    M.fall = STARS.fall;
    M.hit = 0;
    M.p = [rnd(90, 420), rnd(10, 90), rnd(0.7, 1.3)];
    sfx.jingle();
  }
  const x = M.cv.getContext('2d'),
    g1 = x.createLinearGradient(0, 0, 0, 300);
  g1.addColorStop(0, '#1b1a45');
  g1.addColorStop(1, '#4a3f86');
  x.fillStyle = g1;
  x.fillRect(0, 0, 640, 300);
  for (let i = 0; i < 46; i++) {
    x.globalAlpha = 0.35 + 0.4 * Math.abs(Math.sin(T * 0.8 + i * 2.1));
    x.fillStyle = '#e6e9ff';
    x.beginPath();
    x.arc(hz(i, 91) * 640, hz(i, 92) * 250, 1 + hz(i, 93) * 1.6, 0, TAU);
    x.fill();
  }
  x.globalAlpha = 1;
  if (M.fall > 0) {
    const u = 1 - M.fall / STARS.fall,
      px = M.p[0] + u * 190 * M.p[2],
      py = M.p[1] + u * 150,
      a = Math.sin(Math.min(1, u * 1.15) * Math.PI),
      l = x.createLinearGradient(px, py, px - 110, py - 82);
    l.addColorStop(0, 'rgba(255,244,205,' + a + ')');
    l.addColorStop(1, 'rgba(190,214,255,0)');
    x.strokeStyle = l;
    x.lineWidth = M.hit ? 9 : 5;
    x.lineCap = 'round';
    x.beginPath();
    x.moveTo(px, py);
    x.lineTo(px - 110, py - 82);
    x.stroke();
    x.fillStyle = 'rgba(255,250,228,' + a + ')';
    x.beginPath();
    x.arc(px, py, M.hit ? 11 : 6.5, 0, TAU);
    x.fill();
  }
  // the two of them, looking up
  x.fillStyle = '#211d48';
  x.beginPath();
  x.ellipse(320, 316, 420, 54, 0, 0, TAU);
  x.fill();
  for (const [ex, ey, rx, ry, r] of [
    [292, 250, 18, 22, 0],
    [292, 222, 15, 14, 0],
    [286, 202, 4, 14, -0.2],
    [298, 202, 4, 14, 0.25],
    [338, 254, 15, 18, 0],
    [338, 226, 18, 17, 0],
    [336, 204, 7, 4, -0.5],
    [345, 203, 7, 4, 0.5],
  ]) {
    x.beginPath();
    x.ellipse(ex, ey, rx, ry, r, 0, TAU);
    x.fill();
  }
}

/* ===== The Riverside Market and the Snail Caravan. Words, prices and places are in MARKET in data.js =====
   S.market: s: how far it has come (see MARKET), w: the five tangles of weeds, c: the colour of the cloth,
   bell: 0 missing, 1 Luna knows where it is, 2 found. n: parcels opened, left and night: tonight's stock, got: the rare finds,
   best and bestB: the fewest turns at Silk's tiles, on the small and the big board. tile: the last night that paid well */
function freshMarket() {
  return {
    s: 0,
    w: [0, 0, 0, 0, 0],
    c: 0,
    bell: 0,
    n: 0,
    left: 0,
    night: -1,
    got: [],
    best: 0,
    bestB: 0,
    tile: -1,
  };
}

function tidyMarket(v, g) {
  const q = v.market && typeof v.market === 'object' ? v.market : {},
    out = freshMarket(),
    int = (x, lo, hi) => (Number.isInteger(x) ? clamp(x, lo, hi) : lo),
    now = Math.floor(g.moon / PHASE_T);
  out.s = int(q.s, 0, 5);
  out.w = out.w.map((_, i) => (out.s > 1 || q.w?.[i] ? 1 : 0));
  out.c = int(q.c, 0, MARKET.cloth.length - 1);
  out.bell = out.s > 3 ? 2 : int(q.bell, 0, 2);
  out.n = int(q.n, 0, 1e6);
  out.left = int(q.left, 0, 9);
  out.night = int(q.night, -1, now);
  out.tile = int(q.tile, -1, now);
  out.best = int(q.best, 0, 999);
  out.bestB = int(q.bestB, 0, 999);
  out.got = [...new Set(Array.isArray(q.got) ? q.got : [])].filter((k) => BUILD[k]?.snail);
  g.market = out;
}

const FINDS = Object.keys(BUILD).filter((k) => BUILD[k].snail),
  marketOpen = () => S.act > 3 || (S.act === 3 && !!S.met[1]),
  // is there something to do there just now?
  marketNext = () => {
    const M = S.market;
    if (!marketOpen()) return '';
    if (M.s === 0) return 'Look at the old stones by the river';
    if (M.s === 1) return 'Pull up the weeds ' + M.w.reduce((a, q) => a + q, 0) + '/5';
    if (M.s === 2) return 'Mend the old stall';
    if (M.s === 3 && S.act > 3)
      return [
        'Look at the empty bell frame',
        'Fish for the bell in the Mirror Pond',
        'Hang the bell, and ring it',
      ][M.bell];
    return M.s === 4 && S.fest ? 'Open the Night Market' : '';
  },
  parcelCost = () =>
    S.market.got.length >= FINDS.length
      ? MARKET.price.full
      : MARKET.price.base + MARKET.price.step * S.market.got.length;

// --- the models. All of them stand still in one place, so they are made once ---
const mkAt = (x, z) => ({ x: MARKET.x + x, y: MARKET.y + z }),
  mkPut = (n, x, z, turn = 0, wide = 130) => {
    n.p = [MARKET.x + x, 0, MARKET.y + z];
    n.r[1] = turn;
    n.wide = wide;
    n.on = false;
    world.push(n);
    return n;
  },
  MKSTALL = [-68, -58],
  MKSNAIL = [64, -60],
  MKLAMPS = [
    [-94, 94],
    [94, 94],
  ],
  mkSq = mkPut(mk.marketsq(), 0, 0, 0, 240),
  mkArch = mkPut(mk.marketarch(), 0, -118),
  mkFount = mkPut(mk.marketfountain(), 0, 26),
  mkWeed = MARKET.weeds.map(([x, z], i) => mkPut(mk.marketweed(), x, z, i * 1.3)),
  mkLamp = MKLAMPS.map(([x, z]) => mkPut(mk.marketlamp(), x, z)),
  mkString = [
    [[-46, -118], MKLAMPS[0]],
    [[46, -118], MKLAMPS[1]],
    [[-46, -118], MKLAMPS[1]],
    [[46, -118], MKLAMPS[0]],
  ].map(([a, b]) => mkPut(mk.marketstring(a, b, 92, 72), 0, 0, 0, 240)),
  mkSnail = mkPut(mk.snailcaravan(), ...MKSNAIL, 0, 150),
  mkStall = MARKET.cloth.map((q) => mkPut(mk.tilestall(q.c), ...MKSTALL, 0.2)),
  // the travelers Luna has helped come back to look around
  mkGuest = { mapmaker: mk.mapmaker(), minstrel: mk.minstrel(), cloudwatcher: mk.cloudwatcher() };

mkSnail.s = [0.92, 0.92, 0.92];
mkSq.still = true;
for (const k in mkGuest) mkPut(mkGuest[k], 0, 60);

// how far Dawdle still has to go, from 1 to 0, while he arrives
let mkWay = 0;

function marketShow() {
  const M = S.market,
    full = M.s > 4;
  mkSq.on = mkFount.on = true;
  if (mkSq.moss.on !== M.s < 2) {
    mkSq.moss.on = M.s < 2;
    mkSq.cache = null;
  }
  mkArch.on = M.s > 1;
  mkArch.bell.on = M.s > 3;
  mkFount.wet.on = M.s > 3;
  mkFount.dry.on = M.s < 4;
  mkWeed.forEach((n, i) => (n.on = M.s < 2 && !M.w[i]));
  mkLamp.forEach((n) => (n.on = M.s > 2));
  mkString.forEach((n, i) => (n.on = full || (M.s > 3 && i < 2)));
  mkSnail.on = M.s > 3;
  mkStall.forEach((n, i) => {
    n.on = i === M.c;
    n.fix.on = M.s > 2;
    n.old.on = M.s < 3;
  });
}

// what Luna walks around, and where the light falls. Called whenever the layout changes
function marketSolids() {
  const c = (x, z, r) => ({ ...mkAt(x, z), c: r, R: r }),
    box = (x, z, w, d, a) => ({ ...mkAt(x, z), a, w, d, R: Math.hypot(w, d) }),
    M = S.market;
  solids.push(c(0, 26, 31), box(...MKSTALL, 33, 13, 0.2));
  if (M.s > 1) solids.push(c(-46, -118, 6), c(46, -118, 6));
  if (M.s > 2) solids.push(...MKLAMPS.map(([x, z]) => c(x, z, 5)));
  if (M.s > 3) solids.push(box(MKSNAIL[0] + 3, MKSNAIL[1] + 4, 44, 20, 0));
  mkWeed.forEach((n, i) => n.on && solids.push(c(...MARKET.weeds[i], 7)));
}

function marketLamps() {
  const M = S.market,
    L = (x, h, z, r, c, a) => [MARKET.x + x, h, MARKET.y + z, r, c, a],
    warm = [1, 0.74, 0.46],
    q = M.s > 4 ? 0.42 : 0.34;
  return [
    ...(M.s > 2
      ? [L(-76, 44, -30, 150, [1, 0.7, 0.52], 0.3), ...MKLAMPS.map(([x, z]) => L(x, 50, z, 150, warm, q))]
      : []),
    ...(M.s > 3 ? [L(0, 24, 40, 130, [0.45, 0.8, 1], 0.3), L(80, 36, -24, 150, [1, 0.72, 0.5], 0.34)] : []),
  ];
}

// every frame
function marketDraw(dt) {
  const near = Math.hypot(cam.x - MARKET.x, cam.y - MARKET.y) < 1500;
  if (!near) return;
  idle.marketfountain(mkFount, T);
  idle.marketarch(mkArch, T);
  mkWeed.forEach((n, i) => n.on && idle.marketweed(n, T + i));
  if (mkSnail.on) {
    // he comes down the lane head first, and then turns to park
    const arr = fest?.kind === 'market';
    mkWay = arr ? 1 - clamp((fest.t - 3) / 14, 0, 1) : 0;
    const u = mkWay * mkWay * (3 - 2 * mkWay),
      turn = clamp(mkWay * 3.2, 0, 1);
    mkSnail.p = [MARKET.x + MKSNAIL[0] + 16 * u, 0, MARKET.y + MKSNAIL[1] - 260 * u];
    mkSnail.r[1] = turn * 1.35;
    mkSnail.go = mkWay > 0;
    idle.snailcaravan(mkSnail, T);
    if (mkWay > 0 && Math.random() < dt * 20)
      sparkle(
        mkSnail.p[0] + rnd(-14, 14),
        3,
        mkSnail.p[2] - 46,
        pick(['#dff6ff', '#ffe9ae', '#e6d0ff']),
        2,
        0.5,
      );
  }
  mkArch.ring = (mkRing = Math.max(0, mkRing - dt)) > 0 || (fest?.kind === 'market' && fest.t < 4);
  for (const k in mkGuest) {
    const n = mkGuest[k],
      q = S.travelers[k];
    n.on = S.market.s > 3 && q.n > 0 && !q.s && !tvGone[k] && !(fest && fest.kind === 'market');
    if (!n.on) continue;
    idle[k](n, T);
    // Fennel plays, and Wisp has brought a cushion
    if (k !== 'mapmaker') {
      const left = k === 'minstrel';
      n.p = [MARKET.x + (left ? -74 : 72), 0, MARKET.y + (left ? 46 : 56)];
      n.r[1] = left ? 0.5 : -0.4;
      continue;
    }
    // Saffron strolls around the front of the fountain, stops to look at things, and steps aside for Luna
    const w = T * 0.16,
      a = Math.PI * (0.5 + 0.3 * Math.sin(w + 0.34 * Math.sin(w * 2)));
    let x = MARKET.x + Math.cos(a) * 52,
      z = MARKET.y + 26 + Math.sin(a) * 66;
    const d = Math.hypot(x - S.x, z - S.y);
    if (d < 46) {
      x += ((x - S.x) / (d || 1)) * (46 - d);
      z += ((z - S.y) / (d || 1)) * (46 - d);
    }
    const dx = x - n.p[0],
      dz = z - n.p[2],
      go = Math.hypot(dx, dz) / Math.max(dt, 0.001),
      walks = go > 7 && go < 400,
      turn = (walks ? Math.atan2(dx, dz) : 0) - n.r[1];
    n.p = [x, walks ? Math.abs(Math.sin(T * 6)) * 3 : 0, z];
    n.r[1] += Math.atan2(Math.sin(turn), Math.cos(turn)) * Math.min(1, dt * 4);
  }
}

let mkRing = 0;

// --- where Luna can press E ---
function marketSites() {
  const l = [],
    M = S.market,
    add = (k, x, z, i) => l.push([k, mkAt(x, z), i]);
  add('market', 0, 80);
  if (M.s === 1)
    mkWeed.forEach((n, i) => n.on && add('marketweed', MARKET.weeds[i][0], MARKET.weeds[i][1] + 16, i));
  if (M.s > 2) add('tilestall', -62, -24);
  if (M.s > 3) add('snailcaravan', 62, -20);
  for (const k in mkGuest)
    if (mkGuest[k].on) l.push(['marketguest', { x: mkGuest[k].p[0], y: mkGuest[k].p[2] + 26 }, k]);
  return l;
}

function marketHit(big) {
  const M = S.market,
    at1 = (n, y0, y1, r, o) => big(n.p[0], y0, y1, n.p[2], r, o);
  at1(mkFount, 2, 58, 34, { k: 'market' });
  mkWeed.forEach((n, i) => n.on && M.s === 1 && at1(n, 2, 26, 24, { k: 'marketweed', z: i }));
  if (M.s > 2) big(MARKET.x + MKSTALL[0], 4, 80, MARKET.y + MKSTALL[1], 38, { k: 'tilestall' });
  if (M.s > 3) at1(mkSnail, 4, 96, 50, { k: 'snailcaravan' });
  for (const k in mkGuest) if (mkGuest[k].on) at1(mkGuest[k], 4, 60, 22, { k: 'marketguest', z: k });
}

function marketPull(i) {
  const M = S.market;
  if (M.s !== 1 || M.w[i]) return;
  M.w[i] = 1;
  const p = mkAt(...MARKET.weeds[i]),
    left = 5 - M.w.reduce((a, q) => a + q, 0);
  sparkle(p.x, 14, p.y, '#8fcf9a', 34, 1.2);
  sparkle(p.x, 8, p.y, '#b98a5e', 14, 0.8);
  sfx.plant(3);
  hop = 1;
  if (!left) {
    M.s = 2;
    sparkle(MARKET.x, 70, MARKET.y - 118, '#ffe0a0', 60, 1.8);
    sfx.hybrid();
  }
  say(
    left
      ? 'Out it comes! ' + left + ' to go.'
      : 'There is a sign under here! Go and see what the market needs next.',
  );
  msgT = 4;
  hudKey = '';
  refresh();
  save();
}

const canMarket = (q) => S.dust >= q.dust && q.crops.every(([c, n]) => S.basket[c] >= n),
  payMarket = (q) => {
    S.dust -= q.dust;
    for (const [c, n] of q.crops) S.basket[c] -= n;
  },
  clothRow = (b, again) => {
    const d = el('div', 'bbar');
    d.append(el('small', '', 'Cloth:'));
    MARKET.cloth.forEach((q, i) => {
      const p = pill(
        q.n,
        () => {
          S.market.c = i;
          marketShow();
          sfx.tap();
          save();
          again();
        },
        'small' + (S.market.c === i ? ' gold' : ''),
      );
      p.style.borderColor = q.c[0];
      p.setAttribute('aria-pressed', S.market.c === i);
      d.append(p);
    });
    b.append(d);
  };

// --- the page at the fountain ---
function marketPage(b) {
  const M = S.market,
    bar = el('div', 'bar2'),
    again = () => panel('market'),
    line = (t) => b.append(el('p', 'bram', t)),
    asks = (q) => {
      b.append(need('dust', 'Glow Dust', S.dust, q.dust));
      for (const [c, n] of q.crops || []) b.append(need('crop' + c, CROPS[c].n, S.basket[c], n));
    },
    go = (t, f, ok = true) => {
      const p = pill(t, f, 'small gold');
      p.disabled = !ok;
      bar.append(p);
    },
    step = (s) => {
      M.s = s;
      hudKey = '';
      refresh();
      save(true);
    };
  b.append(el('h2', 'jh', M.s ? 'The Riverside Market' : 'Old stones by the river'));
  if (M.s === 0) {
    line(marketOpen() ? MARKET.hi : MARKET.early);
    if (marketOpen())
      go('Let’s clear it', () => {
        step(1);
        follow1('market');
        sfx.chime();
        again();
      });
  } else if (M.s === 1) line(MARKET.weed);
  else if (M.s === 2) {
    line(MARKET.clear);
    asks(MARKET.stall);
    clothRow(b, again);
    const kept = canMarket(MARKET.stall) && savedFor({ crops: MARKET.stall.crops });
    if (kept) b.append(el('p', 'sub', 'You also need some of these for ' + kept.n + '’s festival favour.'));
    go(
      'Mend the stall',
      () => {
        if (!canMarket(MARKET.stall)) return;
        payMarket(MARKET.stall);
        step(3);
        befriend(4, 3);
        follow1('');
        sfx.big();
        hop = 1;
        sparkle(MARKET.x + MKSTALL[0], 60, MARKET.y + MKSTALL[1], MARKET.cloth[M.c].c[0], 80, 2);
        speakAt(MARKET.mended);
      },
      canMarket(MARKET.stall),
    );
  } else if (M.s === 3) {
    if (S.act < 4) line(MARKET.later);
    else if (M.bell < 2) {
      line(MARKET.bell);
      if (!M.bell) {
        M.bell = 1;
        hudKey = '';
        follow1('market');
        save();
      }
    } else {
      line(MARKET.found);
      b.append(need('dust', 'Glow Dust', S.dust, MARKET.ring));
      go(
        'Ring the bell',
        () => {
          if (S.dust < MARKET.ring || M.s !== 3) return;
          S.dust -= MARKET.ring;
          step(4);
          follow1('');
          bell(note(9), 0.2, 0);
          bell(note(9), 0.14, 0.5);
          startScene('market', { x: MARKET.x - 4, y: MARKET.y + 30 }, MARKET.arrive, 41, 0);
        },
        S.dust >= MARKET.ring,
      );
    }
    if (S.act < 4 || M.bell < 2) clothRow(b, again);
  } else {
    const more = M.s === 4 && S.fest;
    line(M.s > 4 ? MARKET.full : more ? MARKET.nightly : MARKET.open);
    if (more) {
      asks(MARKET.night);
      go(
        'Open the Night Market',
        () => {
          if (!canMarket(MARKET.night) || M.s !== 4) return;
          payMarket(MARKET.night);
          M.night = -1; // he unpacks more at once
          step(5);
          follow1('');
          startScene('nightmarket', { x: MARKET.x - 4, y: MARKET.y + 30 }, MARKET.lights, 37, 16);
        },
        canMarket(MARKET.night),
      );
    }
    clothRow(b, again);
    bar.append(
      pill(
        'Ring the bell',
        () => {
          close();
          mkRing = 2.4;
          bell(note(9), 0.16, 0);
          bell(note(9), 0.12, 0.45);
          bell(note(9), 0.08, 0.9);
        },
        'small',
      ),
    );
  }
  bar.append(pill('Goodbye', close, 'small'));
  b.append(bar);
}

// Silk is so pleased that she comes to say so
function speakAt(t) {
  close();
  say('Silk: ' + t);
  msgT = 7;
  sfx.talk(CAST.silk.p);
}

// --- Silk's tiles: find the pairs. Nothing can go wrong, and there is no clock ---
function stallPage(b) {
  const M = S.market,
    bar = el('div', 'bar2'),
    best = [
      M.best && 'Small board: ' + M.best + ' turns',
      M.bestB && 'Big board: ' + M.bestB + ' turns',
    ].filter((q) => q);
  b.append(
    el('h2', 'jh', 'Silk’s tiles'),
    el('p', 'bram', MARKET.tiles[phaseNo() % MARKET.tiles.length]),
    el(
      'p',
      'sub',
      best.length
        ? 'Your best so far. ' + best.join(', ') + '.'
        : 'Turn over two tiles at a time, and find all the pairs.',
    ),
    el(
      'p',
      'sub',
      M.tile < phaseNo()
        ? 'The first game each night wins 25 Moon Coins and a rare moon seed.'
        : 'You have won tonight’s prize. Each game still wins 6 Moon Coins.',
    ),
  );
  bar.append(pill('Play', () => startTiles(false), 'small gold'));
  if (M.s > 4) bar.append(pill('Bigger board', () => startTiles(true), 'small gold'));
  bar.append(pill('Goodbye', close, 'small'));
  b.append(bar);
}

function startTiles(bigB) {
  const n = bigB ? 10 : 8,
    l = [...Array(n * 2)].map((_, i) => i >> 1);
  for (let i = l.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [l[i], l[j]] = [l[j], l[i]];
  }
  miniOpen({ k: 'tiles', big: bigB, l, ok: l.map(() => 0), up: [], turns: 0, t: 0 });
}

function tilesCard(M, b) {
  b.append(el('h2', 'jh', 'Silk’s tiles'));
  const d = el('div', 'tiles' + (M.big ? ' big' : ''));
  M.say.textContent = 'Turn over any two.';
  M.b = M.l.map((k, i) => {
    const q = el('button', 'tile'),
      f = el('span');
    q.type = 'button';
    f.append(icon(MARKET.pics[k]));
    q.append(f);
    q.onclick = () => tileTurn(i);
    d.append(q);
    return q;
  });
  b.append(d, M.say);
  tilesPaint(M);
}

function tilesPaint(M) {
  M.b.forEach((q, i) => {
    const on = M.ok[i] || M.up.includes(i);
    q.classList.toggle('on', !!on);
    q.classList.toggle('ok', !!M.ok[i]);
    q.setAttribute(
      'aria-label',
      'Tile ' + (i + 1) + (on ? ': picture ' + (M.l[i] + 1) + (M.ok[i] ? ', found' : '') : ''),
    );
  });
}

function tileTurn(i) {
  const M = mini;
  if (!M || M.k !== 'tiles' || M.won || M.ok[i] || M.up.includes(i)) return;
  if (M.up.length > 1) M.up = []; // no need to wait for the last two to turn back
  M.up.push(i);
  pluck(note(6 + (M.l[i] % 7)), 0.12);
  if (M.up.length > 1) {
    const [a, c] = M.up;
    M.turns++;
    if (M.l[a] === M.l[c]) {
      M.ok[a] = M.ok[c] = 1;
      M.up = [];
      sfx.chime();
      const left = M.ok.filter((q) => !q).length / 2;
      M.say.textContent = left
        ? pick(['A pair!', 'Two friends!', 'There they are!']) + ' ' + left + ' to go.'
        : 'Everything has a friend!';
      if (!left) M.won = 1.2;
    } else {
      M.t = 1;
      M.say.textContent = 'Not those two. Have another go.';
    }
  }
  tilesPaint(M);
}

function tilesTick(M, dt) {
  if (M.won) {
    if ((M.won -= dt) <= 0) tilesWon(M);
  } else if (M.up.length > 1 && (M.t -= dt) <= 0) {
    M.up = [];
    tilesPaint(M);
  }
}

function tilesWon(M) {
  const q = S.market,
    k = M.big ? 'bestB' : 'best',
    record = !q[k] || M.turns < q[k],
    first = q.tile < phaseNo(),
    coins = first ? 25 : 6,
    c = 3 + Math.floor(Math.random() * 4);
  if (record) q[k] = M.turns;
  S.coins += coins;
  if (first) {
    q.tile = phaseNo();
    S.seeds[c]++;
  }
  miniEnd();
  sfx.hybrid();
  save();
  panel('tilestall');
  $('shop').querySelector('.bram').textContent =
    'All of them, in ' +
    M.turns +
    ' turns!' +
    (record ? ' That is your best yet!' : '') +
    ' Here: ' +
    coins +
    ' Moon Coins' +
    (first ? ', and a ' + CROPS[c].n + ' seed.' : '.');
}

// --- Dawdle's shop ---
function marketNight() {
  const M = S.market;
  if (M.s < 4 || M.night === phaseNo()) return;
  M.night = phaseNo();
  M.left = MARKET.stock[M.s > 4 ? 1 : 0];
}

function snailPage(b) {
  marketNight();
  const M = S.market,
    bar = el('div', 'bar2'),
    cost = parcelCost(),
    all = M.got.length >= FINDS.length,
    buy = pill(cost + ' dust', buyParcel, 'small gold');
  buy.disabled = S.dust < cost || !M.left;
  b.append(
    el('p', 'actn', 'The Snail Caravan'),
    el('h2', 'actt', 'Dawdle'),
    el(
      'p',
      'bram',
      !M.n
        ? MARKET.first
        : !M.left
          ? MARKET.sold
          : all
            ? MARKET.all
            : MARKET.snail[M.n % MARKET.snail.length],
    ),
    el('p', 'sub', 'You have ' + S.dust + ' Glow Dust.'),
    row(
      'parcel',
      'Mystery parcel',
      (all ? 'Another of his rare finds' : 'Something you can’t get anywhere else') +
        '. ' +
        (M.left ? M.left + ' left tonight.' : 'None left tonight.'),
      buy,
    ),
  );
  if (M.got.length) {
    b.append(el('h3', 'lkh', 'Rare finds: ' + M.got.length + ' of ' + FINDS.length));
    const g = el('div', 'jgrid');
    for (const k of FINDS) {
      const on = M.got.includes(k),
        d = el('div', 'jc' + (on ? '' : ' secret'));
      d.append(icon(on ? k : 'parcel'), el('b', '', on ? KIND[k].n : '???'));
      g.append(d);
    }
    b.append(g);
  }
  bar.append(pill('Goodbye', close, 'small'));
  b.append(bar);
}

// the parcel on the card: k: what is in it, taps: how often Luna has shaken it. It is hers from the moment she pays
let parcel1 = null;

function buyParcel() {
  marketNight();
  const M = S.market,
    cost = parcelCost();
  if (M.s < 4 || !M.left || S.dust < cost) return;
  const rest = FINDS.filter((k) => !M.got.includes(k)),
    k = pick(rest.length ? rest : FINDS);
  S.dust -= cost;
  M.left--;
  M.n++;
  if (rest.length) M.got.push(k);
  S.store[k] = (S.store[k] || 0) + 1;
  parcel1 = { k, taps: 0, first: rest.length > 0 };
  sfx.jingle();
  save();
  panel('parcel');
}

function parcelPage(b) {
  const P1 = parcel1;
  if (!P1) return close();
  const bar = el('div', 'bar2'),
    open1 = P1.taps > 2;
  b.append(
    el('p', 'actn', open1 ? 'Inside the parcel' : 'A mystery parcel'),
    el('h2', 'actt', open1 ? KIND[P1.k].n : 'What could it be?'),
  );
  const pic = el(open1 ? 'div' : 'button', 'keep parcel' + (open1 ? ' open' : ''));
  pic.append(icon(open1 ? P1.k : 'parcel'));
  b.append(pic);
  if (!open1) {
    pic.type = 'button';
    pic.setAttribute('aria-label', 'Shake the parcel');
    const tap = () => {
      P1.taps++;
      pluck(note(6 + P1.taps * 2), 0.16);
      if (P1.taps > 2) {
        sfx.hybrid();
        panel('parcel');
      } else {
        pic.classList.remove('shake');
        void pic.offsetWidth; // starts the wobble again
        pic.classList.add('shake');
        said.textContent = P1.taps > 1 ? 'The bow is coming loose...' : 'Something inside goes: thump.';
      }
    };
    const said = el('p', 'sub minisay', 'Give it a little shake.');
    said.setAttribute('role', 'status');
    pic.onclick = tap;
    b.append(said);
    bar.append(pill('Shake it', tap, 'small gold'));
  } else {
    b.append(
      el('p', 'bram', MARKET.find[P1.k]),
      el('p', 'sub', (P1.first ? '' : 'Another one! ') + 'It is waiting for you in Build Mode, under Finds.'),
    );
    bar.append(
      pill('Lovely!', () => panel('snailcaravan'), 'small gold'),
      pill(
        'Place it now',
        () => {
          const k = P1.k;
          close();
          build(true);
          bld.tab = FINDTAB;
          newItem(k);
          palette();
        },
        'small',
      ),
    );
  }
  b.append(bar);
}

function marketGuest(k) {
  const t = TRAVELERS[k];
  say(t.n + ': ' + pick(MARKET.chat[k]));
  msgT = 5;
  sfx.talk?.(k === 'minstrel' ? 300 : k === 'mapmaker' ? 250 : 340);
}

/* ===== Silk's Lantern Road. Words, prices, places and the tune are in ROAD in data.js =====
   S.road: s: how far it has come (see ROAD), up: how upright each post in the meadow is, 0 to 3, k: the shade,
   silk: which loose threads are caught, wove: shades woven for the marsh, 0 to 3, fl: lamps lit in the cavern,
   walk: 1 once Luna has walked all of it in one go */
function freshRoad() {
  return { s: 0, up: [0, 0, 0, 0, 0, 0], k: 0, silk: [0, 0, 0, 0, 0, 0, 0, 0, 0], wove: 0, fl: 0, walk: 0 };
}

function tidyRoad(v, g) {
  const q = v.road && typeof v.road === 'object' ? v.road : {},
    out = freshRoad(),
    int = (x, lo, hi) => (Number.isInteger(x) ? clamp(x, lo, hi) : lo);
  out.s = int(q.s, 0, 7);
  out.k = int(q.k, 0, ROAD.shades.length - 1);
  out.up = out.up.map((_, i) => (out.s > 1 ? 3 : out.s ? int(q.up?.[i], 0, 3) : 0));
  out.silk = out.silk.map((_, i) => (out.s > 3 || (out.s === 3 && q.silk?.[i]) ? 1 : 0));
  out.wove = out.s > 4 ? 3 : out.s === 4 ? int(q.wove, 0, 2) : 0;
  out.fl = out.s > 6 ? ROAD.parts[2] : out.s === 6 ? int(q.fl, 0, ROAD.parts[2] - 1) : 0;
  out.walk = out.s > 6 && q.walk ? 1 : 0;
  g.road = out;
}

const [RD0, RD1, RD2] = ROAD.parts,
  RDN = RD0 + RD1 + RD2,
  RDC = RD0 + RD1, // the first lamp in the cavern
  // the middle of the main path, at any x
  roadY = (x) => {
    const p = PATHS[0];
    for (let i = 1; i < p.length; i++)
      if (p[i][0] >= x && p[i][0] > p[i - 1][0])
        return p[i - 1][1] + ((p[i][1] - p[i - 1][1]) * (x - p[i - 1][0])) / (p[i][0] - p[i - 1][0]);
    return p[p.length - 1][1];
  },
  roadOpen = () => S.act > 1,
  // where the next thing happens: the first lamp of the part that is being mended
  roadMain = () => {
    const s = S.road.s;
    if (s < 2 || s > 6) return 0;
    if (s === 2) return S.act > 3 || (S.act === 3 && S.met[1]) ? RD0 : 0;
    if (s < 5) return RD0;
    return s === 6 || S.act > 3 ? RDC - 1 : RD0;
  },
  roadNext = () => {
    const R = S.road,
      sum = (l) => l.reduce((a, q) => a + q, 0);
    if (!roadOpen()) return '';
    if (R.s === 0) return 'Look at the old lamp post by the cottage';
    if (R.s === 1) return 'Straighten the posts ' + R.up.filter((q) => q > 2).length + '/' + RD0;
    if (R.s === 2) return roadMain() ? 'Show the carved moth to Silk' : '';
    if (R.s === 3) return 'Catch the loose silk ' + sum(R.silk) + '/' + RD1;
    if (R.s === 4) return 'Weave the lights with Silk ' + R.wove + '/3';
    if (R.s === 5) return roadMain() === RDC - 1 ? 'Bring the light into the cavern' : '';
    if (R.s === 6) return 'Carry the flame ' + R.fl + '/' + RD2;
    return '';
  },
  // is this lamp burning?
  roadLit = (i) => {
    const R = S.road;
    if (i < RD0) return R.s > 1;
    if (i < RDC) return R.s > 4 || i - RD0 < R.wove * 3;
    return R.s > 6 || i - RDC < R.fl;
  };

// --- the models: the posts stay where they are, and only step aside for something that Luna has built ---
const roadN = ROAD.x.map((x) => {
    const n = mk.roadlamp(0, false);
    n.p = [x, 0, roadY(x) - 33];
    n.wide = 70;
    n.lean = 0;
    n.flash = 0;
    world.push(n);
    return n;
  }),
  silkN = freshRoad().silk.map((_, i) => {
    const n = mk.mothsilk();
    n.on = false;
    n.away = [0, 0];
    n.x0 = ROAD.x[RD0] + 20 + i * 92;
    world.push(n);
    return n;
  }),
  flameN = mk.roadflame(),
  gustN = [0, 1].map(() => mk.roadgust()),
  roadL = []; // the light of each lamp, as it stands in the list of lamps

for (const n of [flameN, ...gustN]) {
  n.on = false;
  world.push(n);
}

const roadFoot = (x, y) => ({ x: x + 5, y, a: 0, w: 15, d: 8, R: 17 });

let roadWave = null, // lamps lighting up one after another: { a: the first, n: how many, t }
  flame = null, // the flame Luna carries: f: how strong it is, 1 to 0
  flameT = 0,
  roadHum = { at: -1, n: 0, t: 0, seen: new Set() };

function roadPlace() {
  // stepping stones and rugs are flat, so a lamp can stand on them
  const F = things()
      .filter((o) => !KIND[o.k] || KIND[o.k].s || KIND[o.k].h > 20)
      .map((o) => foot(o)),
    doors = [
      ...NEAR().map((q) => q[1]),
      ...S.objs
        .filter((o) => PLACES[o.k] && !/lamp\d$/.test(o.k))
        .map((o) => at(o, KIND[o.k].dx || 0, KIND[o.k].f[3] + 16)),
      WAY[1].d,
      WAY[2].d,
      { x: WAY[1].x, y: WAY[1].y },
      { x: WAY[2].x, y: WAY[2].y },
    ];
  const posts = S.objs.filter((o) => o.k === 'post' || o.k === 'pathlight');
  ROAD.x.forEach((x0, i) => {
    let best = null;
    // the second time round, it may also stand close to another lantern
    for (const room of [52, 0]) {
      for (const [d, side] of ROADTRY) {
        const x = x0 + d,
          y = roadY(x) + side,
          b = roadFoot(x, y);
        if (
          (room && (side > 0 || posts.some((q) => Math.hypot(q.x - x, q.y - y) < room))) ||
          doors.some((q) => Math.abs(q.x - x) < 34 && Math.abs(q.y - y) < 30) ||
          tileAt(x, y) === 3 ||
          F.some((q) => overlap(b, q)) ||
          NATURE.some((q) => overlap(b, q)) ||
          solids1.some((q) => Math.hypot(q.x - x, q.y - y) < 30)
        )
          continue;
        best = [x, y];
        break;
      }
      if (best) break;
    }
    const [x, y] = best || [x0, roadY(x0) - 33];
    roadN[i].p[0] = x;
    roadN[i].p[2] = y;
  });
}

// north of the path first, where a lamp never stands in front of Luna
const ROADTRY = [-33, 35].flatMap((side) => [0, 14, -14, 28, -28, 42, -42, 56, -56].map((d) => [d, side])),
  // the posts by the three bridges
  solids1 = FORDS.flatMap((f) => [-1, 1].map((s) => at(f, s * 112, -48)));

function roadShow() {
  roadPlace();
  const R = S.road;
  roadN.forEach((n, i) => {
    const up = i < RD0 ? R.up[i] > 2 : roadLit(i);
    n.up = up;
    n.old.on = !up;
    roadLook(n, i);
  });
  silkN.forEach((n, i) => (n.on = R.s === 3 && !R.silk[i]));
  for (const o of S.objs) if (o.k === 'roadlamp') nodes.get(o)?.show(R.k, true);
  if (R.s !== 6) flame = null;
}

// its shade, and whether the light is on just now
function roadLook(n, i) {
  const on = roadNow(i),
    k = n.up || on ? S.road.k : -1;
  if (n.on1 === on && n.k1 === k) return;
  n.on1 = on;
  n.k1 = k;
  n.show(k, on);
}

const roadNow = (i) =>
  roadLit(i) &&
  !(roadWave && i >= roadWave.a && i - roadWave.a >= roadWave.n) &&
  !(fest?.kind === 'road' && i < fest.lit);

function roadSolids() {
  for (const n of roadN) solids.push({ x: n.p[0], y: n.p[2], c: 5, R: 5 });
}

function roadLamps() {
  roadL.length = 0;
  return roadN.map((n, i) => (roadL[i] = [n.p[0] + 19, 52, n.p[2] + 6, 176, [1, 0.74, 0.46], 0]));
}

// every frame, in every mode
function roadDraw(dt) {
  if (roadWave && (roadWave.t -= dt) <= 0) {
    const i = roadWave.a + roadWave.n;
    roadWave.t = 0.3;
    roadWave.n++;
    if (i >= RDN || !roadLit(i)) roadWave = null;
    else {
      roadN[i].flash = 1;
      bell(note(ROAD.tune[i - roadWave.a]), 0.1, 0);
      sparkle(roadN[i].p[0] + 19, 54, roadN[i].p[2], '#ffd98a', 16, 1);
    }
  }
  roadN.forEach((n, i) => {
    roadLook(n, i);
    const L1 = roadL[i];
    n.flash = Math.max(0, n.flash - dt * 0.7);
    if (L1) {
      // brighter while Luna is near, and for a moment after it has sung
      const d = Math.hypot(n.p[0] - S.x, n.p[2] - S.y),
        k = n.on1 ? 0.17 + 0.13 * clamp(1.6 - d / 130, 0, 1) + 0.24 * n.flash : 0;
      L1[5] = k;
      L1[3] = n.on1 ? 176 : 0.01; // a dark lamp does not refill her lantern
      n.lum.glow[2] = 0.14 + k * 0.45;
    }
    if (Math.abs(n.p[0] - cam.x) > 1500) return;
    // an old post leans a little to one side, each one differently. A push makes it wobble
    const old = 0.16 + 0.07 * ((i * 7) % 3),
      way = i % 2 ? 1 : -1,
      to = n.up || n.on1 ? 0 : i < RD0 ? (way * old * (3 - S.road.up[i])) / 3 : way * old,
      v = (n.v || 0) + ((to - n.lean) * 90 - (n.v || 0) * 7) * Math.min(dt, 0.03);
    n.v = v;
    n.lean += v * Math.min(dt, 0.03);
    n.tilt.r[2] = n.lean;
    idle.roadlamp(n, T);
    n.hang.r[2] += n.flash * Math.sin(T * 9) * 0.12 - n.lean * 0.8;
  });
  silkN.forEach((n, i) => {
    if (!n.on) return;
    const x = n.x0 + Math.sin(T * 0.31 + i * 1.7) * 52;
    n.p = [
      x + n.away[0],
      36 + Math.sin(T * 1.1 + i) * 8,
      roadY(x) + 12 + Math.sin(T * (0.42 + 0.06 * (i % 3)) + i * 2.1) * 104 + n.away[1],
    ];
    n.r[1] = Math.sin(T * 0.5 + i) * 0.5;
    idle.mothsilk(n, T + i);
  });
  // the flame floats above her lantern, smaller and smaller as it weakens
  flameN.on = !!flame && mode === 'play';
  if (flameN.on) {
    const s = 0.5 + 0.75 * flame.f,
      w = flame.hit > 0 ? Math.sin(T * 40) * 0.14 : Math.sin(T * 11) * 0.05;
    flameN.p = [S.x + 22, 60 + Math.sin(T * 3) * 2.5, S.y + 8];
    flameN.s = [s * (1 + w), s * (1 - w), s];
    flameN.r[2] = w;
  }
  gustN.forEach((n, j) => {
    const q = S.road.s === 6 && flame ? gustAt(j) : null;
    n.on = !!q && q.a > 0;
    if (!n.on) return;
    n.p = [q.x, 0, q.y];
    n.s = [1.3 * q.a, 1.2 * q.a, 1.3 * q.a];
    if (Math.random() < dt * 16) sparkle(q.x + rnd(-30, 30), rnd(14, 54), q.y, '#dff1ff', 2, 0.5);
    idle.roadgust(n, T);
  });
}

const GUST = 1.7;

// the draught between two lamps in the cavern. Further in there are two of them, and they are quicker
function gustAt(j) {
  const i = RDC - 1 + S.road.fl;
  if (i + 1 >= RDN || (j && S.road.fl < 4)) return null;
  const a = roadN[i].p[0],
    b = roadN[i + 1].p[0],
    two = S.road.fl > 3,
    x = a + (b - a) * (two ? [0.4, 0.68][j] : 0.55),
    gap = 3.3 - S.road.fl * 0.05,
    u = (flameT / gap + j * 0.5) % 1,
    go = u * gap, // it blows for GUST seconds, and then rests
    way = (S.road.fl + j) % 2 ? -1 : 1;
  if (go > GUST) return { x, y: 0, a: 0, n: -1 };
  return {
    x,
    y: roadY(x) + way * (go / GUST - 0.5) * 300,
    a: Math.min(1, go * 4, (GUST - go) * 4) * (S.road.fl > 5 ? 1.25 : 1),
    n: Math.floor(flameT / gap + j * 0.5) * 2 + j,
  };
}

// runs while Luna is playing, and no page is open
function roadTick(dt) {
  const R = S.road;
  roadHum.t += dt;
  if (roadHum.at >= 0 && Math.abs(roadN[roadHum.at].p[0] - S.x) > 42) roadHum.at = -1;
  if (roadHum.t > 7 && roadHum.at < 0) roadHum = { at: -1, n: 0, t: 0, seen: new Set() };
  // each lamp sings the next note of the tune as she walks past it, in either direction
  for (let i = 0; i < RDN; i++) {
    const n = roadN[i],
      d = Math.abs(n.p[0] - S.x);
    if (d > 26 || Math.abs(n.p[2] - S.y) > 95 || i === roadHum.at || !roadNow(i) || roadWave) continue;
    roadHum.at = i;
    roadHum.t = 0;
    roadHum.seen.add(i);
    n.flash = 1;
    bell(note(ROAD.tune[roadHum.n++ % ROAD.tune.length]), 0.09, 0);
    sparkle(n.p[0] + 19, 52, n.p[2], '#ffe2a8', 7, 0.8);
    if (roadHum.seen.size === RDN && !R.walk && R.s > 6) {
      R.walk = 1;
      S.coins += ROAD.hum;
      befriend(4, 5);
      sfx.big();
      sparkle(S.x, 60, S.y, '#ffe2a8', 80, 2);
      say('Silk: ' + ROAD.hummed + ' +' + ROAD.hum + ' Moon Coins.');
      msgT = 9;
      save();
    }
  }
  if (R.s === 3) {
    const moving = luna.moving;
    silkN.forEach((n, i) => {
      if (!n.on) return;
      const dx = n.p[0] - S.x,
        dy = n.p[2] - S.y,
        d = Math.hypot(dx, dy) || 1;
      if (d < 34) return roadSilk(i);
      // it blows away a little, but never as fast as Luna can walk, and never far
      const k = d < 125 && moving ? 185 * dt : 0;
      n.away = n.away.map((q, j) => clamp(q + ((j ? dy : dx) / d) * k, -110, 110) * Math.pow(0.82, dt));
    });
  }
  if (R.s === 6) flameTick(dt);
}

function roadSilk(i) {
  const R = S.road,
    n = silkN[i];
  if (R.s !== 3 || R.silk[i]) return;
  R.silk[i] = 1;
  n.on = false;
  const got = R.silk.reduce((a, q) => a + q, 0);
  sparkle(n.p[0], n.p[1], n.p[2], '#e6d4ff', 30, 1.1);
  bell(note(4 + got), 0.14, 0);
  hop = 1;
  if (got === RD1) {
    R.s = 4;
    sfx.hybrid();
    say('That is all of the silk! Silk is waiting by the first lamp in the marsh.');
    refresh();
  } else say('Got one! ' + got + ' of ' + RD1 + ' threads.');
  msgT = 4;
  hudKey = '';
  save();
}

// --- carrying the flame. It is never lost for good: the last lamp that was lit always has another ---
function flameTick(dt) {
  const R = S.road,
    from = roadN[RDC - 1 + R.fl],
    to = roadN[RDC + R.fl],
    near = (n, r) => Math.hypot(n.p[0] - S.x, (n.p[2] - S.y) * 0.8) < r;
  flameT += dt;
  if (!flame) {
    if (!near(from, 50)) return;
    flame = { f: 1, hit: 0, n: -1, low: 0 };
    flameT = 1.5; // a calm moment to begin with
    sfx.chime();
    sparkle(from.p[0] + 19, 54, from.p[2], '#ffb35a', 30, 1.2);
    say(
      R.fl
        ? 'You have a new flame. Wait for the wind to pass, and then go!'
        : 'You have the flame! Carry it to the next lamp. Mind the wind.',
    );
    msgT = 4;
    return;
  }
  if (near(to, 52)) return flameOn();
  const safe = near(from, 50);
  flame.hit -= dt;
  flame.f = safe ? Math.min(1, flame.f + dt * 0.8) : flame.f - dt * 0.05;
  if (!safe)
    for (const j of [0, 1]) {
      const q = gustAt(j);
      if (!q || q.a < 0.4 || q.n === flame.n || Math.hypot(q.x - S.x, q.y - S.y) > 46) continue;
      flame.n = q.n;
      flame.f -= R.fl < 3 ? 0.5 : R.fl < 6 ? 0.7 : 1; // the wind gets stronger, further in
      flame.hit = 0.7;
      pluck(note(2), 0.12);
      if (flame.f > 0) {
        say('Whoosh! It is very small now. Quickly, to the next lamp!');
        msgT = 3;
      }
    }
  if (flame.f <= 0) {
    sparkle(S.x + 22, 60, S.y, '#b9b2cc', 26, 1.2);
    flame = null;
    sfx.no();
    say('The wind blew it out. The last lamp you lit will give you another flame.');
    msgT = 5;
    hudKey = '';
  }
}

function flameOn() {
  const R = S.road,
    i = RDC + R.fl,
    n = roadN[i];
  R.fl++;
  n.flash = 1;
  flame.f = 1;
  flame.n = -1;
  flameT = rnd(0, 3);
  roadHum.at = i;
  hop = 1;
  sfx.hybrid();
  sparkle(n.p[0] + 19, 54, n.p[2], '#ffd98a', 50, 1.5);
  hudKey = '';
  if (R.fl < RD2) {
    refresh();
    say(pick(['It is lit!', 'Hello, little lamp!', 'Another one!']) + ' ' + (RD2 - R.fl) + ' to go.');
    msgT = 3;
    save();
    return;
  }
  R.s = 7;
  flame = null;
  follow1('');
  earn(ROAD.gift);
  befriend(4, 8);
  refresh();
  save(true);
  const q = roadN[RDN - 1].p;
  startScene('road', { x: q[0] - 40, y: roadY(q[0] - 40) - 88 }, ROAD.scene, 67, 0);
  fest.lit = RDN;
  fest.see = { ...fest.b };
}

// the scene: the camera follows the light all the way home, and every lamp plays one note of the tune
function roadPan(f) {
  const A = 7,
    Z = 31,
    u = clamp((f.t - A) / (Z - A), 0, 1),
    last = roadN[RDN - 1].p[0],
    x = last + (HOME.x + 150 - last) * u;
  if (f.t < A) f.see = { ...f.b };
  else {
    if (!f.home && u > 0.5) {
      // nobody sees this happen: everyone is waiting by the cottage
      f.home = 1;
      const hx = HOME.x + 190;
      f.b = { x: hx, y: roadY(hx) - 88 };
      S.x = f.b.x - 8;
      S.y = f.b.y + 92;
      fly.x = S.x + 60;
      fly.y = S.y - 30;
    }
    const w = clamp((f.t - Z) / 2, 0, 1);
    f.see = {
      x: x + (f.b.x - x) * w * (f.home ? 1 : 0),
      y: roadY(x) - 40 + (f.b.y - roadY(x) + 40) * w * (f.home ? 1 : 0),
    };
  }
  while (f.lit > 0 && f.t > 3 && (f.lit === RDN || roadN[f.lit - 1].p[0] > x - 30 || u >= 1)) {
    f.lit--;
    const n = roadN[f.lit];
    n.flash = 1;
    bell(note(ROAD.tune[RDN - 1 - f.lit]), 0.13, 0);
    sparkle(n.p[0] + 19, 54, n.p[2], '#ffd98a', 30, 1.5);
  }
}

// --- where Luna can press E ---
function roadSites() {
  const l = [],
    R = S.road,
    i = roadMain(),
    q = (i) => ({
      x: roadN[i].p[0] + 6,
      y: roadN[i].p[2] + (roadN[i].p[2] < roadY(roadN[i].p[0]) ? 22 : -22),
    });
  if (R.s === 1) {
    for (let j = 0; j < RD0; j++) if (R.up[j] < 3) l.push(['roadpost', q(j), j]);
  } else if (!flame) l.push(['road', q(i), i]);
  if (i && R.s !== 6) l.push(['road', q(0), 0]);
  return l;
}

function roadHit(big) {
  for (const [k, , i] of roadSites()) {
    const p = roadN[i].p;
    big(p[0] + 6, 4, 72, p[2], 20, { k, z: i });
  }
}

function roadPush(i) {
  const R = S.road,
    n = roadN[i];
  if (R.s !== 1 || R.up[i] > 2) return;
  R.up[i]++;
  n.v = (n.v || 0) - Math.sign(n.lean || 1) * 1.6;
  hop = 1;
  sparkle(n.p[0], 6, n.p[2], '#b98a5e', 12, 0.7);
  if (R.up[i] < 3) {
    sfx.drum?.(R.up[i]);
    say(R.up[i] < 2 ? 'Heave! It moved a little.' : 'And again! Nearly straight.');
    msgT = 2.5;
    save();
    return;
  }
  sfx.chime();
  n.flash = 1;
  sparkle(n.p[0] + 19, 54, n.p[2], '#ffe2a8', 30, 1.2);
  const left = R.up.filter((q) => q < 3).length;
  if (left) say('Straight! And the new shade fits. ' + left + (left > 1 ? ' posts' : ' post') + ' to go.');
  else {
    R.s = 2;
    roadWave = { a: 0, n: 0, t: 0.8 };
    befriend(4, 2);
    follow1('');
    say('That was the last one. Look! They are lighting up, all the way to the river!');
  }
  msgT = left ? 3 : 7;
  hudKey = '';
  refresh();
  save();
}

// --- the page at a lamp ---
let roadAt = 0;

function roadPage(b) {
  const R = S.road,
    bar = el('div', 'bar2'),
    main = roadMain() === roadAt, // or else the first lamp, which is always there to change the shade
    again = () => panel('road'),
    line = (t) => b.append(el('p', 'bram', t)),
    asks = (q) => {
      b.append(need('dust', 'Glow Dust', S.dust, q.dust));
      for (const [c, n] of q.crops) b.append(need('crop' + c, CROPS[c].n, S.basket[c], n));
      const kept = canMarket(q) && savedFor({ crops: q.crops });
      if (kept) b.append(el('p', 'sub', 'You also need some of these for ' + kept.n + '’s festival favour.'));
    },
    go = (t, f, ok = true) => {
      const p = pill(t, f, 'small gold');
      p.disabled = !ok;
      bar.append(p);
    },
    pay = (q, f) => () => {
      if (!canMarket(q)) return;
      payMarket(q);
      f();
      hudKey = '';
      follow1('road');
      refresh();
      save(true);
      close();
    },
    shades = () => {
      b.append(el('h3', 'lkh', 'The shade for every lamp'));
      const g = el('div', 'shades');
      ROAD.shades.forEach((q, i) => {
        const p = el('button', 'shade' + (R.k === i ? ' on' : ''));
        p.type = 'button';
        p.setAttribute('aria-pressed', R.k === i);
        p.append(icon('roadshade' + i), el('b', '', q.n));
        p.onclick = () => {
          R.k = i;
          roadShow();
          bell(note(6 + i * 2), 0.14, 0);
          save();
          again();
        };
        g.append(p);
      });
      b.append(g, el('p', 'sub', ROAD.shades[R.k].t));
    };
  b.append(el('h2', 'jh', R.s > 1 ? 'Silk’s Lantern Road' : 'The old lamp posts'));
  if (!roadOpen()) line(ROAD.early);
  else if (R.s === 0) {
    line(ROAD.hi);
    shades();
    asks(ROAD.cost[0]);
    go(
      'Make the shades',
      pay(ROAD.cost[0], () => {
        R.s = 1;
        sfx.chime();
        say(ROAD.push);
        msgT = 8;
      }),
      canMarket(ROAD.cost[0]),
    );
  } else if (!main) {
    line(ROAD.wait[R.s > 4 ? 1 : 0]);
    shades();
  } else if (R.s === 2 && roadAt) {
    line(ROAD.silk1);
    asks(ROAD.cost[1]);
    go(
      'Let’s catch some silk',
      pay(ROAD.cost[1], () => {
        R.s = 3;
        sfx.chime();
        say('Silk: ' + ROAD.catch);
        msgT = 8;
      }),
      canMarket(ROAD.cost[1]),
    );
  } else if (R.s === 3) line(ROAD.catch);
  else if (R.s === 4) {
    line(R.wove ? ROAD.woven[R.wove - 1] : ROAD.weave);
    go('Weave ' + ROAD.shapes[R.wove].n.toLowerCase(), startWeave);
  } else if (R.s === 5 && S.act > 3) {
    line(ROAD.flame1);
    asks(ROAD.cost[2]);
    go(
      'Take the flame',
      pay(ROAD.cost[2], () => {
        R.s = 6;
        flame = null;
      }),
      canMarket(ROAD.cost[2]),
    );
  } else if (R.s === 6) line(ROAD.flame);
  else if (R.s > 6) {
    line(R.walk ? ROAD.done[phaseNo() % ROAD.done.length] : ROAD.full);
    shades();
  } else {
    line(ROAD.wait[R.s > 4 ? 1 : 0]);
    shades();
  }
  bar.append(pill('Goodbye', close, 'small'));
  b.append(bar);
}

// --- weaving a light: draw the picture in one go, without using any thread twice ---
function startWeave() {
  miniOpen({ k: 'weave', n: S.road.wove, way: [] });
}

const weaveUsed = (M, a, b) =>
  M.way.some((p, i) => i && ((M.way[i - 1] === a && p === b) || (M.way[i - 1] === b && p === a)));

function weaveCard(M, b, bar) {
  const q = ROAD.shapes[M.n],
    d = el('div', 'weave'),
    NS = 'http://www.w3.org/2000/svg',
    g = document.createElementNS(NS, 'svg');
  b.append(
    el('h2', 'jh', q.n),
    el('p', 'sub', 'Draw the whole picture in one go. Every thread is used once, and never twice.'),
  );
  g.setAttribute('viewBox', '0 0 100 100');
  g.setAttribute('aria-hidden', 'true');
  M.lines = q.l.map(([a, c]) => {
    const l = document.createElementNS(NS, 'line');
    l.setAttribute('x1', q.p[a][0]);
    l.setAttribute('y1', q.p[a][1]);
    l.setAttribute('x2', q.p[c][0]);
    l.setAttribute('y2', q.p[c][1]);
    g.append(l);
    return l;
  });
  d.append(g);
  M.pegs = q.p.map(([x, y], i) => {
    const p = el('button', 'peg');
    p.type = 'button';
    p.style.left = x + '%';
    p.style.top = y + '%';
    p.onclick = () => weaveTo(M, i);
    d.append(p);
    return p;
  });
  b.append(d, M.say);
  M.say.textContent = 'Press any peg to begin.';
  bar.append(
    pill(
      'Undo',
      () => {
        M.way.pop();
        M.say.textContent = M.way.length ? 'One step back.' : 'Press any peg to begin.';
        weavePaint(M);
      },
      'small',
    ),
    pill(
      'Start again',
      () => {
        M.way = [];
        M.say.textContent = 'Press any peg to begin.';
        weavePaint(M);
      },
      'small',
    ),
  );
  weavePaint(M);
}

function weavePaint(M) {
  const q = ROAD.shapes[M.n],
    at1 = M.way[M.way.length - 1],
    can = (i) =>
      at1 === undefined ||
      (!M.won &&
        q.l.some(([a, b]) => ((a === at1 && b === i) || (b === at1 && a === i)) && !weaveUsed(M, a, b)));
  M.lines.forEach((l, i) => l.classList.toggle('on', weaveUsed(M, ...q.l[i])));
  M.pegs.forEach((p, i) => {
    p.classList.toggle('at', i === at1);
    p.classList.toggle('can', can(i));
    p.setAttribute('aria-label', 'Peg ' + (i + 1) + (i === at1 ? ', you are here' : can(i) ? ', free' : ''));
  });
  return q.p.some((_, i) => can(i));
}

function weaveTo(M, i) {
  if (M.won) return;
  const q = ROAD.shapes[M.n],
    a = M.way[M.way.length - 1];
  if (i === a) return;
  if (a !== undefined) {
    if (!q.l.some(([x, y]) => (x === a && y === i) || (y === a && x === i))) {
      M.say.textContent = 'There is no thread between those two.';
      return;
    }
    if (weaveUsed(M, a, i)) {
      M.say.textContent = 'That thread is already there.';
      return;
    }
  }
  M.way.push(i);
  pluck(note(4 + M.way.length), 0.14);
  const more = weavePaint(M),
    left = q.l.length + 1 - M.way.length;
  if (!left) {
    M.won = 1.1;
    M.say.textContent = 'All in one go!';
    sfx.hybrid();
    weavePaint(M);
  } else
    M.say.textContent = more
      ? left + (left > 1 ? ' threads' : ' thread') + ' to go.'
      : 'No way on from here! Undo a few steps, or begin at another peg.';
}

function weaveTick(M, dt) {
  if (!M.won || (M.won -= dt) > 0) return;
  const R = S.road;
  miniEnd();
  if (R.s !== 4) return close();
  R.wove++;
  roadWave = { a: RD0 + (R.wove - 1) * 3, n: 0, t: 0.5 };
  befriend(4, 2);
  if (R.wove > 2) {
    R.s = 5;
    follow1('');
  }
  hudKey = '';
  refresh();
  save(true);
  close();
  say('Silk: ' + ROAD.woven[R.wove - 1]);
  msgT = 7;
  sfx.talk(CAST.silk.p);
}

// how strong the flame is, drawn above it
function roadHud(g) {
  if (!flameN.on || open) return;
  const q = scr(flameN.p[0], 92, flameN.p[2]),
    w = 46;
  g.beginPath();
  g.roundRect(q.x - w / 2 - 3, q.y - 6, w + 6, 12, 6);
  g.fillStyle = '#2a2550e6';
  g.fill();
  g.strokeStyle = '#c9986a';
  g.lineWidth = 2;
  g.stroke();
  g.beginPath();
  g.roundRect(q.x - w / 2, q.y - 3, Math.max(6, w * flame.f), 6, 3);
  g.fillStyle = flame.f < 0.45 ? '#ff8a6a' : '#ffc46b';
  g.fill();
}

/* ===== Echo Chimes: one note each. Further east is higher, so a row of them plays a tune as Luna walks by ===== */
const rung = new Map();
let breezeT = 6;

function ringChime(o, soft) {
  const n = nodes.get(o);
  if (n) n.rung = T;
  const k = ((Math.round(o.x / 44) % 10) + 10) % 10;
  bell(note(4 + k), soft ? 0.05 : 0.15, 0);
  if (!soft) sparkle(o.x, 44, o.y, '#cfeaff', 8, 0.6);
}

function chimeTick(dt) {
  let near = null;
  for (const o of S.objs) {
    if (o.k !== 'echochime') continue;
    const d = Math.hypot(o.x - S.x, o.y - S.y);
    // the first one ever rings from further away, so the story can never get stuck on it
    if (d < (S.peak.heard ? 58 : 110)) {
      if (!rung.get(o)) {
        rung.set(o, 1);
        ringChime(o);
        S.peak.heard++;
      }
    } else if (d > 74) rung.delete(o);
    if (d < 420 && Math.random() < 0.5) near = o;
  }
  // now and then the breeze finds one
  if ((breezeT -= dt) < 0) {
    breezeT = rnd(3, 9);
    if (near && !open) ringChime(near, true);
  }
}

/* ===== Comets: one falls for the story, and after that only once in a long while ===== */
const cometN = mk.comet();

cometN.on = false;
world.push(cometN);

function dropComet() {
  const z = pick([0, 1, 2].filter((q) => zoneOpen(q))),
    cx = [150, 1340, 2650][z] + rnd(-320, 320),
    cy = pick([rnd(-420, -120), rnd(950, 1250)]),
    o = freeSpot(S, 'stool', cx, cy, (q) => zoneAt(q.x, q.y) === z && !wildAt(q.x, q.y) && clearView(S, q));
  S.peak.fall = { x: o.x, y: o.y };
  S.peak.fallAt = phaseNo();
  sparkle(o.x, 30, o.y, '#dff6ff', 90, 2.4);
  sfx.hybrid();
  say('Something fell out of the sky! A shimmering trail leads the way.');
  msgT = 6;
  save(true);
}

function takeComet() {
  const f = S.peak.fall;
  if (!f) return;
  S.peak.fall = null;
  S.peak.comets++;
  S.peak.cores++;
  earn(40);
  sparkle(f.x, 20, f.y, '#dff6ff', 120, 2.4);
  sfx.big();
  hop = 1;
  say('A Comet Core! It is cold and warm at the same time. +40 Glow Dust.');
  msgT = 6;
  refresh();
  save();
}

function cometTick() {
  const P1 = S.peak;
  if (P1.fall || open) return;
  if (S.act === 3 && storyNow()?.at === 'comet' && !P1.comets) dropComet();
  else if (S.act > 3 && P1.fallAt < phaseNo()) {
    P1.fallAt = phaseNo();
    if (Math.random() < 0.07) dropComet();
  }
}

// the comet on the ground, and the trail of motes that drifts towards it
function drawComet() {
  const f = S.peak.fall;
  cometN.on = !!f;
  if (!f) return;
  cometN.p = [f.x, 0, f.y];
  idle.comet(cometN, T);
  for (let i = 0; i < 16; i++)
    spr(
      f.x - i * 9,
      20 + i * 20,
      f.y - i * 13,
      30 - i,
      0.75,
      0.92,
      1,
      0.5 * (1 - i / 16) * (0.8 + 0.2 * Math.sin(T * 5 + i)),
    );
  const dx = f.x - S.x,
    dy = f.y - S.y,
    d = Math.hypot(dx, dy);
  if (d < 70) return;
  for (let i = 0; i < 22; i++) {
    const u = ((T * 0.22 + i / 22) % 1) * Math.min(d, 420),
      w = Math.sin(T * 2 + i * 1.9) * 12;
    spr(
      S.x + (dx / d) * u - (dy / d) * w,
      16 + Math.sin(T * 3 + i) * 7,
      S.y + (dy / d) * u + (dx / d) * w,
      9,
      0.8,
      0.94,
      1,
      0.9 * Math.sin((Math.PI * u) / Math.min(d, 420)),
    );
  }
}

/* ===== Pebble, and the compass stones ===== */
const STONE_COST = 20,
  STONES = ['Meadow', 'Marsh', 'Cavern'];

function pebblePage(b, again) {
  const P1 = S.peak,
    bar = el('div', 'bar2');
  if (!talkedPebble) {
    talkedPebble = 1;
    P1.shop++;
  }
  b.append(
    el('h2', 'jh', 'Pebble the mapmaker'),
    el('p', 'bram', P1.shop < 2 ? PEBBLE[0] : PEBBLE[1 + (P1.shop % (PEBBLE.length - 1))]),
    el('p', 'sub', 'You have ' + S.coins + ' Moon Coins.'),
  );
  const first = !P1.own.some((q) => q);
  STONES.forEach((n, i) => {
    const p = pill(
      P1.own[i] ? 'Awake' : first ? 'Free' : STONE_COST + ' coins',
      () => {
        if (P1.own[i]) return;
        if (!first) S.coins -= STONE_COST;
        P1.own[i] = 1;
        arrive();
        sfx.big();
        refresh();
        save();
        again();
        say('The ' + n + ' compass stone is awake. You can move it in Build Mode.');
      },
      'small' + (P1.own[i] ? '' : ' gold'),
    );
    p.disabled = !!P1.own[i] || (!first && S.coins < STONE_COST);
    b.append(row('waystone' + i, n + ' compass stone', 'Step on one, and step off at another', p));
  });
  for (const k of ['signpost', 'maprug']) {
    const c = KIND[k].cost,
      p = pill(
        c + ' coins',
        () => {
          S.coins -= c;
          S.store[k] = (S.store[k] || 0) + 1;
          sfx.chime();
          refresh();
          save();
          again();
        },
        'small',
      );
    p.disabled = S.coins < c;
    b.append(
      row(k, KIND[k].n, 'Waiting for you in Build Mode' + (S.store[k] ? '. You have ' + S.store[k] : ''), p),
    );
  }
  bar.append(pill('Goodbye', close, 'small'));
  b.append(bar);
}

let talkedPebble = 0,
  stoneAt = 0; // which stone Luna is standing on

function stonePage(b) {
  const P1 = S.peak,
    bar = el('div', 'bar2'),
    l = [0, 1, 2].filter((i) => i !== stoneAt && P1.own[i]);
  b.append(
    el('h2', 'jh', STONES[stoneAt] + ' compass stone'),
    el(
      'p',
      'sub',
      l.length
        ? 'It hums under your feet. Where to?'
        : 'It hums, all by itself. Pebble can wake another one for it to talk to.',
    ),
  );
  for (const i of l) bar.append(pill('To the ' + STONES[i], () => travel(i), 'small gold'));
  bar.append(pill('Stay here', close, 'small'));
  b.append(bar);
}

function travel(i) {
  const o = gladeAt('waystone' + i);
  if (!o) return;
  close();
  sparkle(S.x, 30, S.y, '#fff3c4', 50, 1.6);
  sfx.hybrid();
  const d = at(o, 0, KIND['waystone' + i].f[3] + 18);
  S.x = d.x;
  S.y = d.y;
  goal = null;
  queue = [];
  trail = [];
  cam.x = S.x;
  cam.y = S.y - 40;
  fly.x = S.x - 60;
  fly.y = S.y;
  zoneT = 1;
  sparkle(S.x, 30, S.y, '#fff3c4', 50, 1.6);
  save(true);
}

function peakLampPage(b) {
  const P1 = S.peak,
    bar = el('div', 'bar2'),
    ready = S.act > 3 || storyNow()?.at === 'cavernlamp' || !!admin;
  b.append(el('h2', 'jh', 'Cavern Lantern'));
  if (P1.lamp)
    b.append(
      el('p', 'sub', 'The crystals pass its light from one to the next, all the way up to the stars.'),
    );
  else if (!ready)
    b.append(
      el(
        'p',
        'sub',
        'The last of the three great lanterns. There is a hollow in the middle, just the size of something that fell from the sky.',
      ),
    );
  else {
    const full = phase() === 3,
      p = pill('Light it', lightCavern, 'small gold');
    p.disabled = !full || S.dust < PEAK_COST[0] || S.basket[2] < PEAK_COST[1] || P1.cores < 1;
    b.append(
      el(
        'p',
        'sub',
        full
          ? 'The moon is full. Every crystal is leaning in to look.'
          : 'It needs a Full Moon. Tonight is a ' + PHASES[phase()] + '.',
      ),
      need('dust', 'Glow Dust', S.dust, PEAK_COST[0]),
      need('crop2', 'Starcrystals from your basket', S.basket[2], PEAK_COST[1]),
      need('comet', 'Comet Core', P1.cores, 1),
    );
    if (S.dust >= PEAK_COST[0] && S.basket[2] >= PEAK_COST[1] && P1.cores) bar.append(callPill('cavern'));
    bar.append(p);
  }
  bar.append(pill('Goodbye', close, 'small'));
  b.append(bar);
}

function lightCavern() {
  const P1 = S.peak;
  if (P1.lamp || phase() !== 3 || S.dust < PEAK_COST[0] || S.basket[2] < PEAK_COST[1] || P1.cores < 1) return;
  S.dust -= PEAK_COST[0];
  S.basket[2] -= PEAK_COST[1];
  P1.cores--;
  P1.lamp = 1;
  relight();
  refresh();
  const o = gladeAt('cavernlamp');
  startScene('cavern', { x: o.x, y: o.y }, CAVERN_LIT, 33, 30);
}

/* ===== The night sky: Luna looks up, and joins the stars with her finger ===== */
const SKYW = 3400; // how wide the sky is. It is 1000 tall
const skyBox = el('div', 'skybox'),
  skyCv = document.createElement('canvas'),
  skyName = el('b'),
  skyNote = el('p'),
  skyBar = el('div', 'bar2');

skyBox.hidden = true;
skyCv.setAttribute('aria-label', 'The night sky');
skyNote.setAttribute('role', 'status');
{
  const d = el('div', 'skytext');
  d.append(skyName, skyNote, skyBar);
  skyBox.append(skyCv, d);
}
document.body.append(skyBox);

// open: 0 to 1 as it slides into view, cx: the middle of the view, sel: which constellation, done: joined lines, at: the star being drawn from
let sv = null,
  skyPaint = null;

const skyList = () => CONST.filter((q) => admin || (q.act || 1) <= S.act || S.peak.stars.includes(q.id));

// the far stars and the milky way are painted once
function paintSky() {
  const cv2 = document.createElement('canvas');
  cv2.width = SKYW / 2;
  cv2.height = 500;
  const x = cv2.getContext('2d');
  x.scale(0.5, 0.5);
  for (let i = 0; i < 260; i++) {
    const u = hz(i, 71) * SKYW,
      mid = 420 + Math.sin((u / SKYW) * TAU) * 190,
      v = mid + (hz(i, 72) - 0.5) * (hz(i, 73) * 420),
      r1 = 50 + hz(i, 74) * 150,
      q = x.createRadialGradient(u, v, 0, u, v, r1),
      c = ['150,130,230', '110,160,240', '220,150,220', '120,210,220'][i % 4];
    q.addColorStop(0, `rgba(${c},.075)`);
    q.addColorStop(1, `rgba(${c},0)`);
    x.fillStyle = q;
    for (const w of [-SKYW, 0, SKYW]) {
      x.setTransform(0.5, 0, 0, 0.5, w / 2, 0);
      x.fillRect(u - r1, v - r1, r1 * 2, r1 * 2);
    }
    x.setTransform(0.5, 0, 0, 0.5, 0, 0);
  }
  for (let i = 0; i < 1500; i++) {
    const u = hz(i, 81) * SKYW,
      v = i % 3 ? hz(i, 82) * 1000 : 420 + Math.sin((u / SKYW) * TAU) * 190 + (hz(i, 83) - 0.5) * 260;
    x.globalAlpha = 0.25 + hz(i, 84) * 0.6;
    x.fillStyle = ['#ffffff', '#dfe6ff', '#fff0cf'][i % 3];
    x.beginPath();
    x.arc(u, v, 0.8 + hz(i, 85) ** 3 * 2.2, 0, TAU);
    x.fill();
  }
  return cv2;
}

function openSky() {
  if ((!S.up[2] && !admin) || (mode !== 'play' && mode !== 'sky')) return;
  close();
  stopFishing();
  goal = null;
  queue = [];
  keys = {};
  skyPaint = skyPaint || paintSky();
  const L = skyList(),
    i = L.findIndex((q) => !S.peak.stars.includes(q.id));
  sv = {
    t: 0,
    out: false,
    sel: Math.max(0, i),
    done: new Set(),
    at: null,
    ptr: null,
    cx: 0,
    won: 0,
    drag: null,
    fall: [],
    nextFall: 2,
  };
  sv.cx = L[sv.sel].x;
  mode = 'sky';
  skyBox.hidden = false;
  $('hud').hidden = true;
  if (!S.peak.looked) {
    S.peak.looked = 1;
    save(true);
  }
  pickStars(sv.sel);
  sfx.chime();
}

function closeSky() {
  if (!sv || sv.out) return;
  sv.out = true;
  sfx.tap();
}

function pickStars(i) {
  const L = skyList();
  sv.sel = (i + L.length) % L.length;
  sv.done = new Set();
  sv.at = null;
  sv.won = 0;
  const q = L[sv.sel],
    has = S.peak.stars.includes(q.id);
  skyName.textContent = has ? q.n : 'Unknown stars';
  skyNote.textContent = has ? q.t : 'Hold down on a star, and draw along the faint lines.';
  skyBar.innerHTML = '';
  skyBar.append(
    pill('Previous', () => pickStars(sv.sel - 1), 'small'),
    pill('Trace it', () => traceSky(), 'small'),
    pill('Next', () => pickStars(sv.sel + 1), 'small'),
    pill('Back down', closeSky, 'small gold'),
  );
}

// for anybody who would rather not draw: the lines join themselves, one by one
function traceSky() {
  if (!sv || sv.won) return;
  sv.auto = 0.01;
}

function joinStar(i) {
  const q = skyList()[sv.sel];
  sv.done.add(i);
  sv.at = null;
  bell(note(4 + Math.min(12, sv.done.size)), 0.14, 0);
  if (sv.done.size < q.e.length) return;
  // all joined
  const first = !S.peak.stars.includes(q.id);
  sv.won = 0.01;
  sv.auto = 0;
  if (first) S.peak.stars.push(q.id);
  skyName.textContent = q.n;
  let t = q.t;
  if (S.peak.skyAt !== phaseNo()) {
    S.peak.skyAt = phaseNo();
    if (q.b === 'glow') S.fx.glimmer = Math.max(S.fx.glimmer, 240);
    if (q.b === 'coins') S.coins += 20;
    if (q.b === 'swift') S.mire.swift = Math.max(S.mire.swift, 180);
    if (q.b === 'seeds') S.seeds[rareNow()] += 3;
    if (q.b === 'dew') S.fx.dewdrop = Math.max(S.fx.dewdrop, 120);
    if (q.b === 'spark') S.glade.spark = phaseNo();
    t += ' ' + BLESS[q.b];
  } else t += ' The sky has already given its blessing tonight.';
  skyNote.textContent = t;
  first ? sfx.hybrid() : sfx.big();
  save(true);
}

// from the screen to the sky, and back
// on a short screen the words sit at the side, and otherwise below. skyPane: the space they take
let skyPane = 130;
const skySide = () => innerHeight < 480,
  skyFoot = () => innerHeight - (skySide() ? 0 : skyPane), // where the ground is
  skyMid = () => (innerWidth - (skySide() ? 270 : 0)) / 2,
  skyK = () => skyFoot() / 900,
  toSky = (x, y) => ({ x: (x - skyMid()) / skyK() + sv.cx, y: y / skyK() }),
  starsOf = (q) => q.p.map(([x, y]) => ({ x: q.x - 200 + x, y: q.y - 180 + y }));

function skyPress(e) {
  if (!sv || sv.out) return;
  wake();
  const p = toSky(e.clientX, e.clientY),
    st = starsOf(skyList()[sv.sel]),
    reach = Math.max(34, 30 / skyK()),
    far = st.map((s) => Math.hypot(s.x - p.x, s.y - p.y)),
    n = far.indexOf(Math.min(...far)),
    i = far[n] < reach ? n : -1;
  sv.ptr = p;
  if (i >= 0 && !sv.won) {
    sv.at = i;
    bell(note(4), 0.08, 0);
  } else sv.drag = { x: e.clientX, cx: sv.cx };
  try {
    skyCv.setPointerCapture(e.pointerId);
  } catch (_) {}
}

function skyMove(e) {
  if (!sv) return;
  sv.ptr = toSky(e.clientX, e.clientY);
  if (sv.drag) {
    sv.cx = clamp(sv.drag.cx - (e.clientX - sv.drag.x) / skyK(), 200, SKYW - 200);
    sv.free = 1;
    return;
  }
  if (sv.at === null || sv.won) return;
  const q = skyList()[sv.sel],
    st = starsOf(q),
    reach = Math.max(30, 26 / skyK());
  for (let i = 0; i < q.e.length; i++) {
    const [a, b] = q.e[i],
      to = a === sv.at ? b : b === sv.at ? a : -1;
    if (
      to < 0 ||
      sv.done.has(i) ||
      Math.hypot(st[to].x - sv.ptr.x, st[to].y - sv.ptr.y) >
        Math.min(reach, 0.45 * Math.hypot(st[a].x - st[b].x, st[a].y - st[b].y))
    )
      continue;
    joinStar(i);
    if (sv && !sv.won) sv.at = to;
    return;
  }
}

const skyUp = () => {
  if (sv) sv.at = sv.drag = null;
};

skyCv.addEventListener('pointerdown', skyPress);
skyCv.addEventListener('pointermove', skyMove);
skyCv.addEventListener('pointerup', skyUp);
skyCv.addEventListener('pointercancel', skyUp);

addEventListener(
  'keydown',
  (e) => {
    if (mode !== 'sky') return;
    if (e.code === 'Escape') closeSky();
    else if (e.code === 'ArrowLeft') pickStars(sv.sel - 1);
    else if (e.code === 'ArrowRight') pickStars(sv.sel + 1);
    else return;
    e.preventDefault();
    e.stopImmediatePropagation();
  },
  true,
);

function skyFrame(dt) {
  const v = sv;
  T += dt;
  v.t = clamp(v.t + (v.out ? -dt : dt) / 1.1, 0, 1);
  const e = v.t * v.t * (3 - 2 * v.t),
    slide = 'translateY(' + (e - 1) * 100 + '%)';
  skyBox.style.transform = slide;
  $('gl').style.transform = $('c').style.transform = 'translateY(' + e * 45 + '%)';
  if (v.out && v.t <= 0) {
    skyBox.hidden = true;
    $('gl').style.transform = $('c').style.transform = '';
    sv = null;
    mode = 'play';
    $('hud').hidden = false;
    hudKey = '';
    return;
  }
  const L = skyList(),
    q = L[v.sel];
  if (!v.drag && !v.free) v.cx += (q.x - v.cx) * Math.min(1, dt * 3);
  if (v.auto && !v.won && (v.auto += dt) > 0.45) {
    v.auto = 0.01;
    joinStar(q.e.findIndex((_, i) => !v.done.has(i)));
    if (v.won) v.auto = 0;
  }
  if (v.won) v.won = Math.min(1, v.won + dt * 0.8);
  // --- drawing ---
  const r1 = Math.min(2, devicePixelRatio || 1),
    W = innerWidth,
    H = innerHeight;
  if (skyCv.width !== Math.round(W * r1) || skyCv.height !== Math.round(H * r1)) {
    skyCv.width = Math.round(W * r1);
    skyCv.height = Math.round(H * r1);
  }
  const x = skyCv.getContext('2d'),
    k = skyK(),
    M = skyMid();
  if (!skySide()) skyPane = skyBox.querySelector('.skytext').offsetHeight + 22;
  x.setTransform(r1, 0, 0, r1, 0, 0);
  const bg = x.createLinearGradient(0, 0, 0, H),
    w = seaW;
  bg.addColorStop(0, '#0d0b2c');
  bg.addColorStop(0.55, '#231d54');
  // the horizon takes a little colour from the season
  const hue = [0, 1, 2].map((i) =>
    Math.round(
      [
        [62, 84, 120],
        [66, 60, 118],
        [104, 62, 92],
        [78, 96, 146],
      ].reduce((a, c, s) => a + c[i] * w[s], 0),
    ),
  );
  bg.addColorStop(1, `rgb(${hue})`);
  x.fillStyle = bg;
  x.fillRect(0, 0, W, H);
  x.setTransform(r1 * k, 0, 0, r1 * k, (M - v.cx * k) * r1, 0);
  const x0 = v.cx - M / k,
    x1 = v.cx + (W - M) / k,
    xr = v.cx + M / k; // the right edge of the clear part
  // the painted sky repeats, and whole pixels keep the joins from showing
  x.setTransform(1, 0, 0, 1, 0, 0);
  const px = (u) => Math.round((M + (u - v.cx) * k) * r1);
  for (const w1 of [-SKYW, 0, SKYW])
    if (w1 < x1 && w1 + SKYW > x0)
      x.drawImage(skyPaint, px(w1), 0, px(w1 + SKYW) - px(w1), Math.round(1000 * k * r1));
  // the northern lights, when they are really there tonight: soft curtains
  if (S.sky.k === 3) {
    x.globalCompositeOperation = 'lighter';
    const step = Math.max(2, Math.round(4 * r1));
    for (let b = 0; b < 3; b++)
      for (let p = 0; p < skyCv.width; p += step) {
        const u = x0 + p / r1 / k,
          a = 0.5 + 0.5 * Math.sin(u * 0.0046 + b * 2.3 + T * 0.16),
          top =
            40 + b * 70 + Math.sin(u * 0.0037 + T * 0.24 + b * 2) * 60 + Math.sin(u * 0.013 - T * 0.3) * 12;
        x.globalAlpha = a * (0.14 + 0.05 * Math.sin(u * 0.05 + T * 0.8 + b));
        x.drawImage(auroraInk(b), p, top * k * r1, step, 330 * k * r1);
      }
    x.globalAlpha = 1;
    x.globalCompositeOperation = 'source-over';
  }
  x.setTransform(r1 * k, 0, 0, r1 * k, (M - v.cx * k) * r1, 0);
  // twinkling stars
  for (let i = 0; i < 150; i++) {
    let u = hz(i, 91) * SKYW;
    if (u > x1) u -= SKYW;
    else if (u < x0) u += SKYW;
    if (u < x0 - 10 || u > x1 + 10) continue;
    const a = 0.35 + 0.65 * Math.abs(Math.sin(T * (0.5 + hz(i, 93)) + i));
    x.globalAlpha = a;
    x.fillStyle = i % 4 ? '#ffffff' : '#ffe7b0';
    x.beginPath();
    x.arc(u, hz(i, 92) * 860, 1.4 + hz(i, 94) * 1.8, 0, TAU);
    x.fill();
  }
  x.globalAlpha = 1;
  // tonight's moon
  drawBigMoon(x, Math.max(xr - 110, x0 + 90), 120);
  // shooting stars
  v.nextFall -= dt;
  if (v.nextFall < 0) {
    v.nextFall = S.sky.k === 1 ? rnd(0.3, 0.9) : rnd(4, 11);
    v.fall.push({ x: rnd(x0, x1), y: rnd(40, 380), a: 0, s: rnd(0.7, 1.2) });
  }
  v.fall = v.fall.filter((f) => (f.a += dt * 1.5) < 1);
  for (const f of v.fall) {
    const u = f.x + f.a * 420 * f.s,
      y = f.y + f.a * 210 * f.s,
      a = x.createLinearGradient(u, y, u - 130, y - 65);
    a.addColorStop(0, `rgba(255,246,214,${Math.sin(f.a * Math.PI)})`);
    a.addColorStop(1, 'rgba(255,246,214,0)');
    x.strokeStyle = a;
    x.lineWidth = 3.4;
    x.beginPath();
    x.moveTo(u, y);
    x.lineTo(u - 130, y - 65);
    x.stroke();
  }
  // the constellations
  for (const c1 of L) {
    const st = starsOf(c1),
      me = c1 === q,
      has = S.peak.stars.includes(c1.id),
      pic = me ? Math.max(v.won, has ? 0.45 : 0) : has ? 0.3 : 0;
    if (st[0].x < x0 - 500 || st[0].x > x1 + 500) continue;
    if (pic > 0) {
      const im = icons['sky_' + c1.art] || (icons['sky_' + c1.art] = snap(c1.art, 300));
      x.globalAlpha = 0.34 * pic;
      x.globalCompositeOperation = 'screen';
      x.drawImage(im, c1.x - 225, c1.y - 225, 450, 450);
      x.globalCompositeOperation = 'source-over';
      x.globalAlpha = 1;
    }
    c1.e.forEach(([a, b], i) => {
      const lit = me ? v.done.has(i) || v.won : has;
      const sketch = !lit && !me && c1.id === S.travelers.mapmaker.hint; // from Saffron the mapmaker
      if (!lit && !me && !sketch) return;
      x.beginPath();
      x.moveTo(st[a].x, st[a].y);
      x.lineTo(st[b].x, st[b].y);
      x.setLineDash(lit ? [] : [3, 13]);
      x.strokeStyle = lit
        ? me
          ? '#fff0c0'
          : '#cfd9ff66'
        : sketch
          ? 'rgba(255,196,120,0.6)'
          : `rgba(200,214,255,${0.42 + 0.14 * Math.sin(T * 2)})`;
      x.lineWidth = lit ? (me ? 3.6 : 2) : 2.6;
      x.shadowColor = '#ffe08a';
      x.shadowBlur = lit && me ? 14 * r1 : 0;
      x.stroke();
      x.shadowBlur = 0;
    });
    x.setLineDash([]);
    st.forEach((s, i) => {
      const hot = me && v.at === i,
        rr = (me ? 7.5 : 4.5) + (me ? Math.sin(T * 3 + i) * 1.1 : 0) + (hot ? 3 : 0),
        a = x.createRadialGradient(s.x, s.y, 0, s.x, s.y, rr * 3.6);
      a.addColorStop(0, '#ffffff');
      a.addColorStop(0.24, me ? '#fff0c0' : '#dfe6ff');
      a.addColorStop(1, 'rgba(255,224,138,0)');
      x.globalAlpha = me ? 1 : has ? 0.8 : 0.6;
      x.fillStyle = a;
      x.beginPath();
      x.arc(s.x, s.y, rr * 3.6, 0, TAU);
      x.fill();
    });
    x.globalAlpha = 1;
  }
  // the line being drawn
  if (v.at !== null && v.ptr) {
    const s = starsOf(q)[v.at];
    x.strokeStyle = '#fff0c0';
    x.lineWidth = 3;
    x.beginPath();
    x.moveTo(s.x, s.y);
    x.lineTo(v.ptr.x, v.ptr.y);
    x.stroke();
  }
  // down below: the trees, the dome, Luna and Nimbus, all looking up
  x.setTransform(r1, 0, 0, r1, 0, 0);
  skyline(x, W, H, k);
}

// one thin strip of each curtain, clear at the top and glowing near the hem
const auroraStrips = [];

function auroraInk(b) {
  if (auroraStrips[b]) return auroraStrips[b];
  const q = document.createElement('canvas');
  q.width = 1;
  q.height = 128;
  const x = q.getContext('2d'),
    a = x.createLinearGradient(0, 0, 0, 128),
    [top, hem] = [
      ['150,120,255', '90,255,196'],
      ['201,154,255', '110,215,255'],
      ['255,150,215', '130,170,255'],
    ][b];
  a.addColorStop(0, `rgba(${top},0)`);
  a.addColorStop(0.45, `rgba(${top},.4)`);
  a.addColorStop(0.82, `rgba(${hem},.85)`);
  a.addColorStop(1, `rgba(${hem},0)`);
  x.fillStyle = a;
  x.fillRect(0, 0, 1, 128);
  return (auroraStrips[b] = q);
}

function drawBigMoon(x, u, y) {
  const r = 62,
    ph = phase();
  const a = x.createRadialGradient(u, y, r * 0.7, u, y, r * 3.4);
  a.addColorStop(0, `rgba(255,236,190,${ph ? 0.34 : 0.1})`);
  a.addColorStop(1, 'rgba(255,236,190,0)');
  x.fillStyle = a;
  x.fillRect(u - r * 3.4, y - r * 3.4, r * 6.8, r * 6.8);
  x.fillStyle = '#34306a';
  x.beginPath();
  x.arc(u, y, r, 0, TAU);
  x.fill();
  if (!ph) {
    x.strokeStyle = '#8f8cc4';
    x.lineWidth = 2;
    x.stroke();
    return;
  }
  x.save();
  x.fillStyle = '#ffefc8';
  x.beginPath();
  x.arc(u, y, r, -Math.PI / 2, Math.PI / 2);
  const q = [0, 0.55, 0, -1][ph];
  x.ellipse(u, y, Math.abs(q) * r, r, 0, Math.PI / 2, -Math.PI / 2, q > 0);
  x.fill();
  x.clip();
  x.fillStyle = '#e6cd9a88';
  for (const [i, j, s] of [
    [0.35, -0.3, 0.2],
    [0.5, 0.25, 0.26],
    [0.12, 0.5, 0.14],
    [-0.35, -0.15, 0.24],
    [-0.45, 0.4, 0.15],
  ]) {
    x.beginPath();
    x.arc(u + i * r, y + j * r, s * r, 0, TAU);
    x.fill();
  }
  x.restore();
}

function skyline(x, W, H, k) {
  const g1 = skyFoot(),
    ink = '#0e0b28';
  x.fillStyle = '#1a1540';
  x.beginPath();
  x.moveTo(0, H);
  for (let i = 0; i <= 40; i++)
    x.lineTo((W * i) / 40, g1 - 26 * k - Math.sin(i * 1.7) * 9 * k - Math.abs(Math.sin(i * 0.83)) * 34 * k);
  x.lineTo(W, H);
  x.fill();
  x.fillStyle = ink;
  x.fillRect(0, g1, W, H);
  const blob = (u, y, rx, ry, t = 0) => {
      x.beginPath();
      x.ellipse(u, y, rx * k, ry * k, t, 0, TAU);
      x.fill();
    },
    m1 = Math.max(76 * k, skyMid() - 620 * k),
    s = Math.sin(T * 1.1) * 0.03;
  // Luna, with her sprout
  blob(m1, g1 - 26 * k, 34, 40);
  blob(m1 + 2 * k, g1 - 84 * k, 42, 40);
  x.lineWidth = 5 * k;
  x.strokeStyle = ink;
  x.beginPath();
  x.moveTo(m1 + 2 * k, g1 - 120 * k);
  x.quadraticCurveTo(m1 + 1 * k, g1 - 138 * k, m1 + 9 * k, g1 - 148 * k);
  x.stroke();
  blob(m1 + 22 * k, g1 - 156 * k, 15, 7, -0.5 + s);
  blob(m1 - 2 * k, g1 - 157 * k, 12, 6, 0.5 - s);
  // Nimbus
  const c1 = m1 + 118 * k;
  blob(c1, g1 - 18 * k, 34, 34);
  blob(c1 + 2 * k, g1 - 62 * k, 30, 25);
  for (const q of [-1, 1]) {
    x.beginPath();
    x.moveTo(c1 + (2 + q * 26) * k, g1 - 70 * k);
    x.lineTo(c1 + (2 + q * 22) * k, g1 - 102 * k);
    x.lineTo(c1 + (2 + q * 5) * k, g1 - 82 * k);
    x.fill();
  }
  x.beginPath();
  x.lineWidth = 11 * k;
  x.lineCap = 'round';
  x.moveTo(c1 + 30 * k, g1 - 4 * k);
  x.quadraticCurveTo(c1 + 70 * k, g1 - 14 * k, c1 + 58 * k, g1 - (46 + Math.sin(T * 1.6) * 8) * k);
  x.stroke();
  // Pip, a warm speck between them
  const p1 = m1 + (62 + Math.sin(T * 0.9) * 8) * k,
    p2 = g1 - (128 + Math.sin(T * 1.7) * 7) * k,
    a = x.createRadialGradient(p1, p2, 0, p1, p2, 60 * k);
  a.addColorStop(0, '#fff6cf');
  a.addColorStop(0.16, '#ffd97acc');
  a.addColorStop(1, '#ffc46b00');
  x.fillStyle = a;
  x.fillRect(p1 - 60 * k, p2 - 60 * k, 120 * k, 120 * k);
}

/* ===== Bramble's bakery ===== */
let brambleT = 0;

const canBake = (q) =>
  (!q.arc || arcDone(q.arc) || !!admin) &&
  S.dust >= q.dust &&
  (q.crops || []).every(([k, n]) => S.basket[k] >= n) &&
  (!q.fish || S.mire.fish[q.fish[0]] >= q.fish[1]);

function bakeryPage(b, again) {
  const M = S.mire,
    bar = el('div', 'bar2');
  b.append(talkBox('bram'));
  giftRow(b, 'bram', again);
  questCard(b, 'bram', again);
  b.append(
    el(
      'p',
      'sub',
      'You have ' +
        S.dust +
        ' Glow Dust.' +
        (S.mill.s > 3 ? ' Treats last half as long again, now that they come from the Bakehouse.' : ''),
    ),
  );
  for (const q of TREATS) {
    if (q.arc && !arcDone(q.arc) && !admin) continue; // not invented yet
    const long1 = q.s * (S.mill.s > 3 ? MILL.longer : 1),
      p = pill(
        'Eat one',
        () => {
          if (!canBake(q)) return;
          S.dust -= q.dust;
          for (const [k, n] of q.crops || []) S.basket[k] -= n;
          if (q.fish) M.fish[q.fish[0]] = Math.max(0, M.fish[q.fish[0]] - q.fish[1]);
          M.treats++;
          brambleT++;
          if (q.k === 'tart') M.swift = long1;
          if (q.k === 'bun') S.fx.glimmer = Math.max(S.fx.glimmer, long1);
          if (q.k === 'moontart') eatTart();
          if (q.k === 'pie') S.fx.dewdrop = Math.max(S.fx.dewdrop, long1);
          sfx.jingle();
          refresh();
          save();
          again();
          say(
            'Delicious! ' +
              (S.mill.s > 3
                ? q.d.replace(/,? for (2 minutes|90 seconds)$/, '') + ', for even longer.'
                : q.d + '.'),
          );
        },
        'small gold',
      );
    p.disabled = !canBake(q);
    const cost = [
      ...(q.crops || []).map(
        ([k, n]) => n + ' ' + CROPS[k].n + (n > 1 ? 's' : '') + ' (you have ' + S.basket[k] + ')',
      ),
      ...(q.fish ? [q.fish[1] + ' ' + FISH[q.fish[0]].n + ' (you have ' + M.fish[q.fish[0]] + ')'] : []),
      q.dust + ' dust',
    ].join(', ');
    b.append(row('treat_' + q.k, q.n, q.d + '. Costs ' + cost + '.', p));
  }
  bar.append(
    pill(
      'Chat',
      () => {
        chat('bram');
        again();
      },
      'small' + (S.chatP[5] !== phaseNo() ? ' gold' : ''),
    ),
    pill('Goodbye', close, 'small'),
  );
  b.append(bar);
}

function mireLampPage(b) {
  const M = S.mire,
    bar = el('div', 'bar2'),
    ready = S.act > 2 || storyNow()?.at === 'marshlamp' || !!admin;
  b.append(el('h2', 'jh', 'Marsh Lantern'));
  if (M.lamp)
    b.append(
      el('p', 'sub', 'Its light ripples like water. On quiet nights, you can hear the pond humming to it.'),
    );
  else if (!ready)
    b.append(
      el(
        'p',
        'sub',
        'A tall stone lantern with empty windows. Its glass must have fallen out long ago. Perhaps it is still at the bottom of a pond.',
      ),
    );
  else {
    const full = phase() === 3,
      p = pill('Light it', lightMarsh, 'small gold');
    p.disabled = !full || S.dust < MIRE_COST[0] || M.fish.glass < MIRE_COST[1];
    b.append(
      el(
        'p',
        'sub',
        full
          ? 'The moon is full, and the pond is holding its breath.'
          : 'Sionann says that it has to be under a Full Moon. Tonight is a ' + PHASES[phase()] + '.',
      ),
      need('dust', 'Glow Dust', S.dust, MIRE_COST[0]),
      need('fish_glass', 'Lantern Glass', M.fish.glass, MIRE_COST[1]),
    );
    if (S.dust >= MIRE_COST[0] && M.fish.glass >= MIRE_COST[1]) bar.append(callPill('marsh'));
    bar.append(p);
  }
  bar.append(pill('Goodbye', close, 'small'));
  b.append(bar);
}

function lightMarsh() {
  const M = S.mire;
  if (M.lamp || phase() !== 3 || S.dust < MIRE_COST[0] || M.fish.glass < MIRE_COST[1]) return;
  S.dust -= MIRE_COST[0];
  M.fish.glass -= MIRE_COST[1];
  M.lamp = 1;
  relight();
  refresh();
  const o = gladeAt('marshlamp');
  startScene('marsh', { x: o.x, y: o.y }, MARSH_LIT, 31, 26);
}

function mendPost() {
  if (S.glade.post || S.dust < POST_COST) return;
  S.dust -= POST_COST;
  S.glade.post = 1;
  S.glade.wait = 0;
  S.glade.mailAt = phaseNo();
  const o = gladeAt('postbox');
  sparkle(o.x, 50, o.y + 8, '#ffd98a', 50, 1.5);
  sfx.big();
  relight();
  save();
  panel('postbox');
}

let letterNow = -1; // the letter that is open on the page

function openLetter() {
  const i = S.glade.wait,
    q = LETTERS[i];
  if (!q) return;
  S.glade.wait = -1;
  S.glade.read.push(i);
  if (q.dust) earn(q.dust);
  if (q.coins) S.coins += q.coins;
  if (q.seeds) S.seeds[q.seeds[0]] += q.seeds[1];
  letterNow = i;
  refresh();
  sfx.jingle();
  save(true);
  panel('postbox');
}

function letterCard(b, i, fresh) {
  const q = LETTERS[i],
    d = el('div', 'letter');
  d.append(el('p', '', q.t), el('b', '', q.from));
  if (fresh)
    d.append(
      el(
        'small',
        '',
        'Tucked inside: ' +
          (q.dust
            ? q.dust + ' Glow Dust'
            : q.coins
              ? q.coins + ' Moon Coins'
              : q.seeds[1] + ' ' + CROPS[q.seeds[0]].n + ' seeds'),
      ),
    );
  b.append(d);
}

function postPage(b) {
  const G1 = S.glade,
    bar = el('div', 'bar2');
  b.append(el('h2', 'jh', 'Dream Postbox'));
  if (!G1.post) {
    const p = pill('Mend it', mendPost, 'small gold');
    p.disabled = S.dust < POST_COST;
    b.append(
      el(
        'p',
        'sub',
        'The lid has slipped and the flag has fallen off. Letters used to come here every night.',
      ),
      need('dust', 'Glow Dust', S.dust, POST_COST),
    );
    bar.append(p, pill('Goodbye', close, 'small'));
    b.append(bar);
    return;
  }
  if (G1.wait >= 0) {
    b.append(el('p', 'sub', 'There is a letter for you!'));
    bar.append(pill('Open it', openLetter, 'small gold'));
  } else if (letterNow >= 0) letterCard(b, letterNow, G1.read.at(-1) === letterNow);
  else b.append(el('p', 'sub', 'No new letters. The next one comes with the next moon.'));
  // the ones she has kept
  const at0 = G1.read.indexOf(letterNow),
    show = (k) => {
      letterNow = G1.read[(k + G1.read.length) % G1.read.length];
      panel('postbox');
    };
  if (G1.read.length > 1 || (G1.read.length && letterNow < 0))
    bar.append(
      pill(
        letterNow < 0 ? 'Read old letters' : 'Older letter',
        () => show(at0 < 0 ? G1.read.length - 1 : at0 - 1),
        'small',
      ),
    );
  bar.append(pill('Goodbye', close, 'small'));
  b.append(el('p', 'sub', 'Letters kept: ' + G1.read.length + ' of ' + LETTERS.length), bar);
}

function mendWell() {
  if (S.glade.well || S.dust < WELL_COST[0] || S.basket[0] < WELL_COST[1]) return;
  S.dust -= WELL_COST[0];
  S.basket[0] -= WELL_COST[1];
  S.glade.well = 1;
  const o = gladeAt('well');
  sparkle(o.x, 40, o.y + 10, '#a9e6ff', 70, 1.8);
  sfx.hybrid();
  relight();
  refresh();
  save();
  panel('well');
}

let wished = ''; // what the last wish gave

function wish(pay) {
  const G1 = S.glade;
  if (!G1.well || G1.wishAt === phaseNo()) return;
  if (pay < 0) {
    if (S.dust < 5) return;
    S.dust -= 5;
  } else if (S.basket[pay] < 1) return;
  else S.basket[pay]--;
  G1.wishAt = phaseNo();
  G1.wishes++;
  const q = pick(BLESSINGS);
  if (q.k === 'dew') S.fx.dewdrop = Math.max(S.fx.dewdrop, 90);
  if (q.k === 'glow') S.fx.glimmer = Math.max(S.fx.glimmer, 180);
  if (q.k === 'spark') G1.spark = phaseNo();
  if (q.k === 'seed') rareOpen() ? S.seeds[rareNow()]++ : (S.seeds[0] += 4);
  if (q.k === 'coins') S.coins += 15;
  wished = q.t;
  const o = gladeAt('well');
  sparkle(o.x, 34, o.y + 6, '#bff0ff', 60, 1.7);
  sfx.big();
  refresh();
  save();
  panel('well');
}

// the first moon lesson: once a moon crop is growing, Luna can ask for the Full Moon at the well
const moonCrop = () => S.plots.some((p) => p.s && p.c > 2 && p.c < FIRST_HYB),
  firstMoon = () => S.act === 1 && S.storyStep === 14 && !!S.glade.well && moonCrop() && canCall('first');

function wellPage(b) {
  const G1 = S.glade,
    bar = el('div', 'bar2');
  b.append(el('h2', 'jh', 'Wishing Well'));
  if (!G1.well) {
    const p = pill('Restore it', mendWell, 'small gold');
    p.disabled = S.dust < WELL_COST[0] || S.basket[0] < WELL_COST[1];
    b.append(
      el(
        'p',
        'sub',
        'It is boarded up and dry. But when you lean in close, something far below still twinkles.',
      ),
      need('dust', 'Glow Dust', S.dust, WELL_COST[0]),
      need('crop0', 'Moonflowers from your basket', S.basket[0], WELL_COST[1]),
    );
    bar.append(p);
  } else if (G1.wishAt === phaseNo()) {
    b.append(
      el('p', 'wished', wished || 'Your wish is on its way.'),
      el('p', 'sub', 'You can make another wish tomorrow night.'),
    );
  } else {
    b.append(el('p', 'sub', 'Toss something in and make a wish. One wish each night.'));
    const dust = pill('5 Glow Dust', () => wish(-1), 'small gold');
    dust.disabled = S.dust < 5;
    bar.append(dust);
    // the plant she has the most of
    const k = S.basket.indexOf(Math.max(...S.basket.slice(0, 3)));
    if (S.basket[k] > 0) bar.append(pill('A ' + CROPS[k].n, () => wish(k), 'small'));
  }
  if (firstMoon()) {
    b.append(
      row(
        'moonessence',
        'Ask for the Full Moon',
        'Your moon crop is growing. Hold your lantern over the water, and ask',
        callPill('first'),
      ),
    );
  }
  bar.append(pill('Goodbye', close, 'small'));
  b.append(bar);
}

function lampPage(b) {
  const G1 = S.glade,
    bar = el('div', 'bar2'),
    ready = S.act > 1 || storyNow()?.at === 'meadowlamp' || !!admin;
  b.append(el('h2', 'jh', 'Meadow Lantern'));
  if (G1.lamp) b.append(el('p', 'sub', 'It burns softly, all night long. Which is to say, always.'));
  else if (!ready)
    b.append(
      el(
        'p',
        'sub',
        'A stone lantern, taller than all the others. Moonflowers are carved around it. It is cold, and the meadow is not ready to wake it yet.',
      ),
    );
  else {
    const p = pill('Light it', lightMeadow, 'small gold');
    p.disabled = S.dust < LAMP_COST[0] || S.basket[0] < LAMP_COST[1];
    b.append(
      el('p', 'sub', 'The meadow is glowing again. It is time to wake the lantern that watches over it.'),
      need('dust', 'Glow Dust', S.dust, LAMP_COST[0]),
      need('crop0', 'Moonflowers from your basket', S.basket[0], LAMP_COST[1]),
    );
    bar.append(p);
  }
  bar.append(pill('Goodbye', close, 'small'));
  b.append(bar);
}

function lightMeadow() {
  if (S.glade.lamp || S.dust < LAMP_COST[0] || S.basket[0] < LAMP_COST[1]) return;
  S.dust -= LAMP_COST[0];
  S.basket[0] -= LAMP_COST[1];
  S.glade.lamp = 1;
  relight();
  refresh();
  const o = gladeAt('meadowlamp');
  startScene('meadow', { x: o.x, y: o.y }, MEADOW_LIT, 26, 26);
}

const storyPages = {
  postbox: postPage,
  well: wellPage,
  meadowlamp: lampPage,
  marshlamp: mireLampPage,
  cavernlamp: peakLampPage,
  skystand: standPage,
  firstflower: firstPage,
  ending: endPage,
  moongate: mgPage,
  mini: miniPage,
  market: marketPage,
  road: roadPage,
  mill: (b) => millPage(b),
  boatyard: (b) => boatPage(b),
  landing: (b) => boatPage(b),
  jam: () => jamPage(),
  prizestall: (b) => prizePage(b),
  jarstand: () => jarPage(),
  tilestall: stallPage,
  snailcaravan: snailPage,
  parcel: parcelPage,
  ...Object.fromEntries(
    Object.keys(TRAVELERS).flatMap((k) => [
      [k, (b) => tvPage(k, b)],
      [k + 'bye', () => 0],
    ]),
  ),
  keepsake: keepPage,
  turtle: (b) => pebblePage(b, () => panel('turtle')),
  waystone0: stonePage,
  waystone1: stonePage,
  waystone2: stonePage,
  jetty: jettyPage,
  bakery: (b) => bakeryPage(b, () => panel('bakery')),
  alchemy: craftPage,
  chest: chestPage,
  act(b) {
    const a = STORY[S.act - 1];
    talkS = { who: a.who, mood: 'happy', line: a.line, n: 0, at: 0 };
    b.append(el('p', 'actn', 'Act ' + S.act), el('h2', 'actt', a.n), talkBox(a.who));
    const bar = el('div', 'bar2');
    bar.append(pill('Let’s go', close, 'small gold'));
    b.append(el('p', 'sub', 'First: ' + (storyNow() || a.steps[0]).t + '.'), bar);
  },
  gate(b) {
    const c = GATES[gateZ],
      ready = S.act > gateZ || !!admin,
      [k, n] = c.seeds,
      bar = el('div', 'bar2');
    b.append(el('h2', 'jh', c.n));
    if (ready) {
      b.append(
        el('p', 'sub', c.d),
        need('dust', 'Glow Dust', S.dust, c.dust),
        need('crop' + k, CROPS[k].n + ' seeds', S.seeds[k], n),
      );
      const p = pill('Clear the mist', () => openGate(gateZ), 'small gold');
      p.disabled = S.dust < c.dust || S.seeds[k] < n;
      bar.append(p);
      if (gateZ === 2)
        b.append(el('p', 'sub', 'Your reward: the Moonlight Greenhouse, where any seed can grow.'));
    } else
      b.append(
        el(
          'p',
          'sub',
          'The Waylight is cold, and the mist is too thick to pass. Finish Act ' +
            gateZ +
            ' first: ' +
            STORY[gateZ - 1].n +
            '.',
        ),
      );
    bar.append(pill(ready ? 'Not yet' : 'Goodbye', close, 'small'));
    b.append(bar);
  },
  pondsite(b) {
    const bar = el('div', 'bar2'),
      p = pill('Set out the beds', setPonds, 'small gold');
    p.disabled = S.dust < POND_COST;
    bar.append(p, pill('Not yet', close, 'small'));
    b.append(
      el('h2', 'jh', 'Pond beds'),
      el(
        'p',
        'sub',
        'Eight floating beds for the ponds of the Marsh. Plants grow 30% faster on the water, and each pond pairs a Moonflower bed with a Glowcap bed.',
      ),
      need('dust', 'Glow Dust', S.dust, POND_COST),
      bar,
    );
  },
  beacon(b) {
    const bar = el('div', 'bar2');
    b.append(el('h2', 'jh', S.act > 3 ? 'The Grand Beacon' : 'The Great Lantern'));
    if (S.act < 4)
      b.append(
        el(
          'p',
          'sub',
          'It once lit the whole valley. Each act of the story wakes one of its three gems. ' +
            (S.act - 1) +
            ' of 3 are glowing.',
        ),
      );
    else if (S.fest) {
      b.append(el('p', 'sub', 'Its light reaches every corner of the valley.'));
      bar.append(
        pill('Hold the festival again', () => festival(true), 'small gold'),
        pill('Your garden so far', () => panel('ending'), 'small'),
      );
    } else {
      b.append(el('p', 'sub', 'Finish all of its parts, and then light it together.'));
      BEACON.forEach((c, i) => {
        const d = el('div', 'part' + (S.beacon[i] ? ' ok' : ''));
        d.append(el('b', '', c.n + (S.beacon[i] ? ': finished' : '')), el('p', '', c.d));
        if (!S.beacon[i]) {
          if (c.dust) d.append(need('dust', 'Glow Dust', S.dust, c.dust));
          if (c.shards) d.append(need('moonshard', 'Moonshards', S.shards, c.shards));
          if (c.bloom) d.append(need('crop7', 'Hybrid blooms', S.bloom, c.bloom));
          if (c.ess) {
            ['Meadow', 'Marsh', 'Cavern'].forEach((n, z) =>
              d.append(need('essence' + z, n + ' essence', S.ess[z], c.ess)),
            );
            if (!essDone() && canCall('flame'))
              d.append(
                row(
                  'moonessence',
                  'Ask the moon for help',
                  'It stays for one night, so have plants ready to harvest in all three areas',
                  callPill('flame'),
                ),
              );
            d.append(
              row(
                'moonessence',
                'Moon Essence',
                S.inv.moonessence + ' ready. Each one from your alchemy table fills any gap above.',
              ),
            );
          }
          const p = pill(
            'Add ' + c.n.toLowerCase(),
            () => {
              buildBeacon(i);
              panel('beacon');
            },
            'small',
          );
          p.disabled = !(
            S.dust >= (c.dust || 0) &&
            S.shards >= (c.shards || 0) &&
            S.bloom >= (c.bloom || 0) &&
            (!c.ess || essDone())
          );
          d.append(p);
        }
        b.append(d);
      });
      starBeacon(b, bar);
    }
    bar.append(pill('Goodbye', close, 'small'));
    b.append(bar);
  },
};

function storyPanel(kind, b) {
  storyPages[kind](b);
  starExtra(kind, b, () => panel(kind));
  if (kind === 'bakery' || kind === 'turtle') arcRows(kind, b, () => panel(kind));
}

// --- the Starlight Festival: a short scene with everyone at the Beacon ---
let fest = null;

const festBox = el('div', 'fest'),
  festText = el('p'),
  festSkip = pill('Skip', () => endFest(), 'small');

festBox.hidden = true;
festText.setAttribute('aria-live', 'polite');
festBox.append(festText, festSkip);
document.body.append(festBox);

function festival(again) {
  close();
  const b = beaconAt(),
    first = !S.fest;
  if (!again && first) {
    S.fest = 1;
    earn(STORY[3].gift);
  }
  const script = FESTIVAL.map((q) => (q[2] ? q : [q[0], q[1], WISHES[Math.max(0, S.star.wish)].l]));
  startScene('festival', b, script, 53, 60, first);
}

/* A short scene with everyone in it. kind: 'festival' at the Great Lantern, 'meadow' at the Meadow Lantern, or 'intro' (just the words, before the clearing).
   b: where, script: the words, len: seconds, n: how many sky lanterns */
function startScene(kind, b, script, len, n, first) {
  close();
  goal = null;
  queue = [];
  keys = {};
  follow = sweep = false;
  if (kind !== 'intro') {
    S.x = b.x - 8;
    S.y = b.y + 92;
    face = 0;
    fly.x = b.x + 60;
    fly.y = b.y + 60;
  }
  trail = [];
  fest = { t: 0, i: -1, first, l: [], b, kind, script, len };
  for (let i = 0; i < n; i++) {
    const n = mk.skylantern(i),
      a = i * 2.399,
      r = 90 + 62 * Math.sqrt(i);
    fest.l.push({
      n,
      x: b.x + Math.cos(a) * r,
      z: b.y + 40 + Math.sin(a) * r * 0.8,
      t: 2 + ((i * 7) % 42) * 0.34,
    });
    n.on = false;
    n.wide = 420;
    world.push(n);
  }
  mode = 'fest';
  $('hud').hidden = true;
  festBox.hidden = false;
  festText.textContent = '';
  if (kind === 'intro') {
    dark.hidden = false;
    introTick(0);
    return;
  }
  syncStory();
  sparkle(b.x, 90, b.y + 10, '#ffe08a', 120, 2.6);
  sfx.big();
  sfx.hybrid();
  save(true);
}

function endFest() {
  if (!fest) return;
  for (const q of fest.l) world.splice(world.indexOf(q.n), 1);
  const { first, kind } = fest;
  fest = null;
  dark.hidden = true;
  mode = 'play';
  festBox.hidden = true;
  $('hud').hidden = false;
  hudKey = '';
  keys = {};
  fingers.clear();
  for (const o of S.objs) if (o.k === 'home' || o.k === 'stall') settleNode(o);
  for (const w of NEWER) if (spotOf(w)) settleNode(spotOf(w));
  if (gladeAt('turtle')) settleNode(gladeAt('turtle'));
  if (kind === 'gift') S.lan = 100;
  if (kind === 'market') {
    say('Dawdle has parked. He brings new parcels every night.');
    msgT = 6;
  }
  if (kind === 'nightmarket') {
    say('The Night Market is open! Dawdle brings more parcels now, and Silk has a bigger board.');
    msgT = 7;
  }
  if (kind === 'launch') {
    say('The Drowsy Duck is ready! Hop in at the Boathouse, or at any landing with a green light.');
    msgT = 7;
  }
  if (kind === 'mill') {
    bram2.p = [MILLAT.x + 20, 0, MILLAT.y + 62];
    say('The Bakehouse is open! +' + MILL.gift + ' Glow Dust. Bramble’s treats last longer now.');
    msgT = 7;
  }
  if (kind === 'road') {
    say(
      'Your lantern refills on the road now. +' + ROAD.gift + ' Glow Dust. Try walking all of it in one go!',
    );
    msgT = 8;
  }
  if (kind === 'bake') {
    say('Delicious! Bramble now bakes the Full-Moon Tart for you, any time you like.');
    msgT = 6;
    sideDraw(0);
  }
  if (kind === 'gate') {
    say(
      'Each night, the gate will point to something small. Stand close, and see which way the light falls.',
    );
    msgT = 8;
  }
  cat.r[1] = ang(HOME);
  owl.r = [0, 0, 0];
  pushOut(S);
  if (first) {
    say('The Great Lantern is lit! +' + STORY[3].gift + ' Glow Dust. Thank you for playing the story.');
    msgT = 7;
    panel('ending');
  }
  if (kind === 'intro') {
    $('hud').hidden = true;
    proTail.hidden = true;
  }
  save();
}

/* ===== The opening scene: why it is always night, and why light matters ===== */
const dark = el('div'); // the darkness around the picture

dark.id = 'dark';
dark.hidden = true;
$('shade').after(dark);

// a dark sky with a few stars, and then the clearing opens up around her
function introTick() {
  const k = clamp((fest.t - 13) / 3.4, 0, 1),
    e = k * k * (3 - 2 * k);
  dark.style.setProperty('--d', '1');
  dark.style.setProperty('--r', (e * 150).toFixed(1) + '%');
  dark.style.setProperty('--s', clamp((14.5 - fest.t) / 2, 0, 1).toFixed(2));
  cam.x = S.x;
  cam.y = S.y - 20;
  fest.zoom = 2;
}

/* ===== The clearing in the mist: how a new garden begins =====
   Luna wakes in a small circle of light. Each thing she learns pushes the mist back a little. S.pro is 1 once she has left it.
   pro: s which part, t seconds in it, R how far the mist is (to: how far it is going), fx and fy: the middle of the circle,
   pip: where he is heading, say: the lines still to come, beds and seed: what is only here for now */
let pro = null;

const PRO_R = 1.12, // the mist is a little wider than it is deep on the screen
  byTouch = matchMedia('(pointer: coarse)').matches,
  proWords = (t) =>
    t
      .replace(
        '{move}',
        byTouch ? 'Tap on the grass next to me.' : 'Use W, A, S and D, or click on the grass next to me.',
      )
      .replace(/(^|[.!?] )?\{act\}/, (_, a) =>
        a ? a + (byTouch ? 'Tap it' : 'Press E or click') : byTouch ? 'tap it' : 'press E or click it',
      ),
  proBox = el('div', 'fest probox'),
  proName = el('b', '', 'Pip'),
  proText = el('p'),
  proSkipB = pill('Skip to Garden', () => proEnd(true), 'small'),
  proNote = el('small', '', 'Already know the ropes?'),
  proTail = el('div', 'protail');

proTail.append(proNote, proSkipB);
proText.setAttribute('aria-live', 'polite');
proBox.append(proName, proText, proTail);
proBox.hidden = true;
document.body.append(proBox);

// how far Luna, or a light, is on the way from the clearing to the Great Lantern
const WAYL = TRAILW.at(-1).l,
  wayOf = (x, y) => (edgeD(x, y) < 0.97 ? WAYL + Math.max(0, x - TRAILW.at(-1).x) : woodNear(x, y).l),
  wayAt = (l) => TRAILW.find((q) => q.l >= l) || TRAILW.at(-1);

// small lights along the way out, and glowing grass around the clearing.
// The lights wake up ahead of Luna, go out behind her, and are gone once she has left. Only the grass stays
const PATHL = [
    ...[250, 400, 560, 720, 880, 1040, 1190, 1330].map((l, i) => {
      const j = Math.max(1, TRAILW.indexOf(wayAt(l))),
        [p, q] = [TRAILW[j - 1], TRAILW[j]],
        d = Math.hypot(q.x - p.x, q.y - p.y),
        k = (i % 2 ? 1 : -1) * (q.h - 16);
      return [q.x - ((q.y - p.y) / d) * k, q.y + ((q.x - p.x) / d) * k];
    }),
    [-610, 860],
    [-470, 800],
    [-330, 680],
    [-200, 650],
  ].map(([x, y], i) => (i < 8 ? still('pathlight', x, y) : still('pathlight', growX(x), growY(y)))),
  PATHW = PATHL.map((n) => wayOf(n.p[0], n.p[2])),
  TUFTS = [...Array(9)].map((_, i) => {
    const a = i * 2.399 + 0.4,
      q = 96 + ((i * 37) % 58);
    return still(
      'glowtuft',
      CLEAR.x + Math.cos(a) * q * 1.15,
      CLEAR.y + Math.sin(a) * q,
      i,
      0.8 + (i % 3) * 0.16,
    );
  }),
  proSeed = mk.firstseed();

for (const n of PATHL) n.still = false;
proSeed.on = false;
world.push(proSeed);

// anything Luna has built comes first: a light or some grass in its way is put aside
function syncClearing() {
  const free = (n, q) =>
    !things().some((o) => {
      const f = foot(o);
      return Math.hypot(f.x - n.p[0], f.y - n.p[2]) < Math.max(f.w, f.d) + q;
    });
  PATHL.forEach((n, i) => {
    n.on = !!pro && pro.s > 7 && free(n, 8);
    n.lit.on = !!pro && pro.lit > i && pro.past <= i;
    n.cold.on = !n.lit.on;
    if (n.on && n.lit.on) lamps.push([n.p[0], 22, n.p[2] + 6, 130, LAMP, 0.6]);
  });
}

// The hidden wood is only there while Luna is. From the meadow there is nothing to see but mist
let woodK = 0; // how far the mist has opened around her, from 0 to 1

function woodTick(dt) {
  const on = mode !== 'title' && inWood(S),
    ff = nodes.get(gladeAt('firstflower'));
  woodK = on ? clamp((edgeD(S.x, S.y) - 1) / 0.12, 0, 1) : 0;
  if (on !== WOODS.on) {
    WOODS.on = on;
    for (const n of WOODS) n.on = on;
  }
  for (const n of TUFTS) n.on = on && (!pro || pro.s > 4);
  // whatever stands over Luna, or between her and the camera, fades away
  const L = Math.hypot(eye[0] - cam.x, eye[2] - cam.y) || 1,
    q = (eye[0] - cam.x) / L,
    c = (eye[2] - cam.y) / L;
  for (const n of HIDERS) {
    const x = n.p[0] - S.x,
      y = n.p[2] - S.y,
      side = Math.abs(x * c - y * q),
      near = x * q + y * c,
      to = on && !allSolid() && side < 100 && near > -45 && near < 235 ? 0 : 1;
    if ((n.f ?? 1) === to) continue;
    if (!n.l1) {
      n.l1 = [];
      const go = (m) => {
        if (m.g) n.l1.push([m.g, m.g.a]);
        m.k.forEach(go);
      };
      go(n);
    }
    const f = n.f ?? 1;
    n.f = Math.abs(to - f) < 0.02 ? to : f + (to - f) * Math.min(1, dt * 9);
    for (const [g, a] of n.l1) g.a = a * n.f;
    n.cache = null;
  }
  if (ff) ff.on = on;
  if (on && !pro)
    for (const m of WMIST)
      spr(
        m[0] + Math.sin(T * 0.13 + m[2]) * 46,
        30,
        m[1] + Math.cos(T * 0.1 + m[2] * 1.7) * 24,
        330,
        0.42,
        0.5,
        0.72,
        (0.1 * woodK) / Math.max(0.3, set.glow),
      );
}

const proHide = (x, y) =>
  pro && mode !== 'title' && Math.hypot((x - pro.fx) / PRO_R, y - pro.fy) > pro.R * 1.05;

// the First Flower. It always stands in the middle of the clearing, wherever an older garden kept it
function addFirst(g) {
  if (!g.pro) return;
  g.objs = g.objs.filter((o) => o.k !== 'firstflower');
  g.objs.push({ k: 'firstflower', x: CLEAR.x, y: CLEAR.y, rot: 0 });
}

function proStart() {
  pro = {
    s: 0,
    t: 0,
    R: 66,
    to: 66,
    fx: CLEAR.x,
    fy: CLEAR.y,
    pip: null,
    say: [],
    beds: [],
    lit: 0, // how many lights have woken up, and how many are out again
    past: 0,
    done: 0,
    moved: 0,
  };
  S.x = CLEAR.x;
  S.y = CLEAR.y;
  S.lan = 26;
  face = 0.3;
  cam.x = S.x;
  cam.y = S.y - 20;
  zoom = 2;
  fly.x = CLEAR.x + 420;
  fly.y = CLEAR.y - 160;
  relightAll();
}

const relightAll = () => {
  refresh();
  storyT = 1e9; // the story waits until she is out
};

/* Pip shines while he talks. pipTill: until when he is speaking, pipGlow: how bright he is just now, from 0 to 1 */
let pipTill = 0,
  pipGlow = 0,
  pipTip = '';

const pipSays = (t) => (pipTill = T + 0.8 + t.length * 0.05);

function pipTick(dt) {
  if (tipT <= 0) pipTip = '';
  else if (tip !== pipTip) {
    pipTip = tip;
    pipSays(tip);
  }
  const on = T < pipTill || (open && talkS?.who === 'fly' && talkS.n < talkS.line.length);
  pipGlow += ((on ? 1 : 0) - pipGlow) * Math.min(1, dt * (on ? 9 : 3));
  // a soft flutter, like somebody chattering
  const k = pipGlow * (0.74 + 0.16 * Math.sin(T * 11) + 0.1 * Math.sin(T * 17.3));
  fly3.bulb.forEach((q, i) => (q.g.e = fly3.rest[i] * (1 + 0.55 * k)));
  fly3.halo.glow[0] = 46 + 40 * k;
  fly3.halo.glow[2] = 0.6 + 0.5 * k;
  const z = 1 + 0.07 * k;
  fly3.tail.s = [z, z, z];
  return k;
}

let proLow = 0.12; // how far the picture moves up, so that Pip's words never cover the clearing

function proSay(t) {
  proText.textContent = proWords(t);
  proBox.hidden = false;
  proBox.classList.remove('new');
  void proBox.offsetWidth;
  proBox.classList.add('new');
  proLow = vh < 480 ? 0.1 : clamp((proBox.offsetHeight + 24) / vh, 0.12, 0.42);
  pro.wait = 1.6 + t.split(' ').length * 0.27;
  sfx.talk(CAST.fly.p);
  pipSays(t);
}

function proGo(s) {
  pro.s = s;
  pro.t = 0;
  refresh();
}

function proBed(x, y) {
  const p = { x, y, rot: 0, z: 0, c: 0, s: 0, t: 0 };
  S.plots.push(p);
  pro.beds.push(p);
  settleNode(p);
  return p;
}

// E, Space or a tap: pick or plant the bed beside her, or hear the next line
function proAct(b) {
  const near = (p) => Math.hypot(p.x - S.x, p.y - S.y) < 78;
  if (pro.s === 1) {
    if (pro.t > 0.6) pro.wait = 0;
    return;
  }
  const p =
    b && near(b)
      ? b
      : pro.beds
          .filter(near)
          .sort((a, c) => Math.hypot(a.x - S.x, a.y - S.y) - Math.hypot(c.x - S.x, c.y - S.y))[0];
  if (!p) return;
  if (pro.s === 3 && !p.s) {
    Object.assign(p, { s: 1, t: 0 });
    proSeed.on = false;
    sparkle(p.x, 14, p.y, '#c9b8ff', 16, 0.8);
    sfx.plant(0);
    hop = 1;
    proSay(PRO_SAY.grow);
    proGo(4);
  } else if ((pro.s === 5 || pro.s === 6) && ripe(p)) {
    p.s = 0;
    p.t = 0;
    S.dust += 2;
    hop = 1;
    pop(p.x, 70, p.y, '+2 Glow Dust', '#ffe7a8');
    sparkle(p.x, 26, p.y, '#cfdcff', 60, 1.6);
    sfx.big();
    if (++pro.done < 2) {
      proSay(PRO_SAY.second);
      pro.s = 6;
    } else {
      proSay(PRO_SAY.keep);
      proGo(7);
    }
  }
}

function proTap(e) {
  if (pro.s === 1) {
    proAct();
    return;
  }
  const q = ground(e.clientX, e.clientY);
  if (!q || (pro.s < 1 && pro.t < 1)) return;
  const b = pro.beds.find((p) => Math.abs(p.x - q.x) < 58 && Math.abs(p.y - q.y) < 52);
  goal = b ? { x: b.x, y: b.y + 40, b } : { x: q.x, y: q.y };
  mark = { x: b ? b.x : q.x, y: b ? b.y : q.y, t: T };
}

// the whole game stands still while Luna is here. Only this runs
function proTick(dt) {
  T += dt;
  const v = pro,
    near = (x, y, q) => Math.hypot(x - S.x, y - S.y) < q;
  v.t += dt;
  v.wait = Math.max(0, (v.wait || 0) - dt);
  hop = Math.max(0, hop - dt * 3.5);
  if (msgT > 0 && (msgT -= dt) <= 0) $('msg').classList.remove('on');
  // --- walking ---
  const w = turned(!!keys.KeyD - !!keys.KeyA, !!keys.KeyS - !!keys.KeyW);
  let dx = w.x,
    dy = w.y,
    left = 1e9;
  if (dx || dy) goal = null;
  else if (goal) {
    if (!goal.way) goal.way = v.s > 7 ? route(S, goal) : [goal];
    const q = goal.way[0] || goal;
    left = Math.hypot(q.x - S.x, q.y - S.y);
    if (left < 7) {
      if (goal.way.length > 1) goal.way.shift();
      else {
        const b = goal.b;
        goal = null;
        if (b) proAct(b);
      }
    } else {
      dx = (q.x - S.x) / left;
      dy = (q.y - S.y) / left;
    }
  }
  const l = Math.hypot(dx, dy);
  if (l > 1e-6) {
    const st = Math.min(left, 190 * dt) / l,
      ox = S.x,
      oy = S.y;
    S.x += dx * st;
    S.y += dy * st;
    pushOut(S);
    // the edge of the mist is soft: she is turned back gently
    if (v.s < 8) {
      const ex = (S.x - v.fx) / PRO_R,
        ey = S.y - v.fy,
        q = Math.hypot(ex, ey),
        max = v.R - 22;
      if (q > max) {
        S.x = v.fx + (ex / q) * max * PRO_R;
        S.y = v.fy + (ey / q) * max;
        if (Math.random() < 0.3) sparkle(S.x, 30, S.y, '#a9b8d8', 2, 0.4);
      }
    }
    if (goal && Math.hypot(S.x - ox, S.y - oy) < st * 0.2 && (goal.stuck = (goal.stuck || 0) + dt) > 0.4) {
      const b = goal.b;
      goal = null;
      if (b) proAct(b);
    }
    v.moved += dt;
    walk += dt * 9;
    const n = Math.floor(walk / Math.PI);
    if (n !== stepN) {
      stepN = n;
      sfx.step();
    }
    const a = Math.atan2(dx, dy) - face;
    face += Math.atan2(Math.sin(a), Math.cos(a)) * Math.min(1, dt * 12);
    const z = trail[trail.length - 1];
    if (!z || Math.hypot(z.x - S.x, z.y - S.y) > 13) trail.push({ x: S.x, y: S.y, a: 1 });
  } else if (goal === null) face += (0 - face) * Math.min(1, dt * 0.8);
  luna.moving = l > 0;
  // --- Pip ---
  const p = v.pip || { x: S.x + 60, y: S.y - 30 },
    k = 1 - Math.pow(v.s === 1 && v.t < 3 ? 0.2 : 0.1, dt);
  if (v.s > 0) {
    const loop = v.s === 1 && v.t > 1.3 && v.t < 2.9 ? 46 : 0, // a happy little loop
      a = (v.t - 1.3) * 7.8;
    fly.x += (p.x + Math.cos(T * 1.3) * 9 + Math.sin(a) * loop - fly.x) * (loop ? Math.min(1, dt * 9) : k);
    fly.y += (p.y + Math.sin(T * 1.1) * 8 - Math.cos(a) * loop - fly.y) * (loop ? Math.min(1, dt * 9) : k);
  }
  // --- the mist ---
  v.R += (v.to - v.R) * Math.min(1, dt * 1.5);
  if (v.s > 7) {
    v.fx += (S.x - v.fx) * Math.min(1, dt * 1.6);
    v.fy += (S.y - 20 - v.fy) * Math.min(1, dt * 1.6);
  }
  // her light is low until the first flower blooms
  S.lan += ((v.s > 4 ? 100 : 26) - S.lan) * Math.min(1, dt * 1.6);
  // --- what happens ---
  const [b1, b2] = v.beds;
  if (v.s === 0 && v.t > (v.moved > 0.5 ? 3 : 4.5)) {
    v.say = [...PRO_SAY.hello];
    v.to = 100;
    v.pip = { x: CLEAR.x + 52, y: CLEAR.y - 34 };
    sfx.chime();
    proGo(1);
    v.wait = 1.5;
  } else if (v.s === 1 && !v.wait) {
    if (v.say.length) {
      proSay(v.say.shift());
      if (v.say.length === 2) proTail.hidden = false;
    } else {
      v.to = 150;
      v.pip = { x: CLEAR.x + 104, y: CLEAR.y + 4 };
      proSay(PRO_SAY.move);
      proGo(2);
    }
  } else if (v.s === 2 && near(CLEAR.x + 104, CLEAR.y + 10, 50)) {
    v.to = 200;
    sfx.jingle();
    proBed(CLEAR.x, CLEAR.y);
    proSeed.p = [CLEAR.x + 62, 0, CLEAR.y + 26];
    proSeed.on = true;
    v.pip = { x: CLEAR.x + 78, y: CLEAR.y - 40 };
    pushOut(S);
    sparkle(CLEAR.x, 20, CLEAR.y, '#cfdcff', 40, 1.4);
    proSay(PRO_SAY.seed);
    proGo(3);
  } else if (v.s === 3) {
    proSeed.p[1] = Math.sin(T * 2.4) * 2.4 + 2;
  } else if (v.s === 4) {
    // the light of her lantern is what makes it grow
    b1.t = Math.min(CROPS[0].time, b1.t + (dt * CROPS[0].time) / (near(b1.x, b1.y, 110) ? 6.5 : 20));
    if (Math.random() < dt * 7 && near(b1.x, b1.y, 110))
      sparkle(S.x + (b1.x - S.x) * Math.random(), 34, S.y + (b1.y - S.y) * Math.random(), '#ffd98a', 1, 0.3);
    if (!b2 && b1.t > CROPS[0].time * 0.45) {
      v.to = 240;
      const q = proBed(CLEAR.x - 126, CLEAR.y + 18);
      Object.assign(q, { s: 1, t: CROPS[0].time * 0.4 });
      pushOut(S);
    }
    if (ripe(b1)) {
      sparkle(b1.x, 30, b1.y, '#e6ecff', 110, 2.2);
      sfx.hybrid();
      v.to = 265;
      proSay(PRO_SAY.bloom);
      proGo(5);
    }
  } else if (v.s === 5 && v.t > 1.6 && b2 && !v.woke) {
    v.woke = 1;
    b2.t = CROPS[0].time;
    sparkle(b2.x, 30, b2.y, '#e6ecff', 50, 1.6);
    sfx.chime();
  } else if (v.s === 7) {
    v.pip = { x: CLEAR.x + 30, y: CLEAR.y - 40 };
    if (v.t > 1.5 && !v.kept) {
      v.kept = 1;
      dropBeds();
      S.pro = 1;
      addFirst(S);
      S.pro = 0;
      const o = gladeAt('firstflower');
      settleNode(o);
      refresh();
      pushOut(S);
      sparkle(o.x, 30, o.y, '#e6ecff', 70, 1.6);
      sfx.jingle();
    }
    if (v.t > 4.6) {
      proSay(PRO_SAY.path);
      proGo(8);
      sfx.chime();
    }
  } else if (v.s === 8) {
    // the way out: the little lights wake up one by one, just ahead of her
    const me = wayOf(S.x, S.y),
      n = PATHW.filter((l) => l < me + 230).length,
      out = PATHW.filter((l) => l < me - 130).length;
    if (n > v.lit) {
      v.lit++;
      const q = PATHL[v.lit - 1];
      if (q.on) sparkle(q.p[0], 22, q.p[2], '#ffd98a', 16, 0.8);
      bell(note(4 + v.lit), 0.09, 0);
      refresh();
    }
    if (out > v.past) {
      v.past = out;
      refresh();
    }
    // Pip flies a little way ahead
    const g1 = beaconAt();
    if (me < WAYL) v.pip = wayAt(me + 130);
    else {
      const x = g1.x + 34 - S.x,
        y = g1.y + 60 - S.y,
        d = Math.hypot(x, y) || 1,
        k = Math.min(1, 140 / d);
      v.pip = { x: S.x + x * k, y: S.y + y * k };
    }
    if (near(g1.x, g1.y + 50, 92)) {
      v.to = 330;
      proSay(PRO_SAY.lantern);
      proGo(9);
    }
  } else if (v.s === 9 && v.t > 1 && !v.wait) {
    proSay(PRO_SAY.end);
    v.to = 1500;
    sfx.hybrid();
    proGo(10);
  } else if (v.s === 10 && v.t > 1 && !v.wait) proEnd();
}

function dropBeds() {
  for (const p of pro.beds) dropNode(p);
  S.plots = S.plots.filter((p) => !pro.beds.includes(p));
  pro.beds = [];
}

function proEnd(skipped) {
  if (!pro) return;
  dropBeds();
  S.pro = 1;
  addFirst(S);
  settleNode(gladeAt('firstflower'));
  if (skipped) {
    S.x = 300;
    S.y = 430;
    cam.x = S.x;
    cam.y = S.y - 40;
    fly.x = S.x - 60;
    fly.y = S.y;
    trail = [];
    zoom = set.zoom;
  }
  pro = null;
  goal = null;
  keys = {};
  S.lan = 100;
  proSeed.on = false;
  proBox.hidden = true;
  refresh();
  pushOut(S);
  $('hud').hidden = false;
  hudKey = '';
  const q = $('veil');
  q.classList.remove('go');
  void q.offsetWidth;
  q.classList.add('go');
  $('vname').textContent = ZONES[0].n;
  storyT = 1.6;
  tip = '';
  tipT = 0;
  save(true);
}

// the wall of mist around her, drawn as soft banks of light
function drawPro() {
  if (!pro || mode === 'title') return;
  const v = pro,
    g1 = Math.max(0.35, set.glow),
    fade = clamp((900 - v.R) / 500, 0, 1);
  for (let j = 0; j < 3; j++) {
    const R = v.R * (1.06 + j * 0.24) + 26 + j * 26,
      n = Math.round(12 + R / 24);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + j * 0.4 + Math.sin(T * 0.1 + j) * 0.12;
      spr(
        v.fx + Math.cos(a) * R * PRO_R + Math.sin(T * 0.4 + i * 1.7) * 10,
        24 + j * 14 + Math.sin(T * 0.5 + i * 2.1) * 8,
        v.fy + Math.sin(a) * R,
        120 + j * 60 + 16 * Math.sin(T * 0.4 + i * 1.3),
        0.42,
        0.5,
        0.7,
        (fade * clamp(v.R / 900, 0.06, 0.2) * (1 + 0.2 * Math.sin(T * 0.6 + i * 2.7))) / g1,
      );
    }
  }
}

// a label by the bed, and an arrow over the place to go
function proOverlay() {
  const v = pro,
    arrow = (x, h, y) => {
      const q = scr(x, h, y);
      spotArrow(q.x, q.y);
    };
  if (v.s === 2) arrow(CLEAR.x + 104, 60, CLEAR.y + 10);
  if (v.s === 3) arrow(CLEAR.x, 60, CLEAR.y);
  if (v.s === 5 || v.s === 6)
    for (const p of v.beds)
      if (ripe(p)) {
        arrow(p.x, 92, p.y);
        break;
      }
  if (v.s === 8) arrow(fly.x, 140, fly.y + 26);
  const p = v.beds.find(
    (q) => Math.hypot(q.x - S.x, q.y - S.y) < 78 && ((v.s === 3 && !q.s) || (v.s > 4 && ripe(q))),
  );
  if (p) {
    const q = scr(p.x, 0, p.y + 46);
    label((byTouch ? 'Tap: ' : 'E: ') + (p.s ? 'pick the Moonflower' : 'plant the seed'), q.x, q.y);
  }
}

function firstPage(b) {
  const bar = el('div', 'bar2');
  b.append(
    el('h2', 'jh', 'The First Flower'),
    el(
      'p',
      'sub',
      'This is where Luna woke up. Pip planted the first flower that she grew, and it has never stopped glowing.',
    ),
    el(
      'p',
      'bram',
      [
        'Pip: You know, I don’t remember how I got here either. I only remember that it was dark, and then it wasn’t.',
        'Pip: I come here sometimes, when you are asleep. It is quiet.',
        'Pip: Do you think that it gets lonely? No. It has us.',
      ][phaseNo() % 3],
    ),
  );
  bar.append(pill('Goodbye', close, 'small'));
  b.append(bar);
}

/* ===== Pip's tips: one at a time, once each, and never while something is open ===== */
function teachTick() {
  if (!S.told) {
    // a garden from before the tips existed already knows about everything it has
    S.told = TIPS.filter((q) => q.on()).map((q) => q.id);
    return;
  }
  if (open || tipT > 0 || mode !== 'play' || fishing) return;
  const q = TIPS.find((q) => !S.told.includes(q.id) && q.on());
  if (!q) return;
  S.told.push(q.id);
  if (set.tips === false) return;
  tip = q.t;
  tipT = 8;
  sfx.talk(CAST.fly.p);
  sparkle(fly3.p[0], fly3.p[1], fly3.p[2], '#ffe08a', 16, 0.8);
}

function tipsPage(b) {
  const l = TIPS.filter((q) => S.told?.includes(q.id));
  b.append(
    el(
      'p',
      'sub',
      l.length
        ? 'Everything that Pip has told you so far. You can turn his tips off in Settings.'
        : 'Pip has not told you anything yet. He will!',
    ),
  );
  for (const q of l) {
    const d = el('div', 'letter');
    d.append(el('b', '', q.n), el('p', '', q.t));
    b.append(d);
  }
}

function festTick(dt) {
  const f = fest;
  f.t += dt;
  const b = f.b;
  if (f.kind === 'intro') introTick();
  else festMove(f, b, dt);
  while (f.i + 1 < f.script.length && f.t > f.script[f.i + 1][0]) {
    f.i++;
    const [, who, line] = f.script[f.i];
    festText.innerHTML = '';
    if (who) festText.append(el('b', '', VOICES[who].n));
    festText.append(line);
    if (who === 'fly') pipSays(line);
    who ? sfx.talk(VOICES[who].p) : f.kind === 'intro' ? sfx.chime() : sfx.big();
  }
  if (f.t > f.len) endFest();
}

function festMove(f, b, dt) {
  if (f.kind === 'road') {
    roadPan(f);
    b = f.b;
  }
  if (f.kind === 'marsh') crew.marsh.p = [b.x + 146, 0, b.y + 44];
  const peb = (f.kind === 'gift' || f.kind === 'festival') && nodes.get(gladeAt('turtle'));
  if (peb) peb.p = [b.x + 8, 0, b.y + 172]; // he set off in good time
  if (f.kind === 'gift') {
    // her light goes into the Great Lantern, and then comes back from everyone
    f.shine = clamp((f.t - 1) / 5, 0, 1) * 0.3 + clamp((f.t - 40) / 6, 0, 1) * 0.3;
    const from = { 18: owl.p, 24: cat.p, 30: crew.silk.p, 36: [fly.x, 40, fly.y] };
    S.lan = f.t < 18 ? 0 : clamp((f.t - 18) * 4.2, 0, 100);
    for (const k in from)
      if (f.t > +k && f.t < +k + 3.4 && Math.random() < dt * 26) {
        const u = Math.random();
        sparkle(
          from[k][0] + (S.x - from[k][0]) * u,
          44 + Math.sin(u * 3) * 22,
          from[k][2] + (S.y - from[k][2]) * u,
          '#ffd98a',
          3,
          0.5,
        );
      }
  }
  if (f.kind === 'mill') {
    bram2.p = [b.x + 30, 0, b.y - 6];
    bram2.r[1] = -0.1;
  }
  const mkt = ['market', 'nightmarket', 'mill', 'launch'].includes(f.kind); // there is a river on one side
  if (f.kind !== 'marsh' && f.kind !== 'meadow') {
    crew.silk.p = [b.x + (mkt ? 104 : 146), 0, b.y + (mkt ? 26 : 44)];
    crew.marsh.p = [b.x - (mkt ? 116 : 142), 0, b.y + 40];
  }
  // Hoots and Nimbus come down to watch
  owl.p = [b.x - 72, Math.abs(Math.sin(f.t * 2.4)) * 5, b.y + 62];
  cat.p = [b.x + 84, 0, b.y + 68];
  cat.r[1] = -0.25;
  fly.x += (b.x + Math.cos(f.t * 0.9) * 92 - fly.x) * Math.min(1, dt * 3);
  fly.y += (b.y + 66 + Math.sin(f.t * 0.9) * 26 - fly.y) * Math.min(1, dt * 3);
  if (f.t % 2.4 < dt) hop = 1;
  hop = Math.max(0, hop - dt * 2.6);
  for (const q of f.l) {
    const a = f.t - q.t;
    q.n.on = a > 0 && a < 13;
    if (!q.n.on) continue;
    const k = Math.min(1, a * 0.9) * clamp((13 - a) / 2, 0, 1);
    q.n.s = [k, k, k];
    q.n.p = [q.x + Math.sin(a * 0.7 + q.x) * 18, 12 + a * 24 + a * a * 0.9, q.z + a * 5];
    q.n.r = [0, a * 0.3, Math.sin(a * 1.2 + q.z) * 0.1];
  }
  if (Math.random() < dt * 1.4)
    sparkle(
      b.x + rnd(-260, 260),
      rnd(120, 220),
      b.y + rnd(-120, 120),
      pick(['#ffe08a', '#ffb0d2', '#9dffd9', '#a9c8ff']),
      34,
      1.5,
    );
}

// --- drawing the mist: soft banks of light that drift, thickest at the wall ---
const fogA = [0, 1, 1];

function drawFog(cm, dt) {
  const g = Math.max(0.35, set.glow),
    C1 = [null, [0.4, 0.53, 0.66], [0.5, 0.45, 0.7]],
    hx = cm.hx * 1.7 + 260,
    // the patch of ground in view, as a box around its four turned corners
    far = cm.hy * 2.5 * clamp(Math.sin(PITCH0) / Math.sin(camPitch), 1, 1.6) + 160,
    near = cm.hy * 1.7 + 160,
    box = [turned(-hx, -far), turned(hx, -far), turned(-hx, near), turned(hx, near)],
    x0 = cam.x + Math.min(...box.map((q) => q.x)),
    x1 = cam.x + Math.max(...box.map((q) => q.x)),
    y0 = cam.y + Math.min(...box.map((q) => q.y)),
    y1 = cam.y + Math.max(...box.map((q) => q.y));
  for (const z of [1, 2]) fogA[z] += ((zoneOpen(z) ? 0 : 1) - fogA[z]) * Math.min(1, dt * 0.9);
  const S1 = 74 * Math.max(1, cm.far * 0.8);
  for (const z of [1, 2]) {
    const k = fogA[z] * (z === 2 ? 1 - fogA[1] : 1);
    if (k < 0.02) continue;
    const c = C1[z],
      away = (1 - fogA[z]) * 190;
    // the wall
    for (let r = 0; r < 3; r++)
      for (let i = Math.floor(y0 / S1); i <= y1 / S1; i++) {
        const y = (i + r / 3) * S1,
          x = fogX(z, y) + 62 + r * 66 + away + Math.sin(T * 0.33 + i * 1.7 + r * 2) * 20;
        if (x < x0 || x > x1) continue;
        spr(
          x,
          30 + r * 16 + Math.sin(T * 0.5 + i * 2.1 + r) * 9,
          y + Math.sin(T * 0.21 + i + r * 3) * 26,
          215 + r * 60 + 26 * Math.sin(T * 0.4 + i * 1.3),
          c[0],
          c[1],
          c[2],
          (k * (0.4 + 0.08 * Math.sin(T * 0.6 + i * 2.7 + r))) / g,
        );
      }
    // the hidden land behind it
    const D = 210 * Math.max(1, cm.far * 0.9);
    for (let i = Math.floor(x0 / D); i <= x1 / D; i++)
      for (let j = Math.floor(y0 / D); j <= y1 / D; j++) {
        const x = (i + hz(i + 90, j + 90) * 0.7) * D + Math.sin(T * 0.17 + j) * 30,
          y = (j + hz(j + 70, i + 50) * 0.7) * D;
        if (x < fogX(z, y) + 190 || edgeD(x, y) > 1.15) continue;
        spr(
          x + away,
          46,
          y,
          D * 2.35,
          c[0],
          c[1],
          c[2],
          (k * 0.62 * (0.85 + 0.15 * Math.sin(T * 0.4 + i + j * 2))) / g,
        );
      }
  }
}

// light from the Beacon once it is lit, and at the festival
function drawBeacon(L, glow) {
  const b = beaconAt(),
    lit = S.beacon[2] || S.fest;
  L.push([
    b.x,
    lit ? 104 : 60,
    b.y + 40,
    lit ? (S.fest ? 420 : 280) : 120 + S.act * 26 + (fest?.shine || 0) * 260,
    [1, 0.74, 0.4],
    (lit ? 0.8 : 0.45) * (0.4 + 0.6 * glow),
  ]);
  for (const z of [1, 2])
    if (zoneOpen(z)) L.push([WAY[z].x, 50, WAY[z].y + 14, 170, [1, 0.72, 0.4], 0.7 * glow]);
  const blaze = fest?.shine || 0; // the old light of the Great Lantern, in the opening scene
  if (blaze > 0.02) {
    spr(b.x, 70, b.y + 20, 520, 1, 0.76, 0.4, 0.55 * blaze);
    spr(b.x, 60, b.y + 24, 150, 1, 0.92, 0.7, 0.9 * blaze);
  }
  if (!S.fest && blaze < 0.02) return;
  const k = blaze ? blaze * 1.6 : fest ? Math.min(1, fest.t / 2.5) : 0.4;
  for (let i = 0; i < 12; i++)
    spr(
      b.x,
      110 + i * 34,
      b.y - i * 3,
      (100 + i * 13) * (0.9 + 0.1 * Math.sin(T * 2 + i)),
      1,
      0.8,
      0.45,
      0.2 * k * (1 - i / 13),
    );
  // a few small lanterns always drift up from it
  for (let i = 0; i < 5; i++) {
    const a = (T * 0.045 + i / 5) % 1;
    spr(
      b.x + Math.sin(i * 2.4 + a * 3) * (40 + a * 60),
      60 + a * 300,
      b.y + Math.cos(i * 2.4) * 40,
      24,
      1,
      0.7,
      0.32,
      1.1 * Math.sin(Math.PI * a),
    );
  }
}

/* ===== Spirit Critters: Dew-Frogs, Pebble-Beetles, Moth-Sprites and the Harvest Chest ===== */
// A home is an ordinary object in S.objs, so its place and kind are saved with everything else.
// The critter itself is only remembered while you play. It always starts at its own door.
const crit = new Map();

const homes = (k) => S.objs.filter((o) => (k ? o.k === k : CRITTERS[o.k])),
  chestAt = () => S.objs.find((o) => o.k === 'chest'),
  inReach = (o, p) => Math.hypot(p.x - o.x, p.y - o.y) <= KIND[o.k].rad,
  bedsNear = (o) => S.plots.filter((p) => inReach(o, p) && !fogged(p.x, p.y)),
  homeRoom = (k) => homes(k).length + (S.store[k] || 0) < MAXHOMES;

// worked out again whenever anything moves: which beds are misted, and which have a moth nearby
let misted = new Set(),
  mothed = new Set();

function syncCritters() {
  misted = new Set(homes('frogHome').flatMap(bedsNear));
  mothed = new Set(homes('mothHome').flatMap(bedsNear));
  for (const [o, c] of crit)
    if (!S.objs.includes(o)) {
      world.splice(world.indexOf(c.n), 1);
      crit.delete(o);
    }
  for (const o of homes()) {
    const d = at(o, 0, 36);
    let c = crit.get(o);
    if (!c) {
      c = {
        n: mk[CRITTERS[o.k].what](),
        x: d.x,
        y: d.y,
        f: 0,
        t: rnd(0.5, 3),
        hop: 0,
        a: rnd(0, TAU),
        hx: 0,
        hy: 0,
      };
      crit.set(o, c);
      world.push(c.n);
    }
    // the home has moved, so the critter comes along
    if (c.hx !== o.x || c.hy !== o.y) {
      Object.assign(c, { x: d.x, y: d.y, hx: o.x, hy: o.y, to: null, bed: null, load: 0 });
    }
  }
}

// the first beetle brings the Harvest Chest with it
function addChest(g, o) {
  if (g.objs.some((q) => q.k === 'chest')) return;
  g.objs.push(freeSpot(g, 'chest', o.x + 85, o.y + 10, (q) => !wallAt(q.x + 40, q.y, g)));
}

const beetleBed = (o, c) => {
  const taken = [...crit.values()].map((q) => q !== c && q.bed);
  return bedsNear(o)
    .filter((p) => p.s && p.t >= CROPS[p.c].time + CRITTERS.beetleHome.wait && !taken.includes(p))
    .sort((a, b) => Math.hypot(a.x - c.x, a.y - c.y) - Math.hypot(b.x - c.x, b.y - c.y))[0];
};

// moves every critter. work is false when time stands still, such as in Build Mode or a photo
function critterTick(dt, work) {
  for (const [o, c] of crit) {
    c.hop = Math.max(0, c.hop - dt * 2.2);
    c.t -= dt;
    if (o.k === 'frogHome') {
      if (c.t <= 0) {
        c.t = rnd(2.6, 4.4);
        const p = pick(bedsNear(o).filter((q) => q.s && !ripe(q)));
        c.hop = 1;
        if (p) {
          c.want = Math.atan2(p.x - c.x, p.y - c.y);
          c.puff = { p, t: 0 };
        } else c.want = rnd(-0.9, 0.9);
      }
      if (c.puff && (c.puff.t += dt) > 2.4) c.puff = null;
      turnTo(c, c.want || 0, dt * 6);
    } else if (o.k === 'beetleHome') {
      if (work && !c.bed && !c.load) {
        c.bed = beetleBed(o, c);
        if (c.bed) c.to = { x: c.bed.x, y: c.bed.y + 34 };
      }
      if (c.bed && (!S.plots.includes(c.bed) || !ripe(c.bed))) c.bed = c.to = null;
      if (!c.to && c.t <= 0) {
        const a = rnd(0, TAU),
          r = rnd(30, KIND.beetleHome.rad * 0.55),
          q = { x: o.x + Math.cos(a) * r, y: o.y + 20 + Math.sin(a) * r };
        if (!fogged(q.x, q.y) && edgeD(q.x, q.y) < 0.95) c.to = q;
        c.t = rnd(1.5, 4);
      }
      if (c.to) {
        const dx = c.to.x - c.x,
          dy = c.to.y - c.y,
          d = Math.hypot(dx, dy),
          v = (c.bed || c.load ? 78 : 34) * dt;
        if (d <= v + 1) {
          c.to = null;
          c.t = rnd(1.5, 4);
          if (c.bed && work) {
            const got = S.chest.dust;
            tend(c.bed, true, true);
            c.load = S.chest.dust - got;
            c.bed = null;
            c.hop = 1;
            // carry it home. The dust is already safe in the chest's count
            const h = chestAt(),
              b = h && Math.hypot(h.x - o.x, h.y - o.y) < 420 ? at(h, 0, 34) : at(o, 0, 36);
            c.to = b;
          } else if (c.load) {
            c.load = 0;
            c.hop = 1;
            sparkle(c.x, 24, c.y - 10, '#ffe08a', 16, 0.8);
          }
        } else {
          c.x += (dx / d) * v;
          c.y += (dy / d) * v;
          turnTo(c, Math.atan2(dx, dy), dt * 7);
        }
      }
    } else {
      // a moth drifts from plant to plant
      if (c.t <= 0 || !c.to) {
        c.t = rnd(2.4, 4.6);
        const p = pick(bedsNear(o).filter((q) => q.s)) || pick(bedsNear(o)),
          a = rnd(0, TAU);
        c.to = p ? { x: p.x, y: p.y } : { x: o.x + Math.cos(a) * 60, y: o.y + 26 + Math.sin(a) * 36 };
      }
      const k = 1 - Math.pow(0.32, dt),
        tx = c.to.x + Math.cos(T * 1.5 + c.a) * 30,
        ty = c.to.y + Math.sin(T * 2.1 + c.a) * 20;
      turnTo(c, clamp((tx - c.x) * 0.014, -0.9, 0.9), dt * 5);
      c.x += (tx - c.x) * k;
      c.y += (ty - c.y) * k;
    }
  }
}

function turnTo(c, a, k) {
  const d = a - c.f;
  c.f += Math.atan2(Math.sin(d), Math.cos(d)) * Math.min(1, k);
}

// puts the models where the critters are, with mist and moth dust
// the drops in a Dew-Frog's fountain
const DROPS = [...Array(16)].map(() => {
  const n = new Node();
  P(n, Dot, '#a9ecff', 0, 0, 0, 1.9, 2.5, 1.9, { e: 0.45, sp: 0.95, o: 0.4 });
  return n;
});

function drawCritters(cm) {
  const g = Math.max(0.35, set.glow);
  for (const [o, c] of crit) {
    const q = CRITTERS[o.k],
      j = Math.sin(c.hop * Math.PI);
    c.n.on = !fogged(o.x, o.y);
    if (!c.n.on) continue;
    idle[q.what](c.n, q.what === 'beetle' && !c.to ? 0 : T + c.a);
    c.n.r[1] = c.f;
    if (q.what === 'moth') {
      c.n.p = [c.x, 48 + Math.sin(T * 2.3 + c.a) * 9 + j * 12, c.y];
      for (let i = 0; i < 4; i++) {
        const a = (T * 0.5 + i / 4 + c.a) % 1;
        spr(
          c.x + Math.sin(i * 2.4 + T) * 12,
          44 - a * 34,
          c.y + 4,
          9,
          0.86,
          0.76,
          1,
          0.8 * Math.sin(Math.PI * a),
        );
      }
    } else c.n.p = [c.x, j * (q.what === 'beetle' ? 7 : 11), c.y];
    if (q.what === 'beetle') c.n.load.on = !!c.load;
    if (c.puff) {
      // a little fountain: drops arc over to the bed, and splash where they land
      const { p, t } = c.puff;
      for (let i = 0; i < DROPS.length; i++) {
        const u = (t - i * 0.075) / 0.75,
          ex = p.x + Math.sin(i * 2.4) * 27,
          ez = p.y + Math.cos(i * 3.1) * 17;
        if (u > 0 && u < 1) {
          const n = DROPS[i],
            s = 0.75 + 0.35 * Math.sin(i * 1.7);
          n.p = [lerp(c.x, ex, u), 16 + 4 * 34 * u * (1 - u) - 6 * u, lerp(c.y + 6, ez, u)];
          n.s = [s, s, s];
          walkTree(n, ID);
        } else if (u >= 1 && u < 1.5) {
          const w = (u - 1) * 2;
          for (let q = 0; q < 5; q++) {
            const a = (q * TAU) / 5 + i;
            spr(
              ex + Math.cos(a) * (2 + w * 8),
              9 + Math.sin(w * Math.PI) * 5,
              ez + Math.sin(a) * (2 + w * 6),
              6,
              0.7,
              0.95,
              1,
              0.8 * (1 - w),
            );
          }
        }
      }
    }
  }
  // misted beds shimmer very softly
  for (const p of misted) {
    if (!p.s || ripe(p) || Math.hypot(p.x - cam.x, p.y - cam.y) > Math.max(cm.hx, cm.hy) * 2.4) continue;
    for (let i = 0; i < 2; i++) {
      const a = (T * 0.32 + i / 2 + p.x * 0.013) % 1;
      spr(
        p.x + Math.sin(p.y + i * 2.6) * 26,
        6 + a * 22,
        p.y + Math.cos(p.x + i * 2.6) * 16,
        7,
        0.6,
        0.92,
        1,
        0.9 * Math.sin(Math.PI * a),
      );
    }
  }
}

// what a home does right now, in words
function homeText(o) {
  const b = bedsNear(o),
    n = b.length + (b.length === 1 ? ' bed' : ' beds');
  return !b.length
    ? 'No beds in reach yet. Move this home closer to your plants.'
    : o.k === 'frogHome'
      ? 'Misting ' + n + '. Plants there grow 50% faster.'
      : o.k === 'mothHome'
        ? 'Visiting ' + n + '. Hybrids there are half as likely again.'
        : 'Looking after ' + n + ' for the Harvest Chest.';
}

function visitHome(o) {
  const c = crit.get(o),
    q = CRITTERS[o.k];
  if (c) {
    c.hop = 1;
    pop(c.x, o.k === 'mothHome' ? 74 : 40, c.y, pick(q.hi), '#fff3c4', 0.8);
    pops.push({ x: c.x, y: 40, z: c.y, heart: 1, a: 0 });
  }
  sfx.talk({ frogHome: 250, beetleHome: 520, mothHome: 900 }[o.k]);
  say(q.n + ': ' + homeText(o));
  msgT = 4.5;
}

function emptyChest() {
  const { dust, coins } = S.chest;
  if (!dust && !coins) return;
  earn(dust);
  S.coins += coins;
  S.chest = { dust: 0, coins: 0, n: 0 };
  const h = chestAt();
  sparkle(h.x, 34, h.y + 10, '#ffe08a', 60, 1.5);
  pop(h.x, 70, h.y, '+' + dust + ' Dust', '#ffe08a', 1.2);
  if (coins) pop(h.x, 104, h.y, '+' + coins + ' Moon Coins', '#d9e4ff', 0.9);
  sfx.big();
  save();
}

function chestPage(b) {
  const { dust, coins, n } = S.chest,
    bar = el('div', 'bar2'),
    k = homes('beetleHome').length;
  b.append(
    el('h2', 'jh', 'Harvest Chest'),
    el(
      'p',
      'sub',
      n
        ? 'Your Pebble-Beetles have gathered ' +
            n +
            (n > 1 ? ' plants.' : ' plant.') +
            ' The plants are in your basket.'
        : k
          ? 'Nothing here yet. Your Pebble-Beetles are waiting for something to ripen.'
          : 'Place a Pebble-Beetle home near your beds, and it will fill this chest.',
    ),
    row('dust', dust + ' Glow Dust', 'Ready to collect'),
  );
  if (coins) b.append(row('fragment', coins + ' Moon Coins', 'From hybrids'));
  for (const q in CRITTERS)
    if (homes(q).length)
      b.append(
        row(
          q,
          CRITTERS[q].n + (homes(q).length > 1 ? 's' : ''),
          homes(q).length + ' of ' + MAXHOMES + ' homes',
        ),
      );
  const p = pill(
    'Take everything',
    () => {
      emptyChest();
      close();
    },
    'small gold',
  );
  p.disabled = !dust && !coins;
  bar.append(p, pill('Goodbye', close, 'small'));
  b.append(bar);
}

// a soft dashed ring on the ground, showing how far a critter reaches
function reachRing(o, strong) {
  const R = KIND[o.k].rad,
    P2 = [];
  for (let i = 0; i <= 64; i++) {
    const a = (i / 64) * TAU,
      q = scr(o.x + Math.cos(a) * R, 2, o.y + Math.sin(a) * R);
    if (!(q.s > 0)) return;
    P2.push(q);
  }
  g.save();
  g.beginPath();
  P2.forEach((q, i) => (i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y)));
  const c = { frogHome: '#9fe9ff', beetleHome: '#ffdf9a', mothHome: '#dcc4ff' }[o.k];
  g.fillStyle = c + (strong ? '1f' : '0d');
  g.fill();
  g.setLineDash([10, 9]);
  g.lineDashOffset = -T * 9;
  g.lineWidth = strong ? 2.5 : 1.5;
  g.strokeStyle = c + (strong ? 'cc' : '66');
  g.stroke();
  g.restore();
}

/* ===== Blueprints and the Cozy Score ===== */
// '' when something can be built now, otherwise what it still needs
function lockText(k) {
  const b = BUILD[k];
  if (!b || admin) return '';
  if ((b.tab === 1 || b.zone === 1) && !zoneOpen(1)) return 'Clear the mist to the Marsh to unlock';
  if ((b.tab === 2 || b.zone === 2) && !zoneOpen(2)) return 'Clear the mist to the Cavern to unlock';
  if (bpLocked(k)) return 'Finish ' + QUESTS[KIND[k].bp].n + ' to unlock';
  if (b.snail) return 'Only found in Dawdle’s mystery parcels';
  if (b.prize) return 'Swap Star Tickets for it at Button’s stall';
  if (b.arc && !arcDone(b.arc)) return 'A neighbour will have an idea about this one';
  const { act = 0, hearts: h, task = 0, keep = 0, road = 0 } = b.need || {},
    want = [];
  if (S.act < act) want.push('reach Act ' + act);
  if (h && hearts(FRIENDS.indexOf(h[0])) < h[1]) want.push('reach ' + h[1] + ' hearts with ' + CAST[h[0]].n);
  if (S.mg.kp < keep) want.push(S.mg.s > 5 ? 'find all ' + keep + ' keepsakes' : 'find out what it is');
  if (road && S.road.s < 7) want.push('finish Silk’s Lantern Road');
  if (S.done < task) want.push('finish ' + task + (task > 1 ? ' Nightly Tasks' : ' Nightly Task'));
  if (!want.length) return '';
  const t = want.join(' and ') + ' to unlock';
  return t[0].toUpperCase() + t.slice(1);
}

let cozy = { score: 0, level: 1, parts: [] };

// Variety: 8 for every different kind. Decorations: their own points, with less for each extra copy.
// Placement: more when different kinds stand close together. Light: more when a lamp is near.
function cozyScore() {
  const L = S.objs.filter((o) => BUILD[o.k]?.cz && !fogged(o.x, o.y)),
    seen = {},
    lamps3 = L.filter((o) => BUILD[o.k].lit);
  let own = 0,
    place = 0,
    light = 0,
    home = 0;
  // free plants all count as one kind, so planting a forest is for looks, not for points
  const kin = (o) => (BUILD[o.k].green ? 'green' : o.k);
  // the best-placed copies count first, so an old fence far away never costs you anything
  const rated = L.map((o) => {
    const near = new Set();
    for (const q of L)
      if (q !== o && kin(q) !== kin(o) && Math.abs(q.x - o.x) < 135 && Math.hypot(q.x - o.x, q.y - o.y) < 135)
        near.add(kin(q));
    return {
      o,
      p: Math.min(4, near.size),
      l: !BUILD[o.k].lit && lamps3.some((q) => Math.hypot(q.x - o.x, q.y - o.y) < 160) ? 2 : 0,
    };
  }).sort((a, b) => b.p + b.l - a.p - a.l);
  for (const { o, p, l } of rated) {
    const n = (seen[kin(o)] = (seen[kin(o)] || 0) + 1),
      w = 1 / (1 + 0.45 * (n - 1));
    if (CRITTERS[o.k]) home += BUILD[o.k].cz * w;
    else own += BUILD[o.k].cz * w;
    place += p * w;
    light += l * w;
  }
  const parts = [
      ['Variety', 8 * Object.keys(seen).length],
      ['Decorations', own],
      ['Placement', place],
      ['Lighting', light],
      ['Critter homes', home],
    ].map(([n, v]) => [n, Math.round(v)]),
    score = parts.reduce((a, [, v]) => a + v, 0);
  return { score, parts, level: LEVELS.filter((l) => score >= l.at).length };
}

function updateCozy() {
  cozy = cozyScore();
  if (cozy.level <= S.cozyBest) return;
  const up = S.cozyBest > 0 && (mode === 'play' || mode === 'build');
  S.cozyBest = cozy.level;
  if (!up) return;
  const l = LEVELS[cozy.level - 1];
  say('Sanctuary Level ' + cozy.level + ': ' + l.n + '! ' + levelPerk(cozy.level));
  msgT = 6;
  sfx.hybrid();
  sparkle(cam.x, 60, cam.y, '#ffe08a', 90, 2.2);
  sparkle(cam.x, 60, cam.y, '#ffb7cf', 50, 1.8);
  pop(cam.x, 70, cam.y, 'Level up!', '#ffe7a8', 1.4);
}

const levelPerk = (n) =>
    n === BOW_LEVEL
      ? 'Moonbow Nights can now appear, and your friends have new things to say.'
      : 'Glow Dust is worth more, and your friends have new things to say.',
  dustPrice = () => 1 + SELL_BONUS * (cozy.level - 1);

// coins for selling n Glow Dust. Parts of a coin are kept for next time
function sellFor(n) {
  const v = n * dustPrice() + S.sellR,
    c = Math.floor(v + 1e-6);
  S.sellR = clamp(v - c, 0, 0.999);
  return c;
}

// the top of the Build Mode bar. Press it to see where the points come from
function cozyBar(b, small) {
  const l = LEVELS[cozy.level - 1],
    nx = LEVELS[cozy.level],
    r = el('button', 'rate'),
    bar = el('div', 'bar'),
    f = el('i');
  r.type = 'button';
  r.title = 'What makes a garden cozy?';
  r.setAttribute('aria-expanded', !!bld.info);
  f.style.width = (nx ? clamp((cozy.score - l.at) / (nx.at - l.at), 0, 1) : 1) * 100 + '%';
  bar.append(f);
  r.append(
    el('b', '', 'Level ' + cozy.level + ': ' + l.n),
    bar,
    el('small', '', 'Cozy Score ' + cozy.score + (nx ? ' of ' + nx.at : '')),
  );
  r.onclick = () => {
    r.blur();
    bld.info = !bld.info;
    sfx.tap();
    palette();
  };
  b.append(r);
  if (!bld.info || small) return;
  const d = el('div', 'rinfo');
  for (const [n, v] of cozy.parts) d.append(el('span', '', n + ' ' + v));
  const [low] = cozy.parts.filter(([n]) => n !== 'Decorations').sort((a, c) => a[1] - c[1]);
  d.append(
    el(
      'p',
      '',
      {
        Variety: 'Try a kind of decoration you have not used yet.',
        Placement: 'Put different kinds of decoration close together.',
        Lighting: 'Place lanterns and lamps near your decorations.',
        'Critter homes': 'Give a Spirit Critter a home.',
      }[low[0]] +
        (cozy.level > 1
          ? ' Now: Glow Dust sells for ' + Math.round((dustPrice() - 1) * 100) + '% more.'
          : ' Level 2 makes Glow Dust sell for 5% more.'),
    ),
  );
  b.append(d);
}

const tableAt = () => S.objs.find((o) => o.k === 'alchemy'),
  hearts = (i) => Math.floor(S.fr[i] / HEART),
  recipeOf = (k) => RECIPES.find((r) => r.k === k),
  // how many Full Moon essences are still missing, before Moon Essences from the table
  essShort = () => S.ess.reduce((a, n) => a + Math.max(0, BEACON[2].ess - n), 0),
  oilFull = (r) => !!r.max && S.oil[r.k] + S.inv[r.k] >= r.max,
  canCraft = (r) =>
    S.dust >= r.dust &&
    S.shards >= (r.shards || 0) &&
    r.crops.every(([c, n]) => S.basket[c] >= n) &&
    !oilFull(r) &&
    (!r.home || homeRoom(r.home));

let craftTab = 0;

function craft(r) {
  if (!canCraft(r)) return;
  S.dust -= r.dust;
  S.shards -= r.shards || 0;
  for (const [c, n] of r.crops) S.basket[c] -= n;
  if (r.home) S.store[r.home] = (S.store[r.home] || 0) + 1;
  else S.inv[r.k]++;
  const t = tableAt();
  if (t) sparkle(t.x, 62, t.y + 6, ['#8ff5d6', '#ffd98a', '#ffb7cf', '#a9ecff'][r.tab], 40, 1.3);
  sfx.hybrid();
  say(
    'You made ' +
      (/^[AEIOU]/.test(r.n) ? 'an ' : 'a ') +
      r.n +
      '!' +
      (r.home ? ' Press B to place it in Build Mode.' : ''),
  );
  if (r.home) msgT = 5;
  save();
}

function useItem(r) {
  if (!r.do || S.inv[r.k] < 1 || (r.max && S.oil[r.k] >= r.max)) return;
  if (!r.max && S.fx[r.k] > FX_MAX - 5) {
    say('That is as much as Luna can drink for now.');
    sfx.no();
    return;
  }
  S.inv[r.k]--;
  if (r.max) {
    S.oil[r.k]++;
    sfx.big();
    r.k === 'pipoil'
      ? sparkle(fly.x, 88, fly.y + 26, '#ffe06a', 50, 1.4)
      : sparkle(S.x + 14, 30, S.y + 12, '#ffd98a', 60, 1.6);
    say(
      r.k === 'starlight'
        ? 'Luna’s lantern shines further! ' + S.oil[r.k] + ' of ' + r.max + '.'
        : r.k === 'evergleam'
          ? 'Luna’s lantern will last longer! ' + S.oil[r.k] + ' of ' + r.max + '.'
          : 'Pip glows with pride! ' + S.oil[r.k] + ' of ' + r.max + '.',
    );
  } else {
    S.fx[r.k] = Math.min(FX_MAX, S.fx[r.k] + FX_T);
    sfx.chime();
    sparkle(S.x, 50, S.y, r.k === 'dewdrop' ? '#8ff5ff' : '#ffe08a', 50, 1.4);
    say(
      r.k === 'dewdrop' ? 'Every crop is growing twice as fast!' : 'Your lantern will stay full for a while.',
    );
  }
  save();
}

function craftTick(dt) {
  for (const k in S.fx)
    if (S.fx[k] > 0 && (S.fx[k] -= dt) <= 0) {
      S.fx[k] = 0;
      say(
        k === 'dewdrop' && rainy ? 'Sionann’s rain has passed.' : 'The ' + recipeOf(k).n + ' has worn off.',
      );
      if (k === 'dewdrop') rainy = false;
    }
  if (S.fx.dewdrop > 0 && Math.random() < dt * 5) {
    const p = pick(S.plots);
    if (p?.s && !ripe(p)) sparkle(p.x, 20, p.y, '#a9f5ff', 3, 0.5);
  }
}

// one small picture with have/need, green when you have enough
const needChip = (k, name, have, want) => {
  const d = el('span', 'ing' + (have >= want ? ' ok' : ''));
  d.title = name;
  d.append(icon(k), have + '/' + want);
  d.setAttribute('role', 'img');
  d.setAttribute('aria-label', name + ': ' + have + ' of ' + want);
  return d;
};

function craftPage(b) {
  const again = () => panel('alchemy');
  b.append(el('h2', 'jh', 'Lantern Alchemy'));
  const bar = el('div', 'tabs');
  bar.setAttribute('role', 'tablist');
  CRAFT_TABS.forEach((t, i) => {
    const q = el('button', 'tab' + (i === craftTab ? ' on' : ''), t);
    q.type = 'button';
    q.id = 'ctab' + i;
    q.setAttribute('role', 'tab');
    q.setAttribute('aria-selected', i === craftTab);
    q.tabIndex = i === craftTab ? 0 : -1;
    const go = (k) => {
      craftTab = k;
      sfx.tap();
      $('shop').scrollTop = 0;
      again();
      $('ctab' + k).focus();
    };
    q.onclick = () => go(i);
    q.onkeydown = (e) => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? CRAFT_TABS.length - 1 : 0;
      if (d) {
        e.preventDefault();
        go((i + d) % CRAFT_TABS.length);
      }
    };
    bar.append(q);
  });
  const page = el('div', 'page');
  page.setAttribute('role', 'tabpanel');
  page.setAttribute('aria-labelledby', 'ctab' + craftTab);
  const bk = el('div', 'basket');
  bk.append(el('b', '', 'Basket'));
  S.basket.forEach((n, i) => {
    if (!n) return;
    const d = el('span', 'ing');
    d.title = CROPS[i].n;
    d.setAttribute('role', 'img');
    d.setAttribute('aria-label', CROPS[i].n + ': ' + n);
    d.append(icon('crop' + i), String(n));
    bk.append(d);
  });
  if (!S.basket.some((n) => n)) bk.append(el('span', 'dim', 'Empty. Every plant you harvest lands here.'));
  page.append(bk);
  RECIPES.forEach((r) => {
    if (r.tab !== craftTab) return;
    const have = r.home ? S.store[r.home] || 0 : S.inv[r.k],
      lvl = r.max ? S.oil[r.k] : 0,
      btns = [];
    const c = pill(
      oilFull(r) || (r.home && !homeRoom(r.home)) ? (have ? 'Ready' : 'Full') : 'Craft',
      () => {
        craft(r);
        again();
      },
      'small' + (canCraft(r) ? ' gold' : ''),
    );
    c.disabled = !canCraft(r);
    c.setAttribute('aria-label', 'Craft ' + r.n);
    btns.push(c);
    if (r.do && have) {
      const u = pill(
        r.do,
        () => {
          useItem(r);
          again();
        },
        'small',
      );
      u.setAttribute('aria-label', r.do + ': ' + r.n);
      btns.push(u);
    }
    const w = row(
        r.home || r.k,
        r.n + (have ? (r.home ? ' (' + have + ' to place)' : ' (you have ' + have + ')') : ''),
        r.d,
        ...btns,
      ),
      g = el('div', 'ings');
    w.classList.add('recipe');
    for (const [q, n] of r.crops) g.append(needChip('crop' + q, CROPS[q].n, S.basket[q], n));
    if (r.shards) g.append(needChip('moonshard', 'Moonshards', S.shards, r.shards));
    g.append(needChip('dust', 'Glow Dust', S.dust, r.dust));
    if (r.max) g.append(el('span', 'dim', 'Used ' + lvl + ' of ' + r.max));
    w.querySelector('.txt').append(g);
    page.append(w);
  });
  if (craftTab === 2) page.append(el('p', 'sub', 'Give gifts to any of your friends when you talk to them.'));
  if (craftTab === 3)
    page.append(
      el(
        'p',
        'sub',
        'Place homes in Build Mode (B). You can also buy them there. The valley holds ' +
          MAXHOMES +
          ' of each.',
      ),
    );
  b.append(bar, page);
  const end = el('div', 'bar2');
  end.append(pill('Goodbye', close, 'small'));
  b.append(end);
}

/* ===== Friendship: hearts, gifts, and a three-step story for each friend ===== */
// A new moon phase counts as a new day: one chat and one gift for each friend count towards their hearts
const phaseNo = () => Math.floor(S.moon / PHASE_T),
  // Glowcaps are for Sionann and Starcrystals for Silk, once you have met them
  taskFriend = (q) =>
    q.t === 'talk'
      ? q.a
      : q.t === 'harvest' && (q.a === 1 || q.a === 2) && S.met[q.a - 1] && here(q.a + 2)
        ? q.a + 2
        : FRIENDS.indexOf(TASK_FRIEND[q.t]),
  friendAt = (i) =>
    SPOTS[FRIENDS[i]]
      ? { x: crew[FRIENDS[i]].p[0], y: crew[FRIENDS[i]].p[2], h: 84 }
      : {
          owl: () => ({ x: perch.x, y: perch.y, h: owl.p[1] + 85 }),
          cat: () => ({ x: cat.p[0], y: cat.p[2], h: cat.p[1] + 54 }),
          fly: () => ({ x: fly.x, y: fly.y + 20, h: 96 }),
          bram: () => {
            const o = gladeAt('bakery');
            return bram2.on || !o ? { x: bram2.p[0], y: bram2.p[2], h: 92 } : { ...at(o, 63, 12), h: 92 };
          },
        }[FRIENDS[i]]();

// the step of their story that is waiting now, or null if you are not close enough friends yet
function questStep(i) {
  const s = QUESTS[FRIENDS[i]]?.steps[S.quest[i]];
  return s && here(i) && hearts(i) >= s.h && (FRIENDS[i] !== 'owl' || S.stall) ? s : null;
}

// a lost thing rolls clear when something has been built on top of its place
const clearOf = new Map(),
  rollClear = (x, y) => {
    const key = x + ',' + y,
      was = clearOf.get(key);
    if (was && T - was.t < 1 && T >= was.t) return was;
    const on = (o, x, y, pad) => {
        const b = foot(o),
          [u, v] = local(b, x, y);
        return Math.abs(u) < b.w + pad && Math.abs(v) < b.d + pad;
      },
      all = things();
    let p = { x, y };
    if (all.some((o) => on(o, x, y, 4)))
      find: for (let r = 30; r < 400; r += 24)
        for (let k = 0; k < 12; k++) {
          const X = x + Math.sin((k * TAU) / 12) * r,
            Y = y + Math.cos((k * TAU) / 12) * r;
          if (edgeD(X, Y) > 0.93 || fogged(X + 20, Y) || wetUnder({ x: X, y: Y, a: 0, w: 14, d: 12, R: 19 }))
            continue;
          if (
            all.some((o) => on(o, X, Y, 26)) ||
            NATURE.some((n) => overlap(n, { x: X, y: Y, a: 0, w: 16, d: 14, R: 22 }))
          )
            continue;
          p = { x: X, y: Y };
          break find;
        }
    p.t = T;
    clearOf.set(key, p);
    return p;
  };

const questSpot = (i) => {
    const s = i >= 0 && questStep(i);
    if (!s || !s.find) return null;
    const [m, x, y, k] = s.find,
      q = rollClear(x, y);
    return { m, x: q.x, y: q.y, s: k };
  },
  canBring = ({ crops = [], dust = 0, shards = 0 }) =>
    crops.every(([c, n]) => S.basket[c] >= n) && S.dust >= dust && S.shards >= shards,
  questReady = (i) => {
    const s = questStep(i);
    return !!s && (S.qseen[i] <= S.quest[i] || (s.bring && canBring(s.bring)) || (!!s.moon && phase() === 3));
  },
  bang = (i) => (questReady(i) || arcNews(FRIENDS[i]) ? '  !' : ''),
  bpLocked = (k) => !admin && !!KIND[k].bp && S.quest[FRIENDS.indexOf(KIND[k].bp)] < 3;

// A friend's own story can ask for the same things as a festival favour.
// This finds the guest whose favour is ready now, but would not be after handing these things over
function savedFor({ crops = [], dust = 0, shards = 0 }) {
  if (S.act !== 4) return null;
  const left = (c) => S.basket[c] - crops.reduce((a, [k, n]) => a + (k === c ? n : 0), 0);
  return GUESTS.find(
    (q, i) =>
      S.star.inv[i] &&
      !S.star.fav[i] &&
      canHelp(i) &&
      !(
        (q.crops || []).every(([c, n]) => left(c) >= n) &&
        S.dust - dust >= (q.dust || 0) &&
        S.shards - shards >= (q.shards || 0)
      ),
  );
}

// Adds friendship. Every new heart comes with a small present, and the words for it are returned
function befriend(i, n) {
  const was = hearts(i),
    who = FRIENDS[i],
    p = friendAt(i);
  S.fr[i] = Math.min(HEART * 5, S.fr[i] + n);
  pops.push({ x: p.x, y: p.h, z: p.y, heart: 1, a: 0 });
  let line = '';
  for (let k = was; k < hearts(i); k++) {
    for (let j = 0; j < 7; j++) pops.push({ x: p.x + rnd(-44, 44), y: p.h, z: p.y, heart: 1, a: -j * 0.1 });
    pop(p.x, p.h + 26, p.y, 'New heart!', '#ffb7cf', 1.1);
    sfx.jingle();
    if (who === 'owl') {
      const c = rareNow();
      S.seeds[c] += 2;
      line += ' Please take 2 ' + CROPS[c].n + ' seeds.';
    } else if (who === 'cat') {
      earn(30);
      line += ' Here is 30 Glow Dust. I was only sleeping on it.';
    } else if (who === 'marsh') {
      S.seeds[1] += 3;
      line += ' Here are 3 Glowcap seeds, still damp.';
    } else if (who === 'silk') {
      S.shards++;
      S.shardAll++;
      S.seeds[2]++;
      line += ' Take this Moonshard and a Starcrystal seed. They were catching on my thread.';
    } else if (who === 'bram') {
      S.seeds[0] += 2;
      S.seeds[1] += 2;
      S.coins += 10;
      line += ' Take these, dear: 2 Moonflower seeds, 2 Glowcap seeds, and 10 Moon Coins for the road.';
    } else if (zoneOpen(2) && S.act > 2) {
      S.shards += 2;
      S.shardAll += 2;
      line += ' I found 2 Moonshards for you!';
    } else {
      S.coins += 12;
      line += ' I found 12 Moon Coins for you!';
    }
  }
  return line;
}

// five rounded hearts, the next one filling up bit by bit
function heartRow(i) {
  const t = el('span', 'hearts');
  for (let k = 0; k < 5; k++) {
    const h = el('span', 'ht'),
      f = el('i');
    f.style.width = clamp(S.fr[i] / HEART - k, 0, 1) * 100 + '%';
    h.append(f);
    t.append(h);
  }
  t.setAttribute('role', 'img');
  t.setAttribute('aria-label', 'Friendship: ' + hearts(i) + ' of 5 hearts');
  return t;
}

function giftRow(b, who, again) {
  const i = FRIENDS.indexOf(who),
    now = phaseNo(),
    full = S.fr[i] >= HEART * 5,
    d = el('div', 'friend');
  d.append(heartRow(i));
  for (const r of RECIPES)
    if (r.love && S.inv[r.k] && !full) {
      const p = pill(
        'Give ' + r.n + ' (' + S.inv[r.k] + ')',
        () => {
          const line = give(who, i, r);
          talkS = null;
          again();
          talkS.mood = r.love > 2 ? 'wow' : 'happy';
          talkS.line = line;
          talkS.n = 0;
        },
        'small',
      );
      p.disabled = S.giftP[i] === now;
      d.append(p);
    }
  d.append(
    el(
      'span',
      'when',
      full
        ? 'Best friends!'
        : 'This moon phase: ' +
            (S.chatP[i] === now ? 'chatted' : 'a chat is waiting') +
            ', ' +
            (S.giftP[i] === now ? 'gift given.' : 'no gift yet.'),
    ),
  );
  b.append(d);
}

function give(who, i, r) {
  S.inv[r.k]--;
  S.giftP[i] = phaseNo();
  sfx.jingle();
  const line = THANKS[who][r.love > 2 ? 0 : 1] + befriend(i, r.love);
  save();
  return line;
}

// --- their stories ---
let track = -1, // whose story the pink arrow is following
  questT = 0;

const told = new Set();

// lets you know, once, when a friend has something to ask
function questTick(dt) {
  if ((questT -= dt) > 0) return;
  questT = 0.7;
  if (open || msgT > 0.4) return;
  FRIENDS.forEach((w, i) => {
    const k = i + '-' + S.quest[i];
    if (told.has(k) || msgT > 0.4 || !questStep(i) || S.qseen[i] > S.quest[i]) return;
    told.add(k);
    say(CAST[w].n + ' has something to tell you.');
    msgT = 4;
    sfx.chime();
  });
}

function questAdvance(i) {
  const who = FRIENDS[i],
    q = QUESTS[who];
  S.quest[i]++;
  const extra = befriend(i, LOVE_STEP);
  if (track === i) track = -1;
  if (S.quest[i] < 3) {
    save();
    return extra;
  }
  sfx.hybrid();
  sparkle(S.x, 60, S.y, '#ffb7cf', 80, 2);
  if (q.gift) S.store[q.gift] = (S.store[q.gift] || 0) + 1;
  if (q.wear) {
    S.look.cloth = q.wear;
    S.cosmetics.skin = 'classic';
    delete S.cosmetics.wear.cloak;
    delete S.cosmetics.wear.bag;
    applyLook();
  }
  save();
  return extra;
}

const rewardText = (q) =>
  q.gift
    ? 'Blueprint unlocked: ' + KIND[q.gift].n + '. The first one is free, and waiting in Build Mode.'
    : 'New outfit: ' +
      LOOKS.cloth.o[q.wear].n +
      '. Luna is wearing it now. Change it any time with Nimbus, under Style.';

// opens their card and has them speak
function speak(who, mood, line) {
  panel(who);
  talkS.mood = mood;
  talkS.line = line;
  talkS.n = 0;
  talkS.p.textContent = '';
}

function questFound(i) {
  const s = questStep(i),
    q = questSpot(i);
  if (!q) return;
  sparkle(q.x, 24, q.y, '#ffe9ae', 60, 1.6);
  sfx.big();
  hop = 1;
  const extra = questAdvance(i);
  if (S.quest[i] > 2) speak(FRIENDS[i], 'wow', s.got + ' ' + QUESTS[FRIENDS[i]].done + extra);
  else {
    say(s.got);
    msgT = 6;
  }
}

function questCard(b, who, again) {
  const i = FRIENDS.indexOf(who),
    q = QUESTS[who];
  if (!q || (who === 'owl' && !S.stall)) return;
  const n = S.quest[i],
    s = questStep(i),
    d = el('div', 'quest');
  d.append(el('small', '', n > 2 ? 'Story finished' : 'Story, part ' + (n + 1) + ' of 3'), el('b', '', q.n));
  if (n > 2) d.append(el('p', '', rewardText(q)));
  else if (!s) {
    const h = q.steps[n].h;
    d.append(
      el(
        'p',
        '',
        'Reach ' + h + (h > 1 ? ' hearts' : ' heart') + ' to hear ' + (n ? 'the next part.' : 'it.'),
      ),
    );
  } else {
    d.append(el('p', '', s.t + '.'));
    const r = el('div', 'bbar');
    const finish = () => {
      const extra = questAdvance(i),
        end = S.quest[i] > 2;
      if (end) speak(who, 'wow', q.done + extra);
      else {
        // the next part follows straight away if you are close enough friends
        talkS = null;
        again();
        const nx = questStep(i);
        if (!nx) {
          talkS.mood = 'happy';
          talkS.line = 'Thank you, Luna! This is just what I needed.' + extra;
          talkS.n = 0;
        } else talkS.line += extra;
      }
    };
    if (s.bring) {
      const { crops = [], dust = 0, shards = 0 } = s.bring;
      for (const [c, k] of crops) r.append(needChip('crop' + c, CROPS[c].n, S.basket[c], k));
      if (shards) r.append(needChip('moonshard', 'Moonshards', S.shards, shards));
      if (dust) r.append(needChip('dust', 'Glow Dust', S.dust, dust));
      const kept = canBring(s.bring) && savedFor(s.bring);
      if (kept)
        r.append(
          el(
            'small',
            '',
            kept.k === who
              ? 'You need these for the festival favour. Help with that first.'
              : 'You need these for ' + kept.n + '. It is a festival favour.',
          ),
        );
      const p = pill(
        kept ? 'Hand over anyway' : 'Hand over',
        () => {
          if (!canBring(s.bring)) return;
          for (const [c, k] of crops) S.basket[c] -= k;
          S.dust -= dust;
          S.shards -= shards;
          finish();
        },
        kept ? 'small' : 'small gold',
      );
      p.disabled = !canBring(s.bring);
      r.append(p);
    } else if (s.moon) {
      const p = pill('Look at the sky together', finish, 'small gold');
      p.disabled = phase() !== 3;
      r.append(p);
      if (p.disabled)
        r.append(
          callPill(who === 'marsh' ? 'pond' : who),
          el('small', '', 'It is a ' + PHASES[phase()] + ' tonight.'),
        );
    } else r.append(showWay(i));
    d.append(r);
  }
  b.append(d);
}

const showWay = (i) => {
  const q = questSpot(i),
    z = wallAt(q.x, q.y),
    p = pill(
      'Show me the way',
      () => {
        track = i;
        close();
      },
      'small gold',
    );
  if (!z) return p;
  return el('small', '', 'This place is still hidden by mist. The main story will open the way.');
};

// everyone at a glance, on the task board
function friendList(b) {
  b.append(
    el('h2', 'hyb', 'Friends'),
    el(
      'p',
      'sub',
      'Chat, gifts and Nightly Tasks earn hearts. A chat and a gift each count once every moon phase.',
    ),
  );
  FRIENDS.forEach((w, i) => {
    if (!here(i)) return; // somebody still beyond the mist
    const d = el('div', 'pal'),
      c = el('canvas'),
      t = el('div', 'txt'),
      s = questStep(i),
      n = S.quest[i];
    c.width = c.height = 128;
    c.setAttribute('aria-hidden', 'true');
    portrait(c, w, 'happy', false);
    t.append(
      el('b', '', CAST[w].n),
      heartRow(i),
      el(
        'span',
        '',
        n > 2
          ? QUESTS[w].n + ': finished'
          : s
            ? S.qseen[i] > n
              ? s.t + '.'
              : 'Has something to tell you!'
            : w === 'owl' && !S.stall
              ? 'Help him reopen his stall first.'
              : 'Story continues at ' +
                QUESTS[w].steps[n].h +
                (QUESTS[w].steps[n].h > 1 ? ' hearts.' : ' heart.'),
      ),
    );
    d.append(c, t);
    if (questSpot(i) && S.qseen[i] > n) {
      const p = showWay(i);
      if (p.tagName === 'BUTTON') d.append(p);
    }
    b.append(d);
  });
}

// the things to find stand in the world only while someone is looking for them
const questN = new Map();

function drawQuests() {
  FRIENDS.forEach((w, i) => {
    const q = questSpot(i),
      key = q ? i + '-' + S.quest[i] : '',
      o = questN.get(i);
    if (o && o.key !== key) {
      world.splice(world.indexOf(o.n), 1);
      questN.delete(i);
    }
    if (!q) return;
    let c = questN.get(i);
    if (!c) {
      c = { key, n: mk[q.m]() };
      c.n.s = [q.s, q.s, q.s];
      if (q.m === 'telescope') c.n.r = [0, 0.6, 1.25];
      world.push(c.n);
      questN.set(i, c);
    }
    c.n.on = !fogged(q.x, q.y);
    c.n.p = [q.x, (q.m === 'telescope' ? 9 : 1) + (q.m === 'ember' ? 8 + Math.sin(T * 1.9) * 4 : 0), q.y];
    if (!c.n.on) return;
    if (q.m === 'ember') idle.ember(c.n, T);
    for (let k = 0; k < 4; k++) {
      const a = (T * 0.4 + k / 4) % 1;
      spr(
        q.x + Math.sin(k * 2.4 + T) * 20,
        10 + a * 48,
        q.y + Math.cos(k * 2.4 + T) * 12,
        11,
        1,
        0.82,
        0.5,
        Math.sin(Math.PI * a),
      );
    }
  });
}

// --- main menu, pause, settings, gallery ---
// --- the Wardrobe page ---
const SOON = 'Coming soon in a future update!';
let soonT = 0,
  trying = null, // [part, option]: tried on in the mirror, not bought yet
  mirrorTurn = 0.3;

// Luna in the mirror, wearing what is chosen or being tried on
function mirror() {
  dressLuna(getModel('mirror'), outfit(trying || []));
  const c = snap('mirror', 200, mirrorTurn);
  c.setAttribute('role', 'img');
  c.setAttribute('aria-label', 'Luna in her outfit');
  return c;
}

function wardrobe(card, back) {
  const at0 = card.scrollTop,
    C1 = S.cosmetics,
    note = el('p', 'wnote'),
    plain = (k) => lookOf(k) === LOOKS[k].o[0];
  note.setAttribute('role', 'status');
  card.append(
    el('h2', '', 'Wardrobe'),
    el(
      'p',
      'sub',
      'Mix and match anything you like. Styles you have already earned are with Nimbus, under Style.',
    ),
  );
  // the mirror stays in sight while the list scrolls
  const glassy = el('div', 'mirror'),
    face = el('div', 'mface'),
    turn = (d, t) => {
      const b = el('button', 'mturn', d < 0 ? '‹' : '›');
      b.type = 'button';
      b.setAttribute('aria-label', t);
      b.onclick = () => {
        wake();
        mirrorTurn += d * 0.8;
        face.replaceChildren(mirror());
      };
      return b;
    };
  face.append(mirror());
  glassy.append(
    turn(-1, 'Turn Luna left'),
    face,
    turn(1, 'Turn Luna right'),
    el('span', 'mdust', '✦ ' + S.dust),
  );
  card.append(glassy);
  const tell = (t) => {
    note.textContent = t;
    note.classList.add('on');
    clearTimeout(soonT);
    soonT = setTimeout(() => note.classList.remove('on'), 2400);
  };
  const again = (id, t, ms = 2400) => {
    const y = card.scrollTop;
    card.innerHTML = '';
    wardrobe(card, back);
    card.scrollTop = y;
    card.querySelector('#' + id)?.focus({ preventScroll: true });
    const n = card.querySelector('.wnote');
    n.textContent = t;
    n.classList.add('on');
    clearTimeout(soonT);
    soonT = setTimeout(() => n.classList.remove('on'), ms);
  };
  // The first click asks, the second one pays. Gives true once it is Luna's
  let asked = null;
  const buy = (o, name, id) => {
    if (S.dust < o.cost) {
      sfx.no();
      tell(name + ' costs ' + o.cost + ' Glow Dust. You have ' + S.dust + '.');
      return false;
    }
    if (asked !== id) {
      asked = id;
      sfx.tap();
      tell(name + ' costs ' + o.cost + ' Glow Dust. Click again to buy it.');
      return false;
    }
    S.dust -= o.cost;
    S.cosmetics.unlocked.push(o.id);
    refresh();
    return true;
  };
  // on: is it being worn. wear: put it on. Everything else is the same for all three lists
  const group = (title, list, kind, on, wear) => {
    const row = el('div', 'wrow');
    for (const o of list) {
      const ok = canWear(o),
        price = !ok && o.cost,
        me = ok && on(o),
        id = 'wd-' + kind + '-' + o.id,
        b = el('button', 'wcard' + (me ? ' on' : '') + (ok || price ? '' : ' soon')),
        pic = el('span', 'wpic');
      b.type = 'button';
      b.id = id;
      if (o.modelKey) pic.append(icon(o.modelKey));
      else {
        const i = el('i');
        i.style.background = `linear-gradient(135deg,${o.colors.swatch[0]} 50%,${o.colors.swatch[1]} 50%)`;
        pic.append(i);
      }
      b.append(pic, el('b', '', o.name), el('small', '', o.desc));
      if (price) b.append(el('span', 'wcost', '✦ ' + price));
      if (ok || price) b.setAttribute('aria-pressed', me);
      else {
        // it stays clickable for the little message, but does nothing else
        b.setAttribute('aria-disabled', 'true');
        const tag = el('span', 'wsoon');
        tag.innerHTML =
          '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 11V8a5 5 0 0 1 10 0v3" fill="none" stroke="currentColor" stroke-width="2.800" stroke-linecap="round"/><rect x="4.500" y="10.500" width="15" height="10.500" rx="3.200" fill="currentColor"/></svg>';
        tag.append('Coming Soon');
        b.append(tag);
      }
      b.onclick = () => {
        wake();
        if (!canWear(o)) {
          if (!o.cost) {
            sfx.no();
            tell(SOON);
            return;
          }
          if (!buy(o, o.name, id)) return;
        }
        trying = null;
        const off = kind === 'pet' && on(o);
        wear(off ? null : o);
        applyLook();
        save();
        sfx.chime();
        again(
          id,
          off
            ? o.name + ' is having a rest.'
            : kind === 'pet'
              ? o.name + ' is coming with you!'
              : o.name + ' it is!',
        );
      };
      row.append(b);
    }
    card.append(el('h3', 'lkh', title), row);
  };
  // one part of Luna: small round buttons, the first of them follows the outfit
  function part(k) {
    const row = el('div', 'wmix'),
      now = wearing(k);
    for (const o of [null, ...WEAR[k].o]) {
      if (!o && k === 'hat') continue; // the sprout is already the first of these
      const ok = !o || canWear(o);
      if (!ok && o.locked) continue; // a present that has not been given yet
      const on = o ? now === o || (k === 'hat' && !now && o === WEAR.hat.o[0]) : !now,
        id = 'wm-' + k + '-' + (o ? o.id : 'auto'),
        b = el('button', 'wbit' + (on ? ' on' : '') + (trying && o && trying[1] === o ? ' try' : '')),
        pic = el('span', 'wpic');
      b.type = 'button';
      b.id = id;
      b.setAttribute('aria-pressed', on);
      if (o?.pic) pic.append(icon(o.pic));
      else {
        const i = el('i', o && o.c !== null ? '' : 'bare');
        if (o && o.c !== null) i.style.background = `linear-gradient(135deg,${o.s[0]} 50%,${o.s[1]} 50%)`;
        pic.append(i);
      }
      b.append(pic, el('b', '', o ? o.n : 'Match outfit'));
      if (!ok) b.append(el('span', 'wcost', '✦ ' + o.cost));
      b.onclick = () => {
        wake();
        if (!ok) {
          // the first click tries it on in the mirror, the second one buys it
          if (!trying || trying[1] !== o) {
            trying = [k, o];
            sfx.tap();
            again(
              id,
              S.dust < o.cost
                ? 'Trying on: ' + o.n + '. It costs ' + o.cost + ' Glow Dust, and you have ' + S.dust + '.'
                : 'Trying on: ' + o.n + '. Click it again to buy it for ' + o.cost + ' Glow Dust.',
              6000,
            );
            return;
          }
          asked = id;
          if (!buy(o, o.n, id)) return;
        }
        trying = null;
        if (o) C1.wear[k] = o.id;
        else delete C1.wear[k];
        applyLook();
        save();
        sfx.chime();
        again(id, o ? o.n + ' it is!' : 'Matching the outfit again.');
      };
      row.append(b);
    }
    card.append(el('h3', 'lkh', WEAR[k].n), row);
  }
  group(
    'Outfits',
    SKINS,
    'skin',
    (o) =>
      worn(SKINS, C1.skin) === o &&
      (o !== SKINS[0] ||
        (plain('cloth') && plain('lamp') && !C1.wear.cloak && !C1.wear.bag && !C1.wear.glow)),
    (o) => {
      C1.skin = o.id;
      // the whole outfit goes on, so pieces chosen one by one make way for it
      if (o.colors.leaf || o === SKINS[0]) (delete C1.wear.cloak, delete C1.wear.bag);
      if (o.colors.lamp || o === SKINS[0]) delete C1.wear.glow;
      if (o === SKINS[0]) S.look.cloth = S.look.lamp = 0;
    },
  );
  for (const k in WEAR) part(k);
  group(
    'Cottage',
    COTTAGE_THEMES,
    'theme',
    (o) => worn(COTTAGE_THEMES, C1.theme) === o && (o !== COTTAGE_THEMES[0] || plain('roof')),
    (o) => {
      C1.theme = o.id;
      if (o === COTTAGE_THEMES[0]) S.look.roof = 0;
    },
  );
  group(
    'Companions',
    COMPANIONS,
    'pet',
    (o) => C1.pet === o.id,
    (o) => (C1.pet = o ? o.id : null),
  );
  card.append(
    note,
    pill(
      'Back',
      () => {
        trying = null;
        back();
      },
      'gold',
    ),
  );
  card.scrollTop = at0;
}

function show(name) {
  const m = $('menu'),
    c = $('card');
  m.className = mode + (name === 'title' ? ' home' : '');
  m.hidden = false;
  $('hud').hidden = mode === 'title';
  c.innerHTML = '';
  const back = () => show(mode),
    add = (...n) => c.append(...n);
  const settings = () => show('settings'),
    gal = () => gallery(true),
    lines = (t) => t.map((s) => el('p', '', s));
  if (name === 'title') {
    if (hasSave)
      add(
        pill('Continue', () => (S.pro || pro ? play() : startFresh()), 'gold'),
        pill('New Garden', () => show('fresh')),
      );
    else add(pill('Play', () => startFresh(), 'gold'));
    add(
      pill('How to Play', () => show('how')),
      pill('Settings', settings),
      pill('Model Gallery', gal),
    );
  }
  if (name === 'fresh') {
    add(
      el('h2', '', 'Start a new garden?'),
      el(
        'p',
        '',
        'Your current garden has ' +
          S.dust +
          ' Glow Dust, ' +
          S.coins +
          ' Moon Coins and ' +
          ((k) => k + (k === 1 ? ' cottage upgrade' : ' cottage upgrades'))(S.up.filter((u) => u).length) +
          '. A new garden replaces it for good.',
      ),
      pill('Keep my garden', back, 'gold'),
      pill('Start fresh', startFresh),
    );
  }
  if (name === 'pause')
    add(
      el('h2', '', 'Paused'),
      pill('Resume', () => play(), 'gold'),
      seasonRow(),
      pill('Controls and Nightcrew Tips', () => show('how')),
      pill('Settings', settings),
      pill('Photo Mode', () => photo(true)),
      pill('Wardrobe', () => show('wardrobe')),
      pill('Style', () => {
        play();
        catTab = 1;
        panel('cat');
      }),
      pill('Model Gallery', gal),
      pill('Return to Title', () => {
        save(true);
        mode = 'title';
        mixer();
        show('title');
      }),
    );
  trying = null;
  if (name === 'wardrobe') wardrobe(c, back);
  if (name === 'how') {
    add(el('h2', '', 'How to play'));
    const d = el('dl');
    for (const [k, v] of [
      ['Move Luna', 'WASD, or click the ground'],
      ['Look around', 'Arrow keys, or drag with the right mouse button. On a phone, drag with two fingers'],
      [
        'Rotate camera',
        'Hold Q or E, or press the mouse wheel in and drag. Drag up or down to tilt. On a phone, twist two fingers',
      ],
      ['Back to Luna', 'L, or the Luna arrow at the edge of the screen. L twice also straightens the camera'],
      ['Tend a plant', 'Tap E, press Space, or click it. Hold Space to tend every bed you pass'],
      ['Plant All', 'F, fills the garden you are standing in'],
      ['Seeds', 'Click a seed at the bottom, or press 1 to 7'],
      ['Zoom', 'Mouse wheel, + and -, or pinch'],
      ['Journal', 'J, or the book button'],
      ['Tasks', 'T, or click the task board'],
      [
        'Seasons',
        'Spring, summer, autumn and winter take turns, ' +
          SEASON_NIGHTS +
          ' nights each. The badge by the moon shows which it is',
      ],
      ['Sky events', 'Watch the icon beside the moon. Collect fallen stars with E or a click'],
      ['Story', 'Follow the gold line at the top left. The task board shows every step'],
      [
        'Alchemy',
        'Craft elixirs, lantern oils and gifts at the table by the cottage, using plants from your basket',
      ],
      [
        'Spirit Critters',
        'Buy their homes in Build Mode or craft them. The ring shows how far each one reaches',
      ],
      [
        'Cozy Score',
        'Shown in Build Mode. Mix different decorations, keep them close together and light them well',
      ],
      [
        'Friendship',
        'Chat, give gifts and finish Nightly Tasks to earn hearts. Each friend has a story to share',
      ],
      ['Dream Postbox', 'Once it is mended, a letter comes each night, with something tucked inside'],
      ['Wishing Well', 'Once it is restored, you can make one wish each night'],
      [
        'Fishing',
        'At the Mirror Pond, in the south of the marsh. Wait for the float to dip, then press E, click or tap',
      ],
      ['Bramble', 'Bakes treats that help Luna for a little while'],
      [
        'Night sky',
        'Once the Observatory is built, ask Nimbus. Draw from star to star. One blessing each night',
      ],
      ['Sky lanterns', 'In Act 4, Silk sets up a stand by the Great Lantern. One wish each night'],
      ['Compass stones', 'Pebble can wake one in each area. Step on one to travel to another'],
      [
        'Hybrids',
        'Grow different crops in neighbouring beds. The task board has clues. Every near miss makes a new one more likely',
      ],
      [
        'Full Moon',
        'It comes every fourth night. When a story moment is ready for it, Luna can also ask it to come at once',
      ],
      [
        'Build Mode',
        'B. Click to pick up and place. While you hold something, scroll, R or Q and E turn it, with Shift for small steps. X puts it away',
      ],
      [
        'Shovel and Greenery',
        'In Build Mode. Paint paths, grass and water, and plant or dig up trees and bushes. Z takes back the last stroke',
      ],
      ['Colours', 'In Build Mode. Hold something wooden or a house and pick a colour in the bar, or press C'],
      [
        'Village',
        'In Build Mode. Each friend can have a house, once you reach 1 heart with them. Knock on the door to talk',
      ],
      ['Wardrobe', 'In the pause menu. Mix outfits, cloaks, hats, satchels and lantern lights'],
      ['Photo Mode', 'C, or the camera button'],
      ['Sound', 'M, or the speaker button'],
      ['Pause', 'Esc or P'],
    ])
      d.append(el('dt', '', k), el('dd', '', v));
    add(
      d,
      ...lines([
        'Hoots the owl sells seeds and buys Glow Dust. A different rare seed arrives with each moon phase.',
        'Nimbus the cat, on the cottage roof, builds upgrades. Pip the glow bug gives hints.',
        'Stay near home or glowing plants to keep your lantern bright.',
      ]),
      pill('Back', back, 'gold'),
    );
  }
  if (name === 'settings') {
    add(el('h2', '', 'Settings'));
    for (const [k, t, max] of [
      ['music', 'Music', 1],
      ['sfx', 'Sound effects', 1],
      ['amb', 'Night ambience', 1],
      ['glow', 'Glow', 1.6],
    ]) {
      const l = el('label', '', t),
        i = el('input');
      i.type = 'range';
      i.id = 'set-' + k;
      i.min = 0;
      i.max = max;
      i.step = 0.05;
      i.value = set[k];
      i.oninput = () => {
        wake();
        set[k] = +i.value;
        if (k !== 'glow' && set.mute) {
          set.mute = false;
          showMute();
        }
        saveSet();
        if (k === 'sfx') sfx.tap();
      };
      l.append(i);
      add(l);
      if (k === 'amb') {
        const q = el('label', 'check'),
          b = el('input');
        b.type = 'checkbox';
        b.id = 'set-ambon';
        b.checked = set.ambOn;
        b.onchange = () => {
          wake();
          set.ambOn = b.checked;
          if (b.checked && set.mute) {
            set.mute = false;
            showMute();
          }
          saveSet();
        };
        q.append(b, 'Play crickets, wind and night chords');
        add(q);
        // the tunes that Fennel left behind
        if (valleyTunes().length > 1) {
          const d = el('div', 'bbar'),
            draw = () => {
              d.replaceChildren(el('small', '', 'Valley tune'));
              for (const i of [-1, ...valleyTunes()]) {
                const p = pill(
                  i < 0 ? 'All in turn' : TUNES[i].n,
                  () => {
                    wake();
                    set.tune = i;
                    nextBar = 0;
                    saveSet();
                    draw();
                  },
                  'small' + ((set.tune ?? -1) === i ? ' gold' : ''),
                );
                p.setAttribute('aria-pressed', (set.tune ?? -1) === i);
                d.append(p);
              }
            };
          draw();
          add(d);
        }
      }
    }
    for (const [k, t] of [
      ['tips', 'Pip gives me tips'],
      ['edge', 'Move the view when the mouse rests at the edge of the screen'],
      ['back', 'Bring the view back when Luna walks with WASD'],
    ]) {
      const q = el('label', 'check'),
        b = el('input');
      b.type = 'checkbox';
      b.id = 'set-' + k;
      b.checked = set[k];
      b.onchange = () => {
        set[k] = b.checked;
        saveSet();
      };
      q.append(b, t);
      add(q);
    }
    add(
      el(
        'p',
        'camhint',
        matchMedia('(hover: hover)').matches
          ? 'Q / E or middle-drag to rotate camera'
          : 'Twist two fingers to rotate camera',
      ),
    );
    const two = el('div', 'two'),
      ex = pill('Export Save', () => show('export'));
    ex.disabled = !hasSave && !S.started;
    two.append(
      ex,
      pill('Import Save', () => show('import')),
    );
    add(two, pill('Back', back, 'gold'));
  }
  if (name === 'export') {
    save(true);
    const t = el('textarea'),
      n = el('p', 'note'),
      cp = pill(
        'Copy code',
        async () => {
          t.focus();
          t.select();
          let ok = false;
          try {
            await navigator.clipboard.writeText(t.value);
            ok = true;
          } catch (e) {
            try {
              ok = document.execCommand('copy');
            } catch (_) {}
          }
          n.textContent = ok
            ? 'Copied! Paste it somewhere safe.'
            : 'The code is selected. Press Ctrl+C or Cmd+C to copy it.';
        },
        'gold',
      );
    t.id = 'code-out';
    t.readOnly = true;
    t.setAttribute('aria-label', 'Your save code');
    t.value = asReal(exportCode);
    n.setAttribute('role', 'status');
    add(
      el('h2', '', 'Export Save'),
      el(
        'p',
        '',
        'This code holds your whole garden as it is now. Keep it in a note or a message to yourself.',
      ),
      t,
      n,
      cp,
      pill('Back', settings),
    );
  }
  if (name === 'import') {
    const t = el('textarea'),
      n = el('p', 'note');
    t.id = 'code-in';
    t.placeholder = 'LUNA-...';
    t.spellcheck = false;
    t.setAttribute('aria-label', 'Paste your save code');
    n.setAttribute('role', 'status');
    let got = null;
    const go = pill(
      'Check code',
      () => {
        if (got) {
          S = got;
          settle();
          save(true);
          sfx.big();
          play();
          say('Welcome back! Your garden is loaded.');
          return;
        }
        got = readCode(t.value);
        if (!got) {
          sfx.no();
          n.textContent = t.value.trim()
            ? 'That code is not complete. Copy all of it and try again.'
            : 'Paste your code in the box first.';
          return;
        }
        n.textContent =
          'Found a garden with ' +
          got.dust +
          ' Glow Dust, ' +
          got.coins +
          ' Moon Coins and ' +
          ((k) => k + (k === 1 ? ' upgrade.' : ' upgrades.'))(got.up.filter((u) => u).length) +
          (hasSave ? ' Loading it replaces the garden you have now.' : '');
        go.textContent = 'Load this garden';
      },
      'gold',
    );
    t.oninput = () => {
      got = null;
      go.textContent = 'Check code';
      n.textContent = '';
    };
    add(
      el('h2', '', 'Import Save'),
      el('p', '', 'Paste a code from Export Save.'),
      t,
      n,
      go,
      pill('Back', settings),
    );
  }
  c.scrollTop = 0;
  c.querySelector('button,input,textarea')?.focus({ preventScroll: true });
}

function play() {
  wake();
  mode = 'play';
  mixer();
  keys = {};
  fillTasks();
  S.started = true;
  save(true);
  $('menu').hidden = true;
  $('hud').hidden = !!pro;
  document.activeElement?.blur();
}

// tidy up after the garden changes completely
function settle() {
  pro = null;
  proBox.hidden = true;
  attach();
  syncLayout();
  zone = openZone(S.x, S.y);
  cam.x = S.x;
  cam.y = S.y - 80;
  fly.x = S.x - 60;
  fly.y = S.y;
  storyT = 1;
  fogA[1] = zoneOpen(1) ? 0 : 1;
  fogA[2] = zoneOpen(2) ? 0 : 1;
  plantQ = [];
  queue = [];
  goal = null;
  falls = [];
  streaks = [];
  parts = [];
  pops = [];
  trail = [];
  combo = comboT = 0;
  S.started = true;
}

function startFresh() {
  S = fresh();
  settle();
  tipT = 0;
  play();
  proStart();
  proBox.hidden = true;
  startScene('intro', CLEAR, INTRO, 16.4, 0);
}

function pause() {
  if (mode !== 'play') return;
  if (open) close();
  keys = {};
  goal = null;
  queue = [];
  follow = sweep = false;
  save(true);
  mode = 'pause';
  mixer();
  show('pause');
}

// --- Photo Mode: hides everything but the garden. Crops and the moon wait until you come back ---
let shot = { from: 'play', zoom: 1, t: 0, drag: null, see: true };

// See-through: whether things still fade when Luna is behind them. It only matters in Photo Mode, and is on again after it
const seeB = pill('', () => seeThrough(!shot.see), 'small see');

function seeThrough(on) {
  shot.see = on;
  seeB.innerHTML = '<i aria-hidden="true"></i>';
  seeB.append('See-through: ' + (on ? 'On' : 'Off'));
  seeB.setAttribute('aria-pressed', on);
  seeB.title = on ? 'Things fade when Luna is behind them' : 'Everything stays solid';
  if (mode === 'photo') photoHint();
}

$('shotx').before(seeB);
const allSolid = () => mode === 'photo' && !shot.see;

function photoHint() {
  shot.t = 3.2;
  $('shot').classList.add('on');
}

function photo(on) {
  if (on) {
    if (mode !== 'play' && mode !== 'pause') return;
    if (open) close();
    shot = { from: mode, zoom: set.zoom, t: 0, drag: null, see: true };
    seeThrough(true);
    goal = null;
    queue = [];
    keys = {};
    follow = sweep = false;
    mode = 'photo';
    $('menu').hidden = $('hud').hidden = true;
    $('shot').hidden = false;
    photoHint();
    document.activeElement?.blur();
  } else {
    set.zoom = shot.zoom;
    shot.see = true;
    mode = shot.from;
    $('shot').hidden = true;
    $('shot').classList.remove('on');
    mode === 'pause' ? show('pause') : ($('hud').hidden = false);
  }
  mixer();
}

$('shotx').onclick = () => photo(false);

let gal = {
  i: 0,
  yaw: 0.4,
  pitch: 0.34,
  spin: 0,
  zoom: 1,
  z: 1,
  rest: 9,
  old: false,
  drag: null,
  from: 'title',
  todo: [],
};

const resetView = () => {
  gal.yaw = 0.4;
  gal.pitch = 0.34;
  gal.spin = 0;
  gal.zoom = 1;
  gal.rest = 9;
};

function gallery(on) {
  if (on) {
    gal.from = mode;
    mode = 'gallery';
    $('menu').hidden = true;
    $('hud').hidden = true;
    $('gal').hidden = false;
    if (!$('thumbs').children.length) {
      MODELS.forEach(([k, n], i) => {
        const b = el('button', 'thumb');
        b.type = 'button';
        b.append(el('span', 'ph'), el('span', '', n));
        b.onclick = () => pickModel(i);
        $('thumbs').append(b);
        gal.todo.push(i);
      });
    }
    [...$('thumbs').children].forEach((t, i) => {
      const s = secret(i);
      t.classList.toggle('secret', s);
      t.lastChild.textContent = s ? '???' : MODELS[i][1];
    });
    pickModel(gal.i);
  } else {
    document.body.style.background = glc.style.filter = '';
    mode = gal.from;
    $('gal').hidden = true;
    show(mode);
  }
}

const secret = (i) => {
  const m = /^crop(\d+)$/.exec(MODELS[i][0]);
  return !!m && +m[1] >= FIRST_HYB && !S.hyb[m[1] - FIRST_HYB];
};

function pickModel(i) {
  sfx.tap();
  gal.i = (i + MODELS.length) % MODELS.length;
  resetView();
  gal.z = 0.86;
  $('gold').hidden = !plainMk[MODELS[gal.i][0]];
  const [, n, d, bi] = MODELS[gal.i],
    m = MOODS[bi];
  document.body.style.background = `radial-gradient(circle at 34% 46%,${m.c1},${m.c2} 58%,${m.c3})`;
  $('gmood').textContent = 'Mood: ' + m.n;
  $('gmood').style.color = m.acc;
  const sec = secret(gal.i);
  $('gname').textContent = sec ? '???' : n;
  $('gnote').textContent = sec ? CROPS[+MODELS[gal.i][0].slice(4)].hint : d;
  glc.style.filter = sec ? 'brightness(.16)' : '';
  $('gcount').textContent = gal.i + 1 + ' of ' + MODELS.length;
  [...$('thumbs').children].forEach((b, j) => b.classList.toggle('sel', j === gal.i));
  $('thumbs').children[gal.i].scrollIntoView({ block: 'nearest', inline: 'nearest' });
}

$('ev').onclick = () => {
  $('ev').blur();
  if (mode === 'play' && !open && S.sky.k) {
    say(SKIES[S.sky.k].n + ': ' + Math.ceil(S.sky.t) + ' seconds left. ' + SKIES[S.sky.k].d);
    msgT = 5;
  }
};

$('gprev').onclick = () => pickModel(gal.i - 1);

$('gnext').onclick = () => pickModel(gal.i + 1);

$('gback').onclick = () => gallery(false);

$('greset').onclick = resetView;

$('gold').onclick = () => {
  gal.old = !gal.old;
  $('gold').textContent = gal.old ? 'Show garden model' : 'Show other version';
};

// --- on-screen information ---
let hudKey = '';

function moonIcon(x, s, ph, frac) {
  x.clearRect(0, 0, s, s);
  const c = s / 2,
    r = s * 0.33;
  x.lineWidth = s * 0.055;
  x.strokeStyle = '#ffffff2e';
  x.beginPath();
  x.arc(c, c, s * 0.44, 0, TAU);
  x.stroke();
  x.strokeStyle = '#ffd98a';
  x.lineCap = 'round';
  x.beginPath();
  x.arc(c, c, s * 0.44, -Math.PI / 2, -Math.PI / 2 + TAU * Math.max(0.01, frac));
  x.stroke();
  x.fillStyle = '#4a4a80';
  x.beginPath();
  x.arc(c, c, r, 0, TAU);
  x.fill();
  if (ph) {
    x.fillStyle = '#ffefc2';
    x.shadowColor = '#ffd98a';
    x.shadowBlur = s * 0.12;
    x.beginPath();
    x.arc(c, c, r, -Math.PI / 2, Math.PI / 2);
    const k = [0, 0.55, 0, -1][ph];
    x.ellipse(c, c, Math.abs(k) * r, r, 0, Math.PI / 2, -Math.PI / 2, k > 0);
    x.fill();
    x.shadowBlur = 0;
  }
  x.fillStyle = '#d9bf8f66';
  if (ph === 3)
    for (const [a, b, q] of [
      [-0.3, -0.2, 0.18],
      [0.3, 0.25, 0.22],
      [-0.1, 0.45, 0.12],
    ]) {
      x.beginPath();
      x.arc(c + a * r, c + b * r, q * r, 0, TAU);
      x.fill();
    }
}

const chips = CROPS.map((c, i) => {
  const b = el('button', 'chip');
  b.type = 'button';
  b.append(icon('crop' + i), el('span'));
  b.onclick = () => {
    b.blur();
    choose(i);
  };
  $('seeds').append(b);
  return b;
});

function choose(i) {
  if (mode !== 'play') return;
  sfx.tap();
  if (glassAt() && i < 3 && S.seeds[i]) {
    // with a greenhouse, the garden seeds can be picked too
    S.sel = S.sel === i ? -1 : i;
    say(
      S.sel === i
        ? 'Greenhouse beds will get ' + many(i) + '. Outside, they still grow only in the ' + ZONES[i].n + '.'
        : 'Greenhouse beds will get whichever seed makes the best pair.',
    );
  } else if (i < 3) {
    S.sel = -1;
    say(CROPS[i].n + ' seeds grow in the ' + ZONES[i].n + '.');
  } else if (S.seeds[i]) {
    S.sel = S.sel === i ? -1 : i;
    say(S.sel === i ? 'Planting ' + many(i) + ' next. They grow in any garden.' : 'Back to the local seeds.');
  }
  save(true);
}

// the story line and the tasks share one column
const quest = el('div'),
  storyB = el('button'),
  fxB = el('div');

// what else there is to do: friends who asked for something, and everything in the valley that is waiting.
// Pressing one of them shows the way, and the last line opens the Task Board
const todoB = el('div');
todoB.id = 'todo';
let todoL = [],
  todoT = 0;

function todoList() {
  if (performance.now() - todoT < 500) return todoL;
  todoT = performance.now();
  todoL = [];
  FRIENDS.forEach((w, i) => {
    const q = questStep(i);
    if (!q) return;
    const told1 = S.qseen[i] > S.quest[i];
    todoL.push({
      c: 'pal',
      d: told1 ? q.t : CAST[w].n + ' has something to tell you',
      on: track === i,
      go: () => {
        if (!told1 || !questSpot(i)) return panel('tasks');
        track = track === i ? -1 : i;
        if (track === i) say('Follow the pink arrow to find it.');
      },
    });
  });
  for (const q of sideList())
    todoL.push({
      c: 'side',
      d: q.id === sideOn ? q.d : q.n,
      on: q.id === sideOn,
      go: () => {
        follow1(q.id === sideOn ? '' : q.id);
        if (sideOn) say(q.n + '. Follow the blue arrow.');
      },
    });
  todoL.sort((a, b) => b.on - a.on);
  return todoL;
}

function todoDraw() {
  const show = innerWidth > 760 ? 3 : 1,
    l = todoL.slice(0, show),
    more = todoL.length - l.length;
  todoB.innerHTML = '';
  todoB.hidden = !l.length;
  if (!l.length) return;
  todoB.append(el('small', '', 'Also to do'));
  const line = (c, t, f) => {
    const b = el('button', c, t);
    b.type = 'button';
    b.onclick = () => {
      b.blur();
      if (mode !== 'play' || open || ride) return;
      f();
      todoT = 0;
      hudKey = '';
    };
    todoB.append(b);
  };
  for (const q of l) line(q.c + (q.on ? ' on' : ''), q.d, q.go);
  if (more) line('more', '+ ' + more + ' more on the Task Board', () => panel('tasks'));
}

quest.id = 'quest';
fxB.id = 'fx';
storyB.id = 'story';
storyB.type = 'button';
storyB.title = 'Your story objective';
storyB.onclick = () => {
  storyB.blur();
  if (mode === 'play' && !open) panel('tasks');
};
{
  const t = $('tasks');
  t.replaceWith(quest);
  quest.append(storyB, fxB, todoB, t);
}

function hud() {
  const z = openZone(S.x, S.y),
    ph = phase(),
    now = inGlass() ? glassSeed(S.plots.find((p) => p.g && !p.s) || S.plots.find((p) => p.g)) : seedFor(z),
    k = [
      S.dust,
      S.coins,
      S.seeds,
      now,
      z,
      ph,
      Math.floor(S.moon),
      S.q.map((q) => q.h + qKey(q)),
      savedT > 0,
      combo,
      S.jr.nw,
      S.sky.k,
      S.act,
      storyText(),
      todoList()
        .map((q) => q.d + q.on)
        .join('|'),
      innerWidth > 760,
      Math.ceil(S.fx.dewdrop),
      Math.ceil(S.fx.glimmer),
    ].join();
  $('fill').style.transform = 'scaleX(' + S.lan / 100 + ')';
  if (k === hudKey) return;
  hudKey = k;
  $('dust').textContent = S.dust;
  $('coins').textContent = S.coins;
  $('zn').textContent = ZONES[z].n;
  $('pn').textContent = PHASES[ph];
  moonIcon($('moon').getContext('2d'), 112, ph, (S.moon % PHASE_T) / PHASE_T);
  chips.forEach((b, i) => {
    b.hidden = i > 2 && !S.seeds[i];
    b.lastChild.textContent = S.seeds[i];
    b.classList.toggle('sel', i === now);
    b.title = CROPS[i].n + ' seeds: ' + S.seeds[i];
    b.setAttribute('aria-label', b.title);
  });
  const done = S.q.filter((q) => q.h >= q.n).length;
  $('badge').hidden = !done;
  $('badge').textContent = done;
  {
    const k = SKIES[S.sky.k],
      e = $('ev');
    e.hidden = !k;
    if (k) {
      e.innerHTML =
        '<svg viewBox="0 0 24 24" fill="none" stroke="' +
        k.c +
        '" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round">' +
        k.i +
        '</svg>';
      e.dataset.tip = k.n + ': ' + k.d;
      e.setAttribute('aria-label', k.n + '. ' + k.d);
    }
  }
  const nj = S.jr.nw.reduce((a, b) => a + b, 0);
  $('jbadge').hidden = !nj;
  $('jbadge').textContent = nj;
  fxB.innerHTML = '';
  for (const q in S.fx)
    if (S.fx[q] > 0) {
      const d = el('span', '', Math.ceil(S.fx[q]) + 's');
      d.title = recipeOf(q).n;
      d.setAttribute('aria-label', recipeOf(q).n + ', ' + Math.ceil(S.fx[q]) + ' seconds left');
      d.prepend(icon(q));
      fxB.append(d);
    }
  fxB.hidden = !fxB.children.length;
  storyB.innerHTML = '';
  storyB.append(
    el('small', '', S.fest ? 'After the festival' : 'Act ' + S.act + ': ' + STORY[S.act - 1].n),
    el('span', '', storyText()),
  );
  const l = $('tasks');
  l.innerHTML = '';
  l.append(el('small', '', 'Tonight’s tasks'));
  for (const q of S.q)
    l.append(
      el('div', q.h >= q.n ? 'ok' : '', qText(q) + (q.n > 1 ? ' ' + q.h + '/' + q.n : q.h ? ' (done)' : '')),
    );
  todoDraw();
  $('saved').classList.toggle('on', savedT > 0);
}

/* ===== Build Mode: place, move, turn and put away. Crops and the moon wait while you design ===== */
const bld = {
  held: null,
  isNew: false,
  old: null,
  why: '',
  hover: null,
  ptr: null,
  off: { x: 0, y: 0 },
  pan: null,
  downAt: null,
  pay: 'coins',
  touch: false,
  zoom: 1,
  turn: {},
  style: {}, // the last colours chosen for each kind
  brush: 2, // what the shovel paints: a t from GROUNDS
  size: 1, // and how many tiles wide
  dig: false, // digging up greenery
  stroke: null, // the painting or digging going on right now
  past: [], // what Undo takes back, newest last
};

const shovelling = () => mode === 'build' && bld.tab === SHOVEL && !bld.held,
  digging = () => mode === 'build' && bld.tab === GREENERY && bld.dig && !bld.held;

// the tiles under the brush, when the pointer is at x, y on the ground
function brushTiles(x, y) {
  const n = bld.size,
    o = ((n - 1) * TILE) / 2,
    out = [];
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) out.push(tileIx(x - o + i * TILE, y - o + j * TILE));
  return out;
}

// paints from the last place to this one, so a quick drag leaves no holes
function paintTo(mx, my) {
  const p = ground(mx, my),
    k = bld.stroke;
  if (!p || !k) return;
  const a = k.at || p,
    n = Math.max(1, Math.ceil(Math.hypot(p.x - a.x, p.y - a.y) / 18));
  let why = '',
    hits = 0;
  for (let q = 1; q <= n; q++)
    for (const i of brushTiles(a.x + ((p.x - a.x) * q) / n, a.y + ((p.y - a.y) * q) / n)) {
      if (i >= 0 && turf[i] === bld.brush) continue;
      const no = whyNotTile(i, bld.brush, k.feet);
      if (no) {
        why = no;
        continue;
      }
      turf[i] = bld.brush;
      hits++;
      const c = tileMid(i);
      if (k.n++ % 2 === 0)
        sparkle(c.x, 6, c.y, ['#d9c8f2', '#a9e0b8', '#e8c9ae', '#9fe8f0'][bld.brush], 3, 0.45);
    }
  k.at = p;
  if (hits) {
    showTiles();
    if (T - k.snd > 0.09) {
      k.snd = T;
      sfx.plant(((k.n * 3) % 9) + 1);
    }
  } else if (why && !k.n && !k.told) {
    k.told = true;
    say(why + '.');
    sfx.no();
  }
}

// digs up the plant under the pointer
function digAt(mx, my) {
  const o = pickAt(mx, my, (o) => KIND[o.k]?.free);
  if (!o || !bld.stroke) return;
  S.objs.splice(S.objs.indexOf(o), 1);
  dropNode(o);
  bld.stroke.dug.push(o);
  bld.hover = null;
  sparkle(o.x, 26, o.y, '#a9d8a0', 16, 0.9);
  sfx.tap();
}

function startStroke(x, y) {
  bld.stroke = {
    t: performance.now(),
    was: S.tiles,
    feet: bld.brush === 3 ? waterFeet() : [],
    at: null,
    n: 0,
    snd: -1,
    dug: [],
  };
  bld.hover = null;
  digging() ? digAt(x, y) : paintTo(x, y);
}

function endStroke(cancel) {
  const k = bld.stroke;
  bld.stroke = null;
  if (!k) return;
  if (cancel) {
    loadTiles(k.was);
    for (const o of k.dug) {
      S.objs.push(o);
      settleNode(o);
    }
    return;
  }
  if (!k.n && !k.dug.length) return;
  S.tiles = packTiles();
  bld.past.push(k);
  if (bld.past.length > 30) bld.past.shift();
  refresh();
  save();
  if (bld.past.length === 1) palette(); // Undo has something to do now
}

function undoStroke() {
  const k = bld.past.pop();
  if (!k) return;
  if (k.n) {
    const now = turf.slice(),
      feet = waterFeet();
    loadTiles(k.was);
    // water does not come back where something has been placed since
    turf.forEach((v, i) => {
      if (v === 3 && now[i] !== 3 && whyNotTile(i, 3, feet)) turf[i] = now[i];
    });
    showTiles();
    S.tiles = packTiles();
  }
  for (const o of k.dug)
    if (!whyNot(o)) {
      S.objs.push(o);
      settleNode(o);
    }
  refresh();
  save();
  sfx.tap();
  palette();
}

function build(on) {
  if (on && inWood(S, 0.965)) {
    say('This place is lovely just as it is.');
    return;
  }
  if (on) {
    if (mode !== 'play' || ride) return;
    jarGame = tag = null;
    if (open) close();
    goal = null;
    queue = [];
    keys = {};
    follow = sweep = false;
    for (const q of plantQ) if (!q.p.s) tend(q.p, true);
    plantQ = [];
    mode = 'build';
    bld.zoom = set.zoom;
    set.zoom = clamp(set.zoom * 0.72, 0.45, 2.2);
    bld.hover = bld.ptr = bld.pan = null;
    bld.tab ??= 0;
    moveCam(0, 60); // the bar hides the bottom of the screen, so look a little further down
    bld.info = false;
    $('hud').classList.add('building');
    $('bdock').hidden = false;
    sfx.tap();
    palette();
  } else {
    endStroke();
    bld.past = [];
    bld.dig = false;
    if (bld.held) cancelHeld();
    clearBridges();
    set.zoom = bld.zoom;
    mode = 'play';
    $('hud').classList.remove('building');
    $('bdock').hidden = true;
    hudKey = '';
    keys = {};
    refresh();
    save();
  }
  mixer();
}

function pickUp(o) {
  bld.held = o;
  bld.isNew = false;
  bld.old = { x: o.x, y: o.y, rot: o.rot || 0, v: o.v };
  bld.spin = 0;
  bld.why = '';
  sfx.tap();
  palette();
}

// a slightly different size and turn for every plant, so a grove never looks copied
const shuffle = (o) => {
  o.rot = Math.floor(Math.random() * 24) * 15;
  o.sc = Math.round(rnd(0.84, 1.2) * 50) / 50;
};
// the switch in Build Mode. Off: every new one faces the same way as the last
const spins = (k) => !!KIND[k]?.free || SPINS.includes(k),
  freshTurn = (o) => {
    const k = kindOf(o);
    if (!spins(k) || set.spin === false) return;
    KIND[k].free ? shuffle(o) : (o.rot = Math.floor(Math.random() * 24) * 15);
  };

function newItem(k, quiet) {
  const inStore = S.store[k] > 0;
  if (!inStore && !KIND[k].cost && !KIND[k].free) return false;
  if (!inStore && lockText(k)) {
    if (!quiet) {
      say(KIND[k].n + ': ' + lockText(k) + '.');
      sfx.no();
    }
    return false;
  }
  if (!inStore && !canPay(k)) {
    if (!quiet) {
      say(
        'You need ' +
          KIND[k].cost +
          (bld.pay === 'dust' ? ' Glow Dust' : ' Moon Coins') +
          ' for a ' +
          KIND[k].n.toLowerCase() +
          '.',
      );
      sfx.no();
    }
    return false;
  }
  if (KIND[k].one && !inStore && S.objs.some((o) => o.k === k)) {
    if (!quiet) {
      say(KIND[k].n + ' is already in your village. Click it to move it.');
      sfx.no();
    }
    return false;
  }
  if (CRITTERS[k] && !inStore && !homeRoom(k)) {
    if (!quiet)
      say('The valley has room for ' + MAXHOMES + ' ' + CRITTERS[k].n + ' homes, and you have them all.');
    return false;
  }
  if (isBed(k) ? S.plots.filter((p) => !p.w && !p.g).length >= MAXBEDS : S.objs.length >= MAXOBJ) {
    if (!quiet) say('That is as many as the valley can hold.');
    return false;
  }
  if (bld.held) cancelHeld();
  const p = (bld.ptr && !bld.touch && ground(bld.ptr.x, bld.ptr.y)) || cam,
    o = isBed(k) ? { x: p.x, y: p.y, rot: 0, z: 0, c: 0, s: 0, t: 0 } : { k, x: p.x, y: p.y, rot: 0 };
  if (k === 'stonebed') o.st = 1;
  o.rot = bld.turn[k] || 0;
  freshTurn(o);
  if (TINTED.has(k) && bld.style[k]) o.v = bld.style[k];
  bld.spin = 0;
  bld.held = o;
  bld.isNew = true;
  bld.off = { x: 0, y: 0 };
  moveHeld(p.x, p.y);
  if (!quiet) sfx.tap();
  palette();
  return true;
}

// Beds click together: close to another bed that faces the same way, the held one lines up edge to edge with it
function besideBed(o, x, y) {
  let best = null,
    bd = 20;
  for (const p of S.plots) {
    if (p === o || p.w || p.g || Math.abs(p.x - x) > 130 || Math.abs(p.y - y) > 130) continue;
    if (Math.abs(((o.rot || 0) - (p.rot || 0)) % 180) > 0.5) continue;
    for (const [u, v] of [
      [-87, 0],
      [87, 0],
      [0, -69],
      [0, 69],
    ]) {
      const c = at(p, u, v),
        d = Math.hypot(c.x - x, c.y - y);
      if (d < bd) {
        const was = { x: o.x, y: o.y };
        Object.assign(o, { x: Math.round(c.x), y: Math.round(c.y) });
        const ok = !whyNot(o);
        Object.assign(o, was);
        if (!ok) continue;
        bd = d;
        best = { x: Math.round(c.x), y: Math.round(c.y) };
      }
    }
  }
  return best;
}

function moveHeld(x, y) {
  const o = bld.held,
    a = edgeD(x, y);
  if (a > 1.02) {
    x = WX + ((x - WX) / a) * 1.02;
    y = WY + ((y - WY) / a) * 1.02;
  }
  o.x = Math.round(x / 10) * 10;
  o.y = Math.round(y / 10) * 10;
  const q = o.k === 'bridge' ? besideBridge(o, x, y) : isBed(kindOf(o)) && besideBed(o, x, y);
  if (q) Object.assign(o, q);
  settleHeld();
  relight();
  bld.why = whyNot(o);
}

// Turns the held object to the next multiple of step degrees. d is 1 for clockwise, -1 for back.
// The object has its new turn at once. bld.spin is only how far the picture still has to travel
function turnHeld(d = 1, step = 45) {
  if (!bld.held && bld.hover) pickUp(bld.hover);
  const o = bld.held;
  if (!o) return;
  const was = o.rot || 0,
    to = d > 0 ? (Math.floor(was / step + 1e-6) + 1) * step : (Math.ceil(was / step - 1e-6) - 1) * step;
  o.rot = wrap360(to);
  bld.spin = clamp((bld.spin || 0) + to - was, -180, 180);
  bld.turn[kindOf(o)] = o.rot;
  settleHeld();
  relight();
  bld.why = whyNot(o);
  showTurn();
  sfx.tap();
}

const showTurn = () => {
  const q = $('turnA');
  if (q && bld.held) q.textContent = (bld.held.rot || 0) + '°';
};

// the held object as it looks right now, part way through a turn
const heldLook = () => ({ ...bld.held, rot: (bld.held.rot || 0) - (bld.spin || 0) });

// puts the model where that look says
function settleHeld() {
  const o = bld.held,
    rot = o.rot || 0;
  o.rot = rot - (bld.spin || 0);
  settleNode(o);
  o.rot = rot;
}

function spinTick(dt) {
  if (!bld.held || !bld.spin) return;
  bld.spin *= Math.pow(0.00002, dt);
  if (Math.abs(bld.spin) < 0.4) bld.spin = 0;
  settleHeld();
  if (!bld.spin) relight();
}

// One click of a mouse wheel is one turn. A trackpad sends many tiny moves instead, so those are added up
let wheelSum = 0,
  wheelAt = -1e3, // the last wheel movement of any size
  wheelLast = -1e3; // the last one that turned something

function wheelTurn(e) {
  const now = performance.now(),
    v = (e.deltaY || e.deltaX) * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 400 : 1),
    first = now - wheelAt > 260;
  wheelAt = now;
  if (first || v * wheelSum < 0) wheelSum = 0;
  wheelSum = clamp(wheelSum + v, -120, 120);
  // a short pause after each turn, so one long swipe does not send it spinning
  if (now - wheelLast < 85) return;
  if (Math.abs(v) < 50 && Math.abs(wheelSum) < 90 && !(first && Math.abs(v) >= 3)) return;
  wheelLast = now;
  wheelSum = 0;
  turnHeld(v > 0 ? 1 : -1, e.shiftKey ? 15 : 45);
}

function dropHeld() {
  const o = bld.held;
  if (!o) return;
  if (bld.spin) {
    bld.spin = 0;
    settleNode(o);
  }
  const k = kindOf(o),
    was = bld.isNew;
  bld.why = whyNot(o);
  if (bld.why) {
    say(bld.why + '.');
    sfx.no();
    return;
  }
  if (was) {
    if (S.store[k] > 0) S.store[k]--;
    else S[bld.pay] -= KIND[k].cost;
    (isBed(k) ? S.plots : S.objs).push(o);
    if (k === 'beetleHome' && !chestAt()) {
      addChest(S, o);
      settleNode(chestAt());
      say('A Pebble-Beetle moves in, and brings a Harvest Chest!');
    } else if (CRITTERS[k]) say('A ' + CRITTERS[k].n + ' moves in! ' + homeText(o));
    if (CRITTERS[k]) {
      msgT = 5;
      sfx.jingle();
    }
  }
  if (isBed(k)) {
    o.z = openZone(o.x, o.y);
    if (!o.s) o.c = o.z;
  }
  if (was || o.x !== bld.old.x || o.y !== bld.old.y || (o.rot || 0) !== bld.old.rot) S.sc.build++;
  if (MOVED.includes(k) && (o.x !== bld.old.x || o.y !== bld.old.y || (o.rot || 0) !== bld.old.rot))
    S.jr.moved++;
  bld.held = null;
  if (isHouse(k)) {
    syncHouses();
    if (was) {
      const w = FRIENDS.find((w) => HOUSES[w]?.k === k);
      say(CAST[w].n + ' has a home in your village!');
      msgT = 5;
      sfx.hybrid();
      sparkle(o.x, 70, o.y, '#ffd98a', 60, 1.8);
    }
  }
  refresh();
  syncStory();
  save();
  sfx.plant((Math.round((o.rot || 0) / STEP22) % 16) + 2);
  sparkle(o.x, 14, o.y, '#ffe08a', 16, 0.8);
  if (k === 'bridge' && looseEnds(o, allBridges())) {
    say(
      'Now add another bridge to its open end, until it reaches land. Unfinished ones go back into storage.',
    );
    msgT = 6;
  }
  if (was && !bld.touch && (KIND[k].free || (KIND[k].cost && KIND[k].cost <= 20))) newItem(k, true);
  palette();
}

function cancelHeld() {
  const o = bld.held;
  bld.held = null;
  bld.spin = 0;
  if (!o) return;
  if (bld.isNew) dropNode(o);
  else {
    if (o.v !== bld.old.v) dropNode(o); // its old colours come back too
    Object.assign(o, bld.old);
    if (!o.v) delete o.v;
    settleNode(o);
  }
  relight();
  palette();
}

function stash() {
  const o = bld.held;
  if (!o) return;
  if (bld.isNew) {
    cancelHeld();
    return;
  }
  const k = kindOf(o);
  if (KIND[k].fix) {
    say((k === 'stall' ? '' : 'The ') + KIND[k].n + ' can move, but it cannot be put away.');
    sfx.no();
    return;
  }
  if (o.s === 1 && isBed(k)) {
    say('Something is growing here. Harvest it before you put the bed away.');
    sfx.no();
    return;
  }
  bld.held = null;
  const L = isBed(k) ? S.plots : S.objs;
  L.splice(L.indexOf(o), 1);
  dropNode(o);
  if (!KIND[k].free) S.store[k] = (S.store[k] || 0) + 1;
  if (isHouse(k)) syncHouses();
  refresh();
  save();
  sfx.tap();
  say(KIND[k].free ? KIND[k].n + ' dug up.' : KIND[k].n + ' put away. You can place it again for free.');
  palette();
}

// which object is under the pointer
function pickAt(mx, my, only) {
  let best = null,
    bd = 1;
  const p = ground(mx, my);
  for (const o of things()) {
    if (o.w || o.g || (only && !only(o)) || fogged(o.x, o.y)) continue;
    const K = KIND[kindOf(o)],
      q = o.sc || 1,
      a = scr(o.x, 0, o.y);
    if (a.x < -300 || a.x > vw + 300 || a.y < -100 || a.y > vh + 400) continue;
    const b = scr(o.x, K.h * q, o.y),
      t = clamp((a.y - my) / (a.y - b.y || 1), 0, 1);
    let d = Math.hypot(a.x + (b.x - a.x) * t - mx, a.y + (b.y - a.y) * t - my) / Math.max(18, K.pr * q * a.s);
    if (p) {
      const f = foot(o),
        [u, v] = local(f, p.x, p.y);
      if (Math.abs(u) < f.w && Math.abs(v) < f.d) d = Math.min(d, 0.5 * Math.hypot(u / f.w, v / f.d));
    }
    if (d < bd) {
      bd = d;
      best = o;
    }
  }
  return best;
}

function follow3() {
  const h = bld.held,
    p = bld.ptr && ground(bld.ptr.x, bld.ptr.y);
  if (h && p) moveHeld(p.x + bld.off.x, p.y + bld.off.y);
}

const grab = (o, x, y) => {
  const p = ground(x, y);
  bld.off = p ? { x: o.x - p.x, y: o.y - p.y } : { x: 0, y: 0 };
};

const buildPtr = {
  down(e) {
    bld.touch = e.pointerType !== 'mouse';
    bld.ptr = { x: e.clientX, y: e.clientY };
    if (fingers.size === 2) {
      const [a, b] = [...fingers.values()];
      pinch = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) / set.zoom;
      bld.pan = bld.downAt = null;
      endStroke(true); // it was the start of a pinch, not a dab of paint
      bld.two = { x: (a.clientX + b.clientX) / 2, y: (a.clientY + b.clientY) / 2 };
      return;
    }
    // right or middle button: move the view. A plain right click is handled in lift()
    if (e.button || e.ctrlKey) {
      startOrbit(e);
      return;
    }
    try {
      cv.setPointerCapture(e.pointerId);
    } catch (_) {}
    if (shovelling() || digging()) {
      startStroke(e.clientX, e.clientY);
      return;
    }
    bld.downAt = { x: e.clientX, y: e.clientY, had: !!bld.held };
    if (bld.held) {
      if (bld.touch) grab(bld.held, e.clientX, e.clientY);
      return;
    }
    const o = pickAt(e.clientX, e.clientY);
    if (o) {
      pickUp(o);
      grab(o, e.clientX, e.clientY);
    } else bld.pan = { x: e.clientX, y: e.clientY };
  },
  move(e) {
    bld.ptr = { x: e.clientX, y: e.clientY };
    if (fingers.size === 2 && pinch) {
      const [a, b] = [...fingers.values()];
      set.zoom = clamp(Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) / pinch, 0.45, 2.2);
      twist(a, b);
      // two fingers also move the view
      const q = { x: (a.clientX + b.clientX) / 2, y: (a.clientY + b.clientY) / 2 };
      if (bld.two) slideCam(q.x - bld.two.x, q.y - bld.two.y);
      bld.two = q;
      return;
    }
    if (bld.stroke) {
      if (fingers.size) digging() ? digAt(e.clientX, e.clientY) : paintTo(e.clientX, e.clientY);
      return;
    }
    if (shovelling()) {
      bld.hover = null;
      return;
    }
    if (bld.pan && fingers.size) {
      slideCam(e.clientX - bld.pan.x, e.clientY - bld.pan.y);
      bld.pan = { x: e.clientX, y: e.clientY };
    } else if (bld.held) {
      if (!bld.touch || fingers.size) follow3();
    } else if (!bld.touch)
      bld.hover = pickAt(e.clientX, e.clientY, digging() ? (o) => KIND[o.k]?.free : null);
  },
  up(e) {
    if (bld.stroke) {
      endStroke();
      return;
    }
    const d = bld.downAt;
    bld.downAt = bld.pan = null;
    if (!bld.held || !d || bld.touch) return;
    if (d.had || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 14) dropHeld();
  },
};

// gives the held thing other colours
function setSwatch(v) {
  const o = bld.held;
  if (!o || !TINTED.has(kindOf(o))) return;
  if (v) o.v = v;
  else delete o.v;
  bld.style[kindOf(o)] = v;
  dropNode(o);
  settleHeld();
  sfx.tap();
  palette();
}

const setDig = (on) => {
  bld.dig = on;
  bld.hover = null;
  palette();
};

function buildKey(e) {
  const c = e.code;
  if (c === 'KeyZ' && !bld.held) {
    e.preventDefault();
    undoStroke();
    return;
  }
  if (e.ctrlKey || e.metaKey) return;
  if (c === 'Escape') bld.held ? cancelHeld() : bld.dig ? setDig(false) : build(false);
  else if (c === 'KeyB' && !e.repeat) build(false);
  else if (c === 'KeyR' || (c === 'KeyE' && bld.held)) turnHeld(1, e.shiftKey ? 15 : 45);
  else if (c === 'KeyQ' && bld.held) turnHeld(-1, e.shiftKey ? 15 : 45);
  else if (c === 'KeyC' && bld.held) {
    let v = bld.held.v || 0;
    do v = (v + 1) % SWATCHES.length;
    while (!swatchOk(v, kindOf(bld.held)));
    if (!e.repeat) setSwatch(v);
  } else if (c === 'Delete' || c === 'Backspace' || c === 'KeyX') stash();
  else if (c === 'Enter') dropHeld();
  else if (c === 'KeyL' || c === 'Home') e.repeat || resetAngle();
  else if (c === 'Equal' || c === 'NumpadAdd') set.zoom = clamp(set.zoom * 1.12, 0.45, 2.2);
  else if (c === 'Minus' || c === 'NumpadSubtract') set.zoom = clamp(set.zoom / 1.12, 0.45, 2.2);
  else keys[c] = true;
  if (/^(Arrow|Space|Enter|Backspace)/.test(c)) e.preventDefault();
}

function buildTick(dt) {
  spinTick(dt);
  if (msgT > 0 && (msgT -= dt) <= 0) $('msg').classList.remove('on');
  if (savedT > 0) savedT -= dt;
  let dx = !!(keys.KeyD || keys.ArrowRight) - !!(keys.KeyA || keys.ArrowLeft),
    dy = !!(keys.KeyS || keys.ArrowDown) - !!(keys.KeyW || keys.ArrowUp);
  const p = bld.ptr;
  if (bld.held && p && !bld.touch && !orb) {
    if (p.x < 44) dx -= 1;
    if (p.x > vw - 44) dx += 1;
    if (p.y < 44) dy -= 1;
  }
  if (dx || dy) {
    const v = (620 / Math.sqrt(set.zoom)) * dt;
    moveCam(dx * v, dy * v);
    if (bld.held && p && !bld.touch) follow3();
  }
  hud();
}

// draws an object's footprint on the ground
const shapeOf = (o, fill, line, w, grow = 0) => {
  const f = foot(o),
    c = Math.cos(f.a),
    s = Math.sin(f.a),
    R = Math.min(f.w, f.d) * 0.45,
    pt = (u, v) => scr(f.x + c * u + s * v, 2, f.y - s * u + c * v);
  g.beginPath();
  [
    [1, 1],
    [-1, 1],
    [-1, -1],
    [1, -1],
  ].forEach(([a, b], q) => {
    for (let i = 0; i <= 4; i++) {
      const t = ((q + i / 4) * Math.PI) / 2,
        W = f.w + grow,
        D = f.d + grow,
        z = pt(a * (W - R) + Math.cos(t) * R, b * (D - R) + Math.sin(t) * R);
      q || i ? g.lineTo(z.x, z.y) : g.moveTo(z.x, z.y);
    }
  });
  g.closePath();
  if (fill) {
    g.fillStyle = fill;
    g.fill();
  }
  g.strokeStyle = line;
  g.lineWidth = w;
  g.lineJoin = 'round';
  g.stroke();
};

// glowing outlines on the ground: green fits, red is blocked, gold is under your pointer
function buildOverlay() {
  if (shovelling() && bld.ptr && (!bld.touch || bld.stroke)) {
    const p = ground(bld.ptr.x, bld.ptr.y);
    if (p) {
      bld.feet =
        !bld.feet || T - (bld.feetT || 0) > 0.6 || T < bld.feetT ? ((bld.feetT = T), waterFeet()) : bld.feet;
      for (const i of brushTiles(p.x, p.y)) {
        if (i < 0) continue;
        const c = tileMid(i),
          bad = whyNotTile(i, bld.brush, bld.stroke?.feet || bld.feet);
        g.beginPath();
        [
          [-1, -1],
          [1, -1],
          [1, 1],
          [-1, 1],
        ].forEach(([u, v], q) => {
          const z = scr(c.x + u * 18, 1, c.y + v * 18);
          q ? g.lineTo(z.x, z.y) : g.moveTo(z.x, z.y);
        });
        g.closePath();
        g.fillStyle = bad ? '#ff7f7f40' : '#fff6dc38';
        g.strokeStyle = bad ? '#ff9c9c' : '#ffe08a';
        g.lineWidth = 2.5;
        g.lineJoin = 'round';
        g.fill();
        g.stroke();
      }
    }
  }
  const h = bld.held,
    look = h || bld.hover;
  // critter rings: bright for the one you are placing, faint for the others while you move homes or beds
  if (look && (CRITTERS[look.k] || !look.k))
    for (const o of homes()) if (o !== look && !fogged(o.x, o.y)) reachRing(o, false);
  if (look && CRITTERS[look.k]) {
    reachRing(look, true);
    for (const p of bedsNear(look)) shapeOf(p, '#fff3c42e', '#fff3c4aa', 2, 1);
  }
  for (const o of things()) {
    if (o === h || (o.g && h?.k === 'greenhouse') || fogged(o.x, o.y)) continue;
    const a = scr(o.x, 0, o.y);
    if (a.x > -160 && a.x < vw + 160 && a.y > -80 && a.y < vh + 120)
      shapeOf(o, null, h ? '#fff1d23d' : '#fff1d224', 1.5);
  }
  {
    const q = scr(S.x, 2, S.y);
    ring(q.x, q.y, 16 * q.s, '#ffd98a99', 2);
  }
  if (!h && bld.hover) {
    shapeOf(bld.hover, '#ffd98a38', '#ffd98a', 3, 3);
    const q = scr(bld.hover.x, KIND[kindOf(bld.hover)].h * (bld.hover.sc || 1) + 22, bld.hover.y);
    label(KIND[kindOf(bld.hover)].n, q.x, Math.max(100, q.y), true);
  }
  if (h) {
    const p = 0.75 + 0.25 * Math.sin(T * 5);
    g.globalAlpha = p;
    shapeOf(heldLook(), bld.why ? '#ff7f7f66' : '#8ff0b066', bld.why ? '#ff9c9c' : '#ffe08a', 4, 3);
    g.globalAlpha = 1;
    const low = turned(0, foot(h).d + 20),
      q = scr(h.x + low.x, 0, h.y + low.y);
    const near =
      h.k || bld.why
        ? 0
        : S.plots.filter((p) => p !== h && Math.hypot(p.x - h.x, p.y - h.y) <= NEIGHBOUR).length;
    label(
      bld.why ||
        (CRITTERS[h.k]
          ? 'Fits here, reaches ' + ((n) => n + (n === 1 ? ' bed' : ' beds'))(bedsNear(h).length)
          : 'Fits here') + (near ? ', next to ' + near + (near > 1 ? ' beds' : ' bed') : ''),
      q.x,
      Math.min(vh - $('bdock').offsetHeight - 34, q.y),
      !bld.why,
    );
  }
}

function palette() {
  const b = $('bdock');
  // keep the row where it was, unless the page has changed
  const old = b.querySelector('.brow'),
    left = old && bld.shown === bld.tab ? old.scrollLeft : 0;
  bld.shown = bld.tab;
  b.innerHTML = '';
  const h = bld.held,
    k = h && kindOf(h);
  // on a phone, make room while something is being placed
  const small = !!h && vw <= 760;
  if (vw > 760 || bld.tab < SHOVEL) cozyBar(b, small);
  const tabs = el('div', 'btabs');
  tabs.hidden = small;
  tabs.setAttribute('role', 'tablist');
  const finds = S.market.got.length + S.play.got.length;
  if (bld.tab === FINDTAB && !admin && !finds) bld.tab = 0;
  TABS.forEach((t, i) => {
    if (i === FINDTAB && !admin && !finds) return;
    const q = el('button', 'btab' + (bld.tab === i ? ' on' : ''), t);
    q.type = 'button';
    q.setAttribute('role', 'tab');
    q.setAttribute('aria-selected', bld.tab === i);
    q.onclick = () => {
      q.blur();
      if (i === SHOVEL && bld.held) cancelHeld();
      bld.tab = i;
      bld.dig = false;
      bld.hover = null;
      sfx.tap();
      palette();
    };
    tabs.append(q);
  });
  b.append(tabs);
  // on a phone the tabs are one row to swipe, so keep the open one in view
  const on = tabs.querySelector('.on');
  tabs.scrollLeft = on.offsetLeft - tabs.offsetLeft - (tabs.clientWidth - on.offsetWidth) / 2;
  const row = el('div', 'brow');
  // anything put away that is not on a page, such as the alchemy table, shows on the first one
  const kinds = [
    ...Object.keys(BUILD).filter(
      (q) =>
        BUILD[q].tab === bld.tab &&
        (!BUILD[q].snail || admin || S.market.got.includes(q)) &&
        (!BUILD[q].prize || admin || S.play.got.includes(q)),
    ),
    ...(bld.tab ? [] : Object.keys(S.store).filter((q) => S.store[q] > 0 && !BUILD[q])),
  ];
  if (bld.tab === SHOVEL)
    for (const q of GROUNDS) {
      const c = el('button', 'chip bchip gchip' + (bld.brush === q.t ? ' sel' : ''));
      c.type = 'button';
      c.setAttribute('aria-pressed', bld.brush === q.t);
      c.title = q.n + '. ' + q.d;
      const w = el('i', q.t ? '' : 'undo');
      w.style.background = `radial-gradient(circle at 40% 34%, ${q.c[0]}, ${q.c[1]})`;
      c.append(w, el('b', '', q.n));
      c.onclick = () => {
        c.blur();
        bld.brush = q.t;
        sfx.tap();
        palette();
      };
      row.append(c);
    }
  if (bld.tab === GREENERY) {
    const c = el('button', 'chip bchip gchip' + (bld.dig ? ' sel' : ''));
    c.type = 'button';
    c.setAttribute('aria-pressed', bld.dig);
    c.title = 'Dig up. Click or drag over trees and bushes to remove them';
    c.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="#fff1d2" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.500 9.500L20 4M17.500 2.500l4 4"/><path d="M13 8l3 3-4.500 7.500c-1 1.700-5.500 3-8 2.500-.5-2.500.8-7 2.500-8z" fill="#8f82b4"/></svg>';
    c.append(el('b', '', 'Dig up'));
    c.onclick = () => {
      c.blur();
      if (bld.held) cancelHeld();
      sfx.tap();
      setDig(!bld.dig);
    };
    row.append(c);
  }
  for (const q of kinds) {
    const n = S.store[q] || 0,
      lock = n ? '' : lockText(q);
    const c = el('button', 'chip bchip' + (h && bld.isNew && k === q ? ' sel' : '') + (lock ? ' shut' : ''));
    c.type = 'button';
    const tag = el('span', '', lock ? '' : KIND[q].free ? 'Free' : n ? 'x' + n : KIND[q].cost);
    if (lock)
      tag.innerHTML =
        '<svg viewBox="0 0 24 24" fill="none" stroke="#ffe7a8" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 11h14v9H5zM8 11V8a4 4 0 0 1 8 0v3"/></svg>';
    c.append(icon(q), tag);
    const t =
      KIND[q].n +
      (lock
        ? '. ' + lock
        : KIND[q].free
          ? '. Free to plant'
          : n
            ? ', ' + n + ' ready to place'
            : ', ' +
              KIND[q].cost +
              (bld.pay === 'dust' ? ' Glow Dust' : ' Moon Coins') +
              (BUILD[q]?.cz ? ', ' + BUILD[q].cz + ' cozy points' : ''));
    c.title = t;
    c.setAttribute('aria-label', t);
    if (!n && !lock && !canPay(q)) c.classList.add('dear');
    c.onclick = () => {
      c.blur();
      bld.dig = false;
      newItem(q);
    };
    row.append(c);
  }
  b.append(row);
  row.scrollLeft = left;
  {
    // bring the chosen one into view, and let the mouse wheel move the row
    const c = row.querySelector('.sel');
    if (c && (c.offsetLeft < row.scrollLeft || c.offsetLeft + 64 > row.scrollLeft + row.clientWidth))
      row.scrollLeft = c.offsetLeft - row.clientWidth / 2 + 30;
    row.onwheel = (e) => {
      if (row.scrollWidth <= row.clientWidth) return;
      e.preventDefault();
      row.scrollLeft += e.deltaY || e.deltaX;
    };
  }
  b.append(
    el(
      'p',
      'bhint',
      h
        ? KIND[k].n + (bld.touch ? ': drag it, then tap Place.' : ': click to place, Esc to cancel.')
        : bld.tab === SHOVEL
          ? GROUNDS.find((q) => q.t === bld.brush).d +
            (bld.touch ? '. Two fingers look around.' : '. Click or drag to paint.')
          : bld.dig
            ? (bld.touch ? 'Tap' : 'Click') + ' or drag over trees and bushes to dig them up.'
            : bld.touch
              ? 'Tap something to pick it up, or choose something new.'
              : 'Click anything to pick it up, or choose something new.',
    ),
  );
  if (h && !bld.touch) {
    const t = el('span', 'turnhint', 'Scroll / R to rotate'),
      q = el('b', '', (h.rot || 0) + '°');
    q.id = 'turnA';
    t.title = 'Scroll, or press R or E to turn right and Q to turn left. Hold Shift for small 15° steps';
    t.append(q);
    b.querySelector('.bhint').append(t);
  }
  const a = el('div', 'bbtns'),
    B = (t, f, cls = '') => {
      const x = pill(t, f, 'small ' + cls);
      a.append(x);
      return x;
    };
  openedAt = 0;
  if (bld.tab !== SHOVEL && !bld.dig && (h ? bld.isNew && spins(k) : bld.tab === GREENERY)) {
    const on = set.spin !== false,
      q = B(
        'Random turning: ' + (on ? 'On' : 'Off'),
        () => {
          set.spin = !on;
          saveSet();
          const o = bld.held;
          if (o && bld.isNew) {
            if (set.spin) freshTurn(o);
            else {
              o.rot = bld.turn[kindOf(o)] || 0;
              delete o.sc;
            }
            bld.spin = 0;
            settleHeld();
            bld.why = whyNot(o);
          }
          sfx.tap();
          palette();
        },
        on ? 'gold' : '',
      );
    q.setAttribute('aria-pressed', on);
    q.title = 'On: each new plant or stone faces a different way. Off: they all face the same way';
  }
  if (h) {
    if (bld.touch) B('Place', dropHeld, 'gold');
    B('Turn', () => turnHeld(1));
    if (TINTED.has(k)) {
      const s = el('div', 'sizes tints');
      s.setAttribute('role', 'group');
      s.setAttribute('aria-label', 'Colours');
      SWATCHES.forEach((p, v) => {
        if (!swatchOk(v, k)) return;
        const q = el('button', (h.v || 0) === v ? 'on' : '');
        q.type = 'button';
        q.title = p.n + ' (C changes colours)';
        q.setAttribute('aria-label', p.n);
        q.setAttribute('aria-pressed', (h.v || 0) === v);
        q.style.setProperty('--c', `linear-gradient(135deg, ${p.s[0]} 50%, ${p.s[1]} 50%)`);
        q.onclick = () => {
          q.blur();
          setSwatch(v);
        };
        s.append(q);
      });
      a.append(s);
    }
    if (KIND[k].free)
      B('Shuffle', () => {
        shuffle(h);
        bld.spin = 0;
        settleHeld();
        bld.why = whyNot(h);
        sfx.tap();
        showTurn();
      });
    if (!KIND[k].fix) B(bld.isNew ? 'Never mind' : 'Put away', stash);
    if (!bld.isNew) B('Cancel', cancelHeld);
  } else if (bld.tab === SHOVEL || bld.dig) {
    if (bld.tab === SHOVEL) {
      const s = el('div', 'sizes');
      s.setAttribute('role', 'group');
      s.setAttribute('aria-label', 'Brush size');
      for (const n of [1, 2, 3]) {
        const q = el('button', bld.size === n ? 'on' : '');
        q.type = 'button';
        q.title = 'Brush: ' + n + ' by ' + n;
        q.setAttribute('aria-label', q.title);
        q.setAttribute('aria-pressed', bld.size === n);
        q.style.setProperty('--n', 6 + n * 5 + 'px');
        q.onclick = () => {
          q.blur();
          bld.size = n;
          sfx.tap();
          palette();
        };
        s.append(q);
      }
      a.append(s);
    }
    B('Undo', undoStroke).disabled = !bld.past.length;
  } else if (bld.tab !== GREENERY && bld.tab !== FINDTAB)
    B('Pay with ' + (bld.pay === 'dust' ? 'Glow Dust' : 'Moon Coins'), () => {
      bld.pay = bld.pay === 'dust' ? 'coins' : 'dust';
      palette();
    });
  B('Done', () => build(false), h ? '' : 'gold');
  b.append(a);
  $('hud').style.setProperty('--bh', b.offsetHeight + 'px');
}

/* ===== Controls, camera and the main loop ===== */
const cv = $('c'),
  g = cv.getContext('2d');

let view = ID,
  vpm = ID,
  eye = [0, 0, 0],
  scaleAt = 1;

let quality = 1,
  slow = 0,
  frames = 0; // drops sharpness a little if a device struggles

function resize() {
  vw = innerWidth;
  vh = innerHeight;
  dpr = Math.min(2, devicePixelRatio || 1);
  cv.width = Math.round(vw * dpr);
  cv.height = Math.round(vh * dpr);
  glc.width = Math.round(vw * dpr * quality);
  glc.height = Math.round(vh * dpr * quality);
}

addEventListener('resize', resize);

resize();

const FOV = 0.7,
  vpA = M4(),
  prA = M4(),
  viA = M4();

/* ===== Turning the camera ===== */
// camYaw is the angle around the spot being looked at, camPitch the tilt. Both glide towards the aim values
const PITCH0 = Math.atan2(510, 608), // the usual tilt, about 40 degrees
  PITCH_LO = 25 * RAD,
  PITCH_HI = 75 * RAD;

let camYaw = 0,
  camPitch = PITCH0,
  aimYaw = 0,
  aimPitch = PITCH0,
  orb = null, // a right or middle button drag that is moving the camera
  eHold = null, // E is down beside something. A tap uses it, holding on turns the camera
  lastL = -1e4;

// from screen directions (right, towards you) to the ground, and back again
const turned = (r, b) => {
    const c = Math.cos(camYaw),
      n = Math.sin(camYaw);
    return { x: r * c + b * n, y: b * c - r * n };
  },
  unturned = (x, y) => {
    const c = Math.cos(camYaw),
      n = Math.sin(camYaw);
    return { x: x * c - y * n, y: x * n + y * c };
  },
  moveCam = (r, b) => {
    const q = turned(r, b);
    cam.x += q.x;
    cam.y += q.y;
  },
  // slides the view by an amount in screen pixels
  slideCam = (dx, dy) => moveCam(-dx / scaleAt, -dy / scaleAt / (Math.sin(camPitch) + 0.057)),
  halfTurn = (a) => Math.atan2(Math.sin(a), Math.cos(a));

function turnCam(dyaw, dpitch) {
  aimYaw += dyaw;
  aimPitch = clamp(aimPitch + dpitch, PITCH_LO, PITCH_HI);
}

function resetAngle() {
  camYaw = halfTurn(camYaw); // the short way round
  aimYaw = 0;
  aimPitch = PITCH0;
  sfx.tap();
}

// right button slides the view, middle button turns it. Shift swaps them, for mice and trackpads without a middle button
function startOrbit(e) {
  const pan = (e.button !== 1) !== e.shiftKey;
  orb = { id: e.pointerId, b: e.button, x: e.clientX, y: e.clientY, far: false, pan };
  try {
    cv.setPointerCapture(e.pointerId);
  } catch (_) {}
}

function dragOrbit(e) {
  const dx = e.clientX - orb.x,
    dy = e.clientY - orb.y;
  if (!orb.far && Math.hypot(dx, dy) < 5) return; // still just a click
  orb.far = true;
  orb.x = e.clientX;
  orb.y = e.clientY;
  if (!orb.pan) turnCam(-dx * 0.006, dy * 0.005);
  else if (mode === 'play') dragView(dx, dy);
  else slideCam(dx, dy);
}

// Two fingers on a phone: twisting them turns the camera. A small twist is ignored, so zooming stays steady
function twist(a, b) {
  const now = Math.atan2(b.clientY - a.clientY, b.clientX - a.clientX),
    q = (look3.tw ??= { a: now, sum: 0, on: false }),
    d = halfTurn(now - q.a);
  q.a = now;
  q.sum += d;
  if (q.on) turnCam(d, 0);
  else if (Math.abs(q.sum) > 0.16) q.on = true;
}

// letting go almost straight sets the camera exactly straight
function endTwist() {
  if (look3.tw?.on && Math.abs(halfTurn(aimYaw)) < 0.14) aimYaw -= halfTurn(aimYaw);
  look3.tw = null;
}

// Q and E, then the gentle glide. straight: scenes that are always seen from the front
function orbitTick(dt, straight) {
  if ((mode === 'play' && !open) || mode === 'build' || mode === 'photo') {
    if (keys.KeyE && eHold && (eHold.t += dt) > 0.22) eHold.on = true;
    const d = !!(keys.KeyE && (!eHold || eHold.on)) - !!keys.KeyQ;
    if (d) aimYaw += d * 1.7 * dt;
  }
  if (straight) {
    camYaw = halfTurn(camYaw);
    aimYaw = halfTurn(aimYaw);
  }
  const k = 1 - Math.exp(-dt * (straight ? 4 : 13));
  camYaw += ((straight ? 0 : aimYaw) - camYaw) * k;
  camPitch += ((straight ? PITCH0 : aimPitch) - camPitch) * k;
}

// grass is thin from the side, so it turns to face the camera
let grassYaw = 0;

function faceGrass() {
  if (Math.abs(camYaw - grassYaw) < 0.05) return;
  grassYaw = camYaw;
  for (const t of tufts)
    if (t.thin) {
      t.n.r[1] = camYaw;
      t.n.cache = null;
    }
}

/* ===== Looking around: the camera can leave Luna, and an arrow points back to her ===== */
// free: the camera is on its own. glide: it is on its way back to Luna. soft: seconds of gentle catching up
const look3 = { free: false, glide: false, soft: 0, vx: 0, vy: 0, tw: null, edge: 0, out: false };

const attach = () => Object.assign(look3, { free: false, glide: false, vx: 0, vy: 0 });

// once: back to Luna. Twice in a row: the camera angle goes back to normal too
function pressL(now) {
  if (now - lastL < 700) resetAngle();
  else snapToLuna();
  lastL = now;
}

function snapToLuna() {
  look3.free = look3.glide = true;
  look3.vx = look3.vy = 0;
  sfx.tap();
}

// arrow keys and the edges of the screen. Only runs while you are playing with no card open
function panTick(dt) {
  let dx = !!keys.ArrowRight - !!keys.ArrowLeft,
    dy = !!keys.ArrowDown - !!keys.ArrowUp;
  if (set.edge && mouse && !orb && !follow && !sweep && !dx && !dy) {
    const m = 18,
      ex = (mouse.x > vw - m) - (mouse.x < m),
      ey = (mouse.y > vh - m) - (mouse.y < m);
    // a short wait, so passing over the edge does nothing
    look3.edge = ex || ey ? look3.edge + dt : 0;
    if (look3.edge > 0.35) {
      dx = ex * 0.7;
      dy = ey * 0.7;
    }
  } else look3.edge = 0;
  const n = Math.hypot(dx, dy),
    v = n ? 720 / Math.sqrt(zoom) / Math.max(1, n) : 0,
    k = Math.min(1, dt * 9);
  if (n) {
    look3.free = true;
    look3.glide = false;
  }
  look3.vx += (dx * v - look3.vx) * k;
  look3.vy += (dy * v - look3.vy) * k;
  if (Math.hypot(look3.vx, look3.vy) < 4 && !n) look3.vx = look3.vy = 0;
  if (look3.free && !look3.glide) {
    moveCam(look3.vx * dt, look3.vy * dt);
  }
}

const dragView = (dx, dy) => {
  look3.free = true;
  look3.glide = false;
  slideCam(dx, dy);
};

// where the camera goes while you play. lx, up and dn say how far Luna may stray from the middle
function playCam(dt, lx, up, dn) {
  look3.soft = Math.max(0, look3.soft - dt);
  if (look3.glide) {
    const k = 1 - Math.pow(0.02, dt),
      h = turned(0, -40),
      tx = S.x + h.x,
      ty = S.y + h.y;
    cam.x += (tx - cam.x) * k;
    cam.y += (ty - cam.y) * k;
    if (Math.hypot(tx - cam.x, ty - cam.y) < 10) attach();
    return;
  }
  // how far she is from the middle, measured along the screen
  const v = unturned(cam.x - S.x, cam.y - S.y),
    inside = Math.abs(v.x) <= lx && v.y >= -dn && v.y <= up,
    w = turned(clamp(v.x, -lx, lx), clamp(v.y, -dn, up)),
    tx = inside ? cam.x : S.x + w.x,
    ty = inside ? cam.y : S.y + w.y;
  if (look3.free) {
    keepCam(0.98);
    // back to normal once Luna is comfortably in view and nobody is moving the camera
    if (inside && !orb && !look3.vx && !look3.vy) attach();
    return;
  }
  const k = Math.min(1, dt * (7 - 5 * Math.min(1, look3.soft)));
  cam.x += (tx - cam.x) * k;
  cam.y += (ty - cam.y) * k;
}

// --- the arrow that points to Luna while she is out of view ---
const lunaB = el('button');

lunaB.id = 'lunaB';
lunaB.type = 'button';
lunaB.title = 'Back to Luna (L)';
lunaB.setAttribute('aria-label', 'Luna is out of view. Go back to her');
lunaB.append(el('i', 'ptr'), el('span', 'lamp'), el('b', '', 'Luna'));
lunaB.tabIndex = -1;
lunaB.onclick = () => {
  lunaB.blur();
  if (mode === 'play' && !open) snapToLuna();
};
$('hud').append(lunaB);

let lunaRects = [],
  lunaRT = 0;

function lunaArrow(dt) {
  const q = scr(S.x, 34, S.y),
    m = look3.out ? 26 : -6, // a little margin, so it never flickers at the very edge
    gone = !(q.s > 0) || q.x < m || q.x > vw - m || q.y < m || q.y > vh - m,
    on = gone && mode === 'play' && !open;
  look3.out = gone;
  if (on !== lunaB.classList.contains('on')) {
    lunaB.classList.toggle('on', on);
    lunaB.tabIndex = on ? 0 : -1;
    lunaRT = 0;
  }
  if (!on) return;
  // straight towards her on the screen, or over the ground if she is behind the camera
  const d = unturned(S.x - cam.x, S.y - cam.y),
    a = q.s > 0 ? Math.atan2(q.y - vh / 2, q.x - vw / 2) : Math.atan2(d.y * 0.7, d.x),
    c = Math.cos(a),
    s = Math.sin(a),
    r = 54,
    k = Math.min((vw / 2 - r) / Math.max(1e-6, Math.abs(c)), (vh / 2 - r) / Math.max(1e-6, Math.abs(s)));
  let x = vw / 2 + c * k,
    y = vh / 2 + s * k;
  // step aside for the boxes and buttons that are already there
  if ((lunaRT -= dt) <= 0) {
    lunaRT = 0.4;
    lunaRects = ['purse', 'quest', 'sky', 'tools', 'dock'].map((i) => $(i).getBoundingClientRect());
  }
  for (let pass = 0; pass < 3; pass++)
    for (const b of lunaRects) {
      if (!b.width || x < b.left - r || x > b.right + r || y < b.top - r || y > b.bottom + r) continue;
      const to = [
        [b.left - r, y],
        [b.right + r, y],
        [x, b.top - r],
        [x, b.bottom + r],
      ]
        .filter(([u, v]) => u >= r && u <= vw - r && v >= r && v <= vh - r)
        .sort((p, q) => Math.hypot(p[0] - x, p[1] - y) - Math.hypot(q[0] - x, q[1] - y))[0];
      if (to) [x, y] = to;
    }
  lunaB.style.transform = `translate(${x}px,${y}px)`;
  lunaB.style.setProperty('--turn', (q.s > 0 ? Math.atan2(q.y - y, q.x - x) : a) + 'rad');
}

// the camera stays inside the valley. In the hidden wood it stays near Luna
function keepCam(max) {
  const a = edgeD(cam.x, cam.y);
  if (inWood(S)) {
    const d = Math.hypot(cam.x - S.x, cam.y - S.y);
    if (d > 300) {
      cam.x = S.x + ((cam.x - S.x) / d) * 300;
      cam.y = S.y + ((cam.y - S.y) / d) * 300;
    }
    return;
  }
  if (a <= max) return;
  cam.x = WX + ((cam.x - WX) / a) * max;
  cam.y = WY + ((cam.y - WY) / a) * max;
}

function setCam(dt) {
  const title = mode === 'title',
    photo = mode === 'photo',
    far = Math.max(1, (0.8 * vh) / vw) / (title ? 1.02 : zoom),
    dist = Math.hypot(510, 608) * far,
    hy = dist * Math.tan(FOV / 2),
    hx = (hy * vw) / vh;
  if (fest || styling() || (mode !== 'play' && mode !== 'pause')) attach();
  orbitTick(dt, title || !!fest || !!styling());
  faceGrass();
  zoom +=
    ((fest
      ? fest.kind === 'intro'
        ? fest.zoom || 1.2
        : vw > 760
          ? 1.15 - Math.min(0.3, fest.t * 0.02)
          : 0.8
      : styling()
        ? styleOn === 'roof'
          ? 1.25
          : 2
        : fishing
          ? Math.max(set.zoom, vw > 760 ? 1.75 : 1.2)
          : pro && !title
            ? pro.s < 1
              ? 2
              : pro.s < 8
                ? clamp(2.25 - pro.to * 0.0034, 1.35, 1.95) * (vw > 760 ? 1 : 0.8)
                : Math.min(1.35, set.zoom * 1.15)
            : set.zoom) -
      zoom) *
    Math.min(1, dt * (pro ? 1.4 : 8));
  if (fest?.kind === 'intro') {
    // introTick() moves the camera
  } else if (fest) {
    const k = Math.min(1, dt * 2.2);
    const q = fest.see || fest.b;
    cam.x += (q.x - cam.x) * k;
    cam.y += (q.y - 34 - cam.y) * k;
  } else if (styling()) {
    const w = vw > 760,
      o = styleOn === 'roof' ? { x: HOME.x + 20, y: HOME.y + (w ? -20 : 0) } : S,
      k = Math.min(1, dt * 4);
    cam.x += (o.x + (w ? hx * 0.36 : 0) - cam.x) * k;
    cam.y += (o.y + (w ? 0 : hy * 0.62) - cam.y) * k;
  } else if (title) {
    const wide = vw > 760;
    cam.x +=
      (HOME.x + (wide ? 140 - hx * 0.38 : 95) + Math.sin(T * 0.13) * 26 - cam.x) * Math.min(1, dt * 2.5);
    cam.y += (HOME.y + (wide ? 130 : 255) + Math.sin(T * 0.17) * 10 - cam.y) * Math.min(1, dt * 2.5);
  } else if (photo || mode === 'build') {
    keepCam(0.99);
  } else {
    // the view stays still until Luna nears the edge of the screen
    const lx = hx * 0.5,
      up = hy * 0.52,
      dn = hy * 0.5;
    if (ride) {
      // the boat stays in the middle
      const k = Math.min(1, dt * 2.4);
      cam.x += (S.x - cam.x) * k;
      cam.y += (S.y + hy * 0.1 - cam.y) * k;
    } else if (fishing) {
      const k = Math.min(1, dt * 3);
      cam.x += (JETTY.x - 70 - cam.x) * k;
      cam.y += (JETTY.y - 10 - cam.y) * k;
    } else if (pro) {
      // between Luna and the middle of the clearing, a little higher so that the words fit below
      const k = Math.min(1, dt * 2.6),
        u = pro.s < 8 ? 0.5 : 1;
      cam.x += (pro.fx + (S.x - pro.fx) * u + (vh < 480 ? hx * 0.26 : 0) - cam.x) * k;
      cam.y += (pro.fy + (S.y - pro.fy) * u + hy * proLow - cam.y) * k;
    } else playCam(dt, lx, up, dn);
  }
  const t = [cam.x, 12, cam.y];
  // close up, the tilt stops a little earlier so the camera stays above the rooftops
  const tilt = Math.max(camPitch, Math.asin(clamp(195 / dist, 0, 0.9))),
    back = turned(0, dist * Math.cos(tilt));
  eye = [cam.x + back.x, 12 + dist * Math.sin(tilt), cam.y + back.y];
  view = look(eye, t, viA);
  vpm = mul(vpA, persp(FOV, vw / vh, 40, 6000, prA), view);
  scaleAt = vh / 2 / hy;
  return { t, far, hx, hy };
}

function scr(x, y, z) {
  const m = vpm,
    w = m[3] * x + m[7] * y + m[11] * z + m[15];
  if (w < 1) return { x: -1e5, y: -1e5, s: -1 }; // behind the camera
  return {
    x: (((m[0] * x + m[4] * y + m[8] * z + m[12]) / w + 1) * vw) / 2,
    y: ((1 - (m[1] * x + m[5] * y + m[9] * z + m[13]) / w) * vh) / 2,
    s: ((1 / w) * vh) / 2 / Math.tan(FOV / 2),
  };
}

function ground(px, py) {
  const f = nrm([-view[2], -view[6], -view[10]]),
    r = [view[0], view[4], view[8]],
    u = [view[1], view[5], view[9]],
    h = Math.tan(FOV / 2),
    a = (((px / vw) * 2 - 1) * h * vw) / vh,
    b = (1 - (py / vh) * 2) * h,
    d = f.map((v, i) => v + r[i] * a + u[i] * b);
  if (d[1] >= -0.01) return null;
  const k = -eye[1] / d[1];
  return { x: eye[0] + d[0] * k, y: eye[2] + d[2] * k };
}

// what is under the pointer?
function hit(mx, my) {
  const near = (x, y0, y1, z, r) => {
    const a = scr(x, y0, z),
      b = scr(x, y1, z),
      t = clamp((a.y - my) / (a.y - b.y || 1), 0, 1);
    return Math.hypot(a.x + (b.x - a.x) * t - mx, a.y + (b.y - a.y) * t - my) < Math.max(20, r * a.s);
  };
  // Inside the greenhouse the beds come first, so its frame, Pip and the things behind it never get in the way
  let glass = null,
    gs = 0;
  const gp = glassAt() && ground(mx, my);
  if (gp) {
    let d = 1e9;
    for (const p of S.plots)
      if (p.g) {
        const q = scr(p.x, 12, p.y),
          v = Math.hypot(q.x - mx, (q.y - my) * 1.15),
          [a, b] = local({ x: p.x, y: p.y, a: ang(p) }, gp.x, gp.y);
        if (v < d && (v < 56 * q.s || (Math.abs(a) < 46 && Math.abs(b) < 37))) {
          d = v;
          glass = { k: 'plot', p };
          gs = q.s;
        }
      }
  }
  if (!glass && near(fly3.p[0], fly3.p[1], fly3.p[1], fly3.p[2], 20)) return { k: 'fly' };
  for (const f of S.frags) if (near(f.x, 4, 34, f.y, 24)) return { k: 'frag', f };
  // the big things can stand in front of each other, so the one nearest the camera wins
  let top = null,
    ts = 0;
  const big = (x, y0, y1, z, r, o) => {
    const q = near(x, y0, y1, z, r) ? scr(x, 0, z).s : 0;
    if (q > ts) {
      ts = q;
      top = o;
    }
  };
  big(OWL.x, 20, 140, OWL.y + (OWL.rot ? 0 : 18), 66, { k: 'owl' });
  {
    const b = beaconAt();
    big(b.x, 10, 110, b.y, 42, { k: 'beacon' });
    for (let i = 0; i < FRIENDS.length; i++) {
      const q = questSpot(i);
      if (q && near(q.x, 6, 34, q.y, 26)) return { k: 'quest', i };
    }
    const h = chestAt();
    if (h && near(h.x, 8, 28, h.y, 26)) return { k: 'chest' };
    const t = tableAt();
    if (t) big(t.x, 14, 62, t.y, 38, { k: 'alchemy' });
    if (S.peak.fall) big(S.peak.fall.x, 4, 34, S.peak.fall.y, 34, { k: 'comet' });
    for (const k in tvN) if (S.travelers[k].s && tvN[k].on) big(tvN[k].p[0], 6, 74, tvN[k].p[2], 34, { k });
    pickN.forEach((n, i) => n.on && big(n.p[0], 2, 22, n.p[2], 28, { k: 'sidepick', z: i }));
    if (watchN.on) big(watchN.p[0], 2, 20, watchN.p[2], 26, { k: 'sidewatch' });
    choirN.forEach((n, i) => n.on && big(n.p[0], 4, 70, n.p[2], 28, { k: 'choirchime', z: i }));
    marketHit(big);
    roadHit(big);
    riverHit(big);
    if (mgKeepN.on) big(S.mg.at[0], 2, 26, S.mg.at[1], 26, { k: 'keepsake' });
    mgStoneN.forEach((n, i) => n.on && big(n.p[0], 2, 30, n.p[2], 28, { k: 'gatestone', z: i }));
    if (zoneOpen(1)) big(JETTY.x, 4, 24, JETTY.y - 24, 60, { k: 'jetty' });
    for (const k in PLACES) {
      const o = gladeAt(k);
      if (o && !(/lamp\d$/.test(k) && gladeLit(k))) big(o.x, 8, KIND[k].h - 8, o.y, KIND[k].f[2] + 4, { k });
    }
    for (const [k, , z] of storySites())
      if (k === 'gate' ? near(WAY[z].x, 6, 70, WAY[z].y, 24) : k === 'pondsite' && near(PONDX, 6, 6, 358, 50))
        return { k, z };
    for (let i = 0; i < SHARDS.length; i++)
      if (shardUp(i) && near(SHARDS[i].x, 4, 26, SHARDS[i].y, 20)) return { k: 'shard', i };
  }
  const ct = at({ x: 0, y: 0, rot: cat.r[1] / RAD }, -2, 7),
    dr = at(HOME, 0, 55);
  big(cat.p[0] + ct.x, cat.p[1] + 23, cat.p[1] + 58, cat.p[2] + ct.y, 42, { k: 'cat' });
  if (perch !== OWL) big(owl.p[0], owl.p[1] + 5, owl.p[1] + 70, owl.p[2], 40, { k: 'owl' });
  for (const w of FRIENDS) {
    const h = homeOf(w);
    if (h && !fogged(h.x, h.y)) big(h.x, 14, 84, h.y, 46, { k: w });
  }
  big(dr.x, 18, 56, dr.y, 28, { k: 'cat' });
  big(BOARD.x, 20, 95, BOARD.y, 46, { k: 'tasks' });
  for (const w of NEWER) if (crew[w].on) big(crew[w].p[0], 8, 66, crew[w].p[2], 30, { k: w });
  if (glass && !(top && ts > gs * 1.04)) return glass;
  if (top) return top;
  let best = null,
    bd = 1e9;
  const on = ground(mx, my),
    // is the pointer on this bed's own square?
    over = (p) => {
      if (!on || Math.abs(p.x - on.x) > 60 || Math.abs(p.y - on.y) > 60) return false;
      const [a, b] = local({ x: p.x, y: p.y, a: ang(p) }, on.x, on.y);
      return Math.abs(a) < 44 && Math.abs(b) < 35;
    };
  for (const p of S.plots) {
    if (fogged(p.x, p.y)) continue;
    const q = scr(p.x, 12, p.y),
      d = Math.hypot(q.x - mx, (q.y - my) * 1.15);
    if ((d < Math.max(26, 60 * q.s) || over(p)) && d < bd) {
      bd = d;
      best = p;
    }
  }
  if (best) return { k: 'plot', p: best };
  for (const o of homes())
    if (!fogged(o.x, o.y) && near(o.x, 8, KIND[o.k].h * 0.8, o.y, 24)) return { k: 'home', o };
  return null;
}

const NEAR = () => [
  ['owl', OWL.door],
  ['cat', HOME.door],
  ['tasks', BOARD.door],
  ...NEWER.filter((w) => spotOf(w)).map((w) => [w, friendDoor(w)]),
  ...['owl', 'cat', 'fly'].filter((w) => homeOf(w)).map((w) => [w, at(homeOf(w), ...HOUSES[w].door)]),
];

function target() {
  if (ride) return null; // nothing to do but look around
  let b = null,
    bd = 72;
  for (const [k, d] of NEAR()) {
    const q = Math.hypot(d.x - S.x, d.y - S.y);
    if (q < Math.min(bd, 58)) {
      bd = q;
      b = { k, x: d.x, y: d.y };
    }
  }
  for (const [k, d, z] of storySites()) {
    const q = Math.hypot(d.x - S.x, d.y - S.y) * (TRAVELERS[k] || /^side/.test(k) ? 0.75 : 1); // visitors come first
    if (q < Math.min(bd, k === 'pondsite' ? 72 : 52)) {
      bd = q;
      b = { k, z, x: d.x, y: d.y };
    }
  }
  SHARDS.forEach((d, i) => {
    const q = Math.hypot(d.x - S.x, d.y - S.y);
    if (shardUp(i) && q < Math.min(bd, 62)) {
      bd = q * 0.7;
      b = { k: 'shard', i, x: d.x, y: d.y };
    }
  });
  for (const f of S.frags) {
    const q = Math.hypot(f.x - S.x, f.y - S.y) * 0.5; // a fallen star comes before whatever it fell beside
    if (q < Math.min(bd, 32)) {
      bd = q;
      b = { k: 'frag', f, x: f.x, y: f.y };
    }
  }
  for (const p of S.plots) {
    const q = Math.hypot(p.x - S.x, p.y - S.y);
    if (q < bd && !fogged(p.x, p.y)) {
      bd = q;
      b = { k: 'plot', p, x: p.x, y: p.y };
    }
  }
  if (!b)
    for (const o of homes()) {
      const d = at(o, 0, 34),
        q = Math.hypot(d.x - S.x, d.y - S.y);
      if (q < Math.min(bd, 50)) {
        bd = q;
        b = { k: 'home', o, x: d.x, y: d.y };
      }
    }
  return b;
}

function use(o) {
  if (o.k === 'plot') tend(o.p);
  else if (o.k === 'frag') collectFrag(o.f);
  else if (o.k === 'shard') takeShard(o.i);
  else if (o.k === 'home') visitHome(o.o);
  else if (o.k === 'quest') questFound(o.i ?? o.z);
  else if (/lamp\d$/.test(o.k)) relightLamp(o.k);
  else if (o.k === 'comet') takeComet();
  else if (o.k === 'gatestone') mgTake(o.z);
  else if (o.k === 'keepsake') mgPick();
  else if (o.k === 'sidepick') sidePick(o.z);
  else if (o.k === 'marketweed') marketPull(o.z);
  else if (o.k === 'marketguest') marketGuest(o.z);
  else if (o.k === 'roadpost') roadPush(o.z);
  else if (o.k === 'plank') plankTake(o.z);
  else if (o.k === 'sidewatch') sideWatch();
  else if (o.k === 'choirchime') choirTap(o.z);
  else {
    if (o.k === 'road') roadAt = o.z;
    if (o.k === 'landing') landAt = o.z;
    if (o.k === 'postbox') letterNow = -1;
    if (o.k === 'well') wished = '';
    starSay = null;
    if (o.k === 'turtle') talkedPebble = 0;
    if (o.k.startsWith('waystone')) stoneAt = +o.k.at(-1);
    if (o.k === 'gate') gateZ = o.z;
    panel(o.k);
  }
}

function act() {
  const o = target();
  if (!o) {
    say('Stand by a soil bed, Hoots, the cottage door or the task board.');
    return;
  }
  use(o);
}

function enqueue(p) {
  if (goal && !goal.p) {
    goal = null;
    queue = [];
  }
  if ((!goal || goal.p !== p) && !queue.includes(p)) queue.push(p);
}

const useful = (p) => ripe(p) || (!p.s && S.seeds[seedOf(p)] > queue.filter((q) => !q.s).length);

function setZoom(z) {
  set.zoom = clamp(z, 0.6, 2.2);
  try {
    localStorage.setItem('luna1set', JSON.stringify(set));
  } catch (e) {}
}

addEventListener('keydown', (e) => {
  const c = e.code;
  if (/INPUT|TEXTAREA/.test(e.target.tagName) && c !== 'Escape') return;
  if (calling) return;
  if (mode === 'fest') {
    if (c === 'Escape') endFest();
    return;
  }
  if (mode === 'build') {
    buildKey(e);
    return;
  }
  if (mode === 'photo') {
    if (c === 'Escape' || c === 'KeyP' || c === 'KeyC') photo(false);
    else if (c === 'Equal' || c === 'NumpadAdd') set.zoom = clamp(set.zoom * 1.12, 0.6, 2.2);
    else if (c === 'Minus' || c === 'NumpadSubtract') set.zoom = clamp(set.zoom / 1.12, 0.6, 2.2);
    else if (c === 'KeyL' || c === 'Home') e.repeat || resetAngle();
    else if (c === 'KeyQ' || c === 'KeyE') keys[c] = !e.ctrlKey && !e.metaKey;
    return;
  }
  if (mode === 'gallery') {
    if (c === 'Escape') gallery(false);
    else if (c === 'ArrowRight') pickModel(gal.i + 1);
    else if (c === 'ArrowLeft') pickModel(gal.i - 1);
    else if (c === 'Equal' || c === 'NumpadAdd') gal.zoom = clamp(gal.zoom * 1.15, 0.5, 4);
    else if (c === 'Minus' || c === 'NumpadSubtract') gal.zoom = clamp(gal.zoom / 1.15, 0.5, 4);
    return;
  }
  if (c === 'Escape' || c === 'KeyP') {
    if (open) close();
    else if (mode === 'play') pause();
    else if (mode === 'pause') play();
    else show('title');
    return;
  }
  if (mode !== 'play') return;
  if (pro) {
    wake();
    if (c.startsWith('Arrow') || c === 'Space') e.preventDefault();
    if (/^Key[WASD]$/.test(c) && !e.ctrlKey && !e.metaKey) keys[c] = true;
    else if ((c === 'KeyE' || c === 'Space' || c === 'Enter') && !e.repeat) proAct();
    else if (c === 'KeyM' && !e.repeat) toggleMute();
    return;
  }
  if (open) {
    if ((c === 'KeyT' && open === 'tasks') || (c === 'KeyJ' && open === 'journal')) close();
    return;
  }
  wake();
  if (c.startsWith('Arrow') || c === 'Space') e.preventDefault();
  if (c === 'KeyT') {
    panel('tasks');
    return;
  }
  if (c === 'KeyJ') {
    panel('journal');
    return;
  }
  if (c === 'KeyB' && !e.repeat && !e.ctrlKey && !e.metaKey) {
    build(true);
    return;
  }
  if (c === 'KeyC' && !e.repeat && !e.ctrlKey && !e.metaKey) {
    photo(true);
    return;
  }
  if ((c === 'KeyL' || c === 'Home') && !e.repeat && !e.ctrlKey && !e.metaKey) {
    e.preventDefault();
    pressL(e.timeStamp);
    return;
  }
  if (c === 'KeyM' && !e.repeat) {
    toggleMute();
    return;
  }
  if (c === 'KeyF' && !e.repeat) {
    plantAll();
    return;
  }
  if (c === 'Equal' || c === 'NumpadAdd') {
    setZoom(set.zoom * 1.12);
    return;
  }
  if (c === 'Minus' || c === 'NumpadSubtract') {
    setZoom(set.zoom / 1.12);
    return;
  }
  if (/^Digit[1-7]$/.test(c)) {
    choose(+c[5] - 1);
    return;
  }
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (!e.repeat) {
    keys[c] = true;
    if (/^Key[WASD]$/.test(c)) {
      goal = null;
      queue = [];
      // walking brings the view back, unless you turned that off in Settings
      if (look3.free && set.back) {
        attach();
        look3.soft = 1.2;
      }
    }
    if (c === 'KeyE') eHold = target() ? { t: 0, on: false } : null;
    if (c === 'Space') {
      holdT = 0;
      act();
    }
  }
});

addEventListener('keyup', (e) => {
  keys[e.code] = false;
  if (e.code !== 'KeyE') return;
  const tap = eHold && !eHold.on;
  eHold = null;
  if (tap && mode === 'play' && !open) act();
});

addEventListener('blur', () => {
  keys = {};
  orb = eHold = null;
  follow = sweep = false;
});

const fingers = new Map();

let pinch = 0;

cv.addEventListener('pointerdown', (e) => {
  wake();
  fingers.set(e.pointerId, e);
  if (mode === 'build') {
    buildPtr.down(e);
    return;
  }
  if (mode === 'photo') {
    photoHint();
    if (e.button || e.ctrlKey) {
      startOrbit(e);
      return;
    }
    shot.drag = { x: e.clientX, y: e.clientY };
    if (fingers.size === 2) {
      const [a, b] = [...fingers.values()];
      pinch = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) / set.zoom;
    }
    return;
  }
  if (mode === 'gallery') {
    gal.drag = { x: e.clientX, y: e.clientY };
    gal.rest = 0;
    if (fingers.size === 2) {
      const [a, b] = [...fingers.values()];
      pinch = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) / gal.zoom;
    }
    return;
  }
  if (open || mode !== 'play') return;
  if (pro) {
    if (!e.button) proTap(e);
    return;
  }
  if (fingers.size === 2) {
    const [a, b] = [...fingers.values()];
    pinch = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) / set.zoom;
    follow = sweep = false;
    goal = null;
    return;
  }
  if (e.button || e.ctrlKey) {
    startOrbit(e);
    return;
  }
  const h = hit(e.clientX, e.clientY);
  if (h?.k === 'frag') {
    queue = [];
    goal = { x: h.f.x, y: h.f.y + 14, f: h.f };
    mark = { x: h.f.x, y: h.f.y, t: T };
    return;
  }
  if (h?.k === 'quest') {
    const q = questSpot(h.i);
    queue = [];
    goal = { x: q.x, y: q.y + 18, q: h.i };
    mark = { x: q.x, y: q.y, t: T };
    return;
  }
  if (h?.k === 'shard') {
    const p = SHARDS[h.i];
    queue = [];
    goal = { x: p.x, y: p.y + 16, s: h.i };
    mark = { x: p.x, y: p.y, t: T };
    return;
  }
  if (h && h.k !== 'plot') {
    use(h);
    fingers.clear();
    return;
  }
  try {
    cv.setPointerCapture(e.pointerId);
  } catch (_) {}
  if (h) {
    mark = { x: h.p.x, y: h.p.y, t: T };
    enqueue(h.p);
    sweep = true;
    return;
  }
  const q = ground(e.clientX, e.clientY);
  if (!q) return;
  queue = [];
  goal = { x: q.x, y: q.y };
  mark = { x: q.x, y: q.y, t: T };
  follow = true;
});

cv.addEventListener('pointermove', (e) => {
  mouse = e.pointerType === 'mouse' ? { x: e.clientX, y: e.clientY } : null;
  if (fingers.has(e.pointerId)) fingers.set(e.pointerId, e);
  if (orb) {
    if (orb.id === e.pointerId) dragOrbit(e);
    return;
  }
  if (mode === 'build') {
    buildPtr.move(e);
    return;
  }
  if (mode === 'photo') {
    if (fingers.size === 2 && pinch) {
      const [a, b] = [...fingers.values()];
      set.zoom = clamp(Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) / pinch, 0.6, 2.2);
      twist(a, b);
    } else if (shot.drag && fingers.size) {
      slideCam(e.clientX - shot.drag.x, e.clientY - shot.drag.y);
      shot.drag = { x: e.clientX, y: e.clientY };
    }
    return;
  }
  if (mode === 'gallery') {
    if (fingers.size === 2 && pinch) {
      const [a, b] = [...fingers.values()];
      gal.zoom = clamp(Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) / pinch, 0.5, 4);
    } else if (gal.drag && fingers.size) {
      gal.yaw -= (e.clientX - gal.drag.x) * 0.01;
      gal.pitch = clamp(gal.pitch + (e.clientY - gal.drag.y) * 0.007, -0.08, 1.4);
      gal.drag = { x: e.clientX, y: e.clientY };
      gal.rest = 0;
    }
    return;
  }
  if (mode !== 'play' || open || pro) return;
  if (fingers.size === 2 && pinch) {
    const [a, b] = [...fingers.values()],
      x = (a.clientX + b.clientX) / 2,
      y = (a.clientY + b.clientY) / 2;
    setZoom(Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) / pinch);
    twist(a, b);
    // two fingers also move the view
    if (look3.two) dragView(x - look3.two.x, y - look3.two.y);
    look3.two = { x, y };
    return;
  }
  if (sweep) {
    const h = hit(e.clientX, e.clientY);
    if (h && h.p && useful(h.p)) enqueue(h.p);
  } else if (follow) {
    const q = ground(e.clientX, e.clientY);
    if (q && T - routeT > 0.12) goal = { x: q.x, y: q.y };
  }
});

cv.addEventListener('contextmenu', (e) => e.preventDefault());

// letting go of a turn over a button must not open the browser's menu either
let turnEnd = -1e4;

addEventListener('contextmenu', (e) => {
  if (orb || performance.now() - turnEnd < 300) e.preventDefault();
});

// stops the browser's own middle-button scrolling
cv.addEventListener('mousedown', (e) => {
  if (e.button === 1) e.preventDefault();
});

const lift = (e) => {
  const mine = fingers.has(e.pointerId);
  if (orb && orb.id === e.pointerId) {
    const q = orb;
    orb = null;
    turnEnd = performance.now();
    fingers.delete(e.pointerId);
    // in Build Mode a right click that never moved still puts things back, or leaves
    if (mode === 'build' && q.b === 2 && !q.far && e.type === 'pointerup')
      bld.held ? cancelHeld() : build(false);
    return;
  }
  if (mode === 'build' && mine && fingers.size === 1)
    e.type === 'pointerup' ? buildPtr.up(e) : ((bld.pan = bld.downAt = null), endStroke(true));
  fingers.delete(e.pointerId);
  if (fingers.size < 2) pinch = 0;
  gal.drag = shot.drag = look3.two = null;
  endTwist();
  follow = sweep = false;
};

for (const n of ['pointerup', 'pointercancel']) addEventListener(n, lift);

cv.addEventListener('pointerleave', () => {
  mouse = null;
  bld.hover = null;
  if (!bld.touch) bld.ptr = null;
});

cv.addEventListener('dblclick', () => {
  if (mode === 'gallery') resetView();
});

cv.addEventListener(
  'wheel',
  (e) => {
    e.preventDefault();
    // while something is held, the wheel turns it and the view stays put. A trackpad pinch still zooms
    if (mode === 'build' && bld.held && !e.ctrlKey) {
      wheelTurn(e);
      return;
    }
    if (mode === 'build') {
      set.zoom = clamp(set.zoom * Math.exp(-clamp(e.deltaY, -120, 120) * 0.0013), 0.45, 2.2);
      return;
    }
    if (mode === 'photo') {
      set.zoom = clamp(set.zoom * Math.exp(-clamp(e.deltaY, -120, 120) * 0.0013), 0.6, 2.2);
      return;
    }
    if (mode === 'gallery') {
      gal.zoom = clamp(gal.zoom * Math.exp(-clamp(e.deltaY, -120, 120) * 0.0014), 0.5, 4);
      return;
    }
    if (mode === 'play' && !open && !pro) setZoom(set.zoom * Math.exp(-clamp(e.deltaY, -120, 120) * 0.0013));
  },
  { passive: false },
);

const tool = (id, fn) =>
  ($(id).onclick = (e) => {
    wake();
    $(id).blur();
    if (mode === 'play' && !open) fn();
  });

tool('pz', pause);

tool('mu', toggleMute);

tool('ph', () => photo(true));

tool('bd', () => build(true));

tool('jb', () => panel('journal'));

tool('tk', () => panel('tasks'));

tool('zi', () => setZoom(set.zoom * 1.2));

tool('zo', () => setZoom(set.zoom / 1.2));

tool('all', plantAll);

// a new moon phase begins
function newNight() {
  skyPhase();
  wxNight();
  S.stock = STOCK;
  if (S.sel >= 0 && !S.seeds[S.sel]) S.sel = -1;
  say(
    phase() === 3
      ? 'Full Moon! Moon crops burst with double dust tonight.'
      : PHASES[phase()] +
          ' rises. Hoots has ' +
          (S.stall ? many(rareNow()) : 'been counting the stars') +
          '.',
  );
  sfx.chime();
  if (phaseNo() - S.seasonAt >= SEASON_NIGHTS) {
    setSeason((seasonNo() + 1) % 4);
    if (seasonNo() === 3) Object.assign(S.wx, { k: 2, n: 2, rest: 0 }); // winter arrives with snow
  }
}

/* ===== Calling the moon: when a story moment is ready, Luna can ask the Full Moon to come at once.
   Once for each reason. If that moon is wasted, the next one comes round by itself like always ===== */
let calling = null; // { t, from, to, back, on }

const callBox = el('div', 'mooncall'),
  callCv = document.createElement('canvas'),
  callP = el('p');
callBox.hidden = true;
callCv.width = callCv.height = 420;
callP.setAttribute('role', 'status');
callBox.append(callCv, callP);

document.body.append(callBox);

const canCall = (k) => phase() !== 3 && (S.called[k] === undefined || phaseNo() >= S.called[k] + 4),
  // the button, or nothing if the moon has already come for this
  callPill = (k, text = 'Call the moon') => (canCall(k) ? pill(text, () => callMoon(k), 'small gold') : '');

function callMoon(k) {
  if (calling || !canCall(k)) return;
  const n = phaseNo(),
    back = open;
  close();
  goal = null;
  keys = {};
  calling = { t: 0, k, back, from: n % 4, night: n + 3 - (n % 4) };
  callP.textContent = CALL_SAY[0];
  callBox.hidden = false;
  callBox.classList.remove('off');
  sfx.chime();
}

// tonight's moon, mirrored in the Mirror Pond. It grows and shrinks slowly, and almost fades away while Luna is fishing
const mirrored = { at: [0, 0, 30, 0], lit: 0 };

function mirrorMoon(dt) {
  const p = LAND.find((l) => l.k === 'mirrorpond'),
    k = Math.min(1, dt * 1.6),
    lit = [0.02, 0.26, 0.5, 1][phase()];
  mirrored.at[0] = p.x - 12;
  mirrored.at[1] = p.y - 20;
  mirrored.at[3] += ((fishing ? 0.12 : 0.7) - mirrored.at[3]) * k;
  mirrored.lit += (lit - mirrored.lit) * k;
  return mirrored;
}

// a painted moon. f: how much of it is lit, g: how strongly it glows
function bigMoon(x, s, f, g) {
  const c = s / 2,
    R = s * 0.3;
  x.clearRect(0, 0, s, s);
  const h = x.createRadialGradient(c, c, R * 0.8, c, c, s * 0.5);
  h.addColorStop(0, 'rgba(255,232,180,' + (0.12 + 0.5 * g) + ')');
  h.addColorStop(1, 'rgba(255,232,180,0)');
  x.fillStyle = h;
  x.fillRect(0, 0, s, s);
  x.save();
  x.beginPath();
  x.arc(c, c, R, 0, TAU);
  x.clip();
  x.fillStyle = '#4b4a8c';
  x.fillRect(0, 0, s, s);
  // the lit side, with a curved edge that crosses over as the moon fills
  const k = 1 - 2 * f;
  x.beginPath();
  x.arc(c, c, R + 1, -Math.PI / 2, Math.PI / 2);
  x.ellipse(c, c, Math.abs(k) * (R + 1), R + 1, 0, Math.PI / 2, -Math.PI / 2, k > 0);
  const m = x.createRadialGradient(c - R * 0.3, c - R * 0.4, R * 0.1, c, c, R * 1.1);
  m.addColorStop(0, '#fffaf0');
  m.addColorStop(1, '#f6dfae');
  x.fillStyle = m;
  x.fill();
  for (const [a, b, q] of [
    [-0.35, -0.3, 0.2],
    [0.3, -0.45, 0.13],
    [0.42, 0.2, 0.22],
    [-0.15, 0.4, 0.16],
    [-0.6, 0.18, 0.1],
    [0.05, -0.02, 0.09],
  ]) {
    x.fillStyle = '#8d78b526';
    x.beginPath();
    x.ellipse(c + a * R, c + b * R, q * R, q * R * 0.9, 0, 0, TAU);
    x.fill();
  }
  x.restore();
}

function callTick(dt) {
  const c = calling;
  if (!c) return;
  c.t += dt;
  const u = clamp((c.t - 0.7) / 2.3, 0, 1),
    e = u * u * (3 - 2 * u);
  bigMoon(callCv.getContext('2d'), 420, lerp([0.03, 0.27, 0.5][c.from], 1, e), e);
  callCv.style.transform = 'translateY(' + (1 - e) * 52 + 'vh) scale(' + (0.7 + 0.3 * e) + ')';
  if (c.t < 3) sparkle(S.x + rnd(-40, 40), 30 + rnd(0, 60), S.y, '#dfe8ff', 1, 0.8);
  if (u >= 1 && !c.done) {
    c.done = true;
    S.called[c.k] = c.night;
    S.moon = c.night * PHASE_T;
    newNight();
    callP.textContent = CALL_SAY[Object.keys(S.called).length > 1 ? 2 : 1];
    sfx.big();
    save(true);
  }
  if (c.t > 5.4) callBox.classList.add('off');
  if (c.t > 6) {
    calling = null;
    callBox.hidden = true;
    if (c.k === 'first') say(CALL_SAY[4]);
    else if (c.k !== 'flame' && c.back) panel(c.back);
    else say(CALL_SAY[3]);
  }
}

// --- game rules, every frame ---
function update(dt) {
  if (pro) {
    proTick(dt);
    return;
  }
  T += dt;
  adminTick();
  checkJournal(dt);
  if (!calling) {
    storyTick(dt);
    questTick(dt);
  }
  craftTick(dt);
  critterTick(dt, true);
  skyTick(dt);
  const was = phase();
  S.moon += dt;
  if (phase() !== was) newNight();
  for (const p of S.plots)
    if (p.s) {
      const gd =
          dt *
          growRate() *
          (S.wx.k === 1 && !p.g ? WEATHER.grow : 1) *
          (admin ? 1e6 : 1) *
          (p.w ? 1.3 : 1) *
          (S.fx.dewdrop > 0 ? 2 : 1) *
          (misted.has(p) ? CRITTERS.frogHome.grow : 1),
        near = p.t < CROPS[p.c].time && p.t + gd >= CROPS[p.c].time ? partners(p) : null;
      p.t = Math.min(p.t + gd, Math.max(p.t, 1e6));
      if (near) ripen(p, near);
    }
  if (comboT > 0 && (comboT -= dt) <= 0) combo = 0;
  if (savedT > 0) savedT -= dt;
  hop = Math.max(0, hop - dt * 3.5);
  for (const q of plantQ) {
    q.t -= dt;
    if (q.t <= 0) {
      q.x = 1;
      if (!q.p.s) tend(q.p, true);
    }
  }
  plantQ = plantQ.filter((q) => !q.x);
  let dx = 0,
    dy = 0,
    left = 1e9; // how far the next stop is, so a slow device never sends Luna past it
  if (ride) {
    goal = null;
    queue = [];
  } else if (!open) {
    // W always walks away from you, whichever way the camera faces
    const w = turned(!!keys.KeyD - !!keys.KeyA, !!keys.KeyS - !!keys.KeyW);
    dx = w.x;
    dy = w.y;
    panTick(dt);
    if (keys.Space) {
      holdT += dt;
      if (holdT > 0.32) {
        holdT -= 0.15;
        const p = S.plots
          .filter((p) => useful(p) && !fogged(p.x, p.y) && Math.hypot(p.x - S.x, p.y - S.y) < 86)
          .sort((a, b) => Math.hypot(a.x - S.x, a.y - S.y) - Math.hypot(b.x - S.x, b.y - S.y))[0];
        if (p) tend(p, true);
      }
    }
    if (!goal && queue.length) {
      const p = queue.shift();
      goal = { x: p.x, y: p.y + 40, p };
    }
    if (goal) {
      if (!goal.way) {
        routeT = T;
        goal.way = route(S, goal);
      }
      const w = goal.way[0] || goal,
        gx = w.x - S.x,
        gy = w.y - S.y,
        q = Math.hypot(gx, gy);
      if (q < (goal.way.length > 1 ? 16 : goal.p ? 14 : 6)) {
        if (goal.way.length > 1) goal.way.shift();
        else {
          const p = goal.p,
            f = goal.f,
            i = goal.s,
            qi = goal.q;
          goal = null;
          if (qi !== undefined) {
            const q = questSpot(qi);
            if (q && Math.hypot(q.x - S.x, q.y - S.y) < 95) questFound(qi);
          }
          if (i !== undefined && Math.hypot(SHARDS[i].x - S.x, SHARDS[i].y - S.y) < 90) takeShard(i);
          if (f && Math.hypot(f.x - S.x, f.y - S.y) < 90) collectFrag(f);
          if (p) {
            if (Math.hypot(p.x - S.x, p.y - S.y) < 120) tend(p);
            else say('Luna cannot reach that bed. Clear a way in Build Mode.');
          }
        }
      } else {
        left = q;
        dx = gx / q;
        dy = gy / q;
      }
    }
  }
  const m = Math.hypot(dx, dy);
  if (m > 1e-6) {
    const st =
        Math.min(left, Math.min(1, m) * (goal && goal.p ? 275 : 245) * (S.mire.swift > 0 ? 1.35 : 1) * dt) /
        m,
      ox = S.x,
      oy = S.y;
    S.x += dx * st;
    S.y += dy * st;
    pushOut(S);
    if (goal) {
      goal.stuck = Math.hypot(S.x - ox, S.y - oy) < st * 0.35 ? (goal.stuck || 0) + dt : 0;
      // caught on something: try again more carefully, and only give up after that
      if (goal.stuck > 0.3) {
        goal.tries = (goal.tries || 0) + 1;
        goal.stuck = 0;
        if (goal.tries > 3) goal = null;
        else goal.way = route(S, goal, true);
      }
    }
    walk += dt * 11;
    const n = Math.floor(walk / Math.PI);
    if (n !== stepN) {
      stepN = n;
      sfx.step();
      if (tileAt(S.x, S.y) === 3 && !bridgeAt(S.x, S.y)) sparkle(S.x, 5, S.y + 6, '#b8f2f4', 5, 0.55);
      sparkle(S.x, 3, S.y + 4, '#8f86b8', 2, 0.25);
    }
    const a = Math.atan2(dx, dy) - face;
    face += Math.atan2(Math.sin(a), Math.cos(a)) * Math.min(1, dt * 12);
    const l = trail[trail.length - 1];
    if (!l || Math.hypot(l.x - S.x, l.y - S.y) > 13) trail.push({ x: S.x, y: S.y, a: 1 });
  } else face *= Math.pow(0.04, dt);
  luna.moving = m > 0;
  const z = openZone(S.x, S.y);
  zoneT = z === zone ? 0 : zoneT + dt;
  if (zoneT > 0.3) {
    zone = z;
    zoneT = 0;
    const v = $('veil');
    v.classList.remove('go');
    void v.offsetWidth;
    v.classList.add('go');
    $('vname').textContent = ZONES[z].n;
    S.seen[z] = 1;
    ev('visit', z);
  }
  if (S.q.some((q) => q.t === 'visit' && !q.h && q.a === zone)) ev('visit', zone);
  for (const l of LAND)
    if (!S.found.includes(l.k) && Math.abs(l.x - S.x) < l.hw + 95 && Math.abs(l.y - S.y) < l.hd + 95) {
      S.found.push(l.k);
      earn(15);
      sfx.big();
      say(
        'You found the ' + l.n + '! +15 Glow Dust. ' + S.found.length + ' of ' + LAND.length + ' landmarks.',
      );
      pop(S.x, 100, S.y, l.n, '#ffe7a8');
      sparkle(l.x, l.h, l.y + l.hd, '#ffe9ae', 60, 1.8);
      save();
    }
  const warm =
    Math.hypot(S.x - HOME.x, S.y - HOME.y) < 270 ||
    lamps.some((l) => Math.hypot(l[0] - S.x, l[2] - S.y) < l[3] * 0.75) ||
    S.plots.some((p) => p.s && Math.hypot(p.x - S.x, p.y - S.y) < 130);
  S.lan = clamp(
    S.lan + dt * (warm || S.fx.glimmer > 0 ? 22 : (S.up[2] ? -1 : -2) * (1 - 0.25 * S.oil.evergleam)),
    S.star.gave ? 40 : 0, // a little of everyone burns in it
    100,
  );
  glassTick(dt);
  gladeTick(dt);
  fishTick(dt);
  chimeTick(dt);
  gateTick(dt);
  sideTick(dt);
  if (!open) {
    roadTick(dt);
    riverTick(dt);
  }
  if (S.mire.swift > 0 && (S.mire.swift -= dt) <= 0) {
    S.mire.swift = 0;
    say('The Moonberry Tart has worn off.');
  }
  meetTick(dt);
  const k = 1 - Math.pow(0.08, dt);
  // Pip keeps to Luna's side, but slips home for a moment when she stops near the nook
  const nook = homeOf('fly'),
    home =
      mgGaze() ||
      (nook &&
        !luna.moving &&
        Math.hypot(S.x - nook.x, S.y - nook.y) < 210 &&
        at(nook, HOUSES.fly.seat[0], HOUSES.fly.seat[2]));
  if (!tag) fly.x += ((home ? home.x : S.x - 62) + Math.cos(T * 1.3) * 16 - fly.x) * k;
  if (!tag) fly.y += ((home ? home.y - 26 : S.y - 22) + Math.sin(T * 1.1) * 14 - fly.y) * k;
  if (msgT > 0 && (msgT -= dt) <= 0) $('msg').classList.remove('on');
  tipT -= dt;
  if (tipT < -16 && !open && set.tips !== false) {
    const h = [
      S.plots.some(ripe) ? 'Something is ripe! Hold E as you pass.' : 'Crops keep growing while you explore.',
      S.lan < 40 ? 'Your lantern is dim. Rest by a glowing plant.' : 'Glowing plants refill your lantern.',
      !S.stall
        ? 'Hoots needs a little Glow Dust to reopen his stall.'
        : 'Hoots has ' +
          many(rareNow()) +
          ' this ' +
          PHASES[phase()].replace(' Moon', '').toLowerCase() +
          ' moon.',
      'Check the task board for bonus Glow Dust.',
      'Press F to plant a whole garden at once.',
      'Press B to rearrange the whole valley.',
      glassAt()
        ? 'Any seed grows in the greenhouse. It is the best place for hybrids!'
        : 'Different crops in neighbouring beds can make secret hybrids.',
      'Follow the paths. There are landmarks to find.',
      'Critter homes can water, gather and pollinate for you. Look in Build Mode!',
      'Use the arrow keys to look around. L brings you back to Luna.',
      'Hold Q or E to turn the camera. Press L twice to straighten it.',
      'Every plant you harvest also lands in your basket, ready for the alchemy table.',
    ];
    tip = pick(h);
    tipT = 5;
  }
}

function drift(dt) {
  for (const p of parts) {
    p.l -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.z += p.vz * dt;
    p.vy -= 190 * dt;
    p.vx *= 0.985;
    p.vz *= 0.985;
    if (p.y < 3) {
      p.y = 3;
      p.vy *= -0.3;
    }
  }
  parts = parts.filter((p) => p.l > 0);
  for (const p of pops) p.a += dt;
  pops = pops.filter((p) => p.a < 1.5);
  for (const t of trail) t.a -= dt * 0.8;
  trail = trail.filter((t) => t.a > 0);
}

// --- drawing ---
const motes = Array.from({ length: 70 }, (_, i) => ({
  x: Math.random(),
  y: Math.random(),
  h: rnd(12, 150),
  p: rnd(0, TAU),
  v: rnd(0.4, 1.1),
  f: i % 3 === 0,
}));

/* ===== The storybook look: soft paper light, warm halos and drifting motes ===== */
const visV = el('div'); // the warm and cool edges of the picture

visV.id = 'visv';
$('shade').after(visV);

// a device that cannot draw it keeps the plain look
function storybook(on) {
  setStory(on);
  // parts that never move keep a prepared copy, so those are made again
  for (const n of world) n.cache = null;
  document.body.classList.toggle('storybook', story);
}

storybook(true);

/* ===== The testing switch: its key and its label (see TESTING SWITCH above) ===== */
const adminTag = el('div');

adminTag.id = 'admin';
adminTag.setAttribute('role', 'status');
document.body.append(adminTag);

let undoAsk = 0;

function setAdmin(on) {
  if (on === !!admin) return;
  if (on) {
    // the garden as it was is kept, so Shift+V can bring it back
    save(true);
    try {
      localStorage.setItem('luna1-before-testing', JSON.stringify(S));
    } catch (e) {}
    admin = { of: S, own: purse() };
    adminTick();
  } else {
    if (admin.of === S) Object.assign(S, admin.own);
    admin = null;
    if (S.sel >= 0 && !S.seeds[S.sel]) S.sel = -1;
  }
  adminTag.textContent = on
    ? 'Testing mode: all free, instant growth. V turns it off'
    : 'Testing mode is off';
  adminTag.classList.add('on');
  if (!on) setTimeout(() => admin || adminTag.classList.remove('on'), 2200);
  applyLook();
  refresh();
  if (bld.on) palette();
}

// back to the garden from just before testing was switched on
function undoAdmin() {
  const v = localStorage.getItem('luna1-before-testing');
  if (!v) return;
  if (performance.now() - undoAsk > 4000) {
    undoAsk = performance.now();
    adminTag.textContent = 'Press Shift+V again to go back to your garden from before testing';
    adminTag.classList.add('on');
    return;
  }
  admin = null;
  S.started = false; // so leaving the page does not save over it
  localStorage.setItem('luna1', v);
  location.reload();
}

addEventListener('keydown', (e) => {
  if (e.code !== 'KeyV' || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
  if (/INPUT|TEXTAREA/.test(e.target.tagName) || mode !== 'play') return;
  if (e.shiftKey) undoAdmin();
  else setAdmin(!admin);
});

// extra fireflies: two gold ones for every blue one
const dustMotes = Array.from({ length: 64 }, (_, i) => ({
  x: hz(i, 3),
  y: hz(i, 7),
  h: 16 + hz(i, 11) * 120,
  p: hz(i, 13) * TAU,
  v: 0.5 + hz(i, 17) * 0.7,
  blue: i % 3 === 0,
}));

// soft halos and drifting dust, drawn on top of the usual lights
function storyGlow(cm, glow) {
  const g = Math.max(0.35, set.glow),
    seen = (x, y) =>
      Math.hypot(x - cam.x, y - cam.y) < Math.max(cm.hx, cm.hy) * 2.2 && !fogged(x, y) && !proHide(x, y),
    halo = (x, h, y, size, c, a) => {
      if (!seen(x, y)) return;
      const k = a * (0.93 + 0.07 * Math.sin(T * 1.7 + x));
      spr(x, h, y, size, c[0], c[1] * 0.92, c[2] * 0.82, (k * glow) / g);
      spr(x, h, y, size * 0.42, c[0], c[1], c[2], (k * 0.9 * glow) / g);
    };
  for (const l of lamps) halo(l[0], l[1], l[2], 230, l[4], 0.15);
  const b = beaconAt(),
    lit = S.beacon[2] || S.fest;
  halo(b.x, lit ? 104 : 46, b.y + 8, lit ? 520 : 240, [1, 0.72, 0.36], lit ? 0.24 : 0.17);
  halo(HOME.x, 52, HOME.y + 62, 300, [1, 0.62, 0.3], 0.13);
  for (const p of S.plots)
    if (ripe(p)) halo(p.x, 24, p.y, p.c ? 120 : 175, C(CROPS[p.c].col), p.c ? 0.16 : 0.24);
  const side = Math.max(cm.hx * 2.6, cm.hy * 3.4) + 200,
    wrap = (v, c) => ((((v - c) % side) + side) % side) - side / 2 + c;
  for (const m of dustMotes) {
    const x = wrap(m.x * side + T * 7 * m.v + Math.sin(T * 0.4 * m.v + m.p) * 46, cam.x),
      z = wrap(m.y * side + Math.cos(T * 0.33 * m.v + m.p * 2) * 52, cam.y),
      y = m.h + Math.sin(T * 0.6 * m.v + m.p) * 20,
      a = Math.pow(0.5 + 0.5 * Math.sin(T * 0.9 * m.v + m.p), 1.6);
    m.blue ? spr(x, y, z, 15, 0.45, 0.78, 1, 0.9 * a) : spr(x, y, z, 18, 1, 0.78, 0.32, a);
  }
}

// Every biome has its own lights in the air: warm petals in the meadow, rising spores in the marsh, slow glitter in the
// cavern. Between them, the river shimmers
function wildAir(cm, title) {
  const side = Math.max(cm.hx * 2.6, cm.hy * 3.4) + 200,
    wrap = (v, c) => ((((v - c) % side) + side) % side) - side / 2 + c;
  for (let i = 0; i < 44; i++) {
    const p = hz(i, 21) * TAU,
      v = 0.6 + hz(i, 22) * 0.8,
      x = wrap(hz(i, 23) * side + T * 9 * v + Math.sin(T * 0.5 * v + p) * 30, cam.x),
      y = wrap(hz(i, 24) * side + Math.cos(T * 0.4 * v + p) * 34, cam.y);
    if (fogged(x, y) && !title) continue;
    const z = zoneAt(x, y),
      a = 0.5 + 0.5 * Math.sin(T * 1.1 * v + p);
    if (z === 0) spr(x, 20 + hz(i, 25) * 60 + 10 * Math.sin(T * v + p), y, 10, 1, 0.66, 0.6, 0.45 * a);
    else if (z === 1) {
      const u = (T * 0.09 * v + hz(i, 26)) % 1;
      spr(x, 6 + u * 120, y, 13, 0.3, 1, 0.72, 0.8 * Math.sin(Math.PI * u));
    } else spr(x, 30 + hz(i, 25) * 90, y, 8 + 12 * a ** 6, 0.82, 0.66, 1, 0.3 + 0.8 * a ** 6);
  }
  if (Math.abs(cam.x - riverX(cam.y)) > cm.hx * 1.8 + 400 || (fogged(riverX(cam.y), cam.y) && !title)) return;
  for (let i = 0; i < 26; i++) {
    const y = wrap(i * (side / 26) + T * 34, cam.y),
      a = Math.sin(T * 1.4 + i * 2.6) ** 2,
      x = riverX(y) + Math.sin(i * 4.1) * 38;
    spr(x, 5, y, 16 + 12 * a, 0.5, 0.95, 1, 0.42 * a);
  }
}

const TRAIL = Array.from({ length: 46 }, () => ({ l: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, s: 0, g: 0 }));

let trI = 0,
  trT = 0,
  owlNear = 0,
  owlTurn = 0,
  shimmer = 0; // Pip's glitter, Hoots' attention, Nimbus's bell

const LAMP = [1, 0.61, 0.29],
  DECOLIGHT = [
    [0, 50, 190, [1, 0.75, 0.45]],
    [2, 26, 190, [0.4, 1, 0.8]],
    [3, 60, 150, [1, 0.7, 0.45]],
    [5, 60, 230, [0.75, 0.5, 1]],
    [6, 66, 210, [1, 0.85, 0.5]],
  ];

const WEDGE = [850, 520, 1760, 1400]; // the shaders open the valley themselves, see GAP and GROWX in engine.js

/* ===== The four seasons ===== */
const seasonNo = () =>
  Math.max(
    0,
    SEASONS.findIndex((q) => q.k === S.season),
  );

let seaW = SEASONS.map((_, i) => +(i === seasonNo())); // how much of each season is showing right now

const seasonTint = (k, i) => SEASONS.reduce((a, q, s) => a + q[k][i] * seaW[s], 0);

function setSeason(i, quiet) {
  S.season = SEASONS[i].k;
  S.seasonAt = phaseNo();
  seasonBadge();
  if (!quiet) {
    say(SEASONS[i].say);
    msgT = 5;
    sfx.chime();
  }
  save(true);
}

let seaT = performance.now();

// one season melts into the next over about three seconds. It uses the real clock, so it also works while paused
function seasonTick() {
  const t = performance.now(),
    dt = Math.min(0.4, (t - seaT) / 1000),
    now = seasonNo();
  seaT = t;
  let sum = 0;
  seaW = seaW.map((v, i) => {
    const to = +(i === now),
      q = v + clamp(to - v, -dt / 3, dt / 3);
    sum += q;
    return q;
  });
  seaW = seaW.map((v) => v / (sum || 1));
}

// leaves and petals are little solid shapes. They are made once, and only drawn in their own season
const airbit = (geo, c, x, y, z, q) => {
    const n = new Node();
    P(n, geo, c, 0, 0, 0, x, y, z, { o: 0, ...q });
    return n;
  },
  PETALS = [...Array(30)].map((_, i) =>
    airbit(Dot, ['#f6fbef', '#d9f2c4', '#ffe9f0'][i % 3], 2.5, 0.8, 1.8, { e: 0.35 }),
  ),
  LEAVES = [...Array(34)].map((_, i) =>
    airbit(LeafS, ['#f0b24a', '#e08a3c', '#cf6238', '#f5cc6a'][i % 4], 3.4, 4.8, 2.4, { e: 0.22 }),
  );

function seasonAir(cm, title) {
  const side = Math.max(cm.hx * 2.4, cm.hy * 3.2) + 160,
    wrap = (v, c) => ((((v - c) % side) + side) % side) - side / 2 + c,
    gone = (x, y) => fogged(x, y) && !title,
    [spring, summer, autumn, winter] = seaW;
  const drift = (list, w, fall, top, seed) => {
    if (w < 0.02) return;
    list.forEach((n, i) => {
      const v = 0.7 + hz(i, seed) * 0.6,
        u = (T * fall * v + hz(i, seed + 1)) % 1,
        a = T * (0.9 + hz(i, seed + 2)) + i,
        x = wrap(hz(i, seed + 3) * side + T * 13 * v + Math.sin(a) * 22, cam.x),
        z = wrap(hz(i, seed + 4) * side + Math.cos(a * 0.7) * 16, cam.y);
      if (gone(x, z) || zoneAt(x, z) === 2) return;
      const s = w * Math.min(1, u * 8, (1 - u) * 9);
      n.p = [x, 2 + (1 - u) * top, z];
      n.r = [Math.sin(a) * 0.9 + 1.2, a * 0.6, Math.cos(a * 1.3) * 0.8];
      n.s = [s, s, s];
      walkTree(n, ID);
    });
  };
  drift(PETALS, spring, 0.07, 120, 31);
  drift(LEAVES, autumn, 0.085, 135, 41);
  if (summer > 0.02)
    for (let i = 0; i < 30; i++) {
      const v = 0.6 + hz(i, 51) * 0.7,
        x = wrap(hz(i, 52) * side + Math.sin(T * 0.45 * v + i) * 60, cam.x),
        z = wrap(hz(i, 53) * side + Math.cos(T * 0.38 * v + i * 2) * 52, cam.y);
      if (gone(x, z)) continue;
      const b = Math.max(0, Math.sin(T * 1.2 * v + i * 1.7)) ** 2;
      spr(x, 18 + hz(i, 54) * 62 + Math.sin(T * v + i) * 9, z, 21, 1, 0.76, 0.26, 1.05 * b * summer);
      spr(x, 18 + hz(i, 54) * 62 + Math.sin(T * v + i) * 9, z, 6, 1, 0.95, 0.7, 0.9 * b * summer);
    }
  if (winter > 0.02)
    // only a few flakes now and then. Real snow is part of the weather
    for (let i = 0; i < 34; i++) {
      const v = 0.7 + hz(i, 61) * 0.6,
        u = (T * 0.075 * v + hz(i, 62)) % 1,
        x = wrap(hz(i, 63) * side + T * 8 * v + Math.sin(T * 0.7 * v + i) * 20, cam.x),
        z = wrap(hz(i, 64) * side + Math.cos(T * 0.5 * v + i) * 16, cam.y);
      if (gone(x, z)) continue;
      spr(
        x,
        3 + (1 - u) * 150,
        z,
        6 + hz(i, 65) * 5,
        0.86,
        0.93,
        1,
        0.95 * winter * Math.min(1, u * 8, (1 - u) * 8),
      );
    }
}

/* ===== The Bakehouse, the Boathouse, the little games and the weather. Words, prices and places are in data.js =====
   S.mill: s: see MILL, tins: which baking tins are back, k: the roof, best: most plates in one go without a mistake, night: the last one that paid
   S.boat: s: see BOAT, got: planks caught, k: the paint, at: the landing where the boat waits, n: rides so far, talk: conversations told, night: the last ride that counted
   S.play: tix: Star Tickets, seen: has met Button, night and n: goes that paid tonight, for each game, got: prizes, skip, jar and tag: best results
   S.wx: k: 0 clear, 1 rain, 2 snow, n: nights left, rest: nights before there can be more */
function freshMill() {
  return { s: 0, tins: [0, 0, 0, 0, 0], k: 0, best: 0, night: -1 };
}
function freshBoat() {
  return { s: 0, got: 0, k: 0, at: 1, n: 0, talk: 0, night: -1 };
}
function freshPlay() {
  return { tix: 0, seen: 0, night: -1, n: [0, 0, 0], got: [], skip: 0, jar: 0, tag: 0 };
}
function freshWx() {
  return { k: 0, n: 0, rest: 2 };
}

function tidyRiver(v, g) {
  const now = Math.floor(g.moon / PHASE_T),
    int = (x, lo, hi, or = lo) => (Number.isInteger(x) ? clamp(x, lo, hi) : or),
    from = (k) => (v[k] && typeof v[k] === 'object' ? v[k] : {}),
    m = from('mill'),
    b = from('boat'),
    p = from('play'),
    w = from('wx');
  g.mill = freshMill();
  g.mill.s = int(m.s, 0, 4);
  g.mill.tins = g.mill.tins.map((_, i) => (g.mill.s > 2 || (g.mill.s === 2 && m.tins?.[i]) ? 1 : 0));
  g.mill.k = int(m.k, 0, MILL.roofs.length - 1);
  g.mill.best = int(m.best, 0, 999);
  g.mill.night = int(m.night, -1, now);
  g.boat = freshBoat();
  g.boat.s = int(b.s, 0, 4);
  g.boat.got = g.boat.s > 1 ? BOAT.planks : int(b.got, 0, BOAT.planks - 1);
  g.boat.k = int(b.k, 0, BOAT.paint.length - 1);
  g.boat.at = int(b.at, 0, BOAT.stops.length - 1, 1);
  if (BOAT.stops[g.boat.at].s > g.boat.s) g.boat.at = 1;
  for (const k of ['n', 'talk']) g.boat[k] = int(b[k], 0, 1e6);
  g.boat.night = int(b.night, -1, now);
  g.play = freshPlay();
  for (const k of ['tix', 'skip', 'jar', 'tag']) g.play[k] = int(p[k], 0, 1e6);
  g.play.seen = p.seen ? 1 : 0;
  g.play.night = int(p.night, -1, now);
  g.play.n = g.play.n.map((_, i) => int(p.n?.[i], 0, 99));
  g.play.got = [...new Set(Array.isArray(p.got) ? p.got : [])].filter((k) => BUILD[k]?.prize);
  g.wx = freshWx();
  g.wx.k = int(w.k, 0, 2);
  g.wx.n = g.wx.k ? int(w.n, 1, 2) : 0;
  g.wx.rest = int(w.rest, 0, 9, 2);
}

// --- where things are ---
const MILLAT = { x: Math.round(riverX(MILL.y)) + 128, y: MILL.y },
  BOATAT = { x: Math.round(riverX(BOAT.y)) + 112, y: BOAT.y },
  WRECK = { x: BOATAT.x + 62, y: BOAT.y + 70 },
  STOPS = BOAT.stops.map((q) => {
    const x = riverX(q.y);
    return {
      ...q,
      bx: x + q.side * 20, // where the boat waits
      x: x + q.side * 80,
      door: q.k === 'boat' ? { x: BOATAT.x - 14, y: BOAT.y + 54 } : { x: x + q.side * 112, y: q.y + 4 },
    };
  }),
  JARAT = { x: GAMES.jar.x, y: GAMES.jar.y },
  HOGAT = { x: MARKET.x + GAMES.stall[0], y: MARKET.y + GAMES.stall[1] },
  TINWHO = ['owl', 'cat', 'silk', 'marsh', 'turtle'];

const millOpen = () => S.act > 2 && !!gladeAt('bakery') && zoneOpen(1),
  boatOpen = () => S.act > 1 && !!S.met[0],
  stopOpen = (i) => S.boat.s >= STOPS[i].s && (!STOPS[i].mill || S.mill.s > 3),
  hogOpen = () => S.market.s > 2,
  millNext = () => {
    const M = S.mill;
    if (!millOpen()) return '';
    return M.s === 0
      ? 'Look at the old mill by the river'
      : M.s === 1
        ? 'Lead the water back to the wheel'
        : M.s === 2
          ? M.tins.every((q) => q)
            ? 'Take the tins back to the mill'
            : 'Ask for the baking tins ' + M.tins.reduce((a, q) => a + q, 0) + '/5'
          : M.s === 3 && S.act > 3
            ? 'Open the Bakehouse'
            : '';
  },
  boatNext = () => {
    const B = S.boat;
    if (!boatOpen()) return '';
    return B.s === 0
      ? 'Look at the upside-down boat by the river'
      : B.s === 1
        ? 'Catch the floating planks ' + B.got + '/' + BOAT.planks
        : B.s === 2
          ? 'Patch the boat with Sionann'
          : B.s === 3 && S.act > 3
            ? 'Clear the logs in the north of the river'
            : '';
  },
  // who still has a tin, by name. Somebody Luna has not met yet stays a surprise
  tinNames = () => {
    const l = TINWHO.filter(tinsOf),
      met = l.filter((w) =>
        NEWER.includes(w) ? S.met[NEWER.indexOf(w)] : w !== 'turtle' || gladeAt('turtle'),
      );
    return (
      met.map(nameOf).join(', ') +
      (met.length < l.length ? (met.length ? ', and ' : '') + 'somebody you haven’t met yet' : '')
    );
  },
  tinsOf = (w) => S.mill.s === 2 && TINWHO.includes(w) && !S.mill.tins[TINWHO.indexOf(w)];

// --- the models. They never move, except for the boat, the planks and the wisps ---
const rvPut = (n, x, y, turn = 0, wide = 130) => {
    n.p = [x, 0, y];
    n.r[1] = turn;
    n.wide = wide;
    n.on = false;
    world.push(n);
    return n;
  },
  millN = MILL.roofs.map((_, i) => rvPut(mk.bakehouse(i), MILLAT.x, MILLAT.y, 0, 210)),
  shedN = rvPut(mk.boathouse(), BOATAT.x, BOATAT.y, 0, 170),
  wreckN = rvPut(mk.brokenboat(), WRECK.x, WRECK.y, 1.1),
  boatN = BOAT.paint.map((_, i) => rvPut(mk.rowboat(i), 0, 0, 0, 150)),
  rowN = rvPut(mk.marsh(), 0, 0),
  landN = STOPS.map((q) => (q.k === 'boat' ? null : rvPut(mk.landing(), q.x, q.y, q.side < 0 ? Math.PI : 0))),
  jamN = rvPut(mk.logjam(), riverX(BOAT.jam), BOAT.jam, 0, 150),
  plankN = [...Array(BOAT.planks)].map((_, i) => rvPut(mk.driftplank(), 0, 0, i)),
  hogN = rvPut(mk.prizestall(), HOGAT.x, HOGAT.y, -0.16, 150),
  jarN = rvPut(mk.jarstand(), JARAT.x, JARAT.y),
  wispN = [...Array(10)].map((_, i) => rvPut(mk.glowwisp(['#d9ffb0', '#b0fff0', '#ffe6a0'][i % 3]), 0, 0)),
  bram2 = rvPut(mk.bramble(), MILLAT.x + 20, MILLAT.y + 62, -0.1),
  FLOAT = -9; // how low the boat lies

for (const n of boatN) n.s = [1.85, 1.5, 1.7];
for (const n of plankN) n.s = [1.25, 1.25, 1.25];

function riverShow() {
  const M = S.mill,
    B = S.boat;
  millN.forEach((n, i) => {
    n.on = i === M.k;
    n.fix.on = M.s > 3;
    n.fixTiles.on = M.s > 2;
    n.old.on = M.s < 3;
  });
  shedN.on = jarN.on = true;
  {
    // the jar makes room for anything that Luna has built there
    const q = rollClear(GAMES.jar.x, GAMES.jar.y);
    JARAT.x = jarN.p[0] = q.x;
    JARAT.y = jarN.p[2] = q.y;
  }
  shedN.fix.on = B.s > 2;
  shedN.old.on = B.s < 3;
  wreckN.on = B.s < 3;
  boatN.forEach((n, i) => (n.on = B.s > 2 && i === B.k));
  landN.forEach((n, i) => n && ((n.on = true), (n.lamp.on = stopOpen(i))));
  jamN.on = B.s < 4;
  hogN.on = hogOpen();
}

// is this spot taken by one of these places? Grass keeps away from them
const riverTaken = (x, y) =>
  (Math.abs(x - MILLAT.x) < 96 && y > MILLAT.y - 40 && y < MILLAT.y + 84) ||
  (Math.abs(x - BOATAT.x) < 58 && Math.abs(y - BOATAT.y) < 44) ||
  (Math.abs(x - WRECK.x) < 26 && Math.abs(y - WRECK.y) < 34) ||
  (Math.abs(x - HOGAT.x) < 42 && Math.abs(y - HOGAT.y) < 24) ||
  (Math.abs(x - JARAT.x) < 22 && Math.abs(y - JARAT.y) < 20) ||
  STOPS.some((q) => q.k !== 'boat' && Math.abs(x - q.x) < 46 && Math.abs(y - q.y) < 20);

function riverSolids() {
  const box = (x, y, w, d, a = 0) => solids.push({ x, y, a, w, d, R: Math.hypot(w, d) }),
    c = (x, y, r) => solids.push({ x, y, c: r, R: r });
  box(MILLAT.x, MILLAT.y, 62, 38);
  if (S.mill.s > 3) for (const s of [-1, 1]) c(MILLAT.x + s * 66, MILLAT.y + 66, 14);
  box(BOATAT.x, BOATAT.y, 52, 38);
  if (S.boat.s < 3) c(WRECK.x, WRECK.y, 24);
  if (hogOpen()) box(HOGAT.x, HOGAT.y + 2, 33, 14, -0.16);
  c(JARAT.x, JARAT.y, 13);
}

function riverLamps() {
  const l = [];
  if (S.mill.s > 3) l.push([MILLAT.x, 36, MILLAT.y + 54, 230, [1, 0.72, 0.42], 0.55]);
  if (S.boat.s > 2) l.push([BOATAT.x - 6, 46, BOATAT.y + 40, 190, [0.72, 1, 0.82], 0.4]);
  STOPS.forEach((q, i) => {
    if (q.k !== 'boat' && stopOpen(i)) l.push([q.x + q.side * 2, 38, q.y, 150, [0.66, 1, 0.84], 0.34]);
  });
  if (hogOpen()) l.push([HOGAT.x, 46, HOGAT.y + 24, 150, [1, 0.8, 0.5], 0.3]);
  l.push([JARAT.x, 30, JARAT.y + 6, 120, [0.84, 1, 0.76], 0.28]);
  return l;
}

/* ===== The boat ===== */
let ride = null; // from and to: landings, legs: the places still to reach, y, t, say: what Sionann will talk about, drift

const rideBox = el('div', 'reel ride');
rideBox.hidden = true;
{
  const bar = el('div', 'bar2');
  bar.append(pill('Skip the ride', () => endRide(), 'small'));
  rideBox.append(bar);
}
$('hud').append(rideBox);

function startRide(from, to, drift) {
  const B = S.boat;
  if (ride || B.s < 3) return;
  close();
  goal = null;
  queue = [];
  keys = {};
  const open1 = STOPS.map((_, i) => i).filter(stopOpen),
    top = open1[0],
    end = open1[open1.length - 1];
  ride = {
    from,
    to: drift ? from : to,
    y: STOPS[from].y,
    x: STOPS[from].bx,
    legs: drift ? [top, end, from].filter((q, i, l) => q !== (i ? l[i - 1] : from)) : [to],
    t: 0,
    at: 0.9,
    turn: null,
    duck: 0,
    say: drift
      ? [
          ...BOAT.drift,
          ...BOAT.talk[B.talk % BOAT.talk.length],
          ...BOAT.talk[(B.talk + 1) % BOAT.talk.length],
        ]
      : [...BOAT.talk[B.talk % BOAT.talk.length]],
  };
  B.talk += drift ? 2 : 1;
  rideBox.hidden = false;
  $('hud').classList.add('fishing', 'riding');
  sfx.plant(2);
}

function rideTick(dt) {
  const R = ride;
  R.t += dt;
  const goTo = STOPS[R.legs[0]],
    dir = Math.sign(goTo.y - R.y) || 1,
    left = Math.abs(goTo.y - R.y),
    v = 128 * Math.min(1, R.t * 0.7, 0.18 + left / 110);
  R.y += dir * Math.min(left, v * dt);
  const a = STOPS[R.from],
    near = clamp(1 - Math.abs(R.y - a.y) / 90, 0, 1),
    near2 = clamp(1 - left / 90, 0, 1);
  R.x = riverX(R.y) + a.side * 20 * near * near + goTo.side * 20 * near2 * near2;
  const want = Math.atan2(riverX(R.y + dir * 14) - riverX(R.y), dir * 14);
  R.turn ??= want;
  const d = want - R.turn;
  R.turn += Math.atan2(Math.sin(d), Math.cos(d)) * Math.min(1, dt * 1.6);
  // everybody ducks for the bridges
  const k = Math.max(0, ...FORDS.map((f) => 1 - Math.abs(f.y - R.y) / 62));
  if (k > 0.05 && R.duck < 0.05 && left > 60) {
    say('Sionann: ' + pick(BOAT.duck));
    msgT = 2.4;
    R.at = Math.max(R.at, R.t + 2.6);
  }
  R.duck = clamp(k * 1.9, 0, 1);
  S.x = R.x;
  S.y = R.y;
  if (R.t > R.at && R.say.length && left > 50) {
    const s = R.say.shift();
    say('Sionann: ' + s);
    msgT = Math.max(4, s.length * 0.055);
    R.at = R.t + msgT + 0.5;
    sfx.talk(CAST.marsh.p);
  }
  if (Math.random() < dt * 14)
    sparkle(R.x - Math.sin(R.turn) * 40 + rnd(-10, 10), 2, R.y - Math.cos(R.turn) * 40, '#b8f2f4', 2, 0.6);
  if (left < 1.5) {
    R.from = R.legs.shift();
    R.t = 0.4;
    R.at = 1.4;
    if (!R.legs.length) endRide();
  }
}

function endRide() {
  if (!ride) return;
  const to = ride.to,
    B = S.boat;
  ride = null;
  B.at = to;
  B.n++;
  rideBox.hidden = true;
  $('hud').classList.remove('fishing', 'riding');
  S.x = STOPS[to].door.x;
  S.y = STOPS[to].door.y;
  pushOut(S);
  trail = [];
  riverBoat(0);
  if (spotOf('marsh')) settleNode(spotOf('marsh'));
  let line = '';
  if (B.night < phaseNo()) {
    B.night = phaseNo();
    line = befriend(3, 1);
  }
  say(STOPS[to].n + '.' + line);
  msgT = 3;
  hudKey = '';
  save(true);
}

// puts the boat, and whoever is in it, where they belong
function riverBoat(dt) {
  const n = boatN[S.boat.k],
    q = STOPS[S.boat.at],
    sc = fest?.kind === 'launch';
  if (!n.on) {
    rowN.on = false;
    return;
  }
  n.go = ride ? 1 : 0;
  if (ride) {
    n.p = [ride.x, FLOAT, ride.y];
    n.r[1] = ride.turn || 0;
  } else {
    const u = sc ? clamp((fest.t - 1) / 4, 0, 1) : 1;
    n.p = [q.bx + (1 - u) * 70, FLOAT + (1 - u) * 9, q.y];
    n.r[1] = q.side > 0 ? 0.1 : Math.PI - 0.1;
  }
  idle.rowboat(n, T);
  rowN.on = !!ride;
  if (!ride) return;
  crew.marsh.on = false;
  const c = Math.cos(ride.turn),
    s = Math.sin(ride.turn),
    d = 1 - ride.duck * 0.62,
    // side by side, more or less, so that nobody hides behind anybody
    sit = (o, z, y, across) => {
      o.p = [ride.x + s * z + c * across, FLOAT + y + n.rock.p[1] * 1.5, ride.y + c * z - s * across];
    };
  idle.marsh(rowN, T);
  sit(rowN, -22, 7, -11);
  rowN.r[1] = ride.turn;
  rowN.s = [0.84 + 0.1 * ride.duck, 0.84 * d, 0.84];
  sit(luna, 20, 6, 12);
  luna.r = [0, ride.turn + Math.sin(T * 0.5) * 0.35, n.rock.r[2]];
  luna.s = [0.8 + 0.1 * ride.duck, 0.8 * d, 0.8];
}

// --- planks that float past ---
const PLANKY = [-560, 1800, 44], // from, how far, how fast
  plankAt = (i) => {
    const y = PLANKY[0] + ((T * PLANKY[2] + (i * PLANKY[1]) / BOAT.planks) % PLANKY[1]);
    return { x: riverX(y) + Math.sin(T * 0.6 + i * 2) * 24, y };
  };
let plankGone = [];

function plankTake(i) {
  const B = S.boat;
  if (B.s !== 1) return;
  const q = plankAt(i);
  plankGone.push(i);
  B.got++;
  sparkle(q.x, 8, q.y, '#b8f2f4', 40, 1.2);
  sfx.land();
  hop = 1;
  if (B.got >= BOAT.planks) {
    B.s = 2;
    say('Sionann: ' + BOAT.got);
    msgT = 8;
    sfx.hybrid();
    refresh();
  } else {
    say('A good, wet plank! ' + (BOAT.planks - B.got) + ' to go.');
    msgT = 3;
  }
  hudKey = '';
  save();
}

/* ===== Every frame ===== */
function riverDraw(dt) {
  const B = S.boat,
    near = (q, r = 1500) => Math.hypot(cam.x - q.x, cam.y - q.y) < r,
    n = millN[S.mill.k];
  if (near(MILLAT)) {
    n.spin = S.mill.s > 1 ? undefined : Math.sin(T * 0.7) * 0.03;
    idle.bakehouse(n, T);
  }
  if (near(BOATAT)) idle.boathouse(shedN, T);
  if (near(JARAT)) idle.jarstand(jarN, T);
  if (hogN.on && near(HOGAT)) {
    const d = Math.hypot(S.x - HOGAT.x, S.y - HOGAT.y);
    hogN.awake = (hogN.awake || 0) + ((d < 70 ? 1 : 0) - (hogN.awake || 0)) * Math.min(1, dt * 3);
    idle.prizestall(hogN, T);
  }
  riverBoat(dt);
  plankN.forEach((m, i) => {
    m.on = B.s === 1 && !plankGone.includes(i);
    if (!m.on) return;
    const q = plankAt(i);
    m.p = [q.x, -5 + Math.sin(T * 2 + i) * 1.2, q.y];
    m.r[1] = Math.sin(T * 0.3 + i * 2) * 0.9;
    m.r[2] = Math.sin(T * 1.6 + i) * 0.07;
    if (!fogged(q.x, q.y)) spr(q.x, 6, q.y, 60, 1, 0.85, 0.5, 0.2 + 0.1 * Math.sin(T * 3 + i));
  });
  // Bramble is at the Bakehouse whenever his stall is out of sight, so that there is only ever one of him
  const o = gladeAt('bakery');
  bram2.on =
    fest?.kind === 'mill' ||
    (!fest && S.mill.s > 3 && !!o && Math.hypot(o.x - MILLAT.x, o.y - MILLAT.y) > 900 && near(MILLAT, 900));
  if (bram2.on) idle.bramble(bram2, T);
  wispDraw();
}

/* ===== Where Luna can press E ===== */
function riverSites() {
  const l = [],
    B = S.boat;
  l.push(['mill', { x: MILLAT.x - (S.mill.s > 3 ? 30 : 0), y: MILLAT.y + (S.mill.s > 3 ? 92 : 58) }]);
  l.push(['boatyard', B.s < 3 ? { x: WRECK.x - 10, y: WRECK.y + 36 } : STOPS[1].door]);
  STOPS.forEach((q, i) => q.k !== 'boat' && stopOpen(i) && l.push(['landing', q.door, i]));
  if (B.s === 1)
    for (let i = 0; i < BOAT.planks; i++) {
      if (plankGone.includes(i)) continue;
      const q = plankAt(i),
        x = riverX(q.y);
      if (Math.abs(q.y - S.y) < 60 && Math.abs(x - S.x) < 130) l.push(['plank', { x: S.x, y: q.y }, i]);
    }
  if (B.s === 3 && S.act > 3)
    l.push(['jam', { x: riverX(BOAT.jam) + (S.x < riverX(BOAT.jam) ? -84 : 84), y: BOAT.jam + 8 }]);
  if (hogOpen()) l.push(['prizestall', { x: HOGAT.x - 4, y: HOGAT.y + 36 }]);
  if (!jarGame) l.push(['jarstand', { x: JARAT.x, y: JARAT.y + 32 }]);
  return l;
}

function riverHit(big) {
  big(MILLAT.x, 6, 96, MILLAT.y + 20, 52, { k: 'mill' });
  if (bram2.on) big(bram2.p[0], 4, 80, bram2.p[2], 30, { k: 'mill' });
  S.boat.s < 3
    ? big(WRECK.x, 2, 30, WRECK.y, 32, { k: 'boatyard' })
    : big(BOATAT.x, 6, 80, BOATAT.y + 16, 46, { k: 'boatyard' });
  STOPS.forEach((q, i) => q.k !== 'boat' && stopOpen(i) && big(q.x, 2, 44, q.y, 34, { k: 'landing', z: i }));
  if (S.boat.s === 1)
    plankN.forEach(
      (n, i) =>
        n.on &&
        Math.hypot(n.p[0] - S.x, n.p[2] - S.y) < 130 &&
        big(n.p[0], -4, 10, n.p[2], 30, { k: 'plank', z: i }),
    );
  if (S.boat.s === 3 && S.act > 3) big(jamN.p[0], 2, 30, jamN.p[2], 46, { k: 'jam' });
  if (hogOpen()) big(HOGAT.x, 4, 84, HOGAT.y, 36, { k: 'prizestall' });
  big(JARAT.x, 4, 48, JARAT.y, 20, { k: 'jarstand' });
}

function riverNames(names) {
  if (millOpen() || S.mill.s)
    names.mill = [
      (S.mill.s > 3 ? 'The Bakehouse' : S.mill.s ? 'The old mill' : 'A sleeping mill') +
        (millNext() ? '  !' : ''),
      MILLAT.x,
      132,
      MILLAT.y,
    ];
  if (S.boat.s > 2) names.boatyard = ['The Boathouse', BOATAT.x, 104, BOATAT.y];
  else if (boatOpen())
    names.boatyard = [
      (S.boat.s ? 'The Drowsy Duck' : 'Upside-down boat') + (boatNext() ? '  !' : ''),
      WRECK.x,
      46,
      WRECK.y,
    ];
  STOPS.forEach((q, i) => {
    if (q.k !== 'boat' && stopOpen(i)) names['landing' + i] = [q.n, q.x, 66, q.y];
  });
  if (S.boat.s === 3 && S.act > 3) names.jam = ['Log jam  !', jamN.p[0], 44, jamN.p[2]];
  if (hogOpen()) names.prizestall = ['Button’s prizes' + (S.play.seen ? '' : '  !'), HOGAT.x, 104, HOGAT.y];
  if (Math.hypot(S.x - JARAT.x, S.y - JARAT.y) < 300 && !jarGame)
    names.jarstand = ['Glow jar', JARAT.x, 66, JARAT.y];
}

// for the Task Board, and the blue arrow
function riverList() {
  const L = [],
    M = S.mill;
  if (boatNext())
    L.push({
      id: 'boat',
      pic: S.boat.s > 2 ? 'logjam' : S.boat.s ? 'boatpaint0' : 'brokenboat',
      n: S.boat.s ? 'The Drowsy Duck' : 'An upside-down boat',
      d: boatNext(),
      at:
        S.boat.s === 1
          ? plankN.filter((n) => n.on && !fogged(n.p[0], n.p[2])).map((n) => ['Plank', n.p[0], n.p[2]])
          : S.boat.s === 3
            ? [['Log jam', jamN.p[0], jamN.p[2]]]
            : [['Upside-down boat', WRECK.x, WRECK.y]],
    });
  if (millNext()) {
    const left = M.s === 2 ? TINWHO.filter((w) => tinsOf(w)) : [];
    L.push({
      id: 'mill',
      pic: M.s === 2 ? 'bakingtin' : 'bakeold',
      n: M.s ? 'Gran’s old mill' : 'A sleeping mill',
      d: millNext() + (left.length ? '. Still with ' + tinNames() : ''),
      at: left.length ? left.map(whoAt).filter((q) => q) : [['The old mill', MILLAT.x, MILLAT.y + 50]],
    });
  }
  return L;
}

/* ===== The pages ===== */
const rvCard = (title) => {
    const b = $('shop'),
      bar = el('div', 'bar2');
    if (title) b.append(el('h2', 'jh', title));
    return {
      bar,
      line: (t) => b.append(el('p', 'bram', t)),
      note: (t) => b.append(el('p', 'sub', t)),
      asks: (q) => {
        b.append(need('dust', 'Glow Dust', S.dust, q.dust));
        for (const [c, n] of q.crops) b.append(need('crop' + c, CROPS[c].n, S.basket[c], n));
        const kept = canMarket(q) && savedFor({ crops: q.crops, dust: q.dust });
        if (kept)
          b.append(el('p', 'sub', 'You also need some of these for ' + kept.n + '’s festival favour.'));
      },
      go: (t, f, ok = true) => {
        const p = pill(t, f, 'small gold');
        p.disabled = !ok;
        bar.append(p);
      },
      end: () => {
        bar.append(pill('Goodbye', close, 'small'));
        b.append(bar);
      },
    };
  },
  // pictures to choose between: a roof, or the colour of the boat
  chooser = (b, title, list, pic, now, set1) => {
    b.append(el('h3', 'lkh', title));
    const g = el('div', 'shades');
    list.forEach((n, i) => {
      const p = el('button', 'shade' + (now === i ? ' on' : ''));
      p.type = 'button';
      p.setAttribute('aria-pressed', now === i);
      p.append(icon(pic + i), el('b', '', n));
      p.onclick = () => {
        set1(i);
        riverShow();
        bell(note(6 + i * 2), 0.14, 0);
        save();
        panel(open);
      };
      g.append(p);
    });
    b.append(g);
  };

function millPage(b) {
  const M = S.mill,
    c = rvCard(M.s > 3 ? 'The Bakehouse' : M.s ? 'Gran’s old mill' : 'A sleeping mill'),
    roof = () => chooser(b, 'The roof', MILL.roofs, 'millroof', M.k, (i) => (M.k = i)),
    pay = (q, f) => () => {
      if (!canMarket(q)) return;
      payMarket(q);
      f();
      hudKey = '';
      refresh();
      save(true);
    };
  if (!millOpen()) c.line(MILL.early);
  else if (M.s === 0) {
    c.line('Bramble: ' + MILL.hi);
    c.asks(MILL.cost);
    c.go(
      'Let’s wake it up',
      pay(MILL.cost, () => {
        M.s = 1;
        follow1('mill');
        startPipes();
      }),
      canMarket(MILL.cost),
    );
  } else if (M.s === 1) {
    c.line(MILL.water);
    c.go('Turn the stones', startPipes);
  } else if (M.s === 2) {
    if (!M.tins.every((q) => q)) {
      c.line('Bramble: ' + MILL.tins);
      c.note('Still to ask: ' + tinNames() + '.');
    } else {
      c.line('Bramble: ' + MILL.ready);
      roof();
      c.asks(MILL.roof);
      c.go(
        'Mend the roof',
        pay(MILL.roof, () => {
          M.s = 3;
          follow1('');
          befriend(5, 3);
          sfx.big();
          sparkle(MILLAT.x, 90, MILLAT.y + 20, millRoofs[M.k][0], 90, 2);
          close();
          say('The mill has a roof again! You can see it from the other side of the river.');
          msgT = 5;
        }),
        canMarket(MILL.roof),
      );
    }
  } else if (M.s === 3) {
    c.line('Bramble: ' + (S.act > 3 ? MILL.opens : MILL.later));
    if (S.act > 3) {
      c.asks(MILL.open);
      c.go(
        'Open the doors',
        pay(MILL.open, () => startPlates(true)),
        canMarket(MILL.open),
      );
    } else roof();
  } else {
    c.line('Bramble: ' + MILL.open4[phaseNo() % MILL.open4.length]);
    c.note(
      M.night < phaseNo()
        ? 'The first supper you serve each night earns 25 Moon Coins, and a Star Ticket.'
        : 'You have been paid for tonight, but there is always another table.',
    );
    c.go('Serve supper', () => startPlates(false));
    c.bar.append(pill('Talk to Bramble', () => panel('bram'), 'small'));
    roof();
  }
  c.end();
}

// Sionann's page, at the boathouse and at every landing
let landAt = 1;

function boatPage(b) {
  const B = S.boat;
  if (B.s > 2) return ridePage(b);
  const c = rvCard(B.s ? 'The Drowsy Duck' : 'An upside-down boat');
  if (!boatOpen()) c.line(BOAT.early);
  else if (B.s === 0) {
    c.line('Sionann: ' + BOAT.hi);
    c.go('Let’s catch some planks', () => {
      B.s = 1;
      plankGone = [];
      follow1('boat');
      sfx.chime();
      refresh();
      save(true);
      close();
      say('Sionann: ' + BOAT.plank);
      msgT = 8;
    });
  } else if (B.s === 1) c.line('Sionann: ' + BOAT.plank);
  else {
    c.line('Sionann: ' + BOAT.patch);
    c.asks(BOAT.cost);
    c.go('Patch the boat', startHull, canMarket(BOAT.cost));
  }
  c.end();
}

function ridePage(b) {
  const B = S.boat,
    at1 = open === 'landing' ? landAt : 1,
    c = rvCard(STOPS[at1].n);
  B.at = at1;
  c.line('Sionann: ' + (B.s === 3 && S.act > 3 ? BOAT.jammed : BOAT.afloat));
  const d = el('div', 'stops');
  STOPS.forEach((q, i) => {
    if (i === at1) return;
    const on = stopOpen(i),
      p = pill(
        on ? q.n : q.mill ? 'Opens with the Bakehouse' : 'Beyond the logs',
        () => startRide(at1, i),
        'small' + (on ? ' gold' : ''),
      );
    p.disabled = !on;
    d.append(p);
  });
  b.append(d);
  c.bar.append(pill('Just drift for a while', () => startRide(at1, at1, true), 'small'));
  if (at1 === 1) chooser(b, 'Her paint', BOAT.paint, 'boatpaint', B.k, (i) => (B.k = i));
  c.end();
}

function jamPage() {
  const c = rvCard('The log jam');
  c.line('Sionann: ' + BOAT.jammed);
  c.go('Ask the logs nicely', startJam);
  c.end();
}

// --- asking a neighbour for a baking tin ---
function tinTake(w) {
  const M = S.mill;
  if (!tinsOf(w)) return;
  M.tins[TINWHO.indexOf(w)] = 1;
  hudKey = '';
  sfx.jingle();
  if (M.tins.every((q) => q)) follow1('mill');
  save();
}

/* ===== The channel: turn the stones until the water reaches the wheel =====
   each tile joins two of its sides: a: 0 straight, 1 bend. r: quarter turns. Sides: 0 up, 1 right, 2 down, 3 left */
const PIPE = [
    [0, 2],
    [0, 1],
  ],
  pipeSides = (q) => PIPE[q.a].map((s) => (s + q.r) % 4);

function startPipes() {
  const [W, H] = MILL.grid,
    at1 = (x, y) => y * W + x;
  // a winding way across, drawn first, so that there is always an answer
  let way;
  for (let tries = 0; tries < 400; tries++) {
    let x = 0,
      y = (Math.random() * H) | 0;
    const seen = new Set([at1(x, y)]);
    way = [[x, y]];
    const goal1 = [W - 1, H - 1];
    while (x !== goal1[0] || y !== goal1[1]) {
      const n = [
        [x + 1, y],
        [x, y + 1],
        [x, y - 1],
        [x - 1, y],
      ].filter(([a, b]) => a >= 0 && b >= 0 && a < W && b < H && !seen.has(at1(a, b)));
      if (!n.length) break;
      [x, y] = pick(n);
      seen.add(at1(x, y));
      way.push([x, y]);
    }
    if (x === goal1[0] && y === goal1[1] && way.length > 8 && way.length < 15) break;
    way = null;
  }
  way ||= [0, 1, 2, 3, 4].map((x) => [x, 3]);
  const l = Array.from({ length: W * H }, () => ({
    a: Math.random() < 0.4 ? 0 : 1,
    r: (Math.random() * 4) | 0,
  }));
  way.forEach(([x, y], i) => {
    const side = ([a, b]) => (b < y ? 0 : a > x ? 1 : b > y ? 2 : 3),
      s = i ? side(way[i - 1]) : 3,
      e = i < way.length - 1 ? side(way[i + 1]) : 1,
      q = l[at1(x, y)];
    q.a = (s + 2) % 4 === e ? 0 : 1;
  });
  miniOpen({ k: 'pipes', l, in: way[0][1], wet: [] });
  if (pipeFlow(mini).done) {
    mini.l[at1(...way[0])].r++; // never already finished
    pipePaint(mini);
  }
}

// follows the water from the river
function pipeFlow(M) {
  const [W, H] = MILL.grid,
    wet = [];
  let x = 0,
    y = M.in,
    from = 3;
  for (let i = 0; i < W * H; i++) {
    const q = M.l[y * W + x],
      s = pipeSides(q);
    if (!s.includes(from) || wet.includes(y * W + x)) return { wet };
    wet.push(y * W + x);
    const to = s[0] === from ? s[1] : s[0];
    if (to === 1 && x === W - 1 && y === H - 1) return { wet, done: true };
    x += [0, 1, 0, -1][to];
    y += [-1, 0, 1, 0][to];
    if (x < 0 || y < 0 || x >= W || y >= H) return { wet };
    from = (to + 2) % 4;
  }
  return { wet };
}

function pipesCard(M, b) {
  const [W] = MILL.grid,
    d = el('div', 'pipes');
  b.append(el('h2', 'jh', 'The old channel'), el('p', 'sub', MILL.water));
  d.style.setProperty('--n', W);
  M.b = M.l.map((q, i) => {
    const p = el('button');
    p.type = 'button';
    p.innerHTML =
      '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="' +
      (q.a ? 'M20 0V12Q20 20 28 20H40' : 'M20 0V40') +
      '"/></svg>';
    p.onclick = () => {
      if (M.won) return;
      q.r++;
      pluck(note(5 + (i % 5)), 0.1);
      pipePaint(M);
    };
    d.append(p);
    return p;
  });
  const box = el('div', 'pipebox'),
    a = el('i', 'in', ''),
    z = el('i', 'out', '');
  a.style.top = ((M.in + 0.5) / MILL.grid[1]) * 100 + '%';
  z.style.top = ((MILL.grid[1] - 0.5) / MILL.grid[1]) * 100 + '%';
  box.append(a, d, z);
  b.append(box, M.say);
  pipePaint(M);
}

function pipePaint(M) {
  const f = pipeFlow(M);
  if (!M.b) return;
  M.b.forEach((p, i) => {
    const on = f.wet.includes(i);
    p.classList.toggle('on', on);
    p.firstChild.style.transform = 'rotate(' + M.l[i].r * 90 + 'deg)';
    p.setAttribute('aria-label', 'Stone ' + (i + 1) + (on ? ', wet' : ', dry'));
  });
  M.say.textContent = f.done
    ? 'Here it comes!'
    : 'The water has reached ' + f.wet.length + (f.wet.length === 1 ? ' stone.' : ' stones.');
  if (f.done && !M.won) {
    M.won = 1.4;
    sfx.hybrid();
  }
}

function pipesTick(M, dt) {
  if (!M.won || (M.won -= dt) > 0) return;
  miniEnd();
  close();
  if (S.mill.s !== 1) return;
  S.mill.s = 2;
  hudKey = '';
  follow1('mill');
  refresh();
  save(true);
  sparkle(MILLAT.x - 76, 20, MILLAT.y, '#b8f2f4', 80, 1.8);
  befriend(5, 2);
  say('Bramble: ' + MILL.turned);
  msgT = 9;
  sfx.talk(CAST.bram.p);
}

/* ===== Patching the boat: which plank fits the gap? ===== */
const GAPS = [
  'M10 30L90 22L84 74L16 78Z',
  'M12 40Q50 4 88 40L80 76H20Z',
  'M14 24H62L90 52L60 78H14L34 50Z',
  'M20 18H80L66 50L84 80H16L36 50Z',
  'M12 52L34 20H66L88 52L66 80H34Z',
  'M14 30Q50 62 86 30V74H14Z',
  'M16 20L88 40L74 80L30 70Z',
];

function startHull() {
  const order = GAPS.map((_, i) => i).sort(() => Math.random() - 0.5);
  miniOpen({ k: 'hull', order, at: 0, off: 0 });
}

function hullCard(M, b) {
  b.append(
    el('h2', 'jh', 'Patching the boat'),
    el('p', 'sub', 'Which plank fits the gap? They may have been turned around.'),
  );
  M.top = el('div', 'gap');
  M.row = el('div', 'planks');
  b.append(M.top, M.row, M.say);
  hullNext(M);
}

function hullNext(M) {
  const k = M.order[M.at],
    svg = (i, turn = 0) =>
      '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="' +
      GAPS[i] +
      '" transform="rotate(' +
      turn +
      ' 50 50)"/></svg>',
    opts = [
      k,
      ...GAPS.map((_, i) => i)
        .filter((i) => i !== k)
        .sort(() => Math.random() - 0.5)
        .slice(0, 3),
    ].sort(() => Math.random() - 0.5);
  M.top.innerHTML = svg(k);
  M.row.innerHTML = '';
  M.say.textContent = 'Gap ' + (M.at + 1) + ' of ' + BOAT.planks + '.';
  opts.forEach((i, n) => {
    const p = el('button');
    p.type = 'button';
    p.innerHTML = svg(i, [90, 180, 270, 45, 135][(Math.random() * 5) | 0]);
    p.setAttribute('aria-label', 'Plank ' + (n + 1));
    p.onclick = () => {
      if (M.won || M.hold > 0) return;
      if (i !== k) {
        p.disabled = true;
        sfx.no();
        M.say.textContent = pick([
          'That one is a bit too proud at the corner.',
          'Nearly! Not nearly enough, though.',
          'It fits, if you don’t mind getting wet.',
        ]);
        return;
      }
      M.top.classList.add('full');
      pluck(note(6 + M.at * 2), 0.18);
      sfx.land();
      M.at++;
      M.say.textContent = 'Tap, tap, tap. It fits!';
      if (M.at >= BOAT.planks) M.won = 1.2;
      else M.hold = 0.8;
    };
    M.row.append(p);
  });
}

function hullTick(M, dt) {
  if (M.hold > 0 && (M.hold -= dt) <= 0) {
    M.top.classList.remove('full');
    hullNext(M);
  }
  if (!M.won || (M.won -= dt) > 0) return;
  miniEnd();
  close();
  if (S.boat.s !== 2 || !canMarket(BOAT.cost)) return;
  payMarket(BOAT.cost);
  S.boat.s = 3;
  S.boat.at = 1;
  hudKey = '';
  follow1('');
  befriend(3, 4);
  refresh();
  save(true);
  startScene('launch', { x: BOATAT.x - 20, y: BOATAT.y + 28 }, BOAT.first, 33, 0);
}

/* ===== The log jam: lift away a log with nothing on top of it ===== */
function startJam() {
  const l = [];
  for (let i = 0; i < 9; i++) {
    const a = rnd(-0.75, 0.75) + (i % 3 === 2 ? 1.2 : 0),
      r = rnd(30, 44),
      x = 50 + rnd(-16, 16),
      y = 50 + rnd(-24, 24);
    l.push(
      [x - Math.cos(a) * r, y - Math.sin(a) * r, x + Math.cos(a) * r, y + Math.sin(a) * r].map((v) =>
        clamp(v, 5, 95),
      ),
    );
  }
  miniOpen({ k: 'jam', l, out: l.map(() => 0) });
}

const crossed = ([a, b, c, d], [e, f, g, h]) => {
    const s = (x1, y1, x2, y2, x, y) => Math.sign((x2 - x1) * (y - y1) - (y2 - y1) * (x - x1));
    return s(a, b, c, d, e, f) !== s(a, b, c, d, g, h) && s(e, f, g, h, a, b) !== s(e, f, g, h, c, d);
  },
  jamFree = (M, i) => !M.l.some((q, j) => j > i && !M.out[j] && crossed(M.l[i], q));

function jamCard(M, b) {
  b.append(el('h2', 'jh', 'The log jam'), el('p', 'sub', BOAT.logs));
  const d = el('div', 'logs'),
    NS = 'http://www.w3.org/2000/svg',
    g = document.createElementNS(NS, 'svg');
  g.setAttribute('viewBox', '0 0 100 100');
  M.g = M.l.map((q, i) => {
    const h = document.createElementNS(NS, 'g');
    for (const c of ['edge', 'body', 'line']) {
      const l = document.createElementNS(NS, 'line');
      l.setAttribute('class', c);
      ['x1', 'y1', 'x2', 'y2'].forEach((k, j) => l.setAttribute(k, q[j]));
      h.append(l);
    }
    h.setAttribute('tabindex', '0');
    h.setAttribute('role', 'button');
    h.setAttribute('aria-label', 'Log ' + (i + 1));
    h.onclick = () => jamPull(M, i);
    h.onkeydown = (e) => {
      if (e.code === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        jamPull(M, i);
      }
    };
    g.append(h);
    return h;
  });
  d.append(g);
  M.say.textContent = '9 logs to go.';
  b.append(d, M.say);
}

function jamPull(M, i) {
  if (M.won || M.out[i]) return;
  if (!jamFree(M, i)) {
    sfx.no();
    M.g[i].classList.remove('no');
    void M.g[i].getBoundingClientRect(); // starts the wobble again
    M.g[i].classList.add('no');
    M.say.textContent = 'Something is still lying on top of that one.';
    return;
  }
  M.out[i] = 1;
  M.g[i].classList.add('gone');
  sfx.land();
  const left = M.out.filter((q) => !q).length;
  M.say.textContent = left ? 'Off it floats. ' + left + ' to go.' : 'There they go!';
  if (!left) M.won = 1.2;
}

function jamTick(M, dt) {
  if (!M.won || (M.won -= dt) > 0) return;
  miniEnd();
  close();
  if (S.boat.s !== 3) return;
  S.boat.s = 4;
  hudKey = '';
  follow1('');
  earn(BOAT.gift);
  befriend(3, 5);
  sfx.big();
  sparkle(jamN.p[0], 20, jamN.p[2], '#b8f2f4', 120, 2);
  refresh();
  save(true);
  say('Sionann: ' + BOAT.free + ' +' + BOAT.gift + ' Glow Dust.');
  msgT = 9;
}

/* ===== Carrying the plates: remember what everybody asked for ===== */
const PLATES = [
    ['treat_tart', 'the tart'],
    ['treat_bun', 'the bun'],
    ['treat_pie', 'the pie'],
    ['treat_moontart', 'the Full-Moon Tart'],
    ['bakingtin', 'the sponge'],
  ],
  plateRounds = [3, 4, 5];

function startPlates(first) {
  miniOpen({ k: 'plates', first, round: 0, miss: 0 });
}

function platesCard(M, b) {
  b.append(el('h2', 'jh', 'Supper at the Bakehouse'));
  M.top = el('div', 'guest');
  M.cv = el('canvas');
  M.cv.width = M.cv.height = 200;
  M.cv.setAttribute('aria-hidden', 'true');
  M.want = el('div', 'want');
  M.top.append(M.cv, M.want);
  M.row = el('div', 'plates');
  M.b = PLATES.map(([k, n], i) => {
    const p = el('button');
    p.type = 'button';
    p.append(icon(k));
    p.setAttribute('aria-label', n);
    p.onclick = () => plateGive(M, i);
    M.row.append(p);
    return p;
  });
  b.append(M.top, M.say, M.row);
  platesNext(M);
}

function platesNext(M) {
  const n = plateRounds[M.round],
    who = ['owl', 'cat', 'fly', 'marsh', 'silk'].sort(() => Math.random() - 0.5).slice(0, n);
  M.l = who.map((w) => ({ w, k: (Math.random() * PLATES.length) | 0 }));
  M.show = 0;
  M.t = 0;
  M.ask = null;
  plateFace(M);
}

function plateFace(M) {
  const q = M.ask ? M.ask[0] : M.l[M.show];
  M.want.innerHTML = '';
  if (!M.ask) M.want.append(icon(PLATES[q.k][0]));
  else M.want.textContent = '?';
  M.b.forEach((p) => (p.disabled = !M.ask));
  M.say.textContent = M.ask
    ? 'What did ' + CAST[q.w].n + ' ask for?'
    : CAST[q.w].n +
      ' would like ' +
      PLATES[q.k][1] +
      ', please. (' +
      (M.show + 1) +
      ' of ' +
      M.l.length +
      ')';
  sfx.talk(CAST[q.w].p);
}

function plateGive(M, i) {
  if (!M.ask || M.won || M.hold > 0) return;
  const q = M.ask[0];
  if (q.k !== i) {
    M.miss++;
    sfx.no();
    M.b[i].disabled = true;
    M.say.textContent = CAST[q.w].n + ' looks at ' + PLATES[i][1] + ', and then at you. Not that one!';
    return;
  }
  M.want.innerHTML = '';
  M.want.append(icon(PLATES[i][0]));
  sfx.chime();
  M.say.textContent = pick(['Yes! Thank you!', 'Exactly that!', 'How did you remember?', 'Lovely!']);
  M.ask.shift();
  M.hold = 0.8;
}

function platesTick(M, dt) {
  const q = M.ask ? M.ask[0] : M.l[M.show];
  if (q) portrait(M.cv, q.w, M.hold > 0 ? 'wow' : 'happy', !M.ask && M.t < 1);
  if (M.won) {
    if ((M.won -= dt) <= 0) platesWon(M);
    return;
  }
  if (M.hold > 0) {
    if ((M.hold -= dt) > 0) return;
    if (M.ask.length) return plateFace(M);
    M.round++;
    if (M.round >= plateRounds.length) {
      M.won = 0.6;
      M.say.textContent = 'Everybody has been served!';
    } else platesNext(M);
    return;
  }
  if (!M.ask && (M.t += dt) > 2) {
    M.t = 0;
    if (++M.show >= M.l.length) M.ask = [...M.l].sort(() => Math.random() - 0.5);
    plateFace(M);
  }
}

function platesWon(M) {
  const q = S.mill;
  miniEnd();
  if (M.first) {
    close();
    if (q.s !== 3) return;
    q.s = 4;
    follow1('');
    earn(MILL.gift);
    befriend(5, 6);
    refresh();
    hudKey = '';
    save(true);
    startScene('mill', { x: MILLAT.x + 4, y: MILLAT.y + 84 }, MILL.arrive, 48, 10);
    return;
  }
  const first = q.night < phaseNo();
  q.night = phaseNo();
  const coins = first ? 25 : 5;
  S.coins += coins;
  if (first) S.play.tix++;
  let line = '';
  if (first) line = befriend(5, 1);
  sfx.hybrid();
  save();
  close();
  say(
    (M.miss ? 'Everybody has been served! ' : 'Not one mistake! ') +
      '+' +
      coins +
      ' Moon Coins' +
      (first ? ', +1 Star Ticket.' : '.') +
      line,
  );
  msgT = 6;
}

/* ===== Star Tickets ===== */
// a game has been played. i: which one, n: how many tickets it was worth
function paysOut(i, n) {
  const P1 = S.play;
  if (P1.night !== phaseNo()) {
    P1.night = phaseNo();
    P1.n = [0, 0, 0];
  }
  if (n < 1) return '';
  if (P1.n[i] >= GAMES.paid) return ' No more tickets for this tonight, but it was fun.';
  P1.n[i]++;
  P1.tix += n;
  return ' +' + n + (n > 1 ? ' Star Tickets!' : ' Star Ticket!');
}

function prizePage(b) {
  const P1 = S.play,
    c = rvCard('Button’s prizes');
  c.line(!P1.tix && !P1.got.length ? GAMES.none : GAMES.hog[phaseNo() % GAMES.hog.length]);
  if (!P1.seen) {
    P1.seen = 1;
    hudKey = '';
    save(true);
  }
  c.note(
    'You have ' +
      P1.tix +
      (P1.tix === 1 ? ' Star Ticket.' : ' Star Tickets.') +
      ' Each game pays out ' +
      GAMES.paid +
      ' times a night.',
  );
  for (const q of PRIZES) {
    const p = pill(
      q.c + ' tickets',
      () => {
        if (P1.tix < q.c) return;
        P1.tix -= q.c;
        if (!P1.got.includes(q.k)) P1.got.push(q.k);
        S.store[q.k] = (S.store[q.k] || 0) + 1;
        sfx.hybrid();
        save();
        panel('prizestall');
        say(KIND[q.k].n + '! It is waiting in Build Mode, under Finds.');
        msgT = 5;
      },
      'small gold',
    );
    p.disabled = P1.tix < q.c;
    b.append(
      row(
        q.k,
        KIND[q.k].n,
        P1.got.includes(q.k)
          ? 'You have this one. You can have another.'
          : 'You won’t find this anywhere else',
        p,
      ),
    );
  }
  c.note(
    [
      P1.skip && 'Best skip: ' + P1.skip,
      P1.jar && 'Most wisps: ' + P1.jar,
      P1.tag && 'Fastest tag: ' + P1.tag + ' seconds',
    ]
      .filter((q) => q)
      .join('. ') || 'No records yet.',
  );
  c.end();
}

/* ===== Skipping stones on the Mirror Pond: a good angle, and then a good throw ===== */
function startSkip() {
  miniOpen({ k: 'skip', s: 0, t: 0, a: 0, p: 0, l: [] });
}

function skipCard(M, b, bar) {
  b.append(
    el('h2', 'jh', 'Skipping stones'),
    el('p', 'sub', 'Stop the stone when it is nearly flat. Then stop the light in the golden part.'),
  );
  M.cv = el('canvas', 'starsky');
  M.cv.width = 640;
  M.cv.height = 330;
  M.cv.onclick = () => skipTap(M);
  b.append(M.cv, M.say);
  M.go = pill('Now!', () => skipTap(M), 'small gold');
  bar.append(M.go);
  M.say.textContent = 'How flat will you hold it?';
}

function skipTap(M) {
  if (M.s === 0) {
    M.a = Math.abs(Math.sin(M.t * 1.9)); // 0 is flat
    M.s = 1;
    M.t = 0;
    M.say.textContent = 'And how hard will you throw?';
    pluck(note(7), 0.14);
  } else if (M.s === 1) {
    M.p = Math.abs(((M.t * 0.9) % 2) - 1); // 1 at the far end
    const good = 1 - Math.min(1, Math.abs(M.p - 0.76) / 0.3),
      n = Math.max(1, Math.round((1 - M.a) ** 2.8 * 5 + good ** 1.5 * 6));
    M.n = n;
    M.s = 2;
    M.t = 0;
    M.at = 0;
    M.say.textContent = '...';
    M.go.disabled = true;
    sfx.plant(3);
  } else if (M.s === 3) {
    Object.assign(M, { s: 0, t: 0, l: [] });
    M.go.textContent = 'Now!';
    M.say.textContent = 'How flat will you hold it?';
  }
}

function skipTick(M, dt) {
  M.t += dt;
  const x = M.cv.getContext('2d'),
    W = 640,
    H = 330,
    g = x.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#2a2a5c');
  g.addColorStop(0.3, '#3b4a86');
  g.addColorStop(0.31, '#2f6f86');
  g.addColorStop(1, '#1e4a66');
  x.fillStyle = g;
  x.fillRect(0, 0, W, H);
  // the far bank, the moon, and the moon again in the water
  x.fillStyle = '#26345c';
  for (let i = 0; i < 12; i++) {
    x.beginPath();
    x.ellipse(i * 62 - 10, 100, 46, 26 + (i % 3) * 10, 0, Math.PI, 0);
    x.fill();
  }
  x.fillStyle = '#fff3cf';
  x.beginPath();
  x.arc(500, 48, 22, 0, TAU);
  x.fill();
  x.globalAlpha = 0.35;
  for (let i = 0; i < 6; i++) {
    x.beginPath();
    x.ellipse(500 + Math.sin(T * 1.6 + i) * 5, 122 + i * 13, 26 - i * 2, 3.4, 0, 0, TAU);
    x.fill();
  }
  x.globalAlpha = 1;
  const hopAt = (i) => {
    const u = i / 12;
    return [80 + u * 500, 290 - u * 150, 1 - u * 0.62];
  };
  // ripples
  for (const r of M.l) {
    r.t += dt;
    x.globalAlpha = Math.max(0, 1 - r.t / 1.8);
    x.strokeStyle = '#d8fbff';
    x.lineWidth = 2.5 * r.s;
    for (const k of [1, 0.55]) {
      x.beginPath();
      x.ellipse(r.x, r.y, (8 + r.t * 46) * k * r.s, (3 + r.t * 15) * k * r.s, 0, 0, TAU);
      x.stroke();
    }
  }
  x.globalAlpha = 1;
  const stone = (px, py, s, a) => {
    x.save();
    x.translate(px, py);
    x.rotate(a);
    x.shadowColor = '#b8f2ff';
    x.shadowBlur = 16;
    x.fillStyle = '#dfe9ff';
    x.strokeStyle = '#4a4468';
    x.lineWidth = 3 * s;
    x.beginPath();
    x.ellipse(0, 0, 20 * s, 9 * s, 0, 0, TAU);
    x.fill();
    x.shadowBlur = 0;
    x.stroke();
    x.restore();
  };
  if (M.s === 0) {
    const a = Math.sin(M.t * 1.9);
    x.strokeStyle = '#ffe08a88';
    x.lineWidth = 3;
    x.setLineDash([7, 8]);
    x.beginPath();
    x.moveTo(90, 250);
    x.lineTo(250, 250);
    x.stroke();
    x.setLineDash([]);
    stone(170, 250, 2.1, a * 0.9);
  } else if (M.s === 1) {
    stone(170, 250, 2.1, Math.sign(Math.sin(1)) * M.a * 0.9);
    const p = Math.abs(((M.t * 0.9) % 2) - 1);
    x.fillStyle = '#1d1a40';
    x.beginPath();
    x.roundRect(290, 236, 300, 28, 14);
    x.fill();
    x.fillStyle = '#ffd45e';
    x.beginPath();
    x.roundRect(290 + 300 * 0.66, 238, 60, 24, 10);
    x.fill();
    x.fillStyle = '#fff';
    x.beginPath();
    x.arc(304 + p * 272, 250, 11, 0, TAU);
    x.fill();
  } else if (M.s === 2) {
    const d = 0.34,
      i = Math.floor(M.t / d),
      u = (M.t % d) / d;
    if (i > M.at) {
      M.at = i;
      const [a, b, s] = hopAt(i);
      M.l.push({ x: a, y: b, s, t: 0 });
      if (i < M.n) bell(note(5 + i), 0.12, 0);
      else {
        sfx.croak?.(1, 0.06);
        skipDone(M);
      }
    }
    if (M.s === 2) {
      const [a, b, s] = hopAt(i),
        [c, e, s2] = hopAt(i + 1);
      stone(a + (c - a) * u, b + (e - b) * u - Math.sin(u * Math.PI) * 44 * s, s + (s2 - s) * u, u * 0.3);
    }
  }
}

function skipDone(M) {
  const n = M.n,
    P1 = S.play,
    best = n > P1.skip;
  M.s = 3;
  if (best) P1.skip = n;
  const t = paysOut(0, GAMES.skip.need.filter((q) => n >= q).length);
  M.say.textContent =
    (n === 1 ? 'Plop. One skip.' : n + ' skips!') + (best && n > 1 ? ' That is your best yet!' : '') + t;
  M.go.textContent = 'Another stone';
  M.go.disabled = false;
  save(true);
}

/* ===== Catching wisps in a jar ===== */
let jarGame = null, // t: seconds left, n: caught
  tag = null; // the game with Pip: t: seconds left, n: catches, x and y: where he is going, wait
const wisps = wispN.map(() => ({ on: 0, x: 0, y: 0, t: 0 })),
  wispNight = () => (skyIs(2) || skyIs(3)) && !pro;
let wispLuck = 0;

function jarPage() {
  const c = rvCard('The glow jar');
  c.line(
    'A jar, a net, and a note that says: ‘Help yourself. Let them out before bedtime.’ Soft lights are drifting between the trees.',
  );
  c.note(
    'You have ' +
      GAMES.jar.t +
      ' seconds. Walk into the wisps to catch them. ' +
      GAMES.jar.need.join(', ') +
      ' wisps win 1, 2 or 3 tickets.' +
      (S.play.jar ? ' Your best is ' + S.play.jar + '.' : ''),
  );
  c.note('On Dew Nights and Aurora Nights they drift all over the valley.');
  c.go('Start', () => {
    close();
    jarGame = { t: GAMES.jar.t, n: 0 };
    // three are already there, so that nobody starts by waiting
    wisps.forEach((q, i) => {
      const a = i * 2.1 + 0.6;
      Object.assign(q, {
        on: +(i < 3),
        x: JARAT.x + Math.cos(a) * 110,
        y: JARAT.y + 30 + Math.sin(a) * 70,
        t: 9,
      });
    });
    sfx.chime();
    hop = 1;
  });
  c.end();
}

function wispTick(dt) {
  const many1 = jarGame ? 7 : wispNight() && !ride && !fest ? 4 : 0,
    here1 = jarGame ? JARAT : S;
  wisps.forEach((q, i) => {
    if (q.on) {
      q.t -= dt;
      q.x += Math.cos(T * 0.7 + i * 2) * 26 * dt;
      q.y += Math.sin(T * 0.9 + i) * 22 * dt;
      if (q.t <= 0 || (!many1 && q.t > 1)) q.t = Math.min(q.t, 0.9);
      if (q.t <= 0) q.on = 0;
      else if (Math.hypot(q.x - S.x, q.y - S.y) < 36) wispCatch(q);
    } else if (i < many1 && Math.random() < dt * (jarGame ? 0.24 : 0.2)) {
      const a = rnd(0, TAU),
        r = jarGame ? rnd(50, 230) : rnd(130, 300),
        x = here1.x + Math.cos(a) * r,
        y = here1.y + Math.sin(a) * r * 0.8;
      if (
        edgeD(x, y) < 0.94 &&
        !fogged(x, y) &&
        tileAt(x, y) !== 3 &&
        !solids.some((b) => Math.hypot(b.x - x, b.y - y) < b.R + 6)
      )
        Object.assign(q, { on: 1, x, y, t: rnd(5, 9) });
    }
  });
  if (jarGame && (jarGame.t -= dt) <= 0) {
    const n = jarGame.n,
      best = n > S.play.jar;
    jarGame = null;
    if (best) S.play.jar = n;
    const t = paysOut(1, GAMES.jar.need.filter((q) => n >= q).length);
    say(
      'Time! ' +
        n +
        (n === 1 ? ' wisp' : ' wisps') +
        ' in the jar.' +
        (best && n ? ' That is your best yet!' : '') +
        t,
    );
    msgT = 6;
    sfx.big();
    save();
  }
}

function wispCatch(q) {
  q.on = 0;
  sparkle(q.x, 34, q.y, '#eaffc8', 16, 0.9);
  if (jarGame) {
    jarGame.n++;
    bell(note(4 + Math.min(12, jarGame.n)), 0.14, 0);
    pop(q.x, 60, q.y, '' + jarGame.n, '#eaffc8', 1.2);
    return;
  }
  // on a wild night each one brings a little light, and every sixth brings a ticket
  bell(note(7), 0.12, 0);
  earn(2);
  S.lan = Math.min(100, S.lan + 12);
  pop(q.x, 60, q.y, '+2 Dust', '#eaffc8');
  if (++wispLuck % 6 === 0) {
    const t = paysOut(1, 1);
    if (t) {
      say('A jarful of wisps!' + t);
      msgT = 4;
    }
  }
}

function wispDraw() {
  wispN.forEach((n, i) => {
    const q = wisps[i];
    n.on = !!q.on && mode !== 'fest';
    if (!n.on) return;
    const s = Math.min(1, q.t) * 1.15;
    n.p = [q.x, 34 + Math.sin(T * 2 + i) * 7, q.y];
    n.s = [s, s, s];
    n.r[1] = Math.sin(T + i) * 0.8;
  });
}

/* ===== Tag with Pip ===== */
function startTag() {
  close();
  tag = { t: GAMES.tag.t, n: 0, x: fly.x, y: fly.y, wait: 1.4, safe: 1.6 };
  tagGo();
  say('Pip: Ready? You can’t catch me! Well, you can. Three times. Go!');
  msgT = 3.5;
  sfx.chime();
}

// the next place he darts to: somewhere Luna can reach
function tagGo() {
  for (let i = 0; i < 40; i++) {
    const a = rnd(0, TAU),
      r = rnd(240, 400),
      x = S.x + Math.cos(a) * r,
      y = S.y + Math.sin(a) * r * 0.8;
    if (edgeD(x, y) > 0.9 || fogged(x, y) || zoneAt(x, y) || wildAt(x, y) || !canReach(x, y)) continue;
    // not straight past Luna, if he can help it
    const ux = x - fly.x,
      uy = y - fly.y,
      k = clamp(((S.x - fly.x) * ux + (S.y - fly.y) * uy) / (ux * ux + uy * uy || 1), 0, 1);
    if (i < 30 && Math.hypot(fly.x + ux * k - S.x, fly.y + uy * k - S.y) < 95 && k > 0.02) continue;
    tag.x = x;
    tag.y = y;
    return;
  }
}

function tagTick(dt) {
  if (!tag) return;
  tag.t -= dt;
  tag.safe -= dt;
  const dx = tag.x - fly.x,
    dy = tag.y - fly.y,
    d = Math.hypot(dx, dy),
    v = Math.min(d, 330 * dt);
  if (d > 2) {
    fly.x += (dx / d) * v;
    fly.y += (dy / d) * v;
    if (Math.random() < dt * 30) sparkle(fly.x, 70, fly.y + 20, '#ffe06a', 2, 0.9);
  } else if ((tag.wait -= dt) <= 0) {
    tag.wait = rnd(0.45, 1.1);
    tagGo();
  }
  if (tag.safe <= 0 && Math.hypot(fly.x - S.x, fly.y - S.y) < 44) {
    tag.n++;
    tag.safe = 1.5;
    tag.wait = 1.2;
    hop = 1;
    sparkle(fly.x, 80, fly.y + 20, '#ffe06a', 44, 1.4);
    bell(note(6 + tag.n * 2), 0.16, 0);
    if (tag.n >= GAMES.tag.n) {
      const s = Math.round(GAMES.tag.t - tag.t),
        best = !S.play.tag || s < S.play.tag;
      tag = null;
      if (best) S.play.tag = s;
      const t = paysOut(2, GAMES.tag.tix),
        line = S.chatP[2] === phaseNo() ? '' : befriend(2, 1);
      say('Pip: You got me! ' + s + ' seconds!' + (best ? ' That is the fastest ever!' : '') + t + line);
      msgT = 6;
      sfx.big();
      save();
      return;
    }
    say(
      'Pip: ' +
        pick(['Eek! Again!', 'Hee hee! That tickled!', 'How are you so quick?']) +
        ' ' +
        (GAMES.tag.n - tag.n) +
        ' more!',
    );
    msgT = 2.4;
    tagGo();
  }
  if (tag && tag.t <= 0) {
    const n = tag.n;
    tag = null;
    say(
      'Pip: Time! ' +
        (n ? 'You caught me ' + n + (n > 1 ? ' times' : ' time') + '!' : 'I am too fast!') +
        ' Again? Later? Now?' +
        paysOut(2, n),
    );
    msgT = 5;
    save();
  }
}

// how long is left, and how many so far, at the top of the screen
const gameTag = el('div', 'gametag');
gameTag.hidden = true;
$('hud').append(gameTag);

function riverTick(dt) {
  if (ride) rideTick(dt);
  wispTick(dt);
  tagTick(dt);
  const g = jarGame || tag;
  gameTag.hidden = !g;
  if (g)
    gameTag.textContent =
      Math.max(0, Math.ceil(g.t)) +
      ' s   ' +
      (jarGame ? g.n + (g.n === 1 ? ' wisp' : ' wisps') : g.n + ' of ' + GAMES.tag.n);
}

/* ===== Rain and snow ===== */
const WETBITS = [...Array(210)].map(() => airbit(Cyl, '#dcecff', 0.62, 12, 0.62, { e: 1.1 }));
let wetW = 0,
  snowW = 0; // how much of it is falling just now

const raining = () => S.wx.k === 1 && mode !== 'title';

// each new moon phase: does it stop, or begin?
function wxNight() {
  const w = S.wx;
  if (w.k) {
    if (--w.n > 0) return;
    const [, off] = WEATHER.say[w.k === 1 ? 'rain' : 'snow'];
    Object.assign(w, { k: 0, n: 0, rest: WEATHER.rest });
    wxSay(off);
  } else if (w.rest > 0) w.rest--;
  else if ((S.act > 1 || S.storyStep > 6) && Math.random() < WEATHER.chance[seasonNo()])
    wxStart(seasonNo() === 3 && Math.random() < 0.75 ? 2 : 1);
}

function wxStart(k) {
  Object.assign(S.wx, { k, n: 1 + ((Math.random() * 2) | 0), rest: 0 });
  wxSay(WEATHER.say[k === 1 ? 'rain' : 'snow'][0]);
}

function wxSay(t) {
  setTimeout(() => {
    if (mode !== 'play' || open) return;
    say(t);
    msgT = 4;
  }, 4200);
}

function rainDraw(dt) {
  const k = S.wx.k,
    off = mode === 'title' || pro,
    step = Math.min(1, dt * 0.5);
  wetW += ((k === 1 && !off ? 1 : 0) - wetW) * step;
  snowW += ((k === 2 && !off ? 1 : 0) - snowW) * step;
  rainSound(wetW);
  if (wetW < 0.02 && snowW < 0.02) return;
  const side = Math.max(WX_.hx * 2.4, WX_.hy * 3.2) + 120,
    wrap = (v, c) => ((((v - c) % side) + side) % side) - side / 2 + c;
  if (wetW > 0.02)
    WETBITS.forEach((n, i) => {
      if (i / WETBITS.length > wetW) return;
      const v = 0.85 + hz(i, 71) * 0.3,
        u = (T * 2.3 * v + hz(i, 72)) % 1,
        turn = Math.floor(T * 2.3 * v + hz(i, 72)),
        x = wrap(hz(i, 73 + (turn % 7)) * side, cam.x),
        z = wrap(hz(i, 81 + (turn % 7)) * side, cam.y),
        h = (1 - u) * 230;
      if (u > 0.93) {
        // where it lands, for a moment
        spr(x, 2, z, 20 * (1 + (u - 0.93) * 9), 0.7, 0.88, 1, 0.9 * wetW);
        return;
      }
      n.p = [x - (1 - u) * 26, h, z];
      n.r[2] = -0.11;
      walkTree(n, ID);
    });
  if (snowW > 0.02)
    for (let i = 0; i < 260; i++) {
      const v = 0.7 + hz(i, 91) * 0.6,
        u = (T * 0.13 * v + hz(i, 92)) % 1,
        x = wrap(hz(i, 93) * side + T * 16 * v + Math.sin(T * 0.8 * v + i) * 24, cam.x),
        z = wrap(hz(i, 94) * side + Math.cos(T * 0.5 * v + i) * 18, cam.y);
      spr(
        x,
        3 + (1 - u) * 190,
        z,
        12 + hz(i, 95) * 10,
        0.9,
        0.95,
        1,
        1.5 * snowW * Math.min(1, u * 8, (1 - u) * 8),
      );
    }
}

const WX_ = { hx: 600, hy: 400 }; // how much of the ground is in view

// --- the little badge on the moon ---
const SEASON_ART = [
    '<g fill="#ffc3dd" stroke="#8a4a62" stroke-width="1.2"><circle cx="12" cy="7" r="3.6"/><circle cx="16.900" cy="10.600" r="3.6"/><circle cx="15" cy="16.300" r="3.6"/><circle cx="9" cy="16.300" r="3.6"/><circle cx="7.100" cy="10.600" r="3.6"/></g><circle cx="12" cy="12.200" r="2.600" fill="#ffe59a"/>',
    '<g stroke="#8a5a2a" stroke-width="1.200" stroke-linejoin="round" fill="#ffd45e"><path d="M12 2.500l2.200 3.800 4.300-1-1 4.300 3.800 2.400-3.800 2.200 1 4.300-4.300-1L12 21.500l-2.200-4-4.300 1 1-4.300L2.700 12l3.800-2.400-1-4.300 4.300 1z"/></g><circle cx="12" cy="12" r="4" fill="#fff0b0"/>',
    '<path d="M12 2.500c1 2.400 2.600 3 4.500 2.600-.4 2 .4 3.200 3.500 3.900-1.600 1.500-1.700 3-.6 5-2.600-.2-4 .6-4.800 2.600L12 15.500l-2.600 1.100C8.600 14.600 7.200 13.800 4.600 14c1.100-2 1-3.500-.6-5 3.100-.7 3.900-1.900 3.500-3.900C9.400 5.500 11 4.900 12 2.500z" fill="#f0a04a" stroke="#7a3f22" stroke-width="1.200" stroke-linejoin="round"/><path d="M12 8v13" stroke="#7a3f22" stroke-width="1.600" stroke-linecap="round"/>',
    '<g stroke="#eaf5ff" stroke-width="2" stroke-linecap="round"><path d="M12 3v18M4.200 7.500l15.600 9M19.800 7.500l-15.600 9"/><path d="M9.500 4.500L12 7l2.500-2.500M9.500 19.500L12 17l2.500 2.500" fill="none"/></g>',
  ],
  badge = el('button');

badge.id = 'season';
badge.type = 'button';
badge.onclick = () => {
  const left = Math.max(1, SEASON_NIGHTS - (phaseNo() - S.seasonAt));
  say(SEASONS[seasonNo()].n + '. ' + left + (left > 1 ? ' nights' : ' night') + ' until the next season.');
};
$('sky').append(badge);

function seasonBadge() {
  const q = SEASONS[seasonNo()];
  if (badge.dataset.k === q.k) return;
  badge.dataset.k = q.k;
  badge.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + SEASON_ART[seasonNo()] + '</svg>';
  badge.title = q.n;
  badge.setAttribute('aria-label', 'Season: ' + q.n);
}

seasonBadge();

// for testing: N goes to the next season. The pause menu has buttons for all four
addEventListener('keydown', (e) => {
  if (e.code !== 'KeyN' || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
  if (/INPUT|TEXTAREA/.test(e.target.tagName) || !['play', 'build', 'photo'].includes(mode)) return;
  setSeason((seasonNo() + 1) % 4);
});

// the four buttons in the pause menu
function seasonRow() {
  const row = el('div', 'seasons');
  row.setAttribute('role', 'group');
  row.setAttribute('aria-label', 'Season');
  SEASONS.forEach((q, i) => {
    const b = el('button', i === seasonNo() ? 'on' : '');
    b.type = 'button';
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + SEASON_ART[i] + '</svg>';
    b.append(el('span', '', q.k[0].toUpperCase() + q.k.slice(1)));
    b.setAttribute('aria-pressed', i === seasonNo());
    b.onclick = () => {
      wake();
      setSeason(i, true);
      sfx.chime();
      row.replaceWith(seasonRow());
    };
    row.append(b);
  });
  return row;
}

let wade = 0; // how far Luna stands in the water

function scene(dt) {
  const cm = setCam(dt),
    title = mode === 'title',
    glow = set.glow,
    dim = 0.45 + S.lan / 182,
    L = [];
  const sky = skyColour(
      ZONES[
        title ? zoneAt(HOME.x, HOME.y) : mode === 'build' || mode === 'photo' ? zoneAt(cam.x, cam.y) : zone
      ].sky,
    ),
    full = phase() === 3 && !title ? 1.18 : 1;
  tint = tint.map((v, i) => v + (sky[i] - v) * Math.min(1, dt * 2));
  // Luna
  buddyTick(mode === 'photo' ? 0 : dt);
  const mv = luna.moving && mode === 'play' && !open,
    sq = mv ? Math.sin(walk * 2) * 0.06 : Math.sin(T * 2.2) * 0.02,
    j = Math.sin(hop * Math.PI);
  // Luna wades: painted water lies lower than the grass
  wade +=
    ((tileAt(S.x, S.y) === 3 && !bridgeAt(S.x, S.y) && !dryStep(S.x, S.y) ? -13 : 0) - wade) *
    Math.min(1, (dt || 0.016) * 10);
  luna.p = [
    S.x,
    wade + (fishing ? 13 : 0) + bridgeY(S.x, S.y) + (mv ? Math.abs(Math.sin(walk)) * 5 : 0) + j * 13,
    S.y,
  ];
  luna.r = [0, face, mv ? Math.sin(walk) * 0.05 : 0];
  luna.body.s = [1 - sq - j * 0.05, 1 + sq + j * 0.09, 1 - sq - j * 0.05];
  luna.feet.forEach((f, i) => {
    f.p[2] = 1 + (mv ? Math.sin(walk + i * Math.PI) * 8 : 0);
    f.p[1] = 5.5 + (mv ? Math.max(0, Math.cos(walk + i * Math.PI)) * 4 : 0);
  });
  luna.lan.r = [Math.sin(T * 2.1) * 0.08 + (mv ? Math.sin(walk) * 0.16 : 0), 0, Math.sin(T * 1.7) * 0.09];
  shutEyes(luna, T % 4 < 0.14);
  shutEyes(owl, (T + 1.3) % 3.7 < 0.16);
  // Sionann and Silk breathe and blink, and turn to Luna when she comes close
  for (const w of NEWER) {
    const n = crew[w];
    if (!n.on) continue;
    idle[w](n, T);
    const x = S.x - n.p[0],
      y = S.y - n.p[2],
      want =
        !title && Math.hypot(x, y) < 190
          ? Math.atan2(Math.sin(Math.atan2(x, y) - n.face), Math.cos(Math.atan2(x, y) - n.face))
          : 0;
    n.turn += (clamp(want, -1, 1) - n.turn) * Math.min(1, dt * 4);
    n.r[1] = n.face + n.turn * 0.6;
    n.head.r[1] += n.turn * 0.4;
  }
  shutEyes(cat, (T + 2.1) % 5 < 0.2);
  shutEyes(fly3, (T + 0.6) % 3.1 < 0.12);
  owl.s = [0.95 - Math.sin(T * 2) * 0.012, 0.95 + Math.sin(T * 2) * 0.022, 0.95];
  owl.wings.forEach(
    (w, i) =>
      (w.r[2] =
        (i ? 1 : -1) * (flight ? 1.1 + Math.sin(T * 17) * 0.6 : Math.max(0, Math.sin(T * 0.9)) * 0.1)),
  );
  // Hoots turns and gently tilts its head when Luna comes near
  if (mode !== 'fest' || fest.kind === 'intro') seatOwl(title, dt);
  const rel = Math.atan2(S.x - perch.x, S.y - perch.y) - ang(perch),
    od = Math.hypot(S.x - perch.x, S.y - perch.y),
    want = title ? 0 : clamp((215 - od) / 80, 0, 1),
    kk = Math.min(1, dt * 3.2);
  owlNear += (want - owlNear) * kk;
  owlTurn += (clamp(Math.atan2(Math.sin(rel), Math.cos(rel)), -0.75, 0.75) * want - owlTurn) * kk;
  const lean = S.x < perch.x ? 1 : -1;
  {
    const t = [
      owlNear * 0.12,
      owlTurn + Math.sin(T * 0.6) * 0.08 * (1 - owlNear),
      lean * owlNear * (0.24 + Math.sin(T * 1.6) * 0.05) + Math.sin(T * 0.7) * 0.03,
    ];
    if (owl.head) owl.head.r = t;
    else owl.r = [0, ang(perch) + t[1] * 0.6, t[2] * 0.6];
  }
  cat.s[1] = 1.15 * (1 + Math.sin(T * 1.7) * 0.02);
  cat.tail.r = [0, Math.sin(T * 1.3) * 0.3, -0.12 + Math.sin(T * 1.9) * 0.2];
  cat.head.r = [0, Math.sin(T * 0.5) * 0.16, Math.sin(T * 0.8) * 0.05];
  // Nimbus's bell shimmers while the upgrade menu is open
  shimmer += ((open === 'cat' ? 1 : 0) - shimmer) * Math.min(1, dt * 4);
  cat.bellGlow.g.e = 0.35 + shimmer * (0.9 + 0.6 * Math.sin(T * 7));
  cat.bell.r[2] = Math.sin(T * 2.4) * 0.08 + Math.sin(T * 13) * 0.2 * shimmer;
  fly3.p = [fly.x, 88 + Math.sin(T * 2.3) * 9, fly.y + 26];
  fly3.r = [0, -0.25 + Math.sin(T * 0.8) * 0.3, Math.sin(T * 2.3) * 0.08];
  fly3.wings.forEach((w, i) => (w.r[0] = Math.sin(T * 28) * 0.45 * (i ? 1 : -1)));
  const chatty = pipTick(dt);
  if (fest && mode === 'fest') festTick(dt);
  drawQuests();
  {
    const h = nodes.get(chestAt());
    if (h) h.full.on = S.chest.dust + S.chest.coins > 0;
  }
  shardN.forEach((n, i) => {
    n.on = shardUp(i);
    n.p[1] = 2 + Math.sin(T * 1.7 + i) * 1.6;
  });
  trT += dt;
  if (dt > 0 && trT > 0.035) {
    trT = 0;
    const q = TRAIL[(trI = (trI + 1) % TRAIL.length)];
    q.l = 1;
    q.x = fly3.p[0] + 13 + rnd(-4, 4);
    q.y = fly3.p[1] - 8 + rnd(-7, 7);
    q.z = fly3.p[2] - 4 + rnd(-7, 7);
    q.vx = rnd(6, 22);
    q.vy = rnd(-14, 5);
    q.s = rnd(7, 17);
    q.g = Math.random();
  }
  shed.on = !!S.up[1];
  dome.on = !!S.up[2];
  pile.on = !!S.up[0];
  house.panes.forEach((p) => (p.g.e = S.up[0] ? 1.7 + Math.sin(T * 3) * 0.12 : 0.8));
  for (const [o, n] of nodes) if (o.k) idle[o.k]?.(n, T);
  drawGlass(dt, title);
  drawFishing(title);
  if (!title) {
    drawComet();
    drawStar();
  }
  wildAir(cm, title);
  // crops
  const lit = [];
  S.plots.forEach((p, i) => {
    const demo = (title || (fest?.kind === 'intro' && fest.t < 30)) && !p.s && i < 8,
      b = nodes.get(p),
      c = demo ? 0 : p.c,
      f = demo ? 1 : p.s ? Math.min(1, p.t / CROPS[p.c].time) : -1,
      st = f < 0 ? -1 : f < 0.33 ? 0 : f < 1 ? 1 : 2,
      key = st < 0 ? '' : st + '-' + c;
    if (key !== b.key) {
      b.key = key;
      b.crop.k = st < 0 ? [] : [st === 0 ? mk.seed(c) : st === 1 ? mk.sprout(c) : mk['crop' + c]()];
      b.t = T;
    }
    if (b.soil) {
      // damp earth is darker: Dew-Frogs, Dew Nights and Dewdrop Elixir all water the beds
      const to = misted.has(p) || skyIs(2) || S.fx.dewdrop > 0 ? 1 : 0,
        w = b.wet || 0;
      if (w !== to) wetSoil(b, (b.wet = Math.abs(to - w) < 0.03 ? to : w + (to - w) * Math.min(1, dt * 3)));
    }
    const gr = 1 - Math.pow(1 - Math.min(1, (T - (b.t || 0)) * 2.6), 3),
      el2 = 1 + Math.sin(Math.min(1, (T - (b.t || 0)) * 2.2) * Math.PI) * 0.18,
      pu = st === 2 ? 1 + Math.sin(T * 2.6 + i) * 0.035 : 1,
      k = (st === 1 ? 0.62 + (0.5 * (f - 0.33)) / 0.67 : 1) * gr * pu;
    b.crop.s = [k * (2 - el2), k * el2, k * (2 - el2)];
    b.crop.r[1] = ang(p === bld.held ? heldLook() : p);
    b.crop.r[2] = Math.sin(T * 1.5 + p.x * 0.02) * 0.045;
    if (st === 2) lit.push([p.x, 24, p.y, 150 + Math.sin(T * 2.6 + i) * 10, C(CROPS[c].col), 0.62 * glow]);
  });
  // lights: lantern, firefly, home, then the nearest glowing things
  const lp = mv ? [Math.sin(face) * 14, Math.cos(face) * 14] : [24, 16]; // a 1 at the end marks a light that always stays on; render() sorts the rest by distance
  const hl = at(HOME, 0, 92),
    sm = at(HOME, 50, -18);
  L.push(
    [
      S.x + lp[0] * 1.5,
      40,
      S.y + lp[1] + 26,
      (S.up[0] ? 390 : 315) * (0.55 + dim * 0.45) * (1 + 0.15 * S.oil.starlight),
      lampC,
      1.75 * dim * (0.35 + 0.65 * glow),
      1,
    ],
    [
      fly3.p[0] + 8,
      fly3.p[1] - 16,
      fly3.p[2] + 6,
      175 + 45 * S.oil.pipoil + 45 * chatty,
      [1, 0.84, 0.38],
      (0.75 + 0.15 * S.oil.pipoil + 0.28 * chatty) * glow,
      1,
    ],
    [hl.x, 54, hl.y, S.up[0] ? 290 : 205, [1, 0.58, 0.27], (S.up[0] ? 1.25 : 0.7) * (0.4 + 0.6 * glow)],
    ...lit,
  );
  callTick(dt || 0.016);
  woodTick(dt || 0.016);
  gateDraw(dt || 0.016);
  sideDraw(dt || 0.016);
  marketDraw(dt || 0.016);
  roadDraw(dt || 0.016);
  riverDraw(dt || 0.016);
  for (const l of lamps)
    if (WOODS.on || l[0] > -1100) L.push([l[0], l[1], l[2], l[3], l[4], l[5] * (0.3 + 0.7 * glow)]);
  drawBeacon(L, glow);
  const fogR = [Math.max(700, cm.hx * 1.05), Math.max(1400, cm.hx * 2.1)];
  drawSky(cm, dt, title);
  const mist = pro && !title && pro.R < 1200;
  if (mist) {
    // nothing behind the mist is drawn, and no light comes through it
    fogR[0] = pro.R * 0.72;
    fogR[1] = pro.R * 1.22;
    for (let i = L.length; i--;) if (proHide(L[i][0], L[i][2])) L.splice(i, 1);
    collect(world, vpm, prA[0], prA[5], pro.fx, pro.fy, pro.R * 1.1);
  } else collect(world, vpm, prA[0], prA[5], cam.x, cam.y, fogR[1]);
  drawPro();
  for (const m of MIST) {
    const d = Math.abs(m[0] - cam.x) + Math.abs(m[1] - cam.y);
    if (d < cm.hx * 4)
      spr(
        m[0] + Math.sin(T * 0.12 + m[2]) * 50,
        34,
        m[1],
        430,
        0.42,
        0.5,
        0.72,
        (0.085 * (m[3] || 1)) / Math.max(0.3, glow),
      );
  }
  // smoke, trail, pollen and sparkles
  for (let i = 0; i < 7; i++) {
    const a = (T * (S.up[0] ? 0.16 : 0.11) + i / 7) % 1,
      x = sm.x + Math.sin(a * 7 + T * 0.4) * (6 + a * 22),
      s = 26 + a * 62;
    spr(
      x,
      192 + a * 130,
      sm.y,
      s,
      0.55,
      0.58,
      0.78,
      ((S.up[0] ? 0.34 : 0.22) * Math.sin(Math.PI * a)) / Math.max(0.35, glow),
    );
  }
  // sparkles drift between beds that might make a hybrid. In Build Mode they show which beds would be neighbours
  if ((linkT -= dt) < 0) {
    linkT = 0.4;
    findLinks();
  }
  const flow = (a, b, ca, cb, k) => {
    if (Math.hypot(a.x - cam.x, a.y - cam.y) > Math.max(cm.hx * 1.8, cm.hy * 3)) return;
    for (let i = 0; i < 8; i++) {
      const t = (i / 8 + T * 0.16) % 1,
        u = 1 - t,
        w = Math.sin(Math.PI * t);
      spr(
        a.x + (b.x - a.x) * t + Math.sin(T * 2 + i * 2.3) * 3,
        13 + w * (25 + Math.sin(T * 1.3 + i) * 4),
        a.y + (b.y - a.y) * t + Math.cos(T * 1.7 + i * 1.9) * 3,
        (9 + 7 * Math.sin(T * 4 + i * 1.7) ** 2) * (0.6 + 0.4 * w),
        ca[0] * u + cb[0] * t,
        ca[1] * u + cb[1] * t,
        ca[2] * u + cb[2] * t,
        k * w,
      );
    }
  };
  if (mode !== 'title') for (const l of links) flow(l.p, l.q, C(CROPS[l.p.c].col), C(CROPS[l.q.c].col), 1.1);
  if (mode === 'build' && bld.held && !bld.held.k)
    for (const q of S.plots)
      if (q !== bld.held && Math.hypot(q.x - bld.held.x, q.y - bld.held.y) <= NEIGHBOUR)
        flow(bld.held, q, C('#ffe08a'), C('#8ff0b0'), 0.9);
  for (const t of trail)
    spr(
      t.x,
      12,
      t.y + 4,
      (46 + Math.sin(T * 6 + t.x * 0.05) * 8) * (0.5 + t.a * 0.5),
      lampC[0],
      lampC[1] * 0.9,
      lampC[2] * 0.8,
      0.3 * t.a * t.a,
    );
  for (const q of TRAIL)
    if (q.l > 0) {
      q.l -= dt * 0.85;
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      const k = Math.max(0, q.l);
      spr(
        q.x,
        q.y,
        q.z,
        q.s * (0.35 + 0.65 * k),
        1,
        0.86 - 0.1 * q.g,
        0.32 + 0.45 * q.g,
        k * (0.5 + 0.3 * Math.sin(T * 16 + q.g * 20)),
      );
    }
  if (shimmer > 0.02) {
    const w = cat.bell.w,
      x = w[12],
      y = w[13],
      z = w[14] + 6;
    spr(x, y, z, (52 + Math.sin(T * 7) * 12) * shimmer, 1, 0.78, 0.3, 0.8 * shimmer);
    for (let i = 0; i < 6; i++) {
      const a = T * 1.7 + i * 1.047,
        k = Math.pow(Math.max(0, Math.sin(T * 5 + i * 2.1)), 3);
      spr(x + Math.cos(a) * 13, y + Math.sin(a) * 11, z + 3, 16 * k + 2, 1, 0.93, 0.65, 1.3 * k * shimmer);
    }
  }
  const wide = vw > vh ? Math.max(cm.hx * 2.6, cm.hy * 3.4) : 0,
    rx = Math.max(wide, cm.hx * 2.6) + 200,
    rz = Math.max(wide, cm.hy * 3.4) + 200;
  for (const m of motes) {
    const wx =
        ((((m.x * rx + T * 9 * m.v + Math.sin(T * 0.5 * m.v + m.p) * 34 - cam.x) % rx) + rx) % rx) -
        rx / 2 +
        cam.x,
      wz = ((((m.y * rz + Math.sin(T * 0.4 * m.v + m.p * 2) * 40 - cam.y) % rz) + rz) % rz) - rz / 2 + cam.y,
      b = m.f ? Math.pow(0.5 + 0.5 * Math.sin(T * 1.3 * m.v + m.p), 2) : 0.5;
    m.f
      ? spr(wx, m.h + Math.sin(T * 0.8 + m.p) * 12, wz, 22, 1, 0.8, 0.3, 0.95 * b)
      : spr(wx, m.h + Math.sin(T * 0.8 + m.p) * 12, wz, 7, 0.72, 0.74, 1, 0.55 * b);
  }
  for (const p of parts)
    spr(p.x, p.y, p.z, p.s, p.c[0], p.c[1], p.c[2], (Math.min(1, p.l * 1.6) * 1.1) / Math.max(0.3, glow));
  if (story) storyGlow(cm, 0.4 + 0.6 * glow);
  seasonTick();
  seasonAir(cm, title);
  WX_.hx = cm.hx;
  WX_.hy = cm.hy;
  rainDraw(dt || 0.016);
  // in the clearing the night itself is darker, and it lifts as the mist goes back
  const lift1 = mist ? clamp(0.3 + (pro.R - 60) / 420, 0.3, 1) : 1;
  const f = tint.map((v, i) => v * [0.3, 0.33, 0.5][i] * (mist ? 0.25 + 0.75 * lift1 ** 2 : 1)),
    great = beaconAt();
  render(
    {
      eye,
      focus: cm.t,
      fogAt: mist ? [pro.fx, 12, pro.fy] : null,
      view,
      vp: vpm,
      sea: seaW,
      sky: tint.map(
        (v, i) =>
          v * 0.88 * lift1 * full * seasonTint('sky', i) * (1 + snowW * 0.08 - wetW * [0.1, 0.07, 0][i]),
      ),
      gnd: [0.17, 0.13, 0.24],
      moon: [0.42, 0.47, 0.66].map((v, i) => v * lift1 * full * seasonTint('moon', i) * (1 - wetW * 0.26)),
      fog: f,
      fogR,
      edge: WEDGE,
      mirror: mirrorMoon(dt || 0.016),
      hole: woodK ? [S.x, S.y, 470, woodK] : null,
      grid:
        mode === 'build'
          ? [
              (bld.held || cam).x,
              (bld.held || cam).y,
              bld.held ? 420 : 900,
              bld.held || bld.tab === SHOVEL ? 1 : 0.55,
            ]
          : null,
      time: T,
      ink: clamp(1.9 * Math.pow(cm.far, 0.6), 1.1, 3),
      lights: L,
      great: [great.x, 90, great.y, S.beacon[2] || S.fest ? 0.9 : 0.4], // only used by the Storybook look
      glow,
      ground: true,
      under: mist || title ? null : legNodes(),
      shadow: clamp(cm.hx * 1.25, 520, 1100),
      back: [...f.map((v) => Math.pow(v, 1 / 2.2)), 1],
    },
    glc.width,
    glc.height,
  );
}

const css = getComputedStyle(document.documentElement),
  FONT = css.getPropertyValue('--title'),
  BODY = css.getPropertyValue('--body');

function label(t, x, y, hot) {
  g.font = '600 14px ' + BODY;
  if (g.measureText(t).width + 24 > Math.min(vw - 16, 430)) {
    const m = t.lastIndexOf(' ', Math.ceil(t.length / 2) + 4),
      a = t.slice(0, m),
      b = t.slice(m + 1),
      w = Math.max(g.measureText(a).width, g.measureText(b).width) + 28;
    x = clamp(x, w / 2 + 6, vw - w / 2 - 6);
    y -= 8;
    g.beginPath();
    g.roundRect(x - w / 2, y - 24, w, 48, 18);
    g.fillStyle = '#2a2550e6';
    g.fill();
    g.strokeStyle = '#c9986a';
    g.lineWidth = 2;
    g.stroke();
    g.fillStyle = '#fff1d2';
    g.fillText(a, x, y - 9);
    g.fillText(b, x, y + 10);
    return;
  }
  const w = g.measureText(t).width + 24;
  x = clamp(x, w / 2 + 6, vw - w / 2 - 6);
  g.beginPath();
  g.roundRect(x - w / 2, y - 14, w, 28, 14);
  g.fillStyle = '#2a2550e6';
  g.fill();
  g.strokeStyle = hot ? '#ffd98a' : '#c9986a';
  g.lineWidth = 2;
  g.stroke();
  g.fillStyle = '#fff1d2';
  g.fillText(t, x, y + 0.5);
}

function heart(x, y, n, a) {
  g.globalAlpha = a;
  g.beginPath();
  g.moveTo(x, y + n);
  g.bezierCurveTo(x - n * 1.7, y - n * 0.2, x - n * 0.8, y - n * 1.3, x, y - n * 0.45);
  g.bezierCurveTo(x + n * 0.8, y - n * 1.3, x + n * 1.7, y - n * 0.2, x, y + n);
  g.fillStyle = '#ff93b5';
  g.fill();
  g.strokeStyle = '#8a3f4d';
  g.lineWidth = 2;
  g.lineJoin = 'round';
  g.stroke();
  g.globalAlpha = 1;
}

function ring(x, y, r, c, w = 3) {
  if (!(r > 0)) return; // behind the camera
  g.beginPath();
  g.ellipse(x, y, r, r * 0.68, 0, 0, TAU);
  g.strokeStyle = c;
  g.lineWidth = w;
  g.stroke();
}

const SITE_TIP = {
  firstflower: 'E: look at the First Flower',
  skystand: 'E: send up a sky lantern',
  comet: 'E: pick up the comet',
  turtle: 'E: talk to Pebble',
  moongate: 'E: look at the gate',
  gatestone: 'E: wake the stone',
  keepsake: 'E: pick it up',
  sidepick: 'E: pick it up',
  market: 'E: look around',
  marketweed: 'E: pull it up',
  marketguest: 'E: say hello',
  road: 'E: look at the lamp',
  roadpost: 'E: give it a push',
  mill: 'E: look at the mill',
  boatyard: 'E: look at the boat',
  landing: 'E: take the boat',
  plank: 'E: catch the plank',
  jam: 'E: look at the logs',
  prizestall: 'E: look at the prizes',
  jarstand: 'E: pick up the net',
  tilestall: 'E: play Silk’s tiles',
  snailcaravan: 'E: talk to Dawdle',
  sidewatch: 'E: pick it up',
  choirchime: 'E: tap the chime',
  ...Object.fromEntries(Object.entries(TRAVELERS).map(([k, q]) => [k, 'E: talk to ' + q.n])),
  cavernlamp: 'E: look at the lantern',
  peaklamp0: 'E: share your light',
  peaklamp1: 'E: share your light',
  peaklamp2: 'E: share your light',
  waystone0: 'E: use the compass stone',
  waystone1: 'E: use the compass stone',
  waystone2: 'E: use the compass stone',
  jetty: 'E: visit the fishing pond',
  bakery: 'E: talk to Bramble',
  marshlamp: 'E: look at the lantern',
  mirelamp0: 'E: share your light',
  mirelamp1: 'E: share your light',
  mirelamp2: 'E: share your light',
  postbox: 'E: look in the postbox',
  well: 'E: lean over the well',
  oldlamp0: 'E: share your light',
  oldlamp1: 'E: share your light',
  oldlamp2: 'E: share your light',
  meadowlamp: 'E: look at the lantern',
  frag: 'E: collect the Star Fragment',
  shard: 'E: gather the Moonshard',
  gate: 'E: look at the Waylight',
  pondsite: 'E: set out pond beds',
  beacon: 'E: visit the Great Lantern',
  alchemy: 'E: craft something',
  chest: 'E: open the Harvest Chest',
  home: 'E: say hello',
  quest: 'E: look closer',
};

// a small bouncing arrow over a place
function spotArrow(x, y) {
  y += Math.sin(T * 4) * 5 - 14;
  g.beginPath();
  g.moveTo(x - 10, y - 9);
  g.lineTo(x + 10, y - 9);
  g.lineTo(x, y + 6);
  g.closePath();
  g.lineJoin = 'round';
  g.lineWidth = 5;
  g.strokeStyle = '#6b3f35';
  g.stroke();
  g.fillStyle = '#ffb7cf';
  g.fill();
}

// the greenhouse: fades what stands in front of Luna, and adds glints on the glass and sparkles over the beds
function fadeArch(dt) {
  const n = gateArch,
    q = unturned(S.x - n.p[0], S.y - n.p[2]),
    to =
      mode !== 'title' && !allSolid() && Math.hypot(S.x - n.p[0], S.y - n.p[2]) < 210 && Math.abs(q.x) < 120
        ? 0.3
        : 1,
    f = n.fade ?? 1;
  if (f === to) return;
  n.fade = Math.abs(to - f) < 0.02 ? to : f + (to - f) * Math.min(1, dt * 6);
  for (const c of n.k) for (const p of [c, ...c.k]) if (p.g) p.g.a = n.fade;
  n.cache = null;
}

function drawGlass(dt, title) {
  fadeArch(dt || 0.016);
  const o = glassAt(),
    n = o && nodes.get(o);
  if (!n || Math.hypot(o.x - cam.x, o.y - cam.y) > 1500) return;
  // how far to the right of it Luna is on the screen, and how far towards the camera
  const me = unturned(S.x - o.x, S.y - o.y),
    hid = !title && !allSolid() && !(bld.held === o) && Math.abs(me.x) < 135 && me.y > -270 && me.y < 110;
  fadeGlass(n, dt || 0.016, (q) => {
    if (!hid) return false;
    const c = at(o, q.x, q.z);
    return unturned(c.x - o.x, c.y - o.y).y > me.y - 4;
  });
  n.glints.forEach(([x, y, z], i) => {
    const k = Math.pow(Math.max(0, Math.sin(T * 0.7 + i * 1.9)), 10),
      c = at(o, x, z);
    if (k > 0.02) spr(c.x, y, c.y, 13 + 9 * k, 0.8, 0.92, 1, 0.75 * k);
  });
  for (const p of S.plots)
    if (p.g)
      for (let i = 0; i < 3; i++) {
        const a = (T * 0.24 + i / 3 + p.g * 0.17) % 1,
          c = at(
            o,
            GLASS[p.g - 1][0] + Math.sin(i * 2.4 + p.g) * 27,
            GLASS[p.g - 1][1] + Math.cos(i * 3.1 + p.g) * 19,
          );
        spr(c.x, 10 + a * 34, c.y, 8, 0.78, 0.86, 1, 0.6 * Math.sin(Math.PI * a) * (p.s ? 0.5 : 1));
      }
}

let hover = null,
  questR = { right: 0, bottom: 0 },
  questRT = -9;

function overlay() {
  if (Math.abs(T - questRT) > 0.5 || !questR.right) {
    questRT = T;
    const r = quest.getBoundingClientRect();
    questR = { right: r.right, bottom: r.bottom };
  }
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.clearRect(0, 0, vw, vh);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  if (mode === 'build') buildOverlay();
  else if (mode !== 'play' && mode !== 'pause') return;
  const live = mode === 'play' && !open && !pro;
  if (pro && mode === 'play') proOverlay();
  hover = live && mouse ? hit(mouse.x, mouse.y) : null;
  if (hover?.p) {
    if (hover.p.w) {
      const q = scr(hover.p.x, 6, hover.p.y);
      ring(q.x, q.y, 50 * q.s, '#fff6dccc');
    } else shapeOf(hover.p, '#fff6dc1c', '#fff6dccc', 3, 4);
  }
  if (mark && T - mark.t < 0.6) {
    const q = scr(mark.x, 4, mark.y),
      a = (T - mark.t) / 0.6;
    g.globalAlpha = 1 - a;
    ring(q.x, q.y, (34 - 22 * a) * q.s, '#ffe08a', 4);
    ring(q.x, q.y, (14 - 10 * a) * q.s, '#fff');
    g.globalAlpha = 1;
  }
  for (const p of [goal && goal.p, ...queue])
    if (p) {
      const q = scr(p.x, 62, p.y);
      heart(q.x, q.y + Math.sin(T * 5 + p.x) * 2.5, 7, 1);
    }
  if (live) {
    const names = {
      owl: [
        S.stall ? 'Hoots’ stall' + (bang(0) || (mgNews() ? '  !' : '')) : 'Hoots’ stall (closed)',
        OWL.x,
        176,
        OWL.y,
      ],
      cat: ['Nimbus' + bang(1), cat.p[0], cat.p[1] + 86, cat.p[2]],
      tasks: ['Nightly Tasks', BOARD.x, 118, BOARD.y],
      beacon: ['Great Lantern', beaconAt().x, S.beacon[0] ? 196 : 88, beaconAt().y],
    };
    const tb = tableAt(),
      gh = glassAt();
    for (const w of NEWER)
      if (crew[w].on)
        names[w] = [
          CAST[w].n + (S.met[NEWER.indexOf(w)] ? bang(FRIENDS.indexOf(w)) : '  !'),
          crew[w].p[0],
          spotOf(w)?.k === SPOTS[w].k ? SPOTS[w].h : 92,
          crew[w].p[2],
        ];
    if (gh) names.greenhouse = ['Moonlight Greenhouse', gh.x, 186, gh.y];
    const hc = chestAt();
    if (hc) names.chest = ['Harvest Chest' + (S.chest.dust ? ': ' + S.chest.dust : ''), hc.x, 62, hc.y];
    if (tb) names.alchemy = ['Alchemy table', tb.x, 104, tb.y];
    if (zoneOpen(1) && !fishing)
      names.jetty = [S.mire.jetty ? 'Starlight Fishing Pond' : 'Old jetty', JETTY.x, 64, JETTY.y - 40];
    for (const k in PLACES) {
      const o = gladeAt(k);
      if (o && !(/lamp\d$/.test(k) && gladeLit(k)))
        names[k] = [
          KIND[k].n +
            ((k === 'postbox' && S.glade.wait >= 0) || arcNews(k) || (k === 'bakery' && questReady(5))
              ? '  !'
              : ''),
          o.x,
          KIND[k].h + 18,
          o.y,
        ];
    }
    riverNames(names);
    if (S.market.s || marketOpen()) {
      const q = marketNext() ? '  !' : '',
        M1 = S.market.s;
      names.market = [(M1 ? 'Riverside Market' : 'Old stones') + q, MARKET.x, 76, MARKET.y + 26];
      if (M1 > 2) names.tilestall = ['Silk’s tiles', MARKET.x + MKSTALL[0], 96, MARKET.y + MKSTALL[1]];
      if (M1 > 3) names.snailcaravan = ['Dawdle', MARKET.x + MKSNAIL[0], 122, MARKET.y + MKSNAIL[1]];
    }
    if (roadOpen() && S.road.s !== 1 && S.road.s !== 6) {
      const n = roadN[roadMain()].p,
        q = roadNext() ? '  !' : '';
      if (q || Math.hypot(n[0] - S.x, n[2] - S.y) < 150)
        names.road = [(S.road.s > 1 ? 'Lantern Road' : 'Old lamp post') + q, n[0] + 8, 92, n[2]];
    }
    for (const k in tvN)
      if (S.travelers[k].s && tvN[k].on)
        names[k] = [TRAVELERS[k].n + (S.travelers[k].s === 2 ? '' : '  !'), tvN[k].p[0], 96, tvN[k].p[2]];
    for (const [k, , z] of storySites()) if (k === 'gate') names.gate = ['Waylight', WAY[z].x, 96, WAY[z].y];
    for (const k in ride ? {} : names) {
      const n = names[k],
        q = scr(...n.slice(1));
      if (q.y > -20 && q.x > -60 && q.x < vw + 60 && (zoom > 0.75 || hover?.k === k))
        label(n[0], q.x, q.y, hover?.k === k);
    }
    roadHud(g);
    const o = hover?.k === 'plot' ? { k: 'plot', p: hover.p, x: hover.p.x, y: hover.p.y } : target();
    if (o && !fishing && (!look3.out || hover?.k === 'plot')) {
      const p = o.p,
        low = turned(0, p ? 46 : 30),
        q = scr(o.x + low.x, 0, o.y + low.y);
      label(
        o.k === 'owl'
          ? S.stall
            ? 'E: trade with Hoots'
            : 'E: help Hoots'
          : o.k === 'cat'
            ? 'E: talk to Nimbus'
            : SPOTS[o.k] || o.k === 'fly'
              ? 'E: talk to ' + CAST[o.k].n
              : o.k === 'tasks'
                ? 'E: read the tasks'
                : SITE_TIP[o.k]
                  ? SITE_TIP[o.k]
                  : !p.s
                    ? plantLabel(p)
                    : ripe(p)
                      ? 'Harvest ' + CROPS[p.c].n
                      : CROPS[p.c].n +
                        ' ' +
                        Math.floor((p.t / CROPS[p.c].time) * 100) +
                        '%' +
                        ((n) => (n ? ', ' + Math.round(mixChance(n, p) * 100) + '% chance of a hybrid' : ''))(
                          partners(p).length,
                        ),
        q.x,
        q.y,
      );
    }
    const lost = (name, hx2, hy2) => {
      if (fishing) return; // nothing to hurry to
      const q = scr(hx2, 60, hy2);
      if (q.x < -40 || q.x > vw + 40 || q.y < -60 || q.y > vh + 60) {
        const d = look3.free ? unturned(hx2 - cam.x, hy2 - cam.y) : unturned(hx2 - S.x, hy2 - S.y),
          a = Math.atan2(d.y, d.x);
        let X = clamp(
            vw / 2 + Math.cos(a) * vw,
            Math.max(58, name.length * 4 + 42),
            vw - (vw > 760 ? 150 : 140),
          ),
          Y = clamp(vh / 2 + Math.sin(a) * vh, vw > 760 ? 190 : 120, vh - 130);
        // keep clear of the story and task boxes
        if (X < questR.right + 50 && Y < questR.bottom + 24) Y = questR.bottom + 24;
        label(name, X, Y);
        g.save();
        g.translate(X + Math.cos(a) * (name.length * 4 + 27), Y + Math.sin(a) * 27);
        g.rotate(a);
        g.beginPath();
        g.moveTo(9, 0);
        g.lineTo(-5, -7);
        g.lineTo(-5, 7);
        g.closePath();
        g.fillStyle = '#ffd98a';
        g.fill();
        g.strokeStyle = '#6b3f35';
        g.lineWidth = 2;
        g.stroke();
        g.restore();
      }
    };
    lost('Home', HOME.x, HOME.y);
    // somebody you have not met yet
    for (const w of NEWER)
      if (crew[w].on && !S.met[NEWER.indexOf(w)]) {
        lost('Someone new', crew[w].p[0], crew[w].p[2]);
        const a = scr(crew[w].p[0], SPOTS[w].h + 26, crew[w].p[2]);
        if (a.s > 0) spotArrow(a.x, a.y);
      }
    if (!S.glassSeen && glassT > 6.5) {
      const o = glassAt();
      if (o) {
        lost('Greenhouse', o.x, o.y);
        const a = scr(o.x, 214, o.y);
        if (a.s > 0) spotArrow(a.x, a.y);
      }
    }
    {
      for (const [n, x, y] of sideNow()?.at || []) {
        lost(n, x, y);
        const a = scr(x, 62, y);
        if (a.s > 0) spotArrow(a.x, a.y);
      }
      const w = S.mg.s === 3 && mgTrack >= 0 && mgStone(mgTrack);
      if (w) {
        lost('A missing stone', w.x, w.y);
        const a = scr(w.x, 46, w.y);
        if (a.s > 0) spotArrow(a.x, a.y);
      }
      const q = questSpot(track);
      if (q) {
        lost(CAST[FRIENDS[track]].n + '’s story'.replace('’s', track ? '’s' : '’'), q.x, q.y);
        const a = scr(q.x, 56, q.y);
        if (a.s > 0) spotArrow(a.x, a.y);
      } else track = -1;
    }
    {
      const s = storySpot();
      if (s && Math.hypot(s[1] - HOME.x, s[2] - HOME.y) > 10) lost(s[0], s[1], s[2]);
      if (s) {
        // a small bouncing arrow over the place you need
        const q = scr(
            s[1],
            s[0] === 'Moonshard'
              ? 44
              : s[0] === 'Pond'
                ? 40
                : s[0] === 'Nimbus'
                  ? 250
                  : s[0] === 'Waylight'
                    ? 118
                    : s[0] === 'Great Lantern'
                      ? S.beacon[0]
                        ? 218
                        : 110
                      : 198,
            s[2],
          ),
          y = q.y - 14 + Math.sin(T * 4) * 5;
        g.beginPath();
        g.moveTo(q.x - 10, y - 9);
        g.lineTo(q.x + 10, y - 9);
        g.lineTo(q.x, y + 6);
        g.closePath();
        g.lineJoin = 'round';
        g.lineWidth = 5;
        g.strokeStyle = '#6b3f35';
        g.stroke();
        g.fillStyle = '#ffd98a';
        g.fill();
      }
    }
    {
      const f = S.frags.map((f) => [Math.hypot(f.x - S.x, f.y - S.y), f]).sort((a, b) => a[0] - b[0])[0];
      if (f && f[0] < 1500) lost('Star Fragment', f[1].x, f[1].y);
    }
    if (tipT > 0 && !look3.out) {
      const q = scr(fly3.p[0], fly3.p[1] + 34, fly3.p[2]);
      label(tip, q.x, q.y);
    } else if (hover?.k === 'fly') {
      const q = scr(fly3.p[0], fly3.p[1] + 34, fly3.p[2]);
      label('Pip', q.x, q.y, true);
    }
  }
  for (const p of pops) {
    if (p.a < 0) continue;
    const q = scr(p.x, p.y + (1 - Math.pow(1 - Math.min(1, p.a / 1.5), 2)) * 52, p.z),
      al = clamp((1.5 - p.a) * 2, 0, 1);
    if (p.heart) {
      heart(q.x, q.y, 5 + Math.min(1, p.a * 6) * 2, al);
      continue;
    }
    const k = p.k * (p.a < 0.14 ? (p.a / 0.14) * 1.25 : 1.25 - 0.25 * Math.min(1, (p.a - 0.14) / 0.12));
    g.save();
    g.translate(q.x, q.y);
    g.scale(k, k);
    g.globalAlpha = al;
    g.font = '700 23px ' + FONT;
    g.lineJoin = 'round';
    g.strokeStyle = '#5e3529';
    g.lineWidth = 6;
    g.strokeText(p.t, 0, 0);
    g.fillStyle = p.c;
    g.fillText(p.t, 0, 0);
    g.restore();
  }
}

function drawGallery(dt) {
  if (gal.todo.length)
    for (let i = 0; i < 3 && gal.todo.length; i++) {
      const n = gal.todo.shift(),
        c = snap(MODELS[n][0], 132);
      c.className = 'ph';
      $('thumbs').children[n].firstChild.replaceWith(c);
    }
  gal.rest += dt;
  if (!gal.drag && gal.rest > 1.6) gal.spin += dt * 0.32 * Math.min(1, gal.rest - 1.6);
  gal.z += (gal.zoom - gal.z) * Math.min(1, dt * 9);
  const wide = vw > 760,
    pw = wide ? Math.min(400, vw * 0.42) : 0,
    ph = wide ? 0 : vh * 0.46,
    q = dpr * quality,
    w = ((vw - pw) * q) | 0,
    h = ((vh - ph) * q) | 0;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, cv.width, cv.height);
  viewY = wide ? 0 : glc.height - h;
  drawModel(MODELS[gal.i][0], w, h, T, null, {
    yaw: gal.yaw,
    pitch: gal.pitch,
    spin: gal.spin,
    zoom:
      gal.z *
      (wide
        ? clamp(((vh - 215) / vh) * 1.12, 0.6, 1)
        : clamp(((vh - ph - 175) / (vh - ph)) * 1.12, 0.5, 0.95)),
    mood: MODELS[gal.i][3],
    lift: wide ? 225 / vh : 185 / (vh - ph),
    stage: true,
    old: gal.old,
  });
  viewY = 0;
}

let last = 0,
  auto = 0;

function loop(t) {
  const raw = t - last;
  if (mode !== 'gallery' && raw < 400) {
    slow += raw;
    if (++frames === 80) {
      if (slow / 80 > 27 && quality > 0.55) {
        quality *= 0.8;
        resize();
      }
      // still very slow at the lowest quality: the plain look is lighter
      else if (slow / 80 > 45 && story) storybook(false);
      slow = frames = 0;
    }
  }
  const dt = Math.min(0.05, (t - last) / 1000 || 0);
  last = t;
  if (mode === 'play') update(dt);
  else if (dt && mode !== 'pause' && mode !== 'gallery' && mode !== 'photo') critterTick(dt, false);
  else if (mode === 'photo'); // everybody holds still
  else if (mode !== 'pause') {
    T += dt;
    if (mode === 'title') {
      fly.x += (HOME.x + 90 + Math.cos(T * 0.5) * 190 - fly.x) * dt * 1.5;
      fly.y += (HOME.y + 155 + Math.sin(T * 0.8) * 70 - fly.y) * dt * 1.5;
    }
  }
  if (mode !== 'pause') drift(dt);
  if (mode === 'gallery') drawGallery(dt);
  else if (mode === 'sky') {
    if (sv.t < 1) scene(0);
    skyFrame(dt);
  } else {
    scene(mode === 'pause' ? 0 : dt);
    overlay();
  }
  lunaArrow(dt);
  if (mode === 'play') {
    hud();
    tickTalk(dt);
    miniTick(dt);
  }
  if (mode === 'build') buildTick(dt);
  if (mode === 'photo') {
    if ((shot.t -= dt) <= 0) $('shot').classList.remove('on');
    sidePhoto();
  }
  cv.style.cursor =
    mode === 'photo'
      ? shot.t > 0
        ? 'grab'
        : 'none'
      : mode === 'gallery'
        ? gal.drag
          ? 'grabbing'
          : 'grab'
        : orb
          ? 'grabbing'
          : (mode === 'build' ? bld.hover || bld.held : hover)
            ? POINT
            : ARROW;
  if ((auto += dt) > 8) {
    auto = 0;
    if (mode === 'play') save(true);
  }
  requestAnimationFrame(loop);
}

const cur = (f, h) =>
    `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='34' height='34'><path d='M4 3 L28 16 L17 18.5 L12 29 Z' fill='${f}' stroke='#6b3f35' stroke-width='3.2' stroke-linejoin='round'/>${h}</svg>`)}") 4 3,pointer`,
  ARROW = cur('#ffe49a', ''),
  POINT = cur('#ffb7cf', "<circle cx='27' cy='7' r='4' fill='#ffe49a' stroke='#6b3f35' stroke-width='2'/>");

addEventListener('pagehide', () => {
  if (mode === 'play') save(true);
});

zoom = set.zoom;

syncLayout();

zone = openZone(S.x, S.y);

cam.x = S.x;

cam.y = S.y - 80;

fillTasks();

show('title');

requestAnimationFrame(loop);
