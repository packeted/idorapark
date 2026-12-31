// Idora Park, the ground between the buildings: the stucco wall on Telegraph Avenue, the terrace and stairs behind the gate, lawns, beds and
// trees, the cement pavilion, the old wooden band stand, the grotto and the bears' pen.
//
// What this rests on. The wall with its piers, tile coping and spouts, the round lawns, the group of trees by the merry-go-round and the tall
// picket pen are in the bird's-eye drawing of the park the Oakland Tribune printed in 1910; the drawing is free-hand, so everything in it was
// placed from the nearest building the survey of 1911 fixes, and may be ten metres out. The stairs, the parapet and the roof that runs out over them are
// on a tinted postcard taken from the south; the width of the walk, the edges of the lawns and the dark trees on the left are on another, taken
// from the top of the stairs. The trees by the station and the rink come from three more cards whose cameras were solved on the survey.
import { L } from './mat.js';
import { vec } from './geo.js';
import { S, edge, walls, arch, slab, tiles, hipTiles, over, globe, groundBench, TILES } from './kit.js';
import { bulbs, sign } from './park1.js';
import { rocks } from './park2.js';
import { bayTree } from './portal.js';
import { lerp, RNG, TAU, inPoly, offsetPoly } from './util.js';
const PI = Math.PI, LAWN = 'rgb(255,0,0)', BED = 'rgb(0,0,255)', NO = 'rgb(0,0,0)';
/** The gate's own frame: x metres north along its street front, z metres out toward Telegraph Avenue. */
const A0 = S(1449, 897), B0 = S(1464, 828), LG = Math.hypot(B0[0] - A0[0], B0[1] - A0[1]), UX = [(B0[0] - A0[0]) / LG, (B0[1] - A0[1]) / LG], UZ = [-UX[1], UX[0]];
export const atGate = (x, z) => [A0[0] + UX[0] * x + UZ[0] * z, A0[1] + UX[1] * x + UZ[1] * z];
/** The frame of the main walk: s metres from the gate toward the theatre, o metres to its north side. */
const G0 = S(1398, 850), T0 = S(1090, 772), D0 = vec.norm([T0[0] - G0[0], 0, T0[1] - G0[1]]);
export const mallAt = (s, o) => [G0[0] + D0[0] * s - D0[2] * o, G0[1] + D0[2] * s + D0[0] * o];
/** How far along the walk its cement begins, at the foot of the stairs. */
export const FOOT = 5;

// ---- the wall on Telegraph Avenue ------------------------------------------------------------------
const BUFF = 0xe9d6bf, NE = [27.03, -341.38], SE = [-45.16, -36.2];
export const street = (z) => [lerp(NE[0], SE[0], (z - NE[1]) / (SE[1] - NE[1])), z];
/** A point d metres behind that wall. */
const behind = (z, d) => { const p = street(z); return [p[0] - UZ[0] * d, p[1] - UZ[1] * d]; };
/** The two runs of it: from 56th Street to the gate's corner pavilion, and from the gate's north room to the arcade. */
export const RUNS = [[SE, street(S(0, 992.6)[1])], [street(S(0, 801.3)[1]), street(S(0, 446)[1])]];
export function streetWall(P) {
  const g = P.g('fence'), H = 3.0;
  for (const [A, B] of RUNS) {
    const l0 = Math.hypot(B[0] - A[0], B[1] - A[1]), n = Math.round(l0 / 9), q = (t) => [lerp(A[0], B[0], t), lerp(A[1], B[1], t)], Y = (i) => P.H(...q((Math.min(n - 1, Math.max(0, i)) + .5) / n)), ry = Math.atan2(-(B[1] - A[1]), B[0] - A[0]);
    for (let i = 0; i < n; i++) edge(g, q(i / n), q((i + 1) / n), Y(i), (l) => { // every bay is level; the ground falls seven centimetres from one to the next
      g.mat(L.STUCCO, BUFF).box(0, -.7, -.13, l, H, .13, 'btlr'); g.mat(L.STUCCO, 0xc9b59b).box(0, -.7, .13, l, .36, .17, 'kblr').box(0, -.7, -.17, l, .36, -.13, 'fblr'); g.mat(L.STUCCO, 0xf2e6d2).box(0, H - .14, -.2, l, H, .2, 'lrt');
      tiles(g, [0, H, .36], [l, H, .36], [l, H + .24, 0], [0, H + .24, 0], { col: TILES }); tiles(g, [l, H, -.36], [0, H, -.36], [0, H + .24, 0], [l, H + .24, 0], { col: TILES }); g.mat(L.TILE, over(0xf8f0ed, TILES)).rod([0, H + .29, 0], [l, H + .29, 0], .08, .08, 6, false);
      for (const u of [.2, .5, .8]) { g.mat(L.TILE, over(0xf0e8e5, TILES)).rod([l * u, H - .30, .12], [l * u, H - .34, .33], .05, .055, 7); }
    });
    for (let i = 0; i <= n; i++) { const [x, z] = q(i / n), y = Math.max(Y(i - 1), Y(i)); g.at(x, y, z, ry, g => { g.mat(L.STUCCO, 0xf0e0ca).cbox(0, -.8, 0, .64, H + 1.24, .64, 'bt'); g.mat(L.STUCCO, 0xd2bfa6).cbox(0, -.8, 0, .74, 1.24, .74, 'b'); g.mat(L.STUCCO, 0xf6ecdc).cbox(0, H + .44, 0, .8, .12, .8); hipTiles(g, -.32, -.32, .32, .32, H + .56, .28, .1, { col: TILES }); }); }
  }
  // young trees at the curb, tied up in slatted guards like the one the photograph of 1912 shows by the gate
  const posts = P.W.posts || [], ok = (p) => posts.every(o => Math.hypot(o[0] - p[0], o[1] - p[1]) > 2.4), r = RNG(56);
  for (const [z0, z1, n] of [[-41, -146, 9], [-184, -256, 6]]) for (let i = 0; i < n; i++) { let p = null; for (let k = 0; k < 9 && !p; k++) { const [x, z] = street(lerp(z0, z1, (i + .5) / n) + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * .8), c = [x + UZ[0] * 4.8, z + UZ[1] * 4.8]; if (ok(c)) p = c; } if (p) guarded(P, ...p, r.range(.62, .84), ry0); }
}
const ry0 = Math.atan2(-(SE[1] - NE[1]), SE[0] - NE[0]);
/** The guard round a street tree, as the photograph of 1912 shows it: four leaning slats, a rail near the top and boards at the foot. x, y, z: its foot in the current frame. */
export function guard(g, x, y, z) {
  g.push().move(x, y, z); g.mat(L.TIMBER, 0xa39882); for (const a of [-1, 1]) for (const b of [-1, 1]) g.beam([a * .27, -.05, b * .27], [a * .185, 1.86, b * .185], .045, .075);
  for (const [h, r, w] of [[1.80, .20, .085], [.03, .30, .11]]) { g.beam([-r, h, -r], [r, h, -r], .025, w); g.beam([-r, h, r], [r, h, r], .025, w); g.beam([-r, h, -r], [-r, h, r], .025, w); g.beam([r, h, -r], [r, h, r], .025, w); } g.pop();
}
/** A street tree in its guard. */
export function guarded(P, x, z, k, ry = 0) { P.plant('avenue', x, z, k); P.g('fence').at(x, P.H(x, z), z, ry, g => guard(g, 0, 0, 0)); }

// ---- the terrace behind the gate ------------------------------------------------------------------
/** Four steps down into the park: straight ahead to the walk, and one flight either side. The postcard shows the flight on the south, fanned out at its foot, with a white parapet beside it. */
export function terrace(P) {
  const g = P.g('gate'), y = P.H(...S(1430, 858)), T = .024, R = (T + .60) / 4, W0 = -15.9, xs = -4.7, xn = LG + 4.42, w = (a) => a.map(q => atGate(...q));
  const z0 = (G0[0] - A0[0]) * UZ[0] + (G0[1] - A0[1]) * UZ[1], xm = (() => { const s = (W0 - z0) / (D0[0] * UZ[0] + D0[2] * UZ[1]), p = mallAt(s, 0); return (p[0] - A0[0]) * UX[0] + (p[1] - A0[1]) * UX[1]; })();
  edge(g, A0, B0, y, () => {
    const box = (q, top, skip, col = 0xf0e8dc) => { g.mat(L.CONC, col).box(q[0], -1.15, q[1], q[2], top, q[3], skip); }; box([-.02, W0, LG + .02, -11.55], T, 'bf'); box([xs, W0, 0, -10.46], T, 'bfr'); box([LG, W0, xn, -10.46], T, 'bfl');
    P.walk(w([[xs, W0], [xn, W0], [xn, -10.46], [LG, -10.46], [LG, -11.5], [0, -11.5], [0, -10.46], [xs, -10.46]]), y + T);
    const fan = (side, c, wd) => { for (let k = 1; k < 4; k++) { const d = .36 * k, f = wd / 2 + .3 * k, q = side === 'w' ? [c - f, W0 - d, c + f, W0] : side === 's' ? [xs - d, c - f, xs, c + f] : [xn, c - f, xn + d, c + f], top = T - R * k; box(q, top, { w: 'bf', s: 'br', n: 'bl' }[side], [0, 0xe9e0d2, 0xe4dbcc, 0xdfd5c6][k]); P.walk(w([[q[0], q[1]], [q[2], q[1]], [q[2], q[3]], [q[0], q[3]]]), y + top); } }; fan('w', xm, 4.8); fan('s', -12.4, 2.8); fan('n', -12.4, 2.8);
    // the parapet, whitewashed, with a square post at every opening
    const stop = (q) => P.solid(w([[q[0], q[1]], [q[2], q[1]], [q[2], q[3]], [q[0], q[3]]])), run = (q) => { g.mat(L.STUCCO, 0xf6f1e6).box(q[0], -1.15, q[1], q[2], T + .78, q[3], 'bt'); g.mat(L.CONC, 0xfaf6ec).box(q[0] - .05, T + .78, q[1] - .05, q[2] + .05, T + .86, q[3] + .05); stop(q).top = y + T + .86; }, pier = (x, z) => { const q = [x - .25, z - .25, x + .25, z + .25]; g.mat(L.STUCCO, 0xf6f1e6).box(q[0], -1.15, q[1], q[2], T + .98, q[3], 'bt'); g.mat(L.CONC, 0xfaf6ec).box(q[0] - .06, T + .98, q[1] - .06, q[2] + .06, T + 1.07, q[3] + .06); g.push().move(x, T + 1.07, z).lathe([[.2, 0], [.13, .06], [.0, .12]], 4, true).pop(); stop(q).top = y + T + 1.07; };
    const zw = [W0 - .015, W0 + .25]; run([xs, zw[0], xm - 2.88, zw[1]]); run([xm + 2.88, zw[0], xn, zw[1]]); for (const a of [-2.67, 2.67]) pier(xm + a, W0 + .13); for (const [a, b, x] of [[xs - .015, xs + .25, xs + .12], [xn - .25, xn + .015, xn - .12]]) { run([a, zw[1], b, -14.3]); pier(x, -14.07); pier(x, -10.73); pier(x, W0 + .13); }
    for (const a of [-1, 1]) { const p = g.world([xm + a * 3.7, T, W0 + .95]); bayTree(P, g, xm + a * 3.7, T, W0 + .95); P.ringSolid(p[0], p[2], .34, 8); }
  });
  { const p = atGate(xs - 2.1, -10.0); P.g('gate').at(p[0], P.H(...p), p[1], 0, g => bayTree(P, g, 0, 0, 0)); P.ringSolid(p[0], p[1], .34, 8); }
}

// ---- lawns, beds and trees ------------------------------------------------------------------------
const C1 = mallAt(38, -17.7), C2 = mallAt(31.5, 5.2), ring = (c, r, a0, a1, n = 24) => Array.from({ length: n + 1 }, (_, i) => { const a = lerp(a0, a1, i / n); return [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]; });
/** The bears' pen north of the main walk. People come to its south and west sides, the first two. FRONT: the white fence before the bars there, from one end of them to the other. */
export const PEN = [[-27.6, -208.6], [-39.4, -211.4], [-42.0, -230.6], [-40.0, -235.0], [-35.8, -236.6], [-31.9, -234.2], [-30.2, -230.0]], AHEAD = .80;
/** A point t of the way along side i, so far outside it, and the way out. */
export const along = (i, t, d = 0) => { const a = PEN[i], b = PEN[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [(b[1] - a[1]) / l, (a[0] - b[0]) / l]; return [lerp(a[0], b[0], t) + n[0] * d, lerp(a[1], b[1], t) + n[1] * d, n, l]; };
export const FRONT = [along(0, 0, AHEAD), offsetPoly(PEN, AHEAD)[1], along(1, 1, AHEAD)].map(p => p.slice(0, 2)), BARS = [0, 1].map(i => Math.round(along(i, 0)[3] / .145));
export function lawns(P) {
  const M = P.mask, r = RNG(1910), mw = Math.atan2(D0[2], D0[0]), G = (a) => a.map(q => atGate(...q)); const plant = (sp, list) => { for (const [x, z, k] of list) P.plant(sp, x, z, k); };
  const lawn = (p) => M.poly(p, LAWN, 1), at = (s, o) => mallAt(s, o), soil = (p) => M.poly(p, BED, 1);
  /** A flower bed: an oval of turned soil, planted. */
  const bed = (x, z, a, b, t = 0, sp = 'bed', gap = .92, k = .62) => { const c = Math.cos(t), s = Math.sin(t); soil(Array.from({ length: 22 }, (_, i) => { const e = i / 22 * TAU, u = Math.cos(e) * a, v = Math.sin(e) * b; return [x + c * u - s * v, z + s * u + c * v]; })); for (let u = -a + gap * .4; u < a; u += gap) for (let v = -b + gap * .4; v < b; v += gap) { const p = u + r.gauss() * .1, q = v + r.gauss() * .1; if ((p / (a - .22)) ** 2 + (q / (b - .22)) ** 2 < 1) P.plant(Array.isArray(sp) ? r.pick(sp) : sp, x + c * p - s * q, z + s * p + c * q, k * r.range(.85, 1.15)); } };
  /** Bushes along a line. */
  const row = (pts, gap, sp, k0, k1, off = .25) => { let run = gap * .5; for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); for (; run < l; run += gap) P.plant(r.pick(sp), lerp(a[0], b[0], run / l) + r.gauss() * off, lerp(a[1], b[1], run / l) + r.gauss() * off, r.range(k0, k1)); run -= l; } };
  // ---- south of the walk: the little island by the stairs, the round lawn, and the lawns between it and the merry-go-round
  const isle = [...G([[-5.2, -16.05], [3.6, -16.05]]), at(6.6, -5.5), at(15, -5.5), at(18.6, -6.3), at(21, -8.4), at(21.2, -11), at(19, -13.6), [-35.5, -170.4], [-29.6, -169.0]]; lawn(isle); const c1 = ring(C1, 12.5, 0, TAU, 40); lawn(c1);
  const grove = [[-29.2, -163.6], [-30.9, -156.4], [-33.9, -149.0], [-36.7, -142.0], [-39.8, -135.2], [-44.2, -131.6], [-50.5, -131.0], [-53.6, -133.2], [-53.1, -139.2], [-50.2, -146.0], [-48.0, -152.6], [-46.4, -158.0], [-42.6, -163.0], [-37.0, -165.6], [-32.0, -165.8]], lens = [[-61.8, -155.2], [-57.6, -153.2], [-54.6, -147.0], [-57.0, -139.8], [-57.8, -133.8], [-61.2, -131.2], [-64.2, -132.2], [-65.2, -138.0], [-65.0, -146.0], [-64.2, -152.4]]; lawn(grove); lawn(lens);
  const strip = [[-71.5, -132.0], [-70.1, -149.2], [-68.4, -150.0], [-67.4, -148.4], [-68.1, -140.0], [-68.8, -131.6]]; lawn(strip); for (let i = 0; i < 7; i++) { const t = (i + .5) / 7; P.plant(r.pick(['shrub', 'hydrangea', 'hedge']), lerp(-69.7, -68.6, t), lerp(-133.6, -148.6, t), r.range(.85, 1.2)); }
  for (let i = 0; i < 5; i++) { const t = (i + .5) / 5, x = lerp(-72.0, -70.75, t), z = lerp(-133.4, -147.6, t), ry = -PI / 2 + .08; groundBench(P, x, z, ry, 2.1, 0x4a4238); P.seat(x, P.H(x, z), z, ry); } // dark benches with their backs to the lawn, looking at the rink
  // under the tree by the pavilion, and between the shelter and the path along the wall
  const strand = [...G([[-7.4, -9.0], [-7.6, -10.9], [-12, -11.0], [-18, -12.3], [-24, -14.2], [-31, -15.6], [-38, -17.4], [-41, -17.4], [-41, -7.4], [-22.5, -7.2], [-13.6, -8.9]])]; lawn(strand);
  bed(...at(12, -9), 2.6, 1.3, mw, ['bed', 'rose']); bed(C1[0] - 3.8, C1[1] + 4.6, 3.1, 1.3, .7); bed(C1[0] + 4.4, C1[1] + 3.6, 2.7, 1.3, -.8, 'rose', 1.05, .6); bed(C1[0] + .4, C1[1] + 8.4, 3.0, 1.1, .1); bed(C1[0] + 1.0, C1[1] - 1.6, 1.9, 1.9, 0, ['rose', 'hydrangea'], 1.05, .62); bed(-59.7, -148.0, 1.2, 2.3, .1); bed(-61.6, -136.2, 1.5, 1.2, .3, 'rose', 1.05, .6); bed(-42.6, -134.6, 2.2, 1.0, .5); bed(-46.6, -148.4, 1.1, 2.3, -.35, ['bed', 'rose']);
  plant('palm', [[-59.4, -141.8, 1.12], [...atGate(-22, -9.6), .8]]); plant('dracaena', [[...atGate(-15.6, -10.2), 1.25], [...atGate(-27, -11.4), 1.4], [...atGate(-19.3, -10.6), .95]]); plant('phormium', [[...atGate(-10.4, -9.9), 1.3], [...atGate(-17.2, -11.2), 1.15], [...atGate(-24.6, -12.2), 1.45], [...atGate(-30.4, -13.2), 1.2], [...at(16.4, -8.2), 1.1]]);
  plant('monterey', [[-37.6, -166.9, .56], [-34.6, -161.2, .66]]); plant('elm', [[-41.6, -146.9, 1.42], [-46.6, -139.2, 1.36], [-41.8, -156.6, 1.3]]); plant('pepper', [[-38.0, -151.6, 1.25], [-45.6, -154.4, 1.35]]); plant('acacia', [[-42.4, -139.4, 1.4]]);
  row([[-30.4, -164.4], [-31.2, -157.4], [-34.4, -149.6], [-37.4, -142.6]], 1.25, ['shrub', 'hedge', 'hydrangea'], .8, 1.35); row(G([[-5.6, -16.7], [3.4, -16.7]]), 1.1, ['shrub', 'fern', 'hydrangea', 'rose'], .7, 1.1, .12); row([[-30.6, -168.4], [-36.6, -169.4], [-41.0, -171.4]], 1.3, ['shrub', 'hedge'], .8, 1.2);
  // willows down the south side of the walk and at the theatre, where they meet over it, and dark trees at their backs
  plant('pepper', [[...at(60.5, -9.8), 1.75], [...at(53.5, -11.2), 1.85], [...at(46, -9.4), 1.6], [...at(60.5, 9.6), 1.65], [...at(53, 11), 1.6], [...at(38.5, -11.4), 1.5]]); plant('elm', [[...at(30.6, -12.6), 1.42], [...at(34.6, -21.6), 1.5], [...at(43.8, -19.6), 1.5]]); plant('acacia', [[...at(27.6, -19.2), 1.55]]);
  plant('elm', [[-83.5, -149.0, 1.28], [-68.8, -124.4, 1.72]]); P.plant('monterey', -97.7, -175.2, .5, undefined, 1.33); M.disc(-97.7, -175.2, 1.3, BED, 1); plant('palm', [[-88.0, -158.4, .72]]); M.disc(-88.0, -158.4, 1.7, BED, 1); /* beside the rink's entrance, not before it */ for (let k = 0; k < 7; k++) P.plant(r.pick(['fern', 'bed', 'hydrangea']), -88.0 + Math.cos(k * .9) * 1.25, -158.4 + Math.sin(k * .9) * 1.25, .6); for (const [x, z] of [[-83.5, -149.0], [-68.8, -124.4]]) M.disc(x, z, 1.5, BED, 1);
  // by the merry-go-round and in the south-east corner, where the drawing has nothing but treetops
  plant('elm', [[-33.0, -119.4, 1.3], [-31.6, -129.6, 1.36]]); const wood = [[-57.4, -86.6], [-48.0, -88.4], [-35.6, -85.4], [-37.0, -76.6], [-40.0, -63.4], [-43.6, -48.6], [-48.4, -47.6], [-51.6, -57.0], [-52.6, -66.6], [-56.0, -74.6], [-58.8, -80.4]]; lawn(wood);
  plant('elm', [[-44.2, -78.4, 1.6], [-47.4, -62.4, 1.5], [-51.4, -79.4, 1.35]]); plant('pepper', [[-40.6, -71.0, 1.7], [-53.8, -73.4, 1.3]]); plant('euc', [[-46.4, -69.8, .78], [-44.4, -53.6, .82]]); plant('monterey', [[-39.6, -83.0, .755], [-46.4, -83.6, .75], [-55.0, -85.6, .79]]); plant('acacia', [[-45.6, -57.4, 1.5]]); row([[-57.0, -81.2], [-54.6, -74.2], [-51.4, -66.2], [-50.4, -57.0], [-47.6, -49.4]], 1.5, ['shrub', 'hedge', 'fern'], .75, 1.2);
  // a slim tree and a willow stood before the station; the tall conifer is on both cards of the circle swing, from the north and from the south
  plant('street', [[-57.4, -65.0, 1.45]]); plant('pepper', [[-61.6, -76.4, 1.5]]); plant('monterey', [[-69.2, -87.4, .70]]); M.disc(-69.2, -87.4, 1.5, BED, 1); M.disc(-57.4, -65.0, 1.0, BED, 1); M.disc(-61.6, -76.4, 2.3, BED, 1); for (let k = 0; k < 9; k++) P.plant(r.pick(['shrub', 'fern', 'hydrangea']), -61.6 + Math.cos(k * .7) * 1.75, -76.4 + Math.sin(k * .7) * 1.75, r.range(.65, .95));
  const south = [[-92.6, -85.0], [-85.4, -86.6], [-78.4, -85.4], [-76.8, -82.8], [-83.4, -81.4], [-91.4, -80.4], [-93.2, -82.4]]; lawn(south); plant('monterey', [[-86.6, -84.2, .60]]); bed(-81.4, -83.8, 2.4, 1.0, .1); plant('elm', [[-101.2, -84.4, 1.25]]); plant('acacia', [[-97.2, -87.4, 1.2]]); plant('monterey', [[-103.2, -89.6, .42]]); for (const [x, z] of [[-101.2, -84.4], [-97.2, -87.4], [-103.2, -89.6]]) M.disc(x, z, 1.3, BED, 1);
  // ---- north of the walk: a half-round lawn with a bed and a path inside it
  const a0 = mw, half = (rr, b = a0, e = a0 + PI) => [...ring(C2, rr, b, e, 30)]; { const up = (rr) => ring(C2, rr, a0 + PI, a0 + TAU, 30), inN = (p) => (p[0] - C2[0]) * -D0[2] + (p[1] - C2[1]) * D0[0] > -.05; const pick = [half(15.6), up(15.6)].find(p => inN(p[15])), pick2 = [half(6.4), up(6.4)].find(p => inN(p[15])), pick3 = [half(4.6), up(4.6)].find(p => inN(p[15])); lawn(pick); M.poly(pick2, NO, 1); soil(pick3); const N = (s, o) => at(31.5 + s, 5.2 + o); plant('dracaena', [[...N(0, 2.0), 1.5]]); for (let k = 0; k < 9; k++) { const a = PI * (k + .5) / 9; P.plant('rose', ...N(Math.cos(a) * 3.7, Math.sin(a) * 3.7), .62); P.plant('bed', ...N(Math.cos(a) * 2.7, Math.sin(a) * 2.7), .6); } bed(...N(-9.8, 4.4), 2.4, 1.1, mw + .5); bed(...N(9.8, 4.4), 2.4, 1.1, mw - .5); bed(...N(-4.8, 10.6), 2.6, 1.1, mw + .4, 'rose', 1.05, .6); bed(...N(5.0, 10.8), 2.6, 1.1, mw - .3); plant('palm', [[...N(-11.4, 8.2), .95]]); plant('elm', [[...N(12.2, 8.4), 1.28]]); plant('phormium', [[...N(0, 8.8), 1.2]]); }
  // the trees that look over the roof of the gate on the tinted card of it: firs behind the south wing, a pointed one by the terrace, and two great round live oaks. The oaks and the pointed fir are on the card of Telegraph Avenue too; where the two lines of sight cross, both give the same height
  for (const [x, z, k, sy] of [[-31.6, -170.6, .50, 1.17], [-26.7, -169.4, .46, 1.08], [-27.9, -173.5, .50, 1.05], [-33.2, -189.4, .54, 1.26], [-22.5, -187.0, .50, 1.52]]) { P.plant('monterey', x, z, k, undefined, sy); M.disc(x, z, 1.2, BED, 1); }
  for (const [x, z, k, sy] of [[-25.0, -203.6, .98, 1.12], [-15.8, -203.2, .94, 1.15]]) { P.plant('oak', x, z, k, undefined, sy); M.disc(x, z, 1.7, BED, 1); }
  // the dark mass of cypresses behind the wall, north of the gate, which the same two cards show
  const dark = [[193.6, .1], [193.6, 4.2], [196, 8.6], [199, 12.0], [206, 12.4], [211, 9.4], [216, 7.8], [222, 6.4], [232, 4.6], [241, 4.4], [241, .1]].map(q => behind(-q[0], q[1])); lawn(dark); for (const [z, d, k, sy] of [[209.8, 2.8, .62, 1.42], [214.5, 5.6, .66, 1.40], [217.6, 2.6, .70, 1.40], [223.0, 4.6, .72, 1.42], [228.6, 2.6, .70, 1.42], [234.4, 2.9, .68, 1.40], [240.4, 2.6, .66, 1.35]]) P.plant('monterey', ...behind(-z, d), k, undefined, sy); row([[195.4, 6.0], [200.6, 9.1], [208, 8.7], [214, 7.3], [222, 4.5]].map(q => behind(-q[0], q[1])), 1.6, ['shrub', 'fern', 'hedge'], .8, 1.25);
  // the band stand, its palms and shrubs; the trees by the soda kiosk; round the pen
  M.disc(-50.4, -215, 7.4, LAWN, 1); M.disc(-50.4, -215, 4.6, NO, 1); M.line([[-50.4, -215], [-54.6, -205.6]], 2.6, NO, 1); plant('palm', [[-55.9, -217.6, .95], [-45.9, -219.6, 1.02], [-45.2, -211.4, .85]]); plant('rose', [[-54.6, -211.6, .9], [-49.4, -221.0, .95], [-55.0, -220.2, .8]]); plant('shrub', [[-46.4, -215.8, .9], [-51.8, -221.2, .85]]);
  for (const [x, z, R] of [[-74.8, -210.8, 3.6], [-65.2, -213.4, 3.4], [-77.2, -219.8, 3.4]]) M.disc(x, z, R, LAWN, 1); plant('elm', [[-74.8, -210.8, 1.35], [-77.2, -219.8, 1.3]]); plant('pepper', [[-65.2, -213.4, 1.45]]); M.poly(offsetPoly(PEN, 1.1), LAWN, 1); M.poly(offsetPoly(PEN, -.15), BED, 1); plant('elm', [[-25.2, -216.4, 1.3], [-26.6, -227.6, 1.34]]); plant('pepper', [[-37.0, -240.6, 1.3]]);
  // shrubs along the inside of the wall
  for (const [z0, z1] of [[-41, -146], [-196, -243]]) { soil([behind(z0, .1), behind(z1, .1), behind(z1, 1.5), behind(z0, 1.5)]); row([behind(z0, .85), behind(z1, .85)], 1.7, ['shrub', 'hedge', 'fern', 'hydrangea', 'rose'], .75, 1.3, .12); }
}

// ---- the cement pavilion --------------------------------------------------------------------------
/** The survey colors a square here blue, for cement, and draws all four sides open. On the postcard of the circle swing it is the pale shallow dome behind the gate, hung with lanterns, with people standing under it. */
export function cement(P) {
  const g = P.g('south'), x = -75.3, z = -153.6, y = P.H(x, z), R = 3.7, W = 0xf2ede2; g.at(x, y, z, .52, g => {
    g.mat(L.CONC, 0xeae2d4).box(-R - .35, -.7, -R - .35, R + .35, .16, R + .35, 'b'); P.walk([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(q => P.wxz(g, q[0] * (R + .35), q[1] * (R + .35))), y + .16);
    for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) { if (!a && !b || !a !== !b) continue; const X = a * (R - .25), Z = b * (R - .25); g.push().move(X, .16, Z).mat(L.CONC, W); g.cbox(0, 0, 0, .62, .34, .62, 'b'); g.lathe([[.24, .34], [.215, .5], [.19, 2.2], [.25, 2.32], [.28, 2.42]], 16); g.cbox(0, 2.42, 0, .62, .2, .62); g.pop(); P.ringSolid(...P.wxz(g, X, Z), .32, 8); }
    walls(g, [[-R, -R], [R, -R], [R, R], [-R, R]], .16, (l, i) => { const e = i % 2 ? .34 : -.14 /* two sides of the cornice run through, two stand between them */, o = arch(l / 2, 2.3, l - 1.1, .02, .42, 18); g.mat(L.CONC, W); slab(g, [[0, 3.02], [l, 3.02]], l, 2.3, { ends: false, t: .3, m: [L.CONC, W], doors: [o] }); g.mat(L.CONC, 0xfaf6ec).box(e, 3.02, -.34, l - e, 3.16, .14, i % 2 ? 'lr' : ''); bulbs(P, g, [.2, 2.98, .06], [l - .2, 2.98, .06], .42); });
    g.mat(L.CONC, 0xdcdcd6).lathe([[R + .02, 3.17], [R - .3, 3.42], [R * .72, 3.98], [R * .42, 4.36], [R * .16, 4.54], [.14, 4.56], [.12, 4.78], [0, 4.86]], 28); g.mat(L.CONC, W).box(-R + .05, 3.16, -R + .05, R - .05, 3.2, R - .05, 'b'); g.mat(L.CONC, 0xe2dccf); g.ao = .62; g.quad([-R, 3.0, -R], [R, 3.0, -R], [R, 3.0, R], [-R, 3.0, R]); g.ao = 1; globe(g, P.fit, 0, 2.42, 0, .19, { power: 5, hang: .12 });
    for (let k = 0; k < 4; k++) { g.push().rotY(k * PI / 2); const q = [.55, 1.55], b = k % 2 ? .5 : 1.05; g.mat(L.CONC, 0xe6dece).box(-b, .16, q[0], b, .58, q[0] + .46, 'b'); g.mat(L.PLANK, 0x8a7a5e).box(k % 2 ? -.52 : -1.1, .58, q[0] - .03, k % 2 ? .52 : 1.1, .63, q[0] + .5); const [wx, wz] = P.wxz(g, 0, q[0] + .23), f = g.world([0, 0, 1]), o = g.world([0, 0, 0]), ry = Math.atan2(f[0] - o[0], f[2] - o[2]); if (k % 2 === 0) { P.seat(...at3(g, -.5, .16, q[0] + .23), ry); } P.seat(...at3(g, k % 2 ? 0 : .5, .16, q[0] + .23), ry); g.pop(); }
    g.mat(L.CONC, W).box(-.52, .16, -.52, .52, 1.5, .52, 'b'); P.solid([[-1.1, -1.1], [1.1, -1.1], [1.1, 1.1], [-1.1, 1.1]].map(q => P.wxz(g, ...q))); g.box(-.6, 1.5, -.6, .6, 1.6, .6); for (let k = 0; k < 4; k++) P.plant('fern', ...P.wxz(g, (k & 1 ? .24 : -.24), (k & 2 ? .24 : -.24)), .62, y + 1.6);
    const h = (a, b) => P.hang(g.world(a), g.world(b)); h([-R, 2.95, R + .1], [R, 2.95, R + .1]); h([-R, 2.95, -R - .1], [R, 2.95, -R - .1]); h([R + .1, 2.95, -R], [R + .1, 2.95, R]); h([-R - .1, 2.95, -R], [-R - .1, 2.95, R]);
  }); P.place('fountain', 'The Cement Pavilion', [x + 5.4, z - 3], 1);
}
const at3 = (g, x, y, z) => g.world([x, y, z]);

// ---- the old band stand ---------------------------------------------------------------------------
/** A wooden stand eight feet off the ground with a slatted pyramid for a roof, from a tinted postcard. The card does not say where it stood; no. 26 on the survey has its size and is open on all sides. */
export function oldStand(P) {
  const g = P.g('mid'), x = -50.4, z = -215.0, y = P.H(x, z), W = 2.15, D = 2.5, GR = 0x3c4f3a, DK = 0x2f3f30; g.at(x, y, z, .27, g => {
    g.mat(L.TIMBER, GR); for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) { g.beam([a * (W - .12), -.4, b * (W - .12)], [a * (W - .12), D - .1, b * (W - .12)], .2, .2, [0, 1, 0], false); P.ringSolid(...P.wxz(g, a * (W - .12), b * (W - .12)), .17, 6); }
    for (const a of [-1, 1]) for (const s of [-1, 1]) { g.beam([a * (W - .12), D - .95, s * (W - .12)], [a * (W - .12), D - .2, s * (W - .12) - s * .8], .1, .1); g.beam([a * (W - .12), D - .95, 0], [a * (W - .12), D - .2, s * .75], .1, .1); g.beam([s * (W - .12), D - .95, a * (W - .12)], [s * (W - .12) - s * .8, D - .2, a * (W - .12)], .1, .1); g.beam([0, D - .95, a * (W - .12)], [s * .75, D - .2, a * (W - .12)], .1, .1); }
    for (const b of [-1, 0, 1]) { g.beam([-W - .45, D - .1, b * (W - .12)], [W + .45, D - .1, b * (W - .12)], .16, .2); } for (let i = 0; i <= 8; i++) g.beam([lerp(-W, W, i / 8), D + .07, -W - .3], [lerp(-W, W, i / 8), D + .07, W + .3], .09, .13);
    g.mat(L.PLANK, 0x8a8468).box(-W - .12, D + .13, -W - .12, W + .12, D + .19, W + .12); const F = D + .19;
    for (let k = 0; k < 4; k++) { g.push().rotY(k * PI / 2); g.mat(L.TIMBER, GR); const X0 = -W, X1 = W; for (const u of [0, .5, 1]) g.cbox(lerp(X0, X1, u), F, W, .1, .8, .1, 'b'); g.beam([X0, F + .76, W], [X1, F + .76, W], .12, .07); g.beam([X0, F + .14, W], [X1, F + .14, W], .07, .07); for (let i = 1; i < 26; i++) g.cbox(lerp(X0, X1, i / 26), F + .14, W, .035, .6, .02, 'bt'); g.pop(); }
    // four slanting struts and a middle post carry the pyramid of slats
    const E = F + 2.35, H = 2.15, O = W + .5; g.mat(L.TIMBER, DK); for (const a of [-1, 1]) for (const b of [-1, 1]) { g.beam([a * W, F, b * W], [a * (W - .5), E + .05, b * (W - .5)], .13, .13); g.beam([a * O, E, b * O], [0, E + H, 0], .1, .12); } g.beam([0, F, 0], [0, E + H, 0], .16, .16, [0, 1, 0], false);
    for (let k = 0; k < 4; k++) { g.push().rotY(k * PI / 2); g.mat(L.TIMBER, GR); for (let i = 0; i < 17; i++) { const t = i / 17, q = O * (1 - t); g.beam([-q, E + H * t + .02, q + .02], [q, E + H * t + .02, q + .02], .03, .085, [0, .74, .67], false); } g.pop(); } g.mat(L.TIMBER, DK).push().move(0, E + H, 0).lathe([[.12, -.05], [.06, .12], [.09, .22], [0, .36]], 8).pop(); globe(g, P.fit, .5, E - .1, .0, .15, { power: 4, hang: .3 });
    // a steep stair goes up inside, under the floor, with a hatch: closed to visitors
    g.mat(L.TIMBER, 0x5a5f48); for (const s of [-.4, .4]) g.beam([s + .9, 0, 1.0], [s + .9, D, -1.0], .06, .2); for (let i = 1; i < 10; i++) g.box(.52, D * i / 10 - .02, lerp(1.0, -1.0, i / 10) - .12, 1.28, D * i / 10 + .02, lerp(1.0, -1.0, i / 10) + .12);
  }); { const c = Math.cos(.27), s = Math.sin(.27), q = (u, v) => [x + c * u + s * v, z - s * u + c * v]; P.shut.push([q(-1.9, -1.9), q(1.9, -1.9), q(1.9, 1.9), q(-1.9, 1.9)]); for (const [u, v, a] of [[0, 3.9, 0], [-3.9, .2, -PI / 2], [3.9, .2, PI / 2]]) { const p = q(u, v), ry = .27 + a; groundBench(P, ...p, ry, 1.9, 0xece6d6); P.seat(p[0], P.H(...p), p[1], ry); } }
  P.place('stand', 'The Old Band Stand', mallAt(37, 24), 1);
}

// ---- the board shed inside the race course ---------------------------------------------------------
/** A gabled shed of upright boards inside the curve of the race track. The midway photograph of 1912 looks at its long side front over the roofs of the race station: 33 feet of it can be seen, 16 to 19 feet high,
    the ridge right of the middle. The survey of April 1911 does not have it yet. The station hides its right end, so the way the roof comes down there and the doors are mine, and what it was for is not known. */
export function boardShed(P) {
  const g = P.g('race'), X = -248.55, Z = -256.4, y = P.H(X, Z), l = 13.3, d = 5.35, r = 8, E0 = 4.83, R = 5.67, E1 = 3.6, WOOD = 0x77624e, B = -.6; g.at(X, y, Z, PI / 2 - .0413, g => {
    const top = (x) => x < r ? lerp(E0, R, x / r) : lerp(R, E1, (x - r) / (l - r)), up = (a, b, c, d) => g.quad(b, c, d, a); /* each piece starts with its right-hand edge, which stands the planks upright */ g.mat(L.PLANK, WOOD, 40);
    up([0, B, 0], [r, B, 0], [r, R, 0], [0, E0, 0]); up([r, B, 0], [l, B, 0], [l, E1, 0], [r, R, 0]); up([l, B, -d], [r, B, -d], [r, R, -d], [l, E1, -d]); up([r, B, -d], [0, B, -d], [0, E0, -d], [r, R, -d]); up([0, B, -d], [0, B, 0], [0, E0, 0], [0, E0, -d]); up([l, B, 0], [l, B, -d], [l, E1, -d], [l, E1, 0]);
    g.mat(L.TIMBER, 0x6d5946); for (let x = .18; x < l; x += .36) { g.box(x - .025, B, 0, x + .025, top(x) - .03, .02, 'kb'); g.box(x - .025, B, -d - .02, x + .025, top(x) - .03, -d, 'fb'); } for (let z = -d + .2; z < 0; z += .36) { g.box(-.02, B, z - .025, 0, E0 - .03, z + .025, 'rb'); g.box(l, B, z - .025, l + .02, E1 - .03, z + .025, 'lb'); }
    // two planes of pale roofing, their seams, and a board along the edge
    const k = .12, o = .16; g.mat(L.PAINT, 0xd9d5c8, 70); g.quad([-o, E0 + k - .02, -d - o], [-o, E0 + k - .02, o], [r, R + k, o], [r, R + k, -d - o]); g.quad([l + o, E1 + k - .05, o], [l + o, E1 + k - .05, -d - o], [r, R + k, -d - o], [r, R + k, o]); g.mat(L.PAINT, 0xbfbbae, 70); for (let z = -d + .6; z < 0; z += .92) { g.beam([-o, E0 + k, z], [r, R + k + .02, z], .03, .02); g.beam([r, R + k + .02, z], [l + o, E1 + k - .03, z], .03, .02); }
    g.mat(L.PAINT, 0xd4cfc0); for (const z of [o - .03, -d - o + .03]) { g.beam([-o, E0 + .03, z], [r, R + .05, z], .06, .15); g.beam([r, R + .05, z], [l + o, E1, z], .06, .15); } for (const [x, e] of [[-o + .03, E0 + .02], [l + o - .03, E1 - .01]]) g.beam([x, e, -d - o], [x, e, o], .06, .13);
    // a pair of doors on strap hinges
    for (const s of [-1, 1]) { const a = s < 0 ? 10.32 : 11.64, b = a + 1.28, h = s < 0 ? a + .02 : b - .02; g.mat(L.VGROOVE, 0x6a5644).box(a, .06, .02, b, 2.95, .07, 'k'); g.mat(L.TIMBER, 0x857460); for (const v of [.16, 1.4, 2.7]) g.box(a + .02, v, .065, b - .02, v + .14, .095, 'k'); g.mat(L.STEEL, 0x3a3835); for (const v of [.23, 2.77]) g.box(Math.min(h, h - s * .8), v - .03, .095, Math.max(h, h - s * .8), v + .03, .105, 'k'); }
    P.solid([[0, 0], [l, 0], [l, -d], [0, -d]].map(q => P.wxz(g, ...q)));
  });
}

// ---- the grotto and the bears ---------------------------------------------------------------------
/** The rock-shaped outline no. 25 on the survey, five metres by three, flat on its south side: the drawing makes a cave of it, with bars or people in its mouth. */
export function grotto(P) {
  const g = P.g('gate'), x = -56.9, z = -225.3, y = P.H(x, z), a = 2.7, b = 1.75; // half the width, depth behind the front
  g.at(x, y, z, 0, g => {
    const n = 15, K = 6, RN = RNG(25), J = Array.from({ length: (n + 1) * (K + 1) }, () => RN.range(-.17, .17)), pt = (i, k, s = 1) => { const t = PI * i / n, e = k / K * PI / 2, j = 1 + J[k * (n + 1) + i] * (k < K ? 1 : .3); return [-Math.cos(t) * a * Math.cos(e) ** .55 * s * j, Math.sin(e) * 2.75 * s * (1 + J[k * (n + 1) + i] * .4), -Math.sin(t) * b * 1.9 * Math.cos(e) ** .55 * s * j]; };
    for (const s of [1, .8]) for (let i = 0; i < n; i++) for (let k = 0; k < K; k++) { const A = pt(i, k, s), B = pt(i + 1, k, s), C = pt(i + 1, k + 1, s), D = pt(i, k + 1, s); if (s < 1) { g.mat(L.ROCK, 0x8a8478); g.ao = .4; g.quad(A, B, C, D); g.ao = 1; } else { g.mat(L.ROCK, [0xd8d0c0, 0xcac2b2, 0xe2dacb][(i * 7 + k * 3) % 3]); g.quad(B, A, D, C); } }
    // its face: piled stones round an arched mouth with iron bars
    const top = Array.from({ length: 17 }, (_, i) => { const t = PI * i / 16; return [-Math.cos(t) * a * 1.03, Math.sin(t) ** .6 * 2.8 * (1 + J[i] * .3)]; }); g.mat(L.ROCK, 0xd6cebe); g.push().move(-a * 1.03, 0, .12); slab(g, top.map(p => [p[0] + a * 1.03, Math.max(.02, p[1])]), a * 2.06, -.3, { t: .5, m: [L.ROCK, 0xd6cebe], doors: [arch(a * 1.03, -.3, 2.9, 1.35, .95, 12)] }); g.pop();
    g.mat(L.STEEL, 0x3a3f3a); for (let i = 0; i <= 18; i++) { const X = lerp(-1.42, 1.42, i / 18), h = 1.05 + .95 * Math.sqrt(Math.max(0, 1 - (X / 1.45) ** 2)); g.rod([X, 0, -.14], [X, h, -.14], .016, .016, 5, false); } for (const h of [.35, 1.05]) g.beam([-1.45, h, -.14], [1.45, h, -.14], .03, .05);
  });
  for (const [X, Z, R, h, n, s] of [[x - 2.9, z + .3, .8, .8, 7, 3], [x + 2.8, z + .2, .9, .9, 7, 8], [x - 1.6, z - 2.6, 1.0, 1.3, 8, 5], [x + 1.7, z - 2.7, 1.0, 1.2, 8, 6]]) rocks(P, g, X, Z, R, h, n, s, 0xddd5c6);
  P.solid(Array.from({ length: 14 }, (_, i) => { const t = PI * i / 13; return [x - Math.cos(t) * 3.4, 0, z - Math.sin(t) * 3.9]; }).concat([[x + 3.4, 0, z + .55], [x - 3.4, 0, z + .55]])); for (const [X, Z, k] of [[x - 4.2, z - .6, .9], [x + 4.3, z - .8, .95], [x - 3.2, z - 4.1, 1], [x + 3.0, z - 4.3, 1.05], [x, z - 4.9, 1.1]]) P.plant('fern', X, Z, k * 1.3);
  sign(P, g.push().move(x, y, z + .14), 'THE GROTTO', -1.0, 2.34, 2.0, .34, .02, { bg: '#40523a', fg: '#f0e6c4', border: '#d8b868' }); g.pop();
}
/** Four bears, a ledge of piled stone with a den in it and a tall picket fence, from a photograph on a postcard; the drawing puts the pen here, in two halves, and shows it from outside. The front is what a comedy filmed
 * in the park in 1915 shows: round iron bars a hand's breadth apart and higher than a man, a rail across them at the breast and two at the top, and a white fence before them with a broad flat rail to lean on. */
export function bearPen(P) {
  const g = P.g('gate'), n = PEN.length, H = 2.62;
  for (let i = 2; i < n; i++) { const a = PEN[i], b = PEN[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]), ry = Math.atan2(-(b[1] - a[1]), b[0] - a[0]), m = Math.max(2, Math.round(l / .205)); for (let k = 0; k < m; k++) { const t = (k + .5) / m, X = lerp(a[0], b[0], t), Z = lerp(a[1], b[1], t), Y = P.H(X, Z); g.at(X, Y, Z, ry, g => { g.mat(L.TIMBER, [0xd6cfbe, 0xc9c1ae, 0xddd6c6, 0xbfb7a4][(k * 7 + i) % 4]).beam([0, -.1, 0], [0, H - .14, 0], .028, .096, [0, 1, 0], false); for (const s of [1, -1]) s > 0 ? g.tri([-.048, H - .14, .014], [.048, H - .14, .014], [0, H, 0]) : g.tri([.048, H - .14, -.014], [-.048, H - .14, -.014], [0, H, 0]); }); } const p = Math.max(1, Math.round(l / 2.6)); for (let k = 0; k < p; k++) { const q = (t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)], u = q(k / p), v = q((k + 1) / p); g.mat(L.TIMBER, 0x9a9484); for (const h of [.45, H - .55]) g.beam([u[0], P.H(...u) + h, u[1]], [v[0], P.H(...v) + h, v[1]], .07, .11); g.beam([u[0], P.H(...u) - .3, u[1]], [u[0], P.H(...u) + H - .1, u[1]], .13, .13); } }
  const IRON = [L.STEEL, 0x6f726c, 70], WHITE = [L.TIMBER, 0xf0ebde], y = (p, h) => [p[0], P.H(p[0], p[1]) + h, p[1]];
  BARS.forEach((m, i) => { for (let k = i; k <= m; k++) { const p = along(i, k / m), r = k % 19 && k < m ? .019 : .031; g.mat(...IRON).rod(y(p, -.2), y(p, H + (r > .02 ? .05 : 0)), r, r, 7); } for (let k = 0; k < m; k += 19) { const p = along(i, k / m), q = along(i, Math.min(m, k + 19) / m); for (const h of [.09, 1.30, H - .26, H - .09]) g.beam(y(p, h), y(q, h), .046, .024); } });
  { const line = [PEN[0], ...FRONT, PEN[2]]; for (let i = 1; i < line.length; i++) { const a = line[i - 1], b = line[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]), ry = Math.atan2(a[1] - b[1], b[0] - a[0]), s = Math.max(1, Math.round(l / 2.3)), at = (t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)]; for (let k = 0; k < s; k++) { const u = at(k / s), v = at((k + 1) / s), c = Math.round(l / s / .148); g.mat(...WHITE); if (i > 1 || k) g.at(u[0], P.H(...u), u[1], ry, g => g.box(-.055, -.25, -.055, .055, .925, .055, 'b')); g.beam(y(u, .945), y(v, .945), .185, .042); g.beam(y(u, .885), y(v, .885), .045, .075); g.beam(y(u, .15), y(v, .15), .045, .075); for (let j = 0; j < c; j++) { const q = at((k + (j + .5) / c) / s); g.at(q[0], P.H(...q), q[1], ry, g => g.box(-.036, .05, -.044, .036, .90, -.022, 'b')); } } } }
  P.solid([PEN[0], ...FRONT, ...PEN.slice(2)].map(p => [p[0], 0, p[1]]));
  // the ledge along the east side: squared field stone laid dry, waist high, a flat top to walk on and a den underneath
  const E1 = [-30.4, -211.8], E0 = [-32.6, -228.6], L0 = Math.hypot(E1[0] - E0[0], E1[1] - E0[1]), R = RNG(1908), STONE = [0xd2cabb, 0xc4bcac, 0xdcd4c6, 0xb8b0a2]; edge(g, E0, E1, P.H(-31.5, -220), (l) => { // seen from the west: local z toward the visitors
    const h = 1.28, den = [[l * .30, 1.25], [l * .72, 1.15]]; g.mat(L.ROCK, 0xb4ac9c).box(0, -.3, -1.5, l, h - .1, -.42, 'b'); let yy = -.1; for (let c = 0; yy < h - .04; c++) { const ht = Math.min(h - yy, R.range(.2, .32)); let x = R.range(-.3, 0); while (x < l) { const w = R.range(.35, .85), m = x + w / 2; if (!den.some(([d, q]) => Math.abs(m - d) < q / 2 + w * .3 && yy < .85)) { const j = R.range(-.07, .10); g.mat(L.ROCK, R.pick(STONE)).box(x + .015, yy + .012, -.55, x + w - .015, yy + ht - .012, .02 + j, 'k'); } x += w; } yy += ht; } for (const [d, q] of den) { g.mat(L.CLOTH, 0x14100c).quad([d - q / 2, -.1, -.40], [d + q / 2, -.1, -.40], [d + q / 2, .95, -.40], [d - q / 2, .95, -.40]); g.mat(L.ROCK, 0xd8d0c0).box(d - q / 2 - .25, .84, -.5, d + q / 2 + .25, 1.06, .1); }
    for (let i = 0; i < 26; i++) { const s = R.range(.3, .62), X = R.range(.2, l - .2), Z = R.chance(.4) ? R.range(-.25, .05) : R.range(-1.5, -.4); g.push().move(X, h - .02, Z).rotY(R() * 6).rotX(R.range(-.09, .09)).scale(s * 1.4, s * .40, s); g.mat(L.ROCK, R.pick(STONE)).lathe([[.98, -1.1], [1.04, -.3], [.96, .52], [.66, .92], [0, 1]], 7, true); g.pop(); }
  });
  // a cross wall parts the pen in two; the bears have a gap in it
  { const a = [-41.0, -222.8], b = [-36.6, -221.9], y = P.H(...a); edge(g, a, b, y, (l) => { let x = 0; for (; x < l;) { const w = R.range(.4, .8); for (let k = 0, yy = -.1; k < 4; k++) { const ht = R.range(.2, .27); g.mat(L.ROCK, R.pick(STONE)).box(x + .01, yy, -.26 + R.range(-.04, .04), x + w - .01, yy + ht - .01, .26 + R.range(-.04, .04), 'b'); yy += ht; } x += w; } }); }
  for (const [X, Z] of [[-36.6, -215.2], [-37.6, -229.0]]) { const y = P.H(X, Z); g.at(X, y, Z, .5, g => { g.mat(L.CONC, 0xd6cec0).lathe([[1.45, -.2], [1.45, .22], [1.25, .22], [1.2, .02]], 20); g.mat(L.STEEL, 0x7a8c90, 235).lathe([[1.22, .14], [0, .14]], 20); }); const p = [X + 2.4, Z - 2.6]; g.mat(L.BARK, 0xe8dcc8); { const yy = P.H(...p); g.rod([p[0], yy - .3, p[1]], [p[0] + .12, yy + 3.6, p[1] + .1], .2, .13, 9); g.rod([p[0] + .05, yy + 2.3, p[1]], [p[0] + .9, yy + 3.2, p[1] + .3], .1, .06, 7); g.rod([p[0] + .05, yy + 1.7, p[1]], [p[0] - .8, yy + 2.5, p[1] - .4], .09, .05, 7); } } // a bath and a climbing tree in each half: guesses
  for (const [i, t] of [[0, .5], [1, .62]]) { const [X, Z, o] = along(i, t); g.at(X, P.H(X, Z), Z, Math.atan2(o[0], o[1]), g => { g.mat(L.PLANK, 0x40523a).box(-1.17, 1.86, .032, 1.17, 2.34, .056); g.mat(L.PLANK, 0xd8cdb0).box(-.77, 1.44, .032, .77, 1.82, .056); sign(P, g, 'THE BEARS', -1.15, 1.88, 2.3, .44, .062, { bg: '#40523a', fg: '#f0e6c4', border: '#d8b868' }); sign(P, g, 'DO NOT PUT HANDS\nTHROUGH THE BARS', -.75, 1.45, 1.5, .36, .062, { bg: '#ece2c8', fg: '#7a2018', lines: 2 }); }); }
  const top = P.H(-31.5, -220) + 1.24; P.bears = [[-36.4, P.H(-36.4, -218.6), -218.6, 1.1, 1.15], [-36.0, P.H(-36, -227.4), -227.4, -2.2, 1.0], [-30.15, top, -216.4, 1.9], [-31.2, top, -224.6, 1.3], [-38.2, P.H(-38.2, -232.6), -232.6, .8]]; P.place('bears', 'The Bear Pit', [-45.2, -222.4], 2);
}
