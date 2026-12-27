// Buildings outside the park that a photograph or a note on the survey describes well enough to model by hand:
// the Key Route stops, the telephone substation, the ball park and the lake.
import { L } from './mat.js';
import { win, door, frame } from './houses.js';
import { boardFence, bench } from './kit.js';
import { waterPoly } from './rides1.js';
import { bungalow, cottage } from './bungalow.js';
import { chapel } from './chapel.js';
import { church } from './church.js';
import { farmhouse, slabHouse, platform, autoHouse, cowShed } from './farm.js';
import { washington } from './school.js';
import { lerp } from './util.js';
import { stores, SHOPS } from './stores.js';
import { glasshouse } from './yards.js';
import { coalyard, hayRange } from './coalyard.js';
import { ACROSS } from './across.js';
import { vacant, grace, emmanuel, friends, peralta } from './parish.js';
import { drugstore, signShop, sides, wall, flat } from './drugstore.js';
const PI = Math.PI;
/** A small hipped roof of shingles with a boarded ceiling. */
function hipShingles(g, x0, z0, x1, z1, y, rise, ov, col, trim) {
  const X0 = x0 - ov, X1 = x1 + ov, Z0 = z0 - ov, Z1 = z1 + ov, h = Math.min(X1 - X0, Z1 - Z0) / 2, a = X0 + h, b = X1 - h, c = Z0 + h, d = Z1 - h, t = y + rise;
  g.mat(L.PAINT, trim).box(X0, y - .1, Z0, X1, y, Z1); g.mat(L.ROOF, col); for (const [p, q, r, s] of [[[X0, Z1], [X1, Z1], [b, d], [a, d]], [[X1, Z0], [X0, Z0], [a, c], [b, c]], [[X1, Z1], [X1, Z0], [b, c], [b, d]], [[X0, Z0], [X0, Z1], [a, d], [a, c]]]) g.quad([p[0], y, p[1]], [q[0], y, q[1]], [r[0], t, r[1]], [s[0], t, s[1]]);
}
/** A Key Route waiting shelter. The survey gives its place, its name and its shingled roof; the building itself is a typical one. */
function shelter(g, h, D, S, l = 7.2, d = 4.6) {
  const x0 = -l / 2, x1 = l / 2, z0 = -d / 2, z1 = d / 2, C = 0xc9a24a, TR = 0x4d3422; g.mat(L.PLANK, 0xa8967c).box(x0 - .3, -.4, z0 - .3, x1 + .3, .12, z1 + .9, 'b');
  g.mat(L.VGROOVE, C); g.push().move(0, .1, 0); sides(g, [[x1, z1], [x1, z0], [x0, z0], [x0, z1]], (q) => { g.mat(L.VGROOVE, C); g.quad([0, 0, 0], [q, 0, 0], [q, 2.7, 0], [0, 2.7, 0]); g.quad([q, 0, -.08], [0, 0, -.08], [0, 2.7, -.08], [q, 2.7, -.08]); win(g, q / 2, 1.0, Math.min(1.4, q * .4), 1.1, [C, TR, TR, 0], D, { mun: 3 }); }); g.pop();
  g.mat(L.TIMBER, TR); for (let i = 0; i <= 3; i++) { const x = lerp(x0 + .1, x1 - .1, i / 3); g.beam([x, .1, z1 - .05], [x, 2.8, z1 - .05], .15, .15); if (D) for (const s of [-1, 1]) if ((i || s > 0) && (i < 3 || s < 0)) g.beam([x, 2.25, z1 - .05], [x + s * .55, 2.75, z1 - .05], .08, .1); }
  g.beam([x0, 2.85, z1 - .05], [x1, 2.85, z1 - .05], .15, .2); hipShingles(g, x0, z0, x1, z1, 3.0, Math.min(l, d) * .3 + .2, .75, 0x9a7e68, TR); if (D) for (const q of l > 6 ? [-1.6, 1.6] : [0]) bench(g, q, .12, z0 + .5, 0, 2.4);
  if (S) { S.on(g, S.text('KEY ROUTE', 3.6, .55, { bg: '#5a2018', fg: '#f4e4b0', border: '#d8b860', px: 60 }), -1.8, 3.02, 3.6, .55, z1 + .8); }
  return { P: [C, TR, TR, 0xffffff], st: 'shop', base: 0, ridge: 4.6 };
}
/** The brick telephone substation the survey names on 55th Street. */
function substation(g, h, D, S) {
  const l = 8.5, d = 5.9, x0 = -l / 2, z1 = d / 2, P = [0xf2ddd0, 0xe9e2d2, 0x3a4a40, 0];
  sides(g, [[x0, z1], [-x0, z1], [-x0, -z1], [x0, -z1], [x0, z1]], (q, i) => { wall(g, L.BRICK, P[0], q, -.8, 4.7); g.mat(L.CONC, 0xe6ddcc).box(-.05, -.8, 0, q + .05, .45, .06, 'kb'); g.box(-.08, 4.1, 0, q + .08, 4.3, .14, 'k'); g.box(-.1, 4.65, -.3, q + .1, 4.8, .1); if (i === 0) { door(g, q / 2, .1, P, D, { w: 1.2 }); for (const x of [1.6, q - 1.6]) win(g, x, 1.1, 1.2, 2.0, P, D, { mun: 3 }); } else for (let k = 0; k < 2; k++) win(g, q * (k + .5) / 2, 1.1, 1.0, 2.0, P, D, { mun: 2 }); });
  flat(g, x0, -z1, -x0, z1, 4.4); if (S) S.on(g, S.text('BAY CITIES HOME TELEPHONE CO.', 6.6, .42, { fg: '#4a3a2c', bg: '#e6ddc8', px: 44 }), -3.3, 3.55, 6.6, .42, z1 + .04); return { P, st: 'shop', base: 0, ridge: 5 };
}
/** Surveyed buildings that get their own model, by position. */
export const LAND = { ...ACROSS, '38.75,-222': drugstore, '49.05,-233.75': signShop, '-294.99,-7.2': (g, h, D, S) => shelter(g, h, D, S), '-719.9,11.47': (g, h, D, S) => { g.push().rotY(PI / 2); const o = shelter(g, h, D, S); g.pop(); return o; }, '-1.26,90.2': (g, h, D, S) => shelter(g, h, D, S, 4, 2.6), '-184.57,-17.93': substation, '-297.83,-554.95': bungalow, '-294.98,-568.4': cottage, '-240.32,-934.85': church, '-190.42,-671.59': washington, '-297.13,-753.06': farmhouse, '-323.26,-714.96': slabHouse, '-318.26,-720.66': platform, '-323.77,-729.73': autoHouse, '-344.22,-712.95': cowShed, '-306.93,59.53': chapel, '-33.23,225.57': coalyard, '-30.01,214.27': hayRange };
for (const k in SHOPS) LAND[k] ??= stores;
/** Florists' greenhouses on the first set of sheets, which gives no heights for them. */
const florist = (g, h, D, S, { gy }) => { const q = frame(h).R[0]; g.push().move(0, gy(0, 0), 0); glasshouse(g, q, 3.3, D); g.pop(); return { P: [0xe6e2d4, 0xf1efe4, 0x5a6a52, 0], st: 'shed', base: 0, ridge: 4, solid: [q] }; };
for (const [k, f] of [['-1185.08,-846.91', vacant], ['-656.76,-764.42', grace], ['58.46,580.51', emmanuel], ['-728.12,350.85', friends], ['332.22,-1007.62', peralta]]) LAND[k] = f;
for (const k of ['361.36,166.66', '367.31,158.92', '374.74,151.16', '-33.35,351.84', '-34.06,340.28']) LAND[k] = florist;

/** Rows of plank seats climbing away from the rail A-B, with the field on the right as you walk from A to B. */
function stand(T, g, A, B, rows, roof) {
  const l = Math.hypot(B[0] - A[0], B[1] - A[1]), y = T.H((A[0] + B[0]) / 2, (A[1] + B[1]) / 2);
  g.at(A[0], y, A[1], -Math.atan2(B[1] - A[1], B[0] - A[0]), g => {
    const dp = rows * .78, n = Math.max(1, Math.round(l / 3.2)), tp = .55 + rows * .4;
    for (let i = 0; i < rows; i++) { const z = -i * .78, yy = .55 + i * .40; g.mat(L.PLANK, 0xb9a88e).box(.02, yy - .05, z - .30, l - .02, yy, z, 'k'); g.mat(L.PLANK, 0x9a8a72).box(.02, yy - .45, z - .78, l - .02, yy - .41, z - .06, 'k'); }
    g.mat(L.VGROOVE, 0x5d6d58).quad([l, -.4, -dp - .3], [0, -.4, -dp - .3], [0, tp + .9, -dp - .3], [l, tp + .9, -dp - .3]); g.quad([0, -.4, .35], [l, -.4, .35], [l, .9, .35], [0, .9, .35]); g.quad([l, -.4, .30], [0, -.4, .30], [0, .9, .30], [l, .9, .30]); for (const x of [0, l]) g.quad2([x, -.4, 0], [x, -.4, -dp - .3], [x, tp, -dp - .3], [x, .5, 0]);
    if (!roof) return; const y1 = tp + 3.3; g.mat(L.TIMBER, 0xe6dcc4); for (let i = 0; i <= n; i++) { const x = lerp(.15, l - .15, i / n); g.beam([x, 0, -.2], [x, y1 - .6, -.2], .16, .16); g.beam([x, 0, -dp - .2], [x, y1, -dp - .2], .16, .16); g.beam([x, y1 - .6, .8], [x, y1 + .02, -dp - .5], .12, .2); g.beam([x, y1 - 1.4, -.2], [x, y1 - .6, .7], .08, .1); }
    g.mat(L.ROOF, 0xf0e8dc).quad2([-.3, y1 - .45, 1.0], [l + .3, y1 - .45, 1.0], [l + .3, y1 + .2, -dp - .8], [-.3, y1 + .2, -dp - .8]); g.mat(L.PAINT, 0xe6dcc4).box(-.3, y1 - .75, .98, l + .3, y1 - .42, 1.05);
  });
  const u = [(B[0] - A[0]) / l, (B[1] - A[1]) / l], o = [u[1], -u[0]], dp = rows * .78 + .5; T.colliders.push({ x: (A[0] + B[0]) / 2 + o[0] * dp / 2, z: (A[1] + B[1]) / 2 + o[1] * dp / 2, c: u[0], s: u[1], r: [-l / 2, -dp / 2, l / 2, dp / 2] });
}
/** Things the survey draws that are not buildings of the usual kind. */
export function landmarks(T, Geo) {
  const g = new Geo(65536), H = T.H, G = T.ground.town, S = T.fit.signs;
  // the State League Ball Park at Grove and 58th: a roofed stand behind home plate, open bleachers down both lines
  stand(T, g, [-720, -319.2], [-713.1, -319.3], 15, true); stand(T, g, [-728.3, -310.5], [-720, -319.2], 15, true); stand(T, g, [-728, -302.4], [-728.3, -310.5], 15, true);
  stand(T, g, [-712.9, -319.3], [-692.2, -319.6], 15); stand(T, g, [-683.8, -319.8], [-634.8, -320.4], 13); stand(T, g, [-727, -282.6], [-727.6, -302], 16); stand(T, g, [-718, -224.6], [-726.8, -274.4], 12);
  const hp = [-713.5, -304.5], at = (p, q) => [hp[0] + p - .03 * q, hp[1] + .03 * p + q], B = 27.4, soil = 'rgb(0,0,235)';
  const skin = Array.from({ length: 17 }, (_, i) => { const t = PI / 2 * i / 16; return at(Math.cos(t) * 46, Math.sin(t) * 46); }); G.poly([at(-3, -3), at(46, -3), ...skin, at(-3, 46)], soil, true); G.poly([at(3, 3), at(B - 3, 3), at(B - 3, B - 3), at(3, B - 3)], 'rgb(0,245,0)', true); G.disc(...at(B / 2, B / 2), 2.7, soil, true);
  G.poly([...skin.slice().reverse(), ...Array.from({ length: 17 }, (_, i) => { const t = PI / 2 * i / 16; return at(Math.cos(t) * 84, Math.sin(t) * 84); })], 'rgb(0,225,0)', true);
  g.mat(L.PAINT, 0xffffff); for (const [p, q] of [[0, 0], [B, 0], [B, B], [0, B], [B / 2, B / 2]]) { const w = at(p, q); g.cbox(w[0], H(...w), w[1], .42, .07, .42, 'b'); }
  boardFence(g, [[-740.6, -278], [-737.6, -226], [-726, -214.5], [-634, -219], [-632, -330.6], [-633, -334.6]], H, 3.0, 0x7d8a70); boardFence(g, [[-740.8, -300], [-741.4, -311.5], [-726.2, -333.2], [-692, -334], [-634, -334.4]], H, 2.8, 0x7d8a70);
  g.at(-741.75, H(-741.75, -290) + 2.0, -290, -PI / 2, g => { g.mat(L.PAINT, 0xe8dfc8).box(-6.2, 0, -.1, 6.2, 1.7, 0); S.on(g, S.text('STATE LEAGUE BALL PARK', 12, 1.5, { bg: '#e8dfc8', fg: '#3a2a20', px: 80 }), -6, .1, 12, 1.5, .02); });
  T.keep.push([-690, -270, 62]);                       // no trees on the diamond
  // the ornamental lake north-east of Telegraph, in the loop of street the survey gives it
  const c = [420.4, -704], a = -.036, W = 22.3, D = 12.9, R = 7, p = []; for (const [sx, sz, t0] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]) for (let i = 0; i <= 5; i++) { const t = (t0 + i / 5) * PI / 2, x = sx * (W - R) + Math.cos(t) * R, z = sz * (D - R) + Math.sin(t) * R; p.push([c[0] + x * Math.cos(a) - z * Math.sin(a), c[1] + x * Math.sin(a) + z * Math.cos(a)]); }
  const y = Math.max(...p.map(q => T.W.terr(...q))) + .2; waterPoly(T, p, y, {}); g.mat(L.CONC, 0xe6ddcc);
  for (let i = 0; i < p.length; i++) { const q = p[i], r = p[(i + 1) % p.length], d = [r[0] - q[0], r[1] - q[1]], l = Math.hypot(...d); if (l > .05) g.at(q[0], y, q[1], -Math.atan2(d[1], d[0]), g => { g.box(-.05, -1.6, -.42, l + .05, .28, .02); }); }
  T.mesh(g);
}
