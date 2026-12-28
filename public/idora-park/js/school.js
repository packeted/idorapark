// Washington School, on the open ground north of 59th Street: the brick building of 1906 by Sutton and Weeks, before it got its wings in 1913.
// The street front is measured from a photograph in The Architect and Engineer of March 1915, leaving the wings out. Its scale comes from the survey: 38.4 m from wall to wall,
// which makes it 14.4 m high; the survey of 1950, which still has the building, writes 48 feet on it. The survey of 1911 also gives the entrance passage and the flues.
// The two ends and the back are guesses. Metres; on the front u runs south from the middle of the arch, heights count from the ground there.
import { L } from './mat.js';
import { flat, rect, casing } from './church.js';
import { slab } from './kit.js';
import { lerp } from './util.js';
const PI = Math.PI, HALF = 19.2, DEEP = 10.85, WEST = 10.8;
/** Levels on the wall: concrete base, stone course, belt, foot of the frames, sills and heads of both floors, the light band, cornice, parapet. */
const Y = { base: 1.3, stone: 1.5, belt: 3.69, floor: 3.97, foot: 4.54, s1: 4.95, h1: 7.42, p0: 7.72, p1: 8.74, s2: 9.08, h2: 11.74, band: 11.8, frieze: 12.35, corn: 13.2, roof: 13.5, top: 14.42 };
const SIDE = [7.82, 15], BAY = [9.33, 11.48, 13.6], PAV = 3.45, ARCH = { a: 1.56, spring: 5.7, foot: 1.5 };
const BRICK = 0x90695c, TERRA = 0xefe6d2, GREY = 0xcfc8ba, SASH = 0xe9e2cf, GATE = 0x33302a;

/** A wall with square holes [x0, y0, x1, y1] in it, and the sides of the holes if they are deep. */
function pierced(g, x0, y0, x1, y1, H, z = 0, deep = 0) {
  const ys = [...new Set([y0, y1, ...H.flatMap(h => [h[1], h[3]])])].filter(y => y >= y0 && y <= y1).sort((a, b) => a - b);
  for (let i = 0; i < ys.length - 1; i++) for (const [a, b] of spans(x0, x1, (ys[i] + ys[i + 1]) / 2, H)) rect(g, a, ys[i], b, ys[i + 1], z);
  if (!deep) return; const e = z - deep; g.ao = .7; for (const [a, b, c, d] of H) { if (b < y0 - .01 || d > y1 + .01) continue; g.quad([a, b, z], [a, b, e], [a, d, e], [a, d, z]); g.quad([c, b, e], [c, b, z], [c, d, z], [c, d, e]); g.quad([a, b + .004, z], [c, b + .004, z], [c, b + .004, e], [a, b + .004, e]); g.quad([a, d + .004, e], [c, d + .004, e], [c, d + .004, z], [a, d + .004, z]); } g.ao = 1;
}
/** The stretches of wall left at height y. */
function spans(x0, x1, y, H) { const o = []; let x = x0; for (const h of H.filter(h => h[1] < y && h[3] > y).sort((a, b) => a[0] - b[0])) { if (h[0] > x + 1e-4) o.push([x, h[0]]); x = Math.max(x, h[2]); } if (x < x1 - 1e-4) o.push([x, x1]); return o; }
let sd = 7;
/** Double-hung sashes of small panes, filling a hole. */
function sash(g, [a, b, c, d], z, D, n = 4, r = 3, lit = 0) {
  g.mat(L.WINDOW, 0xd9d2bb); g.glow = lit; g.seed = sd = (sd * 73 + 41) & 255; g.quad([a, b, z], [c, b, z], [c, d, z], [a, d, z], [0, 0, 1, 1]); g.glow = 0; g.mat(L.PAINT, SASH); if (!D) { const m = (b + d) / 2; rect(g, a, m - .03, c, m + .03, z + .01); return; }
  const t = .07, m = (b + d) / 2, p = z + .06; g.box(a, b, z, a + t, d, p, 'klbt'); g.box(c - t, b, z, c, d, p, 'krbt'); g.box(a + t, d - t, z, c - t, d, p, 'klrt'); g.box(a + t, b, z, c - t, b + t * 1.3, p, 'klrb'); g.box(a + t, m - .03, z, c - t, m + .03, p, 'klr');
  for (let i = 1; i < n; i++) { const x = lerp(a, c, i / n); g.box(x - .012, b, z, x + .012, d, z + .035, 'kbt'); } for (const [y0, y1] of [[b, m], [m, d]]) for (let i = 1; i < r; i++) { const y = lerp(y0, y1, i / r); g.box(a, y - .012, z, c, y + .012, z + .03, 'klr'); }
}
/** One side of the building up to the parapet, with holes H for windows. The ends meet at the corners. */
function side(g, half, H, D, bare = []) {
  const all = [...H, ...bare], w = half; g.mat(L.CONC, GREY); rect(g, -w - .05, -1.4, w + .05, Y.base, .05, [.6, .6, 1, 1]); g.mat(L.CAST, TERRA).box(-w - .11, Y.base, -.1, w + .11, Y.stone, .11, 'k');
  g.mat(L.BRICK, BRICK); pierced(g, -w, Y.stone, w, Y.belt, all.filter(h => h[1] < Y.belt), 0, .2); pierced(g, -w, Y.floor, w, Y.band, all.filter(h => h[3] > Y.belt), 0, .2); rect(g, -w, Y.frieze, w, Y.corn); for (const h of H) sash(g, h, -.17, D, h[2] - h[0] > 1.2 ? 4 : 2, 3, h[1] < Y.belt ? 0 : 6);
  g.mat(L.CAST, TERRA); for (const [y0, y1, o] of [[Y.belt, Y.belt + .13, .1], [Y.belt + .13, Y.floor, .17], [Y.band, Y.band + .1, .1], [Y.band + .1, Y.frieze, .06], [Y.corn, Y.corn + .1, .13], [Y.corn + .1, Y.corn + .18, .26], [Y.corn + .18, Y.roof, .4]]) for (const [a, b] of y1 <= Y.floor ? spans(-w - o, w + o, y0, bare) : [[-w - o, w + o]]) g.box(a, y0, -.1, b, y1, o, 'k');
  for (const h of H) g.box(h[0] - .08, h[1] - .13, -.2, h[2] + .08, h[1], .07, 'k');
  g.mat(L.BRICK, BRICK).box(-w, Y.roof, -.4, w, Y.top, 0, 'blr'); g.mat(L.CAST, 0x9a7a6a).box(-w - .04, Y.top, -.44, w + .04, Y.top + .07, .04, 'b');
  // every fourth course of the brick is set back
  if (D) { g.mat(L.PAINT, 0x4c342c); for (let y = Y.floor + .27; y < Y.band - .1; y += .29) for (const [a, b] of spans(-w, w, y, [...all, ...H.map(h => [h[0] - .08, h[1] - .14, h[2] + .08, h[1]])])) rect(g, a, y, b, y + .022, .008); }
}
function front(g, S, D) {
  const both = (f) => [1, -1].flatMap(s => f(s)), hole = (c, w, y0, y1) => [c - w / 2, y0, c + w / 2, y1], frame = both(s => [s > 0 ? [SIDE[0], Y.foot, SIDE[1], Y.band] : [-SIDE[1], Y.foot, -SIDE[0], Y.band]]);
  const H = both(s => [...[[5.66, 1.05], [16.63, .67]].flatMap(([c, w]) => [hole(s * c, w, 4.83, 6.33), hole(s * c, w, 9.1, 10.9)]), hole(s * 5.7, .85, 1.72, 3.42), hole(s * 16.5, .55, 1.72, 3.42), ...[9.03, 11.08, 13.25].map(c => hole(s * c, 1.2, 1.72, 3.42))]); side(g, HALF, H, D, [...frame, [-PAV, 0, PAV, Y.band]]);
  // groups of three tall windows on both floors, held in one light frame with a panel of brick between
  for (const f of frame) { const s = Math.sign(f[0]), W = BAY.flatMap(c => [hole(s * c, 1.5, Y.s1, Y.h1), hole(s * c, 1.5, Y.s2, Y.h2)]), p = [s * (s > 0 ? 8.58 : 14.35), Y.p0, s * (s > 0 ? 14.35 : 8.58), Y.p1]; g.mat(L.CAST, TERRA); pierced(g, ...f, [...W, p], .07, .27); g.box(f[0], f[1], 0, f[0] + .01, f[3], .07, 'kbtr'); g.box(f[2] - .01, f[1], 0, f[2], f[3], .07, 'kbtl'); g.box(f[0] - .05, f[1] - .06, 0, f[2] + .05, f[1] + .14, .16, 'k'); g.box(p[0], Y.s2 - .14, .07, p[2], Y.s2, .15, 'k'); g.box(p[0], Y.s1 - .14, .07, p[2], Y.s1, .13, 'k'); g.mat(L.BRICK, BRICK); rect(g, ...p, .01); for (const w of W) sash(g, w, -.17, D, 4, 3, 6); }
  // the middle bay: an arch between two strips, a swag over it, three windows
  const z = .13, { a, spring, foot } = ARCH, arc = (r, y0) => [[-r, y0], ...Array.from({ length: 17 }, (_, i) => [-Math.cos(PI * i / 16) * r, spring + Math.sin(PI * i / 16) * r]), [r, y0]], I = arc(a, foot), W = [-2.07, 0, 2.07].map(c => hole(c, 1.39, Y.s2, Y.h2)), M = 8.9;
  g.push().move(-PAV, 0, z); slab(g, [[0, M], [2 * PAV, M]], 2 * PAV, Y.stone - .02, { t: .45, m: [L.CAST, TERRA], me: [L.CAST, TERRA], doors: [I.map(p => [p[0] + PAV, p[1]])] }); g.pop(); g.mat(L.CAST, TERRA); pierced(g, -PAV, M, PAV, Y.band, W, z, .3); for (const s of [-1, 1]) { g.box(s > 0 ? PAV - .02 : -PAV, M, -.1, s > 0 ? PAV : -PAV + .02, Y.band, z, 'kb' + (s > 0 ? 'l' : 'r')); g.box(s > 0 ? 2.95 : -PAV - .03, Y.stone, z, s > 0 ? PAV + .03 : -2.95, Y.band, z + .07, 'kb'); }
  g.box(-2.95, Y.s2 - .16, z, 2.95, Y.s2, z + .1, 'k'); for (const w of W) sash(g, w, -.13, D, 4, 3, 6); casing(g, I, arc(a + .42, foot), z, z + .1); if (D) casing(g, arc(a + .12, foot), arc(a + .28, foot), z + .1, z + .14);
  // the swag: fruit and leaves on two strings either side of a shield
  g.push().move(0, 0, z + .06); const n = D ? 13 : 6; for (const s of [-1, 1]) { for (let i = 0; i <= n; i++) { const t = i / n, x = s * lerp(.45, 2.45, t), y = lerp(8.2, 8.42, t) - Math.sin(PI * t) * .55, r = .09 + .09 * Math.sin(PI * t); g.sphere(x, y, .02, r, D ? 8 : 5, D ? 6 : 4); } for (let i = 0; i < 4; i++) g.sphere(s * 2.5, 8.3 - i * .15, .01, .085 - i * .013, 6, 4); } g.push().move(0, 8.02, 0).scale(1, 1.22, 1).rotX(PI / 2).lathe([[.46, -.05], [.46, .07], [.42, .13], [.36, .14], [.31, .09], [.27, .06], [.2, .11], [.1, .15], [.01, .16]], D ? 28 : 12).pop(); if (D) for (const s of [-1, 1]) { g.sphere(s * .3, 8.56, .04, .13, 10, 8); g.sphere(s * .22, 7.5, .03, .11, 10, 8); } g.sphere(0, 8.64, .05, .12, 10, 8); g.pop();
  // name band, cornice and the stepped gable of the parapet
  g.box(-7.8, Y.frieze, -.1, 7.8, 13.1, .05, 'k'); g.push(); for (const s of [-1, 1]) g.at(s * 6.5, 12.72, .05, 0, g => g.rotX(PI / 2).lathe([[.2, 0], [.17, .06], [.06, .09]], 14)); g.pop();
  if (S) S.on(g, S.art('washington', 1180, 72, (c, w, h) => { c.fillStyle = '#e6dcc6'; c.fillRect(0, 0, w, h); c.font = `600 ${h * .8}px Georgia, "Times New Roman", serif`; c.textBaseline = 'middle'; c.textAlign = 'center'; const T = [...'WASHINGTON  SCHOOL'], k = w / (T.length + .4); T.forEach((l, i) => { const x = (i + .7) * k; c.fillStyle = '#6f6552'; c.fillText(l, x + 2, h * .54 + 2); c.fillStyle = '#a3977e'; c.fillText(l, x, h * .54); }); }), -5.2, 12.41, 10.4, .63, .06);
  g.mat(L.BRICK, BRICK).box(-3.42, Y.top, -.5, 3.42, 15.25, .055, 'b'); g.box(-1.8, 15.25, -.5, 1.8, 15.85, .055, 'b'); g.mat(L.CAST, 0x9a7a6a).box(-3.46, 15.25, -.54, 3.46, 15.31, .08); g.box(-1.84, 15.85, -.54, 1.84, 15.91, .08, 'b');
  // the gate, and behind it the stairs up to the school floor
  const q = -.28; g.mat(L.VGROOVE, GATE, 90); rect(g, -a, foot, a, 3.84, q); g.mat(L.PAINT, GATE, 90); if (D) for (const s of [-1, 1]) { for (const [x0, x1, y0, y1] of [[.02, .16, foot, 3.84], [a - .14, a, foot, 3.84], [.02, a, foot + .02, foot + .2], [.02, a, 2.6, 2.74], [.02, a, 3.7, 3.88]]) g.box(s > 0 ? x0 : -x1, y0, q, s > 0 ? x1 : -x0, y1, q + .05, 'k'); g.mat(L.STEEL, 0x8a8478).sphere(s * .1, 2.68, q + .09, .045, 8, 6); g.mat(L.PAINT, GATE, 90); }
  if (!D) { g.mat(L.PAINT, 0x5a5346); flat(g, [[-a, 3.84], [a, 3.84], ...arc(a, 3.84).slice(1, -1).reverse()], undefined, q - .02); return; }
  g.mat(L.STUCCO, 0xe9e1cc); for (let i = 0; i < I.length - 1; i++) { const [p, r] = [I[i], I[i + 1]]; g.quad([p[0], p[1], -.32], [p[0], p[1], -7.4], [r[0], r[1], -7.4], [r[0], r[1], -.32], undefined, [.8, .4, .4, .8]); } g.ao = .5; flat(g, [[-a, Y.floor], [a, Y.floor], ...arc(a, Y.floor).slice(1, -1).reverse()], undefined, -7.4); g.ao = .6;
  g.mat(L.PAINT, 0x4d3828); rect(g, -.95, Y.floor, .95, 6.3, -7.37); g.mat(L.WINDOW, 0xd9d2bb); g.glow = 40; for (const s of [-1, 1]) rect(g, s > 0 ? .12 : -.82, 5, s > 0 ? .82 : -.12, 6.15, -7.35); g.glow = 0; g.mat(L.CONC, GREY); for (let i = 0; i < 14; i++) g.box(-a, foot, i < 13 ? -1.2 - i * .28 : -7.4, a, foot + (i + 1) * (Y.floor - foot) / 14, -.92 - i * .28, 'kblr'); g.box(-a, foot - .1, -.95, a, foot + .003, .1, 'kb'); g.ao = 1;
}
export function washington(g, h, D, S, { T, gy, wp, y }) {
  const y0 = gy(WEST, 0), hole = (c, w, y0, y1) => [c - w / 2, y0, c + w / 2, y1], both = (c, w) => [hole(c, w, Y.s1, Y.h1), hole(c, w, Y.s2, Y.h2), hole(c, w * .8, 1.72, 3.42)]; g.push().move(0, y0, 0);
  g.push().move(WEST, 0, 0).rotY(PI / 2); front(g, S, D); steps(g); g.pop();
  for (const s of [1, -1]) { g.push().move(-.05, 0, s * HALF).rotY(s > 0 ? 0 : PI); side(g, DEEP, [-.95, .95].flatMap(c => both(c, 1.4)).concat([-6.6, 6.6].flatMap(c => both(c, .8))), D); g.pop(); }
  g.push().move(WEST - 2 * DEEP, 0, 0).rotY(-PI / 2); side(g, HALF, [-12.6, 0, 12.6].flatMap(c => [-2.9, -.97, .97, 2.9].flatMap(d => both(c + d, 1.35))), D); g.pop();
  // flat roof behind the parapet, the flues of the hot-air furnace, and the tall ventilator that shows over the front
  g.mat(L.TARROOF, 0xffffff).quad([WEST - 2 * DEEP, Y.roof - .5, HALF], [WEST, Y.roof - .5, HALF], [WEST, Y.roof - .5, -HALF], [WEST - 2 * DEEP, Y.roof - .5, -HALF]); g.mat(L.BRICK, BRICK); for (const x of [5.4, -5.2]) for (const z of [-13.5, 13.5]) g.cbox(x, Y.roof - .5, z, 1, 1.5, 1, 'b'); g.push().move(5.5, 0, -2.1).mat(L.STEEL, 0x5a544c).lathe([[.42, 13], [.42, 16], [.52, 16.05], [.7, 16.35], [.7, 16.6], [.3, 17], [.02, 17.05]], 16).pop(); g.pop();
  // walk from Shattuck Avenue
  const X0 = WEST + 3.9, X1 = 71.5, n = 20; g.hard?.([X0, -1.6], [X1, -1.6], [X1, 1.6], [X0, 1.6]); g.mat(L.CONC, 0xe4ddd0); for (let i = 0; i < n; i++) { const a = lerp(X0, X1, i / n), b = lerp(X0, X1, (i + 1) / n); g.quad([a, gy(a, 1.6) + .03, 1.6], [b, gy(b, 1.6) + .03, 1.6], [b, gy(b, -1.6) + .03, -1.6], [a, gy(a, -1.6) + .03, -1.6]); }
  if (!D) { const w = (a) => a.map(q => wp(...q)), up = (p, v) => { const q = w(p), xs = q.map(v => v[0]), zs = q.map(v => v[1]); T.floors.push({ p: q, y: y + y0 + v, b: [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)] }); }; for (const [z0, z1, v] of RUN) up([[WEST, PAV], [WEST + z1, PAV], [WEST + z1, -PAV], [WEST, -PAV]], v); for (const [a, r] of [[[[62, 34], [40, 58], [-24, 62], [-66, 40], [-70, -30], [-46, -50], [30, -52], [60, -30]], 58], [[[36, 14], [24, 34], [-20, 36], [-30, 26], [-32, -26], [-20, -34], [26, -32], [37, -12]], 40]]) T.ground.town.poly(w(a), `rgb(${r},0,0)`); }
  return { P: [BRICK, TERRA, GATE, 0xffffff], st: 'school', base: 0, ridge: 17, solid: [[WEST - 2 * DEEP, -HALF, WEST + .1, HALF]] };
}
/** The front steps: how far each one starts and ends from the wall, and its height. */
const RUN = Array.from({ length: 8 }, (_, i) => [0, 1.35 + i * .36, ARCH.foot * (8 - i) / 8]).reverse();
function steps(g) { g.mat(L.CONC, 0xeae3d4); for (const [z0, z1, v] of RUN) g.box(-PAV, v - ARCH.foot / 8 - (v < .3 ? .6 : .02), .05, PAV, v + .006, z1, 'kb'); }
