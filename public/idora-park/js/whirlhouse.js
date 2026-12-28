// The Social Whirl: twelve plastered sides under a nearly flat roof and a low cone, a wooden floor as high as a man's chest, the way up to it, and the booth that sold the tickets.
// The survey of 1911 gives the plan and fourteen feet to the eave. The panorama of 1910 shows the sides toward the gate, closed as high as a man can reach and higher, with a strip of open
// air above; also both roofs and the board on them. A tinted card of the midway shows the side by the walk: broad steps under the eave with a pier in their middle, a balustrade in place of
// the wall to the left of them, a white lamp at the corner and, in front, a small yellow booth, which the panorama has as well. How high the floor lies follows from the steps and the rail.
// In no picture, and therefore guesses: the two sides north of the balustrade, the back, everything indoors, and what the booth had on its far sides.
import { L } from './mat.js';
import { S, edge, walls, plain, slab, sweepRoof, globe, bench, sittable } from './kit.js';
import { bulbs, litWord, sign } from './park1.js';
import { lerp, TAU } from './util.js';
const PI = Math.PI, N = 12, R = 8.9, WALL = 2.95, OPEN = 3.88, EAVE = 4.30, ST = [L.STUCCO, 0xc4b69f], PALE = 0xe4dac4, INNER = 4.45;
/** Its corners lie seven and a half degrees on from the points of the compass, by the survey and by the panorama. FLOOR: how high its floor is above the ground in the middle. */
export const TURN = -TAU / 48, WHIRL = S(941.7, 489.8), FLOOR = 1.45;
/** The side with the steps, and those that have a balustrade; sides are counted from the east, southward round. */
const WAY = 4, LOW = [5, 6, 7], ang = (i) => (i + .5) / N * TAU + TURN, ring = (r) => Array.from({ length: N }, (_, i) => [Math.cos(ang(i)) * r, Math.sin(ang(i)) * r]);
/** The stairwell in the frame of its side: x from the left end of the side, z outward. */
const l = 2 * R * Math.sin(PI / N), X0 = .36, X1 = l - .36, STEPS = 9, GO = .27, Z0 = -.36, Z1 = Z0 - (STEPS - 1) * GO, across = (x, z) => { const n = (WAY + 1) / N * TAU + TURN, o = R * Math.cos(PI / N) + z, s = x - l / 2; return [Math.cos(n) * o + Math.sin(n) * s, Math.sin(n) * o - Math.cos(n) * s]; };
/** The floor in two halves, one of them with the stairwell cut out: outlines from the middle of the building, with the disc's round opening or without. */
const halves = (hole) => [1, 7].map(k => { const r = R - .15, a = ang(k) + PI / N, c = (t) => [Math.cos(t) * r * Math.cos(PI / N), Math.sin(t) * r * Math.cos(PI / N)], p = [c(a)]; for (let i = k + 1; i <= k + 6; i++) { p.push([Math.cos(ang(i)) * r, Math.sin(ang(i)) * r]); if (i === WAY) p.push(across(X1, -.15), across(X1, Z1), across(X0, Z1), across(X0, -.15)); } p.push(c(a + PI)); if (hole) for (let i = 24; i >= 0; i--) p.push([Math.cos(a + i / 24 * PI) * INNER, Math.sin(a + i / 24 * PI) * INNER]); return p; });

export function socialWhirl(P) {
  const g = P.g('mid'), [cx, cz] = WHIRL, y = P.H(cx, cz), rail = (g, a, b, h = 1.05) => { /* square balusters under a broad rail, on the floor */ const d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(d / .30)), at = (t, h) => [lerp(a[0], b[0], t), FLOOR + h, lerp(a[1], b[1], t)]; g.mat(L.PAINT, 0xeee4cc).beam(at(0, h - .04), at(1, h - .04), .16, .08).beam(at(0, .12), at(1, .12), .09, .07); g.mat(L.PAINT, 0xe6dbc2); for (let i = 0; i < n; i++) g.beam(at((i + .5) / n, .14), at((i + .5) / n, h - .07), .075, .075, [0, 0, 1], false); };
  g.at(cx, y, cz, 0, g => {
    const p = ring(R), pans = (l) => Array.from({ length: 6 }, (_, k) => { const c = .40 + (l - .8) * (k + .5) / 6; return [[c - .25, 2.02], [c + .25, 2.02], [c + .25, 2.80], [c - .25, 2.80]]; });
    walls(g, p, 0, (l, i) => {
      const w = (a, b) => P.wxz(g, a, b); g.mat(...ST).box(0, OPEN, -.30, l, EAVE - .06, 0); bulbs(P, g, [.34, OPEN + .17, .06], [l - .34, OPEN + .17, .06], (l - .68) / 6);
      if (i === WAY) return way(P, g, l, y, rail);
      if (LOW.includes(i)) { g.mat(...ST); plain(g, l, -.7, FLOOR - .05); g.mat(L.STUCCO, PALE).box(-.02, FLOOR - .07, -.25, l + .02, FLOOR + .03, .07); rail(g, [.31, -.10], [l - .31, -.10]); return P.bar(w(0, -.10), w(l, -.10), .14); }
      P.bar(w(0, -.13), w(l, -.13), .14); slab(g, [[0, WALL - .06], [l, WALL - .06]], l, -.7, { t: .09, m: ST, holes: pans(l) }); g.mat(L.STUCCO, 0xbaac95).quad([.3, 1.9, -.08], [l - .3, 1.9, -.08], [l - .3, WALL - .06, -.08], [.3, WALL - .06, -.08]); g.quad([l, -.7, -.25], [0, -.7, -.25], [0, WALL - .06, -.25], [l, WALL - .06, -.25]); g.mat(L.STUCCO, PALE).box(-.02, WALL - .07, -.29, l + .02, WALL + .02, .06);
    });
    p.forEach(([x, z], i) => g.at(x, 0, z, PI / 2 - ang(i), g => { P.solid([[-.32, -.32], [.32, -.32], [.32, .32], [-.32, .32]].map(e => P.wxz(g, ...e))); g.mat(...ST).box(-.31, .60, -.31, .31, OPEN - .12, .31, 'tb'); g.box(-.37, OPEN - .13, -.37, .37, OPEN + .02, .37); g.mat(L.STUCCO, 0xf0e8d8).box(-.36, -.7, -.36, .36, .68, .36, 'b'); /* white lamps under the eave to either side of the steps; the card shows the left one */ if (i === WAY || i === WAY + 1) globe(g, P.fit, 0, 3.52, .56, .17, { power: 4, hang: .28 }); }));
    // the low roof, sanded felt with a light rim; a dark ring of slats; the cone, pale sheets between dark ribs
    const e = ring(R + .78), m = ring(5.3), a = ring(6.0), TOP = 5.23, APEX = 7.32; sweepRoof(g, e, m, EAVE, 4.80, { lay: L.STUCCO, col: 0xb9b2a3, pow: 1, steps: 1, under: 0xcabfa8, fascia: false }); walls(g, e, 0, (l) => { g.mat(L.PAINT, 0xd9d0bc, 60).box(-.03, EAVE - .24, -.10, l + .03, EAVE + .04, .02); });
    walls(g, m, 0, (l) => { g.mat(L.PAINT, 0x2e2822); plain(g, l, 4.55, TOP - .02); g.mat(L.VGROOVE, 0xcabfa8); g.quad([l, 4.3, -.03], [0, 4.3, -.03], [0, TOP, -.03], [l, TOP, -.03]); /* down past the ceiling, or the sky shows between them */ });
    sweepRoof(g, a, a.map(() => [0, 0]), TOP, APEX, { lay: L.PAINT, col: 0xd3cdbf, gloss: 60, pow: 1, steps: 9, rib: 0x544b41, ribR: .05, under: 0x8a8478 }); const at = (q, t) => [q[0] * (1 - t), lerp(TOP, APEX, t) + .006, q[1] * (1 - t)]; g.mat(L.PAINT, 0x6e665a); a.forEach((q, i) => { for (let k = 1; k < 9; k++) g.beam(at(q, k / 9), at(a[(i + 1) % N], k / 9), .035, .016, [0, 1, 0], false); }); g.mat(L.PAINT, 0x544b41).push().move(0, APEX - .03, 0).lathe([[.26, 0], [.20, .08], [0, .13]], 12).pop();
    // indoors: boards, benches with their backs to the walls, and six lamps
    g.mat(L.PLANK, 0xcaa67c); for (const h of halves(true)) g.prism(h, FLOOR - .2, FLOOR, { sides: false });
    for (let i = 0; i < N; i++) { if (i === WAY || i === LOW[0]) continue; const a = (i + 1) / N * TAU + TURN; g.at(Math.cos(a) * 7.4, FLOOR, Math.sin(a) * 7.4, -a - PI / 2, g => { bench(g, 0, 0, 0, 0, 2.6, 0x9a7a54); sittable(P.solid([[-1.3, -.34], [1.3, -.34], [1.3, .26], [-1.3, .26]].map(q => P.wxz(g, ...q))), y + FLOOR); for (const e of [-.7, .1, .8]) { const q = P.wxz(g, e, 0), o = P.wxz(g, e, 1); P.seat(q[0], y + FLOOR, q[1], Math.atan2(o[0] - q[0], o[1] - q[1])); } }); }
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; globe(g, P.fit, Math.cos(a) * 5.6, 4.05, Math.sin(a) * 5.6, .16, { power: 6, hang: .30 }); }
  });
  for (const h of halves(false)) P.walk(h.map(q => [cx + q[0], cz + q[1]]), y + FLOOR);
  // the board stands across the roof and faces the people who come from the gate
  edge(g, [cx - 7.60, cz + 6.80], [cx - 4.90, cz + 2.50], y, (l) => {
    const b = 5.08, h = .74; g.mat(L.PAINT, 0x4a2019).box(0, b, -.06, l, b + h, .02); g.mat(L.PAINT, 0xcdbf9e); for (const [x0, y0, x1, y1] of [[-.05, b - .06, l + .05, b + .01], [-.05, b + h - .01, l + .05, b + h + .06], [-.05, b, .03, b + h], [l - .03, b, l + .05, b + h]]) g.box(x0, y0, -.08, x1, y1, .05); litWord(P, g, 'SOCIAL WHIRL', l / 2, b + .14, .46, .04, { center: 1, sx: 1.85, pitch: .17 }); sign(P, g, 'SOCIAL WHIRL', .06, b + .06, l - .12, h - .12, -.07, { bg: '#4a2019', fg: '#ead9b4', px: 60, spread: 2.4, two: 1 });
    g.mat(L.TIMBER, 0x6a5a4a); for (const [x, f] of [[.14, 4.29], [l * .487, 4.545], [l - .06, 4.72]]) { g.beam([x, f, -.12], [x, b + h, -.12], .08, .08); g.beam([x, b + .5, -.14], [x, f + .02, -1.15], .06, .06); }
  });
  const f = across(l / 2 - 1.2, .95), t = across(X1 - .55, Z1 - .42); P.place('whirl', 'Social Whirl', [cx + f[0], cz + f[1]], 2); P.places[P.places.length - 1].top = [cx + t[0], cz + t[1]];
}
/** The side with the steps. They start behind the pier, under the eave, and climb inward to the floor, with a balustrade along the well on either side. */
function way(P, g, l, y, rail) {
  const w = (a, b) => P.wxz(g, a, b), G = P.H(...w(l / 2, 0)) - y, up = (FLOOR - G) / STEPS, lo = G - .4, m = l / 2; P.ramp([w(X0, Z0 + GO), w(X1, Z0 + GO), w(X1, Z1), w(X0, Z1)], y + G, y + FLOOR, STEPS);
  for (let k = 0; k < STEPS; k++) { const z = Z0 - k * GO, h = G + up * (k + 1), last = k === STEPS - 1; g.mat(L.PLANK, 0xb9a88a).quad([X0, h - up - .02, z], [X1, h - up - .02, z], [X1, h - .03, z], [X0, h - .03, z]); if (last) g.mat(L.PLANK, 0xcaa67c).quad([X0, h - .03, z], [X1, h - .03, z], [X1, h, z], [X0, h, z]); else g.mat(L.PLANK, 0xd9ccb0).box(X0, h - .03, z - GO, X1, h, z + .025, 'kblr'); }
  g.mat(...ST).quad([X0, lo, 0], [X0, lo, Z1], [X0, FLOOR, Z1], [X0, FLOOR, 0]).quad([X1, lo, Z1], [X1, lo, 0], [X1, FLOOR, 0], [X1, FLOOR, Z1]);
  for (const [x, s] of [[X0, -1], [X1, 1]]) { g.mat(L.STUCCO, PALE).box(s < 0 ? x - .14 : x - .02, FLOOR - .10, Z1 - .02, s < 0 ? x + .02 : x + .14, FLOOR + .02, -.31, 'k'); rail(g, [x + s * .06, -.33], [x + s * .06, Z1]); g.mat(L.PAINT, 0xeee4cc).cbox(x + s * .06, FLOOR, Z1 - .02, .15, 1.12, .15, 'b').cbox(x + s * .06, FLOOR + 1.12, Z1 - .02, .21, .06, .21); P.bar(w(x + s * .06, -.2), w(x + s * .06, Z1 - .1), .06); /* a handrail down the wall */ g.mat(L.TIMBER, 0x5a4636).beam([x - s * .07, FLOOR + .86, Z1], [x - s * .07, G + .92, -.34], .05, .07); }
  // the pier in the middle: a pale band level with the floor, sunk panels above it, a plain shaft up to the beam
  const box = (h, y0, y1, skip, c) => g.mat(L.STUCCO, c ?? ST[1]).box(m - h, y0, -h, m + h, y1, h, skip); box(.33, lo, 1.40, 'tb'); box(.38, 1.40, 1.50, '', PALE); box(.29, 1.50, 2.27, 'tb'); for (const a of [-1, 1]) for (const b of [-1, 1]) g.cbox(m + a * .29, 1.50, b * .29, .08, .77, .08, 'tb'); box(.33, 2.27, OPEN - .12, 't'); box(.39, OPEN - .13, OPEN + .02, ''); P.solid([[-.34, -.34], [.34, -.34], [.34, .34], [-.34, .34]].map(e => w(m + e[0], e[1])));
  { const x = m + 1.12, z = 4.05, y0 = P.H(...w(x, z)) - y; g.push().move(x, y0, z); booth(P, g); g.pop(); }
}
/** The ticket booth: upright yellow boards, a rail round it at the height of a table, small windows, a steep little roof. +z is the side people come to. */
function booth(P, g) {
  const h = .88, E = 2.05, YEL = 0xf5e4a6, TRIM = 0xe6d18a, B = h * 2;
  const side = (k, fn) => { g.push().rotY(k * PI / 2).move(-h, 0, h); fn(); g.pop(); }, hole = (x, y, w, t) => [[x - w / 2, y], [x + w / 2, y], [x + w / 2, y + t], [x - w / 2, y + t]], frame = (x, y, w, t, shelf) => { g.mat(L.PAINT, 0x8a7448); for (const [a, b, c, d] of [[-w / 2 - .06, y - .06, w / 2 + .06, y], [-w / 2 - .06, y + t - .012, w / 2 + .06, y + t + .06], [-w / 2 - .06, y, -w / 2 + .012, y + t - .012], [w / 2 - .012, y, w / 2 + .06, y + t - .012]]) g.box(x + a, b, -.03, x + c, d, .035); g.mat(L.PLANK, 0xe2d4b0).box(x - w / 2 - .08, y - .03, -.05, x + w / 2 + .08, y + .01, shelf); };
  for (let k = 0; k < 4; k++) side(k, () => {
    const o = [[.86, 1.08, .64, .62], [.92, 1.02, .36, .54], null, [.84, 1.02, .36, .54]][k]; slab(g, [[0, E + .06], [B, E + .06]], B, -.3, { t: .05, m: [L.VGROOVE, YEL], holes: o ? [hole(...o)] : [] }); g.mat(L.VGROOVE, 0xb39f66); if (!o) g.quad([B, .1, -.05], [0, .1, -.05], [0, E, -.05], [B, E, -.05]); else { const [x, y, w, t] = o, q = [[0, .1, B, y], [0, y + t, B, E], [0, y, x - w / 2, y + t], [x + w / 2, y, B, y + t]]; for (const [a, b, c, d] of q) g.quad([c, b, -.05], [a, b, -.05], [a, d, -.05], [c, d, -.05]); }
    g.mat(L.PAINT, TRIM).box(-.03, -.3, -.06, .06, E, .03, 'b').box(B - .06, -.3, -.06, B + .03, E, .03, 'b'); if (k !== 2) g.box(.06, .88, 0, B - .06, .95, .028, 'k'); if (o) frame(...o, k ? .10 : .22);
    if (k === 2) { g.mat(L.PAINT, 0xd6bd70).box(.48, .04, 0, 1.28, 1.92, .03, 'k'); g.mat(L.PAINT, 0x8a7448).box(.40, .0, 0, .48, 1.98, .045, 'k').box(1.28, .0, 0, 1.36, 1.98, .045, 'k').box(.40, 1.92, 0, 1.36, 2.0, .045, 'k'); g.mat(L.CAST, 0x3a342c).sphere(.56, 1.0, .06, .03, 8, 6); }
    if (!k) sign(P, g, 'TICKETS', .50, 1.79, .72, .17, .045, { bg: '#f3ead0', fg: '#5a2018', px: 40 });
  });
  g.mat(L.PLANK, 0xb09468).box(-h + .05, .02, -h + .05, h - .05, .1, h - .05, 'bfklr'); const q = h + .36, e = [[q, q], [-q, q], [-q, -q], [q, -q]].reverse(); sweepRoof(g, e, e.map(() => [0, 0]), E, E + .95, { lay: L.SHINGLE, col: 0xa8947a, pow: 1, steps: 1, under: 0x6a5238 }); g.mat(L.PAINT, 0x5c3426).sphere(0, E + .97, 0, .06, 8, 6);
  P.fit.bulbs.add(...g.world([0, E - .12, .2]), [1, .74, .42], 1, .5); P.seller(g, -.02, .10, .22, 'tickets'); P.solid([[-h, -h], [h, -h], [h, h], [-h, h]].map(e => P.wxz(g, ...e)));
}
