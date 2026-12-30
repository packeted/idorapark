// No. 5965 Shattuck Avenue, which was No. 5979 until about 1913, and the cottage on its right.
// Measured from a period photograph. Some 130 shingle-course lines, the corners, the roof and the uprights were solved together with the camera,
// held to the outline on the 1911 survey; the courses came out five inches apart, which is how such shingles were laid.
// Sizes are in feet: u runs north from the south wall, h up from the ground at the front wall, w toward the street from the front of the living room.
// The back, the north side and the colours are not in the picture. Those are the usual thing for a shingled bungalow of 1909.
import { L, SIZE } from './mat.js';
import { hip } from './houses.js';
import { slab } from './kit.js';
import { vec } from './geo.js';
import { RNG, lerp, clamp, smooth, LANTERNS } from './util.js';
const F = .3048, PI = Math.PI;
/** The house's place in its surveyed frame (metres): south wall, and the front of the living room. */
const XS = -4.30, ZF = 8.41, AT = [-297.83, -554.95, -.043 - PI / 2];
const BELT = 4.58, KNEE = 6.1, OUT = .15, LAP = 5 / 12, UP = 4.9 / 12;      // where the upper shingles kick out over the lower ones, and how much of each course shows
const SH = 0x957d5e, TR = 0x564334, SASH = 0xf2ead8, SHADE = 0xeee4cc, WEATHERED = 0xa59a8a, WALKWAY = 0xe4ddd0;
const EAVE = [2.23, 10.87], RIDGE = [-13.61, 18.74], TAIL = [-31.6, 10.67], U0 = -2.66, U1 = 28.8, PITCH = (RIDGE[1] - EAVE[1]) / (EAVE[0] - RIDGE[0]), DROP = (RIDGE[1] - TAIL[1]) / (RIDGE[0] - TAIL[0]), DECK = .15;
const roofAt = (w) => w > RIDGE[0] ? EAVE[1] + (EAVE[0] - w) * PITCH : RIDGE[1] - (RIDGE[0] - w) * DROP, under = (w) => roofAt(w) - DECK;
/** Dormer: wall, the two eave tips, and the peak, which leans out over them like a prow. */
const DORMER = { w: -1.85, l: [9.29, 14.78], r: [20.42, 14.80], top: [14.91, 17.76], tip: -1.3, nose: 0 }, dormerAt = (u) => u < 14.91 ? lerp(14.78, 17.76, (u - 9.29) / 5.62) : lerp(17.76, 14.80, (u - 14.91) / 5.51);
/** The outside walls, each as you see it from outside, left to right: ends in plan, height of the top along it, and what is cut out of it for windows. */
const WALLS = [
  { a: [0, -54.7], b: [0, -11.8], e: [1, 1], belt: 1, top: [[0, 10.55], [23.1, 10.4], [23.1, under(-31.6)], [41.09, under(-13.61)], [42.9, under(-11.8)]], cut: [[12.95, 4.6, 17.7, 9.3], [21.2, 5.85, 25, 9.1], [27.5, 4.5, 34, 9.5]] },
  { a: [0, -11.8], b: [3.32, -11.8], e: [1, -1], belt: 1, dim: .8, top: [[0, under(-11.8)], [3.32, under(-11.8)]], cut: [[.74, 4.58, 3.26, 9.5]] },
  { a: [3.32, -11.8], b: [3.32, 0], e: [-1, 1], belt: 1, brick: 1, top: [[0, under(-11.8)], [11.8, under(0)]], cut: [[7.1, 6.8, 9.42, 9.5]] },
  { a: [3.32, 0], b: [19.62, 0], e: [1, 1], belt: 1, eave: 1, top: [[0, under(0)], [16.3, under(0)]], cut: [[3.89, 4.5, 12.6, 9.5]] },
  { a: [19.62, 0], b: [19.62, -7.24], e: [1, -1], belt: 1, dim: .6, top: [[0, 10.35], [7.24, 10.35]], cut: [] },
  { a: [19.62, -7.24], b: [27.31, -7.24], e: [-1, 1], dim: .55, top: [[0, 10.35], [7.69, 10.35]], cut: [[1.95, 2, 5.65, 9.45]] },
  { a: [27.31, -7.24], b: [27.31, -54.7], e: [1, 1], belt: 1, top: [[0, under(-7.24)], [6.37, under(-13.61)], [24.36, under(-31.6)], [24.36, 10.4], [47.46, 10.55]], cut: [[7, 4.6, 14, 9.6], [21, 6.1, 24, 9.1], [33, 4.6, 36.2, 9.6], [40, 6.1, 43, 9.1]] },
  { a: [27.31, -54.7], b: [0, -54.7], e: [1, 1], belt: 1, top: [[0, 10.55], [27.31, 10.55]], cut: [[4, 1.4, 7.6, 9.2], [11, 4.6, 14.4, 9.6], [19, 4.6, 22.4, 9.6]] },
  { a: [27.31, 2], b: [27.31, -7.24], lo: 10.25, at: 9.9, dim: .8, top: [[0, under(2)], [9.24, under(-7.24)]], cut: [] },       // the gable over the beam at the end of the porch
];
/** The low wall round the porch. */
const LOW = [{ a: [14.39, 3.5], b: [14.39, 4.35] }, { a: [14.39, 4.35], b: [27.3, 4.35] }, { a: [27.3, 4.35], b: [27.3, -7.24] }, { a: [17.47, 3.5], b: [14.39, 3.5] }].map(q => ({ ...q, e: [1, 1], at: 1.8, top: [[0, 1.93], [99, 1.93]], cut: [] }));
const GABLE = { a: [11.05, DORMER.w], b: [18.87, DORMER.w], lo: 12.85, e: [0, 0], at: 13.11, top: [[0, dormerAt(11.05) - .12], [3.86, 17.62], [7.82, dormerAt(18.87) - .12]], cut: [[1.78, 13.05, 5.95, 15.24]] };
/** The chimney stands two inches out from the wall and steps in four times beside the little window: street edge at each height. */
const CH = [[6.73, -4.72], [7.25, -5.17], [7.74, -5.67], [8.21, -6.08], [99, -7.06]], CHW = -9.87, brickTo = (h) => CH.find(c => h < c[0])[1];
const STEPS = [[14.08, .13], [14.93, .67], [15.78, 1.22], [16.63, 1.76], [17.47, 2.30]], FLOOR = 2.30, POST = .63;

/** The same tools, set out in feet. */
const inFeet = (g) => {
  const f = (p) => [p[0] * F, p[1] * F, p[2] * F];
  return { box: (a, b, c, d, e, k, skip) => g.box(a * F, b * F, c * F, d * F, e * F, k * F, skip), quad: (a, b, c, d, ao, uv) => g.quad(f(a), f(b), f(c), f(d), uv, ao), beam: (a, b, w, h = w, up, caps) => g.beam(f(a), f(b), w * F, h * F, up, caps), rod: (a, b, r, s = r, n = 8, caps) => g.rod(f(a), f(b), r * F, s * F, n, caps), tri: (a, b, c) => g.tri(f(a), f(b), f(c)) };
};
/** Stained trim: smooth and dull. */
const trim = (g) => g.mat(L.ENAMEL, TR, 78);
const dark = (c, k) => [(c >> 16 & 255), (c >> 8 & 255), c & 255].map(v => v * Math.pow(k, 1 / 2.2));
/** Work on a wall seen from outside: t runs left to right along it, h up, z out toward you. */
const onWall = (g, W, fn) => { const x = W.b[0] - W.a[0], z = W.b[1] - W.a[1]; g.push().move(W.a[0] * F, 0, W.a[1] * F).rotY(-Math.atan2(z, x)); fn(Math.hypot(x, z)); g.pop(); };
/** A flat shingled face. The courses keep level right round the house from the belt line. */
const face = (g, p, uo, ao, at = BELT) => { const q = p.map(v => [v[0] * F, v[1] * F, (v[2] || 0) * F]), n = vec.norm(vec.cross(vec.sub(q[1], q[0]), vec.sub(q[2], q[0]))), s = 1 / SIZE[g.lay], i = g.n; p.forEach((v, k) => g.vert(...q[k], ...n, q[k][0] * s + uo, (q[k][1] - at * F) * s, ao ? ao[k] : g.ao)); for (let k = 2; k < p.length; k++) g.face(i, i + k - 1, i + k); };
const topAt = (T, t) => { for (let i = 0; i < T.length - 1; i++) if (T[i + 1][0] > T[i][0] && t <= T[i + 1][0]) return lerp(T[i][1], T[i + 1][1], (t - T[i][0]) / (T[i + 1][0] - T[i][0])); return T[T.length - 1][1]; };
function clad(g, W) {
  onWall(g, W, (l) => {
    const uo = W.a[0] * .37 + W.a[1] * .11, lo = W.lo ?? -3.6, [e0, e1] = W.e || [0, 0]; g.mat(L.SHAKE, dark(SH, W.dim ?? 1));
    for (let i = 0; i < W.top.length - 1; i++) {
      const [t0, y0] = W.top[i], t1 = Math.min(l, W.top[i + 1][0]), y1 = topAt(W.top, t1); if (t1 - t0 < .01) continue;
      if (!W.belt) { face(g, [[t0, lo], [t1, lo], [t1, W.lo ? W.top[i + 1][1] : y1], [t0, y0]], uo, [.8, .8, .7, .7], W.at); continue; }
      const a = t0 < .01 ? -OUT * e0 : t0, b = t1 > l - .01 ? l + OUT * e1 : t1, m = Math.max(KNEE, Math.min(y0, y1) - (W.eave ? 2.6 : 1.6)); face(g, [[t0, lo], [t1, lo], [t1, BELT], [t0, BELT]], uo, [.7, .7, .85, .85]);
      face(g, [[a, BELT, OUT], [b, BELT, OUT], [t1, KNEE], [t0, KNEE]], uo); face(g, [[t0, KNEE], [t1, KNEE], [t1, m], [t0, m]], uo); face(g, [[t0, m], [t1, m], [t1, W.top[i + 1][1]], [t0, y0]], uo, W.eave ? [1, 1, .2, .2] : [1, 1, .5, .5]); g.ao = .5; g.quad([t0 * F, BELT * F, 0], [t1 * F, BELT * F, 0], [b * F, BELT * F, OUT * F], [a * F, BELT * F, OUT * F]); g.ao = 1;
    }
  });
}
/** A sash in the wall plane: pale frame, small panes over a large one, and behind them whatever hangs there: 255 a pale shade with lace below, 253 a dark shade and thinner lace, 128 an ordinary window. */
function sash(g, q, a, b, c, d, D, o = {}) {
  const s = .165, r = .25, [nx, ny] = o.panes || [3, 2], k = o.share ?? .366, z = o.z ?? .11, m = d - (d - b) * k, x0 = a + s, x1 = c - s, y0 = b + r, y1 = d - s;
  g.mat(L.WINDOW, o.cloth ?? SHADE, o.hang ?? 255); g.glow = o.lit ?? 235; g.seed = o.seed ?? 40; g.ao = .85; q.quad([x0 - .03, y0 - .03, z], [x1 + .03, y0 - .03, z], [x1 + .03, y1 + .03, z], [x0 - .03, y1 + .03, z], undefined, o.uv || [0, 0, 1, 1]); g.ao = 1;
  g.mat(L.PAINT, SASH); const Z = z + .075; q.box(a, b, 0, x0, d, Z, 'kb'); q.box(x1, b, 0, c, d, Z, 'kb'); q.box(x0, b, 0, x1, y0, Z, 'klr'); q.box(x0, y1, 0, x1, d, Z, 'klr'); const Y = Z - .03, w = .034;
  if (!D) { if (k < 1) q.box(x0, m - .05, 0, x1, m + .05, Y, 'klr'); return; }
  for (let i = 1; i < nx; i++) { const x = lerp(x0, x1, i / nx); q.box(x - w, k < 1 ? m : y0, 0, x + w, y1, Y, 'kbt'); } for (let i = 1; i < ny; i++) { const y = lerp(k < 1 ? m : y0, y1, i / ny); q.box(x0, y - w, 0, x1, y + w, Y - .004, 'klr'); } if (k < 1) q.box(x0, m - .05, 0, x1, m + .05, Y + .01, 'klr');
}
const frameUp = (g, q, a, b, c, d, z = .22) => { const k = .32; trim(g); q.box(a, b + .2, 0, a + k, d - k, z, 'kbt'); q.box(c - k, b + .2, 0, c, d - k, z, 'kbt'); q.box(a - .03, d - k, 0, c + .03, d, z + .02, 'k'); q.box(a - .1, b, 0, c + .1, b + .2, z + .16, 'k'); };
/** A double-hung window in the same dark casing. */
function hung(g, q, a, b, c, d, D, o = {}) { const k = .32, m = lerp(b + .2, d - k, .5); frameUp(g, q, a, b, c, d, .30); sash(g, q, a + k, m - .08, c - k, d - k, D, { panes: [3, 1], share: 1, uv: [0, .5, 1, 1], hang: 128, z: .185, ...o }); g.push().move(0, 0, -.018); sash(g, q, a + k, b + .24, c - k, m + .06, D, { panes: [1, 1], share: 1, uv: [0, 0, 1, .55], hang: 128, z: .185, ...o }); g.pop(); }

/** A square porch lantern on its bracket: four small panes to a side. */
function lantern(g, q, t, h) {
  const z = .3, r = .185, k = .245; g.mat(L.STEEL, 0x3a3029); q.box(t - .1, h - .1, 0, t + .1, h + .2, .05); q.box(t - .03, h + .30, .02, t + .03, h + .36, z + .03); q.box(t - .24, h + k, z - .24, t + .24, h + k + .05, z + .24); q.box(t - .13, h + k + .05, z - .13, t + .13, h + k + .11, z + .13); q.box(t - .21, h - k - .05, z - .21, t + .21, h - k, z + .21);
  g.mat(L.PAINT, 0xb08d55, 200); g.glow = 255; for (let i = 0; i < 4; i++) { g.push().move(t * F, h * F, z * F).rotY(i * PI / 2); q.quad([-r, -k, r], [r, -k, r], [r, k, r], [-r, k, r]); g.pop(); } g.glow = 0; g.mat(L.STEEL, 0x3a3029);
  for (let i = 0; i < 4; i++) { g.push().move(t * F, h * F, z * F).rotY(i * PI / 2); q.box(-r - .03, -k, r - .03, -r + .02, k, r + .02, 'kbt'); q.box(-.013, -k, r - .01, .013, k, r + .015, 'kbt'); q.box(-r, -.013, r - .01, r, .013, r + .015, 'klr'); g.pop(); }
}
function openings(g, q, D) {
  onWall(g, WALLS[3], () => { // three casements to the living room, over a flower box
    trim(g); for (const [a, c] of [[3.89, 4.19], [6.53, 7.04], [9.34, 9.87], [12.16, 12.57]]) q.box(a, 4.73, 0, c, 9.17, .22, 'kbt'); q.box(3.89, 9.17, 0, 12.57, 9.47, .22, 'kb'); q.box(3.81, 9.47, 0, 12.65, 9.54, .3, 'k');
    [[4.19, 6.53], [7.04, 9.34], [9.87, 12.16]].forEach(([a, c], i) => sash(g, q, a, 4.85, c, 9.17, D, { seed: [37, 96, 171][i], lit: 254 })); g.mat(L.PAINT, SASH); if (D) for (const x of [9.36, 12.18]) for (const y of [5.45, 8.4]) q.box(x - .02, y, 0, x + .05, y + .27, .235, 'k');
    trim(g); q.box(3.7, 4.68, 0, 12.76, 4.85, .3, 'k'); q.box(3.89, 4.45, .72, 12.6, 4.73, .92); q.box(3.89, 4.45, 0, 5.26, 4.73, .72, 'kf'); q.box(11.17, 4.45, 0, 12.6, 4.73, .72, 'kf'); // the shelf is open over the box
    q.box(5.16, 3.51, .74, 11.27, 4.45, .9, 't'); q.box(5.16, 3.51, 0, 5.31, 4.45, .74, 'kft'); q.box(11.12, 3.51, 0, 11.27, 4.45, .74, 'kft'); q.box(5.16, 3.51, 0, 11.27, 3.61, .74, 'klrft'); g.mat(L.SOIL, 0xffffff); q.quad([5.31, 4.4, .74], [11.12, 4.4, .74], [11.12, 4.4, 0], [5.31, 4.4, 0]);
    g.mat(L.PAINT, SASH); const z = .915, H = 4.03, dia = (x, r) => q.quad([x, H - r, z], [x + r, H, z], [x, H + r, z], [x - r, H, z]); for (const x of [5.89, 10.47, 6.95, 9.5]) dia(x, .13); for (const [a, b] of [[7.02, 8.14], [8.32, 9.43]]) q.quad([a, H - .04, z], [b, H - .04, z], [b, H + .04, z], [a, H + .04, z]);
  });
  onWall(g, WALLS[1], () => { trim(g); q.box(.74, 4.75, 0, 1.03, 9.17, .22, 'kbt'); q.box(2.89, 4.75, 0, 3.24, 9.17, .22, 'kbt'); q.box(.7, 9.17, 0, 3.24, 9.49, .24, 'k'); q.box(.64, 4.58, 0, 3.24, 4.86, .36, 'k'); sash(g, q, 1.03, 4.86, 2.89, 9.17, D, { seed: 58, hang: 253, share: .284 }); });
  onWall(g, WALLS[2], () => { frameUp(g, q, 7.1, 6.82, 9.42, 9.49); sash(g, q, 7.42, 7.08, 9.1, 9.17, D, { panes: [3, 2], share: 1, uv: [0, .5, 1, 1], hang: 128, seed: 12 }); });
  const side = (W, list) => onWall(g, W, () => { for (const [a, b, c, d, n = 1] of list) { const w = (c - a + .32 * (n - 1)) / n; for (let i = 0; i < n; i++) { const x = a + i * (w - .32); if (d - b < 3.4) { frameUp(g, q, x, b, x + w, d); sash(g, q, x + .32, b + .26, x + w - .32, d - .32, D, { panes: [2, 2], share: 1, uv: [0, .5, 1, 1], hang: 128, seed: (a * 23 + i * 40) & 255, lit: 170 }); } else hung(g, q, x, b, x + w, d, D, { seed: (a * 23 + b * 7 + i * 60) & 255, lit: 190 }); } } });
  side(WALLS[0], [[27.5, 4.5, 34, 9.5, 2], [21.2, 5.85, 25, 9.1], [12.95, 4.6, 17.7, 9.3, 2]]); side(WALLS[6], [[7, 4.6, 14, 9.6, 2], [21, 6.1, 24, 9.1], [33, 4.6, 36.2, 9.6], [40, 6.1, 43, 9.1]]); side(WALLS[7], [[11, 4.6, 14.4, 9.6], [19, 4.6, 22.4, 9.6]]);
  const leaf = (t0, t1, y0, y1, col, z = .05) => { trim(g); q.box(t0 - .34, y0, 0, t0, y1, z + .1, 'kb'); q.box(t1, y0, 0, t1 + .34, y1, z + .1, 'kb'); q.box(t0 - .4, y1, 0, t1 + .4, y1 + .34, z + .13, 'k'); g.mat(L.PAINT, col); q.quad([t0, y0, z], [t1, y0, z], [t1, y1, z], [t0, y1, z]); q.box(t0, y0, z, t0 + .42, y1, z + .05, 'k'); q.box(t1 - .42, y0, z, t1, y1, z + .05, 'k'); for (const [a, b] of [[0, .75], [2.9, 3.5], [4.5, 4.9], [6.15, y1 - y0]]) q.box(t0 + .42, y0 + a, z, t1 - .42, y0 + b, z + .05, 'klr'); q.box((t0 + t1) / 2 - .16, y0 + .75, z, (t0 + t1) / 2 + .16, y0 + 2.9, z + .045, 'kbt'); };
  onWall(g, WALLS[5], () => { // the front door has six small lights, and a little lantern beside it
    leaf(2.3, 5.05, FLOOR, 9.1, 0x5c4130); g.mat(L.WINDOW, 0x8f8066, 128); g.glow = 254; g.seed = 90; q.quad([2.85, 7.3, .062], [4.4, 7.3, .062], [4.4, 8.42, .062], [2.85, 8.42, .062], undefined, [0, .7, 1, 1]); g.mat(L.PAINT, 0x5c4130); for (const x of [2.72, 3.25, 3.78, 4.31]) q.box(x, 7.25, .05, x + .12, 8.45, .1, 'k'); for (const y of [7.25, 7.8, 8.35]) q.box(2.72, y, .05, 4.43, y + .1, .1, 'k'); g.mat(L.GOLD, 0xd8c8a0).sphere(4.85 * F, 5.2 * F, .14 * F, .1 * F, 8, 6);
    lantern(g, q, 6.4, 7.85);
  });
  onWall(g, WALLS[7], () => { leaf(4.4, 7.2, 1.6, 8.8, 0x5c4130, .2); g.mat(L.PLANK, 0x9a8c7a); for (let i = 0; i < 5; i++) q.box(4, -3, i ? 1.75 + i * .85 : 0, 7.7, 1.5 - i * .55, 2.6 + i * .85, 'kb'); });
}
function chimney(g, q) {
  g.mat(L.BRICK, 0x957a65, 255); let lo = -3; for (const [h, w] of CH.slice(0, 4)) { q.box(3.15, lo, CHW, 3.6, h, w, 'br'); lo = h; } q.box(3.17, lo, CHW, 4.55, 20.25, -7.06, 'btf'); q.quad([3.17, lo, -7.06], [4.55, lo, -7.06], [4.55, 20.25, -7.06], [3.17, 20.25, -7.06], [.5, .5, 1, 1]); // smoke has darkened it toward the roof
  g.mat(L.CONC, 0xd8cdbb); q.quad([3.17, 20.25, -7.06], [4.55, 20.25, -7.06], [4.55, 20.25, CHW], [3.17, 20.25, CHW]); g.mat(L.PAINT, 0x1c1613); q.quad([3.5, 20.26, -7.5], [4.2, 20.26, -7.5], [4.2, 20.26, -9.4], [3.5, 20.26, -9.4]); g.mat(L.STEEL, 0x6a5a4c); q.box(3.05, roofAt(-7.08) - .1, -7.1, 4.67, roofAt(-7.08) + .22, -7.0, 'k');
}
function roof(g, q, D) {
  const A = [.94, .94, 1, 1], soffit = 0x8a6a4c; g.mat(L.ROOF, 0xdcd8d1);
  q.quad([U0, EAVE[1], EAVE[0]], [U1, EAVE[1], EAVE[0]], [U1, RIDGE[1], RIDGE[0]], [U0, RIDGE[1], RIDGE[0]], A); q.quad([U1, TAIL[1], TAIL[0]], [U0, TAIL[1], TAIL[0]], [U0, RIDGE[1], RIDGE[0]], [U1, RIDGE[1], RIDGE[0]], A);
  g.mat(L.PLANK, soffit); g.ao = .5; q.quad([U1, EAVE[1] - DECK, EAVE[0]], [U0, EAVE[1] - DECK, EAVE[0]], [U0, RIDGE[1] - DECK, RIDGE[0]], [U1, RIDGE[1] - DECK, RIDGE[0]]); q.quad([U0, TAIL[1] - DECK, TAIL[0]], [U1, TAIL[1] - DECK, TAIL[0]], [U1, RIDGE[1] - DECK, RIDGE[0]], [U0, RIDGE[1] - DECK, RIDGE[0]]); g.ao = 1;
  g.mat(L.TIMBER, WEATHERED); q.quad([U0, EAVE[1] - DECK, EAVE[0]], [U1, EAVE[1] - DECK, EAVE[0]], [U1, EAVE[1], EAVE[0]], [U0, EAVE[1], EAVE[0]]); for (const [u, s] of [[U0, 1], [U1, -1]]) for (const [p, r] of [[EAVE, RIDGE], [RIDGE, TAIL]]) { const a = [u, p[1] - DECK, p[0]], b = [u, r[1] - DECK, r[0]], c = [u, r[1], r[0]], d = [u, p[1], p[0]]; s > 0 ? q.quad(b, a, d, c) : q.quad(a, b, c, d); }
  // rafter ends under the eave; over the set-back corner they show for their whole length
  if (D) { g.mat(L.PAINT, 0x5a4331); g.ao = .7; const n = 16; for (let i = 0; i < n; i++) { const u = -2.1 + i * 2.02, w1 = u < 3.2 ? -11.7 : -.05; q.beam([u, roofAt(2.05) - DECK - .17, 2.05], [u, roofAt(w1) - DECK - .17, w1], .14, .34); } g.ao = 1; }
  // barge boards, cut off plumb at the foot
  trim(g); const barge = (w0, w1) => { for (const s of [1, -1]) { const o = s > 0 ? -2.5 : 28.64, i = o + s * .15, a = (u, w, k) => [u, roofAt(w) - k, w], f = [[w0, .84], [w1, .84], [w1, .1], [w0, .1]], P = f.map(v => a(o, ...v)), Q = f.map(v => a(i, ...v)), fl = (s > 0) !== (w0 > w1); fl ? q.quad(P[0], P[1], P[2], P[3]) : q.quad(P[1], P[0], P[3], P[2]); g.ao = .6; fl ? q.quad(Q[1], Q[0], Q[3], Q[2]) : q.quad(Q[0], Q[1], Q[2], Q[3]); fl ? q.quad(Q[0], Q[1], P[1], P[0]) : q.quad(Q[1], Q[0], P[0], P[1]); g.ao = 1; const e = w0 > w1; e === (s > 0) ? q.quad(P[0], Q[0], Q[3], P[3]) : q.quad(Q[0], P[0], P[3], Q[3]); } }; barge(2.25, RIDGE[0]); barge(-30.2, RIDGE[0]);
  // the flat part behind, marked P.C. for composition on the survey: open eaves behind a hanging board
  const f0 = -28.4, f1 = -55.3, s0 = -31.45, B = .15; g.mat(L.TARROOF, 0xe6ded2); q.quad([U0, 10.55, s0], [U1, 10.55, s0], [U1, 10.75, f1], [U0, 10.75, f1]); g.mat(L.PLANK, soffit); g.ao = .5; q.quad([U0, 10.6, f1], [U1, 10.6, f1], [U1, 10.4, s0], [U0, 10.4, s0]); q.quad([U0, 10.35, s0], [U1, 10.35, s0], [U1, 10.85, s0], [U0, 10.85, s0]); g.ao = 1; trim(g);
  for (const [u, s] of [[U0, 1], [U1, -1]]) { const i = u + s * B, P = (x) => [[x, 9.97, f1], [x, 9.78, f0], [x, roofAt(f0) - .2, f0], [x, roofAt(s0) - .1, s0], [x, 10.75, f1]], o = P(u), n = P(i), fan = (p, f) => { q.quad(...(f ? [p[3], p[0], p[1], p[2]] : [p[3], p[2], p[1], p[0]])); f ? q.tri(p[0], p[3], p[4]) : q.tri(p[3], p[0], p[4]); }; fan(o, s > 0); g.ao = .6; fan(n, s < 0); q.quad(...(s > 0 ? [o[0], n[0], n[1], o[1]] : [n[0], o[0], o[1], n[1]])); g.ao = 1; q.quad(...(s > 0 ? [o[1], n[1], n[2], o[2]] : [n[1], o[1], o[2], n[2]])); }
  q.quad([U1, 9.97, f1], [U0, 9.97, f1], [U0, 10.75, f1], [U1, 10.75, f1]); g.ao = .6; q.quad([U0, 9.97, f1 + B], [U1, 9.97, f1 + B], [U1, 10.75, f1 + B], [U0, 10.75, f1 + B]); if (D) { g.mat(L.PAINT, 0x5a4331); for (let w = -33; w > -55; w -= 2) for (const [m, n] of [[U0 + B, .05], [27.26, U1 - B]]) q.beam([m, 10.27, w], [n, 10.27, w], .14, .34); } g.ao = 1;
  g.mat(L.TIMBER, WEATHERED); q.beam([U0, RIDGE[1] + .05, RIDGE[0] + .2], [U1, RIDGE[1] + .05, RIDGE[0] + .2], .46, .06, [0, 1, .5]); q.beam([U0, RIDGE[1] + .04, RIDGE[0] - .2], [U1, RIDGE[1] + .04, RIDGE[0] - .2], .46, .06, [0, 1, -.42]);
  // a strip of gutter built up on the slope, right over the front wall
  const a = -1.95, w0 = .32, w1 = .17, w2 = -.12, h0 = roofAt(w0), h1 = h0 + .34; g.mat(L.TIMBER, 0x7a6a58); q.quad([a, h0, w0], [U1, h0, w0], [U1, h1, w1], [a, h1, w1]); q.quad([a, h1, w1], [U1, h1, w1], [U1, h1 + .01, w2], [a, h1 + .01, w2]); q.tri([a, h1, w2], [a, h0, w0], [a, h1, w1]); q.tri([U1, h0, w0], [U1, h1, w2], [U1, h1, w1]);
  // a beam from the living-room corner carries the roof across the recess, with a heavy brace under it
  trim(g); q.box(-2.3, 10.78, .05, 3.4, 11.5, .5); q.beam([3.42, 7.42, .27], [.02, 10.82, .27], .42, .72, [0, 0, 1]);
  g.mat(L.STEEL, 0x5a4636); q.rod([3.2, -.7, -.85], [3.2, 10.5, -.85], .08, .08, 9, false); q.rod([3.2, 10.5, -.85], [3.15, 11.5, -2.3], .08, .08, 9, false); q.rod([3.2, -.32, -.85], [2.95, -.45, -.6], .08, .08, 9); q.rod([-.25, -1.6, -32.8], [-.25, 9.85, -32.8], .165, .165, 10, false);
}
function dormer(g, q, D) {
  const { w, l, r, top, tip, nose } = DORMER, back = (h) => EAVE[0] - (h - EAVE[1]) / PITCH, T = .12, sideTop = [dormerAt(11.05) - T, dormerAt(18.87) - T]; clad(g, GABLE); g.mat(L.SHAKE, SH);
  onWall(g, { a: [11.05, back(sideTop[0])], b: [11.05, w] }, (n) => face(g, [[0, sideTop[0]], [n, 12.85], [n, sideTop[0]]], .3, undefined, 13.11)); onWall(g, { a: [18.87, w], b: [18.87, back(sideTop[1])] }, (n) => face(g, [[0, 12.85], [n, sideTop[1]], [0, sideTop[1]]], .6, undefined, 13.11));
  g.mat(L.ROOF, 0xdcd8d1); q.quad([l[0], l[1], back(l[1])], [l[0], l[1], tip], [top[0], top[1], nose], [top[0], top[1], back(top[1])]); q.quad([r[0], r[1], tip], [r[0], r[1], back(r[1])], [top[0], top[1], back(top[1])], [top[0], top[1], nose]);
  g.mat(L.PLANK, 0x8a6a4c); g.ao = .5; q.quad([l[0], l[1] - T, tip], [l[0], l[1] - T, back(l[1])], [top[0], top[1] - T, back(top[1])], [top[0], top[1] - T, nose]); q.quad([r[0], r[1] - T, back(r[1])], [r[0], r[1] - T, tip], [top[0], top[1] - T, nose], [top[0], top[1] - T, back(top[1])]); g.ao = 1;
  g.mat(L.TIMBER, WEATHERED); q.quad([l[0], l[1] - T, back(l[1])], [l[0], l[1] - T, tip], [l[0], l[1], tip], [l[0], l[1], back(l[1])]); q.quad([r[0], r[1] - T, tip], [r[0], r[1] - T, back(r[1])], [r[0], r[1], back(r[1])], [r[0], r[1], tip]);
  trim(g); for (const [e, s] of [[l, 1], [r, -1]]) { const n = .03, a = [e[0], e[1] - .74, tip + n], b = [top[0], top[1] - .9, nose + n], c = [top[0], top[1] - .02, nose + n], d = [e[0], e[1] - .02, tip + n], k = (p) => [p[0], p[1], p[2] - .17]; s > 0 ? q.quad(a, b, c, d) : q.quad(b, a, d, c); g.ao = .6; s > 0 ? q.quad(k(b), k(a), k(d), k(c)) : q.quad(k(a), k(b), k(c), k(d)); s > 0 ? q.quad(k(a), k(b), b, a) : q.quad(k(b), k(a), a, b); g.ao = 1; s > 0 ? q.quad(k(a), a, d, k(d)) : q.quad(a, k(a), k(d), d); }
  g.mat(L.TIMBER, WEATHERED); q.beam([top[0], top[1] + .04, nose + .05], [top[0], top[1] + .04, back(top[1])], .5, .05);
  onWall(g, GABLE, () => { trim(g); q.box(1.75, 13.3, 0, 2.0, 14.89, .16, 'kbt'); q.box(3.51, 13.3, 0, 4.01, 14.89, .16, 'kbt'); q.box(5.54, 13.3, 0, 5.97, 14.89, .16, 'kbt'); q.box(3.54, 15.2, 0, 3.94, 17.45, .13, 'kbt'); q.box(1.72, 14.89, 0, 6.0, 15.24, .18, 'k'); q.box(1.59, 13.08, 0, 6.08, 13.3, .34, 'k'); for (const a of [2.0, 4.01]) sash(g, q, a, 13.3, a + 1.52, 14.89, D, { panes: [3, 3], share: 1, uv: [0, .66, 1, 1], cloth: 0xb9ab90, seed: 77, lit: 90 }); });
}
function porch(g, q, D) {
  for (const W of LOW) clad(g, W); trim(g); q.box(14.28, 1.9, 3.42, 27.61, 2.43, 4.55); q.box(26.4, 1.9, -7.24, 27.61, 2.43, 3.42, 'f'); g.mat(L.PLANK, 0xc4b49c); g.ao = .85; q.quad([17.47, FLOOR + .05, 3.42], [26.4, FLOOR + .05, 3.42], [26.4, FLOOR + .05, 0], [17.47, FLOOR + .05, 0]); q.quad([19.62, FLOOR + .05, 0], [26.4, FLOOR + .05, 0], [26.4, FLOOR + .05, -7.24], [19.62, FLOOR + .05, -7.24]); g.ao = 1;
  STEPS.forEach(([u, y], i) => { const n = STEPS[i + 1]?.[0] ?? u + .7, d = i ? STEPS[i - 1][1] : -.8; g.mat(L.PLANK, 0xcabba4); q.box(u - .09, y - .11, 0, n + .02, y + .02, 3.5, 'kr'); g.mat(L.PAINT, 0x8a7560); g.ao = .8; q.quad([u, d, 0], [u, d, 3.5], [u, y - .11, 3.5], [u, y - .11, 0]); g.ao = 1; });
  trim(g); for (const [u, w] of [[19.51, 3.72], [26.66, 3.72], [26.66, -2.1]]) q.box(u, 2.43, w, u + POST, 9.43, w + POST, 'bt');   // eight-by-eight posts
  q.box(19.05, 9.43, 3.78, 28.36, 10.19, 4.32); q.box(26.7, 9.43, -7.24, 27.24, 10.19, 3.78, 'f'); q.box(19.56, 9.43, 0, 20.08, 10.19, 3.78, 'fk'); for (const u of [19.1, 21.47, 23.5, 25.91, 28.15]) q.box(u, 10.19, -.1, u + .24, 10.75, 4.9);   // open joists in front of the eave
  g.mat(L.VGROOVE, 0xa08a6c); g.ao = .5; q.quad([19.62, 10.2, -7.24], [27.31, 10.2, -7.24], [27.31, 10.2, .02], [19.62, 10.2, .02]); g.ao = 1;
  // boards between the front posts, with a row of diamonds sawn through them in pairs
  g.push().move(20.14 * F, 0, 4.05 * F); const dia = []; if (D) for (let i = 0; i < 6; i++) for (const s of [-.21, .21]) { const x = 20.71 + i * 1.066 + s - 20.14; dia.push([[x, 3.62], [x + .1, 3.81], [x, 4.0], [x - .1, 3.81]].map(p => [p[0] * F, p[1] * F])); }
  slab(g, [[0, 4.38 * F], [6.52 * F, 4.38 * F]], 6.52 * F, 2.53 * F, { t: .075 * F, m: [L.ENAMEL, TR, 78], holes: dia }); g.pop(); trim(g); q.box(20.1, 4.36, 3.82, 26.7, 4.51, 4.24);
  for (const [a, b] of [[-1.47, 3.72], [-7.24, -2.1]]) { q.box(26.8, 4.36, a, 27.15, 4.51, b); q.box(26.88, 2.75, a, 27.07, 2.87, b); if (D) { const n = Math.round((b - a) / .48); for (let i = 1; i < n; i++) { const w = lerp(a, b, i / n); q.box(26.91, 2.87, w - .06, 27.04, 4.36, w + .06, 'bt'); } } }
  // two hanging baskets and a keg for a plant
  for (const [u, w, y, r] of [[25.73, 3.85, 7.1, .55], [26.95, -3.5, 8.15, .4]]) { g.mat(L.BARK, 0x8a7050).push().move(u * F, y * F, w * F).lathe([[0, 0], [r * .5, .04], [r * .86, r * .55], [r, r * 1.1], [r * .92, r * 1.12]].map(p => [p[0] * F, p[1] * F]), 12); g.mat(L.SOIL, 0xffffff).lathe([[r * .92 * F, r * 1.08 * F], [0, r * 1.14 * F]], 12); g.pop(); if (D) { g.mat(L.STEEL, 0x3a3430); for (let i = 0; i < 3; i++) { const a = i * 2.1; q.rod([u + Math.cos(a) * r, y + r * 1.1, w + Math.sin(a) * r], [u, 9.43, w], .012, .012, 4, false); } } }
  g.push().move(20.25 * F, (FLOOR + .05) * F, .62 * F); g.mat(L.PLANK, 0xf1e8d6).lathe([[.42, 0], [.49, .32], [.5, .6], [.47, 1.0], [.41, 1.0], [.41, .85]].map(p => [p[0] * F, p[1] * F]), 18); g.mat(L.SOIL, 0xffffff).lathe([[.41 * F, .86 * F], [0, .9 * F]], 14); g.mat(L.PAINT, 0xd8cdb8); for (const y of [.12, .78]) g.lathe([[.475, y], [.525, y + .05], [.51, y + .12]].map(p => [p[0] * F, p[1] * F]), 18); g.pop();
}
/** Concrete walks: from a step at the lot line to the porch steps, with a branch curving round the south side to the back. Pairs of edge points. */
const MAIN = [[[7.71, 17.58], [12.37, 17.58]], [[7.87, 16.6], [12.52, 16.6]], [[8.44, 13.3], [12.95, 13.3]], [[8.66, 10], [13.35, 10]], [[8.33, 8], [13.65, 8]], [[7.86, 6.3], [14.0, 5.7]], [[6.9, 2.8], [14.39, 3.5]], [[9.6, 0], [14.08, 0]]];
const BRANCH = [[[6.9, 2.8], [7.86, 6.3]], [[5.6, 2.7], [5.67, 5.44]], [[4, 2.55], [4, 5.2]], [[1.6, 2.32], [2.2, 4.93]], [[.6, 2.16], [.61, 4.71]], [[-.12, 1.93], [-1.14, 4.03]], [[-.85, 1.55], [-2.1, 3.1]], [[-1.42, 1.02], [-2.76, 2.14]], [[-1.95, -.6], [-3.65, -.1]], [[-2.2, -2.8], [-4.15, -2.6]], [[-2.37, -5.3], [-4.5, -5.3]], [[-2.42, -10.8], [-4.98, -10.8]], [[-2.5, -19], [-5.2, -19]], [[-2.5, -27.5], [-5.3, -27.5]], [[-2.5, -37], [-5.3, -37]], [[-2.5, -47], [-5.3, -47]], [[-2.5, -56], [-5.3, -56]]];
const SPLAY = [[[6.45, 20.1], [13.05, 20.1]], [[7.1, 18.8], [12.7, 18.8]], [[7.71, 17.6], [12.37, 17.6]]];
const FALL = [[-75, -1.55], [-54.7, -1.12], [-11.8, -.12], [0, -.06], [4.35, -.33], [9, -.44], [14, -.60], [17.6, -.69], [99, -.7]], fall = (w) => { for (let i = 1; i < FALL.length; i++) if (w <= FALL[i][0]) return lerp(FALL[i - 1][1], FALL[i][1], (w - FALL[i - 1][0]) / (FALL[i][0] - FALL[i - 1][0])); return -.7; };
function walks(g, q, G) {
  const at = (low) => (p) => [p[0], low ? G(p[0], p[1]) + .1 : Math.max(fall(p[1]), G(p[0], p[1]) + .07), p[1]], strip = (S, P) => { for (let i = 0; i < S.length - 1; i++) { const l = Math.hypot(S[i + 1][0][0] - S[i][0][0], S[i + 1][0][1] - S[i][0][1]), m = Math.max(1, Math.round(l / 3)); for (let j = 0; j < m; j++) for (let k = 0; k < 3; k++) { const e = (s, t) => { const a = [lerp(S[i][0][0], S[i + 1][0][0], s), lerp(S[i][0][1], S[i + 1][0][1], s)], b = [lerp(S[i][1][0], S[i + 1][1][0], s), lerp(S[i][1][1], S[i + 1][1][1], s)]; return P([lerp(a[0], b[0], t), lerp(a[1], b[1], t)]); }; q.quad(e(j / m, k / 3), e(j / m, (k + 1) / 3), e((j + 1) / m, (k + 1) / 3), e((j + 1) / m, k / 3)); } } };
  const edge = (S, P, j, deep = .5) => { for (let i = 0; i < S.length - 1; i++) { const l = Math.hypot(S[i + 1][j][0] - S[i][j][0], S[i + 1][j][1] - S[i][j][1]), m = Math.max(1, Math.round(l / 3)); for (let n = 0; n < m; n++) { const e = (s) => P([lerp(S[i][j][0], S[i + 1][j][0], s), lerp(S[i][j][1], S[i + 1][j][1], s)]), a = e(n / m), b = e((n + 1) / m), dn = (p) => [p[0], p[1] - deep, p[2]]; j ? q.quad(dn(a), dn(b), b, a) : q.quad(dn(b), dn(a), a, b); } } };
  const hi = at(false), lo = at(true), PUBLIC = [-20, -10, 0, 10, 20, 32.4].map(u => [[u, 27.35 + u * .015], [u, 19.35 + u * .042]]); g.mat(L.CONC, 0xe9e2d6); g.vo = .3; strip(PUBLIC.map(s => [s[1], s[0]]), (p) => [p[0], G(p[0], p[1]) + .06, p[1]]); g.vo = 0; const y1 = fall(17.58), y0 = G(10, 17.9) - .2; g.mat(L.CONC, WALKWAY); strip(MAIN, hi); strip(SPLAY, lo); edge(MAIN, hi, 0, .75); edge(MAIN, hi, 1, .75); for (const [a, b] of [[7.71, 10.0], [10.03, 12.37]]) q.quad([a, y0, 17.6], [b, y0, 17.6], [b, y1, 17.58], [a, y1, 17.58]); g.uo = .4; strip(BRANCH.map(s => [s[1], s[0]]), hi); edge(BRANCH, hi, 0); edge(BRANCH, hi, 1); g.uo = 0;
  // the board fence across the yard behind the house
  const r = RNG(62); for (let u = -5.7; u < 9; u += .52) { const y = G(u, -62), t = r.range(.8, 1.1); g.mat(L.CEDAR, dark(0x8d7862, t)); const a = y - .3, b = y + 3.25 + r.range(-.05, .05), e = u + .505; q.quad([e, a, -61.96], [e, b, -61.96], [u, b, -61.96], [u, a, -61.96]); q.quad([u, a, -62.04], [u, b, -62.04], [e, b, -62.04], [e, a, -62.04]); q.quad([u, b, -61.96], [e, b, -61.96], [e, b, -62.04], [u, b, -62.04]); } g.mat(L.CEDAR, 0x7d6a56); for (const h of [.7, 2.7]) q.box(-5.8, G(0, -62) + h, -62.2, 9.1, G(0, -62) + h + .3, -62.04); for (const u of [-5.8, .9, 8.9]) q.box(u, G(u, -62) - 1, -62.35, u + .3, G(u, -62) + 3.3, -62.05);
}
const wpt = (u, w) => { const X = XS + u * F, Z = ZF + w * F, c = Math.cos(AT[2]), s = Math.sin(AT[2]); return [AT[0] + X * c - Z * s, AT[1] + X * s + Z * c]; }, level = (T) => T.H(...wpt(9, 0)) + .1 * F;   // absolute height of h = 0
export function bungalow(g, h, D, S, { T, y }) {
  const Y0 = level(T) - y, q = inFeet(g), G = (u, w) => (T.H(...wpt(u, w)) - y - Y0) / F; g.push().move(XS, Y0, ZF);
  for (const W of WALLS) clad(g, W); openings(g, q, D); chimney(g, q); roof(g, q, D); dormer(g, q, D); porch(g, q, D); walks(g, q, G); if (!LANTERNS.length) { const [x, y, z] = g.world([26.02 * F, 7.85 * F, -6.35 * F]); LANTERNS.push({ x, y, z, top: y + 3.45 * F, r: 9, c: [2, 1.4, .78] }); } g.pop(); if (!D) grounds(T, Y0 + y, h);
  const r = (a, b, c, d) => [XS + a * F, ZF + b * F, XS + c * F, ZF + d * F];
  return { P: [SH, TR, TR, 0xffffff], st: 'craft', base: 0, ridge: Y0 + 19 * F, solid: [r(0, -54.7, 27.31, -11.8), r(3.15, -11.9, 27.31, -7.24), r(3.32, -7.3, 19.62, 0), r(14.39, 3.5, 27.4, 4.35), r(26.8, -7.24, 27.4, 4.35), r(8.5, 0, 14.6, .9), r(-5.8, -62.3, 9.2, -61.9)] };
}
/** What goes with the house outside it: lawn, beds and planting, the porch floor to stand on, and the close-up shingles. */
function grounds(T, Y, h) {
  const M = T.ground.town, poly = (p, col, erase) => M.poly(p.map(q => wpt(...q)), col, erase), ring = (S) => [...S.map(s => s[0]), ...S.slice().reverse().map(s => s[1])], put = (sp, u, w, s, up, r) => { const p = wpt(u, w); T.trees.push({ sp, x: p[0], z: p[1], s, r, keep: 1, y: up === undefined ? undefined : Y + up * F }); };
  poly([[-5.6, -61], [-5.6, -3], [-10.5, -1], [-10.5, 19.2], [32.5, 21.2], [32.5, -61]], 'rgb(0,235,0)'); for (const S of [MAIN, BRANCH, SPLAY]) T.pave(ring(S).map(q => wpt(...q)), h); poly([[0, -54.7], [27.3, -54.7], [27.3, 0], [0, 0]], 'rgb(90,0,0)', true);
  poly([[3.4, -.3], [9.4, -.3], [8.8, 2.1], [6.6, 2.55], [4, 2.35], [1.6, 2.1], [.4, 1.9], [-.6, 1.3], [-1.3, .6], [-1.7, -.8], [-2, -3], [-2.2, -6], [-2.3, -11], [-2.3, -56], [.2, -56], [.2, -11.6], [3.4, -11.6]], 'rgb(0,0,235)', true); poly([[27.6, -8], [27.6, 4.8], [28.7, 4.8], [28.7, -8]], 'rgb(0,0,215)', true);
  put('shrub', 8.0, 1.5, .60, undefined, 1); put('shrub', 8.2, 1.35, .56, undefined, 2.4); put('shrub', 8.1, 1.5, .44, undefined, 4.1); const r = RNG(5965); for (let u = 4; u < 7; u += .55) put(r.pick(['fern', 'bed', 'bed']), u, r.range(.6, 1.9), r.range(.14, .24)); for (let w = -.4; w > -11; w -= .7) put(r.pick(['bed', 'fern', 'bed']), r.range(.2, 2.4), w, r.range(.14, .3)); for (let w = -12; w > -53; w -= r.range(.7, 1.6)) put(r.pick(['fern', 'bed', 'rose', 'bed']), r.range(-1.3, -.7), w, r.range(.14, .32));
  for (const [u, s] of [[10.98, .24], [12.1, .14], [13.7, .18], [9.6, .1]]) put('rose', u, .42, s, 4.36); put('fern', 25.73, 3.85, .36, 7.62); put('fern', 26.95, -3.5, .26, 8.5); put('phormium', 20.25, .62, .2, 3.2); put('phormium', 25.7, 2.9, .3, FLOOR + .05); for (let u = 29; u < 32; u += 1.1) put(r.pick(['rose', 'shrub']), u, r.range(-14, -4), r.range(.3, .5));
  const [cx, cz] = wpt(13, 6); T.clear.push([cx, cz, 12], [...wpt(13, 24), 9], [...wpt(-4, 30), 8], [...wpt(4, 20), 9], [-318.4, -573.4, 4], [-319.9, -570.5, 3], [-341.5, -582.6, 4]);   // the picture shows no trees in front or over the roof
  // floors to climb: each step, then the porch
  const fl = (p, up) => { const q = p.map(v => wpt(...v)), xs = q.map(v => v[0]), zs = q.map(v => v[1]); T.floors.push({ p: q, y: Y + up * F, b: [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)] }); }, rect = (a, b, c, d) => [[a, b], [c, b], [c, d], [a, d]]; STEPS.forEach(([u, y], i) => fl(rect(u, 0, STEPS[i + 1]?.[0] ?? 19.7, 3.6), y)); fl(rect(19.5, -7.24, 27.4, 4.35), FLOOR + .05); T.posts.push(wpt(20.25, .5));
  T.close.push({ x: cx, z: cz, r: 42, make: (g) => carve(g, Y) });
}
/** Every shingle on the walls and the street side of the roof by itself: random widths, tones that vary a little, butts not quite level. */
function* carve(g, Y) {
  g.push().move(AT[0], Y, AT[1]).rotY(-AT[2]).move(XS, 0, ZF); const r = RNG(1909), C = [SH >> 16 & 255, SH >> 8 & 255, SH & 255];
  const put = (x0, x1, y0, y1, z0, z1, c, [lo, hi] = [1, .78]) => { // one shingle, its grain running up; lo and hi are the light at its foot and head
    g.col = c; g.uo = r() * 7; g.vo = r() * 7; const a = x0 * F, b = (x1 - .012) * F, p = y0 * F, t = y1 * F, u = z0 * F, v = z1 * F, s = t - .095 * F, w = lerp(u, v, (s - p) / (t - p)); g.quad([b, p, u], [b, s, w], [a, s, w], [a, p, u], undefined, [lo, hi, hi, lo]); g.quad([b, s, w], [b, t, v], [a, t, v], [a, s, w], undefined, [hi, .4 * hi, .4 * hi, hi]); g.ao = .4 * lo; g.quad([a, p, 0], [b, p, 0], [b, p, u], [a, p, u]); g.ao = 1;
  };
  /** Lay one course over the spans given, breaking them round whatever is cut out. */
  const course = (spans, y0, y1, th, off0, off1, lo, hi, tone, ao) => { for (const [a, b, p = y0, t = y1] of spans) { let x = a; while (x < b - .02) { let w = lo + (hi - lo) * r(); if (b - x - w < lo * .7) w = b - x; put(x, x + w, p + r.range(-.01, .01), t + .02, off0 + th, off1 + .014, tone(), ao); x += w; } } };
  const minus = (spans, a, b) => spans.flatMap(([p, t, ...k]) => b <= p || a >= t ? [[p, t, ...k]] : [[p, a, ...k], [b, t, ...k]].filter(q => q[1] - q[0] > .03));
  const brown = (dim) => () => { const v = r(), k = (.83 + .30 * v + (v > .93 ? .16 : v < .06 ? -.14 : 0)) * dim, h = r.range(-.014, .014), m = Math.pow(k, 1 / 2.2) * 1.02; return [clamp(C[0] * m * (1 + h), 0, 255), clamp(C[1] * m, 0, 255), clamp(C[2] * m * (1 - h * 1.5), 0, 255)]; };
  let n = 0; for (const W of [...WALLS, ...LOW, GABLE]) {
    const l = Math.hypot(W.b[0] - W.a[0], W.b[1] - W.a[1]), T = W.top, hi = Math.max(...T.map(p => p[1])), foot = W.lo ?? Math.min(-.45, Math.min(W.a[1], W.b[1]) * .0215 - .4), [e0, e1] = W.e || [0, 0], tone = brown(W.dim ?? 1), row = (k) => W.at !== undefined ? W.at + k * LAP : BELT + k * (k < 0 ? LAP : UP); g.push().move(W.a[0] * F, 0, W.a[1] * F).rotY(-Math.atan2(W.b[1] - W.a[1], W.b[0] - W.a[0])); g.mat(L.CEDAR, SH);
    for (let k = Math.floor((foot - (W.at ?? BELT)) / LAP); row(k) < hi - .06; k++) {
      const y0 = Math.max(row(k), W.lo ?? -99), y1 = row(k + 1), my = lerp(y0, y1, .3), o = (y) => W.belt && y > BELT - .001 ? OUT * Math.max(0, 1 - (y - BELT) / (KNEE - BELT)) : 0, z0 = o(y0), z1 = k < 0 ? 0 : o(y1); if (y1 - y0 < .04) continue; let s = [];
      for (let i = 0; i < T.length - 1; i++) { const [a, p] = T[i], b = Math.min(l, T[i + 1][0]), t = T[i + 1][1]; if (b - a < .01) continue; if (p <= my && t <= my) continue; const at = a + (my - p) / (t - p) * (T[i + 1][0] - a); s.push(p > my && t > my ? [a, b] : p > my ? [a, Math.min(b, at)] : [at, b]); }
      s = s.reduce((q, v) => { const e = q[q.length - 1]; if (e && v[0] - e[1] < .01) e[1] = v[1]; else q.push(v.slice()); return q; }, []); if (s.length) { if (s[0][0] < .01) s[0][0] = -(z0 + .05) * e0; const e = s[s.length - 1]; if (e[1] > l - .01) e[1] = l + (z0 + .05) * e1; } if (W.brick) s = minus(s, CHW - W.a[1], brickTo(my) - W.a[1]);
      const more = []; for (const [a, p, b, t] of W.cut) { const A = a + .05, P = p + .05, B2 = b - .05, Q = t - .05; if (y1 <= P || y0 >= Q) continue; const inside = s.some(q => q[0] < A && q[1] > B2); s = minus(s, A, B2); if (inside && P - y0 > .05) more.push([A, B2, y0, P]); if (inside && y1 - Q > .05) more.push([A, B2, Q, y1]); }
      const lit = (y) => W.eave ? .3 + .7 * smooth(1.2, 2.9, hi - y) : W.belt ? clamp(.36 + .64 * smooth(0, W.a[1] === W.b[1] ? 2.4 : 3, hi - y)) : W.at === undefined ? .6 : 1, a0 = lit(y0); course([...s, ...more], y0, y1, .042, z0, z1, .34, 1.2, tone, k === -1 && W.belt ? [.85 * a0, .45] : [a0, .96 * lit(y1)]); if (++n % 3 === 0) yield;
    } g.pop();
  }
  // the roof: the street side of the ridge and both sides of the dormer
  const grey = () => { const k = .82 + .30 * r(), h = r.range(-.03, .04), m = Math.pow(k, 1 / 2.2); return [160 * m * (1 + h), 148 * m, 132 * m * (1 - h)]; }, ph = Math.atan(PITCH), cs = Math.cos(ph), X = .375, up = (w) => (EAVE[0] - w) / cs, S = up(RIDGE[0]), { l, r: rt, top, w: dw, tip, nose } = DORMER, back = (h) => EAVE[0] - (h - EAVE[1]) / PITCH; g.mat(L.CEDAR, 0xffffff);
  g.push().move(U0 * F, EAVE[1] * F, EAVE[0] * F).rotX(ph - PI / 2); const d0 = up(dw), d1 = up(back(l[1])), d2 = up(back(top[1])), c0 = up(-7.06), c1 = up(CHW);
  for (let y = -.06; y < S - .05; y += X) { let s = [[0, U1 - U0]]; const m = y + X * .4; if (m > d0 && m < d1) s = minus(s, 11.05 - U0, 18.87 - U0); else if (m >= d1 && m < d2) { const t = (m - d1) / (d2 - d1); s = minus(s, lerp(l[0] + .15, top[0], t) - U0, lerp(rt[0] - .15, top[0], t) - U0); } if (m > c0 && m < c1) s = minus(s, 3.17 - U0, 4.55 - U0); if (m > up(.3) && m < up(-.1)) continue; course(s, y, Math.min(y + X, S), .05, 0, 0, .26, .62, grey); if (++n % 3 === 0) yield; } g.pop();
  for (const [e, side] of [[l, 1], [rt, -1]]) { const a = Math.atan2(top[1] - e[1], Math.abs(top[0] - e[0])), H = Math.hypot(top[1] - e[1], top[0] - e[0]), b0 = back(e[1]), b1 = back(top[1]); g.push().move(e[0] * F, e[1] * F, 0).rotY(-side * PI / 2).rotX(a - PI / 2); for (let y = -.05; y < H - .05; y += X) { const t = clamp((y + X * .5) / H), f = lerp(tip, nose, t) + .06, k = lerp(b0, b1, t); course(side > 0 ? [[k, f]] : [[-f, -k]], y, Math.min(y + X, H), .05, 0, 0, .26, .62, grey); if (++n % 3 === 0) yield; } g.pop(); }
  g.uo = g.vo = 0; g.pop();
}

// ---- the cottage on the right -------------------------------------------------------------------
/** Only its south side shows in the photograph: a porch behind a clapboarded parapet, a round column, a hipped roof and a chimney with a tall iron pipe. The rest is plain work of the 1900s. */
export function cottage(g, h, D, S, { T, y, wp }) {
  const X = (u) => -17.615 + u * F, Z = (w) => 4.985 + w * F, x0 = X(46.2), x1 = 3.81, z0 = Z(-47.6), z1 = 7.77, px = X(42.4), a = Z(-22.9), b = Z(-7.8), Y0 = level(T) - y, P = [0xa29c8d, 0xf6f1e4, 0x4a5548, 0xf0e9dd], H = (v) => Y0 + v * F, fl = H(3.0), top = H(11.2); const G = (X, Z) => T.H(...wp(X, Z)) - y;
  const wall = (p, r, lo, hi, lay = L.CLAP, col = P[0]) => { const l = Math.hypot(r[0] - p[0], r[1] - p[1]); g.push().move(p[0], 0, p[1]).rotY(-Math.atan2(r[1] - p[1], r[0] - p[0])); g.mat(lay, col).quad([0, lo, 0], [l, lo, 0], [l, hi, 0], [0, hi, 0], undefined, [.85, .85, .75, .75]); return l; };
  const pane = (x, y0, w, hh, seed, c = .13) => { g.mat(L.PAINT, P[1]); g.box(x - w / 2 - c, y0, 0, x - w / 2, y0 + hh, .06, 'kbt'); g.box(x + w / 2, y0, 0, x + w / 2 + c, y0 + hh, .06, 'kbt'); g.box(x - w / 2 - c, y0 + hh, 0, x + w / 2 + c, y0 + hh + .2, .07, 'k'); g.box(x - w / 2 - c - .05, y0 + hh + .2, 0, x + w / 2 + c + .05, y0 + hh + .26, .14, 'k'); g.box(x - w / 2 - c - .05, y0 - .08, 0, x + w / 2 + c + .05, y0, .12, 'k'); g.mat(L.WINDOW, 0xefe6d2); g.glow = 170; g.seed = seed; g.quad([x - w / 2, y0, .015], [x + w / 2, y0, .015], [x + w / 2, y0 + hh, .015], [x - w / 2, y0 + hh, .015], [0, 0, 1, 1]); g.mat(L.PAINT, 0xf3ecdc); const t = .045, m = y0 + hh * .5; for (const X of [x - w / 2, x + w / 2 - t]) g.box(X, y0, 0, X + t, y0 + hh, .035, 'kbt'); for (const Y of [y0, m - .02, y0 + hh - t]) g.box(x - w / 2, Y, 0, x + w / 2, Y + t, .052, 'klr'); };
  const base = (p, r) => { const l = wall(p, r, H(-5), fl - .1, L.CLAP, 0xb5ae9d); g.mat(L.PAINT, P[1]).box(-.03, fl - .14, 0, l + .03, fl + .04, .06, 'k'); g.pop(); }, body = (p, r, list) => { base(p, r); const l = wall(p, r, fl, top); if (D) { g.mat(L.PAINT, P[1]); g.box(-.02, fl, 0, .12, top, .03, 'kbt'); g.box(l - .12, fl, 0, l + .02, top, .03, 'kbt'); g.box(-.02, top - .24, 0, l + .02, top, .04, 'k'); } list.forEach(([t, w, hh = 1.65, y0 = .75], i) => pane(t < 1 ? t * l : t, fl + y0, w, hh, (i * 67 + l * 31) & 255)); g.pop(); };
  const at = (w) => Z(w) - z0; body([x0, z1], [x1, z1], [[.2, .8], [.36, .8], [.78, 1.3]]); body([x1, z1], [x1, z0], [[.15, .85], [.4, .85], [.62, .6, .9, 1.45], [.85, .85]]); body([x1, z0], [x0, z0], [[.25, .8], [.75, .8]]); body([x0, z0], [x0, z1], [[at(-39.9), .72, .56, 1.6], [at(-30.3), .62, .78, 1.42], [.9, .85]]);
  // the porch on the south side: steps at the street end, a window facing the street at the other
  base([px, a], [px, b]); wall([x0, a - .1], [px, a - .1], H(-5), top); g.pop(); wall([px, a - .1], [px, a], H(-5), top); g.pop(); wall([px, a], [x0, a], fl, top); pane(X(45.05) - px, H(5.89), 1.4 * F, 4.18 * F, 31, .14); g.pop(); g.mat(L.PLANK, 0xa39584).box(px, fl - .1, a, x0, fl, b, 'b');
  g.push().move(px, 0, a).rotY(-PI / 2); const n = b - a; g.mat(L.PAINT, P[0]); const m = D ? 14 : 1, u0 = fl + .02, u1 = H(5.8); if (D) for (let i = 0; i < m; i++) { const p = lerp(u0, u1, i / m), t = lerp(u0, u1, (i + 1) / m); g.quad([0, p, .035], [n, p, .035], [n, t, .012], [0, t, .012], undefined, [1, 1, .75, .75]); g.ao = .4; g.quad([0, p, 0], [n, p, 0], [n, p, .035], [0, p, .035]); g.ao = 1; } else g.quad([0, u0, .02], [n, u0, .02], [n, u1, .02], [0, u1, .02]); g.quad([n, u0, -.1], [0, u0, -.1], [0, u1, -.1], [n, u1, -.1]); g.mat(L.PAINT, P[1]).box(-.05, u1, -.16, n + .05, u1 + .06, .09); g.pop();
  for (const Q of [Z(-21.7), b - .14]) { g.mat(L.PAINT, P[1]).push().move(px + .13, u1 + .06, Q); const c = top - .16 - u1 - .06; g.lathe([[.14, 0], [.14, .05], [.115, .08], [.11, c * .35], [.095, c - .16], [.115, c - .14], [.10, c - .1], [.13, c - .04]], 14); g.box(-.16, c - .04, -.16, .16, c + .01, .16); g.pop(); } g.mat(L.PAINT, P[1]).box(px - .04, top - .16, a, px + .3, top + .1, b + .05); g.box(px, top - .16, b - .24, x0, top + .1, b + .05); g.mat(L.VGROOVE, 0xdfd6c2); g.ao = .6; g.quad([px, top - .02, a], [x0, top - .02, a], [x0, top - .02, b], [px, top - .02, b]); g.ao = 1;
  hip(g, x0, z0, x1, z1, H(12.2), .66, .45, P, D); hip(g, px, a, px + 5.2, b, H(12.2), .72, .4, P, D);
  g.mat(L.BRICK, 0xdfe6dc).box(X(46.75), H(12), Z(-28.3), X(48.35), H(19.2), Z(-26), 'b'); g.mat(L.STEEL, 0x4a403a).rod([X(47.45), H(19), Z(-27.2)], [X(47.45), H(24.75), Z(-27.2)], .077, .077, 10);
  const go = Math.max(1, Math.round((fl - G(px + .55, b + .8)) / .18)), rs = (fl - G(px + .55, b + .8)) / go; for (let i = 0; i < go; i++) { const t = fl - (i + 1) * rs; g.mat(L.PLANK, 0xa39584).box(px + .08, G(px, b) - .5, b, x0 - .02, t, b + .28 * (i + 1), 'kb'); } g.mat(L.CONC, 0xe4ddd0); const zs = b + .28 * go, zl = 10.95; for (let i = 0; i < 10; i++) { const s0 = lerp(zs - .1, zl, i / 10), s1 = lerp(zs - .1, zl, (i + 1) / 10), X = [px + .05, x0 - .02]; g.quad([X[0], G(X[0], s1) + .04, s1], [X[1], G(X[1], s1) + .04, s1], [X[1], G(X[1], s0) + .04, s0], [X[0], G(X[0], s0) + .04, s0]); }
  if (!D) { const M = T.ground.town, poly = (p, col, e) => M.poly(p.map(v => wp(...v)), col, e), put = (sp, X, Z, s, up) => { const p = wp(X, Z); T.trees.push({ sp, x: p[0], z: p[1], s, keep: 1, y: up }); }; poly([[x0 + .1, 7.9], [4.6, 7.9], [4.6, 11.3], [-7.2, 10.9], [-7.2, -9], [px - .1, -9], [px - .1, 3.6]], 'rgb(0,235,0)'); g.hard([px + .05, zs - .1], [x0, zs - .1], [x0, 11.4], [px + .05, 11.4]); poly([[px - .6, a - 5], [px - .08, a - 5], [px - .08, b], [px - .6, b]], 'rgb(0,0,225)', true); const r = RNG(83); for (let Z = a - 5; Z < b - .2; Z += r.range(.5, 1.1)) put(r.pick(['fern', 'bed', 'rose', 'fern']), px - .34, Z, r.range(.16, .34)); for (let X = -2.9; X < 3.4; X += r.range(.7, 1.1)) put(r.pick(['rose', 'shrub', 'hydrangea']), X, z1 + .55, r.range(.5, .8)); put('hydrangea', px + .12, Z(-19.6), .24, y + u1 + .05); T.clear.push([...wp(-1, 9.5), 7]); }
  return { P, st: 'hip', base: fl, ridge: H(20), solid: [[x0, z0, x1, z1], [px, a - .1, px + .2, b], [px, a - .1, x0, a + .1]] };
}
