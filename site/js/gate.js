// The gateway on Telegraph Avenue: a tiled hall between two shaped walls that carry the name, a low wing on either side and an arched porch at the south corner.
// The measures come from two pictures, a photograph taken under the eaves of the south wing in 1912 and a tinted postcard from across the street. Both cameras were
// solved together on the plan of the 1911 survey (83 points, most of them within three pixels). Where the two differ the photograph counts. Neither shows the side
// toward the park: there the outline and the depth of the roofs are the survey's, the doors, windows and seats are mine.
import { L } from './mat.js';
import { S, edge, slab, cutout, arch, tiles, over, globe, bench, sittable, TILES } from './kit.js';
import { win, door } from './houses.js';
import { WHITE, CREAM, WARM, bulbs, sign } from './park1.js';
import * as LT from './letters.js';
import { atGate, guard } from './grounds.js';
import { lerp, smooth } from './util.js';
const PI = Math.PI, STEELC = [.05, .05, .05];
/** Rough-cast in dusty pink, smooth cement at the foot, weathered copings, brown timber under the tiles. */
const roof = (g, a, b, c, d) => tiles(g, a, b, c, d, { col: TILES });
const WALL = 0xc6a694, FOOT = 0xcbbfae, CAP = 0xd9d0c1, WOOD = 0x5d4a3a, DARK = 0x40342a, IRON = 0x24221f, LETTER = 0xf3eee2;
// All in the frame of the front: x metres north from the south corner of the hall, z metres out toward the street, y metres above the walk at that corner.
const FRONT = .14, BACK = -11.83, MID = (FRONT + BACK) / 2, HALF = (FRONT - BACK) / 2, T = .93, N = 14.24;  // the hall: from its front to its back, the thickness of its two end walls, its length
const FACE = -5.23, REAR = -10.5, PITCH = .4765, EAVE = [-3.58, 3.36];                                       // the wings: wall toward the street, wall toward the park, their roof and where its edge hangs
const U0 = -21.22, U1 = -16.28, W1 = -.16;                                                                 // the porch: south side, north side, front

// ---- small parts ----------------------------------------------------------------------------------
/** A solid with the outline p (x, y pairs, anticlockwise from the front, all of it in sight of the first point) between two depths. */
function ext(g, p, z0, z1) {
  const n = p.length; for (let i = 1; i < n - 1; i++) { g.tri([...p[0], z1], [...p[i], z1], [...p[i + 1], z1]); g.tri([...p[0], z0], [...p[i + 1], z0], [...p[i], z0]); }
  for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n]; g.quad([...a, z0], [...b, z0], [...b, z1], [...a, z1]); }
}
/** The plinth round a wall or a pier. It stands out by o on the sides named in `on` (letters as in Geo.box) and slopes back to the wall at the top. */
function base(g, x0, z0, x1, z1, h, o, on, y0 = -.8) {
  const l = on.includes('l'), r = on.includes('r'), f = on.includes('f'), k = on.includes('k'), X0 = l ? x0 - o : x0, X1 = r ? x1 + o : x1, Z0 = k ? z0 - o : z0, Z1 = f ? z1 + o : z1, e = h - o * .75;
  g.mat(L.STUCCO, FOOT).box(X0, y0, Z0, X1, e, Z1, 'tb' + 'lrfk'.replace(new RegExp(`[${on}]`, 'g'), ''));
  if (f) g.quad([X0, e, Z1], [X1, e, Z1], [x1, h, z1], [x0, h, z1]); if (k) g.quad([X1, e, Z0], [X0, e, Z0], [x0, h, z0], [x1, h, z0]);
  if (r) g.quad([X1, e, Z1], [X1, e, Z0], [x1, h, z0], [x1, h, z1]); if (l) g.quad([X0, e, Z0], [X0, e, Z1], [x0, h, z1], [x0, h, z0]);
}
/** A coping along the line p on top of a wall that is t thick: h high, o over on all sides. */
function cap(g, p, t, o, h) {
  const q = p.map(v => [...v]), n = q.length, z1 = o, z0 = -t - o; q[0][0] -= o; q[n - 1][0] += o; g.mat(L.STUCCO, CAP);
  for (let i = 0; i < n - 1; i++) {
    const [ax, ay] = q[i], [bx, by] = q[i + 1]; g.quad([ax, ay + h, z1], [bx, by + h, z1], [bx, by + h, z0], [ax, ay + h, z0]); g.quad([ax, ay, z1], [bx, by, z1], [bx, by + h, z1], [ax, ay + h, z1]); g.quad([bx, by, z0], [ax, ay, z0], [ax, ay + h, z0], [bx, by + h, z0]);
    g.quad([ax, ay, 0], [bx, by, 0], [bx, by, z1], [ax, ay, z1]); g.quad([ax, ay, z0], [bx, by, z0], [bx, by, -t], [ax, ay, -t]);
  }
  const a = q[0], b = q[n - 1]; g.quad([...a, z0], [...a, z1], [a[0], a[1] + h, z1], [a[0], a[1] + h, z0]); g.quad([...b, z1], [...b, z0], [b[0], b[1] + h, z0], [b[0], b[1] + h, z1]);
}
/** The top of an end wall under its coping, d metres from the middle: two steps up from the pier, then the long wave. */
const crest = (d) => { d = Math.abs(d); return d > 5.09 ? 6.10 : d > 4.36 ? 5.82 : d > 3.54 ? 6.50 : 6.49 + .77 * Math.pow(.5 + .5 * Math.cos(PI * d / 3.7), .7); };

export function gateway(P) {
  const g = P.g('gate'), A = S(1449, 897), B = S(1464, 828), y0 = P.H(...A), H = (x, z) => P.H(...atGate(x, z)) - y0, F = P.H(...S(1430, 858)) - y0 + .024; // F: the terrace behind the hall
  const stop = (x0, z0, x1, z1) => P.solid([[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map(q => atGate(...q)));
  edge(g, A, B, y0, () => {
    ends(P, g, stop); hall(P, g, stop, H, F); wing(P, g, stop, H, F); porch(P, g, stop, H);
    room(P, g, stop, F, false); room(P, g, stop, F, true);
  });
  curbside(P, g, y0, H, stop);
  P.place('gate', 'The Gateway', S(1428, 856), 2);
}

// ---- the hall ---------------------------------------------------------------------------------------
/** The two end walls, three feet thick: an arch for the sidewalk, the ends of the roof beams, and the name in open letters on top, to be read from up and down the street. */
function ends(P, g, stop) {
  const L0 = 2 * HALF, top = [[0, 6.10], [.89, 6.10], [.89, 5.82], [1.62, 5.82], [1.62, 6.50]]; for (let i = 0; i <= 26; i++) { const d = lerp(-3.54, 3.54, i / 26); top.push([HALF + d, crest(d)]); } top.push(...top.slice(0, 5).reverse().map(([x, y]) => [L0 - x, y]));
  for (const south of [true, false]) {
    g.push(); south ? g.move(0, 0, BACK).rotY(-PI / 2) : g.move(N, 0, FRONT).rotY(PI / 2); const a = south ? -2.80 - BACK : FRONT + 2.80, X = (x) => south ? x : L0 - x; // X: from metres off the back of the wall
    slab(g, top, L0, -.8, { t: T, m: [L.STUCCO, WALL], doors: [arch(a, -.8, 3.48, 2.39, 1.74, 28)] });
    cap(g, top.slice(4, -4), T, .08, .21); for (const s of [0, 1]) { const b = (x0, y, x1, h, o) => { const p = s ? [L0 - x1, L0 - x0] : [x0, x1]; g.box(p[0], y, -T - o, p[1], y + h, o); }; g.mat(L.STUCCO, CAP); b(-.11, 6.10, .99, .21, .11); b(.99, 5.82, 1.76, .21, .08); }
    // the purlins come through the wall and are cut off a hand's breadth outside
    for (const [k, y] of [[0, 6.55], [1.25, 5.99], [2.55, 5.40], [3.88, 4.80], [5.10, 4.26]]) for (const s of k ? [-1, 1] : [1]) { g.push().move(HALF + s * k, y, 0).rotZ(k ? -s * .42 : 0); g.mat(L.TIMBER, 0xb3a28c).box(-.078, -.122, 0, .078, .122, .1, 'k'); g.pop(); }
    name(P, g, HALF + (south ? -.16 : .16)); g.pop();
    const x0 = south ? 0 : N - T; for (const [z0, z1] of [[BACK, -4.54], [-1.06, FRONT]]) { base(g, x0, z0, x0 + T, z1, .54, .1, 'fklr'); stop(x0 - .1, z0 - .1, x0 + T + .1, z1 + .1); }
  }
}
/** The name in boxes of white sheet iron, set with bulbs. The letters follow the wave of the wall seven inches above its coping and lean outward with it. Iron legs hold them, and two rods behind them and a post at either end tie them together. */
function name(P, g, mid) {
  const K = .0058, [word, w] = LT.row('IDORA PARK', 25, 13, 62), all = w * K, lean = (d) => Math.asin(d / 8), at = (d, h) => [mid + d + Math.sin(lean(d)) * h, crest(mid + d - HALF) + .38 + Math.cos(lean(d)) * h, -.385], end = all / 2 + .05;
  for (const [c, s] of word) {
    const d = s * K - all / 2, [x, y] = at(d, 0), half = LT.LETTERS[c].w / 2; g.push().move(x, y, -.30).rotZ(-lean(d)); g.mat(L.STEEL, LETTER); g.glow = 16; cutout(g, LT.polygon(c, 5).map(q => q.map(([x, y]) => [(x - half) * K, y * K])), -.07, 0);
    for (const [x, y] of LT.bulbs(c, 17)) P.fit.bulbs.add(...g.world([(x - half) * K, y * K, .03]), WARM, .4, .04); g.mat(L.STEEL, IRON); for (const e of half > 20 ? [-.15, .15] : [0]) g.beam([e, -.27, -.085], [e, .5, -.085], .022, .022); g.pop();
  }
  g.mat(L.STEEL, IRON); for (const h of [.06, .6]) for (let i = 0; i < 24; i++) g.rod(at(lerp(-end, end, i / 24), h), at(lerp(-end, end, (i + 1) / 24), h), .011, .011, 5, false); for (const s of [-end, end]) g.rod(at(s, -.27), at(s, .6), .014, .014, 5, false);
}
/** Three bays to the street and three to the walk, under one tiled roof with a flat ceiling. */
function hall(P, g, stop, H, F) {
  const posts = [[4.49, 5.17], [8.79, 9.47]], E = [T + .19, N - T - .19], rows = [[-.75, FRONT, 1], [BACK, BACK + .89, -1]];
  // the floor: cement that follows the walk under the front half and rises or falls to the terrace behind
  const lv = (x, z) => { const w = H(x, Math.max(z, -5.2)) + .016; return z > -5.2 ? w : lerp(w, F + .004, smooth(-5.2, -10.8, z)); }, zs = [.02, -1.3, -2.6, -3.9, -5.2, -6.6, -8, -9.4, -10.8, -11.56], nx = 6, k = 1 / 2.4;
  g.mat(L.CONC, 0xe2d9ca); for (let j = 0; j < zs.length - 1; j++) for (let i = 0; i < nx; i++) { const a = N * i / nx, b = N * (i + 1) / nx, z0 = zs[j], z1 = zs[j + 1]; g.quad([a, lv(a, z0), z0], [b, lv(b, z0), z0], [b, lv(b, z1), z1], [a, lv(a, z1), z1], [a * k, -z0 * k, b * k, -z1 * k]); }
  { const q = [[0, .02], [N, .02], [N, -11.56], [0, -11.56]].map(v => atGate(...v)), xs = q.map(v => v[0]), z = q.map(v => v[1]), o = atGate(0, 0), y = P.H(...o), u = [atGate(1, 0)[0] - o[0], atGate(1, 0)[1] - o[1]], w = [atGate(0, 1)[0] - o[0], atGate(0, 1)[1] - o[1]]; P.walks.push({ p: q, b: [Math.min(...xs), Math.min(...z), Math.max(...xs), Math.max(...z)], f: (X, Z) => { const a = X - o[0], b = Z - o[1]; return y + lv(a * u[0] + b * u[1], a * w[0] + b * w[1]); } }); }
  for (const [z0, z1, s] of rows) {
    const out = s > 0 ? z1 : z0, zf = (d) => out - s * d, span = (a, b) => [Math.min(a, b), Math.max(a, b)];
    const pier = (x0, x1, on) => { g.mat(L.STUCCO, WALL).box(x0, -.8, z0, x1, 3.16, z1, 'bt'); g.box(x0 - .05, 3.15, z0 - .05, x1 + .05, 3.34, z1 + .05); base(g, x0, z0, x1, z1, .5, .14, on); };
    for (const [x0, x1] of posts) { pier(x0, x1, 'fklr'); stop(x0 - (s > 0 ? .28 : .12), z0 - .12, x1 + .12, z1 + .12); } pier(T, E[0], 'fkr'); pier(E[1], N - T, 'fkl'); stop(T, z0 - .12, E[0] + .12, z1 + .12); stop(E[1] - (s > 0 ? .28 : .12), z0 - .12, N - T, z1 + .12);
    // beams of stucco between them with the lower corners cut off, a block of timber on every post, a row of bulbs below
    const bays = [[E[0], posts[0][0]], [posts[0][1], posts[1][0]], [posts[1][1], E[1]]], [l0, l1] = span(zf(.05), zf(.55)); for (const [a, b] of bays) {
      g.mat(L.STUCCO, WALL); ext(g, [[a, 3.76], [a, 3.50], [a + .28, 3.30], [b - .28, 3.30], [b, 3.50], [b, 3.76]], l0, l1); const n = Math.round((b - a - .3) / .48), z = zf(.26); g.mat(L.CAST, 0x2c2a26); for (let i = 0; i < n; i++) { const x = lerp(a + .15, b - .15, (i + .5) / n); g.rod([x, 3.31, z], [x, 3.12, z], .014, .022, 6, false); } bulbs(P, g, [a + .15, 3.08, z], [b - .15, 3.08, z], (b - a - .3) / n, { size: .95 });
    }
    g.mat(L.TIMBER, DARK); for (const [x0, x1] of posts) { const [b0, b1] = span(zf(.02), zf(.6)); g.box(x0, 3.34, b0, x1, 3.78, b1); } for (const [x0, x1] of [[T, E[0]], [E[1], N - T]]) { const [b0, b1] = span(zf(.04), zf(.6)); g.box(x0, 3.34, b0, x1, 3.78, b1); }
    { const [b0, b1] = span(zf(.12), zf(.42)); g.box(T, 3.76, b0, N - T, 4.05, b1); } { const [b0, b1] = span(zf(.42), zf(.54)); g.box(T, 3.98, b0, N - T, 4.3, b1); }
    // rafters under the eaves
    const yt = (d) => 3.86 + .448 * (.71 + d), n = 22; g.mat(L.TIMBER, WOOD); for (let i = 0; i <= n; i++) { const x = lerp(T + .12, N - T - .12, i / n); g.beam([x, yt(-.66) - .15, zf(-.66)], [x, yt(1.1) - .15, zf(1.1)], .09, .14); }
    const e = zf(-.71), m = MID; s > 0 ? roof(g, [T + .02, 3.86, e], [N - T - .02, 3.86, e], [N - T - .02, 6.86, m], [T + .02, 6.86, m]) : roof(g, [N - T - .02, 3.86, e], [T + .02, 3.86, e], [T + .02, 6.86, m], [N - T - .02, 6.86, m]);
  }
  g.mat(L.TILE, over(0xf8f0ed, TILES)).rod([T + .02, 6.92, MID], [N - T - .02, 6.92, MID], .13, .13, 7, false);
  // folding iron gates, drawn back against the north side of every bay: the photograph has a dark strip there from the beam down to the plinth. That they are gates is my reading of it.
  for (const x of [posts[0][0], posts[1][0], E[1]]) { g.push().move(x - .15, .1, -.02); g.mat(L.STEEL, IRON); g.box(-.03, 0, -.17, .11, .05, .15); g.box(-.03, 3.02, -.17, .11, 3.08, .15); for (let i = 0; i < 6; i++) g.box(-.008, .05, -.16 + i * .058, .03, 3.02, -.136 + i * .058, 'tb'); for (let j = 0; j < 9; j++) for (const q of [-1, 1]) g.beam([.045, .12 + j * .32, q * -.15], [.045, .42 + j * .32, q * .15], .012, .026, [1, 0, 0], false); g.pop(); }
  // the ceiling on beams from front to back, and globes
  g.mat(L.VGROOVE, 0x9a8468); g.ao = .75; g.quad([T, 4.14, BACK + .5], [N - T, 4.14, BACK + .5], [N - T, 4.14, FRONT - .5], [T, 4.14, FRONT - .5]); g.ao = 1; g.mat(L.TIMBER, WOOD); for (const [x0, x1] of posts) g.box((x0 + x1) / 2 - .11, 3.88, BACK + .55, (x0 + x1) / 2 + .11, 4.14, FRONT - .55, 't');
  for (const x of [2.85, 7.0, 11.35]) for (const z of [-3, -8.6]) globe(g, P.fit, x, 3.05, z, .2, { power: 3, hang: .6 });
  // ticket windows and turnstiles, in the shade at the back where neither picture reaches
  for (const x of [2.87, 7.0, 11.35]) {
    g.push().move(x, F, -7.0); g.mat(L.VGROOVE, CREAM).cbox(0, -.1, 0, 1.15, 1.15, 1.15, 'b'); g.mat(L.PAINT, 0x7a2a20).cbox(0, 1.05, 0, 1.35, .08, 1.35); for (const e of [-.55, .55]) for (const f of [-.55, .55]) g.cbox(e, 1.1, f, .08, 1.35, .08); g.cbox(0, 2.4, 0, 1.5, .12, 1.5);
    g.mat(L.WINDOW, 0xe8dcc0); g.glow = 255; g.seed = 60; for (let s = 0; s < 4; s++) { g.push().rotY(s * PI / 2); g.quad([-.5, 1.13, .52], [.5, 1.13, .52], [.5, 2.4, .52], [-.5, 2.4, .52], [.35, .1, .65, .5]); g.pop(); }
    sign(P, g, 'TICKETS', -.6, 2.5, 1.2, .3, .62, { bg: '#7a2018', fg: '#f6e8c0', border: '#f6e8c0' }); sign(P, g, 'ADMISSION 10¢', -.52, .3, 1.04, .42, .59, { bg: '#f4ead0', fg: '#7a2018' }); g.pop(); stop(x - .7, -7.6, x + .7, -6.4);
    for (const e of [-1, 1]) { const X = x + e * 1.25; g.mat(L.STEEL, 0x55504a).rod([X, F - .1, -7.0], [X, F + 1.05, -7.0], .05, .05, 8); for (let k = 0; k < 4; k++) { const a = k * PI / 2 + .4; g.rod([X, F + .95, -7.0], [X + Math.cos(a) * .48, F + .95, -7.0 + Math.sin(a) * .48], .02, .02, 6); } }
  }
}

// ---- the wings ----------------------------------------------------------------------------------------
const slope = (z) => EAVE[1] + PITCH * (EAVE[0] - z);
/** The wall toward the street, with pilasters that sweep out into brackets under the eaves. `at` places it: metres north of the hall's south corner, or, for the north wing, the same mirrored. */
function front(P, g, x0, x1, { bars = [], slits = [], way, piers, eave = x0, X = (x) => x }) {
  const box4 = (a, b, y0, y1) => [[a, y0], [a, y1], [b, y1], [b, y0]].map(([x, y]) => [x - x0, y]), two = (a, b) => [Math.min(X(a), X(b)), Math.max(X(a), X(b))], door4 = way && two(...way);
  const B = bars.map(v => two(...v)), Q = slits.map(([a, b, lo, hi]) => [...two(a, b), lo, hi]);
  g.push().move(x0, 0, FACE); slab(g, [[0, 4.02], [x1 - x0, 4.02]], x1 - x0, -.8, { t: .55, m: [L.STUCCO, WALL], holes: [...B.map(([a, b]) => box4(a, b, 1.64, 3.04)), ...Q.map(([a, b, lo, hi]) => box4(a, b, lo, hi)), ...(door4 ? [box4(...door4, .15, 2.48)] : [])] }); g.pop();
  const sill = (a, b, d = .12) => g.mat(L.STUCCO, FOOT).box(a - .12, 1.45, FACE, b + .12, 1.64, FACE + d, 'k');
  for (const [a, b] of B) { // the barred openings: up to the eaves, with nothing behind the bars but the shelter
    sill(a, b); g.mat(L.STUCCO, FOOT).box(a, 1.60, FACE - .62, b, 1.655, FACE, 'fblr'); g.mat(L.STEEL, 0xb9b1a2); const n = Math.round((b - a) / .14), z = FACE - .12; for (let i = 1; i < n; i++) { const x = lerp(a, b, i / n); g.rod([x, 1.64, z], [x, 3.04, z], .013, .013, 5, false); } for (const y of [1.78, 2.40, 2.92]) g.box(a, y, z - .006, b, y + .035, z + .006, 'lr');
  }
  for (const [a, b, lo, hi] of Q) { sill(a, b, .1); g.mat(L.PAINT, 0x3e4a3c); const z = FACE - .24; g.box(a, lo, z - .03, a + .05, hi, z + .03, 'k'); g.box(b - .05, lo, z - .03, b, hi, z + .03, 'k'); g.box(a, hi - .05, z - .03, b, hi, z + .03, 'k'); g.box(a, lo, z - .03, b, lo + .05, z + .03, 'k'); g.mat(L.WINDOW, 0xd8ccb0); g.glow = 120; g.seed = Math.round(a * 37) & 255; g.quad([a, lo, z], [b, lo, z], [b, hi, z], [a, hi, z], [.1, 0, .6, 1]); g.mat(L.STEEL, 0x3a3833); for (let i = 1; i < 4; i++) { const x = lerp(a, b, i / 4); g.rod([x, lo, FACE - .1], [x, hi, FACE - .1], .011, .011, 5, false); } }
  if (door4) { const [a, b] = door4, m = (a + b) / 2; g.push().move(0, 0, FACE - .32); door(g, m, .17, [0, 0x5c5040, 0x46382c], true, { w: b - a - .14, h: 2.22, transom: 0, glass: false }); g.pop(); g.mat(L.CONC, 0xd6cdbd).box(a, -.8, FACE - .6, b, .17, FACE + .02, 'blr'); g.box(a - .02, -.8, FACE, b + .02, .035, FACE + .36, 'bk'); }
  // the plinth, broken at the door and stepping out round every pilaster
  const cut = door4 ? [[x0, door4[0]], [door4[1], x1]] : [[x0, x1]]; cut.forEach(([a, b], i) => base(g, a, FACE - .3, b, FACE, .42, .1, 'f' + (door4 ? i ? 'l' : 'r' : '')));
  for (const p of piers) {
    const [a, b] = two(p, p + .56); g.mat(L.STUCCO, WALL).box(a, -.8, FACE - .02, b, slope(FACE) - .24, FACE + .11, 'kb'); base(g, a, FACE, b, FACE + .11, .42, .1, 'flr'); const w = FACE + .10, p0 = [[w, 3.03 + (-3.66 - w) * PITCH]];
    for (let i = 0; i <= 12; i++) { const t = i / 12 * PI / 2; p0.push([w + .67 * (1 - Math.cos(t)), 2.15 + .80 * Math.sin(t)]); } p0.push([-3.66, 2.96], [-3.66, 3.03]); g.push().move(b - .02, 0, 0).rotY(-PI / 2); g.mat(L.STUCCO, WALL); ext(g, p0, 0, b - a - .04); g.pop();
  }
  g.mat(L.TIMBER, WOOD); const n = Math.round((x1 - eave) / .62); for (let i = 0; i <= n; i++) { const x = lerp(eave + .1, x1 - .1, i / n); g.beam([x, slope(FACE - .2) - .15, FACE - .2], [x, slope(-3.64) - .15, -3.64], .08, .13); } g.box(eave, 3.03, -3.80, x1, 3.17, -3.68);
}
/** From the porch to the closed room: a wall with barred openings and, behind it, a roof on posts with seats toward the park. The survey has only the line of the wall. */
function wing(P, g, stop, H) {
  const x0 = U1, x1 = -5.1, l = x1 - x0, wall = [U0 + 1.05, 0], ridge = -5.87, back = -8.05, yR = slope(ridge), yB = yR - PITCH * (ridge - back);
  front(P, g, ...wall, { bars: [[-15.9, -14.4], [-12.74, -11.24], [-9.70, -8.20]], slits: [[-6.04, -5.53, 1.64, 3.0], [-3.43, -3.01, 1.64, 2.88], [-1.05, -.62, 1.64, 2.74]], way: [-2.66, -1.71], piers: [-4.58, -7.69, -10.8, -13.9], eave: x0 });
  g.mat(L.STEEL, 0x3c3a36).rod([-1.13, .4, FACE + .04], [-1.13, 1.46, FACE + .04], .022, .022, 6); stop(U0, FACE - .56, 0, FACE + .1);
  roof(g, [x0 - .02, EAVE[1], EAVE[0]], [x1, EAVE[1], EAVE[0]], [x1, yR, ridge], [x0 - .02, yR, ridge]); roof(g, [x1 + .4, yB, back], [x0 - .02, yB, back], [x0 - .02, yR, ridge], [x1 + .4, yR, ridge]); g.mat(L.TILE, over(0xf8f0ed, TILES)).rod([x0, yR + .05, ridge], [x1 + .4, yR + .05, ridge], .11, .11, 6, false);
  // the shelter
  const q = (x, z) => atGate(x, z), hF = Math.max(...[[x0, -5.8], [x1, -5.8], [x0, -8.1], [x1, -8.1]].map(p => H(...p))) + .05, xe = -4.62, zp = -7.72, n = 3; g.mat(L.CONC, 0xe6ddcc).box(x0, -1.1, -8.15, xe, hF, FACE - .5, 'b'); P.walk([q(x0, -8.15), q(xe, -8.15), q(xe, FACE - .5), q(x0, FACE - .5)], P.H(...S(1449, 897)) + hF);
  const yb = slope(ridge) - PITCH * (ridge - zp) - .24; g.mat(L.TIMBER, WOOD); for (let i = 0; i <= n; i++) { const x = lerp(x0 + .1, xe - .1, i / n); g.beam([x, hF - .05, zp], [x, yb - .16, zp], .16, .16, [0, 1, 0], false); for (const s of [-1, 1]) if (i + s >= 0 && i + s <= n) g.beam([x, yb - .8, zp], [x + s * .6, yb - .2, zp], .08, .1); P.ringSolid(...q(x, zp), .16, 6); }
  g.beam([x0, yb - .08, zp], [xe, yb - .08, zp], .13, .18); for (let i = 0, k = Math.round(l / .9); i <= k; i++) { const x = lerp(x0 + .1, x1 + .3, i / k); g.beam([x, yR - .16, ridge], [x, yB - .14, back + .05], .08, .13); }
  for (let i = 0; i < n; i++) { const x = lerp(x0 + .1, xe - .1, (i + .5) / n), z = FACE - 1.0, p = q(x, z), a = g.world([0, 0, 0]), b = g.world([0, 0, -1]); bench(g, x, hF, z, PI, 2.2, 0x6a5a48); P.seat(p[0], P.H(...S(1449, 897)) + hF, p[1], Math.atan2(b[0] - a[0], b[2] - a[2])); sittable(stop(x - 1.1, z - .27, x + 1.1, z + .35), P.H(...S(1449, 897)) + hF); }
  globe(g, P.fit, (x0 + xe) / 2, 2.75, -6.7, .17, { power: 4, hang: .62 });
}
/** A closed room, nineteen feet deep, on either side of the hall. Its roof keeps the front slope of the wing and climbs on to a higher ridge; toward the park it runs seven feet past the wall, over the terrace. */
function room(P, g, stop, F, north) {
  const X = (x) => north ? N - x : x, two = (a, b) => [Math.min(X(a), X(b)), Math.max(X(a), X(b))], [r0, r1] = two(-5.1, -.02), [w0, w1] = two(-4.6, 0), ridge = -8.05, back = -12.5, yR = slope(ridge), yB = yR - PITCH * (ridge - back), under = (z) => (z > ridge ? slope(z) : yR - PITCH * (ridge - z)) - .10;
  if (north) { front(P, g, w0, w1, { slits: [[-3.43, -3.01, 1.64, 2.88], [-1.05, -.62, 1.64, 2.74]], way: [-2.66, -1.71], piers: [-4.58], X }); stop(w0, FACE - .56, w1, FACE + .1); }
  roof(g, [r0, EAVE[1], EAVE[0]], [r1, EAVE[1], EAVE[0]], [r1, yR, ridge], [r0, yR, ridge]); roof(g, [r1, yB, back], [r0, yB, back], [r0, yR, ridge], [r1, yR, ridge]); g.mat(L.TILE, over(0xf8f0ed, TILES)).rod([r0, yR + .05, ridge], [r1, yR + .05, ridge], .11, .11, 6, false);
  // the gable, set back under the edge of the tiles
  g.push().move(north ? w1 : w0 + .3, 0, 0).rotY(-PI / 2); g.mat(L.STUCCO, WALL); ext(g, [[REAR, -1.1], [FACE - .5, -1.1], [FACE - .5, under(FACE - .5)], [ridge, under(ridge)], [REAR, under(REAR)]], 0, .3); g.pop();
  g.mat(L.TIMBER, WOOD); const v = X(-5.06); g.beam([v, slope(-5.8) - .1, -5.8], [v, yR - .1, ridge], .05, .2); g.beam([v, yR - .1, ridge], [v, yB - .1, back + .02], .05, .2); if (north) g.beam([v, slope(-3.6) - .1, -3.6], [v, slope(-5.8) - .1, -5.8], .05, .2);
  g.push().move(w1, 0, REAR).rotY(PI); { // toward the park
    const m = w1 - w0, PAL = [0, WHITE, 0x4a5a44], top = under(REAR), h = F + .13, D = north ? .30 : .68, W = north ? .72 : .27; g.mat(L.STUCCO, WALL); g.quad([0, -1.1, 0], [m, -1.1, 0], [m, top, 0], [0, top, 0]); base(g, 0, -.3, m * D - .63, 0, .4, .06, 'f', -1.1); base(g, m * D + .63, -.3, m, 0, .4, .06, 'f', -1.1); /* up to the frame of the door on either side */
    g.mat(L.TIMBER, WOOD).beam([0, top - .24, .06], [m, top - .24, .06], .08, .15); for (let i = 0, k = Math.round(m / .7); i <= k; i++) { const x = lerp(.08, m - .08, i / k); g.beam([x, top - .06, -.1], [x, under(back + .06) - .02, REAR - back - .06], .08, .13); } for (const x of [.25, m / 2, m - .25]) g.beam([x, top - 1.25, .02], [x, under(REAR - 1.15) - .12, 1.15], .09, .11);
    g.mat(L.CONC, 0xd8d0c0).box(m * D - .75, -1.1, 0, m * D + .75, h, .75, 'b'); door(g, m * D, h, PAL, true, { w: 1.0, h: 2.1, transom: .34 }); win(g, m * W, 1.05, 1.15, 1.45, PAL, true, { lit: 170 });
  } g.pop(); stop(w0, REAR, w1, FACE - .5);
}

// ---- the porch at the south corner --------------------------------------------------------------------
/** Four heavy corner piers and a small hipped roof between them. The sidewalk runs through from side to side; an arch with low walls opens to the street. */
function porch(P, g, stop, H) {
  const TOP = 3.64, l = U1 - U0, d = W1 - 1.05 - FACE, m = [L.STUCCO, WALL], uc = (U0 + U1) / 2, wc = (W1 + FACE) / 2, X = (u) => u - U0;
  { const a = arch(X(-18.77), 1.64, 2.78, .32, 1.38, 22), way = [[X(-19.66), -.8], [X(-19.66), 1.64], ...a, [X(-17.87), 1.64], [X(-17.87), -.8]]; g.push().move(U0, 0, W1); slab(g, [[0, TOP], [l, TOP]], l, -.8, { t: 1.05, m, doors: [way] }); g.pop(); }
  g.mat(L.STUCCO, FOOT); for (const [a, b] of [[-20.42, -19.58], [-17.95, -17.12]]) g.box(a, 1.41, W1 - 1.12, b, 1.645, W1 + .07);
  for (const s of [0, 1]) { g.push(); s ? g.move(U1, 0, W1 - 1.05).rotY(PI / 2) : g.move(U0, 0, FACE).rotY(-PI / 2); slab(g, [[0, TOP], [d, TOP]], d, -.8, { t: 1.05, m, doors: [arch(s ? 2.02 : d - 2.02, -.8, 3.94, 2.4, 1.94, 26)] }); g.pop(); }
  for (const [a, z] of [[U0, W1 - 1.1], [U1 - 1.1, W1 - 1.1], [U0, FACE], [U1 - 1.1, FACE]]) { g.mat(...m).box(a, TOP, z, a + 1.1, 4.33, z + 1.1, 'bt'); g.mat(L.STUCCO, 0xd6b3a2).box(a - .07, 4.33, z - .07, a + 1.17, 4.53, z + 1.17); }
  base(g, U0, W1 - 1.05, -19.66, W1, .52, .1, 'fklr'); base(g, -17.87, W1 - 1.05, U1, W1, .52, .1, 'fklr'); stop(U0 - .1, W1 - 1.15, -19.56, W1 + .1); stop(-17.97, W1 - 1.15, U1 + .1, W1 + .1); g.mat(...m).box(U0, -.8, FACE - .55, U0 + 1.05, TOP, FACE, 'b');
  // the roof: its eaves reach out between the piers and a little way in front of them
  const E = 3.0, C = 1.9, p = .47, y = 3.50, yc = y + p * (E - C), ya = y + p * E; for (let s = 0; s < 4; s++) {
    g.push().move(uc, 0, wc).rotY(s * PI / 2); roof(g, [-C, y, E], [C, y, E], [C, yc, C], [-C, yc, C]); g.mat(L.TILE, TILES); const v = g.vo; g.vo = (E - C) * Math.hypot(1, p); g.tri([-C, yc, C], [C, yc, C], [0, ya, 0]); g.vo = v;
    g.mat(L.TILE, over(0xf8f0ed, TILES)).rod([C, yc + .05, C], [0, ya + .06, 0], .10, .10, 6, false); g.mat(L.TIMBER, WOOD).box(-C + .04, y - .22, E - .16, C - .04, y - .09, E - .08); for (const e of [-1, 1]) g.beam([e * (C - .02), y - .1, E - .02], [e * (C - .02), yc - .1, C], .05, .13); g.pop();
  }
  g.mat(L.VGROOVE, 0x9a8468); g.ao = .75; g.quad([U0 + 1, 3.60, FACE], [U1 - 1, 3.60, FACE], [U1 - 1, 3.60, W1 - 1], [U0 + 1, 3.60, W1 - 1]); g.ao = 1; globe(g, P.fit, uc, 2.72, wc, .2, { power: 4, hang: .42 });
  // a square block high on either pier, with a bulb below it
  for (const x of [-16.70, -20.80]) { g.mat(L.STUCCO, CAP).cbox(x, 4.07, W1 + .05, .17, .18, .12, ''); g.mat(L.CAST, 0x2c2a26).rod([x, 4.07, W1 + .07], [x, 3.97, W1 + .07], .016, .024, 6); P.fit.bulbs.add(...g.world([x, 3.93, W1 + .07]), [1, .70, .36], .95, .2, 0); }
  // cement in the way through to the street
  g.mat(L.CONC, 0xe2d9ca); const z0 = -1.32, z1 = .02; g.quad([-19.6, H(-19.6, z1) + .02, z1], [-17.93, H(-17.93, z1) + .02, z1], [-17.93, H(-17.93, z0) + .02, z0], [-19.6, H(-19.6, z0) + .02, z0]);
}

// ---- along the curb -------------------------------------------------------------------------------------
/** A leaf of the letter box or the scale: an arched plate, w wide, from y0 to the top of its round head. */
const plate = (w, y0, y1, n = 10) => { const r = w / 2, p = [[0, y0], [r, y0]]; for (let i = 0; i <= n; i++) { const a = PI * i / n; p.push([Math.cos(a) * r, y1 - r + Math.sin(a) * r]); } p.push([-r, y0]); return p; };
/** What stood on the strip of bare earth in 1912: the letter box, a street tree in its guard, a steel trolley pole with a small roofed box round it, a thick wooden pole; and by the gate a penny scale and a rain pipe. */
function curbside(P, g, y0, H, stop) {
  const o = atGate(0, 0), n = atGate(1, 0), ry = Math.atan2(-(n[1] - o[1]), n[0] - o[0]); g.at(o[0], y0, o[1], ry, g => {
    // the letter box: a round-headed door with its flap toward those who come up the street, a deeper box with a hood behind it, all bolted to a stake
    { const z = -.23, y = H(-1.82, z), X = -1.82; g.mat(L.TIMBER, 0x6e6252).box(X - .03, y - .3, z + .17, X + .06, y + 1.44, z + .25); g.push().move(X, y, z).rotY(-PI / 2); const G = 0x5c6660; g.mat(L.PAINT, G, 170); ext(g, plate(.32, 1.01, 1.56), -.05, .10); ext(g, [[-.12, .98], [.13, .98], [.13, 1.48], [-.20, 1.60], [-.20, 1.02]], -.34, -.05); g.mat(L.PAINT, 0x4c5550, 170).box(-.24, 1.585, -.36, .02, 1.61, -.03); g.mat(L.PAINT, 0x68726c, 170); ext(g, plate(.26, 1.06, 1.52), .10, .112); g.mat(L.PAINT, 0xcfcabb, 160).box(-.15, 1.285, .10, .15, 1.305, .125); g.mat(L.STEEL, 0x3a3833).box(-.02, 1.27, .10, .03, 1.31, .15); g.mat(L.STEEL, 0xd8d2c2).box(-.02, 1.12, .112, .02, 1.17, .118); g.pop(); P.ringSolid(...atGate(X, z), .24, 8); }
    // the penny scale at the side of the second post: a crest with its lettering, the dial, a slender column on a sloping foot
    { const X = 8.52, z = -.42, y = H(X, z) + .016, W = 0xeeeae0; g.push().move(X, y, z).rotY(-PI / 2); g.mat(L.ENAMEL, W, 210); ext(g, [[-.24, 0], [.24, 0], [.24, .07], [-.24, .07]], -.26, .30); ext(g, [[-.13, .07], [.13, .07], [.07, .20], [-.07, .20]], -.14, .02); g.mat(L.ENAMEL, 0xb8b6ae, 200).rod([0, .2, -.06], [0, 1.36, -.06], .062, .046, 12); g.mat(L.ENAMEL, W, 210).cbox(0, 1.36, -.06, .19, .15, .17); g.push().move(0, 1.72, -.06).rotX(PI / 2); g.lathe([[0, -.08], [.20, -.08], [.215, -.05], [.215, .05], [.20, .08], [.172, .08], [.165, .06], [0, .06]], 28); g.mat(L.ENAMEL, 0x8c8a80, 200).lathe([[.15, .062], [.10, .064]], 28); g.mat(L.ENAMEL, 0xe2ded2, 200).lathe([[.10, .066], [0, .066]], 28); g.pop();
      g.mat(L.STEEL, 0x1e1c1a).beam([0, 1.72, .008], [.03, 1.85, .008], .012, .004, [0, 0, 1]); g.mat(L.ENAMEL, W, 210); ext(g, [[0, 1.86], [.21, 1.86], [.235, 1.93], [.205, 1.99], [.215, 2.04], [.12, 2.07], [.045, 2.11], [0, 2.17], [-.045, 2.11], [-.12, 2.07], [-.215, 2.04], [-.205, 1.99], [-.235, 1.93], [-.21, 1.86]], -.075, .0); sign(P, g, 'YOUR CORRECT\nWEIGHT 1¢', -.18, 1.895, .36, .15, .004, { fg: '#2a2622', lines: 2, k: .9, px: 40 }); g.pop(); stop(X - .32, z - .28, X + .3, z + .28); }
    // the rain pipe from the end of the eaves
    g.mat(L.CAST, 0x57504a).rod([.46, H(.46, .26) - .1, .26], [.46, 3.62, .26], .048, .048, 9, false); g.rod([.46, 3.60, .26], [.96, 3.78, .74], .048, .048, 8, false); g.mat(L.CAST, 0x4c4641); for (const y of [1.3, 2.7]) g.cbox(.46, y, .22, .15, .05, .16);
    // the tree in its guard
    { const x = -4.18, z = -.42, y = H(x, z), p = atGate(x, z); P.plant('avenue', p[0], p[1], 1, undefined, undefined, 1.571); guard(g, x, y, z); }
    // a box with a hipped lid about the trolley pole, what for I do not know
    { const x = -8.6, z = -.24, y = H(x, z); g.push().move(x, y, z); g.mat(L.PLANK, 0x7d7566).box(-.175, .89, -.175, .175, 1.72, .175); g.mat(L.PLANK, 0x6a6356); for (let s = 0; s < 4; s++) { g.push().rotY(s * PI / 2); g.tri([-.24, 1.72, .24], [.24, 1.72, .24], [0, 1.96, 0]); g.pop(); } g.quad([-.24, 1.72, -.24], [.24, 1.72, -.24], [.24, 1.72, .24], [-.24, 1.72, .24]); g.pop(); P.ringSolid(...atGate(x, z), .24, 8); }
    // wooden poles: a thick one with two crossarms by the porch, and north of the gate a pair joined at the top
    const arms = (x, y, z, w, n) => { g.mat(L.TIMBER, 0x8f8474).beam([x, y, z - w], [x, y, z + w], .09, .12); g.mat(L.PAINT, 0x5f8a7a, 220); for (let i = 0; i < n; i++) { const q = lerp(-w + .1, w - .1, i / (n - 1)); if (Math.abs(q) > .14) g.cbox(x, y + .06, z + q, .055, .12, .055, 'b'); } }, wood = (x, z, h, r0, r1, dx = 0) => { const y = H(x, z); g.mat(L.TIMBER, 0x968b7b).rod([x, y - .5, z], [x + dx, y + h, z], r0, r1, 10); P.ringSolid(...atGate(x, z), r0 + .05, 8); return y; };
    { const y = wood(-13.0, -.7, 9.6, .19, .125, .16); for (const h of [8.75, 9.3]) arms(-12.85, y + h, -.7, 1.15, 6); }
    { const x = 31.15, X = 32.45, z = -.4, y = wood(x, z, 9.35, .16, .115); wood(X, z, 9.35, .16, .115); g.mat(L.TIMBER, 0x8f8474); g.box(x - .3, y + 9.15, z - .16, X + .3, y + 9.32, z + .16); for (let i = 0; i < 6; i++) { const a = y + 1.6 + i * 1.25; g.beam([x, a, z + .15], [X, a + 1.0, z + .15], .03, .09, [0, 0, 1]); } const m = (x + X) / 2; for (const s of [-1, 1]) { g.beam([m, y + 10.7, z + s * .05], [m + s * .55, y + 9.3, z + s * .05], .07, .09); } g.rod([m, y + 9.3, z], [m, y + 10.85, z], .10, .085, 8); arms(m, y + 9.85, z, 1.5, 10); arms(m, y + 10.55, z, 1.5, 10); }
    // the cable from pole to pole that crosses the sky of the photograph, and the wire that brings the current for the name down to the north wall
    const W = (x, y, z) => g.world([x, y, z]), wire = (a, b, sag, r) => P.fit.wires.span(W(...a), W(...b), sag, r, STEELC, 12), t = [-8.6, H(-8.6, -.24) + 9.85, -.24]; for (const e of [-.03, .03]) { wire([-12.86, H(-13, -.7) + 9.36, -.62], [t[0], t[1], t[2] + e], .06, .008); wire([t[0], t[1], t[2] + e], [31.8, H(31.8, -.4) + 9.95, -.32 + e], .42, .009); } wire(t, [N - .4, 6.36, -.3], .5, .006);
  });
}
