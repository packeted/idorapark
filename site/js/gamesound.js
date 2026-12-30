// The noises of the games: a .22 going off under a board roof, lead on iron ducks and on the steel wall behind them, clay pipes, a slide
// worked by hand, wooden balls and pins, the mallet, the gong, flash powder. All of it is computed here when the sound is switched on.
import { CROWD } from './throng.js';
import { RNG, clamp } from './util.js';
const TAU = Math.PI * 2, HZ = 32000;
const low = (f) => { const a = 1 - Math.exp(-TAU * f / HZ); let y = 0; return (x) => y += (x - y) * a; };
const ring = (f, q) => { const w = TAU * f / HZ, r = Math.exp(-w / 2 / q), a = 2 * r * Math.cos(w), b = -r * r, g = (1 - r * r) * .5; let y1 = 0, y2 = 0; return (x) => { const y = g * x + a * y1 + b * y2; y2 = y1; y1 = y; return y; }; };
const buf = (sec) => new Float32Array(Math.ceil(sec * HZ));
/** Bring the loudest point to v, and let the end run out so that it never clicks. */
const peak = (d, v = .95) => { let m = 0; for (const x of d) m = Math.max(m, Math.abs(x)); const n = d.length, e = Math.min(n, .012 * HZ | 0); for (let i = 0; i < n; i++) d[i] *= v / m * (n - i < e ? (n - i) / e : 1); return d; };
/** Struck metal or wood: partials [frequency, strength, seconds to fade]. */
const struck = (d, at, v, parts, r, knock = .3, dull = 3000) => { const z = low(dull), n0 = Math.round(at * HZ); for (let i = n0; i < d.length; i++) { const t = (i - n0) / HZ; let y = 0; for (const [f, a, s] of parts) y += a * Math.sin(TAU * f * t + f) * Math.exp(-t * 4.6 / s); const w = r() - .5; d[i] += v * (y * Math.min(1, t / .0006) + knock * 2 * z(w) * Math.exp(-t / .004)); } return d; };
/** What a boarded room sends back: a few early answers and a short tail. */
const room = (d, r, w = .5, tail = .07) => { const s = d.slice(), T = [[.0063, .52], [.0117, .40], [.0189, .34], [.0271, .25], [.0412, .19], [.0633, .12]], a = T.map(([, v], i) => low(3600 - i * 420)); for (let i = 0; i < d.length; i++) T.forEach(([t, v], k) => { const j = i - Math.round(t * HZ); d[i] += w * v * a[k](j >= 0 ? s[j] : 0) * (k % 2 ? -1 : 1); }); const z = low(1900); let e = 0; for (let i = 0; i < d.length; i++) { e = Math.max(e * Math.exp(-1 / tail / HZ), Math.abs(s[i])); d[i] += w * .28 * e * z(r() - .5) * 2; } return d; };

const MAKE = {
  /** The crack: gas breaking out of the muzzle, a push of air under it, and the shed answering. */
  crack(r) { const d = buf(.55), a = low(5200), b = low(900), h = low(150); for (let i = 0; i < d.length; i++) { const t = i / HZ, n = r() - .5, x = b(n); d[i] = Math.min(1, t / .00025) * (1.5 * a(n) * Math.exp(-t / .0042) + 2.6 * (x - h(x)) * Math.exp(-t / .017) + .42 * Math.sin(TAU * (190 * t - 700 * t * t)) * Math.exp(-t / .016)) + (t < .0006 ? .9 * Math.sin(Math.PI * t / .0006) : 0); } return peak(room(d, r, .62, .085)); },
  /** Lead on a duck of cast iron. */
  ping(r) { return peak(room(struck(buf(.75), 0, 1, [[1730, .5, .42], [2890, .55, .34], [4310, .42, .22], [6120, .30, .13], [7900, .16, .08]], r, .7, 6500), r, .25), .8); },
  /** And past it, on the wall. */
  steel(r) { return peak(room(struck(buf(.4), 0, 1, [[310, .5, .16], [545, .42, .12], [980, .30, .07], [1720, .18, .05]], r, 1.0, 4200), r, .4), .7); },
  bell(r) { return peak(struck(struck(buf(1.8), 0, 1, [[1180, .5, 1.7], [1187, .3, 1.5], [2690, .34, .9], [4420, .2, .45], [6650, .1, .22]], r, .3, 6000), .115, .45, [[1180, .5, 1.5], [2690, .3, .7]], r, .2), .8); },
  clay(r) { const d = buf(.42); for (let k = 0; k < 9; k++) { const at = k ? r() ** 1.6 * .24 : 0, f = 2300 + r() * 3600; struck(d, at, k ? .25 + r() * .3 : 1, [[f, .5, .035], [f * 1.47, .4, .025], [f * 2.1, .2, .015]], r, .8, 7000); } return peak(d, .7); },
  /** Back and forth: two stops of steel on steel, and the hammer cocked between them. */
  slide(r) { const d = buf(.42); for (const [at, v, f] of [[.012, .7, 1500], [.085, .35, 2600], [.125, .5, 1250], [.255, 1, 1750], [.268, .6, 900]]) struck(d, at, v, [[f, .4, .022], [f * 1.9, .3, .014], [f * 3.1, .2, .009], [230, .35, .02]], r, .9, 5200); const a = low(3800), b = low(1500); for (let i = 0; i < d.length; i++) { const t = i / HZ, n = a(r() - .5); d[i] += .22 * (n - b(n)) * (Math.exp(-(((t - .06) / .035) ** 2)) + Math.exp(-(((t - .20) / .035) ** 2))); } return peak(d, .7); },
  lay(r) { return peak(struck(struck(buf(.3), 0, 1, [[190, .6, .09], [410, .4, .05], [1300, .15, .03]], r, .6, 2200), .07, .5, [[230, .5, .07], [520, .3, .04]], r, .4, 2000), .6); },
  /** A ball of hard wood let go over boards. */
  drop(r) { return peak(struck(buf(.35), 0, 1, [[98, .8, .16], [176, .5, .10], [330, .3, .06], [780, .15, .03]], r, .4, 1600), .7); },
  /** Wooden wheels on a board floor, a crowd of them: every seam gives every wheel a knock, and the floor on its joists answers low and dry. */
  wheels(r) { const n = 3.1 * HZ | 0, x = 3200, d = new Float32Array(n + x), R = [[165, 2.2, .55], [310, 2.0, .90], [560, 1.8, .95], [980, 1.8, .72], [1750, 1.6, .40]].map(([f, q, v]) => [ring(f, q), v]), a = low(1300), h = low(260), t = low(4200), e = low(120), e2 = low(120); for (let i = 0; i < d.length; i++) { const s = r() - .5, k = r() < 340 / HZ ? (r() - .35) * 9 : 0, y = a(s); let z = .5 * (y - h(y)) + .06 * t(k); for (const [f, v] of R) z += v * f(k + s * .5); z -= e(z); d[i] = z - e2(z); } for (let i = 0; i < x; i++) { const k = i / x; d[i] = d[i] * Math.sqrt(k) + d[n + i] * Math.sqrt(1 - k); } let q = 0; for (const v of d) q += v * v; q = 3 * Math.sqrt(q / d.length); return peak(d.slice(0, n).map(v => Math.tanh(v / q)), .8); },
  rumble(r) { const n = 2.1 * HZ | 0, x = 2600, d = new Float32Array(n + x), a = low(420), b = low(260), h = low(60), m = ring(185, 2.2), W = 20; for (let i = 0; i < d.length; i++) { const w = TAU * i / n * W, s = r() - .5, y = b(a(s)); d[i] = (y - h(y) + .5 * m(s)) * (1 + .35 * Math.cos(w) + .2 * Math.cos(2 * w + 1)); } for (let i = 0; i < x; i++) { const k = i / x; d[i] = d[i] * Math.sqrt(k) + d[n + i] * Math.sqrt(1 - k); } return peak(d.slice(0, n), .8); },
  /** Maple pins thrown back against each other and the hood. */
  pins(r) { const d = buf(.8); for (let k = 0; k < 9; k++) { const at = k ? r() ** 1.5 * .42 : 0, f = 640 + r() * 760; struck(d, at, k ? .25 + r() * .45 : 1, [[f, .6, .055], [f * 2.32, .35, .03], [f * 3.9, .18, .018], [240, .3, .05]], r, .7, 4200); } return peak(room(d, r, .45, .09)); },
  thud(r) { return peak(struck(buf(.4), 0, 1, [[72, 1, .2], [120, .5, .12]], r, .5, 700), .8); },
  setup(r) { const d = buf(.9); for (let k = 0; k < 5; k++) { const f = 700 + r() * 500; struck(d, .10 + k * .035 + r() * .03, .6 + r() * .4, [[f, .6, .05], [f * 2.3, .3, .03], [210, .3, .06]], r, .6, 4000); } struck(d, 0, .8, [[420, .4, .05], [1350, .4, .04], [2900, .2, .02]], r, .8, 5000); struck(d, .34, .6, [[380, .4, .06], [1220, .3, .04]], r, .7, 4000); return peak(room(d, r, .4, .08), .8); },
  knock(r) { return peak(struck(buf(.16), 0, 1, [[860, .7, .04], [1490, .4, .025], [2650, .2, .014]], r, .5, 4200), .7); },
  /** Mallet, lever and the weight thrown up from it, all within a tenth of a second. */
  whack(r) { const d = struck(buf(.6), 0, 1, [[64, 1.1, .26], [118, .7, .14], [240, .4, .07]], r, 1.1, 1500); struck(d, .012, .5, [[690, .5, .07], [1630, .3, .05], [2850, .2, .04]], r, .5, 4000); return peak(d); },
  /** The weight running up its wire and coming down again. */
  zip(r) { const d = buf(1.0), a = ring(1500, 3), b = ring(2900, 5); let p = 0; for (let i = 0; i < d.length; i++) { const t = i / HZ, v = Math.max(.12, 1 - t); p += (46 + 210 * v) / HZ; const s = (r() - .5) * (.35 + .65 * (p % 1 < .25 ? 1 : 0)); d[i] = (a(s) + .5 * b(s)) * v * v * Math.min(1, t / .02); } return peak(d, .7); },
  clack(r) { return peak(struck(buf(.3), 0, 1, [[520, .5, .10], [1340, .4, .07], [2480, .25, .05]], r, .6, 4000), .8); },
  /** The gong at the top of the post. */
  gong(r) { return peak(struck(buf(3.4), 0, 1, [[438, .42, 3.2], [441.5, .3, 3.0], [902, .34, 2.0], [1216, .30, 1.5], [1790, .2, .9], [2440, .14, .55], [3300, .08, .3]], r, .35, 5000)); },
  /** Magnesium powder: a breath, not a bang. */
  poof(r) { const d = buf(.9), h = low(90); let y = 0, q = 0; for (let i = 0; i < d.length; i++) { const t = i / HZ, f = 300 + 5200 * Math.exp(-t / .055), k = 1 - Math.exp(-TAU * f / HZ), n = r() - .5; y += (n - y) * k; q += (y - q) * k; d[i] = (q - h(q)) * 3 * Math.min(1, t / .004) * (Math.exp(-t / .10) + .22 * Math.exp(-t / .32)) + .55 * Math.sin(TAU * 58 * t) * Math.exp(-t / .07) * Math.min(1, t / .005); } return peak(d, .9); },
  /** An iron ring on an iron hook. */
  creak(r) { const d = buf(.5), a = ring(1240, 14), b = ring(2050, 18); let p = 0; for (let i = 0; i < d.length; i++) { const t = i / HZ; p += (62 + 46 * Math.sin(Math.PI * t / .5)) / HZ; const s = (p % 1 < .12 ? 1 : 0) * (.7 + .6 * r()); d[i] = (a(s) + .7 * b(s)) * Math.sin(Math.PI * clamp(t / .5)) ** 1.5; } return peak(d, .5); },
  /** A dozen pairs of hands. */
  applause(r) { const d = buf(3.2); for (let k = 0; k < 12; k++) { const every = .22 + r() * .09, f = 850 + r() * 900, v = .35 + r() * .65; for (let t = r() * .35; t < 2.2 + r() * .9; t += every * (.92 + r() * .16)) { const n0 = t * HZ | 0, b = ring(f * (.95 + r() * .1), 2.2), c = ring(f * 2.4, 2), g = v * (.7 + r() * .5) * Math.min(1, (3.15 - t) * 1.3), n = .045 * HZ | 0; for (let i = 0; i < n && n0 + i < d.length; i++) { const u = i / HZ, s = (r() - .5) * Math.min(1, u / .0008) * Math.exp(-u / .0065); d[n0 + i] += g * (b(s) + .6 * c(s) + .25 * s); } } } return peak(room(d, r, .35, .1), .85); },
  /** One pair of hands, the visitor's own. */
  clap(r) { const d = buf(.16), b = ring(1080, 1.6), c = ring(2350, 1.8), a = low(5200); for (let i = 0; i < d.length; i++) { const t = i / HZ, n = (r() - .5) * Math.min(1, t / .0004) * (Math.exp(-t / .004) + .20 * Math.exp(-t / .022)); d[i] = 1.6 * b(n) + .8 * c(n) + .25 * a(n); } return peak(d, .8); },
  thump(r) { return peak(struck(buf(.25), 0, 1, [[85, 1, .12], [170, .4, .08]], r, .4, 900), .7); },
  /** A cent through a slot of brass, along its chute and into the box. */
  coin(r) { const d = buf(.55); for (const [at, v, f] of [[0, .8, 4900], [.045, .5, 5600], [.12, .35, 5200], [.215, .7, 4300], [.262, .4, 4650], [.292, .22, 4480]]) struck(d, at, v, [[f, .5, .07], [f * 1.53, .35, .045], [f * 2.31, .2, .025]], r, .5, 7500); struck(d, .215, .55, [[330, .5, .05], [760, .3, .03]], r, .5, 2600); return peak(d, .7); },
  /** Half a second of a reel of cards: each one springs off the stop and slaps down on those before it, sixteen or seventeen a second. */
  flutter(r) { const n = .5 * HZ | 0, d = new Float32Array(n), a = ring(1750, 1.4), b = ring(3900, 1.6), h = low(5200), k = 8, w = []; for (let i = 0; i < k; i++) w.push([(i + .5 + (r() - .5) * .16) / k * n, .7 + r() * .6]); for (let i = 0; i < n; i++) { let e = 0; for (const [at, v] of w) { const t = (i - at) / HZ; if (t > 0) e += v * Math.min(1, t / .0007) * Math.exp(-t / .008); else if (t > -.02) e += .10 * v * Math.exp(t / .007); } const s = h(r() - .5) * e; d[i] = a(s) + .55 * b(s) + .12 * s; } return peak(d, .7); },
  /** A fist in a leather glove of straw: the slap, the weight behind it, and the chain. */
  whap(r) { const d = struck(buf(.5), 0, 1, [[88, 1.0, .17], [142, .7, .11], [230, .3, .06]], r, 1.2, 1700), a = low(2600), b = low(500); for (let i = 0; i < d.length; i++) { const t = i / HZ, n = a(r() - .5); d[i] += 1.5 * (n - b(n)) * Math.min(1, t / .0006) * Math.exp(-t / .016); } for (let i = 0; i < 5; i++) struck(d, .05 + i * .06 + r() * .03, .10 * (1 - i * .15), [[2300 + r() * 900, .5, .03], [5100, .3, .02]], r, .4, 7000); return peak(room(d, r, .35, .08), .85); },
  /** A ball into a cat of stuffed canvas, or into the cloth behind. */
  whump(r) { const d = struck(buf(.4), 0, 1, [[104, .9, .12], [176, .5, .07]], r, .9, 1000), a = low(760), h = low(120); for (let i = 0; i < d.length; i++) { const t = i / HZ, n = a(r() - .5); d[i] += 2.4 * (n - h(n)) * Math.min(1, t / .002) * (Math.exp(-t / .03) + .25 * Math.exp(-t / .11)); } return peak(d, .8); },
};
/** Loudness of each at a metre or so, how far it carries, and how fast it fades with distance. */
const HOW = { crack: [.80, 6, 1.15], ping: [.50, 6, 1.0], steel: [.36, 6, 1.1], bell: [.50, 7, 1.0], clay: [.42, 6, 1.1], slide: [.20, 3, 1.4], lay: [.24, 3, 1.4], drop: [.42, 4, 1.3], pins: [.80, 5, 1.1], thud: [.40, 5, 1.2], setup: [.45, 5, 1.1], knock: [.30, 3.5, 1.3], whack: [.95, 5, 1.2], zip: [.26, 4, 1.3], clack: [.42, 4, 1.3], gong: [.80, 9, 1.0], poof: [.75, 5, 1.2], creak: [.16, 3, 1.4], thump: [.4, 4, 1.3], applause: [.40, 6, 1.1], clap: [.34, 2, 1.4], coin: [.22, 2, 1.5], flutter: [.17, 1.6, 1.6], whap: [.62, 4, 1.3], whump: [.60, 4, 1.3], laugh: [.34, 6, 1.1], titter: [.26, 5, 1.2], gasp: [.30, 6, 1.1], ooh: [.40, 9, 1.0], cheer: [.42, 8, 1.0], shriek: [.55, 9, 1.0], shriek2: [.50, 9, 1.0] };

export class GameSound {
  constructor(c, out) { this.c = c; this.out = c.createGain(); this.out.connect(out); this.b = {}; this.ready = false; this.rolls = []; this.n = 0; }
  *make(balls = 4, own = 1) {
    const r = RNG(1907), c = this.c; for (const k in MAKE) { const d = MAKE[k](r), b = this.b[k] = c.createBuffer(1, d.length, HZ); b.getChannelData(0).set(d); yield k; }
    for (let i = 0; i <= balls + own; i++) { const s = c.createBufferSource(), g = c.createGain(), p = this.pan([0, 0, 0], 4, 1.2); s.buffer = i < balls ? this.b.rumble : this.b.wheels; s.loop = true; g.gain.value = 0; s.connect(g).connect(p).connect(this.out); s.start(0, i * .6); this.rolls.push({ g: g.gain, r: s.playbackRate, p }); } this.ready = true;
    for (const k in CROWD) { const it = CROWD[k](r); let q; while (!(q = it.next()).done) yield k; const b = c.createBuffer(1, q.value.length, HZ); b.getChannelData(0).set(q.value); this.b[k] = b; yield k; }
  }
  pan(p, ref, roll) { const n = this.c.createPanner(); n.panningModel = 'equalpower'; n.distanceModel = 'inverse'; n.refDistance = ref; n.rolloffFactor = roll; n.maxDistance = 2000; if (n.positionX) { n.positionX.value = p[0]; n.positionY.value = p[1]; n.positionZ.value = p[2]; } else n.setPosition(...p); return n; }
  /** One noise at p. Sound takes its time: what happens far away is heard later. */
  play({ k, p, v = 1, rate = 1, at = 0 }, P) { if (!this.b[k]) return; const h = HOW[k], d = Math.hypot(p[0] - P.x, p[1] - P.y, p[2] - P.z); if (!this.ready || !h || this.n > 26 || h[0] * v * h[1] / (h[1] + h[2] * Math.max(0, d - h[1])) < .006) return; const c = this.c, s = c.createBufferSource(), g = c.createGain(), n = this.pan(p, h[1], h[2]); s.buffer = this.b[k]; s.playbackRate.value = rate; g.gain.value = h[0] * v; s.connect(g).connect(n).connect(this.out); s.start(c.currentTime + .004 + at + d / 343); this.n++; this.last = k; (this.count ||= {})[k] = (this.count[k] || 0) + 1; s.onended = () => { this.n--; g.disconnect(); n.disconnect(); }; }
  /** The balls that are rolling now, then the floor of the Social Whirl, the skaters, and last the visitor's own skates: [x, y, z, loudness, speed]. */
  roll(list) { const t = this.c.currentTime; this.rolls.forEach((q, i) => { const b = list[i]; q.g.setTargetAtTime(b ? b[3] * .5 : 0, t, .04); if (!b) return; q.r.setTargetAtTime(clamp(b[4] / 5, .3, 1.4), t, .05); if (q.p.positionX) { q.p.positionX.setTargetAtTime(b[0], t, .03); q.p.positionY.setTargetAtTime(b[1], t, .03); q.p.positionZ.setTargetAtTime(b[2], t, .03); } else q.p.setPosition(b[0], b[1], b[2]); }); }
}
