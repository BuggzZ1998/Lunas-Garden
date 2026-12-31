/* Luna's Garden: engine.js (load 1st)
   Maths, WebGL2 shaders and buffers, shape builders, the Node tree and render(). */

/* ===== Small 3D engine (WebGL2): rounded shapes, warm outlines, soft shadows, glows ===== */
const $ = (id) => document.getElementById(id),
  TAU = Math.PI * 2,
  clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
  lerp = (a, b, t) => a + (b - a) * t;

const rnd = (a, b) => a + Math.random() * (b - a),
  pick = (a) => a[(Math.random() * a.length) | 0];

let seedN = 7;

const sr = (a = 0, b = 1) => {
  seedN = (seedN * 16807) % 2147483647;
  return a + (b - a) * (seedN / 2147483647);
}; // same scenery every time

const glc = $('gl'),
  gl = glc.getContext('webgl2', { antialias: true, alpha: true, powerPreference: 'high-performance' });

if (!gl) {
  $('nogl').hidden = false;
  throw new Error('WebGL2 is not available');
}

glc.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
  $('nogl').textContent = 'The graphics paused. Your garden is saved, so reload the page to carry on.';
  $('nogl').hidden = false;
});

// --- matrices (column-major) ---
const mul = (o, a, b) => {
  for (let c = 0; c < 4; c++) {
    const x = b[c * 4],
      y = b[c * 4 + 1],
      z = b[c * 4 + 2],
      w = b[c * 4 + 3];
    for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * x + a[r + 4] * y + a[r + 8] * z + a[r + 12] * w;
  }
  return o;
};

const M4 = () => new Float32Array(16),
  ID = M4();

ID[0] = ID[5] = ID[10] = ID[15] = 1;

function compose(o, p, r, s) {
  const a = Math.cos(r[0]),
    b = Math.sin(r[0]),
    c = Math.cos(r[1]),
    d = Math.sin(r[1]),
    e = Math.cos(r[2]),
    f = Math.sin(r[2]);
  o[0] = c * e * s[0];
  o[1] = (a * f + b * d * e) * s[0];
  o[2] = (b * f - a * d * e) * s[0];
  o[3] = 0;
  o[4] = -c * f * s[1];
  o[5] = (a * e - b * d * f) * s[1];
  o[6] = (b * e + a * d * f) * s[1];
  o[7] = 0;
  o[8] = d * s[2];
  o[9] = -b * c * s[2];
  o[10] = a * c * s[2];
  o[11] = 0;
  o[12] = p[0];
  o[13] = p[1];
  o[14] = p[2];
  o[15] = 1;
  return o;
}

const nrm = (v) => {
    const l = Math.hypot(...v) || 1;
    return v.map((x) => x / l);
  },
  cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

function look(e, t, out = M4()) {
  const z = nrm([e[0] - t[0], e[1] - t[1], e[2] - t[2]]),
    x = nrm(cross([0, 1, 0], z)),
    y = cross(z, x),
    d = (v) => -(v[0] * e[0] + v[1] * e[1] + v[2] * e[2]);
  out[0] = x[0];
  out[1] = y[0];
  out[2] = z[0];
  out[4] = x[1];
  out[5] = y[1];
  out[6] = z[1];
  out[8] = x[2];
  out[9] = y[2];
  out[10] = z[2];
  out[12] = d(x);
  out[13] = d(y);
  out[14] = d(z);
  out[3] = out[7] = out[11] = 0;
  out[15] = 1;
  return out;
}

function persp(f, a, n, r, o = M4()) {
  const t = 1 / Math.tan(f / 2);
  o[0] = t / a;
  o[5] = t;
  o[10] = (r + n) / (n - r);
  o[11] = -1;
  o[14] = (2 * r * n) / (n - r);
  return o;
}

function ortho(h, n, f, o = M4()) {
  o[0] = o[5] = 1 / h;
  o[10] = -2 / (f - n);
  o[14] = -(f + n) / (f - n);
  o[15] = 1;
  return o;
}

// --- colours: hex to linear light ---
const cols = {},
  C = (h) =>
    cols[h] || (cols[h] = [1, 3, 5].map((i) => Math.pow(parseInt(h.slice(i, i + 2), 16) / 255, 2.2)));

// true while the Storybook Test look is on (V key). Everything for it is in the section near the end of this file
let story = false;

// --- shapes. Each point is a "core" position plus a direction, so every edge is truly rounded ---
const GEO = [];

function mesh(V, F) {
  // V: [cx,cy,cz,nx,ny,nz]
  const v = new Float32Array(V.flat()),
    at = (i) => [0, 1, 2].map((k) => V[i][k] * 0.8 + V[i][k + 3] * 0.2),
    idx = [];
  for (const [a, b, c] of F) {
    const A = at(a),
      B = at(b),
      D = at(c),
      n = cross(
        [0, 1, 2].map((k) => B[k] - A[k]),
        [0, 1, 2].map((k) => D[k] - A[k]),
      ),
      d = [3, 4, 5].reduce((s, k) => s + n[k - 3] * (V[a][k] + V[b][k] + V[c][k]), 0);
    if (Math.hypot(...n) < 1e-9) continue;
    d < 0 ? idx.push(a, c, b) : idx.push(a, b, c);
  }
  const g = {
    n: idx.length,
    vb: gl.createBuffer(),
    ib: gl.createBuffer(),
    inst: gl.createBuffer(),
    vao: gl.createVertexArray(),
    op: bucket(),
    det: bucket(),
    al: bucket(),
  };
  gl.bindVertexArray(g.vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, g.vb);
  gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW);
  for (let i = 0; i < 2; i++) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 24, i * 12);
  }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, g.ib);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
  gl.bindBuffer(gl.ARRAY_BUFFER, g.inst);
  for (let i = 0; i < 7; i++) {
    gl.enableVertexAttribArray(2 + i);
    gl.vertexAttribPointer(2 + i, 4, gl.FLOAT, false, 112, i * 16);
    gl.vertexAttribDivisor(2 + i, 1);
  }
  gl.bindVertexArray(null);
  GEO.push(g);
  return g;
}

function bucket() {
  return { d: new Float32Array(112), n: 0 };
}

function push(b, a) {
  const need = b.n + a.length;
  if (need > b.d.length) {
    const d = new Float32Array(Math.max(need, b.d.length * 2));
    d.set(b.d);
    b.d = d;
  }
  b.d.set(a, b.n);
  b.n = need;
}

const grid = (V, w, h, wrap) => {
  const F = [];
  for (let j = 0; j < h - 1; j++)
    for (let i = 0; i < w - (wrap ? 0 : 1); i++) {
      const a = j * w + i,
        b = j * w + ((i + 1) % w),
        c = a + w,
        d = b + w;
      F.push([a, b, c], [b, d, c]);
    }
  return F;
};

// outline with rounded corners: returns [x,y,nx,ny]
function arcs(P, closed, step = 0.42) {
  const out = [],
    n = P.length;
  const nor = (a, b) => {
    const x = b[0] - a[0],
      y = b[1] - a[1],
      l = Math.hypot(x, y) || 1;
    return Math.atan2(-x / l, y / l);
  };
  for (let i = 0; i < n; i++) {
    const a = closed || i > 0 ? nor(P[(i - 1 + n) % n], P[i]) : null,
      b = closed || i < n - 1 ? nor(P[i], P[(i + 1) % n]) : null,
      s = a === null ? (P[i][0] ? b : -Math.PI / 2) : a,
      e = b === null ? (P[i][0] ? a : Math.PI / 2) : b;
    let d = e - s;
    d = Math.atan2(Math.sin(d), Math.cos(d));
    const k = Math.abs(d) < 0.3 ? 0 : Math.ceil(Math.abs(d) / step);
    if (!k) out.push([...P[i], Math.cos(s + d / 2), Math.sin(s + d / 2)]);
    else
      for (let j = 0; j <= k; j++) out.push([...P[i], Math.cos(s + (d * j) / k), Math.sin(s + (d * j) / k)]);
  }
  return out;
}

function lathe(P, seg = 28, step) {
  const L = arcs(P, false, step),
    V = [];
  for (const [r, y, nr, ny] of L)
    for (let i = 0; i < seg; i++) {
      const a = (i * TAU) / seg,
        c = Math.cos(a),
        s = Math.sin(a);
      V.push([r * c, y, r * s, nr * c, ny, nr * s]);
    }
  return mesh(V, grid(V, seg, L.length, true));
}

const flat = (g) => {
  g.flat = true;
  return g;
};

function ballG(seg, ring) {
  const V = [];
  for (let j = 0; j <= ring; j++)
    for (let i = 0; i < seg; i++) {
      const p = (j / ring) * Math.PI,
        a = (i * TAU) / seg,
        n = [Math.sin(p) * Math.cos(a), -Math.cos(p), Math.sin(p) * Math.sin(a)];
      V.push([...n, ...n]);
    }
  return flat(mesh(V, grid(V, seg, ring + 1, true)));
}

// free-form shape: bend a ball with fn, then work out smooth normals
function solid(P, F) {
  const N = P.map(() => [0, 0, 0]),
    key = (p) => p.map((v) => Math.round(v * 2e3)).join(),
    same = {};
  let out = 0;
  for (const [a, b, c] of F) {
    const n = cross(
      P[b].map((v, i) => v - P[a][i]),
      P[c].map((v, i) => v - P[a][i]),
    );
    for (const i of [a, b, c]) for (let k = 0; k < 3; k++) N[i][k] += n[k];
    out += n[0] * P[a][0] + n[1] * P[a][1] + n[2] * P[a][2];
  }
  P.forEach((p, i) => {
    const s = same[key(p)] || (same[key(p)] = [0, 0, 0]);
    for (let k = 0; k < 3; k++) s[k] += N[i][k];
  });
  return flat(
    mesh(
      P.map((p) => [...p, ...nrm(same[key(p)].map((v) => (out < 0 ? -v : v)))]),
      F,
    ),
  );
}

function shape(fn, seg = 16, ring = 11) {
  const P = [];
  for (let j = 0; j <= ring; j++)
    for (let i = 0; i < seg; i++) {
      const p = (j / ring) * Math.PI,
        a = (i * TAU) / seg;
      P.push(
        fn([Math.sin(p) * Math.cos(a), -Math.cos(p), Math.sin(p) * Math.sin(a)], (1 - Math.cos(p)) / 2, a),
      );
    }
  return solid(P, grid(P, seg, ring + 1, true));
}

function torus(rad, seg = 30, k = 8) {
  const V = [];
  for (let j = 0; j <= k; j++)
    for (let i = 0; i < seg; i++) {
      const a = (i * TAU) / seg,
        b = (j * TAU) / k,
        n = [Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b)];
      V.push([Math.cos(a) + n[0] * rad, n[1] * rad, Math.sin(a) + n[2] * rad, ...n]);
    }
  return flat(mesh(V, grid(V, seg, k + 1, true)));
}

function extrude(P, mid = [0, 0], step, A = [-1, -0.66, -0.33, 0, 0, 0.33, 0.66, 1]) {
  const half = A.length / 2,
    L = arcs(P, true, step),
    w = L.length,
    V = [];
  A.forEach((q, j) => {
    const t = (q * Math.PI) / 2;
    for (const [x, y, a, b] of L)
      V.push([x, y, j < half ? -1 : 1, a * Math.cos(t), b * Math.cos(t), Math.sin(t)]);
  });
  const F = grid(V, w, A.length, true);
  for (const z of [-1, 1]) {
    const m = V.length;
    V.push([...mid, z, 0, 0, z]);
    const o = z < 0 ? 0 : (A.length - 1) * w;
    for (let i = 0; i < w; i++) F.push([m, o + i, o + ((i + 1) % w)]);
  }
  return mesh(V, F);
}

const curve = (P, k = 5) => {
  const o = [];
  for (let i = 0; i < P.length - 1; i++) {
    const a = P[Math.max(0, i - 1)],
      b = P[i],
      c = P[i + 1],
      d = P[Math.min(P.length - 1, i + 2)];
    for (let j = 0; j < k; j++) {
      const t = j / k;
      o.push(
        b.map(
          (_, q) =>
            0.5 *
            (2 * b[q] +
              (c[q] - a[q]) * t +
              (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t +
              (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t),
        ),
      );
    }
  }
  o.push(P[P.length - 1]);
  return o;
};

const tang = (P, i) => nrm(P[Math.min(P.length - 1, i + 1)].map((v, k) => v - P[Math.max(0, i - 1)][k]));

function sheet(P) {
  const V = [],
    A = [0, 0.17, 0.33, 0.5, 0.67, 0.83, 1, 1, 1.17, 1.33, 1.5, 1.67, 1.83, 2].map((a) => a * Math.PI),
    z = [1, 1, 1, 1, 1, 1, 1, -1, -1, -1, -1, -1, -1, -1];
  let rows = 0;
  const ring = (p, t, e) => {
    rows++;
    A.forEach((a, i) => {
      const ca = Math.cos(a) * Math.cos(e),
        s = Math.sin(a) * Math.cos(e);
      V.push([p[0], p[1], z[i], -t[1] * ca + t[0] * Math.sin(e), t[0] * ca + t[1] * Math.sin(e), s]);
    });
  };
  [-1.55, -0.8].forEach((e) => ring(P[0], tang(P, 0), e));
  P.forEach((p, i) => ring(p, tang(P, i), 0));
  [0.8, 1.55].forEach((e) => ring(P[P.length - 1], tang(P, P.length - 1), e));
  return mesh(V, grid(V, A.length, rows, true));
}

function tube(P, rad, seg = 10) {
  P = P.map((p) => (p.length < 3 ? [...p, 0] : p));
  const V = [],
    n = P.length;
  let rows = 0;
  P.forEach((p, i) => {
    const t = tang(P, i),
      u = nrm(Math.abs(t[2]) < 0.9 ? cross(t, [0, 0, 1]) : cross(t, [1, 0, 0])),
      v = cross(t, u),
      r = rad(i / (n - 1));
    const ring = (e) => {
      rows++;
      for (let k = 0; k < seg; k++) {
        const a = (k * TAU) / seg,
          q = [0, 1, 2].map(
            (j) => (u[j] * Math.cos(a) + v[j] * Math.sin(a)) * Math.cos(e) + t[j] * Math.sin(e),
          );
        V.push([p[0] + q[0] * r, p[1] + q[1] * r, p[2] + q[2] * r, ...q]);
      }
    };
    if (!i) [-1.55, -0.8].forEach(ring);
    ring(0);
    if (i === n - 1) [0.8, 1.55].forEach(ring);
  });
  return flat(mesh(V, grid(V, seg, rows, true)));
}

// --- scene pieces ---
class Node {
  constructor(x = 0, y = 0, z = 0) {
    this.p = [x, y, z];
    this.r = [0, 0, 0];
    this.s = [1, 1, 1];
    this.k = [];
    this.on = true;
    this.w = M4();
    this.l = M4();
  }
  add(n) {
    this.k.push(n);
    return n;
  }
}

// glows live in one Float32Array that is reused every frame: x,y,z,size,r,g,b,strength
let sprA = new Float32Array(8 * 512),
  sprN = 0,
  veilN = 0, // the first veilN glows are mist and aurora, drawn softly over everything
  fogN = 0; // and the first fogN of those are thick mist, which covers what is behind it instead of adding light

function spr(x, y, z, s, r, g, b, a) {
  let i = sprN * 8;
  if (i + 8 > sprA.length) {
    const d = new Float32Array(sprA.length * 2);
    d.set(sprA);
    sprA = d;
  }
  sprA[i] = x;
  sprA[i + 1] = y;
  sprA[i + 2] = z;
  sprA[i + 3] = s;
  sprA[i + 4] = r;
  sprA[i + 5] = g;
  sprA[i + 6] = b;
  sprA[i + 7] = a;
  sprN++;
}

function writeInst(n) {
  const q = n.g,
    a = n.buf || (n.buf = new Float32Array(28));
  a.set(n.w);
  a[16] = q.h[0];
  a[17] = q.h[1];
  a[18] = q.h[2];
  a[19] = q.rad;
  a[20] = q.c[0];
  a[21] = q.c[1];
  a[22] = q.c[2];
  a[23] = q.e;
  a[24] = q.sway;
  a[25] = q.o;
  a[26] = q.a;
  // 16 tells the storybook look that this part is wood, and se tells the seasons what kind of thing it is (see tagSeason)
  a[27] = q.sp + (story && q.wd ? 16 : 0) + (q.se || 0) * 32;
  return a;
}

function walkTree(n, pw, out) {
  if (!n.on) return;
  compose(n.l, n.p, n.r, n.s);
  mul(n.w, pw, n.l);
  if (n.g) {
    const a = writeInst(n);
    const b = n.g.a < 1 ? n.g.geo.al : n.g.o ? n.g.geo.op : n.g.geo.det;
    out ? out.push([b, a.slice()]) : push(b, a);
  }
  if (n.glow) {
    const q = n.glow,
      c = q[1];
    out
      ? out.gl.push([n.w[12], n.w[13], n.w[14], q[0], c[0], c[1], c[2], q[2]])
      : spr(n.w[12], n.w[13], n.w[14], q[0], c[0], c[1], c[2], q[2]);
  }
  for (const c of n.k) walkTree(c, n.w, out);
}

function collect(list, m, sx, sy, fx, fz, far) {
  for (const n of list) {
    if (!n.on) continue;
    const x = n.p[0],
      z = n.p[2],
      R = n.wide || 90,
      w = m[3] * x + m[7] * 40 + m[11] * z + m[15];
    if (
      w < -R ||
      Math.abs(m[0] * x + m[4] * 40 + m[8] * z + m[12]) > w + R * sx ||
      Math.abs(m[1] * x + m[5] * 40 + m[9] * z + m[13]) > w + R * sy * 1.3 ||
      Math.hypot((x - fx) * 0.8, z - fz) > far + R
    )
      continue;
    if (n.still) {
      if (!n.cache) {
        const o = [];
        o.gl = [];
        walkTree(n, ID, o);
        n.cache = o;
      }
      for (const [b, a] of n.cache) push(b, a);
      for (const s of n.cache.gl) spr(...s);
    } else walkTree(n, ID);
  }
}

// --- shaders ---
// How wide the wild land between two biomes is. game.js opens the valley by this much at each border
const GAP = 560;

const LN = 16,
  COMMON = `#version 300 es
precision highp float;precision highp sampler2DShadow;
uniform mat4 vp,lvp;uniform vec3 eye,focus,skyA,gndA,moonC,moonD,fogC;uniform vec2 fogR;uniform vec4 wb,grd,sea,hole,mir;uniform vec2 mil;uniform float time,ow,plain;
uniform vec4 lp[${LN}];uniform vec3 lc[${LN}];uniform sampler2DShadow sh;
`,
  LIGHT = `
float shadow(vec3 w,float nl){if(plain>.5)return 1.;vec4 q=lvp*vec4(w,1.);vec3 p=q.xyz*.5+.5;if(any(greaterThan(abs(p-.5),vec3(.495))))return 1.;p.z-=.0012+.002*(1.-nl);float s=0.;
for(int i=0;i<9;i++){vec2 o=vec2(float(i%3)-1.,float(i/3)-1.)*1.7/2048.;s+=texture(sh,vec3(p.xy+o,p.z));}return s/9.;}
vec3 lamps(vec3 w,vec3 n,float wrap){vec3 c=vec3(0.);for(int i=0;i<${LN};i++){float r=lp[i].w;if(r<=0.)continue;vec3 d=lp[i].xyz-w;float q=dot(d,d)/(r*r);if(q>=1.)continue;float a=(1.-q)*(1.-q);
float b=floor(a*5.+.5)/5.;a=mix(a,mix(b,a,smoothstep(.0,.5,abs(fract(a*5.)-.5))),.35);float l=dot(n,normalize(d))*(1.-wrap)+wrap;c+=lc[i]*a*max(l,0.);}return c/(1.+.38*max(c.r,max(c.g,c.b)));}
vec3 tone(vec3 c){c=c*1.18/(1.+c*.42);return pow(c,vec3(1./2.2));}
vec3 haze(vec3 c,vec3 w){float gx=w.x-clamp(w.x-590.,0.,${GAP}.)-clamp(w.x-${1130 + GAP}.,0.,${GAP}.);vec2 e=abs((vec2(gx,w.z)-wb.xy)/wb.zw);c=mix(c,fogC*1.3+.008,smoothstep(1.03,1.27,pow(dot(e*e,e),.33333))*.9*(1.-hole.w*(1.-smoothstep(hole.z*.45,hole.z,length(w.xz-hole.xy)))));return mix(c,fogC,smoothstep(fogR.x,fogR.y,length((w.xz-focus.xz)*vec2(.8,1.))));}
`,
  VERT =
    COMMON +
    `layout(location=0)in vec3 c;layout(location=1)in vec3 n;layout(location=2)in mat4 m;layout(location=6)in vec4 sz;layout(location=7)in vec4 col;layout(location=8)in vec4 mi;
out vec3 W,NN,L;flat out vec4 K,Q,Z;
void main(){vec3 nn=normalize(n/sz.xyz);vec3 p=c*max(sz.xyz-sz.w,vec3(0.))+nn*(sz.w+ow*mi.y);vec4 w=m*vec4(p,1.);
w.x+=(sin(time*1.5+w.x*.012+w.z*.017)+.4*sin(time*3.1+w.x*.03))*mi.x*max(w.y,0.);W=w.xyz;NN=mat3(m)*nn;K=col;Q=mi;Z=sz;L=p;gl_Position=vp*w;}`;

// All the water in the game: painted water, the river, ponds, the well and the fountain.
// p is the place on the map. d is how deep it is: about .35 at the bank, 1 in the middle.
// v is how far the view slides over the ground for each step down, so the bed really looks lower than the surface.
// The bed is a mix of rippled sand, dirt and pebbles, and it shows most near the bank
const WATER = `float hh(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.3);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}
vec2 slope(vec3 e,vec3 w){vec3 q=w-e;vec2 s=q.xz/max(-q.y,1.);return s*min(1.,1.6/max(length(s),.01));}
vec3 waters(vec2 p,float d,vec2 v){float dp=smoothstep(.4,.95,d);vec2 b=p+v*(4.+20.*dp)+(vec2(vn(p/17.+time*.24),vn(p/17.+40.-time*.2))-.5)*5.;
float sa=smoothstep(.36,.62,vn(b/62.)*.65+vn(b/23.+9.)*.35),ri=.5+.5*sin((b.y+(vn(b/27.)-.5)*40.)*.48);
vec3 bed=mix(mix(vec3(.4,.33,.31),vec3(.6,.49,.42),vn(b/11.)*.6+vn(b/4.)*.4),mix(vec3(.74,.64,.48),vec3(.95,.86,.68),ri*.6+vn(b/8.)*.4),sa);
vec2 k=b/14.,ci=floor(k),q=(fract(k)-.5-(vec2(hh(ci),hh(ci+7.))-.5)*.5)*vec2(.8,1.15);float on=step(.5,hh(ci+3.)),R=.13+.13*hh(ci+5.);
bed=mix(bed,bed*.62,on*(1.-smoothstep(R,R+.12,length(q-vec2(.03,.06)))));
bed=mix(bed,mix(vec3(.5,.47,.52),vec3(.94,.87,.8),hh(ci+11.))*(1.05-q.y*.9),on*(1.-smoothstep(R-.04,R,length(q))));
vec3 wc=mix(vec3(.36,.8,.84),vec3(.17,.55,.74),smoothstep(.42,1.02,d+(vn(p/24.+time*.12)-.5)*.35));
wc=mix(bed*mix(vec3(.82,1.02,1.02),vec3(.38,.86,1.08),dp),wc*vec3(.9,1.04,1.12),mix(.24,.56,dp));
float rp=.5+.5*sin(time*1.3+vn(p/45.)*9.+d*16.);
wc+=vec3(.3,.32,.3)*(smoothstep(.36,.4,d)-smoothstep(.41,.5,d))*(.35+.65*rp);
wc+=.15*smoothstep(.72,.8,vn(p/vec2(21.,9.)+vec2(time*.22,time*.09)))*smoothstep(.5,.8,d);
// thin ice along the banks in winter
return mix(wc,mix(vec3(.74,.86,.93),vec3(.9,.95,.98),vn(p/9.)),sea.w*smoothstep(.74,.44,d+(vn(p/14.)-.5)*.24)*.85);}
`;

const FRAG =
  COMMON +
  LIGHT +
  WATER +
  `in vec3 W,NN,L;flat in vec4 K,Q,Z;out vec4 o;
float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float nz(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
// The four seasons. sea holds how much of spring, summer, autumn and winter there is right now, so one melts into the next.
// F: 1 leaves, 2 evergreens, 3 grass, 4 roofs, 5 fences and posts, 6 ponds, 7 rocks. Anything without a number never changes
vec3 season(vec3 a,int F,vec3 n,vec3 L,vec3 u,vec3 O,vec3 W){float ss=dot(sea,vec4(1.));if(ss<=0.)return a;
float y=dot(a,vec3(.3,.59,.11)),q=smoothstep(.25,.75,nz(vec3(W.xz*.016,3.))),f=nz(L*.16+O);vec3 b=a*ss;
if(F==1){b=sea.x*y*1.42*mix(vec3(.55,1.36,.4),vec3(.78,1.28,.34),f)+sea.y*y*.98*mix(vec3(.27,1.36,.5),vec3(.42,1.3,.42),f)
+sea.z*y*mix(mix(vec3(2.55,1.36,.15),vec3(2.7,.98,.14),f),mix(vec3(2.72,.62,.2),vec3(2.4,.46,.24),f),q)+sea.w*mix(vec3(y),a,.5)*vec3(1.,1.08,1.14);
vec3 ce=L*.17+O,id=floor(ce),jt=fract(ce)-.5-(vec3(h3(id),h3(id+3.),h3(id+7.))-.5)*.5;
b=mix(b,vec3(.95,.84,.86),sea.x*smoothstep(.25,.16,length(jt))*step(.55,h3(id+11.))*smoothstep(.45,.6,q)*.92);}
else if(F==2)b=sea.x*a*vec3(1.02,1.14,1.02)+sea.y*a+sea.z*a*vec3(1.12,1.,.88)+sea.w*mix(vec3(y),a,.62)*vec3(1.,1.05,1.12);
else if(F==3){float gm=smoothstep(.0,.1,a.g-a.r);b=mix(a*ss,sea.x*y*1.25*vec3(.55,1.3,.6)+sea.y*y*vec3(.24,1.34,.78)+sea.z*y*1.12*vec3(1.35,1.02,.3)+sea.w*mix(vec3(y)*vec3(.95,1.1,1.2),vec3(.6,.7,.82),.25+.55*smoothstep(-.3,.9,u.y)),gm);}
else if(F==6){float ic=smoothstep(.6,.84,length(u.xz)+(nz(L*.13+O)-.5)*.42),ln=smoothstep(.035,.0,abs(nz(L*.09-O)-.5))*smoothstep(.4,.8,length(u.xz));b=mix(a*ss,mix(vec3(.55,.74,.86),vec3(.88,.95,1.),f),sea.w*max(ic*.88,ln*.5));}
float k=F==1?.86:F==2?.9:F==4?.82*smoothstep(26.,52.,W.y):F==5?.9:F==7?.5:0.;
if(k>0.)b=mix(b,vec3(.74,.82,.94),k*sea.w*smoothstep(.3,.72,n.y+(f-.5)*.5));
return a*max(0.,1.-ss)+b;}
void main(){vec3 n=normalize(NN),v=normalize(eye-W);if(!gl_FrontFacing)n=-n;
// surface materials: 1 wood 2 fur 3 stone 4 leaf 5 cloth 6 crystal 7 metal 8 plaster 9 foliage 10 skin 11 water 12 soil 13 feather 14 end grain
int F=int(Q.w)/32,M=int(Q.w)-F*32;float sp=fract(Q.w),fw=length(fwidth(L)),D=1.-smoothstep(.45,1.7,fw),hg=0.,rim=1.,sharp=26.;vec3 a=K.rgb,O=Z.xyz*1.73,u=L/max(Z.xyz,vec3(.01)),em=vec3(1.);float t=u.y*.5+.5;
if(M==1){vec3 q=Z.y>=Z.x&&Z.y>=Z.z?L.xzy:(Z.x>=Z.z?L.yzx:L.xyz);float g=nz(vec3(q.xy*.32,q.z*.035)+O),l=abs(fract(g*5.)-.5)*2.;a*=mix(1.,mix(.74,1.05,smoothstep(.04,.42,l)),D)*mix(.9,1.09,nz(vec3(q.xy*1.1,q.z*.09)+O));hg=smoothstep(.0,.3,l)*.28;}
else if(M==2){float g=nz(vec3(L.x*.85,L.y*.2,L.z*.85)+O),g2=nz(vec3(L.x*.28,L.y*.12,L.z*.28)-O);a*=mix(1.,mix(.84,1.12,g),D)*mix(.92,1.07,g2);hg=g*.55;rim=1.5;}
else if(M==3){float g=nz(L*.22+O),g2=nz(L*.95+O);a*=mix(.82,1.12,g)*mix(1.,mix(.86,1.06,g2),D);a=mix(a,a*vec3(.72,.95,.74),smoothstep(.6,.8,nz(L*.13-O))*.55*step(n.y,.75));hg=g*1.1+g2*.35;}
else if(M==4){float w=abs(u.x),vein=1.-smoothstep(.03,.13,w),side=1.-smoothstep(.0,.16,abs(fract((t-w*.42)*6.)-.5));a*=mix(.66,1.2,smoothstep(.0,1.,t));a*=1.+(vein*.28+side*.13*(1.-vein))*D;em=vec3(.34+t*.72);hg=-(vein*.5+side*.18);rim=.85;}
else if(M==5){float g=nz(L*.13+O),wv=sin(L.x*2.6)*sin(L.y*2.6+L.z*2.6);a*=mix(.88,1.09,g)*(1.+wv*.075*D);hg=g*1.3+wv*.05;}
else if(M==6){vec3 fn=normalize(cross(dFdx(W),dFdy(W)));if(dot(fn,n)<0.)fn=-fn;n=normalize(mix(n,fn,.78));float g=nz(L*.33+O);a=mix(a*.62,a*1.2,smoothstep(.0,.9,t+g*.25-.12));em=vec3(.35+.95*smoothstep(.15,1.,1.-abs(dot(n,v)))+.55*t);rim=2.1;sharp=60.;a+=.22*smoothstep(.8,.93,nz(L*vec3(.9,.16,.9)+O))*D;}
else if(M==7){vec3 r=reflect(-v,n);float b=smoothstep(-.25,.3,sin(r.y*4.2+r.x*1.7));a*=mix(.66,1.28,b);sharp=70.;rim=1.4;hg=nz(L*1.4+O)*.05;}
else if(M==8){a*=mix(.92,1.05,nz(L*.09+O))*mix(1.,mix(.955,1.02,nz(L*.7)),D);hg=nz(L*.4+O)*.35;}
else if(M==9){float g=nz(L*.2+O),g2=nz(L*.52-O),c=smoothstep(.36,.62,g*.45+g2*.55);a*=mix(.76,1.17,c)*mix(.84,1.1,t);hg=(g*1.5+c*1.1);rim=1.3;}
else if(M==10){a*=mix(vec3(.97,.94,.93),vec3(1.03,1.02,1.),nz(L*.12+O));rim=1.35;}
else if(M==11){F=0;rim=.25;float z=min(Z.x,Z.z);vec2 v=slope(eye,W);
mat2 A=mat2(dFdx(W.xz),dFdy(W.xz)),B=mat2(dFdx(L.xz),dFdy(L.xz));float dt=determinant(A);vec2 l=L.xz;
if(abs(dt)>1e-7)l+=B*inverse(A)*v*min(16.,z*.3*sqrt(abs(dt/determinant(B))));
float R=length(l/Z.xz),d=.35+clamp((1.-R)*z/min(30.,z*.6),0.,1.)*.6,k=clamp(24./z,1.,2.);
vec3 wa=waters(W.xz*k+v*8.,d,v)*mix(.72,1.,smoothstep(.35,.62,d)),ea=vec3(.4,.38,.47)*mix(.95,.6,smoothstep(1.,1.12,R))*(.85+.3*vn(W.xz*.3));
if(mir.z>0.&&mir.w>0.){// it lies in the water, so ripples bend it and break its edge
vec2 q=(W.xz-mir.xy)/mir.z;q.y*=.8;q.x+=sin(q.y*9.+time*1.5)*.03+(vn(W.xz*.07+time*.3)-.5)*.08;q.y+=(vn(W.xz*.06+9.-time*.25)-.5)*.06;
float r=length(q),di=1.-smoothstep(.93,1.07,r),ed=(1.-2.*mil.x)*sqrt(max(1.-q.y*q.y,0.)),li=di*smoothstep(-.07,.07,q.x-ed)*smoothstep(.0,.03,mil.x),br=.78+.3*vn(vec2(W.x*.05,W.z*.22+time*.5));
float cr=smoothstep(.24,.16,length(q-vec2(.4,.25)))+smoothstep(.2,.13,length(q-vec2(.25,-.4)))+smoothstep(.22,.14,length(q-vec2(-.35,-.2)));
wa=mix(wa,vec3(1.02,.9,.6)*(1.-.16*min(cr,1.)),li*br*mir.w);wa+=vec3(.5,.55,.6)*(di-li)*-.12*mir.w;wa+=vec3(.4,.38,.28)*exp(-max(r-.9,0.)*3.)*.22*mil.x*mir.w;}
a=pow(mix(wa,ea,smoothstep(.985,1.01,R)),vec3(2.2))*1.3;}
else if(M==12){float g=nz(L*.3+O),g2=nz(L*.85-O);a*=mix(.74,1.14,g*.5+g2*.5);hg=g*1.6+g2*.9*D;}
else if(M==13){float k=floor(6.283*Z.x/7.5+.5),row=L.y/6.2,uu=atan(L.x,L.z)/6.2832*k+.5*mod(floor(row),2.);vec2 c=vec2(fract(uu)-.5,fract(row));float d=length(vec2(c.x*1.15,(1.-c.y)*.86));float e=smoothstep(.62,.8,d);a*=mix(1.,mix(1.08,.72,e)*mix(.92,1.08,h3(vec3(floor(uu),floor(row),3.))),D*.9);hg=-e*.8;rim=1.35;}
else if(M==14){float q=length(L.xz)+nz(L*.4+O)*1.2;a*=mix(1.,mix(.72,1.06,smoothstep(.1,.5,abs(fract(q*.42)-.5)*2.)),D);}
if(F>0)a=season(a,F,n,L,u,O,W);
if(hg!=0.&&D>.01){vec3 px=dFdx(W),py=dFdy(W),r1=cross(py,n),r2=cross(n,px);float dt=dot(px,r1);n=normalize(abs(dt)*n-sign(dt)*(dFdx(hg)*r1+dFdy(hg)*r2)*D);}
float nl=dot(n,moonD),nv=max(dot(n,v),0.);float lit=smoothstep(-.2,.6,nl)*shadow(W,max(nl,0.));vec3 amb=mix(gndA,skyA,n.y*.5+.5)*mix(.72,1.,smoothstep(0.,34.,W.y+plain*40.));
vec3 lm=lamps(W,n,.42);vec3 c=a*(amb+moonC*lit*(1.+lit*(1.-lit)*vec3(.55,.12,-.05))+lm);vec3 h=normalize(moonD+v);float hl=max(dot(n,h),0.);
c+=(smoothstep(.5,.95,pow(hl,sharp))*.8+pow(hl,sharp*.22)*.16)*sp*(.3+.7*lit)*vec3(.56,.52,.54);
c+=pow(1.-nv,2.6)*rim*(skyA*.5+a*.14+lm*a*.25);
c+=a*K.a*em;c=haze(c,W);o=vec4(tone(c)*Q.z,Q.z);}`;

const OUTF =
  COMMON +
  LIGHT +
  `in vec3 W,NN,L;flat in vec4 K,Q,Z;out vec4 o;
void main(){vec3 ink=mix(vec3(.155,.047,.028),K.rgb*.30,.34);vec3 c=ink*(.62+skyA*.5+lamps(W,vec3(0.,1.,0.),1.)*.45);c=haze(c,W);o=vec4(tone(c),1.);}`;

const DEPF = `#version 300 es
precision highp float;out vec4 o;void main(){o=vec4(1.);}`;

const GV =
  COMMON +
  `layout(location=0)in vec2 q;out vec3 W;out vec2 uv;uniform vec4 area;void main(){W=vec3(area.xy+q*area.zw,0.).xzy;uv=q;gl_Position=vp*vec4(W,1.);}`;

const GF =
  COMMON +
  LIGHT +
  `in vec3 W;in vec2 uv;out vec4 o;uniform sampler2D tx,tl;uniform vec4 tla;
${WATER}// the ground you paint in Build Mode: red is grass, green a dirt path, blue shallow water. Gives back how wet it is
vec3 tile(vec2 p){return texture(tl,(p+(vec2(vn(p/31.),vn(p/31.+19.))-.5)*17.-tla.xy)/tla.zw).rgb;}
float painted(inout vec3 t){vec2 p=W.xz;vec3 m=tile(p);if(m.r+m.g+m.b<.02)return 0.;
t=mix(t,mix(vec3(.36,.565,.465),vec3(.45,.66,.54),vn(p/52.)*.7+vn(p/17.)*.3),smoothstep(.3,.42,m.r));
float d=smoothstep(.3,.37,m.g);vec2 k=p/13.,ci=floor(k),q=fract(k)-.5-(vec2(hh(ci),hh(ci+7.))-.5)*.5;float pb=(1.-smoothstep(.17,.23,length(q*vec2(.8,1.2))))*step(.55,hh(ci+3.));
vec3 dc=mix(vec3(.55,.43,.43),mix(vec3(.69,.553,.5),vec3(.78,.645,.565),vn(p/40.)),smoothstep(.36,.47,m.g));dc=mix(dc,mix(vec3(.6,.48,.45),vec3(.87,.75,.66),hh(ci+11.)),pb*.75);t=mix(t,dc,d);
float b=smoothstep(.33,.37,m.b);t=mix(t,vec3(.43,.47,.5),smoothstep(.17,.3,m.b)*.85);
if(b>0.){// the surface lies 15 below the grass. Where the view meets the bank on its way down there is earth, otherwise water
vec2 v=slope(eye,W);float e=tile(p+v*15.).b,f=clamp((m.b-.35)/max(m.b-e,.001),0.,1.);
vec3 ea=mix(vec3(.56,.43,.36),vec3(.27,.21,.25),f)*(.82+.36*vn(p*vec2(.32,.09)))*mix(.7,1.,smoothstep(0.,.18,f));
vec3 wa=waters(p+v*15.,max(e,.36),v)*mix(.7,1.,smoothstep(.35,.62,e));t=mix(t,mix(ea,wa,smoothstep(.335,.36,e)),b);}return b;}
// the season on the grass: mint in spring, teal in summer, olive in autumn, a dusting of frost in winter
void season(inout vec3 t,float wet){float ss=dot(sea,vec4(1.));if(ss<=0.)return;vec2 p=W.xz;
float y=dot(t,vec3(.3,.59,.11))/.52,gm=smoothstep(.02,.14,t.g-t.r)*(1.-wet),w=mix(.42,1.,smoothstep(.03,-.06,t.b-t.g)),pa=vn(p/64.)*.6+vn(p/19.)*.4;
vec3 g=sea.x*vec3(.47,.74,.54)+sea.y*vec3(.27,.565,.45)+sea.z*mix(vec3(.53,.55,.35),vec3(.63,.52,.33),smoothstep(.35,.7,pa))+sea.w*mix(vec3(.54,.66,.72),vec3(.74,.82,.9),smoothstep(.3,.62,pa));
float cv=smoothstep(.02,.1,t.b-t.r)*(1.-smoothstep(.02,.14,t.g-t.r));t=mix(t,g*y/ss,gm*w*min(ss,1.));
t=mix(t,vec3(.7,.74,.88),cv*sea.w*smoothstep(.42,.72,pa)*.42);
// fallen leaves gather under the trees. The spare channel of the painted map says where trees stand
if(sea.z>.01){float tr=texture(tl,(p-tla.xy)/tla.zw).a;if(tr>.02){vec2 k=p/12.,i=floor(k),q=fract(k)-.5-(vec2(hh(i),hh(i+5.))-.5)*.5;float an=hh(i+9.)*6.28;q=mat2(cos(an),-sin(an),sin(an),cos(an))*q;
float lf=smoothstep(.36,.29,length(q*vec2(1.,1.9)))*step(1.-min(tr*.95,.5),hh(i+13.))*(1.-wet);float ch=hh(i+17.);
t=mix(t,ch<.4?vec3(1.,.8,.36):ch<.75?vec3(.97,.58,.24):vec3(.85,.38,.24),lf*sea.z*.92);}}}
void main(){vec4 t=texture(tx,uv);float wet=painted(t.rgb);season(t.rgb,wet);vec3 c=pow(t.rgb,vec3(2.2));
float s=mix(.45,1.,shadow(W,1.));vec3 L=skyA*1.02*mix(.8,1.,s)+moonC*s*.8+lamps(W,vec3(0.,1.,0.),.5);vec3 dry=c;c*=L;c+=dry*wet*.2;if(grd.w>0.){vec2 g=abs(fract(W.xz/40.+.5)-.5)*40.,f=fwidth(W.xz)*.9+.5;float l=max(1.-smoothstep(0.,f.x+.5,g.x),1.-smoothstep(0.,f.y+.5,g.y)),q=length(W.xz-grd.xy);c+=vec3(.75,.68,.45)*(l*.2+.05*exp(-pow((q-grd.z*.5)/9.,2.)))*grd.w*(1.-smoothstep(grd.z*.35,grd.z,q));}o=vec4(tone(haze(c,W)),1.);}`;

const SV =
  COMMON +
  `layout(location=0)in vec2 q;layout(location=1)in vec4 a;layout(location=2)in vec4 b;uniform vec3 rt,up;uniform float gk;out vec2 u;out vec4 k;out float hi;void main(){u=q;k=vec4(b.rgb,b.a*gk);vec3 w=a.xyz+(rt*q.x+up*q.y)*a.w*.5;hi=w.y/(3.+a.w*.16);gl_Position=vp*vec4(w,1.);}`;

const SF = `#version 300 es
precision highp float;in vec2 u;in vec4 k;in float hi;uniform float cov,low;out vec4 o;void main(){float d=max(1.-dot(u,u),0.);float s=mix(d*d*.75+pow(d,9.)*.5,min(d*d*k.a,1.)/max(k.a,.001),cov);s*=mix(1.,smoothstep(0.,1.,hi),low);o=vec4(k.rgb*k.a*s,k.a*s*cov);}`;

function prog(v, f) {
  const p = gl.createProgram();
  for (const [t, s] of [
    [gl.VERTEX_SHADER, v],
    [gl.FRAGMENT_SHADER, f],
  ]) {
    const h = gl.createShader(t);
    gl.shaderSource(h, s);
    gl.compileShader(h);
    if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h));
    gl.attachShader(p, h);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const u = {};
  for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
    const a = gl.getActiveUniform(p, i);
    u[a.name.replace('[0]', '')] = gl.getUniformLocation(p, a.name);
  }
  return { p, u };
}

const pMain = prog(VERT, FRAG),
  pOut = prog(VERT, OUTF),
  pDep = prog(VERT, DEPF),
  pGnd = prog(GV, GF),
  pSpr = prog(SV, SF);

const shT = gl.createTexture(),
  shF = gl.createFramebuffer();

gl.bindTexture(gl.TEXTURE_2D, shT);

gl.texImage2D(
  gl.TEXTURE_2D,
  0,
  gl.DEPTH_COMPONENT24,
  2048,
  2048,
  0,
  gl.DEPTH_COMPONENT,
  gl.UNSIGNED_INT,
  null,
);

for (const [k, v] of [
  [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
  [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
  [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
  [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
  [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE],
  [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL],
])
  gl.texParameteri(gl.TEXTURE_2D, k, v);

gl.bindFramebuffer(gl.FRAMEBUFFER, shF);

gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shT, 0);

gl.drawBuffers([gl.NONE]);

gl.bindFramebuffer(gl.FRAMEBUFFER, null);

const gTex = gl.createTexture(),
  gVao = gl.createVertexArray();

gl.bindVertexArray(gVao);

{
  const b = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, b);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
}

const sVao = gl.createVertexArray(),
  sBuf = gl.createBuffer();

gl.bindVertexArray(sVao);

{
  const b = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, b);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, sBuf);
  for (const i of [1, 2]) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, (i - 1) * 16);
    gl.vertexAttribDivisor(i, 1);
  }
}

gl.bindVertexArray(null);

// one pixel for each painted tile. The graphics card blends between them, which is what rounds the edges
const tileTex = gl.createTexture();

let tileArea = [0, 0, 1, 1];

function setTiles(px, w, h, area) {
  tileArea = area;
  gl.activeTexture(gl.TEXTURE4);
  gl.bindTexture(gl.TEXTURE_2D, tileTex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, px);
  for (const q of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
    gl.texParameteri(gl.TEXTURE_2D, q, gl.LINEAR);
  for (const q of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
    gl.texParameteri(gl.TEXTURE_2D, q, gl.CLAMP_TO_EDGE);
  gl.activeTexture(gl.TEXTURE0);
}

setTiles(new Uint8Array(4), 1, 1, tileArea);

let groundArea = null,
  viewY = 0;

function setGround(cv, area) {
  groundArea = area;
  gl.bindTexture(gl.TEXTURE_2D, gTex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
}

const NOEDGE = [0, 0, 1e7, 1e7],
  NOGRID = [0, 0, 1, 0];

const MOOND = nrm([-0.52, 0.78, 0.42]);

// Working arrays, made once and reused every frame so long sessions stay smooth
const lpA = new Float32Array(LN * 4),
  lcA = new Float32Array(LN * 3),
  lvA = M4(),
  orA = M4(),
  lvpA = M4();

// Luna's lantern and the Firefly are marked with priority 1 and always stay first; the rest go nearest first
const byNear = (a, b) => (b[6] || 0) - (a[6] || 0) || a.d - b.d;

function fillLights(L, f) {
  for (const l of L) l.d = Math.hypot(l[0] - f[0], l[2] - f[2]);
  L.sort(byNear);
  const cut = L.length > LN ? L[LN].d : 1e9;
  lpA.fill(0);
  lcA.fill(0);
  for (let i = 0; i < LN && i < L.length; i++) {
    const l = L[i],
      k = l[5] * (l[6] ? 1 : clamp((cut - l.d) / 45, 0, 1));
    for (let j = 0; j < 4; j++) lpA[i * 4 + j] = l[j];
    for (let j = 0; j < 3; j++) lcA[i * 3 + j] = l[4][j] * k;
  }
} // the furthest one fades so lights never pop

/* ===== Storybook Test: a hand-painted look that can be switched on and off =====
   The original shaders above are never changed. This makes painted copies of them the first time they are needed. */
const PLAIN = { main: pMain, out: pOut, gnd: pGnd, dep: pDep, src: [VERT, FRAG, VERT, OUTF] },
  NOGREAT = [0, 0, 0, 0];

let BOOK = null;

/* Things that stand in water: the part below the ground. It is drawn after the ground, just in front of it, and only
   where there is painted water. Below the surface (15 down) it takes on the colour of the water, more so towards the bed */
function sunkProgs(set) {
  if (set.sunk) return set.sunk;
  const MAP = `uniform sampler2D tl;uniform vec4 tla;
bool dry(){vec2 p=eye.xz+(W.xz-eye.xz)*(eye.y/(eye.y-W.y));p+=(vec2(vn(p/31.),vn(p/31.+19.))-.5)*17.;return texture(tl,(p-tla.xy)/tla.zw).b<.36;}
vec3 under(vec3 c){float k=1.-smoothstep(-40.,-15.,W.y);vec3 w=vec3(.035,.34,.6)*(skyA*.9+moonC*.6+lamps(W,vec3(0.,1.,0.),.5));
return W.y<-15.?mix(c,w,.34+.5*k):c+vec3(.2,.26,.25)*smoothstep(-17.5,-15.,W.y)*(1.-smoothstep(-15.,-13.2,W.y));}
`,
    swap = (s, a, b) => {
      if (!s.includes(a)) throw new Error('Water: shader line not found: ' + a.slice(0, 50));
      return s.replace(a, () => b);
    },
    [v, m, , o] = set.src,
    vert = swap(
      v,
      'gl_Position=vp*w;',
      `vec4 P=vp*w;if(w.y<0.){vec3 r=w.xyz-eye;vec4 q=vp*vec4(eye+r*((.7+w.y*.01-eye.y)/r.y),1.);P.z=q.z/q.w*P.w;}gl_Position=P;`,
    ),
    noise = WATER.slice(0, WATER.indexOf('vec2 slope'));
  let main = swap(m, 'void main(){', MAP + 'void main(){if(dry())discard;'),
    out = swap(o, 'void main(){', noise + MAP + 'void main(){if(dry())discard;');
  main = swap(main, 'c=haze(c,W);', 'c=haze(under(c),W);');
  out = out.includes('c=haze(c*')
    ? swap(out, 'c=haze(c*', 'c=under(c);c=haze(c*')
    : swap(out, 'c=haze(c,W);', 'c=haze(under(c),W);');
  return (set.sunk = { main: prog(vert, main), out: prog(vert, out) });
}

// Two small paintings made with canvas brushes. Each colour channel is its own picture, and the edges join up when repeated
function paintTexture(size, unit, layers) {
  const out = new Uint8ClampedArray(size * size * 4).fill(255);
  let seed = 7;
  const rnd01 = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646,
    between = (a, b) => a + (b - a) * rnd01();
  layers.forEach((draw, k) => {
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const x = c.getContext('2d', { willReadFrequently: true });
    x.fillStyle = '#808080';
    x.fillRect(0, 0, size, size);
    x.lineCap = 'round';
    // v: 0 dark to 1 light. fn draws around 0, 0, and is repeated over the edges so the tile has no seams
    const dab = (px, py, reach, v, alpha, fn) => {
      x.globalAlpha = alpha;
      x.fillStyle = x.strokeStyle = `rgb(${[v, v, v].map((n) => Math.round(n * 255))})`;
      for (const ox of [-size, 0, size])
        for (const oy of [-size, 0, size]) {
          const X = px + ox,
            Y = py + oy;
          if (X < -reach || Y < -reach || X > size + reach || Y > size + reach) continue;
          x.save();
          x.translate(X, Y);
          fn(x);
          x.restore();
        }
    };
    draw(dab, between, size);
    const p = x.getImageData(0, 0, size, size).data;
    // keep the average at one half, so the painting never makes the game darker or lighter,
    // and give every picture the same strength
    const n = size * size;
    let sum = 0,
      sq = 0;
    for (let i = 0; i < p.length; i += 4) {
      sum += p[i];
      sq += p[i] * p[i];
    }
    const mid = sum / n,
      pull = 46 / Math.max(1, Math.sqrt(sq / n - mid * mid));
    for (let i = 0; i < p.length; i += 4) out[i + k] = 128 + (p[i] - mid) * pull;
  });
  const t = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    gl.RGBA,
    size,
    size,
    0,
    gl.RGBA,
    gl.UNSIGNED_BYTE,
    new Uint8Array(out.buffer),
  );
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.activeTexture(gl.TEXTURE1);
}

// one soft bristly brushstroke
const stroke = (len, wide, turn, bend) => (x) => {
  x.rotate(turn);
  for (let i = -2; i < 3; i++) {
    x.lineWidth = wide / 3.2;
    x.beginPath();
    x.moveTo(-len / 2 + Math.abs(i) * 2, (i * wide) / 5);
    x.quadraticCurveTo(0, (i * wide) / 5 + bend, len / 2 - Math.abs(i) * 3, (i * wide) / 5);
    x.stroke();
  }
};

function paintBook() {
  // objects. red: brushstrokes, green: wood grain running upwards, blue: soft blooms of watercolour
  paintTexture(512, 2, [
    (dab, r, s) => {
      for (let i = 0; i < 520; i++)
        dab(
          r(0, s),
          r(0, s),
          60,
          r(0.1, 0.95),
          r(0.08, 0.2),
          stroke(r(28, 84), r(8, 20), r(-0.5, 0.5) + (i % 4 ? 0.5 : 2), r(-8, 8)),
        );
    },
    (dab, r, s) => {
      for (let i = 0; i < 240; i++) {
        const w = r(1, 5.5),
          b = r(-9, 9),
          l = r(120, 420);
        dab(r(0, s), r(0, s), 230, i % 3 ? r(0.05, 0.4) : r(0.7, 1), r(0.12, 0.4), (x) => {
          x.lineWidth = w;
          x.beginPath();
          x.moveTo(0, -l / 2);
          x.bezierCurveTo(b, -l / 6, -b, l / 6, 0, l / 2);
          x.stroke();
        });
      }
      // a few knots
      for (let i = 0; i < 5; i++)
        dab(r(0, s), r(0, s), 40, 0.1, 0.4, (x) => {
          for (const k of [5, 10, 16]) {
            x.lineWidth = 2;
            x.beginPath();
            x.ellipse(0, 0, k * 0.6, k * 1.5, 0, 0, 7);
            x.stroke();
          }
        });
    },
    (dab, r, s) => {
      for (let i = 0; i < 150; i++) {
        const q = r(24, 80);
        dab(r(0, s), r(0, s), q, r(0, 1), r(0.05, 0.14), (x) => {
          x.beginPath();
          x.ellipse(0, 0, q, q * 0.7, i, 0, 7);
          x.fill();
        });
      }
    },
  ]);
  // the ground. red: blades and leaf flecks, green: pebbles and brushed dirt, blue: wide washes of colour
  paintTexture(1024, 3, [
    (dab, r, s) => {
      for (let i = 0; i < 900; i++)
        dab(
          r(0, s),
          r(0, s),
          70,
          r(0.15, 0.9),
          r(0.06, 0.15),
          stroke(r(30, 90), r(10, 24), r(-0.7, 0.7), r(-10, 10)),
        );
      for (let i = 0; i < 5200; i++) {
        const l = r(9, 26),
          b = r(-7, 7);
        dab(r(0, s), r(0, s), 30, i % 5 < 3 ? r(0.72, 1) : r(0.05, 0.25), r(0.16, 0.42), (x) => {
          x.lineWidth = r(1.2, 3);
          x.beginPath();
          x.moveTo(0, 0);
          x.quadraticCurveTo(b * 0.2, -l * 0.6, b, -l);
          x.stroke();
        });
      }
    },
    (dab, r, s) => {
      for (let i = 0; i < 700; i++)
        dab(
          r(0, s),
          r(0, s),
          80,
          r(0.1, 0.9),
          r(0.07, 0.17),
          stroke(r(40, 110), r(10, 26), r(-0.35, 0.35), r(-9, 9)),
        );
      for (let i = 0; i < 620; i++) {
        const q = r(3, 11),
          t = r(0, 3);
        dab(r(0, s), r(0, s), 16, 0.12, 0.35, (x) => {
          x.beginPath();
          x.ellipse(1.5, 2.5, q, q * 0.7, t, 0, 7);
          x.fill();
        });
        dab(r(0, s), r(0, s), 16, r(0.6, 1), 0.5, (x) => {
          x.beginPath();
          x.ellipse(0, 0, q * 0.9, q * 0.62, t, 0, 7);
          x.fill();
        });
      }
    },
    (dab, r, s) => {
      for (let i = 0; i < 210; i++) {
        const q = r(60, 190);
        dab(r(0, s), r(0, s), q, r(0, 1), r(0.05, 0.15), (x) => {
          x.beginPath();
          x.ellipse(0, 0, q, q * 0.6, r(0, 3), 0, 7);
          x.fill();
        });
      }
    },
  ]);
  // change lines of the original shaders. If one of them is ever renamed this stops, and the game stays on Original
  const edit = (src, list) =>
    list.reduce((t, [a, b]) => {
      if (!t.includes(a)) throw new Error('Storybook: shader line not found: ' + a.slice(0, 50));
      return t.replace(a, () => b);
    }, src);
  // gusts travel over the meadow. The trees and grass already lean a little, so this only adds to that
  const wind = [
      'w.x+=(sin(time*1.5+w.x*.012+w.z*.017)+.4*sin(time*3.1+w.x*.03))*mi.x*max(w.y,0.);',
      `float gust=.5+.5*sin(time*.55-w.x*.0042-w.z*.0026),sw=(sin(time*1.5+w.x*.012+w.z*.017)+.4*sin(time*3.1+w.x*.03))*(1.+gust)+gust*.8;
w.xz+=vec2(sw,.32*sin(time*1.15+w.x*.02+w.z*.01)*(1.+gust))*mi.x*max(w.y,0.);`,
    ],
    vert = edit(VERT, [wind, ['nn*(sz.w+ow*mi.y)', 'nn*(sz.w+ow*mi.y*(.98+.3*sin(c.x*3.+c.y*4.+m[3].x)))']]),
    KIT = `uniform sampler2D pt,gt;uniform vec4 gl;
vec3 grade(vec3 c){float g=dot(c,vec3(.3,.55,.15));return mix(vec3(g),c,1.1)*vec3(1.03,1.,.985);}
// two steps of light with a brushed edge, never quite flat
float cel(float x,float b){x+=(b-.5)*.22;return mix(smoothstep(.24,.33,x)*.58+smoothstep(.62,.73,x)*.42,x,.22);}
void main(){`,
    COOL = 'vec3(.66,.70,1.12)';
  const frag = edit(FRAG, [
    ['void main(){', KIT],
    [
      'int F=int(Q.w)/32,M=int(Q.w)-F*32;',
      `int F=int(Q.w)/32,M=int(Q.w)-F*32;bool wd=M>=16;if(wd)M-=16;vec3 ln=normalize(L/max(Z.xyz*Z.xyz,vec3(.01))+1e-4),tw=pow(abs(ln),vec3(3.));tw/=tw.x+tw.y+tw.z;
vec3 lo=L*.014+Z.xyz*.13+K.rgb;vec3 bt=texture(pt,lo.zy).rgb*tw.x+texture(pt,lo.xz).rgb*tw.y+texture(pt,lo.xy).rgb*tw.z;`,
    ],
    [
      'if(hg!=0.',
      `if(wd){vec3 q=Z.y>=Z.x&&Z.y>=Z.z?L.xzy:(Z.x>=Z.z?L.yzx:L.xyz);float g=texture(pt,vec2((q.x+q.y*.7)*.03+O.x,q.z*.0065+O.y)).g;a*=mix(.62,1.38,g);a=mix(a,a*vec3(1.1,.96,.86),bt.b);}
if(M!=11)a*=mix(.8,1.2,bt.r);a*=mix(vec3(.93,.97,1.08),vec3(1.07,1.03,.92),smoothstep(.25,.75,bt.b));
if(hg!=0.`,
    ],
    [
      'vec3 lm=lamps(W,n,.42);vec3 c=a*(amb+moonC*lit*(1.+lit*(1.-lit)*vec3(.55,.12,-.05))+lm);',
      `float ce=cel(lit,bt.r);vec3 lm=lamps(W,n,.42)*vec3(1.1,1.02,.92);
vec3 c=a*(amb*mix(${COOL}*.9,vec3(1.08,1.05,1.),ce)+moonC*ce*vec3(1.12,1.06,.94)+lm);
c*=1.-.16*smoothstep(.12,.0,abs(lit+(bt.r-.5)*.22-.28))*(1.-min(1.,dot(lm,vec3(.5))));lit=ce;`,
    ],
    [
      'c+=pow(1.-nv,2.6)*rim*(skyA*.5+a*.14+lm*a*.25);',
      `float rm=smoothstep(.45,.85,1.-nv);c+=pow(1.-nv,2.6)*rim*(skyA*.3+a*.14+lm*a*.25);
c+=rm*smoothstep(.05,.6,dot(n,moonD))*vec3(1.,.76,.4)*(.16+.12*lit)*(a*.7+.3);
if(gl.w>0.){vec3 g=gl.xyz-W;float d=length(g);c+=rm*max(dot(n,g/d),0.)*exp(-d/420.)*vec3(1.,.66,.28)*gl.w*(a*.7+.3);}`,
    ],
    ['o=vec4(tone(c)*Q.z,Q.z);', 'o=vec4(grade(tone(c))*Q.z,Q.z);'],
  ]);
  const ink = edit(OUTF, [
    ['vec3(.155,.047,.028),K.rgb*.30,.34', 'vec3(.112,.026,.046),K.rgb*vec3(.32,.24,.3),.3'],
    ['c=haze(c,W);', 'c=haze(c*vec3(1.05,.95,1.02),W);'],
  ]);
  const ground = edit(GF, [
    ['void main(){', KIT],
    [
      'vec3 c=pow(t.rgb,vec3(2.2));',
      `vec3 c=pow(t.rgb,vec3(2.2));vec3 g1=texture(gt,W.xz/330.).rgb,g2=texture(gt,vec2(W.x*.8+W.z*.6,W.z*.8-W.x*.6)/520.+.37).rgb,br=texture(gt,W.xz/1500.).rgb;
float path=smoothstep(.02,.16,t.r-t.b),gr=mix(g1.r,g2.r,.4),pe=mix(g1.g,g2.g,.35);
c*=mix(mix(mix(.62,1.4,gr),mix(.68,1.34,pe),path),mix(.86,1.16,g2.g),wet);c*=mix(vec3(.84,.94,1.1),vec3(1.14,1.08,.88),smoothstep(.2,.8,br.b));
c=mix(c,c*vec3(1.08,1.,.92),path);`,
    ],
    [
      'float s=mix(.45,1.,shadow(W,1.));vec3 L=skyA*1.02*mix(.8,1.,s)+moonC*s*.8+lamps(W,vec3(0.,1.,0.),.5);',
      `float s=smoothstep(.2,.8,shadow(W,1.)+(gr-.5)*.35);s=mix(.4,1.,s);
vec3 L=skyA*1.02*mix(${COOL}*.85,vec3(1.03,1.02,1.),(s-.4)/.6)+moonC*s*.84*vec3(1.08,1.04,.95)+lamps(W,vec3(0.,1.,0.),.5)*vec3(1.42,1.26,1.06);`,
    ],
    ['o=vec4(tone(haze(c,W)),1.);', 'o=vec4(grade(tone(haze(c,W))),1.);'],
  ]);
  BOOK = {
    main: prog(vert, frag),
    out: prog(vert, ink),
    gnd: prog(GV, ground),
    dep: prog(vert, DEPF),
    src: [vert, frag, vert, ink],
  };
}

// returns true if the look could be changed
function setStory(on) {
  if (on && !BOOK)
    try {
      paintBook();
    } catch (e) {
      console.warn(e);
      return false;
    }
  story = on;
  return true;
}

// draw everything collected so far. f: camera and light settings
function render(f, w, h) {
  const { main, out, gnd, dep } = story ? BOOK : PLAIN;
  const sd = f.sd || 1100,
    lv = look(
      [f.focus[0] + MOOND[0] * sd, f.focus[1] + MOOND[1] * sd, f.focus[2] + MOOND[2] * sd],
      f.focus,
      lvA,
    ),
    lvp = mul(lvpA, ortho(f.shadow || 700, sd * 0.09, sd * 2.09, orA), lv);
  lvp[12] = Math.round(lvp[12] * 1024) / 1024;
  lvp[13] = Math.round(lvp[13] * 1024) / 1024;
  fillLights(f.lights, f.focus);
  const use = (q, vp, ow = 0) => {
    const u = q.u;
    gl.useProgram(q.p);
    const V3 = (n, v) => u[n] && gl.uniform3fv(u[n], v),
      F = (n, v) => u[n] && gl.uniform1f(u[n], v);
    if (u.vp) gl.uniformMatrix4fv(u.vp, false, vp);
    if (u.lvp) gl.uniformMatrix4fv(u.lvp, false, lvp);
    V3('eye', f.eye);
    V3('focus', f.fogAt || f.focus);
    V3('skyA', f.sky);
    V3('gndA', f.gnd);
    V3('moonC', f.moon);
    V3('moonD', MOOND);
    V3('fogC', f.fog);
    if (u.fogR) gl.uniform2fv(u.fogR, f.fogR);
    if (u.wb) gl.uniform4fv(u.wb, f.edge || NOEDGE);
    if (u.grd) gl.uniform4fv(u.grd, f.grid || NOGRID);
    F('time', f.time);
    F('ow', ow);
    F('plain', f.ground || f.sd ? 0 : 1);
    if (u.lp) gl.uniform4fv(u.lp, lpA);
    if (u.lc) gl.uniform3fv(u.lc, lcA);
    if (u.sh) gl.uniform1i(u.sh, 0);
    if (u.tx) gl.uniform1i(u.tx, 1);
    if (u.pt) gl.uniform1i(u.pt, 2);
    if (u.gt) gl.uniform1i(u.gt, 3);
    if (u.tl) gl.uniform1i(u.tl, 4);
    if (u.tla) gl.uniform4fv(u.tla, tileArea);
    if (u.gl) gl.uniform4fv(u.gl, f.great || NOGREAT);
    // the moon mirrored in a pond: x, y, how big, how strong. mil: how much of it is lit
    if (u.mir) gl.uniform4fv(u.mir, f.mirror ? f.mirror.at : NOGREAT);
    if (u.mil) gl.uniform2f(u.mil, f.mirror ? f.mirror.lit : 0, 0);
    if (u.hole) gl.uniform4fv(u.hole, f.hole || NOGREAT); // where the mist around the valley opens: x, y, how wide, how much
    if (u.sea) gl.uniform4fv(u.sea, f.sea || NOGREAT); // menu pictures and the gallery have no season
  };
  const load = (k) => {
      for (const g of GEO)
        if (g[k].n) {
          gl.bindBuffer(gl.ARRAY_BUFFER, g.inst);
          gl.bufferData(gl.ARRAY_BUFFER, g[k].d, gl.DYNAMIC_DRAW, 0, g[k].n);
        }
    },
    all = (k) => {
      for (const g of GEO)
        if (g[k].n) {
          gl.bindVertexArray(g.vao);
          gl.drawElementsInstanced(gl.TRIANGLES, g.n, gl.UNSIGNED_SHORT, 0, g[k].n / 28);
        }
    };
  load('op');
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.CULL_FACE);
  gl.disable(gl.BLEND);
  gl.depthMask(true);
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, null);
  if (f.ground || f.sd) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, shF);
    gl.viewport(0, 0, 2048, 2048);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    use(dep, lvp);
    gl.cullFace(gl.BACK);
    all('op');
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  gl.bindTexture(gl.TEXTURE_2D, shT);
  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D, gTex);
  gl.viewport(0, viewY, w, h);
  const b = f.back;
  gl.clearColor(...(b || [0, 0, 0, 0]));
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  use(main, f.vp);
  gl.cullFace(gl.BACK);
  all('op');
  use(out, f.vp, f.ink);
  gl.cullFace(gl.FRONT);
  all('op');
  gl.cullFace(gl.BACK);
  load('det');
  use(main, f.vp);
  all('det');
  if (f.ground) {
    use(gnd, f.vp);
    gl.uniform4fv(gnd.u.area, groundArea);
    gl.disable(gl.CULL_FACE);
    gl.bindVertexArray(gVao);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.enable(gl.CULL_FACE);
    if (f.under && f.under.length) {
      const q = sunkProgs(story ? BOOK : PLAIN);
      for (const g of GEO) g.op.n = g.det.n = 0;
      for (const n of f.under) walkTree(n, ID);
      load('op');
      use(q.main, f.vp);
      all('op');
      use(q.out, f.vp, f.ink);
      gl.cullFace(gl.FRONT);
      all('op');
      gl.cullFace(gl.BACK);
      load('det');
      use(q.main, f.vp);
      all('det');
    }
  }
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.depthMask(false);
  use(main, f.vp);
  load('al');
  all('al');
  if (sprN) {
    use(pSpr, f.vp);
    gl.uniform1f(pSpr.u.gk, f.glow);
    const v = f.view;
    gl.uniform3f(pSpr.u.rt, v[0], v[4], v[8]);
    gl.uniform3f(pSpr.u.up, v[1], v[5], v[9]);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.bindVertexArray(sVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, sBuf);
    const part = (a, n) => {
      gl.bufferData(gl.ARRAY_BUFFER, sprA, gl.DYNAMIC_DRAW, a * 8, n * 8);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n);
    };
    gl.uniform1f(pSpr.u.cov, 0);
    gl.uniform1f(pSpr.u.low, 0);
    if (veilN) {
      gl.disable(gl.DEPTH_TEST);
      if (fogN) {
        gl.uniform1f(pSpr.u.cov, 1);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        part(0, fogN);
        gl.uniform1f(pSpr.u.cov, 0);
        gl.blendFunc(gl.ONE, gl.ONE);
      }
      if (veilN > fogN) part(fogN, veilN - fogN);
      gl.enable(gl.DEPTH_TEST);
    }
    // glows melt into the ground instead of being cut off by it
    gl.uniform1f(pSpr.u.low, f.ground ? 1 : 0);
    if (sprN > veilN) part(veilN, sprN - veilN);
  }
  gl.depthMask(true);
  gl.bindVertexArray(null);
  for (const g of GEO) g.op.n = g.det.n = g.al.n = 0;
  sprN = veilN = fogN = 0;
}
