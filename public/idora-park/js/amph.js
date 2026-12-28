// The raised walk round the open-air theatre, with its three entrances.
// A postcard looks along it from beside the south-west entrance, the panorama of 1910 shows the south-east stairs, and the photograph of the crowds,
// about 1912, has the pillar at their head in its corner. The three agree with one another to about a foot, and put the south wall three metres
// farther out than the broken line of the survey of 1911 ("Platform 4'"). Width of the walk, the steps beside the restaurant, and everything north of the entrances, from the survey.
// Guesses: how the steps of the south-west entrance and the way down to the seats look, the far side of whatever is seen from one side only.
import { L } from './mat.js';
import { S, edge, plain, arch, slab, globe, sittable } from './kit.js';
import { curve, loft } from './forms.js';
import { bulbs } from './park1.js';
import { BAY } from './restaurant.js';
import { steps } from './houses.js';
import { lerp } from './util.js';
const PI = Math.PI, E = (x, y) => S((x + 1720) / 2, (y + 60) / 2), ROUGH = 0xd3ccbe, SMOOTH = 0xe6e0d2, WHITE = 0xf3eee2, IRON = 0x24241f, NONE = [0, 0xf6f0e2, 0, 0], UP = { up: [0, 0, 1] };
/** A point by the front of the band stand: metres from its middle toward the right, and out toward the seats. The survey draws the walk right up to the stage; in the photograph of 1915 a wall with a wide opening stands on either side of it and no walk is to be seen, so it ends where those walls do (bandstand.js): seven metres from the stage, a guess beyond the picture's edges. */
const SF = (u, w) => { const A = E(630, 212), B = E(752, 283), l = Math.hypot(B[0] - A[0], B[1] - A[1]), c = (B[0] - A[0]) / l, s = (B[1] - A[1]) / l; return [(A[0] + B[0]) / 2 + c * u - s * w, (A[1] + B[1]) / 2 + s * u + c * w]; };
const WEST = [SF(-14.25, -4.15), SF(-14.25, .04)];
/** Middle of the outer wall from the restaurant round by the south to the band stand, and the edge toward the seats, station by station. */
const N = [-80.13, -283.15], F = [-73.71, -280.01], T = [-58.40, -274.51], C = [-46.23, -270.83], C2 = [-42.81, -272.50];
const O = { a: E(293, 133), b: [-96.7, -306.8], c: [-96.2, -297.35], d: [-93.0, -291.6], e: [-85.6, -285.83], f: N, g: F, h: [-65.0, -276.5], i: [-58.4, -274.95], j: [-49.6, -273.1], k: C, l: C2, m: [-39.3, -279.4], n: [-35.8, -299.2], o: [-36.6, -311.7], p: SF(14.2, -3.24) };
const I = { a: E(345, 170), b: [-91.4, -308.9], c: [-88.2, -299.5], d: [-88.0, -295.0], e: [-83.25, -289.6], f: [-78.1, -287.06], g: [-71.9, -284.0], h: [-63.67, -280.7], i: [-57.45, -279.25], j: [-49.4, -277.56], l: [-45.2, -276.75], m: [-43.2, -283.5], n: [-39.2, -300.2], o: [-40.0, -309.9], p: SF(14.2, .42) };
/* the seat wall stands on the far side of that line, so the edge itself lies a foot and a half farther in */
{ const k = Object.keys(I), q = k.map(n => I[n].slice()), nr = (a, b) => { const x = b[0] - a[0], z = b[1] - a[1], l = Math.hypot(x, z); return [z / l, -x / l]; }; for (let i = 1; i + 1 < k.length; i++) { const u = nr(q[i - 1], q[i]), v = nr(q[i], q[i + 1]), f = .47 / (1 + u[0] * v[0] + u[1] * v[1]); I[k[i]] = [q[i][0] + (u[0] + v[0]) * f, q[i][1] + (u[1] + v[1]) * f]; } }
/** Corner of the walk at the head of the steps beside the restaurant's bay. */
const HEAD = [-96.5, -300.55];
/** The edge toward the seats all the way round, for whatever stands down there (bandstand.js). */
export const PIT = [I.a, E(527, 153), E(632, 213), I.p, I.o, I.n, I.m, I.l, I.j, I.i, I.h, I.g, I.f, I.e, I.d, I.c, I.b];
const box4 = (P, g, a, b, c, d, ...h) => P.solid([[a, c], [b, c], [b, d], [a, d]].map(q => P.wxz(g, ...q)), ...h);
const face = (g, x0, y0, x1, y1, z) => g.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]);

/** One side of a pillar, w wide, with sunk panels [x0, y0, x1, y1] one above the other. */
function panelled(g, w, lo, hi, holes, d = .055) {
  const r = w / 2, [a, , b] = holes[0]; face(g, -r, lo, a, hi, r); face(g, b, lo, r, hi, r); let y = lo; for (const h of holes) { face(g, a, y, b, h[1], r); y = h[3]; } face(g, a, y, b, hi, r);
  for (const [, y0, , y1] of holes) { const z = r - d; g.ao = .72; face(g, a, y0, b, y1, z); g.quad([a, y0, r], [a, y0, z], [a, y1, z], [a, y1, r]); g.quad([b, y0, z], [b, y0, r], [b, y1, r], [b, y1, z]); g.quad([a, y0, r], [b, y0, r], [b, y0, z], [a, y0, z]); g.ao = .5; g.quad([a, y1, z], [b, y1, z], [b, y1, r], [a, y1, r]); g.ao = 1; }
}
/** A woman in a long gown who lifts one arm over her head, in plaster relief, 2.1 m high. */
function muse(g) {
  g.scale(1, 1, .42); g.mat(L.PAINT, 0xe9e3d5, 60); g.box(-.24, 0, -.1, .24, .05, .20, 'k');
  loft(g, curve([[.03, .04, .02], [.02, .40, .02], [-.02, .86, .03], [0, 1.18, .02], [.01, 1.42, .04], [0, 1.55, .01], [-.005, 1.64, .01]], 4), curve([[.245, .15], [.205, .14], [.215, .17], [.15, .13], [.185, .16], [.15, .10], [.06, .06]], 4), 12, UP);
  g.sphere(-.015, 1.79, .05, .088, 10, 8, .118); g.sphere(.005, 1.83, .01, .108, 10, 8, .11); g.sphere(.075, 1.80, -.02, .055, 8, 6);
  const rod = (a, b, r0, r1) => g.rod(a, b, r0, r1, 7, false); rod([-.15, 1.52, .03], [-.245, 1.77, .05], .056, .045); rod([-.245, 1.77, .05], [-.10, 2.04, .06], .043, .028); g.sphere(-.08, 2.07, .06, .036, 7, 5); rod([.15, 1.51, .03], [.235, 1.23, .06], .054, .042); rod([.235, 1.23, .06], [.12, 1.02, .16], .040, .028); g.sphere(.105, 1.0, .17, .036, 7, 5);
  for (const [x, u, r] of [[-.17, -.19, .016], [-.09, -.12, .020], [.0, -.01, .017], [.08, .11, .021], [.16, .20, .016]]) rod([x * .75, 1.05, .15], [u, .07, .155], r * .7, r); // folds
  loft(g, curve([[-.09, 2.06, .05], [.10, 2.06, .02], [.22, 1.90, .02], [.25, 1.62, .03], [.21, 1.36, .05]], 5), curve([[.02, .014], [.045, .018], [.05, .02], [.045, .02], [.02, .012]], 5), 6, UP); // a veil blown back
}
/** A lyre, for the small panels. */
function lyre(g) {
  g.scale(1, 1, .5); g.mat(L.PAINT, 0xe9e3d5, 60); for (const s of [-1, 1]) { const p = curve([[.045, .08, .03], [.155, .15, .04], [.150, .28, .04], [.095, .37, .04], [.150, .46, .03]], 5).map(q => [q[0] * s, q[1], q[2]]); loft(g, p, p.map((_, i) => { const r = lerp(.026, .015, i / p.length); return [r, r]; }), 7, UP); g.sphere(s * .150, .465, .03, .024, 7, 5); }
  g.box(-.10, .03, -.02, .10, .07, .06, 'k').box(-.135, .385, .01, .135, .405, .05, 'k'); g.sphere(0, .11, .02, .085, 10, 6, .05); for (const x of [-.045, -.015, .015, .045]) g.rod([x, .10, .045], [x, .39, .045], .005, .005, 4, false);
}
/** Four lamps on an iron frame on top of a pillar: h above it, r from its middle. */
const crown = (P, g, y, r, R = .14, n = 4) => { g.mat(L.STEEL, IRON); const q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].slice(0, n); for (let i = 0; i < q.length; i++) { const [a, b] = q[i], [c, d] = q[(i + 1) % q.length]; if (n > 1) g.rod([a * r, y + .05, b * r], [c * r, y + .05, d * r], .016, .016, 5, false); } for (const [a, b] of q) { g.mat(L.STEEL, IRON).push().move(a * r, y, b * r).lathe([[.055, 0], [.04, .05], [.05, .10], [.085, .19]], 10, true).pop(); globe(g, P.fit, a * r, y + .19, b * r, R, { power: n > 1 ? 1.1 : 2.2, col: IRON }); } };
/** Two-step coping on a square pier of width w; returns its top. */
const cap = (g, y, w, over, h = .30, low = 0) => { g.mat(L.STUCCO, SMOOTH).cbox(0, y, 0, w + over, h * .3, w + over, 't').cbox(0, y + h * .3, 0, w + over * 2, h * .7, w + over * 2, low ? 't' : ''); if (low) { const r = w / 2 + over, Y = y + h; for (let k = 0; k < 4; k++) { g.push().rotY(k * PI / 2).tri([-r, Y, r], [r, Y, r], [0, Y + low, 0]).pop(); } } return y + h; };
/** Something square standing at x, z of the frame at hand; fn also gets the height of the ground there. */
const pyr = (P, g, x, z, ry, w, fn) => g.at(x, 0, z, ry, g => { fn(g, P.H(...P.wxz(g, 0, 0))); box4(P, g, -w / 2, w / 2, -w / 2, w / 2); });
/** The tall pillars of the south-west entrance: relief panels, four lamps. */
function tall(P, g, x, z, ry, y) {
  pyr(P, g, x, z, ry, 1.40, (g, h) => { const lo = h - .5, R = [[-.305, y + 1.37, .305, y + 3.63], [-.305, y + 3.78, .305, y + 4.38]]; g.mat(L.CAST, ROUGH).cbox(0, lo, 0, 1.40, y + .80 - lo, 1.40, 'b'); for (let k = 0; k < 4; k++) { g.push().rotY(k * PI / 2); g.mat(L.CAST, ROUGH); panelled(g, 1.36, y + .80, y + 4.60, R); g.push().move(0, y + 1.42, .68 - .055); muse(g); g.pop(); g.push().move(0, y + 3.83, .68 - .055); lyre(g); g.pop(); g.pop(); } crown(P, g, cap(g, y + 4.60, 1.36, .15), .56); });
}
/** The plain pillars farther east. */
function plainPillar(P, g, x, z, ry, y) { pyr(P, g, x, z, ry, 1.22, (g, h) => { const lo = h - .5; g.mat(L.CAST, ROUGH).cbox(0, lo, 0, 1.2, y + 3.94 - lo, 1.2, 'bt'); g.mat(L.STUCCO, SMOOTH).cbox(0, y - .12, 0, 1.28, .10, 1.28); crown(P, g, cap(g, y + 3.94, 1.2, .12, .26), .46); }); }
/** White lamp pier at the foot of the steps. */
function footPier(P, g, x, z, ry) { pyr(P, g, x, z, ry, .92, (g, lo) => { g.mat(L.STUCCO, WHITE).cbox(0, lo - .4, 0, .90, 2.62, .90, 'bt'); g.cbox(0, lo - .1, 0, .98, .34, .98, 'b'); cap(g, lo + 2.22, .90, .07, .24, .05); g.mat(L.STUCCO, WHITE).cbox(0, lo + 2.46, 0, .46, .98, .46, 'bt'); crown(P, g, cap(g, lo + 3.44, .46, .06, .18), .20, .10); }); }
/** Portrait bust on its own pedestal. The head looks along minus z. */
function bust(g, y, r) {
  g.mat(L.CAST, ROUGH).cbox(0, y, 0, .60, 2.51, .60, 'bt'); cap(g, y + 2.51, .60, .09, .16, .12); g.push().move(0, y + 2.75, 0).rotY(r).mat(L.STUCCO, 0xfaf7ee).lathe([[.15, 0], [.15, .05], [.085, .09], [.08, .14]], 14);
  loft(g, curve([[0, .13, 0], [0, .24, .01], [0, .38, .01], [0, .46, 0], [0, .51, -.005], [0, .60, -.01]], 3), curve([[.10, .08], [.205, .115], [.245, .125], [.15, .10], [.068, .066], [.062, .066]], 3), 14, UP); g.sphere(0, .70, -.02, .098, 12, 9, .128); g.sphere(0, .745, .022, .112, 12, 8, .105); g.sphere(0, .72, .135, .055, 8, 6); g.push().move(0, .69, -.112).rotX(-.25).lathe([[.018, -.03], [.012, .02], [0, .035]], 6).pop(); g.pop();
}
/** Stone bowl on a pedestal set in the low wall. */
function bowl(P, g, x, y, lo, plant, s = 1) {
  g.push().move(x, 0, 0); g.mat(L.CAST, ROUGH).cbox(0, lo, 0, .66, y + 1.12 - lo, .66, 'bt'); const t = cap(g, y + 1.12, .66, .12, .26); g.pop(); vase(P, g, x, t, 0, plant, s);
}
/** The bowl itself, with what grows in it. */
function vase(P, g, x, t, z, plant, s = 1) {
  g.push().move(x, 0, z); g.mat(L.STUCCO, WHITE).push().move(0, t, 0).scale(s).lathe([[.26, 0], [.25, .05], [.17, .11], [.13, .16], [.19, .20], [.33, .27], [.405, .36], [.415, .42], [.385, .50], [.36, .53], [.385, .55], [.385, .58], [.33, .58], [.31, .50]], 20).pop(); g.mat(L.SOIL, 0xffffff).push().move(0, t + .51 * s, 0).lathe([[.32 * s, 0], [0, .04]], 14).pop(); const q = g.world([0, t + .50 * s, 0]); g.pop(); if (plant) P.plant(plant[0], q[0], q[2], plant[1], q[1]);
}
/** Low wall with its coping, seen from outside with A on the left. items: [metres from A, kind, more]; iron rails run between them. o.shut: nobody jumps over it, because there is nothing to go to behind it. */
function lowWall(P, g, A, B, y, items = [], o = {}) {
  edge(g, A, B, 0, l => {
    const lo = Math.min(P.H(...A), P.H(...B)) - .4, a = o.from || 0, b = l - (o.to || 0); g.mat(L.CAST, ROUGH).box(a, lo, -.25, b, y + .60, .25, 'tb'); g.mat(L.STUCCO, SMOOTH).box(a - .02, y + .60, -.31, b + .02, y + .67, .31, 't').box(a - .02, y + .67, -.37, b + .02, y + .76, .37).box(a, y - .12, .25, b, y - .02, .31, 'k'); box4(P, g, a, b, -.33, .33).top = o.shut ? undefined : y + .76;
    const stop = [a - .3, ...items.map(q => q[0]), b + .3]; for (const [x, k, v] of items) { if (k === 'bowl') bowl(P, g, x, y, lo, v); else { g.push().move(x, 0, 0); g.mat(L.CAST, ROUGH).cbox(0, lo, 0, .66, y - lo + .1, .66, 'bt'); bust(g, y, v || 0); g.pop(); } box4(P, g, x - .36, x + .36, -.40, .40); }
    if (o.rail !== 0) for (let i = 0; i + 1 < stop.length; i++) { const p = stop[i] + .33, q = stop[i + 1] - .33; if (q - p < .5) continue; g.mat(L.STEEL, IRON, 150).rod([p, y + 1.05, 0], [q, y + 1.05, 0], .026, .026, 7, false); for (const x of [p + .02, q - .02]) g.sphere(x, y + 1.05, 0, .055, 8, 6); const n = Math.floor((q - p) / 2.6); for (let k = 1; k <= n; k++) { const x = lerp(p, q, k / (n + 1)); g.rod([x, y + .74, 0], [x, y + 1.05, 0], .022, .022, 6, false); } }
  });
}
/** Ticket booth with its corners cut off. In its own frame the window looks along minus z, toward the walk. */
function booth(P, g, x, z, ry, y, door) {
  g.at(x, 0, z, ry, g => {
    const R = .95, c = .35, H = 2.26, p = [[-R, R - c], [-R + c, R], [R - c, R], [R, R - c], [R, -R + c], [R - c, -R], [-R + c, -R], [-R, -R + c]], lo = P.H(x, z) - .4; P.solid(p.map(q => P.wxz(g, ...q)));
    for (let i = 0; i < 8; i++) { const a = p[i], b = p[(i + 1) % 8]; edge(g, a, b, 0, l => {
      if (i === 5) { const w = arch(l / 2, y + 1.07, .56, .62, .28, 10); slab(g, [[0, y + H], [l, y + H]], l, lo, { t: .10, m: [L.CAST, ROUGH], holes: [w] }); g.mat(L.STUCCO, SMOOTH).box(l / 2 - .42, y + 1.0, -.10, l / 2 + .42, y + 1.085, .20); return; }
      g.mat(L.CAST, ROUGH); plain(g, l, lo, y + H);
      if (i === 4 || i === 6) { g.mat(L.PAINT, 0x3c352c, 120).box(l / 2 - .19, y + 1.43, 0, l / 2 + .19, y + 1.81, .025, 'k'); g.mat(L.PAINT, 0xd8c890); for (let k = 0; k < 4; k++) g.box(l / 2 - .13, y + 1.50 + k * .07, .025, l / 2 + .13 - (k % 2) * .06, y + 1.518 + k * .07, .028, 'k'); }
      if (i === 7 || i === 3) { const m = l / 2; g.mat(L.PAINT, WHITE).box(m - .50, y + .96, 0, m + .50, y + 1.80, .05, 'k'); g.mat(L.PAINT, 0x5a5348, 220).box(m - .40, y + 1.05, .05, m + .40, y + 1.71, .056, 'k'); g.mat(L.PAINT, 0xeee4cc); for (const [a, b, d, e] of [[-.34, 1.12, -.04, 1.64], [.03, 1.40, .34, 1.64], [.03, 1.12, .34, 1.35]]) g.box(m + a, y + b, .056, m + d, y + e, .059, 'k'); }
      if (i === 1 && door) { g.mat(L.PAINT, 0x5c4a38, 200).box(l / 2 - .36, y + .02, 0, l / 2 + .36, y + 1.96, .03, 'k'); g.mat(L.STUCCO, SMOOTH).box(l / 2 - .44, y + .02, 0, l / 2 - .36, y + 2.04, .05, 'k').box(l / 2 + .36, y + .02, 0, l / 2 + .44, y + 2.04, .05, 'k').box(l / 2 - .36, y + 1.96, 0, l / 2 + .36, y + 2.04, .05, 'k'); g.mat(L.GOLD, 0xffffff).sphere(l / 2 + .28, y + .98, .06, .03, 8, 6); }
    }); }
    const ring = (s, y0, y1, lid) => { const q = p.map(v => [v[0] * s, v[1] * s]); for (let i = 0; i < 8; i++) { const a = q[i], b = q[(i + 1) % 8]; g.quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]); } g.prism(q, y0, y1, { sides: false, bottom: lid }); }; g.mat(L.STUCCO, SMOOTH); ring(1.03, lo, y + .45); ring(1.07, y + H, y + H + .06, true); ring(1.15, y + H + .06, y + H + .19, true);
    // inside: dark boards, a shelf, a lamp, and the man with the tickets
    g.mat(L.VGROOVE, 0x6a5844); g.ao = .5; for (let k = 0; k < 4; k++) { g.push().rotY(k * PI / 2); if (k !== 2) { g.quad([.60, y, .84], [-.60, y, .84], [-.60, y + H, .84], [.60, y + H, .84]); } g.pop(); } g.ao = 1; g.mat(L.PLANK, 0x9a7a58).box(-.55, y + 1.0, -.84, .55, y + 1.04, -.52); globe(g, P.fit, 0, y + 1.94, .15, .09, { power: 2.4, hang: .06 });
    g.at(0, 0, .12, PI, g => P.seller(g, 0, y - .02, 0, ''));
  });
}
/** Broad steps from the walk down to the ground between two sloping side walls that end in lamp piers. Frame: x along the wall, z outward. */
function stairs(P, g, y, x0, x1, z0, side, o = {}) {
  const m = (x0 + x1) / 2, w = x1 - x0, foot = P.H(...P.wxz(g, m, z0 + 2.4)), ze = steps(g, m, z0, foot, y, w, NONE, true, L.CONC, 0xe9e0d0, []), k = Math.round((ze - z0) / .28), W = (a, b) => P.wxz(g, a, b);
  P.ramp([W(x0, z0), W(x1, z0), W(x1, ze), W(x0, ze)], y, foot, k); g.mat(L.CONC, 0xe2d6c2); g.prism([[x0, o.back ?? 0], [x1, o.back ?? 0], [x1, z0], [x0, z0]], y - .5, y, { bottom: false }); P.walk([W(x0, o.back ?? 0), W(x1, o.back ?? 0), W(x1, z0 + .02), W(x0, z0 + .02)], y);
  for (const [x, zs, s] of side) { // the side wall leaves the pillar at the height of the low wall and comes down less steeply than the steps
    const lo = foot - .4, a = y + .60, b = foot + 1.18, z1 = ze + .02, t = .17, q = [[lo, zs], [lo, z1], [b, z1], [a, zs]]; for (const e of [-1, 1]) { const X = x + e * t, p = q.map(v => [X, v[0], v[1]]); g.mat(L.CAST, ROUGH); e > 0 ? g.quad(p[1], p[0], p[3], p[2]) : g.quad(p[0], p[1], p[2], p[3]); } g.mat(L.STUCCO, SMOOTH).beam([x, a + .08, zs - .02], [x, b + .08, z1 + .02], .50, .15); g.beam([x + s * .19, y - .06, zs], [x + s * .19, foot + .45, z1], .05, .10); box4(P, g, x - .22, x + .22, zs, z1 + .1); footPier(P, g, x, ze + .50, 0); }
}
/** Seat wall along the inner edge, an iron rail behind it, pedestals with lamps ([place, 0]: without): seen from the seats with A on the left, the walk at minus z. */
function seatWall(P, g, A, B, y, y0, lampsAt = [], o = {}) {
  edge(g, A, B, 0, l => {
    const a = o.from || 0, b = l - (o.to || 0); g.mat(L.CAST, ROUGH); g.quad([0, y0 - .7, 0], [l, y0 - .7, 0], [l, y + .01, 0], [0, y + .01, 0], undefined, [.75, .75, 1, 1]); g.mat(L.STUCCO, SMOOTH).box(0, y - .13, 0, l, y - .02, .06, 'k');
    const ped = lampsAt.map(v => Array.isArray(v) ? v : [v, 1]).sort((p, q) => p[0] - q[0]), cut = [a - .42, ...ped.map(v => v[0]), b + .42]; for (const [x, lit] of ped) { g.push().move(x, 0, -.10); g.mat(L.CAST, ROUGH).cbox(0, y0 - .7, 0, .78, y + 1.72 - y0, .78, 'bt'); cap(g, y + 1.02, .78, .09, .24, lit ? .09 : .03); box4(P, g, -.42, .42, -.42, .42); if (!lit) { g.pop(); continue; } g.mat(L.STEEL, IRON, 150).push().move(0, y + 1.30, 0).lathe([[.13, 0], [.12, .06], [.06, .12], [.05, .24]], 10).pop(); g.rod([0, y + 1.5, 0], [0, y + 2.42, 0], .038, .032, 8, false); g.push().move(0, y + 2.38, 0).lathe([[.035, 0], [.09, .06], [.10, .14]], 10).pop(); globe(g, P.fit, 0, y + 2.52, 0, .19, { power: 3, col: IRON }); g.pop(); }
    for (let i = 0; i + 1 < cut.length; i++) { const p = cut[i] + .40, q = cut[i + 1] - .40; if (q - p < .5) continue; g.mat(L.STUCCO, WHITE).box(p, y, -.42, q, y + .38, -.02, 'bt').box(p - .01, y + .38, -.47, q + .01, y + .45, .02); sittable(box4(P, g, p, q, -.44, .04), y, .45); /* the rail behind it is one more thing to get over */ P.bar(P.wxz(g, p, -.03), P.wxz(g, q, -.03), .03).top = y + 1.08; g.mat(L.STEEL, IRON, 150); for (const h of [.78, 1.08]) g.rod([p - .02, y + h, -.03], [q + .02, y + h, -.03], .024, .024, 7, false); for (const x of [p, q]) g.sphere(x, y + 1.08, -.03, .05, 8, 6); const n = Math.max(1, Math.round((q - p) / 2.3)); for (let k = 0; k <= n; k++) { const x = lerp(p + .06, q - .06, k / n); g.rod([x, y + .44, -.03], [x, y + 1.08, -.03], .024, .024, 6, false); }
      if (o.seats) { const n = Math.floor((q - p - .3) / .72), w = g.world([0, 0, 0]), z = g.world([0, 0, -1]), ry = Math.atan2(z[0] - w[0], z[2] - w[2]); for (let k = 0; k < n; k++) { const s = P.wxz(g, lerp(p + .15, q - .15, (k + .5) / n), -.24); P.seat(s[0], y, s[1], ry, .45); } } }
  });
}

export function amphitheatre(P) {
  const g = P.g('amph'), y0 = P.H(...E(600, 400)), y = P.ampY = y0 + 1.22, quadY = (...p) => { g.mat(L.CONC, 0xe9dfcc); g.prism(p, y - .3, y, { sides: false, bottom: false }); P.walk(p, y); };
  // the floor, station by station
  const st = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j'], ea = ['l', 'm', 'n', 'o', 'p']; quadY(O.a, BAY[3], BAY[2], BAY[1], HEAD, O.c, I.c, I.b, I.a); for (let i = 2; i + 1 < st.length; i++) quadY(O[st[i]], O[st[i + 1]], I[st[i + 1]], I[st[i]]); quadY(O.j, O.k, O.l, I.l, I.j); for (let i = 0; i + 1 < ea.length; i++) quadY(O[ea[i]], O[ea[i + 1]], I[ea[i + 1]], I[ea[i]]); const top = [O.a, E(527, 112), WEST[0]], topi = [I.a, E(527, 153), WEST[1]]; for (let i = 0; i < 2; i++) quadY(top[i], topi[i], topi[i + 1], top[i + 1]);
  const at = (A, B, d) => { const l = Math.hypot(B[0] - A[0], B[1] - A[1]); return [lerp(A[0], B[0], d / l), lerp(A[1], B[1], d / l)]; }, flax = (s) => ['phormium', s];
  // the outer wall, west to east
  lowWall(P, g, BAY[1], HEAD, y); lowWall(P, g, O.c, O.d, y, [[3.7, 'bust', .5]]); lowWall(P, g, O.d, O.e, y, [[2.6, 'bowl', flax(.40)], [6.6, 'bust', .2]]); lowWall(P, g, O.e, O.f, y, [[2.97, 'bowl', flax(.62)]], { to: .3 });
  lowWall(P, g, O.g, O.h, y, [[3.65, 'bowl', flax(.38)], [7.1, 'bust', .3]], { from: .3 }); lowWall(P, g, O.h, O.i, y, [[1.71, 'bowl', flax(.40)]], { to: .2 }); lowWall(P, g, O.i, O.j, y, [[5.0, 'bowl', flax(.38)], [8.7, 'bust', -.3]], { from: .2 }); lowWall(P, g, O.j, O.k, y, [[2.1, 'bowl', flax(.40)]], { to: .5 });
  const ry = Math.atan2(-.4393, .8983); tall(P, g, ...N, ry, y); tall(P, g, ...F, ry, y); plainPillar(P, g, ...T, -.26, y); plainPillar(P, g, ...C, Math.atan2(.4384, .8988), y);
  // south-west entrance: a booth in the middle, steps down to the trees
  { const c = [(N[0] + F[0]) / 2, (N[1] + F[1]) / 2]; edge(g, N, F, 0, l => stairs(P, g, y, .70, l - .70, 1.35, [[.05, .68, -1], [l - .05, .68, 1]])); booth(P, g, ...c, ry, y, 1); }
  // the steps beside the bay of the restaurant, seven treads on the survey: its walk is four feet high there, mine nearly six, because the ground falls
  edge(g, HEAD, O.c, 0, l => stairs(P, g, y, .28, l - .28, .9, [[.05, 1.62, -1], [l - .05, 0, 1]]));
  // south-east entrance: the stairs beside the gateway, the booth behind the wall next to the pillar
  edge(g, C, C2, 0, l => stairs(P, g, y, .44, l - .20, .62, [[.22, .60, -1], [l + .02, .10, 1]])); booth(P, g, -47.42, -273.10, -.593, y, 0);
  // between those stairs and the pylon the picture of the crowds shows a high white wall with a bowl on its end pier and a box of flowers
  edge(g, C, C2, 0, l => { const lo = P.H(...P.wxz(g, 5, 0)) - .4, t = 3.03; g.mat(L.STUCCO, WHITE).box(3.60, lo, -.52, 4.24, t, .12, 'b').box(4.24, lo, -.42, 5.60, t, 0, 'b').box(5.60, lo, -.48, 6.0, t, .06, 'b'); g.mat(L.STUCCO, SMOOTH).box(3.55, t, -.57, 6.05, t + .07, .17, 't').box(3.50, t + .07, -.62, 6.10, t + .24, .22); vase(P, g, 3.92, t + .24, -.20, ['hydrangea', .42], .95); g.mat(L.STUCCO, WHITE).box(4.9, 2.58, 0, 5.95, 2.80, .30, 'k'); for (const x of [5.1, 5.42, 5.75]) P.plant('bed', ...P.wxz(g, x, .16), .42, 2.78); box4(P, g, 3.60, 6.05, -.55, .30); });
  // the east side, close to the concessions
  { const g_ = [[O.l, O.m, []], [O.m, O.n, [[4.4, 'bowl', flax(.42)], [11.0, 'bowl', flax(.42)], [16.4, 'bowl', flax(.42)]]], [O.n, O.o, [[4.2, 'bowl', flax(.42)], [9.0, 'bowl', flax(.42)]]], [O.o, O.p, [[4.0, 'bowl', flax(.42)]]]]; for (const [A, B, it] of g_) lowWall(P, g, A, B, y, it, { rail: 0, shut: 1 }); }
  // toward the seats: a seat wall, pedestals with lamps, and three ways down
  const down = (A, B, w) => edge(g, A, B, 0, l => { const m = l / 2, foot = P.H(...P.wxz(g, m, 1.8)), W = (a, b) => P.wxz(g, a, b), ze = steps(g, m, 0, foot, y, w, NONE, true, L.CONC, 0xe9e0d0, []); P.ramp([W(m - w / 2, 0), W(m + w / 2, 0), W(m + w / 2, ze), W(m - w / 2, ze)], y, foot, Math.round(ze / .28)); for (const s of [-1, 1]) { const x = m + s * (w / 2 + .11); g.mat(L.CAST, ROUGH); const q = [[foot - .4, 0], [foot - .4, ze], [foot + .30, ze], [y + .10, 0]]; for (const e of [-1, 1]) { const p = q.map(v => [x + e * .11, v[0], v[1]]); e > 0 ? g.quad(p[1], p[0], p[3], p[2]) : g.quad(p[0], p[1], p[2], p[3]); } g.mat(L.STUCCO, SMOOTH).beam([x, y + .13, -.02], [x, foot + .33, ze + .03], .30, .08); g.box(x - .15, foot - .4, ze, x + .15, foot + .95, ze + .30, 'b'); g.mat(L.STEEL, IRON, 150).rod([x, y + 1.0, -.1], [x, foot + .88, ze + .15], .024, .024, 7, false); g.rod([x, (y + foot) / 2 + .15, ze / 2], [x, (y + foot) / 2 + .93, ze / 2], .022, .022, 6, false); box4(P, g, x - .13, x + .13, 0, ze + .3); } });
  const run = (A, B, d0, d1, w, lamp, o) => { /* a stretch of seat wall with a flight between d0 and d1 */ const p = at(A, B, d0), q = at(A, B, d1); if (d0 > .6) seatWall(P, g, A, p, y, y0, [...lamp.filter(v => v < d0), d0 - .41], o); if (Math.hypot(B[0] - q[0], B[1] - q[1]) > .6) seatWall(P, g, q, B, y, y0, [[.41, 0], ...lamp.filter(v => v > d1).map(v => v - d1)], o); down(p, q, w); };
  const S1 = { seats: 1 }; seatWall(P, g, I.b, I.a, y, y0, [9.6], {}); seatWall(P, g, I.c, I.b, y, y0, [5.0], S1); { const l = Math.hypot(I.d[0] - I.c[0], I.d[1] - I.c[1]); run(I.d, I.c, l / 2 - 1.55, l / 2 + 1.55, 2.6, [], {}); } seatWall(P, g, I.e, I.d, y, y0, [3.6], S1);
  { const l = Math.hypot(I.g[0] - I.e[0], I.g[1] - I.e[1]); run(I.g, I.e, l - 11.0, l - 7.4, 3.1, [], S1); } seatWall(P, g, I.h, I.g, y, y0, [4.4], S1); seatWall(P, g, I.i, I.h, y, y0, [3.2], S1); seatWall(P, g, I.j, I.i, y, y0, [.32, 4.1], S1);
  { const l = Math.hypot(I.l[0] - I.j[0], I.l[1] - I.j[1]); run(I.l, I.j, .5, l - .5, l - 1.5, [], {}); } seatWall(P, g, I.m, I.l, y, y0, [3.4, 6.7], {}); seatWall(P, g, I.n, I.m, y, y0, [5.6, 11.6], S1); seatWall(P, g, I.o, I.n, y, y0, [4.9], S1); seatWall(P, g, I.p, I.o, y, y0, [.42], S1);
  for (let i = 0; i < 2; i++) edge(g, topi[i], topi[i + 1], 0, l => { g.mat(L.CAST, ROUGH); g.quad([0, y0 - .7, 0], [l, y0 - .7, 0], [l, y + .02, 0], [0, y + .02, 0]); g.box(0, y, -.22, l, y + .60, 0, 'b'); g.mat(L.STUCCO, SMOOTH).box(-.02, y + .60, -.30, l + .02, y + .70, .08); box4(P, g, 0, l, -.26, .05).top = y + .70; });
  lowWall(P, g, O.p, I.p, y, [], { rail: 0, from: .1, to: .1 }); lowWall(P, g, WEST[1], WEST[0], y, [], { rail: 0, from: .1, to: .1 }); // its two ends by the stage
  // back wall along 58th Street: white piers with wide heads under a white beam, gray panels, hanging baskets
  for (const [A, B] of [[E(293, 133), E(527, 112)], [E(527, 112), WEST[0]]]) edge(g, A, B, 0, (l) => { box4(P, g, 0, l, -.25, .3); g.mat(L.STUCCO, 0xb2aca0); const h = 3.3; g.quad([0, y0 - 1.5, 0], [l, y0 - 1.5, 0], [l, y + h, 0], [0, y + h, 0]); g.quad([l, y0 - 1.5, -.25], [0, y0 - 1.5, -.25], [0, y + h, -.25], [l, y + h, -.25]); g.mat(L.STUCCO, 0xf0eadc).box(-.05, y + h - .3, -.4, l + .05, y + h, .35); const m = Math.round(l / 4.5); for (let i = 0; i <= m; i++) { const x = l * i / m; g.mat(L.STUCCO, 0xf4eee2).box(x - .24, y0 - .5, 0, x + .24, y + h - .3, .28, 'k').box(x - .34, y + h - .52, 0, x + .34, y + h - .3, .36, 'k').box(x - .29, y + h - .62, 0, x + .29, y + h - .52, .32, 'k'); if (i < m) { const X = l * (i + .5) / m; P.plant('fern', ...P.wxz(g, X, .55), .5, y + 1.95); g.mat(L.STEEL, 0x4a4238).rod([X, y + 2.0, .55], [X, y + h - .3, .3], .01, .01, 4, false); } } bulbs(P, g, [0, y + h - .15, .38], [l, y + h - .15, .38], .45); });
  P.place('amph', 'The Amphitheatre', E(560, 480), 1);
}
