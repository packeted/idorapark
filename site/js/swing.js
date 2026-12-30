// The two circle swings. First the one on the south lawn, the Circle Swing: its fence, lawn and red gate, the pagoda over the motor, and the steel tower that stands on the pagoda's four corners.
//
// Two tinted postcards show it. One was taken from an upper window of the Scenic Railway's station with the boats at rest; its camera was solved on
// the survey, which gives the pagoda ("electric power, 12 feet") and says of the tower only that it is above sixty feet. The other shows the boats in
// flight from the north, 35 degrees out: with the height of the tower that makes cables of eighteen metres and a turn in nine and a half seconds.
import { L } from './mat.js';
import { edge, plain, slab, globe } from './kit.js';
import { door } from './houses.js';
import { surf } from './forms.js';
import { WARM, bulbs, sign, lanterns } from './park1.js';
import { lerp, TAU } from './util.js';
const PI = Math.PI, RED = 0x9a3426, DARK = 0x6e241c, STEEL = 0x8c9692, FENCE = 0x7c3c2e, A = .31;
/** The mast, and the fence round it, which is not quite in the middle. */
export const MAST = [-85.6, -104.65], RING = [-85.2, -106.2, 15.2];
const GATE = [[-80.7, -119.2], [-78.2, -119.0]]; // left and right post, seen from outside, are these two the other way round
const ringAt = (a) => { const g = Math.atan2(-12.9, 5.75), d = Math.atan2(Math.sin(a - g), Math.cos(a - g)), r = RING[2] - 1.15 * Math.exp(-((d / .34) ** 2)); return [RING[0] + Math.cos(a) * r, RING[1] + Math.sin(a) * r]; };
/** What the ride needs to know: collar of the turning head, reach of its arms, how far they rise, length of the cables. */
export const SWING = { H: 17.7, arm: 5.1, rise: 2.9, cable: 18.5, ring: 1.15, top: 23.3, wMax: .66, rad: 14, col: [0xb03a2a, 0x5f8f3e], exit: [-79.7, -122.0], tower: (P, g) => tower(P, g) };

export function swingBase(P) {
  const g = P.g('south'), [cx, cz] = MAST, y = P.H(cx, cz), M = P.mask; P.swing = { x: cx, y, z: cz, ring: RING };
  // lawn inside the fence, cement round the pagoda and out to the gate
  M.poly(Array.from({ length: 72 }, (_, i) => { const q = ringAt(i / 72 * TAU), k = .993; return [lerp(RING[0], q[0], k), lerp(RING[1], q[1], k)]; }), 'rgb(255,0,0)', true); M.disc(cx, cz, 10.4, 'rgb(0,255,0)', true); M.poly([[cx, cz], [-94.2, -114.2], [-91.2, -119.4], [-86.4, -120.9], [-82.6, -120.0], [-80.6, -119.3], [-78.0, -119.1], [-76.6, -118.4], [-77.9, -115.8]], 'rgb(0,255,0)', true);
  pagoda(P, g, cx, y, cz);
  // the fence: a panel crossed like a gate, then one of plain bars, and so on round
  const a0 = Math.atan2(GATE[1][1] - RING[1], GATE[1][0] - RING[0]), a1 = Math.atan2(GATE[0][1] - RING[1], GATE[0][0] - RING[0]) + TAU, n = 64, pt = Array.from({ length: n + 1 }, (_, i) => i === 0 ? GATE[1] : i === n ? GATE[0] : ringAt(lerp(a0, a1, i / n))), h = .82;
  for (let i = 0; i < n; i++) {
    const a = pt[i], b = pt[i + 1], ya = P.H(...a), yb = P.H(...b), q = (t, v) => [lerp(a[0], b[0], t), lerp(ya, yb, t) + v, lerp(a[1], b[1], t)]; g.mat(L.PAINT, FENCE, 150).beam(q(0, -.2), q(0, h + .05), .1, .1); g.beam(q(0, h), q(1, h), .1, .07); g.beam(q(0, .12), q(1, .12), .06, .07); g.beam(q(0, h - .15), q(1, h - .15), .04, .05);
    if (i % 2) for (let k = 1; k < 8; k++) g.beam(q(k / 8, .12), q(k / 8, h - .15), .035, .035, [0, 1, 0], false); else { for (const t of [.27, .73]) g.beam(q(t, .12), q(t, h - .15), .04, .04, [0, 1, 0], false); g.beam(q(.27, .14), q(.73, h - .17), .035, .035, [0, 1, 0], false); g.beam(q(.73, .14), q(.27, h - .17), .035, .035, [0, 1, 0], false); for (const [u, v] of [[0, .27], [.73, 1]]) g.beam(q(u, .4), q(v, .4), .03, .035, [0, 1, 0], false); }
    P.bar(a, b, .07);
  }
  // pairs of thin posts inside it carry strings of paper lanterns
  const m = 21, L0 = Array.from({ length: m }, (_, i) => lerp(a0 + .16, a1 - .22, i / (m - 1))), COLS = [0xd8642c, 0xe4b440, 0x76a052, 0xa8ccc4, 0xc23c2c, 0xe8c860]; let pv = null;
  for (const a of L0) { const q = ringAt(a), k = 1 - .5 / RING[2], x = lerp(RING[0], q[0], k), z = lerp(RING[1], q[1], k), yy = P.H(x, z), t = [-Math.sin(a) * .13, Math.cos(a) * .13]; g.mat(L.PAINT, 0x4a4a40); for (const s of [-1, 1]) g.beam([x + t[0] * s, yy - .1, z + t[1] * s], [x + t[0] * s, yy + 2.05, z + t[1] * s], .055, .055); for (const v of [1.5, 1.98]) g.beam([x - t[0], yy + v, z - t[1]], [x + t[0], yy + v, z + t[1]], .045, .05); const c = [x, yy + 1.95, z]; if (pv) lanterns(P, pv, c, .34, 7, { s: .92, cols: COLS, seg: 14 }); pv = c; }
  gate(P, g); for (const [x, z, s] of [[-83.3, -119.0, .5], [-75.6, -116.3, .52], [-94.9, -112.2, .5]]) P.plant('palm', x, z, s);
  P.place('swing', 'Circle Swing', [-79.0, -124.2], 2);
}
/** A gate like the ones before Japanese shrines, with the ticket window under one half of it. */
function gate(P, g) {
  const [b, a] = GATE, y = P.H((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); edge(g, a, b, y, (l) => { // from outside: the way in on the left, the booth on the right
    g.mat(L.PAINT, RED, 150); for (const x of [0, l]) g.rod([x, -.3, 0], [x, 3.3, 0], .13, .11, 12); for (const h of [2.69, 3.34]) { g.box(l / 2 - 2.65, h - .11, -.12, l / 2 + 2.65, h + .11, .12); g.mat(L.PAINT, 0x3a2a22).box(l / 2 - 2.75, h + .11, -.16, l / 2 + 2.75, h + .16, .16); g.mat(L.PAINT, RED, 150); } for (const x of [l * .27, l * .73]) g.box(x - .09, 2.85, -.06, x + .09, 3.23, .06);
    sign(P, g, 'CIRCLE SWING', l / 2 - .56, 2.86, 1.12, .36, .07, { bg: '#f0e2c0', fg: '#7a2018', border: '#7a2018', two: 1, px: 150 });
    const x0 = l - 1.32, x1 = l - .02; g.mat(L.VGROOVE, RED); for (const [p, q] of [[[x0, .55], [x1, .55]], [[x1, .55], [x1, -.55]], [[x1, -.55], [x0, -.55]], [[x0, -.55], [x0, .55]]]) { const front = p[1] === .55 && q[1] === .55, H = front ? 1.02 : 2.2; g.quad([p[0], -.3, p[1]], [q[0], -.3, q[1]], [q[0], H, q[1]], [p[0], H, p[1]]); g.ao = .6; g.quad([q[0], -.3, q[1]], [p[0], -.3, p[1]], [p[0], H, p[1]], [q[0], H, q[1]]); g.ao = 1; }
    g.box(x0, 1.86, .47, x1, 2.2, .55, 'lr'); for (const x of [x0 + .065, x1 - .065]) g.cbox(x, 1.0, .485, .1, .9, .1); g.mat(L.PLANK, 0xc8a070).box(x0 - .04, 1.02, .30, x1 + .04, 1.07, .74); g.mat(L.PAINT, DARK).box(x0 - .1, 2.2, -.65, x1 + .1, 2.27, .68); sign(P, g, 'TICKETS', x0 + .12, 1.9, 1.06, .26, .56, { bg: '#f0e2c0', fg: '#7a2018' }); P.seller(g, (x0 + x1) / 2, 0, -.05, ''); globe(g, P.fit, (x0 + x1) / 2, 1.72, 0, .1, { power: 2, hang: .1 });
    for (const x of [.1, l - .1]) globe(g, P.fit, x, 2.2, .42, .15, { power: 3, arm: [0, -.3] });
    P.solid([[x0, .55], [x1, .55], [x1, -.55], [x0, -.55]].map(q => P.wxz(g, ...q))); P.ringSolid(...P.wxz(g, 0, 0), .15, 8); P.ringSolid(...P.wxz(g, l, 0), .15, 8);
  });
}
/** Red boards on the south, dark green ones on the east, and a gray ribbed roof that sweeps up to a red ridge. */
function pagoda(P, g, x, y, z) {
  g.at(x, y, z, -A, g => {
    P.solid([[-2.3, -2.45], [2.3, -2.45], [2.3, 2.45], [-2.3, 2.45]].map(q => P.wxz(g, ...q)));
    const hx = 2.3, hz = 2.45, E = 2.95, F = 3.3, H = 2.8, up = (v) => 2.66 + 3.1 * Math.max(0, v) ** 1.85, lift = (u, v) => Math.abs(2 * u - 1) ** 3 * lerp(.26, .34, v), at = (s, u, v) => [s * E * (1 - v), up(v) + lift(u, v), lerp(-F, F, u)];
    const side = (ax, az, bx, bz, col, fn) => { const l = Math.hypot(bx - ax, bz - az); g.push().move(ax, 0, az).rotY(Math.atan2(-(bz - az), bx - ax)); g.mat(L.VGROOVE, col); fn(l); g.mat(L.PAINT, DARK); for (const q of [0, l]) g.box(q - .1, -.5, -.02, q + .1, H, .06, 'k'); g.box(0, 1.98, 0, l, 2.1, .05, 'k'); g.pop(); };
    const gable = (l) => { const T = Array.from({ length: 17 }, (_, i) => { const X = l * i / 16, v = 1 - Math.abs(X - l / 2) / E; return [X, up(v) + .1]; }); return T; };
    side(-hx, hz, hx, hz, 0xa03a2c, (l) => { slab(g, gable(l), l, -.5, { t: .12, m: [L.VGROOVE, 0xa03a2c] }); }); side(hx, hz, hx, -hz, 0x33453a, (l) => plain(g, l, -.5, H)); side(-hx, -hz, -hx, hz, 0x33453a, (l) => plain(g, l, -.5, H));
    side(hx, -hz, -hx, -hz, 0x8a3226, (l) => { slab(g, gable(l), l, -.5, { t: .12, m: [L.VGROOVE, 0x8a3226] }); door(g, l / 2, 0, [0, 0xc89a50, 0x3a2a20], true, { w: .95, h: 1.95, transom: 0, glass: false }); g.mat(L.PAINT, 0xf0ead8).box(l / 2 - .62, 2.2, .0, l / 2 + .62, 2.62, .05, 'k'); });
    for (const s of [-1, 1]) {
      g.mat(L.CORR, 0xbcb6a6, 66); surf(g, 10, 9, (u, v) => at(s, u, v), { flip: s > 0 }); g.mat(L.VGROOVE, 0x5e261e); g.ao = .55; surf(g, 10, 9, (u, v) => { const q = at(s, u, v); return [q[0], q[1] - .1, q[2]]; }, { flip: s < 0 }); g.ao = 1;
      for (let k = 0; k <= 6; k++) { g.mat(L.PAINT, RED, 150); for (let i = 0; i < 9; i++) { const p = at(s, k / 6, i / 9), q = at(s, k / 6, (i + 1) / 9), end = k % 6 === 0, dz = end ? (k ? .04 : -.04) : 0; g.beam([p[0], p[1] + (end ? -.02 : .03), p[2] + dz], [q[0], q[1] + (end ? -.02 : .03), q[2] + dz], end ? .1 : .055, end ? .26 : .06); } }
      g.mat(L.PAINT, RED, 150); for (let i = 0; i < 8; i++) { const p = at(s, i / 8, 0), q = at(s, (i + 1) / 8, 0); g.beam([p[0], p[1] - .06, p[2]], [q[0], q[1] - .06, q[2]], .08, .2); }
      for (const u of [0, 1]) for (let i = 0; i < 7; i++) { const q = at(s, u, i / 7 + .05); P.fit.bulbs.add(...g.world([q[0], q[1] - .2, q[2] + (u ? .1 : -.1)]), WARM, .9, .1, 0); } bulbs(P, g, [s * (E + .06), 2.62, -F * .8], [s * (E + .06), 2.62, F * .8], .55);
    }
    g.mat(L.PAINT, RED, 150); for (let i = 0; i < 10; i++) { const p = at(1, i / 10, 1), q = at(1, (i + 1) / 10, 1); g.beam([0, p[1] + .1, p[2]], [0, q[1] + .1, q[2]], .24, .3); } for (const s of [-1, 1]) { const q = at(1, s > 0 ? 1 : 0, 1); g.beam([0, q[1] + .1, q[2]], [0, q[1] + .5, q[2] + s * .42], .18, .2); g.beam([0, q[1] + .5, q[2] + s * .42], [0, q[1] + .86, q[2] + s * .5], .1, .12); }
  });
}
/** Four straight legs, ties and crossed rods in every bay, a ladder on the west side. */
function tower(P, g) {
  const T = SWING.H, w = (h) => 2.62 - .1164 * h, lv = [0, 3.2, 6.2, 8.9, 11.2, 13.2, 14.9, 16.4, T]; g.push().rotY(-A); g.mat(L.STEEL, STEEL, 120);
  for (let k = 0; k < 4; k++) { g.push().rotY(k * PI / 2); for (const e of [0, 1]) { const o = e ? .0 : .11; g.beam([w(0) - o, -.3, w(0) - .11 + o], [w(T) - o * .6, T, w(T) - .06 + o * .6], .075, .075, [0, 0, 1], false); } for (let i = 1; i < lv.length - 1; i++) { const a = lv[i], b = lv[i + 1], A0 = w(a), B0 = w(b), roof = i === 1 && k % 2 === 0; /* the ridge is in the way there */ g.beam([-B0, b, B0], [B0, b, B0], .07, .09, [0, 0, 1], false); if (i === 1) g.beam([-A0, a, A0], [A0, a, A0], .07, .09, [0, 0, 1], false); if (roof) continue; g.beam([-A0, a, A0], [B0, b, B0], .035, .05, [0, 0, 1], false); g.beam([A0, a, A0], [-B0, b, B0], .035, .05, [0, 0, 1], false); } g.pop(); }
  g.push().rotY(-PI / 2); for (const s of [-.2, .2]) g.beam([s, .1, w(0) + .1], [s, T - .4, w(T) + .12], .05, .05, [0, 0, 1], false); for (let i = 1; i < 56; i++) { const h = i * .31; g.beam([-.2, h, lerp(w(0) + .1, w(T) + .12, h / T)], [.2, h, lerp(w(0) + .1, w(T) + .12, h / T)], .025, .025, [0, 0, 1], false); } g.pop();
  g.mat(L.STEEL, 0x5a5650).lathe([[.13, 2.8], [.13, T + .4]], 10); g.lathe([[.62, T - .5], [.66, T - .42], [.66, T - .12], [.5, T - .05], [.2, T - .05]], 18); g.lathe([[.5, 14.6], [.54, 14.66], [.54, 14.86], [.3, 14.9]], 16); g.pop();
  for (let k = 0; k < 4; k++) for (let i = 4; i < 30; i++) { const h = T * i / 30, r = (w(h) + .06) * Math.SQRT2, a = k * PI / 2 + PI / 4 + A; P.fit.bulbs.add(...g.world([Math.cos(a) * r, h, Math.sin(a) * r]), WARM, 1.05, .12); }
}
/** The rotating head: a steel ring round the tower, a spire on it, six pairs of struts, and rods from tip to tip. */
export function head(hd, o) {
  const { H, arm: R, rise: U, ring: r, top } = o, tip = (i, e = 0, d = 0) => { const a = i / 6 * TAU; return [Math.cos(a) * (R + d) + Math.sin(a) * e, H + .25 + U, -Math.sin(a) * (R + d) + Math.cos(a) * e]; }, STL = 0x6f7873; hd.mat(L.STEEL, STL, 120).lathe([[r - .16, H + .02], [r, H + .02], [r, H + .42], [r - .16, H + .42], [r - .16, H + .02]], 24, true); hd.lathe([[.3, H + .1], [.42, H + .16], [.42, H + .32], [.3, H + .38]], 14);
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, c = Math.cos(a), s = Math.sin(a), q = (d, h, e) => [c * d + s * e, h, -s * d + c * e]; hd.mat(L.STEEL, STL, 120).beam(q(.36, H + .22, 0), q(r - .1, H + .22, 0), .09, .12); for (const e of [-1, 1]) hd.beam(q(r, H + .3, e * .3), tip(i, e * .1), .06, .085); for (const t of [.3, .6]) hd.beam(q(lerp(r, R, t), lerp(H + .3, H + .25 + U, t), -lerp(.3, .1, t)), q(lerp(r, R, t), lerp(H + .3, H + .25 + U, t), lerp(.3, .1, t)), .04, .04); hd.beam(tip(i, -.75), tip(i, .75), .08, .1); hd.beam(tip(i), tip(i + 1), .035, .035); }
  const w = (h) => lerp(.52, .17, (h - H) / (top - H)), n = 7; for (let k = 0; k < 4; k++) { hd.push().rotY(k * PI / 2); for (let i = 0; i < n; i++) { const y0 = lerp(H + .4, top, i / n), y1 = lerp(H + .4, top, (i + 1) / n), A0 = w(y0), B0 = w(y1); hd.beam([A0, y0, A0], [B0, y1, B0], .07, .07, [0, 0, 1], false); hd.beam([-A0, y0, A0], [B0, y1, B0], .03, .045, [0, 0, 1], false); hd.beam([A0, y0, A0], [-B0, y1, B0], .03, .045, [0, 0, 1], false); hd.beam([-B0, y1, B0], [B0, y1, B0], .05, .06, [0, 0, 1], false); } hd.pop(); } hd.lathe([[.2, top - .1], [.36, top], [.36, top + .4], [.24, top + .5], [0, top + .56]], 14);
}
// ---- The flying swing inside the race course ---------------------------------------------------
//
// The survey of June 1911 has nothing there; the photograph of 1912 shows its upper half over the roof of the race-course station, and one of its cars in
// flight beside it, 28 degrees out. The six arm tips fix the direction and the proportions. The distance comes from the car: from its keel to its white
// canopy it measures 48 of the picture's points, and that is a car a man can step into only if it hung about 109 metres off, in the middle of the field.
// So the tower was some 25 metres high. By the same measure the cars at rest hung four and a half feet clear of the ground, hence the round platform.
export const FLYING = { at: [-204.0, -268.8], ry: -.356, H: 18.88, arm: 5.95, rise: 2.29, cable: 17.95, ring: 1.18, top: 24.9, stays: 1, spread: .13, wMax: .60, col: [0x35464f, 0xf1ede2], group: 'race', tower: (P, g) => flyTower(P, g), head: (hd, o) => flyHead(hd, o) };
const FW = (h) => 2.48 - .0971 * h, bay = (g, a, b, w, t, tie = 1) => { const A = w(a), B = w(b), m = (a + b) / 2, M = w(m); g.beam([-A, a, A], [B, b, B], t, t * 1.4, [0, 0, 1], false); g.beam([A, a, A], [-B, b, B], t, t * 1.4, [0, 0, 1], false); if (tie) g.beam([-M, m, M], [M, m, M], t * .9, t, [0, 0, 1], false); };
function flyTower(P, g) {
  const T = FLYING.H, lv = [0, 5.0, 9.7, 13.87, 17.55, T]; g.mat(L.STEEL, STEEL, 120);
  for (let k = 0; k < 4; k++) { g.push().rotY(k * PI / 2); g.beam([FW(0), -.3, FW(0)], [FW(T), T, FW(T)], .15, .15, [0, 0, 1], false); for (let i = 0; i < lv.length - 1; i++) { bay(g, lv[i], lv[i + 1], FW, .05, i < 4); const w = FW(lv[i + 1]); g.beam([-w, lv[i + 1], w], [w, lv[i + 1], w], .10, i < 4 ? .16 : .1, [0, 0, 1], false); } g.mat(L.CONC, 0xb4ac9c).cbox(FW(0), -.4, FW(0), .7, .62, .7); g.mat(L.STEEL, STEEL, 120); g.pop(); }
  // the wheel that turns the head hangs in the topmost bay, with the rope that drives it down one side to the motor
  g.mat(L.CAST, 0x4a4c48).lathe([[.14, 17.32], [.56, 17.36], [.56, 17.42], [.5, 17.5], [.56, 17.58], [.56, 17.64], [.14, 17.68]], 22, true); g.mat(L.STEEL, 0x5a5650); for (const s of [-.17, .17]) g.rod([s, 17.6, 0], [s, T + .1, 0], .035, .035, 6); for (const z of [-.5, .5]) g.rod([0, .9, z], [0, 17.5, z], .018, .018, 5, false); g.rod([0, 13.35, .5], [0, 13.7, .5], .06, .06, 7);
  g.mat(L.VGROOVE, 0x6c5a45).cbox(0, -.2, 0, 1.7, 1.5, 1.7, 'b'); g.mat(L.ROOF, 0x6a625a).prism([[-1, -1], [1, -1], [1, 1], [-1, 1]], 1.3, 1.36, { bottom: true });
  for (let k = 0; k < 4; k++) for (let i = 6; i < 30; i++) { const h = T * i / 30, r = (FW(h) + .09) * Math.SQRT2, a = k * PI / 2 + PI / 4; P.fit.bulbs.add(...g.world([Math.cos(a) * r, h, Math.sin(a) * r]), WARM, 1.05, .12); }
}
/** Its head: a flat ring, six thin poles with a knob at the end, and above it the tower carried on to a point, under a round cap from which the stays run down to the poles. */
function flyHead(hd, o) {
  const { H, arm: R, rise: U, ring: r, top } = o, w = (h) => Math.max(.2, .63 - .0971 * (h - H)), Y = H + .25 + U; hd.mat(L.STEEL, STEEL, 120).lathe([[r - .22, H + .04], [r, H + .04], [r, H + .32], [r - .22, H + .32], [r - .22, H + .04]], 26, true);
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, c = Math.cos(a), s = Math.sin(a), q = (d, h, e = 0) => [c * d + s * e, h, -s * d + c * e]; hd.mat(L.STEEL, STEEL, 120).beam(q(.1, H + .18), q(r - .1, H + .18), .09, .14); hd.rod(q(r - .05, H + .26), q(R, Y), .07, .05, 8); hd.sphere(...q(R, Y), .1, 10, 7); hd.mat(L.STEEL, 0x4e4a44).rod(q(R, Y), q(R, Y - .34), .03, .03, 6); hd.beam(q(R, Y - .34, -.16), q(R, Y - .34, .16), .05, .05); }
  const lv = [H + .32, 21.06, 22.85]; hd.mat(L.STEEL, STEEL, 120); for (let k = 0; k < 4; k++) { hd.push().rotY(k * PI / 2); hd.beam([w(lv[0]), lv[0], w(lv[0])], [w(22.85), 22.85, w(22.85)], .11, .11, [0, 0, 1], false); for (let i = 0; i < 2; i++) { bay(hd, lv[i], lv[i + 1], w, .04, 0); const b = w(lv[i + 1]); hd.beam([-b, lv[i + 1], b], [b, lv[i + 1], b], .07, .09, [0, 0, 1], false); } hd.pop(); }
  hd.mat(L.STEEL, 0x7d8783, 120).lathe([[.27, 22.8], [.27, 23.8], [.14, 23.9], [.11, 24.45], [.4, 24.78], [.42, 24.84], [.42, 25.22], [.36, 25.27], [0, 25.29]], 16, true);
}
/** A low round platform beneath the resting cars, steps up to it, and a rail all round the field they fly over. */
export function flyDeck(P) {
  const g = P.g('race'), [x, z] = FLYING.at, y = P.H(x, z), D = .9, R0 = 6.95, R1 = 8.6, n = 28, at = (r, a, h) => [x + Math.cos(a) * r, h, z + Math.sin(a) * r], xz = (r, a) => [x + Math.cos(a) * r, z + Math.sin(a) * r], in0 = .4986;
  for (let i = 0; i < n; i++) { const a = in0 + (i - .5) / n * TAU, b = in0 + (i + .5) / n * TAU, m = (a + b) / 2, Y = y + D; g.mat(L.PLANK, i % 3 ? 0xa48f70 : 0x9a8565).quad(at(R0, b, Y), at(R1, b, Y), at(R1, a, Y), at(R0, a, Y)); g.mat(L.PLANK, 0x8a7557); g.quad(at(R1, a, Y - .02), at(R1, b, Y - .02), at(R1, b, Y - .24), at(R1, a, Y - .24)); g.quad(at(R0, b, Y - .02), at(R0, a, Y - .02), at(R0, a, Y - .24), at(R0, b, Y - .24)); g.mat(L.TIMBER, 0x6b583f); for (const r of [R0 + .1, R1 - .1]) g.beam(at(r, a, y - .5), at(r, a, Y - .03), .11, .11); g.beam(at(R0 + .05, a, Y - .1), at(R1 - .05, a, Y - .1), .09, .14, [0, 1, 0], false); if (i % 2) for (const [p, q] of [[a, b], [b, a]]) g.beam(at(R1 - .1, p, y + .02), at(R1 - .1, q, Y - .2), .03, .09, [0, 1, 0], false); P.walk([xz(R0, a), xz(R0, b), xz(R1, b), xz(R1, a)], Y); P.bar(xz(R1 - .1, a), xz(R1 - .1, b), .06, y - 1, Y - .3, 1); }
  const c = Math.cos(in0), s = Math.sin(in0), T = 4, q = (r, e) => [x + c * r - s * e, z + s * r + c * e]; for (let k = 1; k < T; k++) { const h = D * k / T, a = R1 + (T - k) * .3, b = a - .32, V = [q(b, -.9), q(a, -.9), q(a, .9), q(b, .9)], p = (i, h) => [V[i][0], y + h, V[i][1]]; g.mat(L.PLANK, 0xa48f70); g.quad(p(0, h), p(3, h), p(2, h), p(1, h)); g.quad(p(1, h), p(2, h), p(2, h - .24), p(1, h - .24)); g.quad(p(0, h), p(1, h), p(1, -.3), p(0, -.3)); g.quad(p(2, h), p(3, h), p(3, -.3), p(2, -.3)); P.walk(V, y + h); }
}
/** Booth no. 33 of the survey: ten feet by sixteen. The postcard shows its striped awnings and the back of a big board on its roof, whose words can no longer be read. */
export function stripedBooth(P) {
  const g = P.g('south'), x = -71.5, z = -83.4, y = P.H(x, z), W = 2.4, D = 1.5, st = [0xf4ecdc, 0xb8362c]; g.at(x, y, z, .2, g => {
    const wall = (ax, az, bx, bz, open) => { const l = Math.hypot(bx - ax, bz - az); g.push().move(ax, 0, az).rotY(Math.atan2(-(bz - az), bx - ax)); g.mat(L.VGROOVE, 0xe8dcc4); if (open) { g.quad2([0, -.4, 0], [l, -.4, 0], [l, 1.02, 0], [0, 1.02, 0]); g.mat(L.PLANK, 0xc8a884).box(-.05, 1.02, -.28, l + .05, 1.08, .24); } else { const n = Math.round(l / .3); for (let i = 0; i < n; i++) { g.mat(L.CANVAS, st[i % 2]); g.quad2([l * i / n, -.3, 0], [l * (i + 1) / n, -.3, 0], [l * (i + 1) / n, 2.66, 0], [l * i / n, 2.66, 0]); } } g.mat(L.PAINT, 0xf0e8d8); for (const q of [0, l]) g.box(q - .06, -.3, -.06, q + .06, 2.7, .06); g.pop(); };
    wall(-W, D, W, D, true); wall(W, D, W, -D, false); wall(W, -D, -W, -D, true); wall(-W, -D, -W, D, false);
    for (const s of [-1, 1]) { g.push(); if (s < 0) g.rotY(PI); const n = 18; for (let i = 0; i < n; i++) { const a = lerp(-W - .2, W + .2, i / n), b = lerp(-W - .2, W + .2, (i + 1) / n); g.mat(L.CANVAS, st[i % 2]); g.quad2([a, 2.42, D + 1.05], [b, 2.42, D + 1.05], [b, 3.35, 0], [a, 3.35, 0]); const m = (a + b) / 2; g.tri([a, 2.42, D + 1.05], [m, 2.16, D + 1.05], [b, 2.42, D + 1.05]); g.tri([b, 2.42, D + 1.05], [m, 2.16, D + 1.05], [a, 2.42, D + 1.05]); } g.mat(L.PAINT, 0xf0e8d8); for (const q of [-W - .1, W + .1]) g.beam([q, 1.7, D], [q, 2.42, D + 1.0], .04, .04); bulbs(P, g, [-W, 2.40, D + 1.08], [W, 2.40, D + 1.08], .36); g.pop(); }
    g.mat(L.CANVAS, 0xeadfc8); for (const s of [-1, 1]) { const X = s * (W + .2); s > 0 ? g.tri([X, 2.42, D + 1.05], [X, 2.42, -D - 1.05], [X, 3.35, 0]) : g.tri([X, 2.42, -D - 1.05], [X, 2.42, D + 1.05], [X, 3.35, 0]); }
    g.mat(L.PAINT, 0x4a3a2c); for (const q of [-1.5, 0, 1.5]) { g.beam([q, 3.1, .1], [q, 5.1, .1], .08, .08); g.beam([q, 3.1, -1.0], [q, 3.72, .06], .06, .06); } for (const t of [0, PI]) { g.push().rotY(t); sign(P, g, 'CANDY', -1.75, 3.7, 3.5, 1.4, t ? -.05 : .15, { bg: '#ece2c8', fg: '#2e2a24', border: '#2e2a24' }); g.pop(); } globe(g, P.fit, 0, 2.3, 0, .15, { power: 5, hang: .6 }); g.mat(L.PAINT, 0xd8c8a0).cbox(0, 0, 0, 1.6, 1.0, .5); for (const [q, c] of [[-.5, 0xc8402c], [0, 0xe8c050], [.5, 0x5a8a60]]) for (let k = 0; k < 3; k++) g.mat(L.PAINT, c, 220).push().move(q, 1.0, -.15 + k * .15).lathe([[.06, 0], [.07, .16], [.05, .2], [0, .22]], 8).pop(); P.seller(g, .9, .02, .78, 'candy'); P.solid([[-W, -D - .1], [W, -D - .1], [W, D + .1], [-W, D + .1]].map(q => P.wxz(g, ...q)));
  });
}
