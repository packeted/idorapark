// The rides as they sound while they run: cars on timber track, electric motors and their gears, tubs on casters, cloth on polished wood, a boat in a wooden channel, the wagon of the
// Prairie Schooner with coconut shells for hooves. Short loops, worked out here; each is carried along by the car it belongs to and grows with its speed.
import { HZ, low, ring, struck } from './gamesound.js';
import { RNG, clamp } from './util.js';
const TAU = Math.PI * 2;
/** So many seconds that run on into themselves: what comes after the end is blended into the beginning. */
const loop = (sec, fn, x = .25) => { const n = sec * HZ | 0, X = x * HZ | 0, d = new Float32Array(n + X), f = fn(d); if (f) for (let i = 0; i < d.length; i++) d[i] += f(i / HZ, i); const o = d.slice(0, n); let e = 0; for (let i = 0; i < X; i++) { const k = i / X; o[i] = d[i] * Math.sqrt(k) + d[n + i] * Math.sqrt(1 - k); } for (const v of o) e += v * v; e = Math.sqrt(e / n) || 1; for (let i = 0; i < n; i++) o[i] = clamp(o[i] * .16 / e, -1, 1); return o; };
const LOOPS = {
  /** Iron wheels on a strap of iron on planks: the frame hums, every joint knocks twice, the coupling rattles. */
  roar(r) { const a = ring(84, 2.4), b = ring(158, 3), c = ring(243, 3.5), e = ring(420, 2.2), z = low(900), k = ring(1750, 3), l = ring(2900, 4); return loop(2.4, () => { let q = 0, s = 0; return (t, i) => { const w = r() - .5, j = t % .3; if (j < 1 / HZ || Math.abs(j - .085) < .5 / HZ) q = 1; q *= 1 - 34 / HZ; if (r() < 46 / HZ) s = .4 + .6 * r(); s *= 1 - 420 / HZ; const y = r() - .5; return 3.2 * a(w) + 2.2 * b(w) + 1.5 * c(w) + .22 * z(w) + 7 * q * e(w) + s * (1.6 * k(y) + 1.2 * l(y)); }; }); },
  /** A direct-current motor and its gears. */
  motor(r) { const z = low(5200), h = low(1800); return loop(2, () => (t) => { let y = 0; for (let k = 1; k < 9; k++) y += Math.sin(TAU * 62 * k * t + k * k) * (k % 2 ? 1 : .55) / k ** 1.15; const w = z(r() - .5); return y * .5 * (1 + .1 * Math.sin(TAU * t)) + .22 * Math.sin(TAU * 713 * t + .8 * Math.sin(TAU * 31 * t)) + .10 * Math.sin(TAU * 1426 * t) + .5 * (w - h(w)); }); },
  /** Gondolas through the air, one after the other. */
  whoosh(r) { const a = ring(330, .9), b = ring(690, 1.1); return loop(3, () => (t) => { const w = r() - .5; return a(w) * (1 + .7 * Math.sin(TAU * t / 1.5)) + .7 * b(w) * (1 + .8 * Math.sin(TAU * t / .75 + 1)); }); },
  /** A round tub on casters over a sloping floor of boards. */
  tub(r) { const a = ring(118, 2), b = ring(287, 2.6), e = ring(610, 2.4), z = low(1200); return loop(2.6, (d) => { for (let k = 0; k < 4; k++) { const at = .2 + k * .6 + r() * .2, f = 1750 + 700 * r(), L = .07 + .1 * r(); for (let i = 0; i < L * HZ; i++) { const t = i / HZ; d[(at * HZ | 0) + i] += .16 * Math.sin(TAU * (f * t + 900 * t * t)) * Math.sin(Math.PI * t / L); } } let q = 0; return () => { const w = r() - .5; if (r() < 15 / HZ) q = .5 + .5 * r(); q *= 1 - 60 / HZ; return 2.6 * a(w) + 1.9 * b(w) + .25 * z(w) + 5 * q * e(w); }; }); },
  /** The seat of somebody's trousers on waxed maple. */
  glide(r) { const z = low(4300), h = low(1100), a = ring(210, 1.4); return loop(1.8, () => (t) => { const w = z(r() - .5); return (w - h(w)) * (1 + .2 * Math.sin(TAU * t * 5)) + .5 * a(r() - .5); }); },
  /** Water in a wooden channel, pushed along by a flat bow. */
  stream(r) { const z = low(3600), h = low(420), a = ring(520, 1.6), b = ring(860, 2.2); return loop(2.8, () => { let q = 0, f = 0; return () => { const w = r() - .5, y = z(w); if (r() < 30 / HZ) q = r(); q *= 1 - 45 / HZ; f += (q - f) * .004; return .8 * (y - h(y)) + 6 * f * a(w) + 5 * f * b(w); }; }); },
  /** A covered wagon that never leaves its place: the wheels groan, the harness jingles, and somebody behind the canvas works two halves of a coconut. */
  wagon(r) { const a = ring(96, 1.8), b = ring(205, 3); return loop(6.6, (d) => { for (let k = 0; k < 24; k++) { const at = .275 * k + (k % 2 ? .035 : 0), f = k % 2 ? 880 : 1130; struck(d, at, k % 4 ? .5 : .62, [[f, .9, .035], [f * 1.63, .5, .022], [f * .52, .4, .03]], r, .35, 2600); } for (let k = 0; k < 14; k++) struck(d, r() * 6.4, .05 + .05 * r(), [[3150 + 500 * r(), .6, .12], [4700, .4, .09]], r, 0, 7000); for (const at of [.4, 2.1, 3.7, 5.3]) { const f = 260 + 90 * r(); for (let i = 0; i < .7 * HZ; i++) { const t = i / HZ, u = t / .7; d[(at * HZ | 0) + i] += .12 * Math.sign(Math.sin(TAU * (f * t + 60 * t * t))) * Math.sin(Math.PI * u) * (r() < .5 ? 1 : .2) * .6; } } return () => { const w = r() - .5; return 1.0 * a(w) + .7 * b(w); }; }); },
};
/** Ride, loop, how many of its cars at once, loudness, how far it carries and how fast it fades, and where it comes from: [matrix elements, speed from 0 to 1]. */
const all = (R, v, ok) => R.units.filter(u => !ok || ok(u)).map(u => [u.m.elements, clamp(Math.abs(v(u)))]), trains = (R, full) => R.tr.map(T => [T.cars[0].m.elements, clamp(T.v / full)]), hub = (R, y, k) => [[[, , , , , , , , , , , , R.x, y, R.z], k]];
const LIST = [
  ['fig8', 'roar', 2, .95, 8, 1.15, R => trains(R, 11)], ['scenic', 'roar', 2, 1.0, 9, 1.15, R => trains(R, 12)], ['rapids', 'stream', 2, .55, 5, 1.3, R => trains(R, 4.5)],
  ['swing', 'motor', 1, .20, 6, 1.25, (R, H) => hub(R, H(R.x, R.z) + 1.2, .25 + .75 * R.w / R.wMax)], ['swing', 'whoosh', 2, .42, 8, 1.3, R => all(R, () => R.w / R.wMax)], ['flying', 'motor', 1, .20, 6, 1.25, (R, H) => hub(R, H(R.x, R.z) + 1.2, .25 + .75 * R.w / R.wMax)], ['flying', 'whoosh', 2, .42, 8, 1.3, R => all(R, () => R.w / R.wMax)],
  ['tickler', 'tub', 2, .80, 5, 1.2, R => all(R, u => u.v / 4)], ['schooner', 'wagon', 1, .45, 5, 1.3, R => all(R, () => .8)], ['race', 'motor', 2, .26, 5, 1.25, R => all(R, u => u.v / 7)], ['race', 'tub', 2, .30, 5, 1.3, R => all(R, u => u.v / 7)], ['slide', 'glide', 2, .42, 4, 1.25, R => all(R, u => u.v / 7, u => u.wait <= 0)],
  ['balloon', 'motor', 1, .26, 6, 1.2, (R, H) => { const e = R.units[0].m.elements, v = R.h === undefined ? 0 : Math.abs(R.h - (R.h0 ?? R.h)); R.h0 = R.h; return [[[, , , , , , , , , , , , e[12], H(e[12], e[14]) + 1, e[14]], v > 1e-4 ? .7 : 0]]; }],
];
export class RideSound {
  constructor(c, out, rides, H) { this.c = c; this.rides = rides; this.H = H; this.b = {}; this.out = c.createGain(); this.out.connect(out); this.v = LIST.map(([id, k, n, g, ref, roll, of]) => ({ id, k, g, ref, roll, of, on: [], n })); }
  *make() { const r = RNG(1903), c = this.c; for (const k in LOOPS) { const d = LOOPS[k](r), b = c.createBuffer(1, d.length, HZ); b.getChannelData(0).set(d); this.b[k] = b; yield k; } }
  start(q) { const c = this.c, s = c.createBufferSource(), g = c.createGain(), n = c.createPanner(); n.panningModel = 'equalpower'; n.distanceModel = 'inverse'; n.refDistance = q.ref; n.rolloffFactor = q.roll; s.buffer = this.b[q.k]; s.loop = true; g.gain.value = 0; s.connect(g).connect(n).connect(this.out); s.start(0, Math.random() * s.buffer.duration); return { s, g, n, new: true, quiet: 0 }; }
  /** P: the ear. Up to so many of each ride's cars are heard, the nearest. */
  update(P, mute) {
    const t = this.c.currentTime; this.now = []; for (const q of this.v) { if (!this.b[q.k]) continue; const R = this.rides[q.id], l = R ? q.of(R, this.H) : []; for (const o of l) o[2] = Math.hypot(o[0][12] - P.x, o[0][13] - P.y, o[0][14] - P.z); l.sort((a, b) => a[2] - b[2]);
      for (let i = 0; i < q.n; i++) { const o = l[i], v = o && o[2] < 110 ? q.g * o[1] ** 1.3 * (1 - clamp((o[2] - 85) / 25)) * mute : 0; let z = q.on[i]; if (!z) { if (v < .004) continue; z = q.on[i] = this.start(q); } z.g.gain.setTargetAtTime(v, t, .07); if (v < .004) { if (++z.quiet > 60) { z.s.stop(); z.g.disconnect(); z.n.disconnect(); q.on[i] = null; } continue; } z.quiet = 0; z.s.playbackRate.setTargetAtTime(q.k === 'wagon' || q.k === 'stream' ? .9 + .2 * o[1] : .5 + .62 * o[1], t, .08); const n = z.n, k = z.new ? .001 : .05; z.new = false; if (n.positionX) { n.positionX.setTargetAtTime(o[0][12], t, k); n.positionY.setTargetAtTime(o[0][13] + .3, t, k); n.positionZ.setTargetAtTime(o[0][14], t, k); } else n.setPosition(o[0][12], o[0][13], o[0][14]); this.now.push(q.id + ' ' + q.k + ' ' + v.toFixed(2)); } }
  }
}
