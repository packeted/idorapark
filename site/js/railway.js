// L.A. Thompson's Scenic Railway along 56th Street: the four tracks on their trestle, the power house below them, the car shed
// beside the station, and two narrow side trestles. The station itself is in station.js.
//
// The plan is the survey's of 1911. It draws the trestle's outline, the lines between the four tracks, and the turn at the west end.
// The heights of the west half are measured from a postcard. Its camera stood by Shattuck Avenue just south of 56th Street and was
// worked out from the surveyed plan; all marks agree within about three pixels. The straight slope up to the high point, over the
// power house, is the hill the cable pulls the cars up; from there they run by themselves, which settles the direction of three tracks.
// Not in that picture, so a guess: the track nearest the park, everything east of the big hill, and the way through the station.
import { L } from './mat.js';
import { S, walls, plain, edge, path3, Track, sparing, boardFence } from './kit.js';
import { door, win } from './houses.js';
import { Coaster, headroom, tubCar } from './rides1.js';
import { WARM, WHITE, PW, sign } from './park1.js';
import { lerp, smooth, inPoly, offsetPoly } from './util.js';
const PI = Math.PI, WOOD = 0xe2ddd1, WORN = 0xc9c2b4, TRIM = 0xf4f0e6, OLD = 0x8c7c6a, BAY = 2.963, HALF = .9;
const D = [.97815, .20791], N = [-.20791, .97815], O = S(515, 1275);
/** Ground plan of the railway: u runs along 56th Street from the turn to the station, v from the park towards the street. */
export const U = (u, v) => [O[0] + D[0] * u + N[0] * v, O[1] + D[1] * u + N[1] * v];
const HUB = [-16.5, 5.1], LOW = 10.55, HIGH = 8.65, POWER = [[27.0, 2.5], [40.5, 2.6], [40.6, 6.4], [27.1, 6.2]];
const arc = (cu, cv, r, a0, a1, k, y) => Array.from({ length: k + 1 }, (_, i) => { const a = lerp(a0, a1, i / k); return [cu + Math.cos(a) * r, cv + Math.sin(a) * r, typeof y === 'number' ? y : lerp(y[0], y[1], i / k)]; });
/** The way of the cars, leg by leg: [u, v, height of the rails above the railway's datum]. */
const LEGS = [
  ['hall', [[118, 14, 3.6], [124, 14, 3.6], ...arc(128, 9.8, 4.2, PI / 2, -PI / 2, 6, 3.6), [122.5, 5.6, 3.6], [118, 5.85, 3.6], [113.2, 7.6, 3.6], [108.8, 9.5, 3.6]]],
  ['hill', [[104.6, 10.35, 3.6], [98, 10.25, 3.6], [88, 10.05, 3.55], [78, 9.95, 3.5], [72.5, 9.9, 3.65], [68.6, 9.9, 4.5], [62.8, 9.85, 5.87], [55.9, 9.8, 7.49], [52, 9.75, 8.45], [47.1, 9.7, 9.65], [43.5, 9.65, 10.55], [40.6, 9.6, 11], [37.9, 9.6, 10.9], [33.6, 9.55, 9.95], [31, 9.5, 8.95], [28.5, 9.45, 8.1], [25.6, 9.4, 7.35], [22.8, 9.4, 6.85], [19.9, 9.35, 6.45], [16.9, 9.35, 6.28], [14.7, 9.35, 6.55], [11.7, 9.35, 7.3], [8.8, 9.35, 8.1], [6.3, 9.35, 8.8], [3.7, 9.35, 9.4], [0, 9.4, 9.8], [-4, 10, 9.85], [-8, 11.4, 9.85], [-12, 12.85, 9.85]]],
  ['high', arc(...HUB, HIGH, PI / 2, PI * 1.5, 8, [9.85, 9.65])],
  ['back', [[-13.3, -3.05, 9.6], [-10.4, -1.5, 9.6], [-7.3, 1.35, 9.55], [-4.7, 4.3, 9.5], [-1.8, 6.2, 9.4], [1.9, 6.9, 9.3], [5.3, 7, 9.1], [7, 7, 8.85], [9.7, 7, 8.25], [12.9, 7.05, 7.15], [15.8, 7.1, 6.3], [18.1, 7.1, 5.7], [21, 7.15, 5.15], [25, 7.2, 4.88], [27.9, 7.2, 5.1], [30.9, 7.2, 5.6], [33.9, 7.25, 6], [37.1, 7.3, 6.1], [40.4, 7.3, 5.85], [43.2, 7.35, 5.6], [48, 7.4, 5.55], [54, 7.45, 5.55], [60.8, 7.55, 5.47], [67, 7.6, 5.4], [73, 7.7, 5.1], [79, 7.75, 4.2], [85, 7.75, 2.7], [90.5, 7.5, 1.35], [96, 6.95, .65], [101, 6.3, .5]]],
  ['cave', [[105, 6.1, .5], [109, 7.1, .5], [113.5, 9.5, .5], ...arc(118, 6.35, 4.15, PI / 2, -PI / 2, 6, .5), [112, 2.2, .5]]],
  ['out', [[104.6, 2.2, .5], [96, 2.25, .5], [86, 2.25, .5], [76, 2.1, .5], [66, 1.95, .55], [60, 1.9, .95], [50, 1.75, 2.5], [40, 1.7, 4.05], [30, 1.6, 5.6], [20, 1.4, 7.1], [16, 1.35, 7.55], [11, 1.3, 7.7], [5, 1.25, 7.6], [0, 1.1, 7.5], [-4, .5, 7.45], [-7.6, -.7, 7.4], [-11, -2.95, 7.35], [-13.8, -4.6, 7.3]]],
  ['low', arc(...HUB, LOW, PI * 1.5, PI / 2, 8, [7.28, 7.05])],
  ['front', [[-13.5, 15.6, 6.85], [-7.7, 15.55, 6.45], [-1.6, 15.5, 6.12], [3.3, 15.45, 5.98], [5.5, 15.47, 5.6], [7.7, 15.5, 4.8], [11.6, 15.55, 3.4], [15.8, 15.6, 2.18], [20.1, 15.65, 1.5], [23, 15.7, 1.42], [26, 15.7, 1.8], [29.7, 15.75, 2.8], [33.8, 15.8, 3.4], [38.2, 15.8, 3.3], [41.6, 15.85, 2.9], [46.4, 15.9, 2.42], [52, 15.95, 2.35], [58.1, 16, 2.4], [66.8, 16.1, 2.6], [77, 16.1, 2.95], [88, 16.05, 3.35], [97, 15.6, 3.6], [104.5, 14.75, 3.6], [110, 14.15, 3.6]]],
];
/** How far the deck reaches to the left and to the right of the middle of the track. At the turn the upper track has a walk on its inner side. */
const reach = (f) => { const w = smooth(-1, -11, f.u), n = lerp(1.05, .96, w); return { hill: [lerp(1.7, 1, w), lerp(1.05, 2.7, w)], high: [1, 2.7], back: [1.05, lerp(1.05, 2.7, w)], out: [n, 1.05], low: [.96, 1.05], front: [n, 1.05] }[f.leg] || [.97, .97]; };
const indoors = (f) => f.leg === 'hall' || f.leg === 'cave';

export function scenic(P) {
  const g = P.g('scenicrun'), H = P.H, y0 = P.scenic.y, line = path3(LEGS.flatMap(l => l[1]).map(([u, v, h]) => { const p = U(u, v); return [p[0], y0 + h, p[1]]; }), .75, true), n = line.n;
  let y = line.p.map(p => p[1]); for (let k = 0; k < 3; k++) y = y.map((q, i) => (y[(i + n - 2) % n] + 2 * y[(i + n - 1) % n] + 2 * q + 2 * y[(i + 1) % n] + y[(i + 2) % n]) / 8);
  const tk = new Track(line.p.map((p, i) => [p[0], y[i], p[2]]), true).autobank(3.6, .6, .13);
  const near = (u, v, h) => { const p = U(u, v); let b = 0, e = 1e9; tk.p.forEach((q, i) => { const d = Math.hypot(q[0] - p[0], q[1] - y0 - h, q[2] - p[1]); if (d < e) { e = d; b = i; } }); return b; }, at = (u, v, h) => tk.s[near(u, v, h)];
  const begin = LEGS.map(([name, p]) => [near(...p[0]), name]), F = tk.p.map((p, i) => { const q = tk.at(Math.min(tk.s[i] + 1e-3, tk.len - 1e-3), {}), l = Math.hypot(q.t[0], q.t[2]), x = p[0] - O[0], z = p[2] - O[1]; return { i, p, s: tk.s[i], h: [-q.t[2] / l, q.t[0] / l], k: Math.sin(q.b), u: x * D[0] + z * D[1], v: x * N[0] + z * N[1], leg: begin.filter(b => b[0] <= i).pop()[1] }; });
  const lifts = [[near(72.5, 9.9, 3.65), near(40, 9.6, 11)], [near(62, 1.92, .8), near(12, 1.31, 7.7)]], hauled = (f) => lifts.some(([a, b]) => f.i >= a && f.i <= b);
  // ---- the track: deck, rails, side boards that keep the cars on it, and the white edges with their handrails ----
  const flat = (f, o, h) => [f.p[0] + f.h[0] * o, f.p[1] + h, f.p[2] + f.h[1] * o], tilt = (f, o, h) => flat(f, o, h - o * f.k);
  const face = (T, q) => { for (let i = 0; i < n; i++) { const a = F[i], b = F[(i + 1) % n], c = q(a), d = q(b); if (c && d) g.quad(T(a, c[0], c[1]), T(b, d[0], d[1]), T(b, d[2], d[3]), T(a, c[2], c[3])); } };
  g.mat(L.PLANK, 0xb4a690); face(tilt, () => [HALF, -.02, -HALF, -.02]); g.ao = .4; g.mat(L.PLANK, 0x8a7c68); face(tilt, () => [-HALF, -.07, HALF, -.07]); g.ao = 1;
  for (const o of [-.56, .56]) { g.mat(L.STEEL, 0xb0a89c); face(tilt, () => [o + .045, .03, o - .045, .03]); g.mat(L.STEEL, 0x6a6058); face(tilt, () => [o + .045, -.02, o + .045, .03]); face(tilt, () => [o - .045, .03, o - .045, -.02]); }
  g.mat(L.STEEL, 0x4a4640); face(tilt, f => hauled(f) && [.03, .02, -.03, .02]);
  for (const e of [-1, 1]) { const a = e * HALF, b = e * .97, up = (o, y1, y2, w) => w ? [o, y1, o, y2] : [o, y2, o, y1], over = (y, w) => w ? [Math.max(a, b), y, Math.min(a, b), y] : [Math.min(a, b), y, Math.max(a, b), y]; g.mat(L.TIMBER, 0x9a8c7a); face(tilt, () => up(a, .17, .35, e < 0)); g.mat(L.TIMBER, WORN); face(tilt, () => up(b, .17, .35, e > 0)); face(tilt, () => over(.35, true)); g.ao = .6; face(tilt, () => over(.17, false)); g.ao = 1; }
  for (const e of [-1, 1]) { const w = (f) => reach(f)[e < 0 ? 0 : 1], wide = (f) => w(f) > 1; g.mat(L.PLANK, 0xc0b29c); face(flat, f => wide(f) && (e > 0 ? [w(f), -.05, .96, -.05] : [-.96, -.05, -w(f), -.05])); g.ao = .4; g.mat(L.PLANK, 0x8a7c68); face(flat, f => wide(f) && (e > 0 ? [.96, -.1, w(f), -.1] : [-w(f), -.1, -.96, -.1])); g.ao = 1;
    g.mat(L.PAINT, TRIM); face(flat, f => e > 0 ? [w(f), -.25, w(f), -.01] : [-w(f), -.01, -w(f), -.25]); g.mat(L.TIMBER, WORN); face(flat, f => e > 0 ? [w(f) - .04, -.01, w(f) - .04, -.25] : [.04 - w(f), -.25, .04 - w(f), -.01]); g.mat(L.PAINT, TRIM); face(flat, f => e > 0 ? [w(f), -.01, w(f) - .04, -.01] : [.04 - w(f), -.01, -w(f), -.01]); }
  sparing(g, headroom([tk]), () => {
    g.ao = .7; g.mat(L.TIMBER, OLD); for (const f of F) if (f.leg !== 'hall') g.beam(tilt(f, -.95, -.15), tilt(f, .95, -.15), .11, .12, [0, 1, 0], false); g.ao = 1;
    g.mat(L.TIMBER, WORN); for (let i = 0; i < n; i += 2) for (const e of [-1, 1]) g.beam(tilt(F[i], e * .935, -.03), tilt(F[i], e * .935, .18), .07, .1, [F[i].h[0], 0, F[i].h[1]], false);
    handrails(g, F, flat, trestle(P, g, tk, F, flat));
  });
  for (let i = 0; i < n; i += 4) { const f = F[i]; if (indoors(f) || f.leg === 'back' || f.u > 103) continue; const o = f.leg === 'hill' || f.leg === 'high' ? -.03 - reach(f)[0] : reach(f)[1] + .03; P.fit.bulbs.add(...flat(f, o, 1.21), WARM, .9, .12); }
  powerHouse(P, g); sideways(P, g);
  const car = tubCar(2.5, 1.36, 2, 0x5a1f2a, 0xe8d9a8, .74); carShed(P, g, car.g);
  // nobody walks under the trestle
  const rim = (f) => reach(f).map((w, i) => { const q = flat(f, i ? w : -w, 0); return [q[0], q[2]]; }); for (let i = 0; i < n; i += 2) { const a = F[i], b = F[(i + 2) % n]; if (indoors(a) || Math.min(a.u, b.u) > 0) continue; const [p, q] = rim(a), [r, s] = rim(b); P.solid([p, q, s, r]); }
  P.solid([[-1.5, -.6], [26, .3], [64, .7], [96, 1], [109.2, .6], [105, 5.9], [105, 13.3], [104.2, 22.2], [77.5, 22], [77.5, 17.3], [33, 16.9], [-1.5, 16.6]].map(q => U(...q))); P.solid([[96, 1], [101, .3], [112.8, -3.4], [112.8, -.5], [109.2, .7]].map(q => U(...q)));
  // the strip between the railway and the street fence is closed beside the small stable: a guess
  for (const [a, b] of [[[-10.5, 16.55], [-10.9, 17.9]], [[-10.8, 20.5], [-10.8, 20.95]]]) { boardFence(g, [U(...a), U(...b)], H, 1.9); P.bar(U(...a), U(...b), .1); }
  // three cars to a train, two benches to a car, and a brakeman
  const stop = at(125.3, 14, 3.6), top = at(39.6, 9.6, 11), pl = P.places.find(p => p.id === 'scenic'), ride = new Coaster(P, { id: 'scenic', name: 'L.A. Thompson Scenic Railway', tk, model: car.g, seats: car.seats, drop: .32, cars: 3, starts: [stop, tk.len * .55], stop, clear: tk.len * .2, axle: .8, gap: 2.85, dwell: 16, roll: .010, eye: [0, 1.24, -.1], zones: [
    { a: stop, b: at(74, 9.92, 3.6), lift: 1, v: 2.8 }, { a: at(74, 9.92, 3.6), b: top, lift: 1, v: 2.3 }, { a: at(-6, 10.7, 9.85), b: at(-7.3, 1.35, 9.55), lift: 1, v: 2.4 },
    { a: at(82, 7.8, 3.5), b: at(112, 2.2, .5), v: 3.6, d: 6 }, { a: at(109, 7.1, .5), b: at(66, 1.95, .55), lift: 1, v: 3 }, { a: at(66, 1.95, .55), b: at(12, 1.3, 7.7), lift: 1, v: 2.4 }, { a: at(-7.6, -.7, 7.4), b: at(-13.5, 15.45, 6.85), lift: 1, v: 2.4 },
    { a: at(97, 15.6, 3.6), b: stop, v: 2.4, d: 5 }, { a: at(97, 15.6, 3.6), b: stop, lift: 1, v: 1.6 }] });
  ride.exit = [pl.x, pl.z]; ride.top = top; return ride;
}

/** White handrails on the outer edges, with a post on every frame, and one round the walk on the inner side of the upper turn. */
function handrails(g, F, flat, frames) {
  const rail = (test, off) => { let last = null; g.mat(L.PAINT, TRIM); for (let i = 0; i < F.length; i += 2) { const f = F[i], q = test(f) ? flat(f, off(f), 1.13) : null; if (q && last) g.beam(last, q, .07, .08, [0, 1, 0], false); if (!q !== !last && i) { const e = q ? f : F[i - 2]; g.beam(flat(e, off(e), -.35), flat(e, off(e), 1.13), .1, .1, [e.h[0], 0, e.h[1]], false); } last = q; } for (const { f } of frames) if (test(f)) g.beam(flat(f, off(f), -.35), flat(f, off(f), 1.13), .1, .1, [f.h[0], 0, f.h[1]], false); };
  rail(f => ['out', 'low', 'front'].includes(f.leg) && f.u < 104, f => reach(f)[1] + .03); rail(f => ['hill', 'high'].includes(f.leg) && f.u < 104, f => -.03 - reach(f)[0]); rail(f => ['hill', 'high', 'back'].includes(f.leg) && f.u < -3.5, f => reach(f)[1] - .04);
}
/** Posts and braces. The bents stand 2.96 m apart on the straight and twenty degrees apart round the turn, where one frame carries both tracks. */
function trestle(P, g, tk, F, flat) {
  const H = P.H, n = F.length, cells = new Map(), key = (x, z) => Math.floor(x / 3) * 4096 + Math.floor(z / 3), power = POWER.map((q, i) => U(q[0] + (i % 3 ? .15 : -.15), q[1] + (i < 2 ? -.12 : .12))); for (const f of F) { const k = key(f.p[0], f.p[2]); cells.has(k) ? cells.get(k).push(f) : cells.set(k, [f]); }
  const free = (x, z, y, s) => { if (inPoly(x, z, power)) return false; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const f of cells.get(key(x + i * 3, z + j * 3)) || []) { const d = Math.abs(f.s - s); if (Math.min(d, tk.len - d) > 7 && f.p[1] < y - .3 && Math.hypot(f.p[0] - x, f.p[2] - z) < .93) return false; } return true; };
  const posts = [], post = (x, z, top) => { for (const q of posts) if (Math.hypot(q.x - x, q.z - z) < .5) { q.top = Math.max(q.top, top); return q; } const q = { id: posts.length, x, z, top, y: H(x, z) }; posts.push(q); return q; };
  /** A frame under the track at f. Where another track runs below, or the power house stands, a post moves aside. */
  const bent = (f, offsets) => { const y = f.p[1], set = []; for (const a of offsets) for (const m of [0, -.15, -.3, .3, .6, .9, 1.2, 1.6, 2, 2.4]) { const r = a + Math.sign(a) * m, q = flat(f, r, 0); if (Math.abs(r) < .5 || !free(q[0], q[2], y, f.s)) continue; if (y - H(q[0], q[2]) > .55) set.push({ o: r, q: post(q[0], q[2], y - .2) }); break; } set.sort((a, b) => a.o - b.o); return { f, y, set }; };
  const mix = (a, b, t) => ({ ...a, p: a.p.map((q, k) => lerp(q, b.p[k], t)), u: lerp(a.u, b.u, t), v: lerp(a.v, b.v, t), s: lerp(a.s, b.s, t) }), pass = (leg, u) => { for (let i = 0; i + 1 < n; i++) { const a = F[i], b = F[i + 1]; if (a.leg === leg && (a.u - u) * (b.u - u) <= 0 && a.u !== b.u) return mix(a, b, (u - a.u) / (b.u - a.u)); } return null; }, along = (s) => { let i = 0; while (i + 1 < n && F[i + 1].s <= s) i++; return i + 1 < n ? mix(F[i], F[i + 1], (s - F[i].s) / (F[i + 1].s - F[i].s)) : F[i]; };
  const round = (leg, R, a) => { let b = null, e = 9; for (const f of F) if (f.leg === leg) { const d = Math.abs(Math.atan2(f.v - HUB[1], f.u - HUB[0]) - (a > PI ? a - 2 * PI : a)), k = Math.min(d, Math.abs(2 * PI - d)); if (k < e) { e = k; b = f; } } const c = Math.cos(a), s = Math.sin(a), q = U(HUB[0] + c * R, HUB[1] + s * R), w = leg === 'low' ? 1 : -1; return { ...b, p: [q[0], b.p[1], q[1]], h: [(D[0] * c + N[0] * s) * w, (D[1] * c + N[1] * s) * w] }; };
  const row = (leg, o, from = 0) => { const a = []; for (let k = from; k < 40; k++) { const f = pass(leg, -13.5 + k * BAY); if (f) a.push(bent(f, o(f))); } return a; }, between = (leg, a, b, o) => { const m = Math.round((b - a) / BAY), r = []; for (let i = 1; i < m; i++) { const f = along(lerp(a, b, i / m)); r.push(bent(f, o(f))); } return r; }, start = (leg) => F.find(f => f.leg === leg).s;
  const turn = [], over = []; for (let j = 0; j < 10; j++) { const a = PI / 2 + j * PI / 9; turn.push(bent(round('low', LOW, a), [1.05, -.95])); over.push(bent(round('high', HIGH, a), [-.95, 1.05, 2.6])); }
  const w = (f) => smooth(-1, -11, f.u), front = row('front', () => [1.05, -1]), hill = row('hill', f => w(f) > .3 ? [-lerp(1.62, 1, w(f)), 1.05, lerp(1.1, 2.6, w(f))] : [-1.62, 1.1]), back = row('back', () => [-1.05, 1.05], 5), out = row('out', () => [1.08, -1], 5);
  const down = between('back', start('back'), back[0].f.s, f => w(f) > .3 ? [-1.05, 1.05, lerp(1.1, 2.6, w(f))] : [-1.05, 1.1]), up = between('out', out[0].f.s, start('low'), () => [1.08, -1]);
  // the lower line and the upper line, each in the direction of travel
  const lower = [...out.slice().reverse(), ...up, ...turn.slice().reverse(), ...front], upper = [...hill.slice().reverse(), ...over, ...down, ...back], done = new Set();
  g.mat(L.TIMBER, WOOD); for (const q of posts) g.beam([q.x, q.y - .1, q.z], [q.x, q.top, q.z], .17, .17, [D[0], 0, D[1]], false);
  const V = (q, y) => [q.x, y, q.z], brace = (a, b, ya, yb, up, w = .05, h = .13) => g.beam(V(a, ya), V(b, yb), w, h, up, false);
  for (const { f, y, set } of [...lower, ...upper]) {
    if (set.length < 2) continue; const t = [-f.h[1], 0, f.h[0]], a = set[0], b = set[set.length - 1]; g.mat(L.TIMBER, WOOD).beam(flat(f, a.o - .18, -.34), flat(f, b.o + .18, -.34), .12, .2);
    for (let i = 0; i + 1 < set.length; i++) { const p = set[i].q, q = set[i + 1].q, id = 'x' + Math.min(p.id, q.id) + '-' + Math.max(p.id, q.id); if (done.has(id) || set[i + 1].o - set[i].o < .8) continue; done.add(id); const lo = Math.max(p.y, q.y) + .2, hi = y - .5; if (hi - lo < 1.1) continue; if (f.leg === 'front' || f.leg === 'low') { g.mat(L.TIMBER, WOOD); set[i + 1].o > 0 ? brace(p, q, lo, hi, t) : brace(p, q, hi, lo, t); continue; } const m = Math.max(1, Math.round((hi - lo) / 3.4)); g.mat(L.TIMBER, WORN); for (let k = 0; k < m; k++) { const c = lerp(lo, hi, k / m), d = lerp(lo, hi, (k + 1) / m); (k + p.id) % 2 ? brace(p, q, c, d, t) : brace(p, q, d, c, t); if (k) brace(p, q, c, c, t, .07, .14); } }
  }
  // along the rows: a rail under the deck, one at half height, and slanting braces; crossed ones in the street front only where the postcard has them
  const side = (chain, pick, street) => { let last = null, i = 0; for (const b of chain) { const s = b.set.length > 1 ? pick(b.set) : null; if (s && last && s.q !== last.q && Math.hypot(s.q.x - last.q.x, s.q.z - last.q.z) < 5.4) { const p = last.q, q = s.q, t = [-(q.z - p.z), 0, q.x - p.x], ya = last.y - 1, yb = b.y - 1, lo = Math.max(p.y, q.y); g.mat(L.TIMBER, street ? WOOD : WORN); if (Math.min(ya, yb) - lo > .6) brace(p, q, ya, yb, t, .05, .14); const id = 'l' + Math.min(p.id, q.id) + '-' + Math.max(p.id, q.id), hi = Math.min(ya, yb), m = Math.max(1, Math.round((hi - lo) / 3.1)); i++; if (hi - lo > 1.3 && !done.has(id)) { done.add(id); const cross = street && ((b.f.leg === 'low' && b.f.v > 13.5 && b.f.u > -18) || (b.f.leg === 'front' && b.f.u < -13)); for (let k = 0; k < m; k++) { const c = lerp(lo + .15, hi, k / m), d = lerp(lo + .15, hi, (k + 1) / m); if (k && !street) brace(p, q, c, c, t, .06, .13); if (cross) { brace(p, q, c, d, t); brace(p, q, d, c, t); } else if (!street && (i + k) % 2) i % 4 < 2 ? brace(p, q, c, d, t) : brace(p, q, d, c, t); } } } last = s ? { q: s.q, y: b.y } : null; } };
  const first = a => a[0], end = a => a[a.length - 1]; side(lower, end, true); side(lower, first); side(upper, first); side(upper, end);
  // ties from one track's frame to the next
  for (let k = 0; k < Math.min(front.length, hill.length); k++) { const a = hill[k].set[0], b = front[k].set[0]; if (a && b && a.q !== b.q) { g.mat(L.TIMBER, WORN); const y = Math.min(hill[k].y, front[k].y) - .55; brace(a.q, b.q, y, y, D.length && [D[0], 0, D[1]], .07, .15); } } for (let k = 0; k < Math.min(back.length, out.length); k++) { const a = back[k].set[0], b = out[k].set[0], m = back[k].f.u; if (a && b && (m < 26 || m > 42)) { g.mat(L.TIMBER, WORN); const y = Math.min(back[k].y, out[k].y) - .55; if (y - a.q.y > .8) brace(a.q, b.q, y, y, [D[0], 0, D[1]], .07, .15); } }
  // lamps on masts: where the postcard has them, then as far apart on the back of the turn and along the hill
  const mast = ({ f, set }) => { if (!set.length) return; const o = -.03 - reach(f)[0], a = flat(f, o, 1), b = flat(f, o, 2.36), c = flat(f, o - .22, 2.42), e = flat(f, o - .22, 2.27); g.mat(L.PAINT, TRIM).beam(a, b, .08, .08, [f.h[0], 0, f.h[1]], false); g.mat(L.STEEL, 0x3a3c36).rod(b, c, .018, .018, 5, false); g.push().move(e[0], e[1], e[2]).lathe([[.05, .02], [.06, .14], [0, .17]], 8); g.mat(L.PAINT, 0x4a5a4c, 200).lathe([[.19, -.05], [.11, .02], [.05, .05]], 14); g.mat(L.PAINT, 0xf6f2e4, 200).lathe([[.05, .04], [.11, .005], [.19, -.06]], 14); g.pop(); P.fit.bulbs.add(e[0], e[1] - .03, e[2], [1, .8, .52], 1.9, 0); P.fit.bulbs.lamps.push([e[0], e[1] - .2, e[2], 1, .8, .55, 2.6]); };
  for (const j of [0, 1, 3, 5, 7, 9]) mast(over[j]); hill.forEach((b, k) => { if (k % 6 === 0 && b.f.u < 100) mast(b); }); return [...lower, ...upper];
}
/** The power house for the cables: one storey, fourteen feet high, with a flat gravelled gable. It stands between the tracks. Doors and windows are guesses. */
function powerHouse(P, g) {
  const c = POWER.map(q => U(...q)), y = P.H(...c[0]), T = 4.27; P.solid(c.map(q => [q[0], 0, q[1]]));
  walls(g, c, y, (l, i) => { g.mat(L.CLAP, 0xc8bfa8); plain(g, l, -.6, T, [.8, .8, .8, .8]); g.mat(L.PAINT, WHITE).box(-.03, -.4, 0, .1, T, .03, 'k').box(l - .1, -.4, 0, l + .03, T, .03, 'k'); if (i === 0) { door(g, 2.2, 0, [0, WHITE, 0x4a5a48], true, { w: 1.5, h: 2.3, transom: 0 }); for (const x of [5.2, 8, 10.8]) win(g, x, 1.3, 1, 1.5, PW, true, { lit: 60 }); sign(P, g, 'NO ADMITTANCE', 1.35, 2.75, 1.7, .34, .05, { bg: '#ece2c8', fg: '#7a2018' }); } if (i === 1) win(g, l / 2, 1.3, 1, 1.5, PW, true, { lit: 60 }); });
  g.push().move(...[U(...POWER[0])].map(p => [p[0], y, p[1]])[0]).rotY(-Math.atan2(D[1], D[0])); const l = 13.5, w = 3.8, e = .28; g.mat(L.TARROOF, 0xb8b0a4); g.quad([-e, T, w + e], [l + e, T, w + e], [l + e, T + .34, w / 2], [-e, T + .34, w / 2]); g.quad([l + e, T, -e], [-e, T, -e], [-e, T + .34, w / 2], [l + e, T + .34, w / 2]); g.mat(L.PAINT, WHITE); g.box(-e, T - .16, -e - .03, l + e, T + .02, -e); g.box(-e, T - .16, w + e, l + e, T + .02, w + e + .03); for (const x of [-e - .03, l + e]) { g.beam([x, T - .06, -e], [x, T + .28, w / 2], .05, .16); g.beam([x, T - .06, w + e], [x, T + .28, w / 2], .05, .16); } g.mat(L.CLAP, 0xc8bfa8); for (const [x, s] of [[0, 1], [l, -1]]) s > 0 ? g.tri([x, T, 0], [x, T, w], [x, T + .3, w / 2]) : g.tri([x, T, w], [x, T, 0], [x, T + .3, w / 2]); g.ao = .5; g.mat(L.PLANK, 0x8a7a66).quad([-e, T - .02, -e], [l + e, T - .02, -e], [l + e, T - .02, w + e], [-e, T - .02, w + e]); g.ao = 1; g.pop();
}
/** Two narrow trestles that the survey draws beside the big one, four feet wide and "elev'd 5 feet". What they carried is not known: a footway, or a small track. */
function sideways(P, g) {
  for (const way of [[[6.5, -.35], [6.75, -1.8], [7.6, -3.5], [9.2, -4.9], [11.6, -5.7], [15, -6.1], [22, -6.3], [40, -6.65], [61.6, -7], [80, -6.6], [101, -6.05]], [[9.65, 17.1], [10.4, 18.3], [11.7, 19.3], [13.4, 19.85], [16.4, 20], [30, 20.05], [43.3, 20.15], [60, 20.35], [77.4, 20.55]]]) {
    const tk = path3(way.map(q => { const p = U(...q); return [p[0], P.H(...p) + 1.52, p[1]]; }), .74), F = tk.p.map((p, i) => { const q = tk.at(Math.min(tk.s[i] + 1e-3, tk.len - 1e-3), {}), l = Math.hypot(q.t[0], q.t[2]); return { p, h: [-q.t[2] / l, q.t[0] / l] }; }), at = (f, o, y) => [f.p[0] + f.h[0] * o, f.p[1] + y, f.p[2] + f.h[1] * o], w = .65;
    const face = (q) => { for (let i = 0; i + 1 < F.length; i++) g.quad(at(F[i], q[0], q[1]), at(F[i + 1], q[0], q[1]), at(F[i + 1], q[2], q[3]), at(F[i], q[2], q[3])); };
    g.mat(L.PLANK, 0xc4b49c); face([w, 0, -w, 0]); g.ao = .5; face([-w, -.06, w, -.06]); g.ao = 1; g.mat(L.PAINT, TRIM); face([w, -.2, w, .02]); face([-w, .02, -w, -.2]); g.mat(L.TIMBER, WORN); face([w - .04, .02, w - .04, -.2]); face([.04 - w, -.2, .04 - w, .02]);
    let last = null; for (let i = 0; i < F.length; i += i + 4 < F.length || i === F.length - 1 ? 4 : F.length - 1 - i) { const f = F[i], t = [-f.h[1], 0, f.h[0]]; g.mat(L.TIMBER, WOOD); for (const o of [-.52, .52]) { const a = at(f, o, -.08); g.beam([a[0], P.H(a[0], a[2]) - .1, a[2]], a, .12, .12, t, false); } g.beam(at(f, -.7, -.15), at(f, .7, -.15), .09, .15); g.mat(L.PAINT, TRIM); const now = [-w + .03, w - .03].map(o => { g.beam(at(f, o, 0), at(f, o, .98), .07, .07, t, false); return [at(f, o, .95), at(f, o, .5)]; }); if (last) for (const s of [0, 1]) { g.beam(last[s][0], now[s][0], .07, .06, [0, 1, 0], false); g.beam(last[s][1], now[s][1], .035, .07, [0, 1, 0], false); } last = now; }
    for (const f of [F[0], F[F.length - 1]]) for (const y of [.95, .5]) g.beam(at(f, -w, y), at(f, w, y), .06, .07, [0, 1, 0], false); for (let i = 0; i + 1 < F.length; i += 3) { const a = F[i], b = F[Math.min(F.length - 1, i + 3)], q = [at(a, -w, 0), at(b, -w, 0), at(b, w, 0), at(a, w, 0)]; P.solid(q.map(p => [p[0], p[2]])); }
  }
}
/** The long shed on the street line: twenty feet high, one storey over a basement, closed towards 56th Street and open towards the tracks. The survey does not say what it was for; standing where it does, level with the front track, it is taken for the shed where cars were kept and mended. */
function carShed(P, g, model) {
  const B = [[77.6, 22], [104.1, 22.3], [103.9, 19.7], [97, 17.85], [93.7, 17.55], [77.6, 17.6]], p = B.map(q => U(...q)), y = P.H(...p[0]), T = 6.1, R = 6.5, fl = P.scenic.y + 2.98 - y, IN = 0x9a8a72;
  const wall = (a, b, top0, top1, fn) => edge(g, a, b, y, l => { g.mat(L.VGROOVE, 0xcdbf9e); g.quad([0, -.8, 0], [l, -.8, 0], [l, top1, 0], [0, top0, 0]); g.mat(L.PLANK, IN); g.ao = .75; g.quad([l, -.8, -.12], [0, -.8, -.12], [0, top0, -.12], [l, top1, -.12]); g.ao = 1; g.mat(L.PAINT, WHITE).box(-.03, -.6, 0, .12, top0, .035, 'k').box(l - .12, -.6, 0, l + .03, top1, .035, 'k'); fn?.(l); });
  wall(p[0], p[1], T, T, l => { for (let i = 0; i < 7; i++) win(g, l * (i + .5) / 7, 4.1, 1.1, 1.0, PW, true, { lit: 40, curt: 0x4c5654, mun: 3 }); g.mat(L.PAINT, WHITE).box(0, T - .28, 0, l, T + .02, .12, 'k').box(0, 3.3, 0, l, 3.42, .03, 'k'); }); wall(p[1], p[2], T, R); wall(p[5], p[0], R, T, l => { door(g, l - 1.45, 1.52, [0, WHITE, 0x5a4636], true, { w: 1.1, h: 2.05, transom: 0, glass: false }); });
  g.at(0, y, 0, 0, g => {
    g.mat(L.PLANK, 0x9c8a70).prism(offsetPoly(p.map(q => [q[0], q[1]]), -.06), fl - .2, fl, { bottom: true }); const V = (q, h) => [q[0], h, q[1]], o = [U(77.4, 22.25), U(104.35, 22.55), U(104.15, 19.55), U(97, 17.68), U(93.7, 17.38), U(77.4, 17.43)], h = [T + .06, T + .06, R - .1, R + .08, R + .08, R + .08];
    // the roof falls towards the street; it is laid in strips, because its north edge has corners
    const strip = (i, j, k, m) => { g.mat(L.TARROOF, 0xb8b0a4).quad(V(o[i], h[i]), V(o[j], h[j]), V(o[k], h[k]), V(o[m], h[m])); g.mat(L.PLANK, IN); g.ao = .6; g.quad(V(o[j], h[j] - .1), V(o[i], h[i] - .1), V(o[m], h[m] - .1), V(o[k], h[k] - .1)); g.ao = 1; }; const s = [[93.7, 22.43], [97, 22.47]].map(q => U(...q)); o.push(...s); h.push(T + .06, T + .06); strip(0, 6, 4, 5); strip(6, 7, 3, 4); strip(7, 1, 2, 3);
    g.mat(L.PAINT, WHITE); for (const [i, j] of [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0]]) g.beam(V(o[i], h[i] - .06), V(o[j], h[j] - .06), .05, .17);
    // posts on the open side, floor beams, and roof beams that carry through to the street wall
    g.mat(L.TIMBER, WOOD); for (let i = 0; i <= 9; i++) { const u = lerp(77.75, 103.8, i / 9), v = u < 93.7 ? 17.62 : u < 97 ? 17.62 + (u - 93.7) * .09 : 17.92 + (u - 97) * .265, a = U(u, v), b = U(u, 21.95), d = P.H(...a) - y; g.beam(V(a, d - .1), V(a, R - .05), .16, .16, [D[0], 0, D[1]], false); g.beam(V(a, R - .16), V(b, T - .16), .1, .18); g.beam(V(a, fl - .28), V(b, fl - .28), .12, .2); }
    // three spare cars, and a bench for mending
    for (const [u, turn] of [[82, 0], [85.3, 0], [89.4, .06]]) { const c = U(u, 19.6); g.at(c[0], fl + .02, c[1], -PI / 2 - Math.atan2(D[1], D[0]) + turn, g => g.merge(model)); } const c = U(97.5, 21.4); g.at(c[0], fl, c[1], -Math.atan2(D[1], D[0]), g => { g.mat(L.PLANK, 0x8a7458).box(-2.4, .82, -.4, 2.4, .9, .35); g.mat(L.TIMBER, 0x7a664e); for (const x of [-2.2, 0, 2.2]) g.cbox(x, 0, 0, .12, .82, .5); g.mat(L.STEEL, 0x4a4a48).cbox(-1.4, .9, 0, .26, .2, .18).cbox(.8, .9, .1, .5, .1, .12); g.mat(L.TIMBER, 0xa8906c).cbox(1.7, .9, 0, .9, .12, .3); });
  });
}
