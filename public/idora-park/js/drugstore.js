// Across Telegraph Avenue from the gate: the flats with the drugstore, the billboards beside them and the electric-sign makers' iron shop.
// All three stand on the right-hand side of the entrance photograph of 1912. Its camera is known to a few centimetres, and the survey's outline of the
// flats laid into the picture fits it to a third of a pixel, so every size here is read off the picture (the camera is in idora-park/tools/gatecam.mjs).
// What the picture hides, the backs and the north sides, follows the survey. x runs along the street to the south, z toward it; the front wall is z = 0.
import { L } from './mat.js';
import { win, door, chimney } from './houses.js';
import { slab, arch, tiles, hipTiles, over, TILES } from './kit.js';
import { RNG, lerp } from './util.js';
const PI = Math.PI;
/** Walk an outline clockwise from above, with the wall plane at z=0 and the outside toward +z. */
export const sides = (g, p, fn) => { for (let i = 0; i < p.length - 1; i++) { const a = p[i], b = p[i + 1]; g.push().move(a[0], 0, a[1]).rotY(-Math.atan2(b[1] - a[1], b[0] - a[0])); fn(Math.hypot(b[0] - a[0], b[1] - a[1]), i); g.pop(); } };
export const wall = (g, lay, col, l, y0, y1) => g.mat(lay, col).quad([0, y0, 0], [l, y0, 0], [l, y1, 0], [0, y1, 0]);
export const flat = (g, x0, z0, x1, z1, y) => g.mat(L.TARROOF, 0xffffff).quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]);

const ST = 0xdacdb2, CL = 0xe6ddc8, TR = 0x51473c, SASH = 0x3f362d, WHITE = 0xf1ecdf, P = [ST, TR, SASH, 0xffffff], BOARD = 0x4a4238;
const W = 6.75, FOOT = 3.73, EAVE = 12.06, TOP = 11.08, SKEW = .0446;
/** The lots run back a little out of square from the street, and the side walls with them. */
const E = (x, z) => [x - z * SKEW, z];
const roof = (g, D, a, b, c, d) => D ? tiles(g, a, b, c, d, { col: TILES }) : g.mat(L.TILE, TILES).quad(a, b, c, d);
/** White ends of the rafters under an eave, a to b, reaching back by (bx, bz). */
const tails = (g, a, b, y, bx, bz) => { const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / .5)); g.mat(L.PAINT, 0xefe9da); for (let i = 0; i <= n; i++) { const x = lerp(a[0], b[0], i / n), z = lerp(a[1], b[1], i / n); g.beam([x + bx, y - .02, z + bz], [x, y - .07, z], .075, .10); } };
/** A strip of tile over a bay, on the wall plane: eave x0…x1, top edge t0…t1, hipped at both ends. */
function hood(g, D, x0, x1, t0, t1, y, top, out) {
  roof(g, D, [x0, y, out], [x1, y, out], [t1, top, .02], [t0, top, .02]); roof(g, D, [x0, y, .02], [x0, y, out], [t0, top, .02], [t0, top, .02]); roof(g, D, [x1, y, out], [x1, y, .02], [t1, top, .02], [t1, top, .02]);
  g.mat(L.PLANK, 0x6b5f52); g.ao = .7; g.quad([x0, y - .075, .02], [x1, y - .075, .02], [x1, y - .075, out], [x0, y - .075, out]); g.ao = 1; if (!D) return;
  g.mat(L.TILE, over(0xf8f0ed, TILES)); for (const [a, b] of [[x0, t0], [x1, t1]]) g.rod([a, y + .05, out], [b, top + .04, .03], .085, .085, 6, false); g.rod([t0, top + .04, .05], [t1, top + .04, .05], .085, .085, 6, false);
  tails(g, [x0 + .1, out + .01], [x1 - .1, out + .01], y - .07, 0, -.34); tails(g, [x1 + .01, out - .1], [x1 + .01, .12], y - .07, -.34, 0);
}
/** Rough stones in courses on the wall plane, each with a face of its own. cut(y0, y1) can narrow a course. */
function stones(g, r, x0, x1, y0, y1, cut) {
  const n = Math.max(1, Math.round((y1 - y0) / .414)), c = .035; g.mat(L.CAST, 0xffffff);
  for (let i = 0; i < n; i++) { const a = lerp(y0, y1, i / n) + .012, b = lerp(y0, y1, (i + 1) / n) - .012, [l, q] = cut ? cut(a, b) : [x0, x1]; if (q - l < .09) continue; const m = Math.max(1, Math.round((q - l) / .62)), o = m > 1 && i % 2 ? .13 : 0;
    for (let k = 0; k < m; k++) { const s = (k ? lerp(l, q, k / m) + o : l) + .012, e = (k < m - 1 ? lerp(l, q, (k + 1) / m) + o : q) - .012, A = [[s, a, 0], [e, a, 0], [e, b, 0], [s, b, 0]], F = [[s + c, a + c], [e - c, a + c], [e - c, b - c], [s + c, b - c]].map(p => [...p, .035 + r() * .055]); g.tint([0xd6d0c2, 0xc8c1b2, 0xddd8cb, 0xcfc8b8, 0xc0b9aa][r.int(0, 4)]); g.quad(...F); for (let j = 0; j < 4; j++) { const t = (j + 1) % 4; g.quad(A[j], A[t], F[t], F[j]); } } }
}
/** A low window high up in the wall, with a lattice in a broad dark frame. */
function lattice(g, x, y, w, h, D) { const c = .19; g.mat(L.PAINT, TR); if (!D) { g.quad([x - w / 2 - c, y - c, .02], [x + w / 2 + c, y - c, .02], [x + w / 2 + c, y + h + c, .02], [x - w / 2 - c, y + h + c, .02]); g.mat(L.WINDOW, 0xa8a294); g.glow = 60; g.quad([x - w / 2, y, .035], [x + w / 2, y, .035], [x + w / 2, y + h, .035], [x - w / 2, y + h, .035], [.2, .2, .8, .6]); return; }
  g.box(x - w / 2 - c, y - c, 0, x + w / 2 + c, y, .07, 'k'); g.box(x - w / 2 - c, y + h, 0, x + w / 2 + c, y + h + c, .07, 'k'); g.box(x - w / 2 - c, y, 0, x - w / 2, y + h, .07, 'kbt'); g.box(x + w / 2, y, 0, x + w / 2 + c, y + h, .07, 'kbt'); g.box(x - w / 2 - c - .04, y + h + c, 0, x + w / 2 + c + .04, y + h + c + .05, .11, 'k');
  g.mat(L.WINDOW, 0x9a9486); g.glow = 60; g.quad([x - w / 2, y, .012], [x + w / 2, y, .012], [x + w / 2, y + h, .012], [x - w / 2, y + h, .012], [.2, .2, .8, .6]); g.mat(L.PAINT, WHITE); const s = h / 2; for (let k = -2; k < w / s; k++) for (const d of [1, -1]) { let a = [k * s, d > 0 ? 0 : h], b = [k * s + h, d > 0 ? h : 0]; const cut = (p, q, X) => [X, p[1] + (q[1] - p[1]) * (X - p[0]) / (q[0] - p[0])]; if (a[0] < 0) a = cut(a, b, 0); if (b[0] > w) b = cut(a, b, w); if (b[0] - a[0] > .04) g.beam([x - w / 2 + a[0], y + a[1], .03], [x - w / 2 + b[0], y + b[1], .03], .018, .018, [0, 0, 1], false); }
}
/** Outline of a curved gable from left to right: ledge, dip, ledge, round head, and the same again. c = its middle. */
const curls = c => { const o = [[-2.22, 11.60]]; for (let i = 1; i < 10; i++) o.push([-2.2 + 1.27 * i / 10, 11.60 - .5 * Math.sin(PI * i / 10)]); o.push([-.92, 11.61], [-.68, 11.63]); for (let i = 0; i <= 7; i++) { const a = PI / 2 * i / 7; o.push([-.68 * Math.cos(a), 11.75 + .67 * Math.sin(a)]); } return [...o, ...o.slice(0, -1).reverse().map(([x, y]) => [-x, y])].map(([x, y]) => [x + c, y]); };

/** The flats: two shops, the way up between them, two floors with bays, a stair tower. */
export function drugstore(g, h, D, S, { T: town, gy, wp }) {
  const OX = 5.22, OZ = 8.25, B = gy(OX, OZ), G = (x, z) => gy(x + OX, z + OZ) - B, r = RNG(5724), O = W + .05; g.push().move(OX, B, OZ);
  // ---- clapboard sides and back ----
  const back = [E(W, -.66), E(W, -12.47), E(2.36, -12.47), E(2.36, -10.8), E(-1.5, -10.8), E(-1.5, -12.47), E(-W, -12.47), E(-W, -.3)];
  sides(g, back, (l, i) => {
    wall(g, L.CLAP, CL, l, -1, TOP); g.mat(L.PAINT, TR).box(-.05, TOP - .06, -.05, l + .05, TOP + .07, .12, 'k'); const w = (x, y, a = .9, b = 1.45) => win(g, x, y, a, b, P, D, { c: .15 });
    if (i === 0) { for (const y of [5.81, 8.97]) lattice(g, 1.26, y, 1.36, .4, D); for (const y of [5.2, 8.35]) w(10.6, y); if (D) { g.mat(L.PAINT, 0xd6cdb9); g.rod([2.8, 5.25, .06], [2.8, TOP - .1, .06], .045, .045, 6, false); g.rod([3.22, 3.2, .06], [3.22, TOP + .5, .06], .045, .045, 6, false); g.rod([.32, 3.3, .06], [.32, 4.6, .06], .035, .035, 6, false); } }
    if (i === 1 || i === 5) for (const y of [1.0, 4.9, 8.05]) w(l * .5, y); if (i === 2 || i === 4) for (const y of [4.9, 8.05]) w(l * .5, y, .7); if (i === 3) for (const x of [1.0, 2.9]) for (const y of [4.9, 8.05]) w(x, y);
    if (i === 6) for (const x of [2.1, 4.3, 6.6, 8.4, 10.5]) for (const y of [5.2, 8.35]) w(x, y, x === 4.3 ? .6 : .9);
  });
  flat(g, -W, -10.8, W + .5, -.3, 10.85); flat(g, 2.86, -12.47, W + .55, -10.8, 10.85); flat(g, -W + .45, -12.47, -1, -10.8, 10.85);
  // the bay on the south side, under its own strip of tile
  g.push().move(...((p) => [p[0], 0, p[1]])(E(W, -.66))).rotY(Math.atan2(1, SKEW));
  sides(g, [[3.26, 0], [4.46, .7], [6.18, .7], [7.14, 0]], (l, i) => { wall(g, L.CLAP, CL, l, 3.95, 10.12); for (const y of [4.93, 8.08]) if (i === 1) { win(g, l / 2, y, 1.16, 1.24, P, D, { c: .16, curt: 0xffffff, meet: .5 }); if (D) g.mat(L.PAINT, SASH).box(l / 2 - .03, y, .01, l / 2 + .03, y + 1.24, .05, 'kbt'); } else win(g, l / 2, y, i ? .66 : .73, 1.3, P, D, { c: .16, curt: 0xffffff }); });
  g.mat(L.PLANK, 0x8a8172).quad([3.26, 3.95, 0], [7.14, 3.95, 0], [6.18, 3.95, .7], [4.46, 3.95, .7]); hood(g, D, 2.79, 7.05, 4.2, 6.32, 10.15, 10.97, .95); g.pop();
  chimney(g, W - .05, -7.58, 10.8, 11.8, .4, D, RNG(3));
  // two open porches behind, two floors high, with stairs
  for (const [a, b] of [[-6.15, -2.2], [3.2, 7.2]]) porch(g, a, b, -12.47, -14.3, D, G);
  // ---- ground floor in rough stone ----
  g.push().move(-O, 0, 0); const way = arch(O + .26, -.9, 2.24, 2.42, 1.12, 14);
  slab(g, [[0, FOOT], [2 * O, FOOT]], 2 * O, -.9, { t: .45, m: [L.CAST, 0xc3bdae], doors: [[[1.23, -.9], [1.23, 3.2], [5.35, 3.2], [5.35, -.9]], way, [[8.73, -.9], [8.73, 3.2], [13.05, 3.2], [13.05, -.9]]] }); g.pop();
  for (const s of [-1, 1]) g.mat(L.CAST, 0xc3bdae).box(s > 0 ? W - .5 : -O - .02, -.9, -.87, s > 0 ? O + .02 : .5 - W, FOOT + .04, -.44, 'fb');
  if (D) {
    const R = 1.12, cx = .26, round = (x0, x1) => (a, b) => { const y = Math.max(0, a - 1.52), e = a < 1.52 ? R + .02 : y < R + .26 ? Math.sqrt(Math.max(0, (R + .26) ** 2 - y * y)) : 0; return x1 <= cx ? [x0, Math.min(x1, cx - e)] : [Math.max(x0, cx + e), x1]; };
    stones(g, r, -O, -5.57, -.4, FOOT); stones(g, r, 6.25, O, -.4, FOOT); stones(g, r, -1.45, cx, -.4, 3.2, round(-1.45, cx)); stones(g, r, cx, 1.93, -.4, 3.2, round(cx, 1.93)); stones(g, r, -5.57, 6.25, 3.22, FOOT - .1);
    for (let i = 0; i < 11; i++) { const a = PI * i / 11 + .012, b = PI * (i + 1) / 11 - .012, q = (t, R1, z) => [cx + Math.cos(t) * R1, 1.52 + Math.sin(t) * R1, z], z = .06 + r() * .04; g.mat(L.CAST, [0xd6d0c2, 0xcac3b4, 0xddd8cb][i % 3]); g.quad(q(a, R, z), q(a, R + .27, z), q(b, R + .27, z), q(b, R, z)); g.quad(q(b, R, 0), q(a, R, 0), q(a, R, z), q(b, R, z)); g.quad(q(a, R + .27, 0), q(b, R + .27, 0), q(b, R + .27, z), q(a, R + .27, z)); }
    g.push().move(O + .02, 0, .02).rotY(PI / 2); stones(g, r, 0, .87, -.4, FOOT + .04); g.pop();
  }
  // the way up to the flats
  g.mat(L.STUCCO, 0xb9ae98); g.ao = .6; g.quad([-.87, -.5, -.44], [-.87, -.5, -1.7], [-.87, 2.7, -1.7], [-.87, 2.7, -.44]); g.quad([1.4, -.5, -1.7], [1.4, -.5, -.44], [1.4, 2.7, -.44], [1.4, 2.7, -1.7]); g.quad([-.87, -.5, -1.7], [1.4, -.5, -1.7], [1.4, 2.7, -1.7], [-.87, 2.7, -1.7]); g.quad([-.87, 2.7, -1.7], [1.4, 2.7, -1.7], [1.4, 2.7, -.44], [-.87, 2.7, -.44]); g.ao = 1;
  g.mat(L.CONC, 0xe9e2d3); for (let i = 0; i < 3; i++) g.box(-.86, -.9, -1.7, 1.39, .5 - i * .17, -.72 + i * .3 - .02, 'kb'); g.push().move(0, 0, -1.68); door(g, .26, .5, P, D, { w: 1.25, h: 1.95, transom: 0 }); g.pop();
  // the shop on the left: posters all over the glass; the one on the right: an open door beside a window with upright bars
  const dark = 0x3a332b; g.mat(L.PAINT, BOARD); g.box(-5.57, 2.47, -.42, -1.45, 3.22, -.13, 'k'); g.box(1.93, 2.42, -.42, 6.25, 3.22, -.13, 'k'); g.box(-5.57, -.9, -.42, -1.45, .4, -.11, 'kb'); g.box(3.88, -.9, -.42, 6.25, .48, -.11, 'kb'); g.box(-3.08, .4, -.42, -2.79, 2.47, -.08, 'kbt');
  g.mat(L.WINDOW, 0xbcb4a2); g.glow = 40; g.seed = 17; g.quad([-5.57, .4, -.2], [-3.08, .4, -.2], [-3.08, 2.47, -.2], [-5.57, 2.47, -.2], [.1, 0, .9, .7]); g.quad([-2.79, .4, -.2], [-1.45, .4, -.2], [-1.45, 2.47, -.2], [-2.79, 2.47, -.2], [.2, 0, .7, .7]); g.seed = 60; g.quad([3.97, .48, -.2], [6.25, .48, -.2], [6.25, 2.42, -.2], [3.97, 2.42, -.2], [.1, 0, .9, .7]);
  g.mat(L.PAINT, dark); g.glow = 0; g.quad([1.93, -.5, -2.6], [3.9, -.5, -2.6], [3.9, 2.42, -2.6], [1.93, 2.42, -2.6]); g.quad([1.93, -.5, -.45], [1.93, -.5, -2.6], [1.93, 2.42, -2.6], [1.93, 2.42, -.45]); g.quad([3.88, -.5, -2.6], [3.88, -.5, -.42], [3.88, 2.42, -.42], [3.88, 2.42, -2.6]); g.quad([1.93, 2.42, -2.6], [3.88, 2.42, -2.6], [3.88, 2.42, -.42], [1.93, 2.42, -.42]); g.mat(L.PLANK, 0x6a5a48).quad([1.93, .07, -.40], [3.88, .07, -.40], [3.88, .07, -2.6], [1.93, .07, -2.6]); g.mat(L.CONC, 0xe0d8c8).box(1.93, -.9, -.45, 3.88, .075, .02, 'kb');
  if (D) {
    g.mat(L.PAINT, 0x8b8272); for (let i = 0; i <= 5; i++) { const x = lerp(4.02, 6.2, i / 5); g.box(x - .045, .48, -.2, x + .045, 2.42, -.12, 'kbt'); } g.mat(L.PAINT, TR); for (const x of [-5.55, -1.47]) g.box(x - .05, .4, -.2, x + .05, 2.47, -.1, 'kbt'); g.box(3.86, .07, -.42, 3.98, 2.42, -.08, 'kb');
    g.mat(L.PAINT, 0x5a4a38).box(1.97, .09, -1.3, 2.02, 2.3, -.46); // the door stands open
    for (const [x0, x1] of [[-5.7, -1.3], [1.8, 6.4]]) awning(g, x0, x1);
  }
  // ---- stucco front: curved gables, corner turrets ----
  const top = [[-O, 11.60], ...curls(-4.26), [-1.42, 11.6], [1.76, 11.6], ...curls(4.05), [O, 11.60]].map(([x, y]) => [x + O, y]), niche = c => arch(c + O, 11.12, .66, .52, .33, 8);
  g.push().move(-O, 0, 0); slab(g, top, 2 * O, FOOT, { t: .34, m: [L.STUCCO, ST], holes: [niche(-4.26), niche(4.05)] }); g.mat(L.PAINT, 0xe8dfca); for (let i = 0; i < top.length - 1; i++) { const a = top[i], b = top[i + 1]; if (b[0] - a[0] < .005 && Math.abs(b[1] - a[1]) < .005) continue; if (a[0] > O - 1.4 && b[0] < O + 1.8) continue; g.beam([a[0], a[1] + .02, -.17], [b[0], b[1] + .02, -.17], .46, .08, [0, 1, 0], false); if (D) { g.tint(0x8d8270); g.beam([a[0], a[1] - .06, .02], [b[0], b[1] - .06, .02], .05, .07, [0, 1, 0], false); g.tint(0xe8dfca); } } g.pop();
  for (const s of [-1, 1]) {
    const q = (x, y, z) => [s * x, y, z], face = (...p) => s > 0 ? g.quad(...p) : g.quad(p[1], p[0], p[3], p[2]); g.mat(L.STUCCO, ST);
    face(q(O, FOOT + .04, 0), q(O, FOOT + .04, -.66), q(O, 12.02, -.66), q(O, 12.02, 0)); s > 0 ? g.tri([O, 12.02, 0], [O, 12.02, -.66], [O, 12.34, -.36]) : g.tri([-O, 12.02, -.66], [-O, 12.02, 0], [-O, 12.34, -.36]); face(q(5.5, 10.8, -.05), q(O, 10.8, -.05), q(O, 12.02, -.05), q(5.5, 12.02, -.05)); face(q(5.5, 10.8, -.66), q(5.5, 10.8, -.05), q(5.5, 12.05, -.05), q(5.5, 12.05, -.66)); face(q(O, FOOT, -.66), q(5.5, FOOT, -.66), q(5.5, 12.05, -.66), q(O, 12.05, -.66));
    const [a, b] = s > 0 ? [5.36, O + .16] : [-O - .16, -5.36]; roof(g, D, [a, 12.0, .10], [b, 12.0, .10], [b, 12.55, -.37], [a, 12.55, -.37]); roof(g, D, [b, 12.02, -.88], [a, 12.02, -.88], [a, 12.55, -.37], [b, 12.55, -.37]); g.mat(L.TILE, over(0xf8f0ed, TILES)).rod([a, 12.58, -.37], [b, 12.58, -.37], .07, .07, 6, false); if (D) { g.mat(L.STUCCO, ST).rod(q(O - .42, 11.56, -.64), q(O + .01, 11.56, -.64), .21, .21, 14); }
  }
  // ---- two bays, two floors high, and the tower; all stand out over the shops ----
  for (const [p, H, F] of [[[-5.6, -4.86, -3.08, -2.3], [-6.1, -1.62, -5.36, -2.9], .84], [[2.46, 3.28, 5.11, 5.93], [1.96, 6.5, 2.65, 5.05], 0]]) {
    sides(g, [[p[0], 0], [p[1], .7], [p[2], .7], [p[3], 0]], (l, i) => { wall(g, L.STUCCO, ST, l, FOOT - .03, 10.05); g.mat(L.PAINT, TR).box(-.01, FOOT - .04, 0, l + .01, FOOT + .10, .05, 'k'); g.tint(0xe3dac5).box(-.01, 7.66, 0, l + .01, 7.75, .04, 'k');
      for (const [y, b, m] of [[4.87, 1.28, .57], [7.94, 1.36, .6]]) i === 1 ? win(g, l / 2, y, .97, b, P, D, { c: .19, mun: 4, rows: 3, meet: m, curt: 0xffffff }) : win(g, l / 2, y, .6, b, P, D, { c: .17, mun: 3, rows: 3, meet: m, curt: 0xffffff }); });
    g.mat(L.PLANK, 0x7d7362); g.ao = .7; g.quad([p[0], FOOT - .03, 0], [p[3], FOOT - .03, 0], [p[2], FOOT - .03, .7], [p[1], FOOT - .03, .7]); g.ao = 1; hood(g, D, ...H, 9.87, 10.86, 1.0);
  }
  if (D) g.mat(L.CAST, 0x4a443c).push().move(5.05, 10.9, .06).lathe([[.05, 0], [.12, .06], [.12, .16], [.05, .24], [0, .3]], 8).pop();
  const A = -1.42, Z = 1.76, l = Z - A, hole = (c, y, w, s) => arch(c - A, y, w, s, w / 2, 10);
  g.push().move(A, 0, .7); slab(g, [[0, 12.12], [l, 12.12]], l, FOOT - .03, { t: .24, m: [L.STUCCO, ST], holes: [...[-.58, .19, .88].map(c => hole(c, 10.56, .6, 1.1)), hole(-.33, 7.92, .88, 1.67), hole(.72, 7.92, .88, 1.67), hole(-.26, 4.98, .92, 1.42), hole(.83, 4.98, .92, 1.42)] });
  for (const [y0, y1, c, e] of [[10.5, 12, 0x6f6a5e, 30], [7.9, 10.05, 0x7a7466, 46], [4.9, 6.9, 0x8a8474, 70]]) { g.mat(L.WINDOW, c); g.glow = e; g.seed = e; g.quad([.2, y0, -.17], [l - .2, y0, -.17], [l - .2, y1, -.17], [.2, y1, -.17], [.05, 0, .95, 1]); }
  g.mat(L.PAINT, TR).box(-.01, FOOT - .04, 0, l + .01, FOOT + .10, .05, 'k'); g.tint(0xe3dac5).box(-.01, 7.66, 0, l + .01, 7.75, .04, 'k'); if (D) { g.mat(L.PAINT, SASH); for (const [y, a, b] of [[11.3, .3, 2.75], [9.0, .3, 2.9], [5.95, .3, 2.95]]) g.box(a, y - .025, -.17, b, y + .025, -.12, 'k'); for (const x of [1.09, 2.14]) for (const [y, b] of [[7.92, 1.67], [4.98, 1.42]]) g.box(x - .015, y, -.17, x + .015, y + b + .3, -.13, 'kbt'); }
  g.mat(L.PAINT, TR).box(.37, 4.66, 0, 2.77, 4.98, .3, 'k'); if (D) { const q = RNG(9); for (let i = 0; i < 26; i++) { g.mat(L.SHINGLE, [0x5f7a3c, 0x4c6a34, 0x6d8444, 0xb0402e][i % 4 === 3 && i % 3 ? 3 : i % 3]); g.sphere(.47 + i * .088, 5.0 + q() * .1, .1 + q() * .14, .07 + q() * .06, 6, 4); } } g.pop();
  g.mat(L.STUCCO, ST); for (const [a, b, y0] of [[.7, 0, FOOT - .03], [0, -3, 10.6]]) { g.quad([A, y0, b], [A, y0, a], [A, 12.12, a], [A, 12.12, b]); g.quad([Z, y0, a], [Z, y0, b], [Z, 12.12, b], [Z, 12.12, a]); } g.quad([Z, 10.6, -3], [A, 10.6, -3], [A, 12.12, -3], [Z, 12.12, -3]); g.mat(L.PLANK, 0x7d7362).quad([A, FOOT - .03, 0], [Z, FOOT - .03, 0], [Z, FOOT - .03, .7], [A, FOOT - .03, .7]);
  if (D) { hipTiles(g, -1.4, -2.8, 1.75, .55, EAVE, 2.54, .6, { col: TILES }); g.mat(L.PLANK, 0x6b5f52); g.ao = .7; g.quad([-2, EAVE - .08, -3.4], [2.35, EAVE - .08, -3.4], [2.35, EAVE - .08, 1.15], [-2, EAVE - .08, 1.15]); g.ao = 1; tails(g, [-1.9, 1.16], [2.25, 1.16], EAVE - .07, 0, -.42); tails(g, [2.36, 1.05], [2.36, -3.3], EAVE - .07, -.42, 0); tails(g, [-2.01, 1.05], [-2.01, -3.3], EAVE - .07, .42, 0); }
  else { const a = [.175, EAVE + 2.54, -1.1]; for (const [p, q] of [[[-2, 1.15], [2.35, 1.15]], [[2.35, 1.15], [2.35, -3.4]], [[2.35, -3.4], [-2, -3.4]], [[-2, -3.4], [-2, 1.15]]]) g.mat(L.TILE, TILES).tri([p[0], EAVE, p[1]], [q[0], EAVE, q[1]], a); g.mat(L.PLANK, 0x6b5f52).quad([-2, EAVE - .08, -3.4], [2.35, EAVE - .08, -3.4], [2.35, EAVE - .08, 1.15], [-2, EAVE - .08, 1.15]); }
  // the sign over the right-hand shop hung crooked
  g.push().move(.74, 4.07, .8).rotZ(-.042); g.mat(L.PAINT, 0x6f695c).box(-.03, -.03, -.05, 6.23, .57, -.005, 'f'); if (D) { g.mat(L.STEEL, 0x3a3a36); for (const x of [.4, 2.0, 3.2, 4.2]) g.rod([x, .5, -.03], [x, .95, -.1], .01, .01, 5, false); }
  if (S) S.on(g, S.art('drugs', 760, 66, (c, w, h) => { c.fillStyle = '#8b8678'; c.fillRect(0, 0, w, h); c.strokeStyle = '#6d6759'; c.lineWidth = 3; c.strokeRect(2, 2, w - 4, h - 4); c.fillStyle = '#f7f3e6'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 ${h * .98}px Rokkitt, Rockwell, Georgia, serif`; [...'DRUGS'].forEach((t, i) => { c.save(); c.translate(w * (.115 + i * .1925), h * .55); c.scale(2.75, 1); c.fillText(t, 0, 0); c.restore(); }); }), 0, 0, 6.2, .54, 0); g.pop();
  if (S) { S.on(g, S.art('bills', 226, 188, bills), -5.5, .42, 2.36, 2.0, -.185); S.on(g, S.art('bills2', 118, 188, bills2), -2.74, .42, 1.22, 2.0, -.185); }
  billboards(g, D, S, G); g.pop();
  return { P, st: 'shop', base: 0, ridge: 15, solid: [[-O, -10.8, O + .3, 0], [-O, -12.47, -1, -10.8], [2.86, -12.47, W + .55, -10.8], [-6.2, -14.4, -2.1, -12.47], [3.1, -14.4, 7.3, -12.47], [7.5, -.75, 21.8, -.38]].map(([a, b, c, d]) => [a + OX, b + OZ, c + OX, d + OZ]) };
}
/** Canvas rolled up under the bays, with its scalloped edge and the folded arms still hanging down at both ends. */
function awning(g, x0, x1) {
  g.mat(L.CANVAS, 0xe6dfcd).rod([x0, 3.53, .2], [x1, 3.53, .2], .085, .085, 9); const n = Math.round((x1 - x0) / .26); for (let i = 0; i < n; i++) { const a = lerp(x0, x1, i / n), b = lerp(x0, x1, (i + 1) / n), m = (a + b) / 2, y = 3.24 + .03 * Math.sin(i * 1.7); g.quad2([a, y, .3], [b, y, .3], [b, 3.5, .285], [a, 3.5, .285]); g.tri([a, y, .3], [m, y - .09, .3], [b, y, .3]); g.tri([b, y, .3], [m, y - .09, .3], [a, y, .3]); }
  for (const [x, s] of [[x0, 1], [x1, -1]]) { g.mat(L.CANVAS, 0xd9d1bd); const p = [[x + s * .02, 3.45, .29], [x + s * .3, 3.45, .29], [x + s * .2, 2.85, .2], [x + s * .06, 2.25, .07], [x - s * .04, 2.3, .06], [x - s * .02, 2.9, .19]]; for (const [a, b, c, d] of [[5, 2, 1, 0], [4, 3, 2, 5]]) g.quad2(p[a], p[b], p[c], p[d]); g.mat(L.STEEL, 0x4a463e).beam([x, 3.45, .26], [x + s * .02, 2.12, .05], .03, .03); }
}
/** An open back porch of two floors with a stair in it. */
function porch(g, x0, x1, z0, z1, D, G) {
  const y0 = .35, y1 = 3.75, c = 0xd8cfba; g.mat(L.PLANK, 0xa89a84); for (const y of [y0, y1]) g.box(x0 + .012, y - .14, z1 + .012, x1 - .012, y, z0, 'f'); g.mat(L.SHINGLE, 0x8a7d6c).quad([x1 + .2, 6.95, z1 - .25], [x0 - .2, 6.95, z1 - .25], [x0 - .2, 7.5, z0], [x1 + .2, 7.5, z0]); g.mat(L.PLANK, 0x8a8172).quad([x0 - .2, 6.9, z1 - .25], [x1 + .2, 6.9, z1 - .25], [x1 + .2, 7.42, z0], [x0 - .2, 7.42, z0]);
  g.mat(L.PAINT, c); for (const x of [x0 + .07, (x0 + x1) / 2, x1 - .07]) g.box(x - .07, -.9, z1, x + .07, 6.95, z1 + .14, 'b'); if (!D) { for (const y of [y0, y1]) g.box(x0, y + .15, z1 + .04, x1, y + .92, z1 + .08); return; }
  for (const y of [y0, y1]) { g.box(x0, y + .88, z1 + .02, x1, y + .95, z1 + .12); g.box(x0, y + .12, z1 + .05, x1, y + .17, z1 + .09); for (let x = x0 + .2; x < x1 - .1; x += .16) g.box(x - .02, y + .17, z1 + .055, x + .02, y + .88, z1 + .085, 'bt'); for (const x of [x0, x1 - .06]) g.box(x, y + .88, z1, x + .06, y + .95, z0); }
  g.mat(L.PLANK, 0x9a8c76); const n = 15, a = x0 + .35, b = x1 - .3; for (let i = 0; i < n; i++) { const x = lerp(a, b, i / n), y = lerp(y0, y1, (i + 1) / n) - (i > n - 2 ? .012 : 0); g.box(x, y - .04, z1 + .3, x + (b - a) / n + .03, y, z1 + 1.05); } for (const z of [z1 + .29, z1 + 1.06]) g.beam([a, y0 + .05, z], [b, y1 - .12, z], .05, .24); g.mat(L.PLANK, 0xa89a84); for (let i = 0; i < 3; i++) g.box(x0 + .3, -.9, z1 - .28 * (i + 1), x0 + 1.4, y0 - .17 * (i + 1), z1 - .28 * i, 'b');
}
/** The posters inside the left-hand windows: papers, pictures of a man in evening dress, coloured letters too small to read in the photograph. */
const bills = (c, w, h) => { const r = RNG(41), box = (x, y, a, b, f) => { c.fillStyle = f; c.fillRect(x * w, y * h, a * w, b * h); }; box(0, 0, 1, 1, '#4c463b'); box(.02, .02, .34, .5, '#e9e1cc'); box(.05, .06, .28, .1, '#7b3527'); box(.07, .2, .24, .22, '#9a8f78'); box(.02, .54, .34, .43, '#efe8d6'); box(.06, .60, .1, .3, '#5b5140'); box(.2, .62, .12, .26, '#7d745f'); box(.38, .02, .32, .95, '#f2ecdb'); box(.40, .05, .28, .12, '#8c3b2a'); c.fillStyle = '#d9b48c'; c.beginPath(); c.ellipse(w * .54, h * .36, w * .05, h * .075, 0, 0, 7); c.fill(); box(.45, .44, .18, .34, '#26221d'); box(.52, .44, .04, .16, '#f4f0e4'); box(.50, .28, .08, .04, '#26221d'); box(.41, .82, .26, .05, '#3a332a'); box(.44, .89, .2, .04, '#3a332a'); box(.72, .02, .27, .46, '#e4dac1'); box(.74, .08, .23, .1, '#2f4a52'); box(.72, .5, .27, .47, '#efe9d8'); box(.75, .55, .21, .22, '#b98a4a'); for (let i = 0; i < 26; i++) box(.05 + r() * .85, r() * .95, .05 + r() * .06, .008, 'rgba(60,50,40,.55)'); };
const bills2 = (c, w, h) => { const r = RNG(43), box = (x, y, a, b, f) => { c.fillStyle = f; c.fillRect(x * w, y * h, a * w, b * h); }; box(0, 0, 1, 1, '#4c463b'); box(.05, .03, .9, .3, '#d9cfb6'); box(.12, .08, .7, .09, '#5d2f25'); box(.05, .36, .42, .3, '#efe8d6'); box(.52, .36, .43, .3, '#c9bfa6'); box(.05, .69, .9, .27, '#f2ecdb'); box(.12, .74, .76, .05, '#3a332a'); box(.12, .82, .76, .05, '#3a332a'); for (let i = 0; i < 14; i++) box(.1 + r() * .7, r() * .95, .1 + r() * .1, .008, 'rgba(60,50,40,.55)'); };

/** Three boards ten feet high beside the flats, one above the other two, facing the street. */
function billboards(g, D, S, G) {
  g.push().move(0, 0, -.45); const X0 = 7.6, X1 = 21.7; g.mat(L.TIMBER, 0x8a7a66);
  for (let i = 0; i <= 7; i++) { const x = lerp(X0 + .1, X1 - .1, i / 7), hi = x > 13.4; g.box(x - .07, -.9, -.24, x + .07, hi ? 6.3 : 3.1, -.1, 'b'); if (D || i % 2) g.beam([x, G(x, -2.6) - .1, -2.2], [x, hi ? 5.0 : 2.4, -.2], .1, .12); }
  const frame = (a, b, c, d) => { g.mat(L.PLANK, 0x8a7d6a).box(a, b, -.1, c, d, -.02); g.mat(L.PAINT, 0x37322b); for (const [p, q, u, v] of [[a - .02, d - .06, c + .02, d + .02], [a - .02, b - .02, c + .02, b + .06], [a - .02, b + .06, a + .06, d - .06], [c - .06, b + .06, c + .02, d - .06]]) g.box(p, q, -.06, u, v, .05, 'k'); };
  frame(7.6, .02, 14.02, 3.1); frame(14.1, .02, 21.7, 3.1); frame(13.55, 3.14, 21.2, 6.3); g.mat(L.PAINT, 0xe9e2d0).box(17.4, 6.36, -.08, 20.4, 6.63, -.02);
  if (S) { const at = (k, w, h, x, y, fn) => S.on(g, S.art(k, Math.round(w * 76), Math.round(h * 76), fn), x, y, w, h, 0); at('bottle', 6.30, 2.96, 7.66, .08, bottle); at('puffed', 7.48, 2.96, 14.16, .08, puffed); at('yosemite', 7.53, 3.04, 13.61, 3.20, yosemite); }
  g.pop();
}
/** Writing too small to read in the photograph stays unreadable here: a row of strokes. */
const scrawl = (c, r, x, y, w, h, words, col) => { c.fillStyle = col; const n = words.reduce((s, k) => s + k + .7, -.7), u = w / n; let X = x; for (const k of words) { for (let i = 0; i < k; i++) { const a = X + i * u, t = r(); c.fillRect(a + u * .08, y, u * .2, h); if (t < .7) c.fillRect(a + u * .08, y, u * .7, h * .2); if (t > .25) c.fillRect(a + u * .08, y + h * .8, u * .7, h * .2); if (t > .5) c.fillRect(a + u * .58, y, u * .2, h); if (t < .4) c.fillRect(a + u * .08, y + h * .42, u * .6, h * .18); } X += (k + .7) * u; } };
const flask = (c, x, y, w, h, glass, label, band) => { c.fillStyle = glass; c.beginPath(); c.moveTo(x - w * .16, y); c.lineTo(x + w * .16, y); c.lineTo(x + w * .18, y + h * .26); c.quadraticCurveTo(x + w * .5, y + h * .36, x + w * .5, y + h * .48); c.lineTo(x + w * .5, y + h * .98); c.quadraticCurveTo(x, y + h * 1.02, x - w * .5, y + h * .98); c.lineTo(x - w * .5, y + h * .48); c.quadraticCurveTo(x - w * .5, y + h * .36, x - w * .18, y + h * .26); c.fill(); c.fillStyle = label; c.beginPath(); c.moveTo(x - w * .13, y); c.lineTo(x + w * .13, y); c.lineTo(x + w * .2, y + h * .24); c.lineTo(x - w * .2, y + h * .24); c.fill(); c.fillRect(x - w * .5, y + h * .52, w, h * .36); c.fillStyle = band; c.fillRect(x - w * .34, y + h * .62, w * .68, h * .06); };
const yosemite = (c, w, h) => {
  c.fillStyle = '#33443f'; c.fillRect(0, 0, w, h); const q = RNG(6); for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(${i % 2 ? '255,255,240' : '0,0,0'},.03)`; c.fillRect(q() * w, 0, 2 + q() * 10, h); } c.strokeStyle = '#cfc6ae'; c.lineWidth = h * .035; c.strokeRect(h * .045, h * .045, w - h * .09, h - h * .09);
  c.strokeStyle = 'rgba(214,206,182,.6)'; c.lineWidth = 2.4; c.beginPath(); for (let i = 0; i < 9; i++) { const x = w * (.085 + i * .0155), y = h * (.40 - i * .024); c.moveTo(x, y); c.quadraticCurveTo(x + 5, y - 13, x + 9, y - 3); } c.stroke();
  c.fillStyle = '#f6f2e6'; c.beginPath(); c.moveTo(w * .302, h * .32); c.quadraticCurveTo(w * .318, h * .6, w * .336, h * .82); c.lineTo(w * .322, h * .92); c.lineTo(w * .308, h * .9); c.lineTo(w * .295, h * .95); c.lineTo(w * .277, h * .86); c.quadraticCurveTo(w * .29, h * .6, w * .302, h * .32); c.fill();
  flask(c, w * .452, h * .09, w * .085, h * .8, '#6b4422', '#f3ecd8', '#8c3b2a'); c.fillStyle = '#f8f5ea'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = `${h * .54}px "League Gothic", "Arial Narrow", sans-serif`; const m = c.measureText('YOSEMITE').width; c.save(); c.translate(w * .525, h * .47); c.scale(w * .435 / m, 1); c.fillText('YOSEMITE', 0, 0); c.restore();
  scrawl(c, RNG(8), w * .60, h * .80, w * .34, h * .07, [3, 6, 5, 6], '#efe9d8');
};
const puffed = (c, w, h) => {
  c.fillStyle = '#efe8d5'; c.fillRect(0, 0, w, h); c.fillStyle = '#b9ad94'; c.fillRect(0, h * .54, w, h * .1); c.fillStyle = '#7e3426'; c.fillRect(0, h * .62, w, h * .38); const r = RNG(4); c.strokeStyle = 'rgba(96,78,52,.42)'; c.lineWidth = 2; for (let i = 0; i < 150; i++) { const x = w * (.08 + r() * .86), y = r() * h * .42; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 3 - r() * 7, y + 6 + r() * 8); c.stroke(); }
  c.textAlign = 'left'; c.textBaseline = 'alphabetic'; const f = (t, x, y, s, W, a = 0) => { c.save(); c.translate(x, y); c.rotate(a); c.font = `700 ${s}px Rokkitt, Rockwell, Georgia, serif`; c.scale(W / c.measureText(t).width, 1); c.fillText(t, 0, 0); c.restore(); }; c.fillStyle = '#2a211b'; f('Puffed', w * .33, h * .26, h * .30, w * .45, -.075); f('Rice or Wheat', w * .10, h * .47, h * .27, w * .80);
  c.fillStyle = '#d8cfb8'; c.fillRect(w * .31, h * .55, w * .155, h * .19); c.fillStyle = '#5c4a38'; c.fillRect(w * .335, h * .6, w * .105, h * .12); c.fillStyle = '#f0e8d2'; c.beginPath(); c.arc(w * .388, h * .575, h * .035, 0, 7); c.fill(); c.fillRect(w * .372, h * .60, w * .032, h * .08); c.fillStyle = '#f4eedd'; f('Foods shot from guns', w * .09, h * .90, h * .22, w * .82);
};
const bottle = (c, w, h) => {
  c.fillStyle = '#b3ab93'; c.fillRect(0, 0, w, h); c.fillStyle = '#7d745f'; c.fillRect(0, 0, w, h * .07); c.fillRect(0, h * .93, w, h * .07); flask(c, w * .082, h * .12, w * .062, h * .72, '#4a3420', '#f6f1e2', '#6b5a3c'); const r = RNG(12), k = '#4c4030'; scrawl(c, r, w * .32, h * .13, w * .3, h * .06, [1, 6, 3, 3], k);
  c.strokeStyle = k; c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = h * .038; c.beginPath(); for (let i = 0; i < 7; i++) { const x = w * (.27 + i * .052), t = i === 3 || i === 4 ? .22 : .42; c.moveTo(x - w * .012, h * .56); c.quadraticCurveTo(x + w * .012, h * .5, x + w * .034, h * t); c.moveTo(x - w * .012, h * .56); c.quadraticCurveTo(x + w * .02, h * .6, x + w * .04, h * .5); } c.moveTo(w * .33, h * .29); c.lineTo(w * .64, h * .26); c.stroke();
  scrawl(c, r, w * .70, h * .36, w * .13, h * .06, [2, 3], k); scrawl(c, r, w * .70, h * .47, w * .19, h * .055, [6], k); scrawl(c, r, w * .3, h * .60, w * .42, h * .06, [2, 4, 1, 7], k); scrawl(c, r, w * .3, h * .70, w * .29, h * .10, [7], k); scrawl(c, r, w * .63, h * .71, w * .27, h * .045, [8, 1], k); scrawl(c, r, w * .63, h * .78, w * .27, h * .045, [3, 6], k); scrawl(c, r, w * .3, h * .84, w * .6, h * .055, [5, 6, 6], k);
};

/** The iron shop beside the flats. Empty when the surveyors came in April 1911; the name board of 1912 begins with ILL and ends in SIGNS CO, the rest is behind a tree. The directory of 1912 has a water company at the southern of its two numbers. */
export function signShop(g, h, D, S, { gy }) {
  const X = 5.27, Z = 15.61, B = gy(X, Z), w = 6.335, d = 29.3, K = .03, H = 4.35, IRON = 0xb9bcb6, F = 0xe7e1d2, r = RNG(5736), e = (x, z) => [x - z * K, z]; g.push().move(X, B, Z);
  sides(g, [e(w, -.2), e(w, -d), e(-w, -d), e(-w, -.2)], (l, i) => { wall(g, L.CORR, IRON, l, -1, H); if (i !== 1) for (let k = 1; k <= 5; k++) win(g, l * k / 6, 1.5, 1.5, 1.25, [IRON, 0x7a756a, 0x7a756a, 0], D, { mun: 4, rows: 2, meet: .02, lit: 40 }); else { g.mat(L.PLANK, 0x7f766a).box(l / 2 - 1.7, -1, 0, l / 2 + 1.7, 3.1, .07, 'kb'); g.mat(L.STEEL, 0x4a4a46).box(l / 2 - 1.9, 3.12, .02, l / 2 + 3.6, 3.2, .12); } });
  // a low iron roof with skylights
  const m = H + .55, c0 = e(0, 0), c1 = e(0, -d - .25), a = [e(w + .15, 0), e(w + .15, -d - .25), e(-w - .15, 0), e(-w - .15, -d - .25)]; g.mat(L.CORR, 0xa9aca6); g.quad([a[0][0], H - .02, 0], [a[1][0], H - .02, a[1][1]], [c1[0], m, c1[1]], [c0[0], m, 0]); g.quad([a[3][0], H - .02, a[3][1]], [a[2][0], H - .02, 0], [c0[0], m, 0], [c1[0], m, c1[1]]); g.mat(L.CORR, IRON).tri([a[1][0] - .15, H - .04, -d], [a[3][0] + .15, H - .04, -d], [c1[0], m, -d]); if (D) for (const z of [-7, -14, -21]) for (const s of [-1, 1]) { const x = s * 3 - z * K; g.push().move(x, H + .30, z).rotZ(-s * .0866); g.mat(L.PAINT, 0x6d6a62).box(-.8, 0, -1.2, .8, .12, 1.2, 'b'); g.mat(L.WINDOW, 0xaab0ae, 230).quad([-.72, .13, 1.12], [.72, .13, 1.12], [.72, .13, -1.12], [-.72, .13, -1.12], [.2, .1, .8, .6]); g.pop(); }
  // the false front, with one steep point off its middle
  const x0 = -w, TOPF = 6.65, tip = 2.4, bays = [[-5.45, -2.05, 0], [2.52, 5.45, 1]]; g.push().move(x0, 0, 0);
  slab(g, [[0, TOPF], [w + tip - 1.05, TOPF], [w + tip, 7.9], [w + tip + 1.05, TOPF], [2 * w, TOPF]], 2 * w, -1, { t: .22, m: [L.PAINT, F], doors: [[[.88, -1], [.88, 3.78], [w - 2.05, 3.78], [w - 2.05, -1]], [[w - .75, -1], [w - .75, 3.3], [w + 1.45, 3.3], [w + 1.45, -1]], [[w + 2.52, -1], [w + 2.52, 3.78], [w + 5.45, 3.78], [w + 5.45, -1]]] }); g.pop();
  g.mat(L.PAINT, 0x4a4238).box(tip - .13, 6.82, 0, tip - .05, 7.36, .03, 'k'); g.tint(0xf1ecde); for (const [p, q] of [[[-w, TOPF], [tip - 1.05, TOPF]], [[tip - 1.05, TOPF], [tip, 7.9]], [[tip, 7.9], [tip + 1.05, TOPF]], [[tip + 1.05, TOPF], [w, TOPF]]]) g.beam([p[0], p[1] + .03, -.1], [q[0], q[1] + .03, -.1], .34, .07, [0, 1, 0], false);
  if (D) { g.tint(0xd9d2c1); for (let x = -w + 1.27; x < w - .5; x += 1.267) g.box(x - .02, 3.85, 0, x + .02, TOPF, .015, 'kbt'); }
  for (const x of [-w + .32, w - .33]) g.mat(L.PAINT, 0xd8d0be).box(x - .3, -1, 0, x + .3, 4.35, .1, 'kb'); g.mat(L.PAINT, 0x5b5247).box(-5.75, 6.16, 0, 4.79, 6.31, .42, 'k'); g.box(-5.7, 5.9, 0, 4.74, 6.16, .16, 'k'); if (D) for (let x = -5.6; x < 4.7; x += .515) g.box(x - .06, 5.72, 0, x + .06, 6.16, .34, 'k');
  g.mat(L.PAINT, 0xd9d1be).box(-5.66, 4.42, 0, 5.46, 5.51, .06, 'k');
  // below: show windows with small panes above them, a door in the middle
  for (const [a, b, s] of bays) { g.mat(L.PAINT, 0x5b5247).box(a, -1, -.2, b, .42, -.05, 'kb'); g.box(a, 2.36, -.2, b, 2.55, -.04, 'k'); g.mat(L.WINDOW, 0xd8d2c0); g.glow = 60; g.seed = 30 + s * 40; g.quad([a, .42, -.15], [b, .42, -.15], [b, 2.36, -.15], [a, 2.36, -.15], [.05, 0, .95, .7]); g.glow = 40; g.quad([a, 2.55, -.15], [b, 2.55, -.15], [b, 3.78, -.15], [a, 3.78, -.15], [0, .1, 1, .6]); if (!D) continue; g.mat(L.PAINT, 0x8f8778); const n = Math.round((b - a) / .37); for (let i = 1; i < n; i++) { const x = lerp(a, b, i / n); g.box(x - .015, 2.55, -.15, x + .015, 3.78, -.11, 'kbt'); } for (const y of [2.86, 3.17, 3.48]) g.box(a, y - .012, -.15, b, y + .012, -.115, 'klr'); for (const x of [lerp(a, b, 1 / 3), lerp(a, b, 2 / 3)]) g.box(x - .03, .42, -.15, x + .03, 2.36, -.09, 'kbt'); }
  g.mat(L.PAINT, 0x6b6153).quad([-.75, 2.35, -.16], [1.45, 2.35, -.16], [1.45, 3.3, -.16], [-.75, 3.3, -.16]); g.mat(L.PAINT, 0x5b5247).quad([-.75, -1, -.17], [1.45, -1, -.17], [1.45, .02, -.17], [-.75, .02, -.17]); g.push().move(0, 0, -.16); for (const x of [-.18, .88]) door(g, x, .02, [F, 0x6b6153, 0x574c40, 0], D, { w: .95, h: 2.2, transom: 0 }); g.pop(); g.mat(L.CONC, 0xe0d8c8).box(-.8, -1, -.2, 1.5, .02, .04, 'kb');
  if (S) {
    S.on(g, S.art('illuminated', 1000, 92, (c, W, H) => { c.fillStyle = '#3b3a36'; c.fillRect(0, 0, W, H); c.strokeStyle = '#efe9da'; c.lineWidth = H * .07; c.strokeRect(H * .06, H * .06, W - H * .12, H - H * .12); c.fillStyle = '#f7f3e7'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = `${H * .82}px "League Gothic", "Arial Narrow", sans-serif`; const t = 'ILLUMINATED SIGNS CO', m = c.measureText(t).width; c.save(); c.translate(W * .038, H * .53); c.scale(W * .934 / m, 1); c.fillText(t, 0, 0); c.restore(); }), -5.6, 4.47, 11.0, .99, .066);
    S.on(g, S.art('whitediamond', 230, 96, (c, W, H) => { c.textAlign = 'center'; c.textBaseline = 'middle'; const f = (t, y, s, k = 1) => { c.font = `${s}px "League Gothic", "Arial Narrow", sans-serif`; c.fillStyle = '#1c1610'; c.fillText(t, W / 2 + 1.5, y + 1.5); c.fillStyle = '#f2ead2'; c.fillText(t, W / 2, y); }; f('WHITE DIAMOND WATER CO', H * .22, H * .3); f('TABLE WATER', H * .52, H * .24); f('PURIFIED BY ELECTRICITY', H * .8, H * .22); }), 2.95, 1.55, 1.9, .79, -.14);
    S.on(g, S.text('5736', .42, .15, { fg: '#efe6cc', shade: '#1c1610', px: 40 }), .67, 2.42, .42, .15, -.15); S.on(g, S.text('5738', .42, .15, { fg: '#efe6cc', shade: '#1c1610', px: 40 }), -.39, 2.42, .42, .15, -.15);
  }
  g.pop(); return { P: [F, 0x5b5247, 0x574c40, 0], st: 'shop', base: 0, ridge: 7, solid: [[X - w, Z - d / 2, X + w + d / 2 * K, Z], [X - w + d / 2 * K, Z - d, X + w + d * K, Z - d / 2]] };
}
