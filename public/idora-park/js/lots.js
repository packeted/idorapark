// The open lots south of the park: a corner of tall grass at 56th Street and Shattuck Avenue, the telephone exchange beside it, and the vegetable garden at 56th and Vicente.
import { L } from './mat.js';
import { win, door, wallFrame as side } from './houses.js';
import { path } from './across.js';
import { lerp, RNG, inPoly, polyDist, vnoise } from './util.js';
const STONE = 0xeae3d0, PLASTER = 0xd3c9b3, BRICK = 0xdcbca6;

/** The automatic exchange of the Bay Cities Home Telephone Company at 571 56th Street. The survey gives its place at the very back of the lot, its size, fourteen feet to the roof, sides of tile that stand a foot
    above it, and a cornice on the east end only; so that end is the front. How such a front looked is taken from the company's East Oakland branch, pictured in a book of 1911: brick between pale bands, a plain frieze,
    a deep cornice on blocks, the name on the window glass. */
export function exchange(g, h, D, S, { T, gy, wp }) {
  const x0 = -4, x1 = 3.4, z0 = -2.1, z1 = 2, F = .5, H = 4.27, LOW = 4.02, UP = 4.57, P = [PLASTER, STONE, 0x3b4a40, 0], box = [x0, z0, x1, z1], roof = (x) => lerp(H, LOW, (x - x0) / (x1 - x0)); if (!D) lots(T);
  const base = (l) => g.mat(L.CONC, 0xcdc5b4).box(-.03, -.8, 0, l + .03, F - .08, .05, 'kb');
  // the long sides: hollow tile under plaster, without a window, carried above the roof to keep a neighbor's fire out
  for (const s of [0, 2]) side(g, s, box, (l) => { const q = (z, a, b) => z ? g.quad([l, a, z], [0, a, z], [0, b, z], [l, b, z]) : g.quad([0, a, 0], [l, a, 0], [l, b, 0], [0, b, 0]); g.mat(L.STUCCO, PLASTER); q(0, -.8, UP); q(-.3, LOW - .1, UP); for (const x of [0, l]) x ? g.quad([l - .012, LOW - .1, 0], [l - .012, LOW - .1, -.3], [l - .012, UP, -.3], [l - .012, UP, 0]) : g.quad([.012, LOW - .1, -.3], [.012, LOW - .1, 0], [.012, UP, 0], [.012, UP, -.3]); g.mat(L.CONC, 0xdcd5c5).box(-.05, UP, -.35, l + .05, UP + .07, .05); base(l);
    if (s === 0 && S) { S.on(g, S.text('BAY CITIES HOME TELEPHONE CO.', 6.4, .56, { fg: '#2e2d2a', bg: '#e9e3d2', px: 60 }), (l - 6.4) / 2, 3.3, 6.4, .56, .016); S.on(g, S.text('SUB-STATION', 2.4, .4, { fg: '#2e2d2a', bg: '#e9e3d2', px: 46 }), (l - 2.4) / 2, 2.8, 2.4, .4, .016); } });
  // the west end, with the gutter
  side(g, 1, box, (l) => { g.mat(L.STUCCO, PLASTER).quad([0, -.8, 0], [l, -.8, 0], [l, LOW, 0], [0, LOW, 0]); base(l); win(g, l / 2, 1.7, .9, 1.4, P, D, { mun: 3, lit: 0 }); g.mat(L.PAINT, STONE).box(.3, LOW - .06, 0, l - .3, LOW + .06, .14); });
  // the front
  side(g, 3, box, (l) => {
    const c = l / 2, band = (a, b, e, f, d = .022) => g.box(a, b, 0, e, f, d, 'k'), top = 3.2; g.mat(L.BRICK, BRICK).quad([0, -.8, 0], [l, -.8, 0], [l, top, 0], [0, top, 0], undefined, [.9, .9, .8, .8]); g.mat(L.STUCCO, STONE).quad([0, top, 0], [l, top, 0], [l, H, 0], [0, H, 0], undefined, [.95, .95, .7, .7]); base(l);
    g.mat(L.STUCCO, STONE); for (const x of [0, l - .15, c - .86, c + .72]) band(x, F - .08, x + .14, top); band(-.02, F - .08, l + .02, F + .08, .045); band(-.02, top - .06, l + .02, top + .07, .055); for (const [a, b] of [[.14, c - .86], [c + .86, l - .14]]) { band(a, 1.18, b, 1.28); band(a, 2.82, b, 2.92); }
    for (const x of [c - 1.38, c + 1.38]) { win(g, x, 1.36, .62, 1.4, P, D, { c: .07, lit: 60 }); if (S) S.on(g, S.text('BAY CITIES\nHOME TELEPHONE\nCOMPANY', .54, .3, { fg: '#d9c48c', px: 30, lines: 3, k: .86, key: 'glass' }), x - .27, 2.2, .54, .3, .046); }
    door(g, c, F, P, D, { w: 1.02, h: 2.1, transom: .4 }); g.mat(L.STUCCO, STONE).box(c - .98, 3.015, 0, c + .98, 3.12, .72); if (D) for (const x of [c - .82, c + .74]) { g.box(x, 2.62, 0, x + .08, 3.0, .12); g.box(x, 2.84, .12, x + .08, 3.0, .5); }
    g.mat(L.PAINT, STONE).box(-.12, 3.86, 0, l + .12, 3.94, .1); g.box(-.42, 4.16, -.12, l + .42, 4.3, .5); g.box(-.47, 4.3, -.14, l + .47, 4.36, .55); if (D) for (let i = 0; i < 9; i++) { const x = lerp(-.02, l - .1, i / 8); g.box(x, 3.96, 0, x + .12, 4.16, .4, 'kt'); }
    const y = gy(x0 - .7, 0); g.mat(L.CONC, 0xd6cfbe); for (let i = 0; i < 3; i++) g.box(c - .8, y - .4, i ? .55 + (i - 1) * .3 : 0, c + .8, F - .02 - i * (F - y) / 3, .55 + i * .3, 'kb'); });
  g.mat(L.TARROOF, 0xffffff).quad([x0, H, z1 - .3], [x1, LOW, z1 - .3], [x1, LOW, z0 + .3], [x0, H, z0 + .3]);
  // a small square is drawn in the middle of the roof; a skylight would explain it
  { const a = -.65, b = 1.25, c = -.8, d = 1, y = roof(b) - .1, e = y + .42, t = e + .46, m = (c + d) / 2; g.mat(L.PAINT, 0x8f8a7c).box(a, y, c, b, e, d, 'b'); g.mat(L.WINDOW, 0xd3dcd6); g.glow = 0; for (const s of [1, -1]) { const z = s > 0 ? d : c; s > 0 ? g.quad([a, e, z], [b, e, z], [b - .5, t, m], [a + .5, t, m]) : g.quad([b, e, z], [a, e, z], [a + .5, t, m], [b - .5, t, m]); } g.tri([b, e, d], [b, e, c], [b - .5, t, m]); g.tri([a, e, c], [a, e, d], [a + .5, t, m]); }
  // the walk from the street, and the iron box in which the cable from the ground divides into the wires on the pole
  path(g, gy, x0 - 2.3, -.75, h.s, 1.1); g.mat(L.CONC, 0xe4ddd0).quad([x0 - 1.8, gy(x0 - 1.8, .75) + .025, .75], [x0 - 1.1, gy(x0 - 1.1, .75) + .025, .75], [x0 - 1.1, gy(x0 - 1.1, -.75) + .025, -.75], [x0 - 1.8, gy(x0 - 1.8, -.75) + .025, -.75]); if (!D) T.ground.town.poly([[x0 - 2.9, h.s + .2], [x0 - 1.7, h.s + .2], [x0 - 1.7, .8], [x0 - 1, .8], [x0 - 1, -.8], [x0 - 2.9, -.8]].map(q => wp(...q)), 'rgb(90,0,0)', 1); const [px, pz] = POLE, u = px - .02, v = pz + .2; g.mat(L.STEEL, 0x34373a).cbox(u, 5.1, v + .04, .36, .62, .2); g.rod([u, gy(u, v) - .3, v - .02], [u, 5.1, v - .02], .035, .035, 6); if (D) for (let i = 0; i < 9; i++) g.box(px + (i % 2 ? .08 : -.3), 2.2 + i * .42, pz - .02, px + (i % 2 ? .3 : -.08), 2.23 + i * .42, pz + .01);
  return { P, st: 'shop', base: F, ridge: 4.6, solid: [box] };
}
const POLE = [4.35, 2.7], EXCHANGE = [-188.23, -21.5];

/** The lot of the vegetable garden: u metres along 56th Street from its north-west corner, v metres toward the street. */
const plot = (u, v) => [42.85 + u * .973 - v * .22, -71.85 + u * .231 + v * .9755], ROW = -.2333;
/** Three boards on posts along the two streets, with a gap for the wagon. */
export function garden(g, h, D, S, { T, gy }) {
  const c = Math.cos(h.a), s = Math.sin(h.a), at = (p) => { const x = p[0] - h.x, z = p[1] - h.z; return [x * c + z * s, -x * s + z * c]; }, run = (a, b) => { const p = plot(...a), q = plot(...b), l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.round(l / 2.4); if (!D) T.fences.push({ x: p[0], z: p[1], c: (q[0] - p[0]) / l, s: (q[1] - p[1]) / l, r: [0, -.06, l, .06], h: 1.04 }); g.mat(L.PLANK, 0xb3a894); for (let i = 0; i <= n; i++) { const [x, z] = at([lerp(p[0], q[0], i / n), lerp(p[1], q[1], i / n)]), y = gy(x, z); g.cbox(x, y - .2, z, .1, 1.34, .1, 'b'); if (i === n) break; const [X, Z] = at([lerp(p[0], q[0], (i + 1) / n), lerp(p[1], q[1], (i + 1) / n)]), Y = gy(X, Z); for (const k of [.3, .64, .98]) g.beam([x, y + k, z], [X, Y + k, Z], .03, .12, [0, 1, 0], false); } };
  run([9, 21.5], [9, 43.9]); run([9, 43.9], [23.4, 43.9]); run([26.2, 43.9], [46, 43.9]); run([46, 43.9], [46, .6]);
  if (D) { const r = RNG(56); g.mat(L.PLANK, 0xc4b08c); for (const [u, v, k] of [[23.9, 20.4, 0], [23.9, 21.1, 0], [23.95, 20.7, .3], [24.7, 22.4, 0], [24.6, 23.1, 0]]) { const [x, z] = at(plot(u, v)), y = gy(x, z) + k; g.push().move(x, y, z).rotY(r.range(-.3, .3)); g.box(-.24, 0, -.3, .24, .28, .3, 'bt'); g.mat(L.PLANK, 0x6a5a42).quad([-.22, .2, .28], [.22, .2, .28], [.22, .2, -.28], [-.22, .2, -.28]); g.mat(L.PLANK, 0xc4b08c); g.pop(); } }
}
/** What stands beside a surveyed house, by the house's place. */
export const BESIDE = { '38.26,-42.87': garden };

/** The ground itself: paint, plants and poles, once for the whole world. */
function lots(T) {
  const M = T.ground.town, r = RNG(1907), keep = 1;
  // tall grass, waist high, on the lots at the corner: it fills the front of the postcard of the Scenic Railway. No tree stands in it, nor along that stretch of the street
  const tall = [[-268.74, -67.84], [-205.2, -53.48], [-211.7, -25.9], [-235.4, -26.4], [-268.72, -33.5]]; M.poly(tall, 'rgb(255,255,0)', 1); T.bare.push([[-272.6, -72.4], [-172, -49.7], [-181, -12], [-268.7, -30]]);
  for (let z = -68; z < -25; z += .98) for (let x = -269; x < -204; x += .98) { const X = x + r.range(-.45, .45), Z = z + r.range(-.45, .45), k = vnoise(X * .16 + 40, Z * .16 + 90); if (inPoly(X, Z, tall) && polyDist(X, Z, tall) > .15) { const c = r.range(.58, .7) + .12 * k; T.trees.push({ sp: 'tuft', x: X, z: Z, s: r.range(.86, 1.1), sy: .74 + .42 * k, r: r() * 6.28, t: [c, c * .96, c * .86], keep }); } }
  // poles along the south side of 56th Street. The two white ones are on the postcard; where the others stood is a guess
  const line = [[-263.7, -70.03, 9.4, 1, 0, 1], [-237.37, -64.08, 9.1, 1, 1], [-196.18, -54.78, 8.7, 1, 1], [-175.58, -50.13, 10.4, 2], [-154.99, -45.48, 9.5, 1], [-121, -37.8, 9.3, 1], [-87, -30.12, 9.6, 1], [-53, -22.43, 9.5, 1, 0, 1]];
  T.phone.push(line, [[...EXCHANGE, 10.9, 3], line[3]]); T.clear.push(...line.map(([x, z]) => [x, z, 2.6]), [...EXCHANGE, 2.5]);
  // the garden: dug soil, two paths that cross, and rows that run with the street
  const Q = (a, b, c, d) => [plot(a, b), plot(c, b), plot(c, d), plot(a, d)]; M.poly(Q(1.2, 1.2, 45.6, 21), 'rgb(0,0,235)', 1).poly(Q(9.4, 20, 45.6, 43.5), 'rgb(0,0,235)', 1); T.bare.push(Q(0, 0, 46.6, 21.4), Q(8.4, 21, 48.6, 47)); M.line([plot(24.4, 1.2), plot(24.8, 44)], 1.7, 'rgb(90,0,0)', 1); M.line([plot(1.2, 21), plot(45.6, 21)], 1.5, 'rgb(90,0,0)', 1);
  const bed = (sp, u0, u1, v0, v1, step, s = 1) => { const n = Math.floor((u1 - u0) / 2), m = (u1 - u0 - 2 * n) / 2; for (let v = v0 + step / 2; v < v1; v += step) for (let i = 0; i < n; i++) { if (r.chance(.035)) continue; const [x, z] = plot(u0 + m + 2 * i + 1, v + r.gauss() * .02); T.trees.push({ sp, x, z, s: s * r.range(.92, 1.08), sy: r.range(.88, 1.1), r: ROW + (r.chance(.5) ? Math.PI : 0), keep }); } };
  bed('corn', 1.6, 23.4, 1.6, 9, .92); bed('bean', 1.6, 23.4, 9.8, 15.2, 1.05); bed('greens', 1.6, 23.4, 15.8, 20, .46);
  bed('cabbage', 25.8, 45.4, 1.6, 10.8, .7); bed('greens', 25.8, 45.4, 15, 20, .46, .8);
  bed('bean', 10, 23.4, 22.4, 26.8, 1.05); bed('cabbage', 10, 23.4, 27.6, 35, .7, .9); bed('greens', 10, 23.4, 35.8, 43, .46, 1.1);
  bed('greens', 25.8, 45.4, 22.4, 29, .46); bed('cabbage', 25.8, 45.4, 30, 37, .7, 1.1); bed('greens', 25.8, 45.4, 38, 43, .5, .7);
}
