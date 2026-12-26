// Working horses in harness, and the bears of the bear pit. Both share one skeleton (see HORSE in people.js):
// 0 body and head, 1-2 forelegs, 3-4 hind legs, 5 tail, 6 the reins that run back to a driver.
import { L } from './mat.js';
import { Geo, vec } from './geo.js';
import { loft, surf, curve } from './forms.js';
import { RNG, lerp, clamp, TAU } from './util.js';
const PI = Math.PI, { add, sub, cross, norm } = vec, LEATHER = 0x1d1713, BRASS = 0xf0d890;

/** Hair coat, mane and tail, and the white markings some horses have. */
export const COAT = [
  { hair: 0x4a2d1d, mane: 0x17100c, points: 0x1b130f },                        // bay
  { hair: 0x2b2320, mane: 0x100d0c, points: 0x171210 },                        // black
  { hair: 0x673c25, mane: 0x573220, points: 0x5c3622, blaze: 1, socks: [3, 4, 1] }, // chestnut
];
// Barrel, tail end first: [z, middle height, half width, half height].
const BARREL = [[.88, 1.255, .03, .035], [.83, 1.225, .145, .165], [.70, 1.185, .235, .275], [.50, 1.170, .282, .305], [.24, 1.140, .268, .285], [-.04, 1.105, .280, .312], [-.28, 1.110, .264, .345], [-.47, 1.150, .228, .358], [-.62, 1.165, .206, .300], [-.725, 1.165, .166, .225], [-.785, 1.160, .098, .130], [-.805, 1.158, .02, .03]];
const NECK = [[-.42, 1.18, .215, .345], [-.62, 1.36, .150, .262], [-.80, 1.55, .100, .182], [-.92, 1.70, .080, .132], [-.965, 1.785, .066, .100]];
// Head from poll to lips: [distance, half width, half depth]. The nose line is straight, the jaw is not.
const HEAD = [[-.075, .035, .040], [-.03, .070, .085], [.05, .090, .118], [.13, .099, .138], [.21, .092, .134], [.30, .069, .102], [.39, .054, .074], [.47, .053, .067], [.535, .050, .060], [.575, .038, .044], [.590, .012, .014]];
const SLOPE = .90, TOP = [0, 1.835, -1.005], AX = [0, -Math.sin(SLOPE), -Math.cos(SLOPE)], UP = [0, Math.cos(SLOPE), -Math.sin(SLOPE)];
const along = (T, z, k = 0) => { let i = 0; const s = Math.sign(T[1][k] - T[0][k]); while (i < T.length - 2 && (z - T[i + 1][k]) * s > 0) i++; const a = T[i], b = T[i + 1], t = clamp((z - a[k]) / (b[k] - a[k])); return a.map((v, j) => lerp(v, b[j], t)); };
/** A point on the barrel (angle 0 is the horse's right side, a quarter turn is its back), pushed out by off. */
const SMOOTH = curve(BARREL, 4), barrel = (z, a, off = 0) => { const [, y, w, h] = along(SMOOTH, z); return [Math.cos(a) * (w + off), y + Math.sin(a) * (h + off), z]; };
/** How far out the barrel is at a given height. */
const flank = (z, y) => { const [, c, w, h] = along(SMOOTH, z); return w * Math.sqrt(Math.max(0, 1 - ((y - c) / h) ** 2)); };
/** A point on the head: distance from the poll, side to side, and height over the nose line. */
const head = (d, x, u) => [x, TOP[1] + AX[1] * d + UP[1] * u, TOP[2] + AX[2] * d + UP[2] * u];

/** A flat strap laid along points, each with the direction it faces. */
function strap(g, P, N, w, t = .005) {
  const n = P.length, E = P.map((p, i) => { const T = norm(sub(P[Math.min(n - 1, i + 1)], P[Math.max(0, i - 1)])), m = norm(N[i]), s = norm(cross(T, m)); return [add(add(p, s, w / 2), m, t), add(add(p, s, -w / 2), m, t), add(add(p, s, w / 2), m, -t), add(add(p, s, -w / 2), m, -t)]; });
  for (let i = 0; i < n - 1; i++) { const a = E[i], b = E[i + 1]; g.quad2(a[0], a[1], b[1], b[0]); g.quad2(a[0], a[2], b[2], b[0]); g.quad2(a[1], a[3], b[3], b[1]); }
}
const ring = (g, p, r, t, face) => { g.push().move(...p); if (face === 'x') g.rotZ(PI / 2); else if (face === 'z') g.rotX(PI / 2); g.lathe(Array.from({ length: 7 }, (_, i) => [r + Math.sin(i / 6 * TAU) * t, -Math.cos(i / 6 * TAU) * t]), 12); g.pop(); };
/** A strap round the barrel between two angles. */
const girth = (g, z, a, b, w, off = .010, n = 16) => { const P = [], N = []; for (let i = 0; i <= n; i++) { const t = lerp(a, b, i / n); P.push(barrel(z, t, off)); N.push([Math.cos(t), Math.sin(t), 0]); } strap(g, P, N, w); };

function harness(g, q, collar) {
  const hide = () => g.mat(L.ENAMEL, LEATHER, 150), brass = () => g.mat(L.GOLD, BRASS, 240), fine = q > 1, n = fine ? 18 : 10;
  // saddle, girth, back strap, hip strap and breeching
  hide(); girth(g, -.22, .62, PI - .62, .105, .024, n); girth(g, -.22, -PI * .5, PI * .5, .048, .010, n); girth(g, -.22, PI * .5, PI * 1.5, .048, .010, n);
  { const P = [], N = []; for (let i = 0; i <= 12; i++) { P.push(barrel(lerp(-.22, .52, i / 12), PI / 2, .006)); N.push([0, 1, 0]); } for (const [z, y, k] of [[.655, 1.463, .3], [.72, 1.424, .6], [.775, 1.386, .8], [.83, 1.335, 1.1], [.872, 1.298, 1.2]]) { P.push([0, y, z]); N.push([0, 1, k]); } strap(g, P, N, .030); } girth(g, .44, -.42, PI + .42, .026, .012, n);
  { const y = .985, B = curve([[-.272, y + .01, .10], [-.276, y, .34], [-.284, y - .01, .56], [-.262, y - .02, .70], [-.175, y - .02, .805], [0, y - .02, .845], [.175, y - .02, .805], [.262, y - .02, .70], [.284, y - .01, .56], [.276, y, .34], [.272, y + .01, .10]], fine ? 3 : 1); strap(g, B, B.map(p => [p[0] * 1.2, 0, Math.max(0, p[2] - .45)]), .046); }
  for (const s of [-1, 1]) { strap(g, [[s * .272, .995, .10], [s * .300, 1.0, -.06], [s * .325, 1.015, -.20]], [[s, 0, 0], [s, 0, 0], [s, 0, 0]], .024); strap(g, [[s * .345, 1.075, -.22], [s * .347, 1.0, -.22], [s * .30, .955, -.22]], [[s, 0, 0], [s, 0, 0], [s, -1, 0]], .044); }
  // what it pulls with: a padded collar and hames, or a breast strap; traces run back either way
  if (collar) {
    const at = (a, k = 1) => [Math.cos(a) * (.178 + .030 * Math.max(0, -Math.sin(a))) * k, 1.205 + Math.sin(a) * .365 * k, -.605 - Math.sin(a) * -.115], m = fine ? 26 : 14, C = Array.from({ length: m + 1 }, (_, i) => at(PI / 2 + i / m * TAU)); g.mat(L.ENAMEL, 0x2a1d15, 120); surf(g, 8, m, (u, v) => { const i = Math.round(v * m), a = PI / 2 + v * TAU, c = C[i], o = norm([Math.cos(a), Math.sin(a), 0]), t = u * TAU, r = .046 + .014 * Math.max(0, -Math.sin(a)); return [c[0] + o[0] * Math.cos(t) * r, c[1] + o[1] * Math.cos(t) * r, c[2] + Math.sin(t) * r * 1.15]; }, { wrap: true });
    for (const s of [-1, 1]) { g.mat(L.STEEL, 0x2a2624, 180); const H = Array.from({ length: 9 }, (_, i) => { const a = lerp(1.38, -1.15, i / 8), p = at(a, 1.12); return [s * Math.abs(p[0]), p[1], p[2] - .012]; }); loft(g, [[s * .085, 1.70, -.475], ...H], Array(10).fill([.012, .017]), 5, { side: [1, 0, 0], up: [0, 0, -1] }); brass(); g.sphere(s * .085, 1.715, -.472, .022, 8, 6); }
  } else {
    hide(); const half = [[-.20, 1.050], [-.32, 1.055], [-.44, 1.060], [-.54, 1.065], [-.63, 1.070], [-.70, 1.075], [-.755, 1.078]].map(([z, y]) => [Math.max(flank(z, y), z > -.56 ? .232 : 0) + .010, y, z]), B = curve([...half, [.075, 1.080, -.806], [0, 1.080, -.814]].flatMap((p, i, a) => i === a.length - 1 ? [p] : [p]).concat([[-.075, 1.080, -.806]], half.slice().reverse().map(p => [-p[0], p[1], p[2]])), fine ? 2 : 1); strap(g, B, B.map(p => [p[0] * 2, 0, Math.min(0, p[2] + .45) * 1.6]), .060, .008); const N = Array.from({ length: n + 1 }, (_, i) => { const a = lerp(-.28, PI + .28, i / n), t = Math.max(0, Math.sin(a)); return [[Math.cos(a) * lerp(.244, .150, t ** 2), lerp(1.12, 1.545, t ** .8), lerp(-.52, -.47, t)], [Math.cos(a), Math.sin(a), 0]]; }); strap(g, N.map(p => p[0]), N.map(p => p[1]), .028);
  }
  hide(); for (const s of [-1, 1]) strap(g, [[s * .284, 1.050, -.20], [s * .306, .955, .25], [s * .345, .80, .80], [s * .355, .655, 1.32]], Array(4).fill([s, .1, 0]), .034);
  // bridle with blinkers, bit and reins
  const hr = (d, off) => { const [, w, h] = along(HEAD, d); return [w + off, h]; }, band = (d, a, b, w) => { const [x, h] = hr(d, .007), P = [], N = []; for (let i = 0; i <= 10; i++) { const t = lerp(a, b, i / 10); P.push(head(d, Math.cos(t) * x, -h + Math.sin(t) * (h + .007))); N.push([Math.cos(t), UP[1] * Math.sin(t), UP[2] * Math.sin(t)]); } strap(g, P, N, w, .004); };
  hide(); band(.345, 0, TAU, .022); band(.055, -.1, PI + .1, .022); for (const s of [-1, 1]) { const P = [-.045, .02, .10, .18, .26, .345, .43, .468].map(d => { const [x, h] = hr(d, .007); return head(d, s * x, -h * .92); }); strap(g, P, P.map(() => [s, 0, 0]), .020, .004); const [, h] = hr(.13, 0); g.push(); const c = head(.125, s * .118, -h * .62); g.move(...c).rotY(s * .22).rotX(SLOPE - PI / 2 + .10); g.box(-.006, -.062, -.055, .006, .062, .055); g.pop(); brass(); if (fine) g.sphere(s * .127, c[1], c[2], .013, 7, 5); ring(g, head(.468, s * .066, -.080), .030, .005, 'x'); hide(); }
  { const p = head(-.045, 0, .012); strap(g, [[-.075, p[1] - .055, p[2] + .03], [0, p[1] + .004, p[2] + .01], [.075, p[1] - .055, p[2] + .03]], [[-1, 1, 0], [0, 1, 0], [1, 1, 0]], .024, .004); }
  brass(); for (const s of [-1, 1]) ring(g, [s * .095, 1.505, -.22], .020, .0045, 'z'); if (fine) ring(g, [0, 1.525, -.22], .016, .004, 'z');
  hide(); for (const s of [-1, 1]) { const b = head(.468, s * .072, -.080), R = curve([b, [s * .118, 1.40, -1.10], [s * .152, 1.475, -.78], [s * .165, 1.50, -.52], [s * .095, 1.508, -.22]], fine ? 4 : 2); strap(g, R, R.map(() => [s, .2, 0]), .018, .003); }
  g.seed = 6; for (const s of [-1, 1]) { const R = curve([[s * .095, 1.508, -.22], [s * .11, 1.46, .40], [s * .10, 1.45, 1.05], [s * .06, 1.56, 1.84]], fine ? 4 : 2); strap(g, R, R.map(() => [s, .2, 0]), .018, .003); } g.seed = 0;
}

/** A driving horse facing -z, hooves at y=0, 1.5 m at the withers. q: 2 close to, 1 across the street, 0 far away. */
export function driver(q, kind = 0) {
  const g = new Geo(q > 1 ? 32768 : 16384), K = COAT[kind], ar = q > 1 ? 18 : q ? 12 : 7, per = q > 1 ? 3 : q ? 2 : 1, hair = (c, i = 0) => { g.mat(L.HIDE, c, 150); g.seed = i; }, sm = (T) => curve(T, per);
  hair(K.hair); { const T = sm(BARREL); loft(g, T.map(p => [0, p[1], p[0]]), T.map(p => [Math.max(.004, p[2]), Math.max(.004, p[3])]), ar); }
  { const T = sm(NECK); loft(g, T.map(p => [0, p[1], p[0]]), T.map(p => [p[2], p[3]]), ar); } { const T = sm(HEAD); loft(g, T.map(p => head(p[0], 0, -p[2])), T.map(p => [Math.max(.004, p[1]), Math.max(.004, p[2])]), ar); }
  if (q) { // the round of the jaw, brows, ears, eyes and nostrils
    for (const s of [-1, 1]) { g.push().move(...head(.185, s * .052, -.150)).scale(.62, 1, 1); g.sphere(0, 0, 0, .088, 10, 8); g.pop(); const e = head(-.030, s * .050, .010); g.push().move(...e).rotX(-.22).rotZ(-s * .16).scale(1, 1, .62); g.lathe([[.026, -.03], [.036, .03], [.030, .085], [.012, .135], [0, .150]], 8); g.pop(); }
    g.mat(L.ENAMEL, 0x140f0c, 250); for (const s of [-1, 1]) { const e = head(.128, s * .087, -.062); g.sphere(...e, .021, 8, 6); } g.mat(L.HIDE, 0x1a1412, 120); for (const s of [-1, 1]) { g.push().move(...head(.528, s * .036, -.026)).scale(.6, 1, .9); g.sphere(0, 0, 0, .019, 7, 5); g.pop(); } g.push().move(...head(.560, 0, -.048)).scale(1.04, .9, 1); g.sphere(0, 0, 0, .040, 10, 7); g.pop();
    if (K.blaze) { g.mat(L.HIDE, 0xf0ebe2, 140); const P = [.05, .12, .22, .32, .42, .50].map(d => head(d, 0, .0035)); strap(g, P, P.map(() => UP), .034, .002); }
  }
  const leg = (i, x, T, foot, pt) => { const s = i % 2 ? -1 : 1, J = sm(T), low = K.socks?.includes(i); hair(K.hair, i); loft(g, J.map(p => [s * p[4], p[1], p[0]]), J.map(p => [p[2], p[3]]), q > 1 ? 12 : q ? 8 : 5, { side: [1, 0, 0], up: [0, 0, -1] }); if (q && (low || K.points !== K.hair)) { const B = J.filter(p => p[1] < (low ? .30 : .47)); hair(low ? 0xe8e2d6 : K.points, i); loft(g, B.map(p => [s * p[4], p[1], p[0]]), B.map(p => [p[2] + .0025, p[3] + .0025]), q > 1 ? 12 : 8, { side: [1, 0, 0], up: [0, 0, -1] }); } g.mat(L.ENAMEL, low ? 0x8a7a64 : 0x2b2420, 120); g.push().move(s * x, 0, foot); g.lathe([[0, .0], [.067, .0], [.066, .012], [.054, .082], [.046, .090]], q > 1 ? 12 : 7, q < 2); g.pop(); };
  // [z, y, half width, half depth, x]
  for (const s of [0, 1]) leg(1 + s, .122, [[-.42, 1.08, .070, .125, .150], [-.43, .92, .078, .122, .150], [-.44, .76, .062, .085, .140], [-.445, .62, .050, .062, .130], [-.452, .53, .052, .062, .126], [-.450, .47, .050, .056, .125], [-.445, .40, .036, .043, .124], [-.440, .26, .033, .040, .123], [-.436, .175, .042, .050, .122], [-.468, .115, .035, .040, .122], [-.490, .075, .044, .050, .122]], -.494);
  for (const s of [0, 1]) leg(3 + s, .130, [[.55, 1.16, .095, .200, .155], [.56, 1.00, .115, .205, .152], [.545, .84, .096, .165, .148], [.575, .70, .062, .100, .142], [.635, .58, .046, .070, .136], [.655, .52, .045, .064, .134], [.640, .44, .037, .048, .133], [.628, .30, .035, .043, .132], [.622, .19, .043, .052, .131], [.590, .125, .036, .042, .130], [.566, .075, .045, .052, .130]], .562);
  hair(K.mane, 5); { const T = sm([[.86, 1.285, .030, .034], [.945, 1.21, .046, .044], [.975, 1.00, .068, .060], [.970, .76, .070, .058], [.955, .58, .045, .040], [.950, .47, .010, .012]]); loft(g, T.map(p => [0, p[1], p[0]]), T.map(p => [p[2], p[3]]), q > 1 ? 10 : 6, { side: [1, 0, 0], up: [0, 0, 1] }); if (q > 1) { const r = RNG(5); for (let i = 0; i < 46; i++) { const a = r() * TAU, y = r.range(.62, 1.05), x = Math.cos(a) * .062, z = .968 + Math.sin(a) * .054, l = r.range(.10, .22), w = r.range(.008, .016), dx = r.range(-.03, .03); g.quad2([x - w, y, z], [x + w, y, z], [x + dx + .002, y - l, z + .01], [x + dx - .002, y - l, z + .01]); } } }
  // mane, falling to the near side, with a forelock
  hair(K.mane, 0); { const T = sm(NECK), r = RNG(9 + kind), M = q > 1 ? 30 : q ? 14 : 6, at = (t, a, o) => { const k = t * (T.length - 1), i = Math.min(T.length - 2, Math.floor(k)), p = T[i].map((v, j) => lerp(v, T[i + 1][j], k - i)), tz = norm([0, T[i + 1][1] - T[i][1], T[i + 1][0] - T[i][0]]), up = norm(cross([1, 0, 0], tz)); return add([Math.cos(a) * (p[2] + o), p[1], p[0]], up, Math.sin(a) * (p[3] + o)); }, L0 = Array.from({ length: M + 1 }, () => r.range(-.10, .16)); for (const f of [false, true]) surf(g, M, q > 1 ? 5 : 3, (u, v) => at(lerp(.10, 1, u), lerp(1.78, .45 + L0[Math.round(u * M)] + .25 * u, v), .006 + .012 * Math.sin(v * PI)), { flip: f }); const C = Array.from({ length: 7 }, (_, i) => at(lerp(.06, 1, i / 6), PI / 2, .004)); loft(g, C, C.map((_, i) => [lerp(.016, .024, i / 6), .022]), 6); }
  if (q) { const P = [head(-.05, 0, .028), head(.02, .006, .022), head(.10, .012, .016), head(.17, .010, .008)]; loft(g, P, [[.020, .016], [.034, .012], [.026, .008], [.006, .003]], 6); }
  if (q) harness(g, q, kind === 2); return g;
}

/** Loose hair standing off a rounded body: many thin blades lying along the flow of the coat. */
function shag(g, P, rad, n, len, seed, lean = .55) {
  const r = RNG(seed), m = P.length - 1; for (let i = 0; i < n; i++) { const t = r() * (m - 1) + .5, k = Math.floor(t), f = t - k, c = P[k].map((v, j) => lerp(v, P[k + 1][j], f)), R = rad[k].map((v, j) => lerp(v, rad[k + 1][j], f)), a = r() * TAU, T = norm(sub(P[k], P[k + 1])), s = norm(cross(T, Math.abs(T[1]) > .9 ? [0, 0, 1] : [0, 1, 0])), u = cross(s, T), nn = norm(add([s[0] * Math.cos(a) / R[0], s[1] * Math.cos(a) / R[0], s[2] * Math.cos(a) / R[0]], u, Math.sin(a) / R[1])), b = add(add(c, s, Math.cos(a) * R[0] * .985), u, Math.sin(a) * R[1] * .985), l = len * r.range(.6, 1.3), d = norm(add(add([T[0] * lean, T[1] * lean, T[2] * lean], nn, .26), [0, -1, 0], .35)), w = norm(cross(nn, d)), e = add(b, d, l), h = l * .12, i0 = g.n, q = [add(b, w, h), add(b, w, -h), e]; q.forEach((p, j) => g.vert(...p, ...nn, j < 2 ? j * .03 + r() : .5, j < 2 ? 0 : l)); g.face(i0, i0 + 1, i0 + 2); g.face(i0 + 1, i0, i0 + 2); }
}
/** A brown bear on the same skeleton: high shoulders, low head, a rump that slopes away, and flat feet. */
export function bear(q) {
  const g = new Geo(16384), n = q > 1 ? 18 : q ? 11 : 6, per = q > 1 ? 3 : q ? 2 : 1, M = (c, i = 0) => { g.mat(L.HIDE, c, 96); g.seed = i; }, fur = 0x3b281c, dark = 0x281a13, tan = 0x64492f;
  const tube = (T, c, i, o = {}, k = 0, sd = 1) => { const S = curve(T, per), P = S.map(p => [p[4] || 0, p[1], p[0]]), R = S.map(p => [Math.max(.004, p[2]), Math.max(.004, p[3])]); M(c, i); loft(g, P, R, o.n || n, o); if (q > 1 && k) shag(g, P, R, k, o.len || .085, sd, o.lean); };
  tube([[.98, .98, .05, .06], [.93, .99, .20, .22], [.78, 1.03, .315, .330], [.52, 1.09, .375, .390], [.20, 1.09, .395, .400], [-.12, 1.13, .385, .410], [-.38, 1.20, .350, .420], [-.56, 1.19, .285, .350], [-.70, 1.15, .220, .265], [-.78, 1.12, .16, .19]], fur, 0, {}, 1500, 3);
  tube([[-.56, 1.17, .240, .300], [-.74, 1.135, .222, .250], [-.90, 1.10, .210, .214], [-1.00, 1.085, .206, .198], [-1.09, 1.065, .190, .178], [-1.16, 1.035, .154, .146], [-1.22, 1.005, .116, .118], [-1.30, .985, .100, .100], [-1.37, .976, .084, .082], [-1.40, .974, .030, .030]], fur, 0, { len: .05 }, 460, 5);
  M(tan); loft(g, curve([[0, 1.004, -1.212], [0, .985, -1.29], [0, .974, -1.355], [0, .970, -1.412]], per), curve([[.120, .121], [.106, .106], [.093, .091], [.052, .056]], per).map(r => r.slice(0, 2)), n); g.mat(L.ENAMEL, 0x15100e, 220); g.push().move(0, 1.012, -1.400).scale(1.35, .9, .8); g.sphere(0, 0, 0, .036, 10, 7); g.pop(); g.rod([0, .985, -1.418], [0, .940, -1.404], .005, .004, 5, false); for (const s of [-1, 1]) g.rod([0, .940, -1.404], [s * .088, .925, -1.318], .005, .003, 5, false);
  for (const s of [-1, 1]) { g.mat(L.ENAMEL, 0x120d0b, 250); g.sphere(s * .092, 1.082, -1.176, .017, 8, 6); M(dark); g.push().move(s * .158, 1.250, -1.000).rotZ(-s * .4).scale(1, 1, .5); g.sphere(0, 0, 0, .074, 10, 7); g.pop(); M(0x33231a); g.push().move(s * .158, 1.246, -1.024).rotZ(-s * .4).scale(1, 1, .4); g.sphere(0, 0, 0, .046, 8, 6); g.pop(); }
  const o = { side: [1, 0, 0], up: [0, 0, -1], n: q > 1 ? 13 : q ? 8 : 5, len: .075, lean: .8 }; for (const s of [-1, 1]) {
    tube([[-.40, 1.34, .040, .080, s * .170], [-.41, 1.25, .110, .175, s * .205], [-.42, 1.13, .152, .228, s * .240], [-.43, .98, .162, .212, s * .262], [-.43, .76, .140, .170, s * .262], [-.42, .52, .115, .130, s * .250], [-.43, .30, .104, .115, s * .240], [-.45, .14, .104, .118, s * .236], [-.46, .06, .100, .120, s * .236]], dark, s < 0 ? 1 : 2, o, 260, 7 + s);
    tube([[.56, 1.28, .040, .110, s * .160], [.58, 1.18, .120, .225, s * .195], [.60, 1.07, .160, .285, s * .222], [.62, .92, .178, .285, s * .245], [.60, .72, .160, .225, s * .250], [.63, .52, .115, .150, s * .240], [.68, .32, .095, .110, s * .232], [.66, .14, .098, .112, s * .230], [.64, .06, .098, .125, s * .230]], fur, s < 0 ? 3 : 4, o, 320, 17 + s);
    for (const [i, z, c] of [[s < 0 ? 1 : 2, -.46, dark], [s < 0 ? 3 : 4, .64, dark]]) { M(c, i); loft(g, [[s * .235, .075, z + .16], [s * .235, .070, z + .04], [s * .236, .070, z - .12], [s * .237, .052, z - .225], [s * .237, .045, z - .25]], [[.075, .050], [.112, .070], [.122, .070], [.100, .050], [.03, .02]], q ? 10 : 6); if (q) { g.mat(L.ENAMEL, 0x1c1613, 180); g.seed = i; for (let k = -2; k <= 2; k++) g.rod([s * .237 + k * .040, .048, z - .225], [s * .237 + k * .042, .012, z - .285], .009, .002, 5, false); } }
  }
  M(fur, 5); g.sphere(0, 1.06, .985, .062, 8, 6, .075); return g;
}
