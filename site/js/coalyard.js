// Charles W. Hickman's fuel and feed yard, 51-63 Claremont Avenue: two long ranges of sheds with the yard between them.
// Surveyed in 1911: every outline, the heights in feet, which roofs were shingled, which sides stood open (dashed), and the words "grain house", "office", "fuel", "hay & fuel storage",
// "wagon shed" and "coal & wood yard". The name and the trade are in Husted's directory of 1910: Chas. W. Hickman, fuel, 51 Claremont.
// Guessed: boards and colors, doors, the shape of the roofs, the false front, gate and lettering, the drays, the horse, and what lay where in the yard.
// Plans are in the frame of frame(h) in houses.js: metres, x to the right along the avenue, z toward it. The second footprint lies 10.75 m to the right of the first and 4.74 m behind it.
import { L } from './mat.js';
import { win, door } from './houses.js';
import { rect, flat } from './church.js';
import { plane } from './farm.js';
import { along, board } from './stores.js';
import { wheel, horse, COATS } from './forms.js';
import { lerp, RNG } from './util.js';
const PI = Math.PI, GRAY = 0xa79a86, TRIM = 0xe6dcc4, BODY = 0xb3a07c, DOOR = 0x4b5a48, P = [BODY, TRIM, DOOR, 0xe6ddd2], SIGN = ['#22382f', '#f1e3b6'];
const BOARDS = [L.VGROOVE, GRAY], mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], unit = (a, b) => { const x = b[0] - a[0], z = b[1] - a[1], l = Math.hypot(x, z); return [x / l, z / l, l]; };
const out = (a, b, d) => { const u = unit(a, b); return [-u[1] * d, u[0] * d]; }, add = (a, ...v) => v.reduce((s, q) => [s[0] + q[0], s[1] + q[1]], a), at = (p, y) => [p[0], y, p[1]];

/** A wall of boards, l long and e high, with openings [from, to, height, depth of the dark behind]. rise: gable above it. */
function wall(g, l, e, M, o = {}) {
  const holes = (o.holes || []).slice().sort((a, b) => a[0] - b[0]), ao = [.62, .62, 1, 1]; let x = 0; g.mat(...M);
  for (const [a, b, h] of [...holes, [l, l, 0]]) { if (a > x + .01) rect(g, x, -1, a, e, 0, ao); if (b > a) rect(g, a, h, b, e, 0); x = b; } if (o.rise) flat(g, [[0, e], [l, e], [l / 2, e + o.rise]]);
  for (const [a, b, h, d = .9] of holes) { g.mat(L.PLANK, 0x5a4f42); g.ao = .3; g.quad([a, -.4, -d], [b, -.4, -d], [b, h, -d], [a, h, -d]); g.ao = .42; g.quad([a, -.4, 0], [a, -.4, -d], [a, h, -d], [a, h, 0]); g.quad([b, -.4, -d], [b, -.4, 0], [b, h, 0], [b, h, -d]); g.quad([a, h, -d], [b, h, -d], [b, h, 0], [a, h, 0]); g.ao = 1; }
}
/** A leaf of planks with its ledges and a brace. */
export function leaf(g, x0, y0, x1, y1, z, col, D) { g.mat(L.VGROOVE, col); g.box(x0, y0, z, x1, y1, z + .05); if (!D) return; const m = (y0 + y1) / 2, w = .11; for (const y of [y0 + .1, m - w / 2, y1 - .1 - w]) g.box(x0 + .02, y, z + .05, x1 - .02, y + w, z + .075, 'k'); g.beam([x0 + .1, y0 + .1 + w, z + .062], [x1 - .1, m - w / 2, z + .062], .1, .024, [0, 0, 1], false); }
const rail = (g, a, b, y) => g.mat(L.STEEL, 0x3a3733).box(a, y, .02, b, y + .06, .1);
/** Boards round an opening. */
const frameUp = (g, a, b, h, D) => { if (!D) return; g.mat(L.PAINT, 0xb9ac95); g.box(a - .12, -.4, 0, a, h + .12, .04, 'kb'); g.box(b, -.4, 0, b + .12, h + .12, .04, 'kb'); g.box(a - .12, h, 0, b + .12, h + .13, .05, 'k'); };

/** Shingled roof over four corners p (front left, front right, back right, back left), its ridge from front to back. flush: no overhang at the front, where a taller front stands. */
export function gableRoof(g, p, e, rise, D, flush, M = [L.ROOF, 0xd9d0c4]) {
  const ov = .32, og = .3, t = .07, m0 = mid(p[0], p[1]), m1 = mid(p[3], p[2]), d = unit(m0, m1), f = [-d[0] * (flush ? 0 : og), -d[1] * (flush ? 0 : og)], k = [d[0] * og, d[1] * og], half = unit(p[0], p[1])[2] / 2, y = e - ov * rise / half, top = e + rise, R0 = add(m0, f), R1 = add(m1, k);
  for (const [A, B, C, E] of [[add(p[3], out(p[3], p[0], ov), k), add(p[0], out(p[3], p[0], ov), f), R0, R1], [add(p[1], out(p[1], p[2], ov), f), add(p[2], out(p[1], p[2], ov), k), R1, R0]]) {
    g.mat(...M); plane(g, [at(A, y + t), at(B, y + t), at(C, top + t), at(E, top + t)]); g.mat(L.PLANK, 0x8a7d6b); g.ao = .5; plane(g, [at(B, y), at(A, y), at(E, top), at(C, top)]); g.ao = 1; g.quad(at(A, y), at(B, y), at(B, y + t), at(A, y + t));
    if (D) for (const [a, b] of flush ? [A === B ? [] : [[A, E], [B, C]][unit(p[0], add(A))[2] > unit(p[0], add(B))[2] ? 0 : 1]] : [[A, E], [B, C]]) g.beam(at(a, y + t / 2 - .04), at(b, top + t / 2 - .04), .035, .17, [0, 1, 0]);
  }
  g.mat(L.PLANK, 0x8a7d6b).beam(at(R0, top + t + .015), at(R1, top + t + .015), .2, .04);
}
/** The four walls and the roof of a barn or stable. o.left, o.right, o.front, o.back: openings of each wall; skip: walls that another building covers. */
function barn(g, p, e, rise, D, o = {}) { p.forEach((A, i) => { const n = ['front', 'right', 'back', 'left'][i]; if (o.skip?.includes(n)) return; along(g, A, p[(i + 1) % 4], l => { wall(g, l, e, o.M || BOARDS, { holes: o[n], rise: i % 2 ? 0 : rise }); for (const [a, b, h] of o[n] || []) frameUp(g, a, b, h, D); if (D) { g.mat(L.PAINT, 0xb9ac95); for (const x of [-.01, l - .1]) g.box(x, -.6, 0, x + .11, e, .025, 'kbt'); } o.on?.[n]?.(l); }); }); gableRoof(g, p, e, rise, D); }
/** A lean-to on posts, open along p[0]-p[1], its roof falling to the back wall. o.open: the far end stands open too. */
function lean(g, p, hi, lo, D, o) {
  const [A, B, C, E] = p, w = unit(B, C)[2], s = (hi - lo) / w, f = out(A, B, .5), k = out(C, E, .22), t = .07, roof = [at(add(A, f), hi + .5 * s + t), at(add(B, f), hi + .5 * s + t), at(add(C, k), lo - .22 * s + t), at(add(E, k), lo - .22 * s + t)], low = roof.map(q => [q[0], q[1] - t, q[2]]), n = o.bays;
  g.mat(o.lay, o.col); plane(g, roof); g.mat(L.PLANK, 0x85796a); g.ao = .5; plane(g, low.slice().reverse()); g.ao = 1; for (let i = 0; i < 4; i++) { const a = i, b = (i + 1) % 4; g.quad(low[a], low[b], roof[b], roof[a]); }
  const both = (a, b, h0, h1) => { along(g, a, b, l => { g.mat(...BOARDS); flat(g, [[0, -1], [l, -1], [l, h1], [0, h0]], [.62, .62, 1, 1]); }); along(g, b, a, l => { g.mat(L.PLANK, 0x8d806d); flat(g, [[0, -1], [l, -1], [l, h0], [0, h1]], [.4, .4, .5, .5], -.05); }); };
  both(C, E, lo, lo); both(E, A, lo, hi); if (!o.open) both(B, C, hi, lo);
  along(g, A, B, l => { g.mat(L.TIMBER, 0x9a8d79); for (let i = 0; i <= n; i++) { const x = lerp(.09, l - .09, i / n); g.box(x - .08, -1, -.16, x + .08, hi - .12, 0, 'bt'); if (D && i < n) { const X = lerp(.09, l - .09, (i + 1) / n); g.beam([x + .06, hi - .75, -.08], [x + .7, hi - .16, -.08], .08, .08, [0, 0, 1], false); g.beam([X - .06, hi - .75, -.08], [X - .7, hi - .16, -.08], .08, .08, [0, 0, 1], false); } } g.box(0, hi - .16, -.17, l, hi + .02, .01); if (D) for (let i = 0; i <= Math.round(l / .9); i++) { const x = l * i / Math.round(l / .9); g.beam([x, hi + .42 * s - .07, .42], [x, lo - .05, -w + .1], .05, .12, [0, 1, 0], false); } o.inside?.(l, w); });
}

/** A heap of coal: rough facets, and loose lumps at its foot. */
export function heap(g, x, y, z, rx, rz, h, D, seed) {
  const r = RNG(seed), n = D ? 34 : 10, m = D ? 13 : 4, Q = Array.from({ length: m + 1 }, (_, j) => { const q = 1 - j / m; return Array.from({ length: n }, (_, i) => { const a = (i + (j % 2) / 2) / n * 2 * PI, k = q * (j && j < m ? r.range(.9, 1.1) : 1); return [x + Math.cos(a) * rx * k, y + h * (1 - q ** 1.5) * (j && j < m ? r.range(.92, 1.06) : 1) - (j ? 0 : .3), z + Math.sin(a) * rz * k]; }); });
  g.mat(L.PAINT, 0x1b1a19, 96); for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const e = (i + 1) % n, k = j % 2, a = Q[j][i], b = Q[j][e], c = Q[j + 1][k ? e : i], d = Q[j + 1][k ? i : (i + n - 1) % n]; const T = v => { const q = r.range(.6, 1.5); g.tint([17 * q, 16.5 * q, 16 * q]); g.tri(...v); }; T([b, a, c]); if (j < m - 1) T([a, d, c]); }
  if (D) for (let i = 0; i < 46; i++) { const a = r() * 2 * PI, q = r.range(.86, 1.28), s = r.range(.035, .09); g.tint(r.pick([0x141313, 0x1f1d1c, 0x2a2826])); g.sphere(x + Math.cos(a) * rx * q, y + s * .4 + Math.max(0, h * (1 - q ** 1.5)), z + Math.sin(a) * rz * q, s, 5, 4); }
}
/** Split cordwood ranked up from x0 to x1, cut ends toward +z (and to the back as well for a rank that stands free). */
export function cordwood(g, x0, x1, h, d, D, seed, free) {
  const r = RNG(seed), C = [0xc6a57a, 0xb38f66, 0xd2b68b, 0xa5845f, 0xbf9a6c]; g.mat(L.BARK, 0xa08c78); g.box(x0, -.3, -d, x1, h - .06, 0, 'bf' + (free ? 'k' : '')); g.mat(L.PAINT, 0x2f261d); for (const s of free ? [0, 1] : [0]) { g.push(); if (s) g.move(x0 + x1, 0, -d).rotY(PI); g.mat(L.PAINT, D ? 0x2f261d : 0xa98a66); rect(g, x0, -.3, x1, h - .04);
    if (D) for (let y = .05, k = 0; y < h; y += .128, k++) for (let x = x0 + .07 + (k % 2) * .06; x < x1 - .03; x += .145) { const n = r.int(4, 6), q = r.range(.062, .083), a = r() * 6; g.mat(L.TIMBER, r.pick(C)); flat(g, Array.from({ length: n }, (_, i) => { const v = a + i / n * 2 * PI; return [x + r.range(-.012, .012) + Math.cos(v) * q, y + Math.sin(v) * q * .92]; }), null, r.range(.01, .06)); } g.pop(); }
  if (D) { g.mat(L.BARK, 0xa8927c); for (let x = x0 + .08; x < x1; x += .15) g.rod([x, h - .06 + r.range(-.02, .03), .03], [x, h - .06 + r.range(-.02, .03), -d - .03], .07, .07, 5); g.mat(L.TIMBER, 0x9a8a74); for (const x of [x0 - .06, x1 + .06]) for (const z of [-.2, -d + .2]) g.box(x - .045, -.4, z - .045, x + .045, h + .22, z + .045, 'b'); }
}
/** Filled sacks. list: [x, y, z, turn, standing] */
function sacks(g, list, col, D) { for (const [x, y, z, a, up] of list) { g.push().move(x, y, z).rotY(a).mat(L.CANVAS, col); if (up) g.scale(1.05, 1, .72).lathe([[.19, 0], [.25, .06], [.262, .22], [.258, .46], [.23, .6], [.13, .68], [.06, .7], [.1, .75], [.13, .8]], D ? 14 : 7); else g.scale(.43, .16, .27).move(0, .9, 0).sphere(0, 0, 0, 1, D ? 12 : 6, D ? 8 : 4); g.pop(); } }
/** Bales tied with wire. */
function bales(g, list, D) { for (const [x, y, z, a] of list) { g.push().move(x, y, z).rotY(a); g.mat(L.DRY, 0xffffff).box(-.55, 0, -.24, .55, .42, .24, 'b'); if (D) { g.mat(L.STEEL, 0x5a4a34); for (const q of [-.3, 0, .3]) g.box(q - .006, -.01, -.25, q + .006, .43, .25, 'b'); } g.pop(); } }
/** A dray for sacks and cordwood: flat bed with low sides, a high seat, shafts toward -z. */
function dray(g, D, col, wc) {
  const W = .74, Y = .99; g.mat(L.PLANK, 0x8a765c).box(-W, Y, -1.55, W, Y + .06, 2.05); g.mat(L.ENAMEL, col, 170); for (const s of [-1, 1]) g.box(s > 0 ? W - .04 : -W, Y + .06, -1.55, s > 0 ? W : .04 - W, Y + .36, 2.05, 'b'); g.box(-W, Y + .06, 2.0, W, Y + .36, 2.05, 'b'); g.box(-W, Y + .06, -1.6, W, Y + .52, -1.55); g.box(-W + .05, Y + .52, -1.55, W - .05, Y + .58, -1.12); g.box(-W + .05, Y + .58, -1.17, W - .05, Y + .92, -1.12);
  g.mat(L.TIMBER, 0x5e4c39); for (const x of [-.4, .4]) g.box(x - .05, Y - .14, -1.4, x + .05, Y, 1.95); g.mat(L.STEEL, 0x2f2c29); for (const [z, y] of [[-1.0, .48], [1.25, .6]]) { g.rod([-.86, y, z], [.86, y, z], .035); g.box(-.55, y, z - .05, .55, Y - .14, z + .05); }
  for (const s of [-1, 1]) { wheel(g, s * .86, .48, -1.0, .48, { col: wc, spokes: D ? 12 : 8, w: .06, seg: D ? 26 : 12 }); wheel(g, s * .86, .6, 1.25, .6, { col: wc, spokes: D ? 14 : 8, w: .06, seg: D ? 26 : 12 }); } g.mat(L.TIMBER, wc); for (const s of [-1, 1]) g.beam([s * .34, .5, -1.1], [s * .34, .1, -3.6], .06, .07);
}
/** Marks the ground a building covers, for walkers. A to B: its front from left to right, d: its depth. */
const covers = (T, wp) => (A, B, d) => { const a = wp(...A), u = unit(a, wp(...B)); T.colliders.push({ x: a[0], z: a[1], c: u[0], s: u[1], r: [0, -d, u[2], 0] }); };
const plate = (g, S, n, x, y) => S && S.on(g, S.text(n, .34, .16, { bg: '#e9e0c8', fg: '#2a2520', px: 60 }), x - .17, y, .34, .16, .06);

/** Grain house and office on the avenue, and behind them the fuel shed, the stable (51 1/2) and the wagon shed; the gate; the yard. */
export function coalyard(g, h, D, S, { T, gy, wp }) {
  const F = [[-4.04, 15.1], [4.15, 16.3], [5.2, 7.2], [-2.9, 6.1]], top = 5.49, e = 3.7, rise = 1.5, wood = [L.CLAP, BODY]; let b = gy(.2, 16.4); g.push().move(0, b, 0);
  along(g, F[0], F[1], l => {   // the front, carried up to the 18 feet of the survey
    wall(g, l, top, wood, { holes: [[4.35, 7.35, 2.8, 1.7]] }); frameUp(g, 4.35, 7.35, 2.8, D); g.push().move(l, 0, -.14).rotY(PI); g.mat(L.PLANK, 0x8d806d); rect(g, 0, e - .1, l, top); g.pop(); g.mat(L.PAINT, TRIM); g.box(-.02, top - .02, -.16, l + .02, top + .02, 0);
    g.mat(L.PAINT, TRIM); g.box(-.16, top - .1, -.16, l + .16, top + .06, .3); if (D) { g.box(-.02, top - .34, 0, l + .02, top - .28, .06, 'k'); for (let i = 0; i <= 12; i++) { const x = lerp(.1, l - .1, i / 12); g.box(x - .05, top - .32, 0, x + .05, top - .1, .2, 'kt'); } for (const x of [-.02, l - .1]) g.box(x, -.6, 0, x + .12, top - .34, .03, 'kbt'); }
    door(g, .95, .12, P, D, { w: .92, h: 2.1, transom: .4 }); g.mat(L.PLANK, 0x9a8d79).box(.35, -.6, 0, 1.55, .12, .5, 'k'); win(g, 2.75, .95, 1.6, 1.45, P, D, { mun: 2, rows: 2, lit: 30 }); plate(g, S, '51', 1.68, 1.75);
    leaf(g, 4.38, .05, 5.86, 2.76, -.1, DOOR, D); rail(g, 4.2, 7.5, 2.9); g.mat(L.PLANK, 0x8d806d).quad([4.35, .04, 0], [7.35, .04, 0], [7.35, .04, -1.7], [4.35, .04, -1.7]); sacks(g, [[6.5, .05, -1.2, .1], [7.0, .05, -.75, 1.4], [6.45, .32, -1.2, -.1], [6.55, .59, -1.2, .15], [6.1, .05, -.55, .3, 1], [6.1, .05, -1.1, 0, 1]], 0xb79f78, D);
    if (S) S.on(g, board(S, 7.1, 1.25, 'C. W. HICKMAN', 'COAL · WOOD · HAY · GRAIN', SIGN), (l - 7.1) / 2, 3.6, 7.1, 1.25, .1); if (D) { g.mat(L.PAINT, TRIM); g.box((l - 7.1) / 2 - .07, 3.53, 0, (l + 7.1) / 2 + .07, 4.92, .08, 'k'); } });
  along(g, F[1], F[2], l => { wall(g, l, e, wood, { holes: [[5.6, 7.4, 2.5, 1.2]] }); frameUp(g, 5.6, 7.4, 2.5, D); leaf(g, 6.5, .05, 7.36, 2.46, -.06, DOOR, D); for (const x of [1.6, 3.7]) win(g, x, 1.3, .8, 1.1, P, D, { lit: 20 }); });
  along(g, F[2], F[3], l => wall(g, l, e, wood, { rise })); along(g, F[3], F[0], l => { wall(g, l, e, wood); for (const x of [l - 1.7, l - 3.7]) win(g, x, .95, 1, 1.45, P, D, { lit: 30 }); });
  gableRoof(g, F, e, rise, D, true); g.mat(L.STEEL, 0x4a4640).rod([-2.4, e, 11.2], [-2.4, 5.9, 11.2], .09, .09, D ? 10 : 6); if (D) g.lathe([[0, 6.12], [.19, 5.98], [.12, 5.94]], 10); g.pop();

  // fuel shed: composition roof, open to the yard, in four bins
  b = gy(2.6, 0); g.push().move(0, b, 0); lean(g, [[.9, 6.6], [2.5, -5.9], [-1.35, -6.3], [-2.9, 6.1]], 3.05, 2.55, D, { bays: 4, lay: L.TARROOF, col: 0xffffff, inside: (l, w) => {
    g.mat(L.PLANK, 0x7d705e); for (let i = 1; i < 4; i++) g.box(l * i / 4 - .04, -.6, -w + .1, l * i / 4 + .04, 1.75, -.25, 'b'); const c = i => l * (i + .5) / 4; heap(g, c(0), 0, -2.3, 1.4, 1.75, 1.55, D, 5); heap(g, c(1), 0, -2.2, 1.4, 1.7, 1.25, D, 9); g.push().move(0, 0, -.7); cordwood(g, l / 2 + .16, l * 3 / 4 - .16, 1.9, 1.22, D, 21); cordwood(g, l * 3 / 4 + .16, l - .3, 1.35, 1.22, D, 27); g.pop(); } }); g.pop();
  // stable, No. 51 1/2
  b = gy(3.4, -8.8); g.push().move(0, b, 0); const half = [[.55, 1.65, 2.15, 2.6], [2.35, 3.45, 2.15, 2.6], [4.15, 5.25, 2.15, 2.6]];
  barn(g, [[-1.35, -6.3], [2.5, -5.9], [3.1, -11.6], [-.6, -11.3]], 2.55, .95, D, { right: half, on: { right: () => { half.forEach(([a, c], i) => { leaf(g, a, .05, c, 1.2, -.06, 0x6f6250, D); if (i === 2) leaf(g, a, 1.22, c, 2.13, -.06, 0x6f6250, D); else { g.push().move(a, 0, 0).rotY(-2.6); leaf(g, 0, 1.22, c - a, 2.13, -.05, 0x6f6250, D); g.pop(); } }); g.push().move(1.1, .02, -.8).rotY(PI); horse(g, { coat: COATS[1], pose: 'stand', lod: D ? 0 : 1 }); g.pop(); plate(g, S, '51½', 2, 2.25); } } }); g.pop();
  // wagon shed
  b = gy(1, -17); g.push().move(0, b, 0); lean(g, [[3.1, -11.6], [-2.9, -23.3], [-5.7, -21.9], [-.6, -11.3]], 3.05, 2.45, D, { bays: 4, lay: L.ROOF, col: 0xd9d0c4, open: 1, inside: (l) => { g.push().move(l * 3 / 8, 0, -1.55).rotY(PI); dray(g, D, 0x35503f, 0xb07f35); g.pop(); g.push().move(l * 7 / 8 - .3, 0, -1.5).rotY(PI + .05); dray(g, D, 0x7a3a2a, 0xc2a25c); g.pop(); } }); g.pop();

  // the gate, its leaves swung in along the walls
  b = gy(5.9, 16.4); g.push().move(0, b, 0); g.mat(L.TIMBER, 0x9a8d79); for (const [x, z] of [[4.42, 16.28], [7.46, 16.5]]) g.box(x - .11, -.8, z - .11, x + .11, 4.05, z + .11, 'b'); along(g, [4.42, 16.28], [7.46, 16.5], l => { g.mat(L.TIMBER, 0x9a8d79).box(-.2, 3.95, -.08, l + .2, 4.12, .08); if (S) { const r = board(S, 2.86, .52, 'COAL & WOOD YARD', '', SIGN); S.on(g, r, .1, 3.36, 2.86, .52, .03); g.push().move(l, 0, 0).rotY(PI); S.on(g, r, .1, 3.36, 2.86, .52, .03); g.pop(); } g.mat(L.PLANK, 0x6a5e4e).box(.06, 3.32, -.022, l - .06, 3.92, .022); });
  for (const [A, B] of [[[4.58, 16.1], [4.76, 14.6]], [[7.4, 14.8], [7.28, 16.3]]]) along(g, A, B, l => { leaf(g, 0, .1, l, 2.0, 0, 0x8a7d6b, D); }); g.pop();

  // the yard: coal, cordwood, a loaded dray, hay by the storage barn
  heap(g, 7.0, gy(7, -2.4) - .02, -2.4, 1.85, 2.1, 1.35, D, 31); heap(g, 5.9, gy(5.9, -8.9) - .02, -8.9, 1.5, 1.4, .95, D, 33); b = gy(1, -22.3); g.push().move(-1.9, b, -22.6); cordwood(g, 0, 3.0, 1.5, 1.22, D, 41, 1); cordwood(g, 3.2, 6.4, 1.25, 1.22, D, 43, 1); g.pop();
  b = gy(3.9, 1.6); g.push().move(4.0, b, 1.9).rotY(PI + .1); dray(g, D, 0x25343a, 0xb6893c); sacks(g, [[-.4, 1.05, 1.6, 0], [.35, 1.05, 1.6, .1], [-.4, 1.05, 1.0, .1], [.4, 1.05, 1.0, -.1], [-.38, 1.05, .4, 0], [.38, 1.05, .4, .06], [0, 1.32, 1.5, .1], [-.05, 1.32, .9, 0]], 0x6b6358, D); g.pop();
  { const q = 8.35, z = 3.2, y = gy(q, z); bales(g, [[q, y, z, 1.5], [q + .02, y, z - 1.2, 1.45], [q + .02, y + .42, z - .5, 1.5], [q - .55, y, z - .4, 1.7]], D); }
  if (!D) {
    const c = covers(T, wp); c(F[0], F[1], 9.07); c([.9, 6.6], [2.5, -5.9], 3.85); c([2.5, -5.9], [3.1, -11.6], 3.75); c([3.1, -11.6], [-2.9, -23.3], 3.4); c([5.6, -1.0], [8.4, -1.0], 2.9); c([5.0, -8.1], [6.9, -8.1], 1.7); c([-1.95, -22.55], [4.55, -22.55], 1.3); c([3.0, 3.7], [5.0, 3.7], 4.3); c([7.6, 3.8], [8.6, 3.8], 2.3); for (const [x, z] of [[4.42, 16.28], [7.46, 16.5]]) c([x - .15, z + .15], [x + .15, z + .15], .3);
    const G = T.ground.town, w = p => p.map(q => wp(...q)); G.poly(w([[4.1, 17.2], [7.7, 17.5], [9.9, -7.1], [10.5, -13], [5.4, -23], [4, -25], [-3, -25], [-2.9, -23.3], [3.1, -11.6], [2.5, -5.9], [.9, 6.6], [5.2, 7.2]]), 'rgb(105,0,0)', true); G.poly(w([[.9, 6.4], [3.6, 5.6], [5.2, -3.6], [2.6, -5.8]]), 'rgb(105,0,120)', true); G.poly(w([[5.2, .4], [8.8, .2], [8.8, -5], [5.3, -5]]), 'rgb(105,0,120)', true); G.poly(w([[-3, 6.2], [1, 6.7], [2.5, -6], [3.2, -11.6], [-2.8, -23.2], [-5.6, -21.8], [-.7, -11.2], [-1.4, -6.2]]), 'rgb(90,0,60)', true);
    for (const [x, z, r] of [[6, 14, 5], [6, 8, 5], [5, 2, 6], [5, -4, 6], [5, -10, 7], [2, -16, 7], [0, -22, 6], [0, 19, 5]]) T.clear.push([...wp(x, z), r]);
  }
  return { P, st: 'shed', base: 0, ridge: 6, solid: [] };
}

/** Hay and fuel storage, No. 63, one and a half storeys and 24 metres deep, with the two stables behind it (63 1/2). */
export function hayRange(g, h, D, S, { T, gy, wp }) {
  const A = [[-3.1, 21.3], [.4, 21.7], [3.15, -2], [-.9, -2.4]], B = [[-.9, -2.4], [3.15, -2], [4.2, -8.8], [-.3, -8.3]], C = [[-.3, -8.3], [4.2, -8.8], [-1.4, -20.4], [-5.5, -18.4]], M = [L.VGROOVE, 0xa8927a]; let b = gy(-1.3, 21.8); g.push().move(0, b, 0);
  const doors = [[3.2, 5.8, 2.7, .7], [10.6, 13.2, 2.7, .8], [18.2, 20.8, 2.7, .7]];
  barn(g, A, 5.3, 1.25, D, { M, left: doors, on: {
    front: l => { for (const s of [0, 1]) leaf(g, l / 2 - 1.2 + s * 1.21, .05, l / 2 - .01 + s * 1.21, 2.85, .02, DOOR, D); if (D) { g.mat(L.PAINT, 0xb9ac95); for (const x of [l / 2 - 1.33, l / 2 + 1.21]) g.box(x, -.4, 0, x + .12, 2.97, .06, 'kb'); g.box(l / 2 - 1.33, 2.87, 0, l / 2 + 1.33, 3, .07, 'k'); } leaf(g, l / 2 - .5, 4.05, l / 2 + .5, 5.45, .03, DOOR, D); g.mat(L.TIMBER, 0x8a7d6b).box(l / 2 - .07, 6.0, -.3, l / 2 + .07, 6.16, 1.15); g.mat(L.STEEL, 0x3a3733).rod([l / 2, 6.0, 1.0], [l / 2, 5.72, 1.0], .02, .02, 5).rod([l / 2 - .03, 5.64, 1], [l / 2 + .03, 5.64, 1], .1, .1, 10); if (S) S.on(g, board(S, 3.0, .56, 'HAY & FUEL', '', SIGN), l / 2 - 1.5, 3.2, 3.0, .56, .07); plate(g, S, '63', l / 2 + 1.5, 2.2); },
    left: l => { doors.forEach(([a, c], i) => { rail(g, a - 1.4, c + 1.5, 2.88); if (i === 1) { leaf(g, a - 1.36, .05, a - .02, 2.84, .03, DOOR, D); leaf(g, c + .02, .05, c + 1.36, 2.84, .03, DOOR, D); g.mat(L.DRY, 0xffffff); for (let y = 0; y < 5; y++) for (let x = 0; x < 2; x++) g.box(a + .08 + x * 1.24, .02 + y * .44, -.75, a + 1.26 + x * 1.24, .44 + y * .44, -.35 + ((x + y) % 2) * .06, 'kb'); } else for (const s of [0, 1]) leaf(g, s ? (a + c) / 2 + .01 : a - .05, .05, s ? c + .05 : (a + c) / 2 - .01, 2.84, .03, DOOR, D); leaf(g, (a + c) / 2 - .55, 3.6, (a + c) / 2 + .55, 4.75, .02, DOOR, D); }); } } }); g.pop();
  b = gy(-.6, -5.3); g.push().move(0, b, 0); const s1 = [[.7, 1.75, 2.15, .7], [3.9, 4.95, 2.15, .7]], s2 = [[1.2, 2.25, 2.15, .7], [4.1, 5.15, 2.15, .7], [7.2, 8.25, 2.15, .7]], shut = q => () => q.forEach(([a, c], i) => { leaf(g, a, .05, c, 1.2, -.05, 0x6f6250, D); if (i % 2) leaf(g, a, 1.22, c, 2.13, -.05, 0x6f6250, D); }); barn(g, B, 2.55, 1.0, D, { skip: ['front'], left: s1, on: { left: () => { shut(s1)(); plate(g, S, '63½', 2.8, 1.8); } } }); g.pop();
  b = gy(-3, -13.4); g.push().move(0, b, 0); barn(g, C, 2.55, 1.0, D, { left: s2, on: { left: shut(s2) } }); g.pop();
  if (!D) { const c = covers(T, wp); c(A[3], A[0], 3.9); c(B[3], B[0], 4.2); c(C[3], C[0], 4.4); }
  return { P, st: 'shed', base: 0, ridge: 7, solid: [] };
}
