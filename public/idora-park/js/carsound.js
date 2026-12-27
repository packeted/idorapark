// How a streetcar of 1911 sounds, worked out from the way it was built. No recording from the time is known to me, but the machinery is:
// a motor hung on each truck, turning the axle through one pair of straight-cut gears; iron wheels 33 inches across; rails in 30-foot
// lengths; an air pump that starts and stops by itself; brakes that let their air go with a sigh; a brass wheel running along under the wire;
// a gong under the motorman's heel and a small bell on the conductor's cord. One bell: stop. Two bells: go ahead.
import { clamp, RNG } from './util.js';
const TAU = Math.PI * 2, HZ = 24000, V0 = 5, LOUD = .75;                                  // the loops are laid down for a car at 5 m/s and played faster or slower
const ROUND = 2.633, GEAR = 69, PINION = 17, RAIL = 9.144, SPAN = 34;         // once round the wheel; teeth on the axle and on the motor; length of a rail; from pole to pole
const low = (f) => { const a = 1 - Math.exp(-TAU * f / HZ); let y = 0; return (x) => y += (x - y) * a; };
const ring = (f, q) => { const w = TAU * f / HZ, r = Math.exp(-w / 2 / q), a = 2 * r * Math.cos(w), b = -r * r, g = (1 - r * r) * .5; let y1 = 0, y2 = 0; return (x) => { const y = g * x + a * y1 + b * y2; y2 = y1; y1 = y; return y; }; };
const rms = (d, v) => { let e = 0, m = 0; for (const x of d) m += x; m /= d.length; for (let i = 0; i < d.length; i++) { d[i] -= m; e += d[i] * d[i]; } const g = v / Math.sqrt(e / d.length + 1e-12); for (let i = 0; i < d.length; i++) d[i] *= g; };
/** Lay the end of a loop over its beginning. */
const seam = (d, n, x) => { for (let i = 0; i < x; i++) { const k = i / x; d[i] = d[i] * Math.sqrt(k) + d[n + i] * Math.sqrt(1 - k); } return d.subarray(0, n); };

const LOOPS = {
  /** The push of tooth on tooth. No two teeth are alike, so every turn of the pinion and of the gear has a rhythm of its own: that is the growl. */
  gears(r) {
    const n = Math.round(PINION * ROUND / V0 * HZ), d = new Float32Array(n), G = Array.from({ length: GEAR }, (_, k) => (r() - .5) * .8 + .35 * Math.cos(TAU * k / GEAR)), P = Array.from({ length: PINION }, (_, k) => (r() - .5) * .8 + .3 * Math.cos(TAU * k / PINION));
    for (let i = 0; i < n; i++) { const p = i / n * PINION * GEAR, k = Math.floor(p), f = p - k; d[i] = (1 + G[k % GEAR] + P[k % PINION]) * (f < .1 ? f / .1 : Math.exp((.1 - f) * 4.5)) * (1 + .7 * (r() - .5)); } rms(d, .22); return d;
  },
  /** The motor's own hum, from the slots of its armature. */
  motor() { const R = 16, n = Math.round(R * ROUND * PINION / GEAR / V0 * HZ), d = new Float32Array(n); for (let i = 0; i < n; i++) { const q = TAU * i / n * R; d[i] = (Math.sin(31 * q) + .5 * Math.sin(62 * q + 1) + .3 * Math.sin(93 * q + 2)) * (1 + .3 * Math.cos(q)); } rms(d, .2); return d; },
  /** Iron on iron. Wheels are never quite round. */
  roll(r) { const n = Math.round(8 * ROUND / V0 * HZ), x = 4000, d = new Float32Array(n + x), a = low(380), b = low(700), h = low(35), m = ring(620, 1.2); for (let i = 0; i < d.length; i++) { const w = TAU * i / n * 8, s = r() - .5, y = b(a(s)); d[i] = (y - h(y) + .22 * m(s)) * (1 + .3 * Math.cos(w) + .2 * Math.cos(2 * w + 1)); } const o = seam(d, n, x); rms(o, .2); return o; },
  /** Sashes, seats and grab handles that won't sit still. */
  rattle(r) { const n = 3.3 * HZ | 0, d = new Float32Array(n); for (let j = 0; j < 62; j++) { const at = r() * n | 0, f = 900 + r() * r() * 3200, k = .004 + r() * .012, v = .2 + r() ** 3; for (let i = 0; i < 1400; i++) { const t = i / HZ; d[(at + i) % n] += v * Math.sin(TAU * f * t + j) * Math.exp(-t / k) * (.6 + r() * .8); } } rms(d, .1); return d; },
  /** The trolley wheel under the wire. */
  wire(r) { const R = 32, n = Math.round(R * .479 / V0 * HZ), x = 3000, d = new Float32Array(n + x), a = low(5200), b = low(1500), z = ring(2300, 11); for (let i = 0; i < d.length; i++) { const w = TAU * i / n * R, s = r() - .5, y = a(s); d[i] = (y - b(y) + z(s)) * (1 + .5 * Math.cos(w)) * (r() < .0004 ? 5 : 1); } const o = seam(d, n, x); rms(o, .12); return o; },
  /** The air pump: a crank with two pistons, three turns to the second. */
  pump(r) { const n = Math.round(8 / 3.1 * HZ), d = new Float32Array(n), nz = ring(760, 1.4); for (let j = 0; j < 16; j++) { const at = Math.round((j + (j % 2) * .1) / 16 * n), v = (j % 2 ? .72 : 1) * (.92 + r() * .16); for (let i = 0; i < 3600; i++) { const t = i / HZ; d[(at + i) % n] += v * (Math.sin(TAU * (84 * t - 90 * t * t)) * Math.exp(-t / .042) + .42 * Math.sin(TAU * 305 * t) * Math.exp(-t / .014) + 2.2 * nz(r() - .5) * Math.exp(-t / .05)); } } for (let i = 0; i < n; i++) { const w = TAU * i / n; d[i] += .05 * Math.sin(608 * w) * (1 + .5 * Math.cos(8 * w)); } rms(d, .2); return d; },
  /** Iron shoes on iron wheels, just before the car stands. */
  shoes(r) { const n = 2.2 * HZ | 0, x = 2600, d = new Float32Array(n + x), j = low(6), a = ring(430, 3), b = ring(1870, 22), e = ring(2620, 26); let p = 0; for (let i = 0; i < d.length; i++) { p += (176 + 900 * j(r() - .5)) / HZ; const s = (p % 1) * 2 - 1 + (r() - .5) * .7; d[i] = a(s) + 1.5 * b(s) + 1.1 * e(s); } const o = seam(d, n, x); rms(o, .15); return o; },
};
const SHOTS = {
  joint(r) { const d = new Float32Array(.17 * HZ | 0), z = ring(880, 1.5); for (let i = 0; i < d.length; i++) { const t = i / HZ; d[i] = .7 * Math.sin(TAU * 92 * t) * Math.exp(-t / .03) + .45 * Math.sin(TAU * 255 * t + 1) * Math.exp(-t / .017) + 3 * z(r() - .5) * Math.exp(-t / .014) + (i < 14 ? .3 : 0); } return d; },
  sigh(r) { const d = new Float32Array(1.5 * HZ | 0), a = low(6200), b = low(1100); for (let i = 0; i < d.length; i++) { const t = i / HZ, y = a(r() - .5); d[i] = (y - b(y)) * 2.2 * Math.min(1, t / .012) * (.75 * Math.exp(-t / .30) + .25 * Math.exp(-t / .75)) * clamp((1.5 - t) / .1) + (t < .03 ? .25 * Math.sin(TAU * 120 * t) * Math.exp(-t / .01) : 0); } return d; },
  hiss(r) { const d = new Float32Array(.42 * HZ | 0), a = low(4200), b = low(1300); for (let i = 0; i < d.length; i++) { const t = i / HZ, y = a(r() - .5); d[i] = (y - b(y)) * 2 * Math.min(1, t / .03) * clamp((.42 - t) / .16); } return d; },
  notch(r) { const d = new Float32Array(.09 * HZ | 0), z = ring(1700, 2.5), k = ring(420, 4); for (let i = 0; i < d.length; i++) { const t = i / HZ, u = t > .032 ? t - .032 : 9; d[i] = 3 * z(r() - .5) * (Math.exp(-t / .004) + .8 * Math.exp(-u / .005)) + 1.6 * k((r() - .5) * (Math.exp(-t / .006) + Math.exp(-u / .008))); } return d; },
  hanger(r) { const d = new Float32Array(.3 * HZ | 0), z = low(2600); for (let i = 0; i < d.length; i++) { const t = i / HZ, s = r() - .5; d[i] = (s - z(s)) * Math.exp(-t / .007) + .16 * Math.sin(TAU * 1640 * t) * Math.exp(-t / .07) + .1 * Math.sin(TAU * 2710 * t) * Math.exp(-t / .05); } return d; },
  /** A shallow bronze gong a foot across, struck from below. Each partial is a pair that beats slowly. */
  gong(r) { return bell(r, 612, 2.0, [[1, .42, 1.5, .9], [2.02, .34, 1.1, 1.7], [2.77, .30, .85, 2.3], [4.08, .22, .55, 3.1], [5.43, .16, .38, 4], [7.1, .10, .24, 5], [8.6, .07, .16, 6]], .3); },
  bell(r) { return bell(r, 2080, .9, [[1, .5, .5, 3], [2.36, .24, .28, 5], [3.94, .12, .15, 7]], .12); },
};
function bell(r, f, sec, parts, knock) { const d = new Float32Array(sec * HZ | 0), z = low(3000); for (let i = 0; i < d.length; i++) { const t = i / HZ; let y = 0; for (const [k, a, s, b] of parts) y += a * .5 * (Math.sin(TAU * f * k * t) + Math.sin(TAU * (f * k + b) * t)) * Math.exp(-t * 3.2 / s); const n = r() - .5; d[i] = y * Math.min(1, t / .0012) + knock * (n - z(n)) * Math.exp(-t / .004); } return d; }

/** Where a line's wheels drop into the gaps of another line's rails: each avenue crosses the Key Route. */
const gaps = (T, L) => L.gaps ||= L.id === 's55' ? ['shattuck', 'telegraph', 'grove'].flatMap(k => ['+', '-'].map(q => T.lanes[k + q].keyS)).map(s => L.dir > 0 ? s : L.tk.len - s) : L.id === 'telegraph' ? [L.cross] : [L.cross, L.cross - L.dir * 3.5];

export class CarSound {
  /** c: the audio context, out: where the sound goes. Call make() to lay down the loops; it pauses between them so that nothing stutters. */
  constructor(c, out, n = 3) { this.c = c; this.out = c.createGain(); this.out.gain.value = LOUD; this.out.connect(out); this.n = n; this.b = {}; this.v = []; this.ready = false; }
  *make() { const r = RNG(1911); for (const L of [LOOPS, SHOTS]) for (const k in L) { const d = L[k](r), b = this.c.createBuffer(1, d.length, HZ); b.getChannelData(0).set(d); this.b[k] = b; yield k; } for (let i = 0; i < this.n; i++) this.v.push(this.voice()); this.ready = true; }
  /** One car: two trucks, each with its place in the street, its motor and its gears. */
  voice() {
    const c = this.c, G = (v = 0) => { const g = c.createGain(); g.gain.value = v; return g; }, F = (type, f, q, g = 0) => { const n = c.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; n.gain.value = g; return n; };
    const end = () => { const pan = c.createPanner(), air = F('lowpass', 9000, .4), a = F('peaking', 205, 1.8, 5), b = F('peaking', 520, 2, 6), d = F('peaking', 1150, 2.2, 4), boom = F('peaking', 96, 1.1, 0), vol = G(1); pan.panningModel = 'equalpower'; pan.distanceModel = 'inverse'; pan.refDistance = 5; pan.rolloffFactor = 1.3; pan.maxDistance = 2000; a.connect(b).connect(d).connect(boom).connect(air).connect(vol).connect(pan).connect(this.out); return { pan, air, boom, vol: vol.gain, a, b, d, body: a, open: air }; };
    const A = end(), Z = end(), loop = (k, to) => { const s = c.createBufferSource(), g = G(); s.buffer = this.b[k]; s.loop = true; s.playbackRate.value = .02; s.connect(g); for (const q of to) g.connect(q); s.start(0, Math.random() * s.buffer.duration); return { r: s.playbackRate, g: g.gain }; };
    return { k: null, A, Z, g1: loop('gears', [A.body]), g2: loop('gears', [Z.body]), mo: loop('motor', [A.body, Z.body]), ro: loop('roll', [A.body, Z.body]), ra: loop('rattle', [A.open, Z.open]), wi: loop('wire', [Z.open]), sh: loop('shoes', [A.open, Z.open]), pump: null };
  }
  /** One stroke, at seconds from now. */
  shot(k, to, v, rate = 1, at = 0) { const c = this.c, s = c.createBufferSource(), g = c.createGain(); s.buffer = this.b[k]; s.playbackRate.value = rate; g.gain.value = v; s.connect(g).connect(to); s.start(c.currentTime + .01 + Math.max(0, at)); s.onended = () => g.disconnect(); }
  /** The motorman's gong. A car without a voice of its own is too far away to be heard. */
  gong(k, n = 2, v = .5, gap = .19) { const q = this.v.find(q => q.k === k); if (q) for (let i = 0; i < n; i++) this.shot('gong', q.A.open, v * (i ? .9 : 1), (k.k === 'k' ? .8 : .97) + (k.num * 7 % 9) * .009, i * gap); }
  pump(v, on) {
    const c = this.c, t = c.currentTime; if (on && !v.pump) { const s = c.createBufferSource(), g = c.createGain(); s.buffer = this.b.pump; s.loop = true; s.playbackRate.setValueAtTime(.4, t); s.playbackRate.linearRampToValueAtTime(1, t + .8); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.42, t + .15); s.connect(g).connect(v.Z.a); s.start(t); v.pump = { s, g }; }
    else if (!on && v.pump) { const { s, g } = v.pump; v.pump = null; s.playbackRate.cancelScheduledValues(t); s.playbackRate.setValueAtTime(1, t); s.playbackRate.linearRampToValueAtTime(.3, t + .9); g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(.42, t); g.gain.linearRampToValueAtTime(0, t + .9); s.stop(t + 1); s.onended = () => g.disconnect(); }
  }
  /** cars: the leading cars, nearest first. P: the listener. ride: the car the listener sits in. T: the lines. */
  update(dt, cars, P, ride, T, duck = 1) {
    if (!this.ready) return; const t = this.c.currentTime; this.out.gain.setTargetAtTime(LOUD * duck, t, .3); const near = cars.filter(k => k.d < 185).slice(0, this.n), S = (p, x, k = .06) => p.setTargetAtTime(x, t, k);
    for (const v of this.v) if (v.k && !near.includes(v.k)) { this.pump(v, false); for (const q of ['g1', 'g2', 'mo', 'ro', 'ra', 'wi', 'sh']) S(v[q].g, 0); v.k = null; v.free = t; }
    for (const k of near) if (!this.v.some(v => v.k === k)) { const v = this.v.find(v => !v.k && t - (v.free ?? -9) > .3); if (!v) continue; Object.assign(v, { k, s: k.v, acc: 0, br: 0, peak: 0, hold: k.hold, d: null, ax: [], ht: undefined, no: undefined, told: null }); k.air ??= .6 + Math.random() * .4; k.wear ??= [Math.random(), Math.random(), Math.random()]; }
    for (const v of this.v) if (v.k) this.one(v, dt, P, v.k === ride, T, S, t);
  }
  one(v, dt, P, me, T, S, t) {
    const k = v.k, key = k.k === 'k', L = T?.lanes[k.lane], sp = k.sp, s = k.v, wb = key ? 1.95 : 1.47, mine = T && k === T.mine && T.drive, W = k.wear; let car = k; if (k.train) for (const q of k.train) if (q.d < car.d) car = q;
    const e = car.m.elements, first = v.d === null, tc = first ? .001 : key ? .2 : .03; for (const [E, o] of [[v.A, -sp.truck], [v.Z, sp.truck]]) { const p = [e[12] + e[8] * o, e[13] + .5 + e[9] * o, e[14] + e[10] * o], q = E.pan; if (q.positionX) { S(q.positionX, p[0], tc); S(q.positionY, p[1], tc); S(q.positionZ, p[2], tc); } else q.setPosition(...p); }
    const d = Math.hypot(e[12] - P.x, e[13] - P.y, e[14] - P.z), dop = me || first ? 0 : clamp((v.d - d) / dt, -16, 16) / 343; v.d = d; v.acc += ((s - v.s) / dt - v.acc) * Math.min(1, dt * 7); v.s = s;
    // what the machinery is doing
    const slow = mine ? k.brake : clamp((-v.acc - .2) / .8), a = Math.max(clamp(k.amps || 0), !mine && slow < .02 && s > 3 ? .3 : 0), run = s > .04 ? 1 : 0, // at a steady speed the current still flows
      rate = Math.max(.02, s / V0 * (key ? .81 : 1) * (1 + dop)), pull = .15 + .85 * clamp(a * 1.2) ** .6, g = run * clamp(s / 2.2) ** .6 * pull * (key ? .75 : .52), roll = clamp(s / 9, 0, 1.5) ** 1.2;
    S(v.g1.r, rate * (1 + .009 * W[0])); S(v.g2.r, rate * (1 - .009 * W[1])); S(v.g1.g, g); S(v.g2.g, g * .92); S(v.mo.r, rate); S(v.mo.g, .20 * a * clamp(s / 1.6)); S(v.ro.r, Math.max(.05, s / V0 * (1 + dop))); S(v.ro.g, roll * (key ? .62 : .40)); S(v.ra.r, .9 + W[2] * .2); S(v.ra.g, roll * (me ? .42 : .16)); S(v.wi.r, Math.max(.05, s / V0 * (1 + dop))); S(v.wi.g, key ? 0 : roll * .22);
    for (const E of [v.A, v.Z]) { S(E.air.frequency, clamp(15000 / (1 + d / 14), 700, 15000), .1); S(E.boom.gain, me ? 6 : 0, .2); S(E.vol, me ? .48 : 1, .2); if (first) for (const [f, h] of [[E.a, 205], [E.b, 520], [E.d, 1150]]) f.frequency.value = h * (key ? .8 : 1) * (.94 + W[2] * .12); }
    // brakes: the shoes take hold, groan as the wheels come to rest, and are let go with a sigh; the pump makes up the air
    const br = !mine && k.hold > .5 ? 1 : slow; if (br > .25 && v.br <= .25 && s > .5) this.shot('hiss', v.A.open, .16); v.peak = Math.max(v.peak, br); if (br < .08 && v.peak > .3) { this.shot('sigh', v.Z.open, .5 * v.peak, .95 + W[2] * .1); k.air -= .2 * v.peak; v.peak = 0; } v.br = br;
    S(v.sh.g, br > .2 && s > .06 && s < 2.8 ? .34 * br * Math.sin(Math.PI * clamp(s / 2.8) ** .6) : 0, .05); S(v.sh.r, .78 + s * .11); k.air = v.pump ? k.air + dt * .034 : k.air - dt * .0015; this.pump(v, v.pump ? k.air < 1 : k.air < .66 && (s < .1 || k.air < .4));
    // signals: one bell for the next stop, two to go ahead, and the motorman answers on the gong
    const h = k.hold || 0, c2 = (n, v1) => { for (let i = 0; i < n; i++) this.shot('bell', v.A.open, v1 * (me ? 1.3 : 1), .97 + W[1] * .06, i * .27); }; if (v.hold > 1.75 && h <= 1.75) c2(2, .20); if (v.hold > .95 && h <= .95) this.gong(k, 2, .26, .3); v.hold = h; const nx = k.next, far = nx ? nx.s - k.s : 1e9;
    if (nx && nx !== v.told && s > 2.5) { if (!k.skip && far < 78 && far > 25) { v.told = nx; c2(1, .20); } else if (k.skip && far < 36) { v.told = nx; this.gong(k, 2, .5, .24); } }
    // the controller's notches, for those who stand close
    const no = mine ? k.notch : k.amps > .05 ? 1 + Math.min(7, Math.floor(s / (key ? 1.6 : 1.05))) : 0; if (no !== v.no) { if (v.no !== undefined && d < 24) this.shot('notch', v.A.open, no ? .20 : .28, no ? 1 : .8); v.no = no; }
    // The joints of the left and the right rail lie half a rail apart, each in its place in the street, and every axle finds them; so are the gaps where another line crosses.
    if (s > .4 && d < 120) { const cut = L ? gaps(T, L) : [], next = (x) => { const n = Math.ceil(x * 2 / RAIL + 1e-6); let y = n * RAIL / 2, h = (n % 2 ? .75 : 1) * (key ? .52 : .34) * clamp(s / 7) ** .8; for (const c of cut) for (const r of [-.72, .72]) if (c + r > x && c + r < y) { y = c + r; h = (key ? .5 : .42) * clamp(s / 5) ** .7; } return [y, h]; };
      [[sp.truck + wb / 2, v.A], [sp.truck - wb / 2, v.A], [wb / 2 - sp.truck, v.Z], [-sp.truck - wb / 2, v.Z]].forEach(([o, E], i) => { const x = car.s + o, [y, h] = next(x); if (y !== v.ax[i] && (y - x) / s < dt * 1.25) { v.ax[i] = y; this.shot('joint', E.a, h * (.85 + Math.random() * .3), .93 + Math.random() * .14, (y - x) / s); } }); }
    const q = Math.floor(k.s / SPAN); if (q !== v.ht) { if (v.ht !== undefined && !key && s > 1 && d < 60) this.shot('hanger', v.Z.open, .10 * clamp(s / 7)); v.ht = q; }
  }
}
