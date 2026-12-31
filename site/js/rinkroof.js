// The roofs of the skating rink.
//
// Three sources fix them. A photograph in The Architect and Engineer of California, 1907, shows the north-east side from 20 m away; its camera was
// solved on the survey's plan, so heights can be read off it to a few centimetres: the great gable's hollow outline, the porch with a ridge of its own,
// the wing's eave and ridge, the curved gable beside the porch. C. W. Dickey's bird's-eye drawing on the same page shows what the photograph hides. The
// survey of 1911 gives wall heights in feet (they agree) and draws the hips of the hall's far end, bent as they were.
//
// All of them are made alike: a light covering with a dark rib every twenty inches, a peg where a rib starts, a knob where it meets the ridge, and along
// the edge of a gable a strip of roof laid crosswise. Guesses: how the roofs meet behind the porch, what fills the gables, and how much of the tall
// soft-drinks roof in the drawing was built.
import { L } from './mat.js';
import { vec } from './geo.js';
import { surf } from './forms.js';
import { edge, slab } from './kit.js';
import { WARM, flag, sign } from './park1.js';
import { lerp, clamp } from './util.js';
const { sub, add, cross, norm } = vec, PI = Math.PI, RIB = 0x7c3a2c, GR = 0xc4c0b2, PALE = 0xdad6c8, WOOD = 0x6e5040, DARK = 0x35231d, TRIM = 0x7a4a3a, BOARD = 0x5c322a;
/** Twenty inches: from rib to rib on every one of these roofs. Knobs on the smaller ridges stand KNOBS apart. */
const TW = .507, KNOBS = 1.64;
const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)], far = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]), way = (a, b) => { const l = far(a, b) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
/** Where two lines of the plan meet, each given by a point and a direction. */
const meet = (a, u, b, v) => { const k = ((b[0] - a[0]) * v[1] - (b[1] - a[1]) * v[0]) / (u[0] * v[1] - u[1] * v[0]); return [a[0] + u[0] * k, a[1] + u[1] * k]; };
/** A value from a table of rising pairs. */
const read = (T, x) => { let i = 1; while (i < T.length - 1 && T[i][0] < x) i++; const [a, b] = [T[i - 1], T[i]]; return lerp(a[1], b[1], (x - a[0]) / (b[0] - a[0])); };

/** A rib lying on a roof, three faces, from its foot upwards. side: level, along the eave. */
function batten(g, pts, side, w, h) {
  const n = pts.length, s3 = [side[0], 0, side[1]], e = cross(s3, sub(pts[1], pts[0]))[1] < 0 ? -1 : 1, x = side[0] * w / 2 * e, z = side[1] * w / 2 * e;
  const N = pts.map((_, i) => { const c = cross(s3, sub(pts[Math.min(n - 1, i + 1)], pts[Math.max(0, i - 1)])); return norm(e < 0 ? c.map(v => -v) : c); });
  const q = (i, a, up) => { const p = pts[i], m = N[i], k = up ? h : -.02; return [p[0] + x * a + m[0] * k, p[1] + m[1] * k, p[2] + z * a + m[2] * k]; };
  g.quad(q(0, -1), q(0, 1), q(0, 1, 1), q(0, -1, 1)); for (let i = 0; i < n - 1; i++) { g.quad(q(i, -1, 1), q(i, 1, 1), q(i + 1, 1, 1), q(i + 1, -1, 1)); g.quad(q(i, 1), q(i + 1, 1), q(i + 1, 1, 1), q(i, 1, 1)); g.quad(q(i + 1, -1), q(i, -1), q(i, -1, 1), q(i + 1, -1, 1)); }
}
/** The turned knob that ends a rib or crowns a ridge, 44 cm high at k = 1. */
export const knob = (g, x, y, z, k = 1, seg = 8) => g.push().move(x, y, z).scale(k).lathe([[.05, -.06], [.05, .1], [.14, .19], [.155, .3], [.09, .4], [0, .44]], seg).pop();
/** A slope made of level lines, each [one end, other end, height], from the eave up: covering, boards beneath, ribs square to the eave.
 *  o.first: how far along the first line the first rib lies. o.stout(k, s): draw rib k, s metres along, as a main rib. o.lift(s, t): raise the eave near a corner.
 *  o.fan: the ribs run together towards the ridge. o.low: list that takes the slope's triangles, for whoever asks how high the roof is over a point (see over). */
function slope(g, lev, o = {}) {
  const n = lev.length - 1, wide = lev.reduce((a, q) => far(q[0], q[1]) > far(a[0], a[1]) ? q : a), u = way(wide[0], wide[1]), org = lev[0][0], along = (p) => (p[0] - org[0]) * u[0] + (p[1] - org[1]) * u[1], A = lev.map(q => along(q[0])), B = lev.map(q => along(q[1]));
  const R = sub([...mix(lev[n][0], lev[n][1], .5), 0], [...mix(lev[0][0], lev[0][1], .5), 0]), flip = u[1] * R[0] - u[0] * R[1] < 0, rl = Math.hypot(R[0], R[1]) || 1, ox = -R[0] / rl, oz = -R[1] / rl;
  const at = (j, t, f) => { const a = lev[j], b = lev[Math.min(n, j + 1)], p = mix(a[0], b[0], t), q = mix(a[1], b[1], t), c = mix(p, q, f); return [c[0], lerp(a[2], b[2], t) + (o.lift ? o.lift(along(c), (j + t) / n) : 0), c[1]]; };
  const M = o.cols ? o.cols.length - 1 : 1, col = o.cols || [0, 1], fn = (a, b) => at(Math.round(b * n), 0, col[Math.round(a * M)]);
  g.mat(o.lay ?? L.CORR, o.col ?? GR, 74); surf(g, M, n, fn, { flip }); if (o.under !== false) { g.mat(L.VGROOVE, o.under ?? WOOD); g.ao = .5; surf(g, M, n, (a, b) => { const p = fn(a, b); p[1] -= o.t ?? .13; return p; }, { flip: !flip }); g.ao = 1; }
  if (o.low) for (let j = 0; j < n; j++) { const a = at(j, 0, 0), b = at(j, 0, 1), c = at(j, 1, 1), d = at(j, 1, 0); o.low.push([a, b, c], [a, c, d]); }
  if (o.ribs === false) return; const lo = Math.min(...A), hi = Math.max(...B), step = o.step ?? TW; let k = 0;
  g.mat(L.PAINT, o.rib ?? RIB, 100); if (o.fan) { const m = Math.max(1, Math.round(far(lev[0][0], lev[0][1]) / step)), e = way(lev[0][0], lev[0][1]); for (let i = 0; i < m; i++) { const pts = lev.map((_, j) => at(j, 0, (i + .5) / m)), a = pts[0]; batten(g, pts, e, .055, .05); g.beam([a[0], a[1] - .03, a[2]], [a[0] + ox * .07, a[1] + .19, a[2] + oz * .07], .065, .065); } return; }
  for (let s = lo + (o.first ?? step / 2); s < hi - .05; s += step, k++) {
    const pts = []; let low = false, top = false; for (let j = 0; j < n; j++) {
      let t0 = 0, t1 = 1; const da = A[j + 1] - A[j], db = B[j + 1] - B[j], ea = s - A[j], eb = B[j] - s; if (da > 1e-6) t1 = Math.min(t1, ea / da); else if (da < -1e-6) t0 = Math.max(t0, ea / da); else if (ea < 0) continue; if (db < -1e-6) t1 = Math.min(t1, eb / -db); else if (db > 1e-6) t0 = Math.max(t0, -eb / db); else if (eb < 0) continue; if (t1 - t0 < 1e-3) continue;
      const p = (t) => { const a = lerp(A[j], A[j + 1], t), b = lerp(B[j], B[j + 1], t); return at(j, t, b - a < 1e-4 ? 0 : clamp((s - a) / (b - a))); }; if (!pts.length) { pts.push(p(t0)); low = j === 0 && t0 < 1e-3; } pts.push(p(t1)); top = j === n - 1 && t1 > .999; }
    if (pts.length < 2 || low && Math.min(s - A[0], B[0] - s) < .07) continue; const a = pts[0], b = pts[pts.length - 1]; if (Math.hypot(b[0] - a[0], b[2] - a[2]) < .15) continue; const stout = o.stout?.(k, s - lo), cut = (i, j) => { const p = pts[i], q = pts[j], l = Math.hypot(...sub(q, p)); pts[i] = p.map((v, c) => lerp(v, q[c], Math.min(.4, .07 / l))); }; if (!low) cut(0, 1); if (!top) cut(pts.length - 1, pts.length - 2); /* where it meets a hip or a wall it stops a little short */
    batten(g, pts, u, stout ? .26 : o.w ?? .055, stout ? .2 : o.h ?? .05); if (low && stout) g.beam([a[0], a[1] - .1, a[2]], [a[0] + ox * .06, a[1] + .42, a[2] + oz * .06], .28, .28); else if (low && o.peg !== false) g.beam([a[0], a[1] - .03, a[2]], [a[0] + ox * .07, a[1] + .19, a[2] + oz * .07], .065, .065); if (top && o.knob) knob(g, b[0], b[1] + .06, b[2], o.knob, 6);
  }
}
/** How high the highest of these slopes lies over a point of the plan. */
export const over = (low, x, z) => { let y = -99; for (const [a, b, c] of low) { const d = (b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0]), v = ((x - a[0]) * (c[2] - a[2]) - (z - a[2]) * (c[0] - a[0])) / d, w = ((b[0] - a[0]) * (z - a[2]) - (b[2] - a[2]) * (x - a[0])) / d; if (v > -.004 && w > -.004 && v + w < 1.004) y = Math.max(y, a[1] + (b[1] - a[1]) * v + (c[1] - a[1]) * w); } return y; };
/** The edge of a gable: a stout rib on the roof's last line and, outside it, a strip of roof laid crosswise that falls a little outwards. pts: from the eave up. out: level, away from the roof. */
function verge(g, pts, out, o = {}) {
  const w = o.w ?? .92, f = o.fall ?? .2, r = o.rib ?? .26, n = pts.length, q = (i, d, h) => [pts[i][0] + out[0] * d, pts[i][1] + h, pts[i][2] + out[1] * d], R = [pts[n - 1][0] - pts[0][0], pts[n - 1][2] - pts[0][2]], flip = out[1] * R[0] - out[0] * R[1] < 0;
  g.mat(L.PAINT, RIB, 100); for (let i = 0; i < n - 1; i++) g.beam(q(i, 0, r * .4), q(i + 1, 0, r * .4), r, r * .9, [0, 1, 0], i === 0);
  g.mat(L.CORR, PALE, 74); surf(g, 1, n - 1, (a, b) => { const i = Math.round(b * (n - 1)); return a > .5 ? q(i, w, -f) : q(i, r * .3, -.02); }, { flip }); g.mat(L.VGROOVE, WOOD); g.ao = .55; surf(g, 1, n - 1, (a, b) => { const i = Math.round(b * (n - 1)); return a > .5 ? q(i, w, -f - .09) : q(i, r * .3, -.11); }, { flip: !flip }); g.ao = 1;
  g.mat(L.PAINT, RIB, 100); let run = 0, next = .5; for (let i = 0; i < n - 1; i++) { const l = Math.hypot(...sub(pts[i + 1], pts[i])); while (next < run + l) { const t = (next - run) / l, a = q(i, r * .3, .02), b = q(i + 1, r * .3, .02), c = q(i, w + .02, .02 - f), d = q(i + 1, w + .02, .02 - f); g.beam(a.map((v, k) => lerp(v, b[k], t)), c.map((v, k) => lerp(v, d[k], t)), .07, .06); next += o.step ?? .85; } run += l; }
  g.mat(L.PAINT, TRIM); for (let i = 0; i < n - 1; i++) g.beam(q(i, w + .03, -f - .08), q(i + 1, w + .03, -f - .08), .06, .24, [0, 1, 0], i === 0);
}
/** A ridge: a tall beam with a cap board. */
const crest = (g, a, b, y, w = .22, h = .26) => { g.mat(L.PAINT, RIB, 100).beam([a[0], y + h / 2, a[1]], [b[0], y + h / 2, b[1]], w, h).beam([a[0], y + h, a[1]], [b[0], y + h, b[1]], w * 1.35, .07); };
const crown = (g, a, b, y, k, step = KNOBS) => { const l = far(a, b), n = Math.max(1, Math.round(l / step)); g.mat(L.PAINT, RIB, 100); for (let i = 0; i <= n; i++) { const p = mix(a, b, i / n); knob(g, p[0], y, p[1], i % n ? k : k * 1.3); } };
/** A gable's face: dark boards between a lower and an upper line, bars before them. x: places from left to right; lo, hi: heights there. The bars stand on the +z side. */
function face(g, x, lo, hi, o = {}) {
  const n = x.length - 1; for (const s of [1, -1]) { if (s < 0 && !o.back) continue; g.mat(L.VGROOVE, s > 0 ? o.front ?? DARK : o.back); if (s < 0) g.ao = .7; for (let i = 0; i < n; i++) { const a = [x[i], lo(x[i]), 0], b = [x[i + 1], lo(x[i + 1]), 0], c = [x[i + 1], hi(x[i + 1]), 0], d = [x[i], hi(x[i]), 0]; if (c[1] - b[1] < .03 && d[1] - a[1] < .03) continue; s > 0 ? g.quad(a, b, c, d) : g.quad(b, a, d, c); } g.ao = 1; }
  if (!o.bars) return; const w = x[n] - x[0], m = Math.round(w / o.bars); g.mat(L.PAINT, 0x4e2c22, 90); for (let i = 1; i < m; i++) { const X = x[0] + w * i / m, a = lo(X) + .05, b = hi(X) - .12; if (b - a > .4) g.box(X - .03, a, .02, X + .03, b, .09, 'kb'); }
  for (let y = (o.from ?? 0) + 1.1; y < (o.to ?? 99); y += 1.25) { let a = null, b = null; for (let i = 0; i <= 60; i++) { const X = x[0] + w * i / 60; if (hi(X) - .2 > y && lo(X) < y - .1) { a ??= X; b = X; } } if (a !== null && b - a > .5) g.box(a, y - .04, .02, b, y + .04, .12, 'k'); }
}

// ---- the great hall ------------------------------------------------------------------------------------------------------------------------------
/** Half the hall's roof in section: metres from the axis, height over the rink's datum. Hollow, steep under the ridge, nearly flat at the eave. */
const HALF = [[0, 16.35], [.5, 15.7], [1, 14.65], [1.6, 13.6], [2.3, 12.75], [3.1, 11.98], [4.1, 11.22], [5.3, 10.6], [6.7, 10.02], [8.3, 9.43], [10.1, 8.84], [12.2, 8.22], [14.5, 7.6], [16.95, 6.95]], WALL = 15.35, OUT = 1.6;
/** The same curve from 0 at the eave to 1 at the ridge, for the roof that was drawn like it. */
const hollow = (t) => (read(HALF, 16.95 * (1 - t)) - 6.95) / 9.4;
/** Main ribs, and the steel trusses under them, stand every 24 feet; the first is 18 m in from the north. */
export const BAY = 7.325, FIRST = 18.03, GABLE = 13.57;
/** The hall's own frame: s metres south from the middle of its north side, o metres east of its axis. */
export const hallFrame = (H) => { const a = mix(H[0], H[1], .5), b = mix(H[3], H[2], .5), ax = way(a, b), at = (s, o) => [a[0] + ax[0] * s + ax[1] * o, a[1] + ax[1] * s - ax[0] * o]; return { at, ax, long: far(a, b), under: (o) => read(HALF, Math.abs(o)) }; };
export function hallRoof(P, g, y, H) {
  const F = hallFrame(H), { at, ax, long } = F, J = HALF.length - 1, up = Array.from({ length: J + 1 }, (_, j) => HALF[J - j]);
  // the hips at the far end run out from the ridge in a curve, as the survey draws them
  const hip = (o) => o > WALL ? WALL - o : 4.69 * (1 - o / WALL) ** 1.25, end = (o) => long - hip(o);
  for (const e of [1, -1]) {
    slope(g, up.map(([o, h]) => [at(GABLE, o * e), at(end(o), o * e), y + h]), { step: BAY / 14, first: FIRST - GABLE - 8 * BAY / 14, stout: (k, s) => (k + 6) % 14 === 0 && s < FIRST - GABLE + 7.1 * BAY, peg: false });
    verge(g, up.map(([o, h]) => { const p = at(GABLE, o * e); return [p[0], y + h, p[1]]; }), [-ax[0], -ax[1]], { rib: .34 });
    const a = at(GABLE, 16.95 * e), b = at(long + OUT, 16.95 * e); g.mat(L.PAINT, RIB, 100).beam([a[0], y + 6.93, a[1]], [b[0], y + 6.93, b[1]], .1, .2); for (let j = 0; j < J; j++) { const p = at(end(up[j][0]), up[j][0] * e), q = at(end(up[j + 1][0]), up[j + 1][0] * e); g.beam([p[0], y + up[j][1] + .08, p[1]], [q[0], y + up[j + 1][1] + .08, q[1]], .22, .24, [0, 1, 0], j === 0); }
    g.beam([b[0], y + 6.9, b[1]], [b[0], y + 7.5, b[1]], .26, .26);
  }
  slope(g, up.map(([o, h]) => [at(end(o), -o), at(end(o), o), y + h]), { step: BAY / 14, peg: false }); { const a = at(long + OUT, -16.95), b = at(long + OUT, 16.95); g.mat(L.PAINT, RIB, 100).beam([a[0], y + 6.93, a[1]], [b[0], y + 6.93, b[1]], .1, .2); }
  // the ridge, with a knob over every main rib and a flag on each
  { const a = at(GABLE - .15, 0), b = at(FIRST + 7 * BAY + .1, 0); crest(g, a, b, y + 16, .46, .62); g.mat(L.PAINT, 0x5a3c2c).beam([a[0], y + 15.84, a[1]], [b[0], y + 15.84, b[1]], .4, .34); g.mat(L.PAINT, RIB, 100); for (const [s, k] of [[GABLE, 1.7], ...Array.from({ length: 8 }, (_, i) => [FIRST + i * BAY, i === 7 ? 1.7 : 1.35])]) { const p = at(s, 0); g.cbox(p[0], y + 16, p[1], .6, .7, .6); knob(g, p[0], y + 16.72, p[1], k, 10); if (s > GABLE) flag(P, p[0], y + 16.7 + .42 * k, p[1], 2.2, 1.2, Math.round((s - FIRST) / BAY) % 2 ? 'us' : 'red'); } }
  // the gable, on the line of the wing's south wall: boards down to the beam that carries it
  const w = Math.atan2(ax[0], ax[1]), c = at(GABLE - .04, 0), xs = [...HALF.map(q => -q[0]).filter(o => o >= -WALL), -WALL].sort((a, b) => a - b), all = [...xs, ...xs.slice(0, -1).map(o => -o).reverse()], h = (o) => y + F.under(o) - .1;
  g.at(c[0], 0, c[1], w + PI, g => face(g, all, () => y + 3.85, h, { back: BOARD, bars: .62, from: y + 6.2, to: y + 15.6 }));
  { const a = at(GABLE, -WALL), b = at(GABLE, WALL); g.mat(L.PAINT, TRIM).beam([a[0], y + 3.92, a[1]], [b[0], y + 3.92, b[1]], .34, .4); }
  return F;
}

// ---- the wing, its curved gable, and the porch ---------------------------------------------------------------------------------------------------
/** The wing's ridge and eave over the datum; it falls 55 in 100. The survey's 14 feet are the wall between. */
const RIDGE = 8.32, EAVE = 3.26, FALL = .55, HALFW = 7.9, LAP = 1.3; export const WINGTOP = EAVE + FALL * LAP;
/** The curved gable in section: metres from its middle, height. Flat on top, then steep, then hollow. */
const CURVED = [[0, 6.95], [.46, 6.92], [.9, 6.84], [1.43, 6.72], [1.89, 6.59], [2.34, 6.38], [2.83, 6.08], [3.12, 5.79], [3.3, 5.5], [3.55, 5.2], [3.9, 4.92], [4.4, 4.7]], MID = -.22, FRONT = -2;
/** The wing's frame: x metres west of its north-east corner along the north wall, z metres north of that wall. */
export const wingFrame = (NW) => { const u = way(NW[1], NW[0]), n = [-u[1], u[0]]; return { at: (x, z) => [NW[1][0] + u[0] * x + n[0] * z, NW[1][1] + u[1] * x + n[1] * z], long: far(NW[1], NW[0]), deep: far(NW[1], NW[2]) }; };
/** hall: how far west of the corner the hall's west wall stands; bar: the soft-drinks counter's sides [east, west]; walk: where the promenade joins the west end (z). */
export function wingRoof(P, g, y, NW, { hall, bar, walk }) {
  const { at, long, deep } = wingFrame(NW), low = [], first = (x0) => { const s = (.12 - x0) % TW; return s < 0 ? s + TW : s; }, o = (x0, more) => ({ low, first: first(x0), ...more }), E = -.15, E1 = -1.7, D = -deep, M = -HALFW, fork = long - 3.14;
  slope(g, [[at(E, LAP), at(long + LAP, LAP), y + EAVE], [at(E, 0), at(long, 0), y + WINGTOP], [at(E, M), at(fork, M), y + RIDGE]], o(E, { knob: 0 }));
  slope(g, [[at(E1, LAP), at(E, LAP), y + EAVE], [at(E1, FRONT - .3), at(E, FRONT - .3), y + EAVE + FALL * (LAP - FRONT + .3)]], o(E1));
  slope(g, [[at(E, D), at(long, D), y + WINGTOP], [at(E, M), at(fork, M), y + RIDGE]], o(E, { peg: false })); for (const [a, b] of [[hall, bar[0]], [bar[1], long]]) if (b - a > .5) slope(g, [[at(a, D - LAP), at(b, D - LAP), y + EAVE], [at(a, D), at(b, D), y + WINGTOP]], o(a));
  slope(g, [[at(long, 0), at(long, D), y + WINGTOP], [at(fork, M), at(fork, M), y + RIDGE]], { low, peg: false }); slope(g, [[at(long + LAP, LAP), at(long + LAP, walk), y + EAVE], [at(long, 0), at(long, walk), y + WINGTOP]], { low });
  const V = (x, h, z) => { const p = at(x, z); return [p[0], y + h, p[1]]; }; g.mat(L.PAINT, RIB, 100); for (const q of [[[long + LAP, EAVE, LAP], [long, WINGTOP, 0], [fork, RIDGE, M]], [[long, WINGTOP, D], [fork, RIDGE, M]]]) for (let i = 0; i < q.length - 1; i++) { const a = V(...q[i]), b = V(...q[i + 1]); a[1] += .06; b[1] += .06; g.beam(a, b, .15, .16, [0, 1, 0], i === 0); }
  for (const [a, b] of [[[E1, LAP], [long + LAP, LAP]], [[E1, LAP], [E1, FRONT]], [[long + LAP, LAP], [long + LAP, walk]], [[hall, D - LAP], [bar[0], D - LAP]], [[bar[1], D - LAP], [long, D - LAP]]]) if (Math.hypot(b[0] - a[0], b[1] - a[1]) > .5) { const h = (z) => a[0] === b[0] && a[0] === E1 ? EAVE + FALL * (LAP - z) : EAVE; g.beam(V(a[0], h(a[1]) - .03, a[1]), V(b[0], h(b[1]) - .03, b[1]), .08, .2); }
  crest(g, at(E, M), at(fork, M), y + RIDGE - .04); crown(g, at(E, M), at(fork, M), y + RIDGE + .24, .62);
  return low;
}
/** The curved gable that stands where wing and porch meet. Its roof runs back to the great gable. */
export function curvedGable(P, g, y, NW, low) {
  const { at, deep } = wingFrame(NW), up = CURVED.slice().reverse(), back = -deep - .06, meets = (h) => Math.max(back, LAP - (h - EAVE) / FALL), n = CURVED.length - 1, V = (x, h, z) => { const p = at(x, z); return [p[0], y + h, p[1]]; }, north = way(at(0, 0), at(0, 1)), first = .3;
  slope(g, up.map(([o, h]) => [at(MID - o, FRONT), at(MID - o, back), y + h]), { first, peg: true }); slope(g, up.filter(([, h]) => meets(h) < FRONT - .05).map(([o, h]) => [at(MID + o, FRONT), at(MID + o, meets(h)), y + h]), { first, peg: false }); /* on this side the wing's roof soon rises through it */
  const foot = EAVE + FALL * (LAP - FRONT), west = [[3.55 + (5.2 - foot) * 1.25, foot], ...up.filter(([, h]) => h > foot + .05)]; /* on the wing's roof it stands, over the porch it runs out */ for (const [e, line] of [[-1, up], [1, west]]) verge(g, line.map(([o, h]) => V(MID + e * o, h, FRONT)), north); crest(g, at(MID, FRONT + .1), at(MID, back), y + 6.98, .24, .16); g.mat(L.PAINT, RIB, 100); const k = V(MID, 7.12, FRONT); knob(g, ...k, 1.2, 10);
  // boards: the front, down to the roofs below it, and the low side towards the porch
  const w = 4.3, xs = [...up.map(([o]) => -Math.min(w, o)), ...CURVED.slice(1).map(([o]) => Math.min(w, o))], c = at(MID, FRONT - .05), r = Math.atan2(north[0], north[1]), hi = (x) => y + read(CURVED, Math.abs(x)) - .14, lo = (x) => { const p = at(MID + x, FRONT - .06); return Math.min(hi(x), Math.max(y + 3.4, over(low, p[0], p[1]) - .16)); };
  g.at(c[0], 0, c[1], r, g => face(g, xs.flatMap((x, i) => i ? [(x + xs[i - 1]) / 2, x] : [x]), lo, hi, { bars: .42, from: y + 4.6, to: y + 6.8 }));
  g.mat(L.VGROOVE, BOARD); const m = 14, x = MID - w + .05; for (let i = 0; i < m; i++) { const z0 = lerp(FRONT, back, i / m), z1 = lerp(FRONT, back, (i + 1) / m), q = (z, top) => { const p = at(x, z); return [p[0], top ? y + 4.68 : Math.max(y + 3.4, Math.min(y + 4.66, over(low, p[0], p[1]) - .12)), p[1]]; }; if (q(z0)[1] > y + 4.6 && q(z1)[1] > y + 4.6) continue; g.quad(q(z1), q(z0), q(z0, 1), q(z1, 1)); }
}
/** The wing's end wall: whole beside the porch, elsewhere only what lies between the rooms' roof (low) and the wing's. open: how much of it, from the south, people walk through. */
export function wingEnd(P, g, y, NW, open, low) {
  const deep = far(NW[1], NW[2]), top = (x) => y + Math.min(RIDGE, WINGTOP + FALL * Math.min(x, deep - x)) - .08, xs = [0, 1.5, 3, 4.5, 6, HALFW, open, open + .01, 11, 12.5, 14, deep].sort((a, b) => a - b);
  edge(g, NW[2], NW[1], 0, () => { const lo = (x) => x > open ? y + .2 : Math.min(top(x), Math.max(y + 3.1, over(low, ...P.wxz(g, x, .05)) - .3)); face(g, xs, lo, top, { front: BOARD, back: BOARD }); g.mat(L.PAINT, TRIM).box(open - .16, y + .2, -.25, open + .16, top(open), .08); });
}

/** The porch's outline moved out by d metres (or in), from the wing round to its south end. ROOM holds the survey's corners. */
const chain = (R, wing, d) => { const q = [R.p0, R.p1, R.p2, R.p3], side = q.slice(1).map((b, i) => { const u = way(q[i], b); return { u, p: [q[i][0] + u[1] * d, q[i][1] - u[0] * d] }; }), z = side[2]; return [meet(side[0].p, side[0].u, wing[1], way(wing[1], wing[2])), meet(side[0].p, side[0].u, side[1].p, side[1].u), meet(side[1].p, side[1].u, z.p, z.u), [R.p3[0] + z.u[1] * d + z.u[0] * .5, R.p3[1] - z.u[0] * d + z.u[1] * .5]]; };
/** Heights of the porch's roof: eave .6 m out, its own ridge 2 m behind the posts, and the gutter over the rooms' wall. */
const PORCH = { eave: 3.12, ridge: 4.55, gutter: 3.48, out: .6, back: -2, wall: -3.93 }; export const GUTTER = PORCH.gutter;
/** Porch and skate rooms. Returns the triangles of both, for over(). */
export function porchRoof(P, g, y, R, NW, H) {
  const low = [], e = chain(R, NW, PORCH.out), r = chain(R, NW, PORCH.back), v = chain(R, NW, PORCH.wall), F = hallFrame(H), tip = (s, d) => { const t = clamp(1 - s / 1.15); return .19 * t * t * (3 - 2 * t) * d; };
  for (let i = 0; i < 3; i++) {
    const l = far(e[i], e[i + 1]), cols = [0, .35, .7, 1.15, 2.5].map(s => s / l), all = [...cols, ...cols.map(s => 1 - s).reverse()], u = way(e[i], e[i + 1]), first = i === 1 ? (l - (e[2][0] - R.p2[0]) * u[0] - (e[2][1] - R.p2[1]) * u[1] - 13.112) % TW : undefined; // on the north-east side the ribs stand where the photograph has them
    // the corners of the eave turn up by a hand's breadth
    slope(g, [[e[i], e[i + 1], y + PORCH.eave], [mix(e[i], r[i], .5), mix(e[i + 1], r[i + 1], .5), y + (PORCH.eave + PORCH.ridge) / 2], [r[i], r[i + 1], y + PORCH.ridge]], { low, cols: all, knob: .52, first, lift: (s, t) => ((i ? tip(Math.max(0, s), 1) : 0) + (i < 2 ? tip(Math.max(0, l - s), 1) : 0)) * (1 - t) ** 2 });
    slope(g, [[v[i], v[i + 1], y + PORCH.gutter], [r[i], r[i + 1], y + PORCH.ridge]], { low, peg: false });
    g.mat(L.PAINT, RIB, 100); for (let k = 0; k < all.length - 1; k++) { const p = mix(e[i], e[i + 1], all[k]), q = mix(e[i], e[i + 1], all[k + 1]), h = (s) => y + PORCH.eave - .04 + (i ? tip(s, 1) : 0) + (i < 2 ? tip(l - s, 1) : 0); g.beam([p[0], h(all[k] * l), p[1]], [q[0], h(all[k + 1] * l), q[1]], .08, .2); }
    crest(g, mix(r[i], r[i + 1], i ? 0 : .02), r[i + 1], y + PORCH.ridge - .05, .16, .12); if (i < 2) { let p = null; for (const t of [0, .12, .25, .5, 1]) { const q = mix(e[i + 1], r[i + 1], t), c = [q[0], y + lerp(PORCH.eave, PORCH.ridge, t) + .19 * (1 - t) ** 2 + .07, q[1]]; if (p) g.beam(p, c, .13, .14, [0, 1, 0], false); p = c; } }
  }
  // the south end of the porch, boarded
  { const n = way(R.p2, R.p3), q = (p, h, d = 0) => [p[0] + n[0] * d, y + h, p[1] + n[1] * d], a = [e[3], r[3], v[3]]; for (const [p, s] of [[[q(a[0], PORCH.eave), q(a[1], PORCH.ridge)], 1], [[q(a[2], PORCH.gutter), q(a[1], PORCH.ridge)], 1]]) verge(g, p, n, { w: .28, fall: .06, rib: .16, step: .5 }); g.mat(L.VGROOVE, BOARD); const b = mix(a[0], a[1], .23), t = (p, h) => q(p, h, -.5); g.tri(t(b, 3.2), t(a[1], 4.42), t(a[2], 3.2)); g.tri(t(a[2], 3.2), t(a[1], 4.42), t(b, 3.2)); }
  // over the rooms it is nearly flat, and rises to the hall
  { const h = y + 4.6, c = F.at(GABLE, WALL + .02), s = way(R.p2, R.p3), t = [R.hallS[0] + s[0] * .5, R.hallS[1] + s[1] * .5]; for (const [a, b, A, B] of [[v[0], v[1], NW[2], c], [v[1], v[2], c, c], [v[2], v[3], c, t]]) slope(g, [[a, b, y + PORCH.gutter], [A, B, h]], { low, peg: false, w: .05, h: .035 }); g.mat(L.PAINT, TRIM).beam([v[3][0], y + 3.42, v[3][1]], [t[0], h - .06, t[1]], .07, .22); }
  return low;
}
/** An entrance gable in section: metres from its middle, height. Hollow too. */
const GATE = [[0, 5.86], [.4, 5.45], [.66, 4.97], [1.1, 4.45], [1.6, 4.05], [2.2, 3.72], [2.85, 3.46], [3.55, 3.2]], gateAt = (h) => { let i = 1; while (i < GATE.length - 1 && GATE[i][1] > h) i++; const [a, b] = [GATE[i - 1], GATE[i]]; return lerp(a[0], b[0], (a[1] - h) / (a[1] - b[1])); };
/** A cross gable over a step in the porch, A to B being the porch's side as seen from outside, c its middle, w and d the step's width and depth. */
export function crossGable(P, g, y, [A, B, c, w, d], col, txt) {
  const face = d, zf = face + .18, back = -6.6, rise = (PORCH.ridge - PORCH.eave) / (PORCH.out - PORCH.back), flat = .17, hh = [3.2, 3.46, 3.72, 4.05, 4.3, PORCH.ridge], up = [PORCH.ridge, 4.97, 5.45, 5.86], rear = [PORCH.gutter, 3.75, 4.05, 4.3, PORCH.ridge];
  edge(g, A, B, 0, (l) => {
    const o = g.world([c, 0, 0]), ex = g.world([c + 1, 0, 0]), ez = g.world([c, 0, 1]), at = (x, z) => [o[0] + (ex[0] - o[0]) * x + (ez[0] - o[0]) * z, o[2] + (ex[2] - o[2]) * x + (ez[2] - o[2]) * z], out = way(at(0, 0), at(0, 1)), G = P.g('rink'), M = G.M; G.M = [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0];
    for (const s of [1, -1]) {
      const lev = (list, a, b) => list.map(h => [at(s * gateAt(h), a(h)), at(s * gateAt(h), b(h)), y + h]), first = .42; // it dies into the porch in front of the porch's ridge and behind it, and runs on above both
      slope(G, lev(hh, () => zf, h => Math.min(zf - .02, PORCH.out - (h - PORCH.eave) / rise)), { first }); slope(G, lev(up, () => zf, () => back), { first, peg: false }); slope(G, lev(rear, h => PORCH.back - (PORCH.ridge - h) / rise, h => Math.max(back, PORCH.wall - (h - PORCH.gutter) / flat)), { peg: false, under: false });
      verge(G, GATE.slice().reverse().map(([x, h]) => { const p = at(s * x, zf); return [p[0], y + h, p[1]]; }), out, { w: .42, fall: .1, rib: .16, step: .5 });
    }
    crest(G, at(0, zf + .02), at(0, back), y + 5.8, .2, .3); G.mat(L.PAINT, RIB, 100); for (let z = zf - KNOBS; z > back + .3; z -= KNOBS) { const p = at(0, z); knob(G, p[0], y + 6.12, p[1], .62); } G.M = M;
    // the round finial of the postcards
    g.mat(L.STEEL, 0x7a807c, 120).rod([c, y + 6.05, zf - .1], [c, y + 6.2, zf - .1], .04, .03, 8); g.push().move(c, y + 6.4, zf - .14).rotX(PI / 2).lathe([[0, 0], [.24, 0], [.24, .08], [0, .08]], 18).pop();
    for (const s of [-1, 1]) for (let k = 0; k < 7; k++) { const x = .35 + k * .5; P.fit.bulbs.add(...g.world([c + s * x, y + read(GATE, x) - .36, zf + .5]), WARM, 1.4, .16, 0); }
    g.push().move(c - w / 2, y, face); const n = 16; slab(g, Array.from({ length: n + 1 }, (_, i) => { const x = w * i / n; return [x, read(GATE, Math.abs(x - w / 2)) - .1]; }), w, 3.12, { t: .1, m: [L.CLAP, col] }); g.mat(L.PAINT, 0x8a5a3a).box(-.14, 3.1, -.14, w + .14, 3.3, .14); { const q = gateAt(4.36) - .14; g.box(w / 2 - q, 4.2, 0, w / 2 + q, 4.3, .05, 'k'); }
    for (let i = 0; i < 8; i++) P.fit.bulbs.add(...g.world([w * (i + .5) / 8, 3.02, .06]), WARM, 1.5, .2, 0); if (txt) sign(P, g, txt, w / 2 - 1.45, 3.42, 2.9, .5, .08, { bg: '#f0e2c0', fg: '#7a2018', border: '#7a2018', glow: .6, px: 110 });
    g.mat(L.CLAP, col); for (const x of [0, w]) g.quad2([x, 3.1, -face], [x, 3.1, 0], [x, 3.62, 0], [x, 3.62, -face]); g.pop();
    // its far end, over the rooms' roof
    g.push().move(c, y, back + .12).rotY(PI); face2(g); g.pop();
  });
}
const face2 = (g) => { const x = GATE.map(q => -q[0]).filter(v => v > -1.7).reverse(), xs = [...x, ...x.slice(0, -1).map(v => -v).reverse()]; face(g, xs, () => 3.7, (v) => read(GATE, Math.abs(v)) - .08); };

// ---- the promenade and the soft-drinks roof -------------------------------------------------------------------------------------------------------
/** The walk round the open floor, one stretch: a, b its outer corners, c, d the inner ones. k: how far the eaves lap over, as a share of the width. */
export const WALK = { wall: 4.4, eave: 3.72, ridge: 6.85, k: .14 };
export function walkRoof(g, y, a, b, c, d) { const m0 = mix(a, d, .5), m1 = mix(b, c, .5), k = -WALK.k, side = (p, q, r, s) => { slope(g, [[p, q, y + WALK.eave], [r, s, y + WALK.ridge]]); g.mat(L.PAINT, RIB, 100).beam([p[0], y + WALK.eave - .03, p[1]], [q[0], y + WALK.eave - .03, q[1]], .08, .2); }; side(mix(a, d, k), mix(b, c, k), m0, m1); side(mix(c, b, k), mix(d, a, k), m1, m0); crest(g, m0, m1, y + WALK.ridge - .05, .18, .2); crown(g, m0, m1, y + WALK.ridge + .15, .55, KNOBS * 2); }
/** The tall roof the architect drew over the soft drinks: the hall's own curve over the counter's outline, a gable to the north. eave: its outline from the wing round to the wing. */
export function barRoof(P, g, y, eave, NW) {
  const { at, deep } = wingFrame(NW), south = way(at(0, 0), at(0, -1)), n = eave.length, base = at(0, -deep), run = (p) => (p[0] - base[0]) * south[0] + (p[1] - base[1]) * south[1], long = Math.max(...eave.map(run)), ridge = long - 5.4, mid = eave.reduce((s, p) => run(p) > long - 1 ? [s[0] + p[0], s[1] + p[1], s[2] + 1] : s, [0, 0, 0]), m = [mid[0] / mid[2], mid[1] / mid[2]], top = (v) => [m[0] + south[0] * (v - long), m[1] + south[1] * (v - long)];
  const LOW = 3.95, HIGH = 14.5, T = HALF.map(q => 1 - q[0] / 16.95).reverse().filter((_, i) => i !== 11), R = eave.map(p => top(clamp(run(p) / (long - 1)) * ridge)), h = (t) => y + LOW + (HIGH - LOW) * hollow(t);
  for (let i = 0; i < n - 1; i++) { slope(g, T.map(t => [mix(eave[i], R[i], t), mix(eave[i + 1], R[i + 1], t), h(t)]), { step: TW * 1.5, cols: [0, .2, .4, .6, .8, 1], fan: true }); g.mat(L.PAINT, RIB, 100).beam([eave[i][0], h(0) - .03, eave[i][1]], [eave[i + 1][0], h(0) - .03, eave[i + 1][1]], .08, .2); if (i) for (let k = 0; k < T.length - 1; k++) { const p = mix(eave[i], R[i], T[k]), q = mix(eave[i], R[i], T[k + 1]); if (far(eave[i - 1], eave[i]) > 2 || far(eave[i], eave[i + 1]) > 2) g.beam([p[0], h(T[k]) + .05, p[1]], [q[0], h(T[k + 1]) + .05, q[1]], .14, .14, [0, 1, 0], k === 0); } }
  const N = top(0), east = way(at(1, 0), at(0, 0)), side = (e, r) => T.map(t => { const p = mix(e, r, t); return [p[0], h(t), p[1]]; }), w = [far(eave[0], N), far(eave[n - 1], N)]; for (const [e, r] of [[eave[0], R[0]], [eave[n - 1], R[n - 1]]]) verge(g, side(e, r), [-south[0], -south[1]], { rib: .26 });
  crest(g, top(-.12), top(ridge), y + HIGH - .3, .36, .5); g.mat(L.PAINT, RIB, 100); for (const v of [0, ridge]) { const p = top(v); knob(g, p[0], y + HIGH + .24, p[1], 1.6, 10); }
  // the gable over the wing, dark like the hall's
  const E = run(eave[0]) < .5 && (eave[0][0] - N[0]) * east[0] + (eave[0][1] - N[1]) * east[1] > 0 ? w : [w[1], w[0]], c = top(-.04), q = (x) => h(clamp(1 - Math.abs(x) / (x > 0 ? E[1] : E[0]))) - .1, xs = [-E[0] + .4, ...[.85, .7, .55, .4, .28, .18, .1, .05].map(v => -v * E[0]), 0, ...[.05, .1, .18, .28, .4, .55, .7, .85].map(v => v * E[1]), E[1] - .4]; g.at(c[0], 0, c[1], Math.atan2(-south[0], -south[1]), g => face(g, xs, (x) => Math.min(q(x), y + 3.9), q, { bars: .62, from: y + 5.2, to: y + 13.6 }));
}
