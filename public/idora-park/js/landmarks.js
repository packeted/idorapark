// Buildings outside the park that a photograph or a note on the survey describes well enough to model by hand:
// the corner drugstore across Telegraph, the Key Route stops, the telephone substation, the ball park and the lake.
import { L } from './mat.js';
import { win, door, frame } from './houses.js';
import { slab, arch, tiles, hipTiles, boardFence, bench } from './kit.js';
import { waterPoly } from './rides1.js';
import { bungalow, cottage } from './bungalow.js';
import { chapel } from './chapel.js';
import { church } from './church.js';
import { farmhouse, slabHouse, platform, autoHouse, cowShed } from './farm.js';
import { washington } from './school.js';
import { lerp, RNG } from './util.js';
import { stores, SHOPS, apron } from './stores.js';
import { glasshouse } from './yards.js';
import { coalyard, hayRange } from './coalyard.js';
import { vacant, grace, emmanuel, friends, peralta } from './parish.js';
const PI = Math.PI;
/** Walk an outline clockwise from above, with the wall plane at z=0 and the outside toward +z. */
const sides = (g, p, fn) => { for (let i = 0; i < p.length - 1; i++) { const a = p[i], b = p[i + 1]; g.push().move(a[0], 0, a[1]).rotY(-Math.atan2(b[1] - a[1], b[0] - a[0])); fn(Math.hypot(b[0] - a[0], b[1] - a[1]), i); g.pop(); } };
const wall = (g, lay, col, l, y0, y1) => g.mat(lay, col).quad([0, y0, 0], [l, y0, 0], [l, y1, 0], [0, y1, 0]);
const flat = (g, x0, z0, x1, z1, y) => g.mat(L.TARROOF, 0xffffff).quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]);

/** The flats and drugstore opposite the gateway, from the right-hand side of the 1912 photograph. Footprint and bays are the survey's. */
function drugstore(g, h, D, S, { T: town, gy, wp }) {
  apron(g, [-6.5, 5.3], [6.5, 5.3], { gy, wp, T: town, base: 0 });
  const W = 6.5, F = 5.3, T = 12, ST = 0xdacdb2, CL = 0xe6ddc8, TR = 0x5e564a, P = [ST, TR, 0x43352a, 0xffffff], STONE = [L.CAST, 0xb9b3a6];
  // plain clapboard sides and back
  const V = W - .012; // the stone front laps over the ends of the clapboard
  sides(g, [[V, F], [V, -7.5], [3, -7.5], [3, -3.9], [-1.8, -3.9], [-1.8, -5.7], [-3.3, -5.7], [-3.3, -7.5], [-V, -7.5], [-V, F]], (l, i) => {
    wall(g, L.CLAP, CL, l, -1, T); if (l > 1) g.mat(L.PAINT, TR).box(-.05, T - .12, -.05, l + .05, T + .06, .14, 'k');
    if (i === 0) for (const y of [6.25, 9.55]) win(g, 1.05, y, 1.15, .55, P, D, { mun: 5, rows: 1, meet: .02 });
    if (i === 0) for (const x of [7.6, 10.6]) for (const y of [4.7, 7.9]) win(g, x, y, .9, 1.6, P, D);
    if (i === 2 || i === 3 || i === 8) for (const y of [1.2, 4.7, 7.9]) win(g, l * .5, y, .8, 1.5, P, D);
    if (i === 1 || i === 7) for (const y of [4.7, 7.9]) win(g, l * .5, y, .9, 1.5, P, D);
  });
  flat(g, -W, -3.9, W, F, T - .3); flat(g, 3, -7.5, W, -3.9, T - .3); flat(g, -W, -7.5, -3.3, -3.9, T - .3);
  // the bay on the south side, with its own strip of tile
  sides(g, [[W, 2.8], [W + .6, 2.3], [W + .6, -.1], [W, -.6]], (l) => { wall(g, L.CLAP, CL, l, 4.0, 10.9); for (const y of [4.75, 8.35]) win(g, l / 2, y, Math.min(l - .2, 1.7), 1.6, P, D); });
  tiles(g, [W + 1.15, 10.8, 3.3], [W + 1.15, 10.8, -1.1], [W + .02, 11.55, -.7], [W + .02, 11.55, 2.9]);
  // ground floor in rough stone courses: two shops and an arched entrance between them
  g.push().move(-W, 0, F); const door0 = arch(5.9, -.4, 1.5, 2.35, .75, 14);
  slab(g, [[0, 3.8], [13, 3.8]], 13, -.8, { t: .55, m: STONE, doors: [[[1.05, -.8], [1.05, 3.3], [4.55, 3.3], [4.55, -.8]], door0.map(([x, y]) => [x, y < 0 ? -.8 : y]), [[7.4, -.8], [7.4, 3.3], [11.75, 3.3], [11.75, -.8]]] });
  if (D) { const r = RNG(12); g.mat(...STONE); for (const [a, b] of [[0, 1.05], [4.55, 5.1], [6.7, 7.4], [11.75, 13]]) for (let y = 0, k = 0; y < 3.7; y += .36, k++) { const n = Math.max(1, Math.round((b - a) / .62)); for (let i = 0; i < n; i++) { const o = k % 2 && n > 1 ? .12 : 0, x0 = lerp(a, b, i / n) + (i ? o : 0), x1 = lerp(a, b, (i + 1) / n) + (i < n - 1 ? o : 0); g.tint([0xb9b3a6, 0xc6bfb0, 0xaaa498, 0xbfb6a4][r.int(0, 3)]); g.box(x0 + .02, y + .02, 0, x1 - .02, y + .34, .05 + r() * .06, 'k'); } } }
  for (const [a, b, c] of [[1.05, 4.55, 3.7], [7.4, 11.75, 8.3]]) {
    g.mat(L.PAINT, 0x54483a).box(a, 0, -.5, b, .55, -.3, 'k'); g.mat(L.WINDOW, 0xe8dcc0); g.glow = 190; g.seed = (a * 40) & 255; g.quad([a, .55, -.32], [b, .55, -.32], [b, 3.3, -.32], [a, 3.3, -.32], [.2, 0, .8, .6]);
    g.mat(L.PAINT, 0x54483a); for (let i = 0; i <= 4; i++) { const x = lerp(a, b, i / 4); g.box(x - .04, .5, -.34, x + .04, 3.3, -.24, 'k'); } g.box(a, 2.45, -.34, b, 2.55, -.24, 'k');
    g.push().move(0, 0, -.27); door(g, c, .02, P, D, { w: 1.0, h: 2.25, transom: 0 }); g.pop(); g.mat(L.CANVAS, 0xd8cfb8).rod([a - .1, 3.42, .16], [b + .1, 3.42, .16], .11, .11, 8);
  }
  g.mat(L.PAINT, 0x2e2620).quad([5.1, -.1, -.5], [6.7, -.1, -.5], [6.7, 3, -.5], [5.1, 3, -.5]); g.mat(L.CONC, 0xe6ddcc); for (let i = 0; i < 3; i++) g.box(5.15, -.8, -.5 + i * .02, 6.65, .16 * (3 - i) - .16, .28 * i + .1, 'k');
  // stucco front with corner piers and two curved gables
  const hump = (c, w) => Array.from({ length: 13 }, (_, i) => { const a = PI * i / 12; return [c - Math.cos(a) * w / 2, 12.15 + Math.sin(a) ** .8 * 1.35]; });
  const top = [[0, 13.2], [.95, 13.2], [.95, 11.95], ...hump(2.75, 1.9), [4.6, 11.95], [8.4, 11.95], ...hump(10.0, 1.9), [12.05, 11.95], [12.05, 13.2], [13, 13.2]];
  slab(g, top, 13, 3.8, { t: .3, m: [L.STUCCO, ST], holes: [arch(2.75, 12.0, .55, .55), arch(10.0, 12.0, .55, .55)] });
  g.mat(L.PAINT, 0xf0e8d6); for (let i = 0; i < top.length - 1; i++) { const a = top[i], b = top[i + 1]; if (Math.hypot(b[0] - a[0], b[1] - a[1]) > .02) g.beam([a[0], a[1], -.12], [b[0], b[1], -.12], .42, .12, [0, 0, 1], false); }
  for (const x of [.475, 12.525]) hipTiles(g, x - .5, -.55, x + .5, .1, 13.25, .5, .18);
  // two canted bays, two floors high, under their own tiled eaves
  for (const [x0, x1] of [[.35, 4.7], [7.1, 12.0]]) {
    sides(g, [[x0, 0], [x0 + .7, 1], [x1 - .7, 1], [x1, 0]], (l, i) => { wall(g, L.STUCCO, ST, l, 3.75, 10.95); g.mat(L.PAINT, TR); for (const y of [3.75, 7.15]) g.box(0, y, 0, l, y + .12, .05, 'k'); for (const y of [4.85, 8.3]) if (i === 1) for (const q of [-1, 1]) win(g, l / 2 + q * l * .235, y, l * .36, 1.65, P, D, { mun: 3, rows: 2, meet: .6 }); else win(g, l / 2, y, .74, 1.65, P, D, { mun: 2, rows: 2, meet: .6 }); });
    g.mat(L.PAINT, TR).quad([x0, 3.75, 0], [x1, 3.75, 0], [x1 - .7, 3.75, 1], [x0 + .7, 3.75, 1]); tiles(g, [x0 - .25, 10.75, 1.65], [x1 + .25, 10.75, 1.65], [x1 + .05, 11.85, .02], [x0 - .05, 11.85, .02]);
    g.mat(L.TIMBER, 0x5a4636); for (let i = 0; i <= 7; i++) { const x = lerp(x0, x1, i / 7); g.beam([x, 10.72, .9], [x, 10.68, 1.6], .09, .12); }
  }
  // the stair tower
  g.push().move(4.75, 0, .35);
  sides(g, [[0, -3.4], [0, 0], [2.3, 0], [2.3, -3.4], [0, -3.4]], (l, i) => { if (i === 1) slab(g, [[0, 13.1], [l, 13.1]], l, 3.6, { t: .25, m: [L.STUCCO, ST], holes: [...[.5, 1.15, 1.8].map(x => arch(x, 11.35, .46, .95)), arch(.78, 8.2, .52, 1.95), arch(1.52, 8.2, .52, 1.95), arch(.78, 5.0, .52, 1.55), arch(1.52, 5.0, .52, 1.55)] }); else wall(g, L.STUCCO, ST, l, i === 3 ? 11 : 3.6, 13.1); });
  g.mat(L.WINDOW, 0xd8d0bc); g.glow = 120; g.seed = 91; g.quad([.1, 4.9, -.2], [2.2, 4.9, -.2], [2.2, 10.6, -.2], [.1, 10.6, -.2], [0, 0, 1, 1]); g.mat(L.PAINT, 0x3a3029).quad([.1, 11.2, -.24], [2.2, 11.2, -.24], [2.2, 12.9, -.24], [.1, 12.9, -.24]);
  hipTiles(g, 0, -3.4, 2.3, 0, 13.05, 2.0, .55); g.mat(L.PAINT, TR).box(.35, 4.8, 0, 1.95, 4.95, .22, 'k'); g.pop();
  if (S) { S.on(g, S.text('DRUGS', 3.4, .58, { bg: '#8f8a7c', fg: '#f8f4e6', px: 60, spread: 1.6 }), 6.15, 3.9, 3.4, .58, 1.06);   // the board is in the photograph; the names on the glass are those of the 1910 directory at 5724 and 5728
    for (const [t, x, w, n] of [['A. L. YOUNG  ·  DRUGGIST', 7.6, 3.95, '5724'], ['G. A. HIDEN & CO.  ·  GROCERS', 1.2, 3.2, '5728']]) { S.on(g, S.text(t, w, .34, { fg: '#ecd08a', shade: '#1c1610', px: 72 }), x, 2.76, w, .34, -.225, .3); S.on(g, S.text(n, .42, .15, { fg: '#f2dca0', shade: '#1c1610', px: 40 }), x + w / 2 - .21, 3.12, .42, .15, -.225); } }
  g.pop();
  // billboards on the vacant frontage to the south; the third shows a bottle and lettering too small to read
  g.push().move(W + .15, 0, F - .5); g.mat(L.TIMBER, 0x8a7a66); for (let i = 0; i <= 7; i++) { const x = i * 2.0; g.beam([x, -.6, -.12], [x, i > 3 ? 7.0 : 3.4, -.12], .14, .14); g.beam([x, -.4, -2.2], [x, i > 3 ? 5.2 : 2.6, -.2], .1, .12); }
  for (const [a, b, c, d] of [[0, .15, 6.8, 3.35], [6.95, .15, 14.1, 3.35], [6.95, 3.55, 14.1, 7.0]]) g.mat(L.PAINT, 0x5a5348).box(a - .1, b - .1, -.1, c + .1, d + .1, .02);
  if (S) billboards(g, S);
  g.pop(); return { P, st: 'shop', base: 0, ridge: 15 };
}
function billboards(g, S) {
  const art = (k, w, h, fn) => S.art(k, w * 76, h * 76, fn);
  S.on(g, art('yosemite', 7.1, 3.45, (c, w, h) => {
    c.fillStyle = '#3c4a4e'; c.fillRect(0, 0, w, h); c.fillStyle = '#f4efdf'; c.beginPath(); c.moveTo(w * .10, h * .86); c.lineTo(w * .125, h * .30); c.lineTo(w * .15, h * .86); c.fill();
    c.fillStyle = '#8a5a2a'; c.fillRect(w * .185, h * .28, w * .05, h * .58); c.fillRect(w * .20, h * .08, w * .02, h * .24); c.fillStyle = '#efe6c8'; c.fillRect(w * .185, h * .46, w * .05, h * .22);
    c.fillStyle = '#f6f1e0'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = `${h * .46}px "League Gothic", "Arial Narrow", sans-serif`; const m = c.measureText('YOSEMITE').width; c.save(); c.translate(w * .28, h * .48); c.scale(w * .66 / m, 1); c.fillText('YOSEMITE', 0, 0); c.restore();
  }), 6.98, 3.55, 7.1, 3.45, .03);
  S.on(g, art('puffed', 7.1, 3.2, (c, w, h) => {
    c.fillStyle = '#f0e9d6'; c.fillRect(0, 0, w, h); c.fillStyle = '#8c3b2a'; c.fillRect(0, h * .55, w, h * .45); const r = RNG(4); c.strokeStyle = 'rgba(120,90,50,.35)'; for (let i = 0; i < 120; i++) { const x = r() * w, y = r() * h * .3; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 4, y + 9); c.stroke(); }
    c.textAlign = 'center'; c.textBaseline = 'middle'; const f = (t, x, y, s, a = 0) => { c.save(); c.translate(x, y); c.rotate(a); c.font = `700 ${s}px Rokkitt, Rockwell, Georgia, serif`; c.fillText(t, 0, 0); c.restore(); };
    c.fillStyle = '#2a211b'; f('Puffed', w * .5, h * .17, h * .25, -.08); f('Rice or Wheat', w * .5, h * .41, h * .25); c.fillStyle = '#f0e2b8'; c.fillRect(w * .40, h * .56, w * .10, h * .17); c.fillStyle = '#f6f0de'; f('Foods shot from guns', w * .5, h * .85, h * .20);
  }), 6.98, .15, 7.1, 3.2, .03);
  S.on(g, art('bottle', 6.75, 3.2, (c, w, h) => { c.fillStyle = '#b0a98f'; c.fillRect(0, 0, w, h); c.strokeStyle = '#6a5c40'; c.lineWidth = 6; c.strokeRect(10, 10, w - 20, h - 20); c.fillStyle = '#4a3420'; c.fillRect(w * .09, h * .14, w * .025, h * .3); c.fillRect(w * .07, h * .38, w * .065, h * .46); c.fillStyle = '#f2ead2'; c.fillRect(w * .07, h * .52, w * .065, h * .3); }), .02, .15, 6.75, 3.2, .03);
}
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
/** The board building across Shattuck Avenue from the race course. The survey of April 1911 has a cottage and open ground here; the midway photograph of 1912 shows this gable
    over the race track, 73 feet wide, its foot on the street line. Its depth follows from the strip of roof in view. What it was for is not known, and the doors are mine: the station hides that end. */
function boards(g, h, D, S, { T, gy, y }) {
  const a = frame(h).a, c = Math.cos(a), s = Math.sin(a), loc = (x, z) => [(x - h.x) * c + (z - h.z) * s, -(x - h.x) * s + (z - h.z) * c], f0 = loc(-289.15, -270.9), f1 = loc(-289.15, -293), X0 = f0[0], X1 = f1[0], F = (f0[1] + f1[1]) / 2, B = F - 15.4, XR = X0 + 12, E0 = 3.1 - y, E1 = .68 - y, R = 4.62 - y, WOOD = 0x77624e, base = Math.min(gy(X0, F), gy(X1, F), gy(X0, B), gy(X1, B)) - .3;
  /* boards stand upright: each piece starts with its right-hand edge, which turns the planks */ g.mat(L.PLANK, WOOD, 40); const up = (a, b, c, d) => g.quad(b, c, d, a); up([X0, base, F], [XR, base, F], [XR, R, F], [X0, E0, F]); up([XR, base, F], [X1, base, F], [X1, E1, F], [XR, R, F]); up([X1, base, B], [XR, base, B], [XR, R, B], [X1, E1, B]); up([XR, base, B], [X0, base, B], [X0, E0, B], [XR, R, B]);
  up([X0, base, B], [X0, base, F], [X0, E0, F], [X0, E0, B]); up([X1, base, F], [X1, base, B], [X1, E1, B], [X1, E1, F]);
  const top = (x) => x < XR ? lerp(E0, R, (x - X0) / 12) : lerp(R, E1, (x - XR) / (X1 - XR));
  if (D) { g.mat(L.TIMBER, 0x6d5946); for (let x = X0 + .18; x < X1; x += .36) g.box(x - .025, gy(x, F) - .05, F, x + .025, top(x) - .03, F + .02, 'kb'); for (let z = B + .2; z < F; z += .36) { g.box(X0 - .02, gy(X0, z) - .05, z - .025, X0, E0 - .03, z + .025, 'rb'); g.box(X1, gy(X1, z) - .05, z - .025, X1 + .02, E1 - .03, z + .025, 'lb'); } }
  // two planes of pale new roofing
  const k = .12, o = .14; g.mat(L.PAINT, 0xd9d5c8, 70); g.quad([X0 - o, E0 + k - .02, B - o], [X0 - o, E0 + k - .02, F + o], [XR, R + k, F + o], [XR, R + k, B - o]); g.quad([X1 + o, E1 + k - .05, F + o], [X1 + o, E1 + k - .05, B - o], [XR, R + k, B - o], [XR, R + k, F + o]);
  g.mat(L.TIMBER, 0x8d7c66); for (const z of [F + o - .03, B - o + .03]) { g.beam([X0 - o, E0 + .03, z], [XR, R + .05, z], .06, .15); g.beam([XR, R + .05, z], [X1 + o, E1 + .0, z], .06, .15); } if (D) { g.mat(L.PAINT, 0xbfbbae, 70); for (let z = B + .9; z < F; z += .92) { g.beam([X0 - o, E0 + k, z], [XR, R + k + .02, z], .03, .02); g.beam([XR, R + k + .02, z], [X1 + o, E1 + k - .03, z], .03, .02); } }
  // a pair of sliding doors on an iron rail
  { const x = X1 - 5.2, w = 2.1, y0 = gy(x, F) + .04, H = 3.5; for (const e of [-1, 1]) { const x0 = e < 0 ? x - w : x + .02, x1 = e < 0 ? x - .02 : x + w; g.mat(L.VGROOVE, 0x6a5644).box(x0, y0, F + .02, x1, y0 + H, F + .075, 'k'); g.mat(L.TIMBER, 0x857460); for (const v of [.1, H * .5, H - .22]) g.box(x0 + .02, y0 + v, F + .07, x1 - .02, y0 + v + .14, F + .1, 'k'); g.beam([x0 + .1, y0 + .24, F + .085], [x1 - .1, y0 + H * .5, F + .085], .03, .12); } g.mat(L.STEEL, 0x3a3835).box(x - w * 1.9, y0 + H + .05, F + .03, x + w * 1.9, y0 + H + .12, F + .08); }
  if (!D) { for (const [x, z, r] of [[-286.4, -268, 4.5], [-286.4, -275, 5], [-286.4, -284, 5], [-286.4, -292, 5], [-297, -276, 9], [-297, -287, 9]]) T.clear.push([x, z, r]); T.trees.push({ sp: 'street', x: -286.25, z: -277.2, s: .66, keep: 1 }); }
  return { P: [WOOD, 0x8d7c66, 0xd9d5c8, 0], st: 'shed', base: 0, ridge: R, solid: [[X0, B, X1, F]] };
}
export const LAND = { '-300.04,-285.71': boards, '38.75,-222': drugstore, '-294.99,-7.2': (g, h, D, S) => shelter(g, h, D, S), '-719.9,11.47': (g, h, D, S) => { g.push().rotY(PI / 2); const o = shelter(g, h, D, S); g.pop(); return o; }, '-1.26,90.2': (g, h, D, S) => shelter(g, h, D, S, 4, 2.6), '-184.57,-17.93': substation, '-297.83,-554.95': bungalow, '-294.98,-568.4': cottage, '-240.32,-934.85': church, '-190.42,-671.59': washington, '-297.13,-753.06': farmhouse, '-323.26,-714.96': slabHouse, '-318.26,-720.66': platform, '-323.77,-729.73': autoHouse, '-344.22,-712.95': cowShed, '-306.93,59.53': chapel, '-33.23,225.57': coalyard, '-30.01,214.27': hayRange };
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
