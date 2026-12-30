// The station of L.A. Thompson's Scenic Railway on 56th Street, after two old postcards and the survey of 1911.
// The cards show it from the north and from the north-east. Both cameras were worked out from the surveyed plan,
// and they agree on the heights to a few inches: parapet line 28 feet up, as the survey says, tower tops 62 feet.
// Not on any picture I know: the street side, the west end and the inside. They are built to match, as a guess.
import { L } from './mat.js';
import { S, edge, plain, slab, arch, tiles, sweepRoof, globe, railing, bench, sittable } from './kit.js';
import { bulbs, litWord, sign, flag } from './park1.js';
import { lerp, TAU, offsetPoly } from './util.js';
const PI = Math.PI, ST = 0xe8dcc2, ST2 = 0xf4ebd8, LINE = 0x9a8c78, WOOD = 0x4a3628, RED = 0x552c24, SLAT = 0xe8deb8, GLASS = 0x5a6e70;
// The plan: x runs east along 56th Street and z south towards it, from the middle of the hall. Heights count from the arcade floor.
const EAST = [[8.65, -9.45], [12.07, -8.1], [14.69, -5.5], [16.1, -2.1], [16.1, 2.4], [14.69, 5.85], [12.07, 8.6], [8.3, 10.4]];
const WEST = [[-9.7, -9.87], [-13.23, -8.61], [-17.48, -3.43], [-17.46, 4.02], [-13.73, 8.78], [-9.76, 9.97]];
const NORTH = -9.87, SOUTH = 13.3, FRONT = -13.1, ROOF = 8.5, LEDGE = 4.6, SILL = 9.35;
const TOWERS = { NW: [-9.7, -12.77, -6.05, -9.85], NE: [5.35, -12.2, 8.65, -9.3], SW: [-9.76, 9.97, -6.07, SOUTH], SE: [4.6, 10.4, 8.3, SOUTH] };
/** The curved arcade: part of a circle from tower to tower, eight piers, three small beam ends between each pair. */
const HUB = [5.8, .4], R = 13, A0 = Math.atan2(-12.6, 2.82), A1 = Math.acos(2.5 / R), ARC = (A1 - A0) * R, STEP = (ARC - 1.9) / 28;
const JOINTS = [0, ...Array.from({ length: 29 }, (_, k) => .95 + k * STEP), ARC], onArc = (s, r = R) => { const a = A0 + s / R; return [HUB[0] + Math.cos(a) * r, HUB[1] + Math.sin(a) * r]; };
const circle = (x, y, r, n = 20) => Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * TAU) * r, y + Math.sin(i / n * TAU) * r]), rect = (x0, y0, x1, y1) => [[x0, y0], [x0, y1], [x1, y1], [x1, y0]];

/** A round window in its white ring. The hole in the wall is cut by the caller. */
function port(g, x, y, r) {
  g.mat(L.WINDOW, GLASS); g.glow = 210; g.seed = 60; for (const s of [1, -1]) g.quad([x - s * r, y - r, -.2 + s * .01], [x + s * r, y - r, -.2 + s * .01], [x + s * r, y + r, -.2 + s * .01], [x - s * r, y + r, -.2 + s * .01], [.36, .1, .64, .5]);
  const a = circle(x, y, r - .01, 24), b = circle(x, y, r + .17, 24); g.mat(L.STUCCO, 0xfbf5e8); a.forEach((p, i) => { const j = (i + 1) % 24, q = a[j], c = b[j], d = b[i]; g.quad([...p, .04], [...d, .04], [...c, .04], [...q, .04]); g.quad([...d, .04], [...d, 0], [...c, 0], [...c, .04]); });
  g.mat(L.PAINT, 0x35443f); g.box(x - .02, y - r, -.2, x + .02, y + r, -.16); g.box(x - r, y - .02, -.2, x + r, y + .02, -.16);
}
/** Thin lines drawn round the walls at the height of the roof and under the tiles. */
const lines = (g, a, b, o = 0) => { g.mat(L.STUCCO, LINE); g.box(a, 8.52, o, b, 8.58, o + .05, 'k'); g.mat(L.STUCCO, ST2).box(a - .015, 9.24, o, b + .015, SILL, o + .08, 'k'); };
/** One side of the hall's angular ends above the arcade: a round window between two piers, and a tiled coping. */
function bay(g, A, B, y0, window = true) {
  edge(g, A, B, 0, l => {
    slab(g, [[0, SILL], [l, SILL]], l, y0, { t: .35, m: [L.STUCCO, ST], holes: window ? [circle(l / 2, 7.35, .64)] : [], aoB: .5 }); if (window) port(g, l / 2, 7.35, .64); lines(g, 0, l);
    for (const [a, b] of [[-.02, .46], [l - .46, l + .02]]) { g.mat(L.STUCCO, ST2).box(a, y0, 0, b, SILL, .11, 'k'); g.box(a, SILL - .1, -.48, b, 10.5, .11, 'b'); g.mat(L.STUCCO, 0xfbf5e8).box(a - .06, 10.5, -.55, b + .06, 10.62, .18); lines(g, a, b, .11); }
    const p = .46, q = l - .46; tiles(g, [p, SILL, .2], [q, SILL, .2], [q, 9.86, -.18], [p, 9.86, -.18]); g.mat(L.TILE, 0xffffff).quad([q, SILL, -.56], [p, SILL, -.56], [p, 9.86, -.18], [q, 9.86, -.18]); g.mat(L.STUCCO, ST).quad([p, SILL, .2], [p, SILL, -.56], [q, SILL, -.56], [q, SILL, .2]);
  });
}
/** Upright slats in a frame, as over the doors and in the gates. */
function slats(g, x0, y0, x1, y1, z, sp = .11) { g.mat(L.PAINT, SLAT); g.box(x0, y1 - .06, z, x1, y1, z + .05); g.box(x0, y0, z, x1, y0 + .06, z + .05); const n = Math.round((x1 - x0) / sp); for (let i = 0; i <= n; i++) { const x = lerp(x0 + .025, x1 - .025, i / n); g.box(x - .022, y0 + .06, z + .008, x + .022, y1 - .06, z + .04, 'tb'); } }
/** The wall at the back of the arcade: dark red boards, and either glazed doors under a slatted light or an open way through. */
function back(P, g, A, B, open) {
  edge(g, A, B, 0, l => {
    const w = Math.min(2.7, l - 1.1), a = (l - w) / 2, b = a + w, h = 2.72, D = .7; g.ao = .85; g.mat(L.VGROOVE, RED); g.quad([0, -.4, 0], [a, -.4, 0], [a, 3.2, 0], [0, 3.2, 0]); g.quad([b, -.4, 0], [l, -.4, 0], [l, 3.2, 0], [b, 3.2, 0]); g.quad([a, h, 0], [b, h, 0], [b, 3.2, 0], [a, 3.2, 0]);
    g.mat(L.PAINT, 0x43201a); for (const x of [a, b]) g.box(x - .07, -.4, -.12, x + .07, h + .07, .06); g.box(a - .07, h - .07, -.12, b + .07, h + .08, .07); g.box(0, 0, 0, a, .16, .04, 'k'); g.box(b, 0, 0, l, .16, .04, 'k');
    if (open) { g.mat(L.CLOTH, 0x141516).quad([a, -.4, -D], [b, -.4, -D], [b, h, -D], [a, h, -D]); g.quad([a, -.4, 0], [a, -.4, -D], [a, h, -D], [a, h, 0]); g.quad([b, -.4, -D], [b, -.4, 0], [b, h, 0], [b, h, -D]); g.quad([a, h, 0], [a, h, -D], [b, h, -D], [b, h, 0]); slats(g, a + .07, 1.86, b - .07, 2.3, -.1); slats(g, a + .07, .06, a + .07 + w * .42, .98, -.1); slats(g, b - .07 - w * .42, .06, b - .07, .98, -.1); }
    else {
      slats(g, a + .07, 2.12, b - .07, h - .07, -.08); const m = (a + b) / 2; g.mat(L.PAINT, 0x2c3a38); for (const [p, q] of [[a + .07, m - .01], [m + .01, b - .07]]) { g.box(p, 0, -.1, q, 2.1, -.04); g.mat(L.WINDOW, GLASS); g.glow = 150; g.seed = 120; g.quad([p + .12, .78, -.034], [q - .12, .78, -.034], [q - .12, 1.98, -.034], [p + .12, 1.98, -.034], [.36, .1, .64, .5]); g.mat(L.PAINT, 0x36464a).box(p + .12, .14, -.04, q - .12, .66, -.025, 'k'); g.mat(L.PAINT, 0x2c3a38); }
      for (const [p, t] of [[(a + m) / 2, 'WAITING'], [(m + b) / 2, 'ROOM']]) sign(P, g, t, p - .24, 1.66, .48, .2, -.02, { bg: '#efe8d6', fg: '#2c2a26', border: '#8a8272' });
    } g.ao = 1;
  });
}
/** The dark timber ends that stick out of the plaster over the openings. */
const beamEnd = (g, x, z, big) => { g.mat(L.TIMBER, WOOD); big ? g.box(x - .16, 3.0, z - .02, x + .16, 3.38, z + .3, 'k') : g.box(x - .08, 3.05, z - .02, x + .08, 3.25, z + .24, 'k'); };
/** A square plastered pier with a curved timber brace on either side. */
function pier(g, x, z, sides = [-1, 1]) {
  g.mat(L.STUCCO, ST2).box(x - .23, -.6, z - .23, x + .23, 2.95, z + .23, 'tb'); g.mat(L.STUCCO, ST).box(x - .27, -.6, z - .27, x + .27, .2, z + .27, 'b'); g.mat(L.TIMBER, WOOD);
  for (const s of sides) { let p = null; for (let i = 0; i <= 5; i++) { const t = i / 5 * PI / 2, q = [x + s * (.2 + .85 * (1 - Math.cos(t))), 2.02 + .9 * Math.sin(t), z]; if (p) g.beam(p, q, .1, .13, [0, 0, 1], false); p = q; } }
}
function arcade(P, g, y) {
  const out = JOINTS.map(s => onArc(s)), ring = [...out, ...EAST.slice().reverse()], turn = s => PI / 2 - A0 - s / R;
  for (let i = 0; i < JOINTS.length - 1; i++) edge(g, out[i + 1], out[i], 0, l => {
    g.mat(L.STUCCO, ST); plain(g, l, 2.93, LEDGE - .15); g.ao = .7; g.quad([0, 2.93, -.35], [l, 2.93, -.35], [l, 2.93, 0], [0, 2.93, 0]); g.quad([l, 2.93, -.35], [0, 2.93, -.35], [0, 3.2, -.35], [l, 3.2, -.35]); g.ao = 1;
    g.mat(L.STUCCO, ST2).box(-.01, LEDGE - .17, -.3, l + .01, LEDGE, .09, 'k'); g.mat(L.STUCCO, LINE).box(0, LEDGE - .2, 0, l, LEDGE - .17, .05, 'k');
  });
  g.mat(L.TARROOF, 0xcfc4ae).prism(ring, LEDGE - .3, LEDGE - .06, { sides: false }); g.ao = .62; g.mat(L.VGROOVE, 0xd8c8a4).prism(ring, 3.18, 3.24, { sides: false, top: false, bottom: true }); g.ao = 1; g.mat(L.CONC, 0xe6ded0).prism(ring, -.7, .06);
  const w = q => P.wxz(g, ...q); for (let i = 0; i < JOINTS.length - 1; i++) { const m = s => onArc(s, 10.1); P.walk([w(out[i]), w(out[i + 1]), w(m(JOINTS[i + 1])), w(m(JOINTS[i]))], y + .06); }
  for (let k = 0; k < 29; k++) {
    const s = JOINTS[k + 1], p = onArc(s), big = k % 4 === 0; g.at(p[0], 0, p[1], turn(s), g => {
      beamEnd(g, 0, 0, big); if (big) { pier(g, 0, -.2); g.beam([0, 3.06, -.4], [0, 3.06, -3.2], .2, .24); P.solid([[-.27, -.47], [.27, -.47], [.27, .07], [-.27, .07]].map(w)); } else g.beam([0, 3.12, -.34], [0, 3.12, -3.4], .1, .14);
      if (k % 4 === 2) globe(g, P.fit, 0, 2.42, -1.25, .15, { power: 4, hang: .42 });
      if (big && k > 0 && k < 28) for (const e of k % 8 ? [-1] : [-1, 1]) { const q = [e * .62, -.62]; g.mat(L.PAINT, 0x5e3428).box(q[0] - .2, .06, q[1] - .2, q[0] + .2, .5, q[1] + .2, 'b'); g.mat(L.SOIL, 0xffffff).quad([q[0] - .17, .47, q[1] + .17], [q[0] + .17, .47, q[1] + .17], [q[0] + .17, .47, q[1] - .17], [q[0] - .17, .47, q[1] - .17]); const [X, Z] = w(q); P.plant('kentia', X, Z, 1, y + .46); P.solid([[q[0] - .22, q[1] - .22], [q[0] + .22, q[1] - .22], [q[0] + .22, q[1] + .22], [q[0] - .22, q[1] + .22]].map(w)); }
    });
  }
  EAST.slice(0, -1).forEach((p, i) => { back(P, g, EAST[i + 1], p, i % 2 === 0); bay(g, EAST[i + 1], p, LEDGE - .2); });
  // benches against the corners of the wall, for those who wait and those who only watch
  for (const [i, n] of [[2, 2], [3, 1], [5, 2]]) { const c = EAST[i], a = Math.atan2(c[1] - HUB[1], c[0] - HUB[0]), q = [c[0] + Math.cos(a) * .42, c[1] + Math.sin(a) * .42], ry = PI / 2 - a; g.at(q[0], .06, q[1], ry, g => { bench(g, 0, 0, 0, 0, 1.5, 0x6a4a34); sittable(P.solid([[-.75, -.34], [.75, -.34], [.75, .26], [-.75, .26]].map(w)), y + .06); const f = w([0, 1]), o = w([0, 0]), yaw = Math.atan2(f[0] - o[0], f[1] - o[1]); for (let k = 0; k < n; k++) { const s = w([n > 1 ? (k - .5) * .7 : .3, 0]); P.seat(s[0], y + .06, s[1], yaw); } }); }
}
/** The outline of the gable over the entrance, stepped at the sides and round in the middle. */
const gable = l => { const c = l / 2, half = [[0, 12.1], [.5, 12.07], [.95, 11.97], [1.35, 11.82], [1.75, 11.65], [2.15, 11.47], [2.57, 11.3], [2.95, 11.14], [3.31, 11.0], [3.31, 10.68], [4.05, 10.68], [4.05, 10.08], [4.72, 10.08], [4.72, 9.44], [c, 9.44]]; return [...half.slice(1).reverse().map(([d, y]) => [c - d, y]), ...half.map(([d, y]) => [c + d, y])]; };
/** The upper front wall with the gable, its three open arches and the name. */
function nameWall(P, g, A, B, y0, ports = []) {
  edge(g, A, B, 0, l => {
    const c = l / 2, top = gable(l), hole = (x, y, w, h) => arch(x, y, w, h, w / 2, 8); slab(g, top, l, y0, { t: .35, m: [L.STUCCO, ST], holes: [hole(c, 9.5, 1.07, 1.24), hole(c - 1.8, 9.57, .8, .5), hole(c + 1.8, 9.57, .8, .5), ...ports.map(([x, y]) => circle(x, y, .64))] }); ports.forEach(([x, y]) => port(g, x, y, .64));
    g.mat(L.STUCCO, 0xfbf5e8); for (let i = 0; i < top.length - 1; i++) { const a = top[i], b = top[i + 1], n = Math.hypot(b[0] - a[0], b[1] - a[1]); if (n < .02 || Math.abs(b[0] - a[0]) < .02) continue; g.push().move(a[0], a[1], 0).rotZ(Math.atan2(b[1] - a[1], b[0] - a[0])); g.box(-.02, -.02, -.41, n + .02, .07, .06); g.pop(); } g.mat(L.STUCCO, LINE).box(0, 8.55, 0, l, 8.61, .05, 'k');
    litWord(P, g, 'L.A. THOMPSON', c, 7.45, .74, .05, { center: 1, sx: 1.62, fg: '#4a4640', shade: null, pitch: .15, power: .1 }); litWord(P, g, 'SCENIC RAILWAY', c, 6.6, .52, .05, { center: 1, sx: 1.72, fg: '#4a4640', shade: null, bulbs: false, glow: .35 });
  });
}
/** The open entrance between the north towers, with the ways to and from the cars behind it. */
function entrance(P, g) {
  edge(g, [5.4, FRONT], [-6.05, FRONT], 0, l => {
    const X = [.72, 4.18, 7.64, 11.1], z = NORTH - FRONT, w = (a, b) => P.wxz(g, a, b), low = g.world([0, 0, 0])[1], fl = (x, q) => P.H(...w(x, q)) - low + .035; // it stands behind its front, so z runs from 0 to minus three metres
    g.mat(L.STUCCO, ST); plain(g, l, 2.93, LEDGE - .15); g.ao = .7; g.quad([0, 2.93, -.35], [l, 2.93, -.35], [l, 2.93, 0], [0, 2.93, 0]); g.quad([l, 2.93, -.35], [0, 2.93, -.35], [0, 3.2, -.35], [l, 3.2, -.35]); g.ao = 1; g.mat(L.STUCCO, ST2).box(-.03, LEDGE - .17, -.3, l + .03, LEDGE, .09, 'k'); g.mat(L.STUCCO, LINE).box(0, LEDGE - .2, 0, l, LEDGE - .17, .05, 'k');
    for (const [x, ry, n] of [[0, -PI / 2, .92], [l, PI / 2, .34]]) { g.push().move(x, 0, ry < 0 ? -n : 0).rotY(ry); g.mat(L.STUCCO, ST); plain(g, n, 2.93, LEDGE); g.pop(); } g.mat(L.STUCCO, ST2).box(0, -.7, -.92, .46, 2.93, 0, 'tb');
    g.mat(L.TARROOF, 0xcfc4ae).quad([0, LEDGE - .04, -.3], [l, LEDGE - .04, -.3], [l, LEDGE - .02, -z], [0, LEDGE - .02, -z]); g.ao = .62; g.mat(L.VGROOVE, 0xd8c8a4).quad([l, 3.2, -.35], [0, 3.2, -.35], [0, 3.2, -z], [l, 3.2, -z]); g.ao = 1;
    X.forEach((x, i) => { beamEnd(g, x, 0, true); if (i) pier(g, x, -.24, i === 3 ? [-1] : [-1, 1]); g.beam([x, 3.06, -.4], [x, 3.06, -z], .2, .24); if (i) P.solid([[x - .27, -.5], [x + .27, -.5], [x + .27, .03], [x - .27, .03]].map(q => w(...q))); if (i < 3) { for (const t of [1 / 3, 2 / 3]) beamEnd(g, lerp(x, X[i + 1], t), 0, false); globe(g, P.fit, (x + X[i + 1]) / 2, 2.42, -1.7, .16, { power: 5, hang: .44 }); } }); P.solid([[0, -.92], [.46, -.92], [.46, 0], [0, 0]].map(q => w(...q)));
    g.mat(L.CONC, 0xe6ded0); for (let i = 0; i < 5; i++) { const a = l * i / 5, b = l * (i + 1) / 5; g.quad([a, fl(a, .1), .1], [b, fl(b, .1), .1], [b, fl(b, -z), -z], [a, fl(a, -z), -z]); }
    // the wall at the back
    g.push().move(0, 0, -z); const D = .5, h = 2.7, doors = [[1.3, 3.7], [7.75, 10.15]]; let x = 0; g.ao = .85; for (const [p, q] of [...doors, [l, l]]) { g.mat(L.VGROOVE, RED); g.quad([x, -.7, 0], [p, -.7, 0], [p, 3.2, 0], [x, 3.2, 0]); if (q > p) { g.quad([p, h, 0], [q, h, 0], [q, 3.2, 0], [p, 3.2, 0]); g.mat(L.CLOTH, 0x100d0b).quad([p, -.7, -D], [q, -.7, -D], [q, h, -D], [p, h, -D]); g.quad([p, -.7, 0], [p, -.7, -D], [p, h, -D], [p, h, 0]); g.quad([q, -.7, -D], [q, -.7, 0], [q, h, 0], [q, h, -D]); g.quad([p, h, 0], [p, h, -D], [q, h, -D], [q, h, 0]); g.mat(L.PAINT, 0x43201a); g.box(p - .1, -.7, -.05, p + .02, h + .1, .06); g.box(q - .02, -.7, -.05, q + .1, h + .1, .06); g.box(p - .1, h - .02, -.05, q + .1, h + .12, .07); } x = q; } g.ao = 1;
    for (const [i, t] of [[0, 'TO THE CARS'], [1, 'WAY OUT']]) sign(P, g, t, doors[i][0] + .1, 2.24, 2.2, .4, -.03, { bg: '#7a2018', fg: '#f6e8c0', border: '#d8b868' }); slats(g, doors[1][0] + .02, fl(8, -z) + .02, doors[1][1] - .02, fl(8, -z) + .95, -.1);
    { const c = (doors[0][1] + doors[1][0]) / 2, f = fl(c, -z); bench(g, c, f, .5, 0, 2.2, 0x6a4a34); sittable(P.solid([[c - 1.1, .1], [c + 1.1, .1], [c + 1.1, .78], [c - 1.1, .78]].map(q => w(...q))), low + f); const o = w(c, .5), q = w(c, 1.5), yaw = Math.atan2(q[0] - o[0], q[1] - o[1]); for (const e of [-.55, .4]) { const s = w(c + e, .5); P.seat(s[0], low + f, s[1], yaw); } } g.pop();
  });
}
/** A tower: a balcony under every arch at the top, bracketed eaves, a flared tile roof and a flag. */
function tower(P, g, name) {
  const [x0, z0, x1, z1] = TOWERS[name], X = (x0 + x1) / 2, Z = (z0 + z1) / 2, north = name[0] === 'N', TOP = 15.95, FLOOR = 12.3, sides = { n: [[x1, z0], [x0, z0]], e: [[x1, z1], [x1, z0]], s: [[x0, z1], [x1, z1]], w: [[x0, z0], [x0, z1]] };
  for (const k in sides) edge(g, ...sides[k], 0, l => {
    const c = l / 2, face = k === (north ? 'n' : 's'), side = k === 'e' && x0 > 0, holes = [arch(c, FLOOR + .02, 1.22, 1.55, .61, 8)], doors = []; if (face) holes.push(rect(c - .7, LEDGE + .04, c + .7, 6.2)); if (side) holes.push(rect(l * .2, 5.17, l * .78, 6.14)); if (name === 'NW' && face) holes.push(rect(c - .84, .92, c + .84, 2.72)); if (name === 'NE' && face) doors.push(rect(.28, -1, l - .38, 3.0));
    slab(g, [[0, TOP], [l, TOP]], l, -1, { ends: false, t: .3, m: [L.STUCCO, ST], holes, doors, aoB: .6 }); lines(g, 0, l); g.mat(L.STUCCO, LINE); g.box(0, 13.86, 0, c - .61, 13.89, .02, 'k'); g.box(c + .61, 13.86, 0, l, 13.89, .02, 'k');
    // balcony
    g.mat(L.TIMBER, WOOD); g.box(c - 1.2, FLOOR - .12, 0, c + 1.2, FLOOR, .78, 'k'); g.beam([c - 1.24, FLOOR - .115, .72], [c + 1.24, FLOOR - .115, .72], .1, .2); for (const e of [-1, 1]) { const x = c + e * 1.06; g.box(x - .11, FLOOR, .56, x + .11, FLOOR + .96, .78, 'b'); g.box(x - .16, FLOOR + .96, .51, x + .16, FLOOR + 1.05, .83); g.box(x - .11, FLOOR - .56, 0, x + .11, FLOOR - .12, .3, 'k'); g.box(x - .11, FLOOR - .34, .3, x + .11, FLOOR - .12, .66, 'k'); g.beam([x, FLOOR + .86, 0], [x, FLOOR + .86, .58], .07, .09); g.beam([x, FLOOR + .12, 0], [x, FLOOR + .12, .58], .05, .06); for (const t of [.15, .35]) g.beam([x, FLOOR + .1, t], [x, FLOOR + .86, t], .035, .035); }
    g.beam([c - .98, FLOOR + .86, .67], [c + .98, FLOOR + .86, .67], .08, .1); g.beam([c - .98, FLOOR + .12, .67], [c + .98, FLOOR + .12, .67], .06, .06); for (let i = 1; i < 10; i++) { const x = c - .98 + i * .196; g.beam([x, FLOOR + .12, .67], [x, FLOOR + .84, .67], .04, .04); }
    // eaves: a bracket in the middle and one near each corner
    for (const x of [.16, c, l - .16]) { g.box(x - .1, TOP - .62, 0, x + .1, TOP - .02, .16, 'k'); g.beam([x, TOP - .5, .1], [x, TOP - .06, .74], .12, .14); } g.mat(L.PAINT, 0x5a3426).box(-.9, TOP - .08, .02, l + .9, TOP, .9, 'k');
    if (face) { // window under a small tiled hood
      g.mat(L.CLOTH, 0x1a1c1e).quad([c - .75, LEDGE, -.29], [c + .75, LEDGE, -.29], [c + .75, 6.22, -.29], [c - .75, 6.22, -.29]); g.mat(L.TIMBER, WOOD); for (const e of [-1, 1]) { const x = c + e * .98; g.box(x - .08, 5.45, 0, x + .08, 6.3, .12, 'k'); g.beam([x, 5.6, .08], [x, 6.22, .62], .1, .12); g.beam([x, 6.24, 0], [x, 6.24, .72], .1, .1); } g.mat(L.PAINT, 0x7a3a2c).box(c - 1.22, 6.2, .74, c + 1.22, 6.31, .835); tiles(g, [c - 1.2, 6.3, .82], [c + 1.2, 6.3, .82], [c + 1.2, 6.78, 0], [c - 1.2, 6.78, 0]); for (const s of [-1, 1]) { const x = c + s * 1.2, a = [x, 6.24, .78], b = [x, 6.24, 0], t = [x, 6.76, 0]; g.mat(L.STUCCO, ST2); s > 0 ? g.tri(a, b, t) : g.tri(b, a, t); }
    }
    if (side) g.mat(L.CLOTH, 0x1a1c1e).quad([l * .2 - .05, 5.1, -.29], [l * .78 + .05, 5.1, -.29], [l * .78 + .05, 6.2, -.29], [l * .2 - .05, 6.2, -.29]);
    if (name === 'NW' && face) { // the ticket window, with somebody behind it
      g.mat(L.PLANK, 0x8a5a3a).box(c - .95, .86, -.5, c + .95, .93, .22); g.mat(L.PAINT, 0x43201a); g.box(c - .9, .9, -.02, c - .8, 2.76, .06); g.box(c + .8, .9, -.02, c + .9, 2.76, .06); g.box(c - .9, 2.68, -.02, c + .9, 2.78, .07); g.mat(L.VGROOVE, 0x8a6a4c); g.ao = .6; g.quad([-c + l * .5 + .32, -.6, -1.5], [l - .32, -.6, -1.5], [l - .32, 2.9, -1.5], [.32, 2.9, -1.5]); g.quad([.32, -.6, -.3], [.32, -.6, -1.5], [.32, 2.9, -1.5], [.32, 2.9, -.3]); g.quad([l - .32, -.6, -1.5], [l - .32, -.6, -.3], [l - .32, 2.9, -.3], [l - .32, 2.9, -1.5]); g.quad([.32, 2.9, -.3], [.32, 2.9, -1.5], [l - .32, 2.9, -1.5], [l - .32, 2.9, -.3]); g.quad([.32, 0, -.3], [l - .32, 0, -.3], [l - .32, 0, -1.5], [.32, 0, -1.5]); g.ao = 1; globe(g, P.fit, c + .45, 2.3, -.9, .1, { power: 3, hang: .32 }); sign(P, g, 'TICKETS  10 CTS.', c - .78, 2.36, 1.56, .3, .02, { bg: '#f0e2c0', fg: '#2e3a34', border: '#2e3a34', two: 1 }); P.seller(g, c - .2, 0, -.8, '');
    }
    if (name === 'NE' && face) { const a = .28, b = l - .38, D = 1.6; g.mat(L.CLOTH, 0x16130f).quad([a, -1, -D], [b, -1, -D], [b, 3, -D], [a, 3, -D]); g.mat(L.STUCCO, 0xb8a88c); g.ao = .6; g.quad([a, -1, -.3], [a, -1, -D], [a, 3, -D], [a, 3, -.3]); g.quad([b, -1, -D], [b, -1, -.3], [b, 3, -.3], [b, 3, -D]); g.quad([a, 3, -.3], [a, 3, -D], [b, 3, -D], [b, 3, -.3]); g.ao = 1; g.mat(L.CONC, 0xd8d0c0).box(a, -1, -D, b, .1, .02, 'b'); slats(g, a + .02, .16, b - .02, 1.16, -.16); }
  });
  const p = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], tip = [X, Z]; g.mat(L.PLANK, 0x7a6248).prism(p, FLOOR - .1, FLOOR - .02, { sides: false }); g.mat(L.VGROOVE, 0xc8b890); g.ao = .6; g.prism(p, TOP - .1, TOP, { sides: false, top: false, bottom: true }); g.ao = 1; g.mat(L.PAINT, 0xffe0a0); g.glow = 200; g.sphere(X, 14.6, Z, .2, 8, 6);
  const eave = offsetPoly(p, .95), roof = sweepRoof(g, eave, [tip, tip, tip, tip], TOP + .02, 19.05, { lay: L.TILE, col: 0xfcf9f7, pow: 1.75, steps: 9, rib: 0xede2e1, ribLay: L.TILE, ribR: .07, corners: 1, flip: .1, under: 0x6a4030 }); for (let i = 0; i < 4; i++) { const a = roof(i, 0), b = roof(i + 1, 0), n = [(a[0] + b[0]) / 2 - X, (a[2] + b[2]) / 2 - Z], k = .07 / Math.hypot(...n); bulbs(P, g, [a[0] + n[0] * k, a[1] + .02, a[2] + n[1] * k], [b[0] + n[0] * k, b[1] + .02, b[2] + n[1] * k], .92, { size: 1.5, power: .3 }); }
  g.push().move(X, 18.95, Z).mat(L.PAINT, 0x9a4634).lathe([[.17, 0], [.2, .12], [.09, .26], [.13, .38], [.04, .52]], 10).pop(); const t = g.world([X, 19.3, Z]); flag(P, t[0], t[1], t[2], 5.5, 2.1, 'us');
}
/** The west end, where four tracks run in and out: the upper wall rests on posts set between them. */
function mouth(P, g) {
  const Y = 6.3; WEST.slice(0, -1).forEach((A, i) => { const B = WEST[i + 1], open = i > 0 && i < 4; bay(g, A, B, open ? Y : -1, i !== 2); if (open) edge(g, A, B, 0, l => { g.mat(L.TIMBER, 0x5a4636).box(-.05, Y - .34 - i % 2 * .012, -.4, l + .05, Y, .05); }); });
  g.mat(L.TIMBER, 0x5a4636); for (const [x, z] of [[-13.23, -8.55], [-16.0, -5.4], [-17.45, -1.4], [-17.45, 2.95], [-15.4, 6.5], [-13.7, 8.7]]) g.box(x - .14, -1, z - .14, x + .14, Y - .3, z + .14, 'tb');
}
/** What one sees from the cars: boarded walls, the platform between the upper tracks, lamps on posts. */
function inside(P, g) {
  g.mat(L.PLANK, 0x6a5a48); g.ao = .6; const lining = (A, B, y1) => edge(g, B, A, 0, l => { g.push().move(0, 0, .42); g.quad([-.45, -1, 0], [l + .45, -1, 0], [l + .45, y1, 0], [-.45, y1, 0]); g.pop(); }); /* a little longer than the wall, so that no daylight shows at the corners */ EAST.slice(0, -1).forEach((p, i) => lining(EAST[i + 1], p, LEDGE)); lining([8.6, NORTH], [-9.7, NORTH], ROOF); g.ao = 1;
  const hall = [...EAST, [TOWERS.SE[0], 10.4], [TOWERS.SE[0], SOUTH - .1], [TOWERS.SW[2], SOUTH - .1], [TOWERS.SW[2], 9.97], ...WEST.slice().reverse()]; g.mat(L.TARROOF, 0xc8bca6).prism(hall, ROOF - .1, ROOF, { sides: false }); g.mat(L.PLANK, 0x5c4c3c); g.ao = .55; g.prism(hall, ROOF - .22, ROOF - .1, { sides: false, top: false, bottom: true }); g.ao = 1;
  // the platforms, on the levels the railway counts from its own datum
  g.push().move(0, P.scenic.y - g.world([0, 0, 0])[1], 0); g.mat(L.PLANK, 0xb09474).box(-6.8, 3.1, -1.4, 5.2, 3.93, 3.74); g.prism([[-14.6, -5], [-14.6, -6.6], [-13, -8.2], [-9.6, -9.4], [8.5, -9.1], [11.8, -7.7], [14, -5.5], [13.9, -5]], 3.1, 3.4, { bottom: true }); g.prism([[13.6, 6.4], [11.8, 8.2], [8, 10], [4.5, 10.2], [4.5, 13], [-6, 13], [-6, 9.7], [-9.7, 9.7], [-13.5, 8.4], [-14.6, 7], [-14.6, 6.4]], 3.1, 3.4, { bottom: true });
  g.mat(L.CLOTH, 0x3a2e26); for (const [z, a, b] of [[-5.0, -14.6, -2.7], [-5.0, .9, 9], [-1.4, -6.8, -2.4], [-1.4, 1.1, 9], [3.1, -14.6, 9], [6.4, -14.6, 9]]) { /* the lower track turns round beneath the platforms, through two gaps */ g.quad([a, 0, z + .01], [b, 0, z + .01], [b, 3.1, z + .01], [a, 3.1, z + .01]); g.quad([b, 0, z - .01], [a, 0, z - .01], [a, 3.1, z - .01], [b, 3.1, z - .01]); }
  railing(g, [[-6.7, 3.5, 3.93], [-6.7, -1.3, 3.93], [5, -1.3, 3.93]], null, .9, { col: 0xf0e8d8, sp: 2 }); for (let i = 0; i < 6; i++) { const x = lerp(-13, 12, i / 5); for (const z of [-6.5, .8, 7.6]) { g.mat(L.TIMBER, 0x8a7258).cbox(x, 0, z < 0 ? -5.35 : z > 2 ? z : i ? -.75 : 2.6, .24, 8.3, .24, 'bt'); /* beside the tracks, not on them */ globe(g, P.fit, x + 1.5, 5.4, z, .16, { power: 5, hang: 2.6 }); } }
  bench(g, -4.9, 3.93, -.95, 0, 2.4, 0x7a5a40); bench(g, .4, 3.93, -.95, 0, 2.4, 0x7a5a40); g.pop();
}
export function scenicStation(P) {
  const g = P.g('scenic'), th = 12 * PI / 180, C = S(1095, 1445), y = P.H(...C) + .1, base = y + .15; P.scenic = { C, th, y };
  g.at(C[0], base, C[1], -th, g => {
    const w = q => P.wxz(g, ...q); arcade(P, g, base); entrance(P, g); nameWall(P, g, [5.35, NORTH], [-6.05, NORTH], LEDGE - .2); mouth(P, g); inside(P, g); for (const k in TOWERS) tower(P, g, k);
    // the side on 56th Street, on the street line between the two south towers
    nameWall(P, g, [TOWERS.SW[2], SOUTH], [TOWERS.SE[0], SOUTH], -1, [[2.0, 4.1], [5.33, 4.1], [8.67, 4.1]]); g.mat(L.STUCCO, ST2).box(TOWERS.SW[0], -1, SOUTH, TOWERS.SE[2], .35, SOUTH + .06, 'kb');
    P.scenic.front = [w([TOWERS.SW[0], SOUTH]), w([TOWERS.SE[2], SOUTH])]; // the park's fence stops at these two corners
    P.solid([[-9.7, -12.77], [-6.05, -12.77], [-6.05, NORTH], [5.35, NORTH], [5.35, -12.2], [8.65, -12.2], ...EAST, [8.3, SOUTH], [-9.76, SOUTH], ...WEST.slice(1).reverse(), [-9.7, NORTH]].map(w));
  }); P.place('scenic', 'L.A. Thompson Scenic Railway', S(1112, 1362), 2);
}
