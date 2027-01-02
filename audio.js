/* Luna's Garden: audio.js (load 3rd, needs engine.js)
   All sound is made live with the Web Audio API. It reads set and mode from game.js, but only while playing. */

/* ===== Sound: everything is made live with the Web Audio API, no audio files ===== */
let ac = null,
  bus = {},
  noiseB = null;

const PENTA = [0, 2, 4, 7, 9],
  note = (i) => 261.63 * Math.pow(2, (Math.floor(i / 5) * 12 + PENTA[((i % 5) + 5) % 5]) / 12);

function wake() {
  try {
    if (!ac) {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      const out = ac.createDynamicsCompressor();
      out.connect(ac.destination);
      const echo = ac.createDelay(1),
        fb = ac.createGain(),
        wet = ac.createGain(),
        lp = ac.createBiquadFilter();
      echo.delayTime.value = 0.27;
      fb.gain.value = 0.32;
      wet.gain.value = 0.35;
      lp.type = 'lowpass';
      lp.frequency.value = 2200;
      echo.connect(lp);
      lp.connect(fb);
      fb.connect(echo);
      lp.connect(wet);
      wet.connect(out);
      for (const k of ['music', 'sfx', 'amb']) {
        bus[k] = ac.createGain();
        bus[k].gain.value = 0;
        bus[k].connect(out);
        if (k !== 'amb') bus[k].connect(echo);
      }
      noiseB = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
      const d = noiseB.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const w = ac.createBufferSource(),
        f = ac.createBiquadFilter(),
        wg = ac.createGain(),
        lfo = ac.createOscillator(),
        lg = ac.createGain();
      w.buffer = noiseB;
      w.loop = true;
      f.type = 'lowpass';
      f.frequency.value = 420;
      wg.gain.value = 0.05;
      lfo.frequency.value = 0.09;
      lg.gain.value = 0.025;
      lfo.connect(lg);
      lg.connect(wg.gain);
      w.connect(f);
      f.connect(wg);
      wg.connect(bus.amb);
      w.start();
      lfo.start();
      mixer();
    }
    if (ac.state === 'suspended') ac.resume();
  } catch (e) {
    ac = null;
  }
}

// connects every sound to the Settings sliders
function mixer() {
  if (!ac) return;
  const on = set.mute ? 0 : 1,
    q = (mode === 'pause' ? 0.35 : 1) * on,
    t = ac.currentTime;
  bus.music.gain.setTargetAtTime(set.music * 0.55 * q, t, 0.25);
  bus.sfx.gain.setTargetAtTime(set.sfx * 0.8 * on, t, 0.05);
  bus.amb.gain.setTargetAtTime(set.ambOn ? set.amb * q : 0, t, 0.4);
}

// a soft hiss while it rains. w: how hard, 0 to 1
let rainG = null;
function rainSound(w) {
  if (!ac || (!rainG && w < 0.02)) return;
  if (!rainG) {
    const q = ac.createBufferSource(),
      hi = ac.createBiquadFilter(),
      lo = ac.createBiquadFilter();
    rainG = ac.createGain();
    rainG.gain.value = 0;
    q.buffer = noiseB;
    q.loop = true;
    hi.type = 'highpass';
    hi.frequency.value = 900;
    lo.type = 'lowpass';
    lo.frequency.value = 5200;
    q.connect(hi);
    hi.connect(lo);
    lo.connect(rainG);
    rainG.connect(bus.amb);
    q.start();
  }
  rainG.gain.setTargetAtTime(w * 0.075, ac.currentTime, 0.4);
}

function voice(b, type, f, v, a, len, when = 0, cut = 0) {
  if (!ac) return;
  const t = ac.currentTime + when,
    o = ac.createOscillator(),
    g = ac.createGain();
  o.type = type;
  o.frequency.value = f;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(v, t + a);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  let e = o;
  if (cut) {
    const l = ac.createBiquadFilter();
    l.type = 'lowpass';
    l.frequency.setValueAtTime(cut, t);
    l.frequency.exponentialRampToValueAtTime(cut * 0.3, t + len);
    o.connect(l);
    e = l;
  }
  e.connect(g);
  g.connect(bus[b]);
  o.start(t);
  o.stop(t + len + 0.05);
}

const pluck = (f, v = 0.3, when = 0, b = 'sfx') => {
  voice(b, 'triangle', f, v, 0.006, 0.7, when, f * 6);
  voice(b, 'sine', f * 2, v * 0.25, 0.004, 0.28, when);
};

const bell = (f, v, when) => {
  voice('sfx', 'sine', f, v, 0.01, 1.5, when);
  voice('sfx', 'sine', f * 2.01, v * 0.35, 0.008, 0.9, when);
  voice('sfx', 'sine', f * 3.02, v * 0.12, 0.005, 0.4, when);
};

const sfx = {
  plant: (i) => pluck(note(i % 5) * 0.75, 0.3),
  harvest: (c) => {
    const i = Math.min(5 + c, 17);
    pluck(note(i), 0.32);
    pluck(note(i + 2), 0.16, 0.07);
  },
  chime: () => [5, 7, 9, 12].forEach((n, i) => bell(note(n), 0.16, i * 0.09)),
  big: () => [5, 7, 9, 10, 12, 14].forEach((n, i) => bell(note(n), 0.17, i * 0.11)),
  tap: () => pluck(note(7), 0.12),
  land: () => {
    bell(note(14), 0.1, 0);
    bell(note(11), 0.1, 0.09);
    voice('sfx', 'sine', 130, 0.22, 0.01, 0.4, 0, 400);
  },
  hybrid: () => {
    [5, 8, 10, 12, 14, 17].forEach((n, i) => bell(note(n), 0.15, i * 0.1));
    [10, 14, 17].forEach((n) => bell(note(n), 0.09, 0.78));
  },
  jingle: () =>
    [0, 0.07, 0.17, 0.24].forEach((w, i) => {
      voice('sfx', 'sine', 2093 * [1, 1.19, 1, 1.33][i], 0.05, 0.004, 0.5, w);
      voice('sfx', 'sine', 4186 * [1, 1.19, 1, 1.33][i], 0.014, 0.003, 0.25, w);
    }),
  no: () => {
    pluck(note(1), 0.14);
    pluck(note(0), 0.14, 0.09);
  },
  // a drum made from a lily pad: 0 is the deepest
  drum: (i) => {
    const f = [98, 123, 147, 185, 220][i] || 147;
    voice('sfx', 'sine', f * 1.5, 0.34, 0.004, 0.42, 0, f * 5);
    voice('sfx', 'triangle', f, 0.2, 0.004, 0.3, 0, f * 4);
  },
  croak: (i, v = 0.1, b = 'sfx', when = 0) => {
    // eight quick pulses, low and round
    const f = note([-5, -3, 0, 2][i % 4]) * 0.75;
    for (let j = 0; j < 7; j++)
      voice(b, 'triangle', f * (1 + j * 0.012), v, 0.006, 0.05, when + j * 0.034, 900);
  },
  talk: (p) => voice('sfx', 'triangle', p * rnd(0.92, 1.1), 0.07, 0.008, 0.09, 0, 1800),
  step() {
    if (!ac) return;
    const t = ac.currentTime,
      s = ac.createBufferSource(),
      f = ac.createBiquadFilter(),
      g = ac.createGain();
    s.buffer = noiseB;
    f.type = 'bandpass';
    f.frequency.value = rnd(260, 420);
    f.Q.value = 0.8;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.16, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.13);
    s.connect(f);
    f.connect(g);
    g.connect(bus.sfx);
    s.start(t, Math.random() * 1.7, 0.2);
  },
};

let bar = 0,
  nextBar = 0,
  nextCricket = 0,
  nextFrog = 0;

const CH = [
  [0, 2, 4, 7],
  [-2, 1, 3, 5],
  [-3, 0, 2, 4],
  [-5, -1, 2, 5],
];

// under every tune: a slow, soft chord
const hum = (c, len) => {
  for (const n of c)
    for (const d of [-1.5, 1.5])
      voice('amb', 'triangle', note(n) * 0.5 + d * 0.4, 0.03, len * 0.35, len * 1.27, 0, 700);
};

/* The valley's tunes. The first is always there, and Fennel the minstrel leaves the others behind.
   n: its name, len: seconds in one bar, play: one bar of it. valleyTunes() in game.js says which ones Luna has */
const TUNES = [
  {
    n: 'Lantern Lullaby',
    len: 7.5,
    play(bar) {
      const c = CH[bar % 4];
      hum(c, 7.5);
      [0, 2, 1, 3, 2].forEach((k, i) => {
        if ((bar + i) % 4 !== 3) pluck(note(c[k % 4] + 5), 0.13, i * 1.25 + rnd(0, 0.06), 'music');
      });
      if (bar % 2) pluck(note(c[0]) * 0.5, 0.16, 3.6, 'music');
    },
  },
  {
    // a slow waltz: one low note, and two light ones
    n: 'Fireside Waltz',
    len: 6.6,
    play(bar) {
      const c = [
          [0, 2, 4, 7],
          [-3, 0, 2, 4],
          [-2, 1, 3, 6],
          [-5, -1, 2, 5],
        ][bar % 4],
        mel = [
          [9, 8, 7, 5],
          [7, 8, 9, 10],
          [8, 6, 5, 6],
          [7, 5, 4, 5],
        ][bar % 4];
      hum(c, 6.6);
      for (let m = 0; m < 4; m++) {
        pluck(note(c[m % 2 ? 2 : 0]) * 0.5, 0.15, m * 1.65, 'music');
        for (const k of [1, 2]) pluck(note(c[k] + 2), 0.045, m * 1.65 + k * 0.55, 'music');
        if ((bar >> 2) % 3 < 2 || m % 2 === 0) pluck(note(mel[m]), 0.12, m * 1.65 + (m % 2) * 0.28, 'music');
      }
    },
  },
  {
    // a gentle reel, with a lily drum under it
    n: 'Festival Reel',
    len: 6.4,
    play(bar) {
      const c = [
          [0, 2, 4, 5],
          [1, 3, 5, 6],
          [-2, 1, 3, 5],
          [0, 2, 5, 7],
        ][bar % 4],
        step = 0.4;
      hum(c, 6.4);
      for (let i = 0; i < 16; i++) {
        if (i % 4 === 0) voice('music', 'sine', i % 8 ? 123 : 98, 0.16, 0.006, 0.34, i * step, 420);
        const k = [0, 1, 2, 1, 3, 2, 1, 2, 0, 2, 3, 2, 1, 0, 1, 2][(i + bar * 3) % 16];
        if (i % 2 === 0 || (bar + i) % 5 === 0) pluck(note(c[k] + 5), i % 4 ? 0.07 : 0.11, i * step, 'music');
      }
    },
  },
];

// which tune to play now: the one chosen in Settings, or all of them in turn, eight bars each
function tuneNow() {
  const own = typeof valleyTunes === 'function' ? valleyTunes() : [0];
  if (own.includes(set.tune)) return TUNES[set.tune];
  return TUNES[own[(bar >> 3) % own.length]];
}

setInterval(() => {
  if (!ac || ac.state !== 'running') return;
  const t = ac.currentTime;
  if (t > nextBar) {
    const q = tuneNow();
    nextBar = t + q.len;
    q.play(bar);
    bar++;
  }
  if (t > nextCricket) {
    nextCricket = t + rnd(1.1, 3.2);
    const f = rnd(3900, 4700),
      n = 2 + ((Math.random() * 3) | 0);
    for (let i = 0; i < n; i++)
      for (let j = 0; j < 3; j++) voice('amb', 'sine', f, 0.016, 0.006, 0.035, i * 0.17 + j * 0.034);
  }
  // once the Dew-Frogs remember their song, they sing it now and then, and the crickets join in
  if (t > nextFrog) {
    nextFrog = t + rnd(7, 13);
    if (typeof choirSings === 'function' && choirSings()) {
      const song = [
        [0, 1, 2],
        [2, 1, 3, 2],
        [0, 2, 3],
      ][(Math.random() * 3) | 0];
      song.forEach((k, i) => sfx.croak(k, 0.045, 'amb', i * 0.44));
      song.forEach((k, i) => {
        for (let j = 0; j < 3; j++)
          voice('amb', 'sine', 4100 + k * 120, 0.014, 0.006, 0.035, 0.22 + i * 0.44 + j * 0.034);
      });
    }
  }
}, 200);

document.addEventListener('visibilitychange', () => {
  if (ac) document.hidden ? ac.suspend() : ac.resume();
});
