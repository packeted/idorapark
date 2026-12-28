// Shattuck Avenue Methodist Episcopal Church, 6302 Shattuck Avenue at 63rd Street: designed by Minnie Jackson, dedicated 12 January 1908, still standing.
// Its size and shape were solved from five pictures together: the San Francisco Call's photograph of the dedication, one of 2007, and three street views of 2008 and 2011.
// The survey of 1911 draws the building twelve metres too deep, so the plan follows the 1950 edition, which agrees with the building; the heights written on that sheet do too.
// The doors and the caps of the tower follow the Methodist church in Bishop, California, which Miss Jackson built the same summer from the mirror image of these plans.
// Metres. e runs east from the tower's face on Shattuck, n north from its face on 63rd Street, heights count from the walk in front.
import { L, SIZE } from './mat.js';
import { win, door, hip } from './houses.js';
import { slab } from './kit.js';
import { lerp } from './util.js';
const PI = Math.PI;
/** The tower's street corner in the frame of the surveyed building. */
const AT = [-18.3, 13.95];
/** Tower: side, width of a corner pier, how far the wall stands back between them, how far the doors do. */
const T0 = { w: 4.86, pier: 1.35, set: .16, deep: .95 }, WT = 2.4, SILL = 1.24, EAVES = .58;
const HALL = { w: .88, e: 16.02, s: .87, n: 15.4, eave: 6.39, ridge: 13.87, x: 8.45, r: [6.79, 9.63] };
const WING = { w: -.34, e: 19.2, s: 15.4, n: 25.9, eave: 4.92, ridge: 9.54, run: 5.73 };
const GABLE = { c: 8.27, w: 3.24, foot: 8, top: 10.98, e: 19 }, ROSE = { y: 6.79, r: 1.31, R: 1.59 };
const PORCH = { c: 16.39, w: .98, top: 5.93, open: .7, spring: .28, rise: 1.04, deep: 2.9 };
const SCHOOL = { w: 20.7, e: 34, s: 15.6, n: 24.4, up: .75, eave: 6.1 };
/** The photograph of 1908 shows a light building, hardly darker than its trim, with dark sashes, on a dark base under a nearly black roof. The colours themselves are guesses. */
const BODY = 0xdfd8c6, TRIM = 0xf5f0e3, DARK = 0x4a4642, EDGE = 0x3a3632, SASH = 0x35382f, OAK = 0x4d3627, P = [BODY, TRIM, 0x4a4338, DARK], BRICK = 0x77564d;

/** Work on a wall from outside. x is then e on the south side, n on the east, -e on the north and -n on the west; z comes toward you. */
export const on = (g, side, at, fn) => { g.push(); side === 'S' ? g.move(0, 0, -at) : side === 'E' ? g.move(at, 0, 0).rotY(PI / 2) : side === 'N' ? g.move(0, 0, -at).rotY(PI) : g.move(at, 0, 0).rotY(-PI / 2); fn(); g.pop(); };
/** A flat piece of wall, corners anticlockwise. Its boards line up with every other piece. */
export const flat = (g, p, ao, z = 0) => { const k = 1 / SIZE[g.lay], i = g.n; p.forEach((q, j) => g.vert(q[0], q[1], z, 0, 0, 1, q[0] * k, q[1] * k, ao ? ao[j] : g.ao)); for (let j = 2; j < p.length; j++) g.face(i, i + j - 1, i + j); };
export const rect = (g, x0, y0, x1, y1, z = 0, ao) => flat(g, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], ao, z);
const white = (g) => g.mat(L.PAINT, TRIM);
/** A pointed arch from its left springing over the top to the right one. */
export const ogive = (cx, y, a, rise, n = 7) => { const R = (a * a + rise * rise) / (2 * a), t = Math.atan2(rise, a - R), l = Array.from({ length: n + 1 }, (_, i) => { const q = PI + (t - PI) * i / n; return [cx - a + R + R * Math.cos(q), y + R * Math.sin(q)]; }); return [...l, ...l.slice(0, -1).reverse().map(p => [2 * cx - p[0], p[1]])]; };
/** The same with straight legs down to y0. */
const lancet = (cx, y0, spring, a, rise, n) => [[cx - a, y0], ...ogive(cx, spring, a, rise, n), [cx + a, y0]];
/** The casing between two outlines, standing out from z0 to z1. */
export const casing = (g, I, O, z0, z1) => { for (let j = 0; j < I.length - 1; j++) { const a = I[j], b = I[j + 1], c = O[j], d = O[j + 1]; g.quad([...c, z1], [...a, z1], [...b, z1], [...d, z1]); g.quad([...c, z0], [...c, z1], [...d, z1], [...d, z0]); g.quad([...a, z1], [...a, z0], [...b, z0], [...b, z1]); } };
/** Glass of any outline: the pane shader wants to know where in the window each corner is. */
export const pane = (g, p, z, seed, lit) => { const X = p.map(q => q[0]), Y = p.map(q => q[1]), x0 = Math.min(...X), y0 = Math.min(...Y), w = Math.max(...X) - x0, h = Math.max(...Y) - y0, i = g.n; g.mat(L.WINDOW, 0x6a6a60); g.glow = lit; g.seed = seed; for (const q of p) g.vert(q[0], q[1], z, 0, 0, 1, (q[0] - x0) / w, (q[1] - y0) / h * .5); for (let j = 2; j < p.length; j++) g.face(i, i + j - 1, i + j); g.glow = 0; };

/** Brick base, white board on top of it, boards above. */
function wall(g, x0, x1, top, D, ends = [0, 0]) {
  g.mat(L.BRICK, BRICK); rect(g, x0 - .05 * ends[0], -1.3, x1 + .05 * ends[1], WT - .1, .05, [.7, .7, 1, 1]); g.mat(L.CLAP, BODY); rect(g, x0, WT, x1, top, 0, [1, 1, .72, .72]);
  white(g).box(x0 - .12 * ends[0], WT - .12, 0, x1 + .12 * ends[1], WT + .02, .12, 'k'); if (D) g.box(x0 - .07 * ends[0], WT + .02, 0, x1 + .07 * ends[1], WT + .07, .05, 'kb');
}
/** A fluted corner board with its foot and cap, from the water table up. */
function strip(g, x0, x1, y0, y1, D, z0 = 0, skip = '') {
  white(g).box(x0, y0, z0, x1, y1, .05, 'kbt' + skip); if (!D) return; const n = Math.round((x1 - x0) / .062), w = (x1 - x0) / n;
  for (let i = 0; i < n; i++) g.box(x0 + w * (i + .18), y0 + .34, .05, x0 + w * (i + .82), y1 - .34, .064, 'kbt'); g.box(x0 - .02, y0, z0, x1 + .02, y0 + .26, .085, 'kb'); g.box(x0 - .01, y0 + .26, z0, x1 + .01, y0 + .30, .07, 'kb'); g.box(x0 - .015, y1 - .30, z0, x1 + .015, y1, .08, 'kt');
}
/** Boxed eave on a wall: gutter, face, soffit, and blocks under it. */
function eave(g, x0, x1, H, D, e = [1, 1]) {
  const a = x0 - EAVES * e[0], b = x1 + EAVES * e[1], O = EAVES; white(g).box(a, H - .2, O - .05, b, H, O, 'k'); g.box(a, H - .11, O, b, H + .02, O + .08, 'k'); g.ao = .62; g.quad([a, H - .2, 0], [b, H - .2, 0], [b, H - .2, O - .05], [a, H - .2, O - .05]); g.ao = 1; g.box(x0, H - .52, 0, x1, H - .2, .04, 'kt');
  if (D) { g.ao = .8; const n = Math.max(1, Math.round((x1 - x0) / .21)); for (let i = 0; i < n; i++) { const x = lerp(x0, x1, (i + .5) / n); g.box(x - .055, H - .37, .04, x + .055, H - .2, .17, 'kt'); } g.ao = 1; }
}
/** A hipped roof that flattens toward its eaves. E: eave corners, R: ridge above each, both from the south-west round by the east.
 *  gap: [n0, n1, e]: the western eave stops between n0 and n1 as far in as e, where a gable stands flush with the wall. */
function bell(g, E, R, y0, y1, D, gap) {
  const T = [0, .05, .12, 1], F = [0, .028, .082, 1]; if (gap) { const t = (gap[2] - E[0][0]) / (R[0][0] - E[0][0]); T.splice(2, 0, t); F.splice(2, 0, lerp(.028, .082, (t - .05) / .07)); } const N = T.length - 1, V = (i, k) => { const a = E[i % 4], b = R[i % 4]; return [lerp(a[0], b[0], T[k]), lerp(y0, y1, F[k]), -lerp(a[1], b[1], T[k])]; };
  for (let i = 0; i < 4; i++) { let run = 0; g.mat(L.ROOF, DARK); for (let k = 0; k < N; k++) { const a = V(i, k), b = V(i + 1, k), c = V(i + 1, k + 1), d = V(i, k + 1); g.vo = run / SIZE[L.ROOF]; if (Math.hypot(c[0] - d[0], c[2] - d[2]) < .05) g.tri(a, b, c); else if (gap && i === 3 && k < 2) { const cut = (p, q, n) => { const t = (-n - p[2]) / (q[2] - p[2]); return p.map((v, j) => lerp(v, q[j], t)); }; g.quad(a, cut(a, b, gap[1]), cut(d, c, gap[1]), d); g.quad(cut(a, b, gap[0]), b, c, cut(d, c, gap[0])); } else g.quad(a, b, c, d); run += Math.hypot(...[0, 1, 2].map(j => (c[j] + d[j] - a[j] - b[j]) / 2)); } g.vo = 0; }
  if (!D) return; g.mat(L.PAINT, EDGE); const up = (p) => [p[0], p[1] + .02, p[2]]; for (let i = 0; i < 4; i++) for (let k = 0; k < N; k++) g.beam(up(V(i, k)), up(V(i, k + 1)), .17, .035, [0, 1, 0], false); g.beam(up(V(0, N)), up(V(2, N)), .2, .045);
}

// ---- windows ----------------------------------------------------------------------------------------
/** The iris glass: put in after boys with stones broke the first windows in June 1910, and still there. From the street by day it is mostly dark. */
const IRIS = (c, w, h) => {
  const X = (u) => u * w, Y = (v) => (1 - v) * h, line = (p, col, t) => { c.strokeStyle = col; c.lineWidth = t; c.lineJoin = c.lineCap = 'round'; c.beginPath(); p.forEach((q, i) => i ? c.lineTo(X(q[0]), Y(q[1])) : c.moveTo(X(q[0]), Y(q[1]))); c.stroke(); };
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#33474a'); g.addColorStop(.6, '#2c3b34'); g.addColorStop(1, '#3a3a26'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(150,170,160,.10)'; for (let i = 0; i < 9; i++) c.fillRect(X(.08 + (i % 3) * .3), Y(.95 - i * .1), X(.24), h * .06);
  for (const s of [-1, 1]) { const m = (u) => .5 + s * u; line([[m(.06), .10], [m(.13), .34], [m(.27), .56], [m(.27), .72]], '#5d8a5a', w * .055); line([[m(.02), .10], [m(.05), .40], [m(.10), .62]], '#4a7350', w * .05); line([[m(.18), .12], [m(.36), .30], [m(.38), .52]], '#557d4c', w * .05); }
  const flower = (x, y, r) => { for (let i = 0; i < 6; i++) { const a = i * PI / 3 + .5; c.fillStyle = i % 2 ? '#a9cfe0' : '#6d9fc4'; c.beginPath(); c.ellipse(X(x) + Math.cos(a) * r * .55, Y(y) + Math.sin(a) * r * .55, r * .55, r * .27, a, 0, 7); c.fill(); } c.fillStyle = '#e8dcae'; c.beginPath(); c.arc(X(x), Y(y), r * .2, 0, 7); c.fill(); }; flower(.24, .80, w * .21); flower(.76, .80, w * .21); flower(.5, .69, w * .17);
  c.fillStyle = '#b48e42'; c.beginPath(); c.ellipse(X(.5), Y(.06), w * .37, h * .085, 0, PI, 0); c.fill(); c.fillStyle = '#7d6330'; for (let i = 1; i < 6; i++) { const a = PI + PI * i / 6; line([[.5, .06], [.5 + Math.cos(a) * .35, .06 - Math.sin(a) * .08]], '#4a3c1e', w * .018); }
  line([[.02, .01], [.98, .01], [.98, .99], [.02, .99], [.02, .01]], '#171a1b', w * .05); line([[.5, .14], [.5, .60]], '#171a1b', w * .018); for (const y of [.33, .62]) line([[0, y], [1, y]], '#171a1b', w * .014); shade(c, w, h);
};
/** By day a leaded window is dark from outside; its light comes from within, at night. */
const shade = (c, w, h) => { c.fillStyle = 'rgba(15,20,24,.42)'; c.fillRect(0, 0, w, h); };
const BUD = (c, w, h) => { c.fillStyle = '#2b3b3f'; c.fillRect(0, 0, w, h); const r = h * .36; for (let i = 0; i < 6; i++) { const a = i * PI / 3 + PI / 6; c.fillStyle = i % 2 ? '#b3d4e2' : '#6d9fc4'; c.beginPath(); c.ellipse(w / 2 + Math.cos(a) * r * .5, h / 2 + Math.sin(a) * r * .5, r * .52, r * .25, a, 0, 7); c.fill(); } c.fillStyle = '#efe6c0'; c.beginPath(); c.arc(w / 2, h / 2, r * .2, 0, 7); c.fill(); c.strokeStyle = '#171a1b'; c.lineWidth = w * .05; c.strokeRect(0, 0, w, h); c.lineWidth = w * .018; c.beginPath(); c.moveTo(0, h / 2); c.lineTo(w / 2 - r, h / 2); c.moveTo(w / 2 + r, h / 2); c.lineTo(w, h / 2); c.stroke(); shade(c, w, h); };
/** The rose: a round light in the middle and eight more about it, each with a pink flower. */
const ROSES = (c, w) => {
  const R = w / 2, disc = (x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }, ring = (x, y, r, t, col) => { c.strokeStyle = col; c.lineWidth = t; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); }; disc(R, R, R, '#5d7076');
  c.strokeStyle = '#1b1f20'; c.lineWidth = R * .02; for (let i = 0; i < 16; i++) { const a = (i + .5) * PI / 8; c.beginPath(); c.moveTo(R + Math.cos(a) * R * .4, R + Math.sin(a) * R * .4); c.lineTo(R + Math.cos(a) * R, R + Math.sin(a) * R); c.stroke(); } ring(R, R, R * .93, R * .025, '#1b1f20');
  for (let i = 0; i < 8; i++) { const a = i * PI / 4, x = R + Math.cos(a) * R * .66, y = R + Math.sin(a) * R * .66, r = R * .225; disc(x, y, r * 1.14, '#c9ccc2'); disc(x, y, r, '#26332c'); for (let k = 0; k < 5; k++) { const b = a + k * PI * .4; c.fillStyle = '#4c7050'; c.beginPath(); c.ellipse(x + Math.cos(b + .6) * r * .62, y + Math.sin(b + .6) * r * .62, r * .26, r * .12, b + .6, 0, 7); c.fill(); disc(x + Math.cos(b) * r * .3, y + Math.sin(b) * r * .3, r * .22, k % 2 ? '#c593b4' : '#a8739c'); } disc(x, y, r * .13, '#e6d9a4'); ring(x, y, r, R * .018, '#16191a'); }
  disc(R, R, R * .39, '#c9ccc2'); disc(R, R, R * .345, '#38402a'); c.strokeStyle = '#a98d45'; c.lineWidth = R * .07; for (const a of [0, PI / 2]) { c.beginPath(); c.moveTo(R - Math.cos(a) * R * .24, R - Math.sin(a) * R * .24); c.lineTo(R + Math.cos(a) * R * .24, R + Math.sin(a) * R * .24); c.stroke(); } disc(R, R, R * .1, '#d3bd74'); ring(R, R, R * .345, R * .018, '#16191a'); ring(R, R, R * .985, R * .03, '#16191a'); disc(R, R, R, 'rgba(15,20,24,.38)');
};
/** Two or three tall windows side by side, each with a small light over a tall one. They stand on the water table; top is the head of the casing. */
function lights(g, S, D, cx, n, top) {
  const w = n * .9 + .3, x0 = cx - w / 2, x1 = cx + w / 2, y0 = WT + .06, at = Array.from({ length: n }, (_, i) => cx + (i - (n - 1) / 2) * .9), A = [y0 + .17, top - .84], B = [top - .58, top - .18]; white(g); if (!D) rect(g, x0, y0, x1, top, .012);
  if (S) { const a = S.art('iris', 132, 300, IRIS), b = S.art('irisbud', 132, 88, BUD); for (const x of at) { S.on(g, a, x - .315, A[0] - .02, .63, A[1] - A[0] + .04, .05, 1.15); S.on(g, b, x - .315, B[0] - .02, .63, B[1] - B[0] + .04, .05, 1.15); } } if (!D) { g.mat(L.PAINT, SASH, 90); for (const x of at) rect(g, x - .375, y0 + .05, x + .375, top - .1, .028); return; }
  g.box(x0, y0, 0, x0 + .225, top, .1, 'kb'); g.box(x1 - .225, y0, 0, x1, top, .1, 'kb'); g.box(x0, top - .1, 0, x1, top + .02, .12, 'k'); g.box(x0 - .05, top + .02, 0, x1 + .05, top + .07, .17, 'k'); g.box(x0 - .04, y0 - .02, 0, x1 + .04, y0 + .05, .16, 'k'); for (let i = 1; i < n; i++) { const x = (at[i - 1] + at[i]) / 2; g.box(x - .075, y0, 0, x + .075, top - .1, .1, 'kbt'); }
  g.mat(L.PAINT, SASH, 90); for (const x of at) { for (const s of [-1, 1]) g.box(x + (s < 0 ? -.375 : .3), y0 + .05, 0, x + (s < 0 ? -.3 : .375), top - .1, .072, 'kbt'); for (const [a, b, z] of [[y0 + .05, A[0], .072], [A[1], A[1] + .08, .072], [A[1] + .08, B[0] - .07, .09], [B[0] - .07, B[0], .072], [B[1], top - .1, .072]]) g.box(x - (z > .08 ? .375 : .3), a, 0, x + (z > .08 ? .375 : .3), b, z, 'klr'); }
}
/** One of the narrow pointed windows in the tower, hung in two sashes. */
function slit(g, cx, D) {
  const y0 = 5.4, sp = 6.36, I = lancet(cx, y0, sp, .26, .54, 5), O = lancet(cx, y0, sp, .41, .68, 5); white(g); if (!D) flat(g, O.slice().reverse(), undefined, .02); pane(g, I.slice().reverse(), .03, (cx * 60) & 255, 120); white(g); if (D) { casing(g, I, O, 0, .08); g.mat(L.PAINT, SASH, 90); const J = lancet(cx, y0, sp, .2, .44, 5); casing(g, J, I, .03, .055); g.box(cx - .26, 6.02, .03, cx + .26, 6.09, .06, 'klr'); g.box(cx - .26, y0, .03, cx + .26, y0 + .07, .055, 'klr'); } white(g); g.box(cx - .45, y0 - .12, 0, cx + .45, y0, .13, 'k');
}

// ---- the tower --------------------------------------------------------------------------------------
/** A pair of arched doors at the back of a recess, up seven steps: two broad ones with their corners cut off, the rest between the piers. */
function entry(g, D) {
  const { w: W, pier: B, set, deep } = T0, z = .05 - deep, x0 = B, x1 = W - B, cx = W / 2, r = SILL / 7, H = 4.1;
  g.mat(L.BRICK, BRICK); g.quad([x0, -.6, .05], [x0, -.6, z], [x0, WT - .1, z], [x0, WT - .1, .05]); g.quad([x1, -.6, z], [x1, -.6, .05], [x1, WT - .1, .05], [x1, WT - .1, z]); g.mat(L.VGROOVE, BODY); g.ao = .72; g.quad([x0, WT - .1, -set], [x0, WT - .1, z], [x0, H, z], [x0, H, -set]); g.quad([x1, WT - .1, z], [x1, WT - .1, -set], [x1, H, -set], [x1, H, z]);
  g.ao = .55; g.quad([x0, H, z], [x1, H, z], [x1, H, 0], [x0, H, 0]); g.ao = .5; rect(g, x0, SILL, x1, H, z); g.ao = 1; white(g); for (const [a, s] of [[x0, 0], [x1, 1]]) g.box(s ? a - .05 : a, WT - .12, z, s ? a : a + .05, WT + .02, .1, 'k');
  g.box(x0 - .02, 4.02, -set - .2, x1 + .02, 4.29, .07); g.box(x0 - .05, 4.24, -set - .2, x1 + .05, 4.31, .13); // the ledge over the opening
  const I = lancet(cx, SILL, WT, .81, 1.5, 9), O = lancet(cx, SILL, WT, .94, 1.66, 9); casing(g, I, O, z, z + .13);
  g.mat(L.VGROOVE, OAK, 150); g.ao = .8; flat(g, I.slice().reverse(), undefined, z + .03); g.ao = 1; g.mat(L.PAINT, OAK, 150); const q = z + .03; g.box(cx - .035, SILL, q, cx + .035, 3.86, q + .03, 'kb');
  if (D) { const J = lancet(cx, SILL, WT, .73, 1.38, 9); casing(g, J, I, q, q + .025); for (const y of [SILL + .16, 2.05]) for (const s of [-1, 1]) g.box(cx + (s > 0 ? .035 : -.73), y, q, cx + (s > 0 ? .73 : -.035), y + .15, q + .018, 'k'); g.mat(L.STEEL, 0x3b3833); g.box(cx + .06, 2.06, q + .018, cx + .13, 2.32, q + .035, 'k'); g.sphere(cx + .095, 2.2, q + .075, .032, 8, 6); }
  g.mat(L.CONC, 0xe2dccf); const cut = (a, b, c, k) => [[a, .0], [a, -c + k], [a + k, -c], [b - k, -c], [b, -c + k], [b, .0]].map(p => [p[0], -p[1]]); g.prism(cut(x0 - .5, x1 + .5, .72, .34), -.5, r); g.prism(cut(x0 - .22, x1 + .22, .4, .22), 0, 2 * r); for (let i = 3; i < 8; i++) { const a = .1 - (i - 3) * .25; g.box(x0, (i - 1) * r - .02, i < 7 ? a - .3 : z - .1, x1, i * r, a, 'kblr'); }
}
function tower(g, D) {
  const { w: W, pier: B, set } = T0, TOP = 11.55, w = .38;
  for (let s = 0; s < 4; s++) {
    const street = s === 0 || s === 3; g.push().move(W / 2, 0, -W / 2).rotY(s * PI / 2).move(-W / 2, 0, W / 2); g.mat(L.BRICK, BRICK);
    for (const [a, b] of street ? [[-.05, B], [W - B, W + .05]] : [[-.05, W + .05]]) { g.mat(L.BRICK, BRICK); rect(g, a, -1.3, b, WT - .1, .05, [.7, .7, 1, 1]); white(g).box(a - .07 * (a < 0), WT - .12, -.1, b + .07 * (b > W), WT + .02, .12, 'k'); }
    g.mat(L.CLAP, BODY); for (const a of [0, W - B]) rect(g, a, WT, a + B, TOP); rect(g, B, street ? 4.29 : 4, W - B, 10.45, -set, [.9, .9, .8, .8]);
    for (const [a, b, z] of [[-.05, w, 0], [B - w, B, -set], [W - B, W - B + w, -set], [W - w, W + .05, 0]]) strip(g, a, b, WT, TOP, D, z); g.push().move(0, 0, -set);
    white(g).box(B, 8.86, 0, W - B, 8.99, .07, 'klr'); if (street) { slit(g, W / 2 - .65, D); slit(g, W / 2 + .65, D); }
    // upright boards with pointed ends under the eave
    g.mat(L.PAINT, BODY); g.ao = .7; const n = 18, k = (W - 2 * B) / n; if (D) { for (let i = 0; i < n; i++) { const x = B + i * k, m = i % 2 ? .035 : .045; flat(g, [[x + .004, 9.52], [x + k / 2, 9.43], [x + k - .004, 9.52], [x + k - .004, 10.45], [x + .004, 10.45]], undefined, m); } } else rect(g, B, 9.46, W - B, 10.45, .04); g.ao = 1; g.pop();
    // the roof comes down between the piers to an eave of its own
    white(g); if (D) { g.ao = .75; for (let i = 0, n = 11; i < n; i++) { const x = lerp(B, W - B, (i + .5) / n); g.box(x - .045, 10.3, -set + .05, x + .045, 10.46, .1, 'kt'); } g.ao = 1; } g.box(B - .06, 10.45, -set, W - B + .06, 10.56, .17, 'k'); g.box(B - .08, 10.56, -set, W - B + .08, 10.68, .26, 'k'); g.mat(L.PAINT, EDGE); g.box(B - .1, 10.68, -set, W - B + .1, 10.82, .36, 'k'); g.mat(L.ROOF, DARK); const c = [[.36, 10.8], [-.3, 11.0], [-.62, 11.25], [-.76, 11.62]]; for (let i = 0; i < 3; i++) g.quad([B, c[i][1], c[i][0]], [W - B, c[i][1], c[i][0]], [W - B, c[i + 1][1], c[i + 1][0]], [B, c[i + 1][1], c[i + 1][0]]); g.pop();
  }
  for (const a of [0, W - B]) for (const b of [0, W - B]) { g.mat(L.CLAP, BODY).box(a ? a + .012 : a, 10.4, b ? -b - B : -b - B + .012, a ? a + B : a + B - .012, TOP, b ? -b - .012 : -b, 'bt' + (a ? 'r' : 'l') + (b ? 'k' : 'f')); /* its inner faces just behind the corner boards' edges */ white(g); for (const [y0, y1, o] of [[TOP, 11.67, .07], [11.67, 11.83, .12], [11.83, 11.95, .17]]) g.box(a - o, y0, -b - B - o, a + B + o, y1, -b + o); const o = .13, y = 11.95, m = [a + B / 2, 12.3, -b - B / 2]; g.mat(L.ROOF, DARK); for (const [p, q] of [[[-1, 1], [1, 1]], [[1, 1], [1, -1]], [[1, -1], [-1, -1]], [[-1, -1], [-1, 1]]]) { const k = B / 2 + o; g.tri([m[0] + p[0] * k, y, m[2] + p[1] * k], [m[0] + q[0] * k, y, m[2] + q[1] * k], m); } }
  // the spire: four-sided and cut off flat
  g.push().move(W / 2, 0, -W / 2); const S = [[1.78, 11.0], [.27, 16.8]]; g.mat(L.ROOF, DARK); for (let s = 0; s < 4; s++) { g.push().rotY(s * PI / 2); const [[a, y0], [b, y1]] = S; g.quad([-a, y0, a], [a, y0, a], [b, y1, b], [-b, y1, b]); g.pop(); }
  g.mat(L.PAINT, EDGE); g.box(-.31, 16.74, -.31, .31, 16.88, .31); if (D) for (const [p, q] of [[-1, 1], [1, 1], [1, -1], [-1, -1]]) g.beam([p * 1.54, 11.94, q * 1.54], [p * .28, 16.76, q * .28], .13, .04, [0, 1, 0], false); g.pop();
}

// ---- hall, wing, Sunday school ----------------------------------------------------------------------
/** A cross gable, on the frame of its wall. c: its middle, back: how far its roof runs in, side: how deep its side walls are. */
function gable(g, D, c, back, side, s0 = 0) { // s0: how far from the front the walls already stand
  const { w, foot, top } = GABLE, f = .28, k = (top - foot) / w; g.mat(L.CLAP, BODY); flat(g, [[c - w, WT], [c + w, WT], [c + w, foot], [c, top], [c - w, foot]]); g.quad([c + w, 4.5, -s0], [c + w, 4.5, -side], [c + w, foot, -side], [c + w, foot, -s0]); g.quad([c - w, 4.5, -side], [c - w, 4.5, -s0], [c - w, foot, -s0], [c - w, foot, -side]);
  const X = w + .12, y0 = foot - .12 * k + .05, y1 = top + .05; g.mat(L.ROOF, DARK); g.quad([c + X, y0, f], [c + X, y0, -back], [c, y1, -back], [c, y1, f]); g.quad([c - X, y0, -back], [c - X, y0, f], [c, y1, f], [c, y1, -back]); white(g); g.ao = .6; g.quad([c + X, y0 - .06, 0], [c + X, y0 - .06, f], [c, y1 - .06, f], [c, y1 - .06, 0]); g.quad([c - X, y0 - .06, f], [c - X, y0 - .06, 0], [c, y1 - .06, 0], [c, y1 - .06, f]); g.ao = 1;
  for (const s of [-1, 1]) { const a = [c + s * X, y0], b = [c, y1], mid = (d, z) => [[a[0], a[1] - d, z], [b[0], b[1] - d, z]]; g.beam(...mid(.2, .06), .27, .1, [0, 0, 1], false); g.beam(...mid(.02, f), .12, .06, [0, 0, 1], false); const x = c + s * w; g.box(x - (s > 0 ? .27 : .02), HALL.eave - .52, 0, x + (s > 0 ? .02 : .27), foot + .06, .075, 'kb'); if (D) g.box(x - (s > 0 ? .1 : .2), foot - .13, 0, x + (s > 0 ? .2 : .1), foot + .02, f + .03, 'k'); }
}
function rose(g, S, D, x) { const { y, r, R } = ROSE; if (S) S.on(g, S.art('rose', 540, 540, ROSES), x - r, y - r, 2 * r, 2 * r, .055, 1.25); g.push().move(x, y, 0).rotX(PI / 2); white(g).lathe(D ? [[R, 0], [R, .08], [R - .09, .1], [R - .13, .14], [R - .22, .14], [r, .09], [r, .02]] : [[R, 0], [R, .1], [r, .1], [r, .02]], D ? 56 : 24, true); g.pop(); }
function hall(g, S, D) {
  const H = HALL, c = GABLE.c, w = GABLE.w; on(g, 'W', H.w, () => { wall(g, -H.n, -c - w, H.eave, D); wall(g, -c - w, -c + w, WT, D); wall(g, -c + w, -4, H.eave, D); gable(g, D, -c, 6.5, 2.6); eave(g, -H.n, -c - w, H.eave, D, [1, 0]); eave(g, -c + w, -T0.w, H.eave, D, [0, 0]); lights(g, S, D, -13.46, 2, 4.83); lights(g, S, D, -8.37, 3, 4.83); rose(g, S, D, -c); white(g).box(-H.n, WING.eave, 0, -H.n + .3, H.eave - .5, .05, 'kbt'); });
  on(g, 'S', H.s, () => { wall(g, 4, H.e, H.eave, D, [0, 1]); eave(g, T0.w, H.e, H.eave, D, [0, 1]); lights(g, S, D, 8.43, 3, 4.83); lights(g, S, D, 13.11, 2, 4.83); strip(g, H.e - .3, H.e, WT, H.eave - .52, D); });
  on(g, 'E', H.e, () => { wall(g, H.s, H.n, H.eave, D, [1, 0]); eave(g, H.s, c - w, H.eave, D, [1, 0]); eave(g, c + w, H.n, H.eave, D, [0, 1]); strip(g, H.s, H.s + .3, WT, H.eave - .52, D); });
  on(g, 'N', H.n, () => { g.mat(L.CLAP, BODY); rect(g, -H.e, 4.5, -H.w, H.eave); eave(g, -H.e, -H.w, H.eave, D); });
  const o = EAVES + .06; bell(g, [[H.w - o, H.s - o], [H.e + o, H.s - o], [H.e + o, H.n + o], [H.w - o, H.n + o]], [[H.x, H.r[0]], [H.x, H.r[0]], [H.x, H.r[1]], [H.x, H.r[1]]], H.eave, H.ridge, D, [c - w, c + w, H.w]);
  // the matching gable at the back, over the shallow bay behind the pulpit
  on(g, 'E', GABLE.e, () => { wall(g, c - w, c + w, WT, D, [1, 1]); gable(g, D, c, 9, 5, GABLE.e - H.e); }); on(g, 'S', c - w, () => wall(g, H.e, GABLE.e, GABLE.foot, D)); on(g, 'N', c + w, () => wall(g, -GABLE.e, -H.e, GABLE.foot, D));
}
/** The low wing on the north, its side porch, and the roofs that join it to the hall. */
function wing(g, S, D) {
  const W = WING, { c, w, top, open: a, spring, rise, deep } = PORCH, H = W.eave - .2, foot = W.eave - .02, o = EAVES + .06;
  on(g, 'W', W.w, () => {
    wall(g, -W.n, -c - w, H, D, [1, 0]); for (const [p, q] of [[-c - w, -c - a], [-c + a, -W.s + .05]]) { g.mat(L.BRICK, BRICK); rect(g, p, -1.3, q, WT - .1, .05, [.7, .7, 1, 1]); white(g).box(p, WT - .12, 0, q, WT + .02, .12, 'k'); }
    const I = lancet(-c, WT, WT + spring, a, rise, 8), O = lancet(-c, WT, WT + spring, a + .14, rise + .17, 8); g.push().move(-c - w, 0, 0); slab(g, [[0, foot], [w, top], [2 * w, foot]], 2 * w, WT, { t: .14, m: [L.CLAP, BODY], me: [L.PAINT, TRIM], doors: [I.map(p => [p[0] + c + w, p[1]])] }); g.pop(); white(g); casing(g, I, O, -.02, .09);
    for (const s of [-1, 1]) { const x = -c + s * (w + .1), y = foot - .06; g.beam([x, y - .1, .06], [-c, top - .06, .06], .2, .1, [0, 0, 1], false); g.mat(L.ROOF, DARK); const [z0, z1] = [.24, -1.6], p = [[x, y + .04, s > 0 ? z0 : z1], [x, y + .04, s > 0 ? z1 : z0], [-c, top + .08, s > 0 ? z1 : z0], [-c, top + .08, s > 0 ? z0 : z1]]; g.quad(...p); white(g); g.beam([x, y - .01, z0], [-c, top + .03, z0], .1, .06, [0, 0, 1], false); }
    eave(g, -W.n, -c - w, W.eave, D, [1, 0]); eave(g, -c + w, -W.s, W.eave, D, [0, 1]); lights(g, S, D, -22.49, 3, 4.53); lights(g, S, D, -18.54, 2, 4.53); strip(g, -W.n - .05, -W.n + .3, WT, H - .32, D); strip(g, -W.s - .24, -W.s + .05, WT, H - .32, D);
    // inside the porch: up to a door in the back wall
    const l = -c - a, r = -c + a, n = 7, h = SILL / n; g.mat(L.BRICK, BRICK); g.ao = .7; g.quad([l, -.6, .05], [l, -.6, -deep], [l, WT, -deep], [l, WT, .05]); g.quad([r, -.6, -deep], [r, -.6, .05], [r, WT, .05], [r, WT, -deep]); g.mat(L.VGROOVE, BODY); g.ao = .6; g.quad([l, WT, -.14], [l, WT, -deep], [l, 4, -deep], [l, 4, -.14]); g.quad([r, WT, -deep], [r, WT, -.14], [r, 4, -.14], [r, 4, -deep]); rect(g, l, SILL - .1, r, 4, -deep); g.ao = .5; g.quad([l, 4, -deep], [r, 4, -deep], [r, 4, 0], [l, 4, 0]); g.ao = 1;
    g.push().move(0, 0, -deep); door(g, -c, SILL, [BODY, TRIM, OAK, DARK], D, { w: .92, h: 2.1, transom: .3 }); g.pop(); g.mat(L.CONC, 0xe2dccf); for (let i = 0; i < n; i++) { const z = -.02 - i * .27; g.box(l, i * h - .05, i < n - 1 ? z - .32 : -deep, r, (i + 1) * h, z, 'kblr'); }
  });
  on(g, 'S', W.s, () => { wall(g, W.w, HALL.w, H, D, [1, 0]); eave(g, W.w, HALL.w, W.eave, D, [1, 0]); strip(g, W.w - .05, W.w + .24, WT, H - .32, D); wall(g, HALL.e, W.e, H, D, [0, 1]); eave(g, HALL.e, W.e, W.eave, D, [0, 1]); });
  on(g, 'N', W.n, () => { wall(g, -W.e, -W.w, H, D, [1, 1]); eave(g, -W.e, -W.w, W.eave, D); for (const e of [2.6, 7, 11.4, 15.8]) lights(g, S, D, -e, 2, 4.53); strip(g, -W.e, -W.e + .3, WT, H - .32, D); strip(g, -W.w - .3, -W.w + .05, WT, H - .32, D); });
  on(g, 'E', W.e, () => { wall(g, W.s, W.n, H, D, [1, 1]); eave(g, W.s, W.n, W.eave, D); for (const n of [17.6, 23.9]) win(g, n, 2.75, .9, 1.5, P, D, { lit: 60 }); });
  const m = (W.s + W.n) / 2, r0 = [W.w + W.run, m], r1 = [W.e - W.run, m]; bell(g, [[W.w - o, W.s - o], [W.e + o, W.s - o], [W.e + o, W.n + o], [W.w - o, W.n + o]], [r0, r1, r1, r0], W.eave, W.ridge, D);
  const x = HALL.x, y = W.ridge - .04; g.mat(L.ROOF, DARK); g.quad([x + 4.4, y - 3.9, -12], [x + 4.4, y - 3.9, -m], [x, y, -m], [x, y, -12]); g.quad([x - 4.4, y - 3.9, -m], [x - 4.4, y - 3.9, -12], [x, y, -12], [x, y, -m]); // a saddle between the two ridges
  // small gabled vent on the north slope, a brick chimney in the angle, and the stovepipe the photograph shows over the porch (the survey: heat, stoves)
  g.push().move(4.6, 7.1, -23.5).rotY(PI); g.mat(L.CLAP, BODY).box(-.4, -.6, -1.4, .4, .5, 0, 'bkt'); g.tri([-.4, .5, 0], [.4, .5, 0], [0, .86, 0]); g.mat(L.PAINT, 0x3a352f); rect(g, -.24, .02, .24, .42, .01); g.mat(L.ROOF, DARK); g.quad([.5, .44, .12], [.5, .44, -1.5], [0, .92, -1.5], [0, .92, .12]); g.quad([-.5, .44, -1.5], [-.5, .44, .12], [0, .92, .12], [0, .92, -1.5]); g.pop();
  g.mat(L.BRICK, 0xc9ab9c).cbox(11.3, 5, -15.3, .78, 6.6, .6, 'bt'); g.box(10.84, 11.5, -15.67, 11.76, 11.66, -14.93); g.mat(L.PAINT, 0x1d1815).cbox(11.3, 11.66, -15.3, .4, .01, .3, 'b'); g.mat(L.STEEL, 0xc4c6c0).rod([1, 6.1, -17.5], [1, 8.4, -17.5], .075, .075, 10); g.push().move(1, 8.4, -17.5).lathe([[.02, .06], [.16, .06], [.02, .17]], 10, true).pop();
  if (D) { g.mat(L.STEEL, 0xb8b2a4); for (const [X, Z, h] of [[HALL.w - .07, -11.75, HALL.eave], [HALL.w - .07, -15.2, W.eave]]) { g.rod([X, 0, Z], [X, h - .55, Z], .045, .045, 8, false); g.rod([X, h - .55, Z], [X - .52, h - .12, Z], .045, .045, 8, false); } }
}
/** The Sunday school stands by itself behind, joined by a passage. The survey gives its two floors and twenty feet to the eaves; the rest is a guess. */
function school(g, D) {
  const { w, e, s, n, up, eave: h } = SCHOOL; g.push().move(0, up, 0); for (const [side, at, a, b] of [['S', s, w, e], ['E', e, s, n], ['N', n, -e, -w], ['W', w, -n, -s]]) on(g, side, at, () => {
    const l = b - a; g.mat(L.BRICK, BRICK); rect(g, a, -1.6, b, .55, .03, [.7, .7, 1, 1]); g.mat(L.CLAP, BODY); rect(g, a, .55, b, h, 0, [1, 1, .75, .75]); white(g); g.box(a - .06, .5, 0, b + .06, .64, .07, 'k'); g.box(a - .03, 3.42, 0, b + .03, 3.6, .05, 'k'); g.box(a - .03, h - .3, 0, b + .03, h, .05, 'k'); if (D) for (const x of [a, b - .15]) g.box(x - .03, .64, 0, x + .18, h - .3, .04, 'k');
    const m = side === 'S' ? 5 : side === 'N' ? 5 : 3; for (let i = 0; i < m; i++) for (const y of [1.3, 4.15]) { const x = lerp(a, b, (i + .5) / m); if (side === 'S' && i === 2 && y < 2) { door(g, x, .55, [BODY, TRIM, OAK, DARK], D, { w: 1.5, h: 2.15, transom: .4 }); continue; } if (side === 'W' && i === 1 && y < 2) continue; win(g, x, y, 1, 1.75, P, D, { mun: 2, lit: 70 }); }
  }); hip(g, w, -n, e, -s, h, .52, .5, P, D); g.mat(L.CONC, 0xe2dccf); for (let i = 0; i < 3; i++) g.box((w + e) / 2 - 1.1, -.6, -s, (w + e) / 2 + 1.1, .18 * (3 - i), -s + .3 * (i + 1), 'kb'); g.pop();
  g.mat(L.CLAP, BODY).box(WING.e - .1, -1, -21.8, w + .1, 3.7, -19.6, 'lrbt'); g.mat(L.TARROOF, 0xffffff).box(WING.e, 3.7, -21.95, w, 3.82, -19.45, 'b');
  g.mat(L.CORR, 0xc8c4ba).box(HALL.e, -1, -15.4, 18.2, 2.5, -11.6, 'lb'); // the little iron-clad room in the light court
}

export function church(g, h, D, S, { T, gy, wp, y }) {
  const W = (e, n) => wp(AT[0] + e, AT[1] - n), y0 = gy(AT[0], AT[1] - 8); g.push().move(AT[0], y0, AT[1]); tower(g, D); g.push(); on(g, 'S', 0, () => entry(g, D)); g.push().move(0, 0, -T0.w); on(g, 'W', 0, () => entry(g, D)); g.pop(); g.pop(); hall(g, S, D); wing(g, S, D); school(g, D); g.pop(); if (!D) grounds(T, W, y + y0);
  const r = (e0, n0, e1, n1) => [AT[0] + e0, AT[1] - n1, AT[0] + e1, AT[1] - n0], { w: t, pier: b, deep } = T0, d = deep - .05, H = HALL, N = WING, p = PORCH, I = p.c + p.open;
  return { P, st: 'church', base: 0, ridge: 17, solid: [r(0, 0, b, b), r(0, t - b, b, t), r(t - b, 0, t, b), r(d, d, t, t), r(H.w, H.s + 4, H.e, H.n), r(t, H.s, H.e, H.s + 5), r(H.e, GABLE.c - GABLE.w, GABLE.e, GABLE.c + GABLE.w), r(H.e, 11.6, 18.2, H.n), r(N.w, I, N.e, N.n), r(N.w + p.deep, N.s, N.e, I), r(N.w, N.s, N.w + p.deep, p.c - p.open), r(N.e, 19.6, SCHOOL.w, 21.8), r(SCHOOL.w, SCHOOL.s, SCHOOL.e, SCHOOL.n)] };
}
/** Steps to climb, grass behind, and no trees in front: the photograph shows none. */
function grounds(T, W, Y) {
  const floor = (p, up) => { const q = p.map(v => W(...v)), X = q.map(v => v[0]), Z = q.map(v => v[1]); T.floors.push({ p: q, y: Y + up, b: [Math.min(...X), Math.min(...Z), Math.max(...X), Math.max(...Z)] }); }, box = (a, b, c, d) => [[a, b], [c, b], [c, d], [a, d]], r = SILL / 7, { w, pier: b, deep } = T0, m = w - b;
  for (const f of [(e, n) => [e, n], (e, n) => [n, e]]) { const put = (a, c, z0, z1, up) => floor(box(a, z0, c, z1).map(q => f(...q)), up); put(b - .5, m + .5, -.72, 0, r); put(b - .22, m + .22, -.4, 0, 2 * r); for (let i = 3; i < 8; i++) put(b, m, -.1 + (i - 3) * .25, deep, i * r); }
  for (let i = 0; i < 7; i++) floor(box(WING.w + .02 + i * .27, PORCH.c - PORCH.open, WING.w + PORCH.deep, PORCH.c + PORCH.open), (i + 1) * r);
  const G = T.ground.town, poly = (p, col, erase) => G.poly(p.map(q => W(...q)), col, erase); poly(box(16.4, .3, 26.2, 11.4), 'rgb(0,215,0)'); poly(box(28.5, .3, 35, 15.2), 'rgb(0,215,0)'); poly(box(26.3, -.6, 28.4, 15.3), 'rgb(0,0,215)', true); poly(box(5, -.4, 16, .7), 'rgb(0,0,225)', true); poly(box(-1.6, 6, .8, 15), 'rgb(0,0,225)', true); poly(box(-1.6, 17.6, -.5, 26), 'rgb(0,0,225)', true);
  for (const [e, n, q] of [[-4.6, -2, 6], [-4.6, 7, 6], [-4.6, 16, 6], [-4.6, 26, 8], [6, -4.4, 6], [15, -4.4, 5]]) T.clear.push([...W(e, n), q]); T.known.push([...W(-4.9, 16.3), 9.3]);   // one tall pole with two arms, in front of the porch
}
