// The restaurant at the head of the midway. Its front, with four arches, shields and the stepped base of a flagpole, is measured from a tinted card of the midway and the
// panorama of 1910; the round bay with drum and dome from the panorama and the photograph of the crowds, about 1912. The plan is the survey's of 1911.
// The survey gives one floor, 20 feet high. The pictures show 30 feet in front and along the amphitheatre, and the card shows no side wall behind the west end of the front:
// so the front is a screen here with the survey's hall behind it, and only a strip along the amphitheatre is as high as the front.
// Guesses: all that is inside, the north and west walls, what the long board said, the depth of the gallery over the amphitheatre (only its light head and the deep shadow below it show), the colors.
import * as THREE from './three.js';
import { L } from './mat.js';
import { Geo } from './geo.js';
import { S, edge, arch, slab, coping, globe, urn, railing } from './kit.js';
import { steps, win, door } from './houses.js';
import { bentwood } from './forms.js';
import { flag, sign, PW } from './park1.js';
import { shield } from './midway.js';
import { fleet } from './rides1.js';
import { lerp, offsetPoly, RNG } from './util.js';
const PI = Math.PI, RAD = PI / 180, E = (x, y) => S((x + 1720) / 2, (y + 60) / 2), ST = 0xc4b493, LIGHT = 0xe4dac2, DARK = 0x2b2521, INK = '#efe2c4', IRON = 0x35302a, NONE = [0, 0xf0e8d6, 0, 0];
/** Corners of the house, and the four free corners of the round bay: a hexagon on the survey's arc of 4.7 m. */
const C = [-99.6, -305.15], R = 4.7, NW = S(895.4, 115.9), NE = S(1007.2, 107.5), SW = S(904.6, 249.9), LEAN = 17.66;
export const BAY = [-60, 0, 60, 120].map(a => { const q = (a + LEAN) * RAD; return [C[0] + R * Math.sin(q), C[1] + R * Math.cos(q)]; });
/** Heights over the ground in the middle of the house. */
const Y = { floor: .26, lintel: 4.12, blind: 5.05, spring: 5.36, crown: 6.5, ceil: 5.62, hall: 6.1, roof: 8.7, top: 9.3 };
/** The arches, metres from the west end of the front, their width, the depth of the dining room, where the high strip begins, the thickness of the walls. */
const ARCHES = [3.95, 7.5, 11.0, 14.5], WIDE = 3.15, DEEP = 9.7, WING = 14.75, T = .4, PIERS = [1.97, 5.725, 9.25, 12.75];
const F = (() => { const [a, b] = [SW, BAY[0]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return { l, u: [(b[0] - a[0]) / l, (b[1] - a[1]) / l] }; })();
/** s metres along the front, o metres before it. */
const front = (s, o) => [SW[0] + F.u[0] * s - F.u[1] * o, SW[1] + F.u[1] * s + F.u[0] * o], mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];

/** A striped blind in an arch of width w, scalloped along its foot. */
function blind(g, x, w) {
  const n = Math.round(w / .21), d = w / n, rise = (m) => Y.spring + (Y.crown - Y.spring) * Math.sqrt(Math.max(0, 1 - (2 * m / w) ** 2)), Z = (y) => -.05 - .2 * (y - Y.blind) / (Y.crown - Y.blind);
  for (let i = 0; i < n; i++) {
    const a = x - w / 2 + i * d, t = Math.max(rise(a - x), rise(a + d - x)) + .04, y = Y.blind; g.mat(L.CLOTH, i % 2 ? 0x81775c : 0x1d2822).quad2([a, y, Z(y)], [a + d, y, Z(y)], [a + d, t, Z(t)], [a, t, Z(t)]);
    for (const [u, v, p, q] of [[0, 0, .15, .07], [.15, .07, .5, .10], [.5, .10, .85, .07], [.85, .07, 1, 0]]) g.quad2([a + u * d, y - v, Z(y)], [a + p * d, y - q, Z(y)], [a + p * d, y, Z(y)], [a + u * d, y, Z(y)]);
  }
}
/** What stands in the upper part of an opening: a light parapet with its sill, and the blind over it. */
const head = (g, x, w, sill) => { g.mat(L.STUCCO, LIGHT).box(x - w / 2 - .02, Y.lintel, -.34, x + w / 2 + .02, sill, -.08).box(x - w / 2 - .02, sill, -.38, x + w / 2 + .02, sill + .07, -.03); blind(g, x, w); };
/** A white globe on an iron bracket. */
const lamp = (P, g, x, z0 = 0, y = 5.12) => { g.mat(L.STEEL, IRON, 120).rod([x, y + .47, z0], [x, y + .47, z0 + .36], .022, .022, 6).rod([x, y + .12, z0], [x, y + .47, z0 + .26], .016, .016, 6, false).box(x - .06, y + .02, z0, x + .06, y + .56, z0 + .03, 'k'); globe(g, P.fit, x, y, z0 + .34, .16, { power: 3, hang: .10, col: IRON }); };
/** A hexagon like that of the bay, r from its middle to a corner. */
const hex = (r) => Array.from({ length: 6 }, (_, k) => [r * Math.sin((LEAN + 60 * k) * RAD), r * Math.cos((LEAN + 60 * k) * RAD)]);

export function restaurant(P) {
  const g = P.g('north'), y = P.H(...E(180, 300)), walk = P.H(...E(600, 400)) + 1.22 - y, W = (a, b) => P.wxz(g, a, b), box = (a, b, c, d) => P.solid([[a, b], [c, b], [c, d], [a, d]].map(q => W(...q)));
  const spots = [], r = RNG(1903), G = front, ry = Math.atan2(-F.u[1], F.u[0]);
  /** Steps up to an opening, where the ground lies lower than the floor. */
  const way = (g, x, w) => { const lo = P.H(...W(x, .8)) - y; if (Y.floor - lo < .27) return; const ze = steps(g, x, .02, lo, Y.floor, w, NONE, true, L.CONC, 0xd6cbb6, []), n = Math.round(ze / .28); P.ramp([W(x - w / 2, .02), W(x + w / 2, .02), W(x + w / 2, ze), W(x - w / 2, ze)], y + Y.floor, y + lo, n); };

  // ---- the front
  edge(g, SW, BAY[0], y, l => {
    slab(g, [[0, Y.top], [l, Y.top]], l, -1, { t: T, m: [L.STUCCO, ST], doors: ARCHES.map(x => arch(x, -1, WIDE, Y.spring + 1, Y.crown - Y.spring, 18)) }); coping(g, [[1.5, Y.top], [l, Y.top]], T, .06, .12, LIGHT); g.mat(L.STUCCO, LIGHT).box(1.5, 7.78, 0, l, 7.87, .06, 'k');
    for (const x of ARCHES) { head(g, x, WIDE, 4.95); way(g, x, WIDE); } for (const x of PIERS) shield(g, x, 7.36, 0, .9, 1.085); for (const x of [...PIERS, 16.14]) lamp(P, g, x);
    // the west end: a pier, a stepped base on it and a pole; the long dark board beside it
    g.mat(L.STUCCO, ST).box(-.5, -1, -1.95, 1.5, Y.top, .12, 'b'); g.push().move(.5, 0, -.915); for (const [w, a, b, c] of [[2.18, 9.30, 9.435, LIGHT], [1.98, 9.42, 10.20, ST], [1.72, 10.20, 10.31, LIGHT], [1.46, 10.31, 10.92, ST], [1.58, 10.92, 11.02, LIGHT], [1.02, 11.02, 12.22, ST], [1.12, 12.22, 12.33, 0xa89a7c]]) g.mat(L.STUCCO, c).cbox(0, a, 0, w, b - a, w, a > 9.4 ? 'b' : ''); g.pop();
    g.mat(L.PAINT, DARK).box(.35, 8.42, 0, 4.85, 9.20, .20, 'k'); g.mat(L.PAINT, 0x5a4a38); for (const [a, b, c, d] of [[.31, 8.38, 4.89, 8.44], [.31, 9.18, 4.89, 9.24], [.31, 8.44, .37, 9.18], [4.83, 8.44, 4.89, 9.18]]) g.box(a, b, .12, c, d, .23); sign(P, g, 'MEALS AT ALL HOURS', .45, 8.49, 4.3, .64, .206, { bg: '#2b2521', fg: INK, px: 64, glow: .12 });
    // timbers behind the screen, down to the roof of the hall
    g.mat(L.TIMBER, 0x8a7a66); for (const x of PIERS) { g.beam([x, 8.9, -T - .05], [x, Y.hall, -2.7], .12, .14); g.beam([x, Y.hall, -T - .07], [x, Y.top - .1, -T - .07], .12, .12); }
    let a = -.5; for (const x of [...ARCHES, null]) { const b = x === null ? l : x - WIDE / 2; box(a, -T, b, .02); if (x !== null) a = x + WIDE / 2; } box(-.5, -1.95, 1.5, .14);
    // a board with the bill of fare before the third opening
    g.push().move(10.75, P.H(...W(10.75, 1.5)) - y, 1.5).rotY(-.16); g.mat(L.TIMBER, 0x6a5644); for (const s of [-1, 1]) g.beam([s * .42, 0, .10], [s * .30, 1.95, -.08], .05, .05); g.beam([0, 1.85, -.09], [0, 0, -.72], .05, .05); g.push().move(0, .70, .055).rotX(-.092); g.mat(L.PAINT, 0xf4f0e4).box(-.50, 0, -.02, .50, 1.10, .015); sign(P, g, 'DINNER\nFROM\n75¢', -.46, .06, .92, .98, .02, { bg: '#f4f0e4', fg: '#33241c', border: '#8a3426', lines: 3, px: 56 }); g.pop(); box(-.48, -.7, .48, .16); g.pop();
  });

  // ---- the round bay: three free sides, the first open to the midway, the others looking out over the walk of the amphitheatre
  for (let k = 0; k < 3; k++) edge(g, BAY[k], BAY[k + 1], y, l => {
    const m = l / 2, w = 3.8, H = Y.top + .06; slab(g, [[0, H], [l, H]], l, -1, { t: T, m: [L.STUCCO, ST], doors: [arch(m, -1, w, Y.spring + 1, Y.crown - Y.spring, 20)] }); coping(g, [[-.03, H], [l + .03, H]], T, .07, .12, LIGHT); head(g, m, w, 4.35);
    if (k) { g.mat(L.STUCCO, ST).box(m - w / 2 - .02, -1, -.36, m + w / 2 + .02, walk + .02, -.06, 'b'); railing(g, [[m - w / 2 + .05, -.20, walk + .02], [m + w / 2 - .05, -.20, walk + .02]], null, .92, { st: 'bal', col: 0xe9e0cc, sp: 1.9 }); box(-.02, -T, l + .02, .02); } else { box(0, -T, m - w / 2, .02); box(m + w / 2, -T, l, .02); }
    if (k) shield(g, -.07, 7.36, 0, .9, 1.085, 1, .121); if (k < 2) shield(g, l + .07, 7.36, 0, .9, 1.085, -1, .121);
  });
  for (const k of [1, 2]) g.at(C[0], y, C[1], (LEAN + 60 * (k - 1)) * RAD, g => lamp(P, g, 0, R - .02));

  // ---- the walls behind: the high strip along the amphitheatre with its gallery, the low hall
  const wing = mix(NE, NW, .337), WP = mix(SW, NW, DEEP / 27.29), EP = mix(BAY[3], NE, (DEEP - 6.58) / 21.15), hall = [SW, ...BAY, EP, WP], room = offsetPoly(hall, -T), wall = { t: .3, m: [L.STUCCO, ST] };
  edge(g, BAY[3], NE, y, l => {
    const a = 4.4, b = 13.2, lo = 5.3, hi = 8.5, d = 2.6; slab(g, [[0, Y.top], [l, Y.top]], l, -1, { t: .3, m: [L.STUCCO, ST], holes: [[[a, lo], [b, lo], [b, hi], [a, hi]]] }); coping(g, [[0, Y.top], [l, Y.top]], .3, .06, .12, LIGHT); g.mat(L.STUCCO, LIGHT).box(a - .05, hi - .02, 0, l, Y.top - .02, .06, 'k');
    g.mat(L.VGROOVE, 0x75624c).quad([a, lo, -d], [b, lo, -d], [b, hi, -d], [a, hi, -d]).quad([a, lo, -.3], [a, lo, -d], [a, hi, -d], [a, hi, -.3]).quad([b, lo, -d], [b, lo, -.3], [b, hi, -.3], [b, hi, -d]); g.ao = .6; g.quad([a, hi, -d], [b, hi, -d], [b, hi, -.3], [a, hi, -.3]); g.ao = 1; g.mat(L.PLANK, 0x8f7a60).quad([a, lo + .015, 0], [b, lo + .015, 0], [b, lo + .015, -d], [a, lo + .015, -d]);
    railing(g, [[a + .05, -.16, lo], [b - .05, -.16, lo]], null, .95, { st: 'bal', col: 0xe9e0cc, sp: 2.1 }); g.push().move(0, 0, -d); for (const x of [6.0, 8.8, 11.6]) win(g, x, lo + .75, 1.2, 1.6, PW, true, { lit: 190 }); g.pop(); for (const x of [7.4, 10.2]) globe(g, P.fit, x, 7.3, -1.3, .15, { power: 4, hang: .85, col: IRON });
    for (const x of [6.1, 9.3, 12.5, 15.7, 18.9]) win(g, x, 3.05, 1.05, 1.5, PW, true, { lit: 120 });
    // chairs of the gallery, turned to the shows
    for (let i = 0; i < 6; i++) spots.push([...W(5.3 + i * 1.4, -.85), lo + .01 + y, Math.atan2(W(0, 1)[0] - W(0, 0)[0], W(0, 1)[1] - W(0, 0)[1]) + (i % 3 - 1) * .12]);
    box(0, -.3, (DEEP - 6.58), .02);
  });
  edge(g, NE, NW, y, l => { const w = l * .337; slab(g, [[0, Y.top], [w, Y.top], [w, 6.4], [l, 6.4]], l, -1, wall); coping(g, [[0, Y.top], [w, Y.top]], .3, .06, .12, LIGHT); coping(g, [[w, 6.4], [l, 6.4]], .3, .05, .10, LIGHT); for (const x of [2.2, 5.4, 9.6, 12.6, 15.6]) win(g, x, 1.5, 1.1, 1.7, PW, true, { lit: 90 }); door(g, 19.2, .05, [0, 0xe9e0cc, 0x4a4438], true, { w: 1.1, h: 2.15 }); });
  edge(g, NW, SW, y, l => { slab(g, [[0, 6.4], [l, 6.4]], l, -1, wall); coping(g, [[0, 6.4], [l - 1.9, 6.4]], .3, .05, .10, LIGHT); for (const x of [14.6, 16.4]) win(g, x, 2.6, 1.0, 1.4, PW, true, { lit: 90 }); box(l - DEEP, -.3, l, .02); });
  edge(g, wing, front(WING, -T), y, l => { slab(g, [[0, Y.top], [l, Y.top]], l, Y.hall - .3, { t: .25, m: [L.STUCCO, ST] }); coping(g, [[0, Y.top], [l, Y.top]], .25, .05, .10, LIGHT); });
  // roofs: gravel over tar; a skylight and two ventilators, as something stands up behind the parapet in the panorama
  g.at(0, y, 0, 0, g => {
    g.mat(L.GRAVEL, 0x9c968a).prism([front(.02, -.2), front(WING, -.2), wing, mix(NW, NE, .004)], Y.hall - .5, Y.hall, { sides: false, bottom: false }).prism([front(WING, -.2), ...BAY.map(p => mix(p, C, .05)), mix(NE, NW, .004), wing], Y.roof - .5, Y.roof, { sides: false, bottom: false });
  });
  g.at(...((q) => [q[0], y + Y.hall, q[1]])(front(8.2, -9)), .0565, g => { g.mat(L.PAINT, 0xe6e0d2).box(-1.9, 0, -1.1, 1.9, .55, 1.1, 'b'); g.mat(L.WINDOW, 0xdfe4e0); g.quad([-1.8, .56, 1.0], [1.8, .56, 1.0], [1.8, 1.15, 0], [-1.8, 1.15, 0]).quad([1.8, .56, -1.0], [-1.8, .56, -1.0], [-1.8, 1.15, 0], [1.8, 1.15, 0]); g.mat(L.PAINT, 0xe6e0d2); for (const x of [-1.8, 1.8]) for (const s of [-1, 1]) s * x > 0 ? g.tri([x, .55, 1.0], [x, .55, -1.0], [x, 1.15, 0]) : g.tri([x, .55, -1.0], [x, .55, 1.0], [x, 1.15, 0]); for (const x of [-4.4, 4.2]) g.push().move(x, 0, -2.5).mat(L.STEEL, 0x8a8a84).lathe([[.22, 0], [.22, 1.15], [.40, 1.18], [.06, 1.45], [0, 1.46]], 12).pop(); });

  // ---- the dining room
  P.floor(hall, y, Y.floor - .01, L.PLANK, 0x8c7252); P.roofs.push(hall); g.at(0, y, 0, 0, g => { g.ao = .7; g.mat(L.VGROOVE, 0xd8cdb4).prism(offsetPoly(hall, -T + .05), Y.ceil, Y.ceil + .1, { sides: false, top: false, bottom: true }); g.ao = 1; });
  P.solid([mix(SW, NW, (DEEP - T) / 27.29), mix(BAY[3], NE, (DEEP - T - 6.58) / 21.15), NE, NW]);
  edge(g, room[6], room[5], y, l => {
    const f = Y.floor, c = Y.ceil + .05; g.mat(L.STUCCO, 0xd6c6a0).quad([-.1, f + 1.1, 0], [l + .1, f + 1.1, 0], [l + .1, c, 0], [-.1, c, 0]); g.mat(L.VGROOVE, 0x5c412e).quad([-.1, f - .1, .02], [l + .1, f - .1, .02], [l + .1, f + 1.15, .02], [-.1, f + 1.15, .02]); g.mat(L.PAINT, 0x4a3222).box(-.1, 4.55, 0, l + .1, 4.63, .05, 'k'); for (const [a, b] of [[-.1, 6.08], [7.72, 11.18], [12.82, l + .1]]) g.box(a, f + 1.13, 0, b, f + 1.21, .07, 'k');
    // two doors to the kitchen, a sideboard with a glass between them, the bill of fare
    g.push().move(0, 0, .03); /* clear of the wainscot, which would cover the lower half */ for (const x of [6.9, 12.0]) door(g, x, f, [0, 0x4a3222, 0x7a5a3a], true, { w: 1.4, h: 2.15, transom: .3 }); g.pop(); g.mat(L.TIMBER, 0x5a3c28).box(8.15, f, .02, 10.75, f + .98, .55, 'b'); g.mat(L.PAINT, 0xe8e2d4, 200).box(8.10, f + .98, .0, 10.80, f + 1.03, .60); g.mat(L.TIMBER, 0x5a3c28).box(8.15, f + 1.25, .02, 10.75, f + 2.75, .09, 'k'); g.mat(L.PAINT, 0x9aa6a4, 250).box(8.30, f + 1.38, .09, 10.60, f + 2.62, .095, 'k'); for (let i = 0; i < 11; i++) { const x = 8.4 + i * .21, h = [.26, .19, .30][i % 3]; g.mat(L.PAINT, [0x3a5a3a, 0xe9e4d8, 0x6a3a20][i % 3], 230).push().move(x, f + 1.03, .28).lathe([[.045, 0], [.045, h * .55], [.016, h * .75], [.018, h]], 8).pop(); }
    sign(P, g, 'BILL OF FARE', 2.0, f + 2.30, 2.2, .34, .03, { bg: '#2a201a', fg: '#efe2c4', px: 48 }); sign(P, g, 'CLAM CHOWDER\nROAST CHICKEN\nCOLD HAM\nFRUIT PIE\nICE CREAM', 2.0, f + 1.30, 2.2, 1.0, .03, { bg: '#2a201a', fg: '#e8dcc0', lines: 5, px: 30, k: .7, spread: 1.05 });
    // the counter near the bay, with somebody at the till
    box(15.2, .75, 19.2, 1.40); g.mat(L.TIMBER, 0x5a3c28).box(15.2, f, .75, 19.2, f + 1.0, 1.40, 'b'); g.mat(L.PAINT, 0xe8e2d4, 200).box(15.12, f + 1.0, .70, 19.28, f + 1.05, 1.47); g.mat(L.GOLD, 0xb08a48, 200).box(16.0, f + 1.05, .92, 16.45, f + 1.38, 1.26, 'b'); for (let i = 0; i < 4; i++) { const x = 17.1 + i * .5; g.mat(L.PAINT, 0xf2eee4, 220).push().move(x, f + 1.05, 1.1).lathe([[.05, 0], [.03, .05], [.03, .10], [.17, .12], [.16, .13], [0, .125]], 14).pop(); g.mat(L.CLOTH, [0xb8783a, 0xe0b45a, 0x8a4a2a, 0xd8a86a][i]).push().move(x, f + 1.17, 1.1).scale(1, .5, 1).sphere(0, .06, 0, .13, 10, 6).pop(); } P.seller(g, 17.4, f, .32, ''); P.seller(g, 11.0, f, 1.0, '');
  });
  edge(g, room[0], room[6], y, l => { const f = Y.floor; g.mat(L.VGROOVE, 0x5c412e).quad([0, f - .1, .13], [l, f - .1, .13], [l, f + 1.15, .13], [0, f + 1.15, .13]); g.mat(L.PAINT, 0x4a3222).box(0, f + 1.13, .1, l, f + 1.21, .18, 'k'); });
  // tables: the people at them sit where somebody has been given a chair
  const M = new Geo(8192), f = Y.floor, tab = (s, o, big = 1) => {
    const [x, z] = G(s, o), n = r.pick([0, 2, 2, 2, 3, 4]), taken = [0, 2, 1, 3].slice(0, n), t0 = r.range(-.2, .2) + PI / 4, R0 = .50 * big; g.push().move(x, y + f, z).rotY(ry); g.mat(L.CLOTH, 0xf3efe5).push().move(0, .75, 0).lathe([[R0 * 1.05, -.27], [R0 + .012, -.01], [R0, .002], [0, .004]], 20).pop(); g.mat(L.CAST, 0x3a3630).push().lathe([[.25, 0], [.22, .03], [.05, .07], [.045, .70]], 10).pop();
    g.mat(L.PAINT, 0xe8f0ee, 240).push().move(.06, .754, -.04).lathe([[.035, 0], [.045, .10], [.02, .13], [.045, .16]], 9).pop(); for (const [k, c] of [[2.2, 0xffffff], [2.9, 0x8a5a34]]) g.mat(L.PAINT, c, 200).push().move(Math.cos(k) * .11, .754, Math.sin(k) * .11).lathe([[.022, 0], [.024, .06], [.012, .08], [0, .085]], 8).pop();
    for (let i = 0; i < 4; i++) { const a = t0 + i * PI / 2, sat = taken.includes(i), d = R0 * 1.05 + (sat ? .275 : .135), c = Math.cos(a), e = Math.sin(a), q = P.wxz(g, c * d, e * d), yaw = ry + Math.atan2(-c, -e) + (sat ? 0 : r.range(-.25, .25)); spots.push([q[0], q[1], y + f, yaw]); if (!sat) continue; P.seat(q[0], y + f, q[1], yaw, .46, 'table', 1); const X = c * R0 * .66, Z = e * R0 * .66; g.mat(L.PAINT, 0xf8f5ee, 220).push().move(X, .754, Z).lathe([[.065, 0], [.115, .016], [.11, .018], [.06, .006], [0, .006]], 14).pop(); g.mat(L.CLOTH, r.pick([0xb87a40, 0xd8b878, 0x9a5a34, 0xc8a05a])).push().move(X, .762, Z).scale(1.3, .5, .9).sphere(0, .02, 0, .045, 8, 5).pop(); g.mat(L.PAINT, 0xf6f3ea, 220).push().move(X + e * .15, .754, Z - c * .15).lathe([[.022, 0], [.038, .05], [.036, .052], [.018, .01]], 9).pop(); }
    g.pop(); P.ringSolid(x, z, R0 * 1.05 + .335, 10);
  };
  for (const s of [2.2, 5.72, 9.25, 12.75, 16.3]) { tab(s, -2.35); tab(s, -5.55); } tab(19.5, -3.3, 1.35);
  for (const s of [5.72, 12.75]) { const [x, z] = G(s, -3.95); g.at(x, y, z, ry, g => { g.mat(L.TIMBER, 0xcfc2a6).beam([0, f, 0], [0, Y.ceil, 0], .20, .20, [0, 0, 1]); g.mat(L.PAINT, 0xe2d8c0).cbox(0, f, 0, .30, .55, .30, 'b').cbox(0, Y.ceil - .22, 0, .34, .22, .34); }); P.solid([[-.15, -.15], [.15, -.15], [.15, .15], [-.15, .15]].map(q => [x + q[0], z + q[1]])); }
  g.at(0, y, 0, 0, g => { g.mat(L.TIMBER, 0xc9bc9f); for (const o of [-3.95, -7.6]) { const a = G(.35, o), b = G(22.4, o); g.beam([a[0], Y.ceil - .12, a[1]], [b[0], Y.ceil - .12, b[1]], .22, .26); } for (const s of [2.2, 5.72, 9.25, 12.75, 16.3]) for (const o of [-2.35, -5.55]) { const q = G(s, o); globe(g, P.fit, q[0], 3.15, q[1], .15, { power: 3.2, hang: Y.ceil - 3.5, col: IRON }); } { const q = G(19.5, -3.3); globe(g, P.fit, q[0], 3.3, q[1], .20, { power: 5, hang: Y.ceil - 3.75, col: IRON }); } });
  for (const [s, o] of [[21.9, -5.2], [17.4, -1.05], [.95, -8.6]]) { const [x, z] = G(s, o); urn(g, x, y + f, z, .62, 0x5c6e58); P.plant('kentia', x, z, 1.15, y + f + .5); P.ringSolid(x, z, .32, 8); }
  bentwood(M); const ch = fleet(P, M, spots.length, 'chairs of the restaurant'), m4 = new THREE.Matrix4(); ch.instanceMatrix.setUsage(THREE.StaticDrawUsage); spots.forEach(([x, z, h, a], i) => ch.setMatrixAt(i, m4.makeRotationY(a).setPosition(x, h, z))); ch.computeBoundingSphere(); ch.frustumCulled = true;

  // ---- drum and dome over the bay, and the name in front of them
  g.at(C[0], y, C[1], 0, g => {
    const V = 12.1, U = 12.95, S0 = 13.1; g.mat(L.STUCCO, ST).prism(hex(3.15), Y.roof - .2, V + .1, { top: false }); g.mat(L.STUCCO, LIGHT).prism(hex(3.30), V, U, { top: false, bottom: true }); g.mat(L.STUCCO, 0xa89a7c).prism(hex(3.38), U - .02, U + .05, { bottom: true }); g.push().rotY(0).lathe([[3.0, U + .05], [2.42, S0 + .02], [2.30, S0 + .03]], 24).pop();
    for (let k = 0; k < 6; k++) { g.push().rotY((LEAN + 60 * k) * RAD); g.mat(L.STUCCO, ST).box(-.86, Y.roof - .2, 2.4, .86, V, 4.05, 'bk'); g.mat(L.STUCCO, 0xa89a7c).box(-.92, V - .015, 2.4, .92, V + .10, 4.11, 'k'); g.mat(L.STUCCO, LIGHT); for (const s of [-1, 1]) { g.box(Math.min(s * .68, s * .86), Y.roof, 4.05, Math.max(s * .68, s * .86), V - .18, 4.10, 'kb'); } g.box(-.17, Y.roof, 4.05, .17, V, 4.09, 'kb'); g.mat(L.PAINT, 0x5c4c3c); for (const s of [-1, 1]) for (const [a, b, c, d] of [[.68, 11.02, .52, 11.24], [.52, 11.24, .36, 11.36], [.36, 11.36, .19, 11.40]]) g.beam([s * a, b, 4.075], [s * c, d, 4.075], .045, .06, [0, 0, 1], false); g.pop(); }
    // eight curves of the dome: light ribs over the piers, dark sunk panels between them
    const prof = [[0, 2.31], [.30, 2.34], [.68, 2.33], [1.24, 2.26], [1.62, 2.175], [1.99, 2.06], [2.34, 1.925], [2.69, 1.76], [3.04, 1.56], [3.39, 1.34], [3.66, 1.145], [3.90, .955], [4.08, .81], [4.26, .64]], part = (lo, hi, o = 0) => prof.filter(p => p[0] >= lo - .001 && p[0] <= hi + .001).map(([h, r]) => [r - o, S0 + h]), h = 16.5 * RAD;
    for (let k = 0; k < 6; k++) { const a = PI / 2 - (LEAN + 30 + 60 * k) * RAD; g.mat(L.STUCCO, 0xcdbf9f).lathe(part(0, 4.26), 5, false, a + h, a + PI / 3 - h); g.mat(L.STUCCO, ST).lathe(part(0, .68), 5, false, a - h, a + h).lathe(part(3.90, 4.26), 5, false, a - h, a + h); g.mat(L.PAINT, 0x8a7660, 60).lathe(part(.68, 3.90, .06), 5, false, a - h, a + h); g.mat(L.STUCCO, 0xb8aa8c); const O = part(.68, 3.90), I = part(.68, 3.90, .06), at = (p, b) => [p[0] * Math.cos(b), p[1], p[0] * Math.sin(b)]; for (let i = 0; i + 1 < O.length; i++) { g.quad2(at(O[i], a - h), at(I[i], a - h), at(I[i + 1], a - h), at(O[i + 1], a - h)); g.quad2(at(O[i], a + h), at(I[i], a + h), at(I[i + 1], a + h), at(O[i + 1], a + h)); } for (const [i, j] of [[0, 0], [O.length - 1, I.length - 1]]) for (let q = 0; q < 5; q++) { const b = a - h + 2 * h * q / 5, c = b + 2 * h / 5; g.quad2(at(O[i], b), at(O[i], c), at(I[j], c), at(I[j], b)); } }
    g.mat(L.STUCCO, 0xcfc2a4).push().move(0, S0, 0).lathe([[.62, 4.20], [.66, 4.33], [.66, 4.58], [.60, 4.64], [.50, 4.69], [.58, 4.77], [.62, 4.91], [.58, 5.05], [.46, 5.14], [.38, 5.20], [.38, 5.88], [.43, 5.92], [.43, 6.0], [.30, 6.05], [.24, 6.10], [.29, 6.2], [.24, 6.31], [.16, 6.36], [.13, 6.62], [.20, 6.68], [.24, 6.77], [.18, 6.87], [.05, 6.92], [0, 6.93]], 18).pop();
    g.mat(L.PAINT, 0xf2ece0).rod([0, S0 + 6.85, 0], [0, 27.7, 0], .06, .03, 8); g.mat(L.GOLD, 0xffffff).sphere(0, 27.75, 0, .09, 8, 6); g.push().move(0, 28.02, 0).rotY(.7); g.beam([-.62, 0, 0], [.55, 0, 0], .035); g.quad2([.5, .14, 0], [.5, -.14, 0], [.82, 0, 0], [.82, .001, 0]); g.quad2([-.66, -.13, 0], [-.36, -.02, 0], [-.36, .02, 0], [-.66, .13, 0]); g.pop();
    g.push().rotY((LEAN + 30) * RAD).move(0, 0, 4.19); g.mat(L.PAINT, DARK).box(-2.15, 9.45, -.06, 2.15, 10.17, 0); for (const x of [-1.9, -.6, .6, 1.9]) g.beam([x, 9.35, -.10], [x, 10.1, -.10], .07, .07); sign(P, g, 'RESTAURANT', -2.12, 9.48, 4.24, .66, .006, { bg: '#2b2521', fg: INK, px: 84, spread: 1.9, glow: .22 }); g.pop();
  });
  P.flags.push({ x: C[0], y: y + 26.65, z: C[1], w: 2.55, h: 1.43, kind: 'us' }); { const q = front(.5, -.915); flag(P, q[0], y + 12.3, q[1], 6.6, 2.9); } flag(P, -98.55, y + Y.roof, -327.6, 8.9, 2.4);

  // ---- two shingled lean-tos on the west side, from the survey
  for (const [a, b, z0, z1] of [[-121.66, -120.5, -327.9, -320.9], [-121.70, -120.1, -318.2, -315.2]]) g.at(0, y, 0, 0, g => { const lo = P.H(a, z1) - y - .4, h0 = 2.25, h1 = 2.8; g.mat(L.CLAP, 0xb5a88c).quad([a, lo, z0], [a, lo, z1], [a, h0, z1], [a, h0, z0]).quad([a, lo, z1], [b, lo, z1], [b, h1, z1], [a, h0, z1]).quad([b, lo, z0], [a, lo, z0], [a, h0, z0], [b, h1, z0]); g.mat(L.SHINGLE, 0xa89880).quad([a - .15, h0 - .02, z1 + .12], [b, h1 + .06, z1 + .12], [b, h1 + .06, z0 - .12], [a - .15, h0 - .02, z0 - .12]); P.solid([[a, z0], [b, z0], [b, z1], [a, z1]]); });
  P.place('restaurant', 'The Restaurant', E(230, 500), 2);
}
