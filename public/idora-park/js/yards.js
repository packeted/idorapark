// Works, yards and sheds, and the fronts that only a few buildings have: picture houses, the car barn, the dye works.
// From the survey of 1911: outlines, heights in feet, materials, which sides stood open (dashed lines), roof lights, stacks, awnings over the sidewalk, and what a place was
// ("planing mill", "condenser 36'", "wood & coal", "Oakland Traction Co's car barn", "greenhouse").
// Guessed: boards, doors, windows, the shape of the roofs, how much coal and lumber lay there, and the curve from the car barn to the avenue.
import { L } from './mat.js';
import { win, door } from './houses.js';
import { rect } from './church.js';
import { plane } from './farm.js';
import { heap, cordwood, leaf, gableRoof } from './coalyard.js';
import { parked, SHATTUCK } from './cars.js';
import { STREETS, gauge } from './world.js';
import { along } from './stores.js';
import { lerp, clamp, offsetPoly, segDist, RNG } from './util.js';
const PI = Math.PI, WOOD = 0x9a8d79, INSIDE = 0x8d806d, DARK = 0x4c4338;
const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]), toward = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)], at = (p, y) => [p[0], y, p[1]];

// ---- roofs --------------------------------------------------------------------------------------
/** Hipped roof over an outline that need not be square (front left corner first): a ridge over four corners, a flat deck in the middle over more. */
export function hipOver(g, p, y, pitch, ov, P, D) {
  const e = offsetPoly(p, ov), n = p.length, th = .1, Y = y - ov * pitch, E = Y + th, hips = []; let top; g.mat(L.ROOF, P[3]);
  if (n === 4) {
    const s = dist(e[0], e[1]) + dist(e[2], e[3]) > dist(e[1], e[2]) + dist(e[3], e[0]) ? 1 : 0, [A, B, C, F] = [0, 1, 2, 3].map(i => e[(s + i) % 4]), a = mid(A, B), c = mid(C, F), h = (dist(A, B) + dist(C, F)) / 4, t = Math.min(.5, h / dist(a, c)), R = toward(a, c, t), Q = toward(c, a, t); top = E + h * pitch;
    for (const q of [[A, B, R], [C, F, Q], [B, C, Q, R], [F, A, R, Q]]) plane(g, q.map((v, i) => at(v, i < 2 ? E : top))); hips.push([A, R], [B, R], [C, Q], [F, Q]); if (dist(R, Q) > .3) hips.push([R, Q, 1]);
  } else {
    const w = Math.min(1.8, .3 * Math.min(...p.map((a, i) => dist(a, p[(i + 1) % n])).filter(l => l > 2.5))), q = offsetPoly(p, -w); top = E + (w + ov) * pitch; e.forEach((a, i) => { const j = (i + 1) % n; plane(g, [at(a, E), at(e[j], E), at(q[j], top), at(q[i], top)]); hips.push([a, q[i]]); }); g.mat(L.TARROOF, 0xffffff).prism(q, top - .02, top, { sides: false });
  }
  g.mat(L.PAINT, P[1]); g.ao = .55; g.prism(e, Y, E, { sides: false, top: false, bottom: true }); g.ao = 1; g.prism(e, Y, E, { top: false }); if (D) { g.mat(L.PAINT, 0x85776a); for (const [a, b, flatTop] of hips) g.beam([a[0], (flatTop ? top : E) + .02, a[1]], [b[0], top + .02, b[1]], .16, .035); } return top;
}
/** Gable roof over four corners. axis: 'z' ridge from front to back, 'x' along the front. */
export const gableOver = (g, p, e, rise, axis, D, M, flush) => gableRoof(g, axis === 'x' ? [p[1], p[2], p[3], p[0]] : p, e, rise, D, flush, M);
/** Stepped top of a brick front, hiding the gable roof behind it. */
export function stepped(g, l, H, rise, W) {
  const st = [[0, H, H + .5], [l * .19, H + .5, H + .5 + rise * .55], [l * .33, H + .5 + rise * .55, H + rise + .55]]; for (const [x, y0, y1] of st) { g.mat(W[0], W[1]).box(x, y0, -.32, l - x, y1, 0, 'b'); g.mat(L.CONC, 0xd9d0bf).box(x - .05, y1, -.37, l - x + .05, y1 + .12, .06, 'b'); }
}
/** Flat roof of a shed, boarded underneath, standing out over the posts. */
function lid(g, p, H, ov = .3) { const q = offsetPoly(p, ov); g.mat(L.TARROOF, 0xffffff).prism(q, H, H + .03, { sides: false }); g.mat(L.PLANK, WOOD).prism(q, H - .13, H + .03, { top: false }); g.mat(L.PLANK, 0x85796a); g.ao = .5; g.prism(q, H - .13, H, { sides: false, top: false, bottom: true }); g.ao = 1; }
/** A roof light: a little glass house on a curb. */
export function skylight(g, x, y, z, D) {
  const w = .72, d = 1.05, h = .32, t = .6; g.mat(L.PAINT, 0xbdb6a6).box(x - w, y - .1, z - d, x + w, y + h, z + d, 'bt'); g.mat(L.WINDOW, 0xdfe6df); g.glow = 60; const u = [.4, .02, .6, .3];
  g.quad([x - w, y + h, z + d], [x, y + t, z + d], [x, y + t, z - d], [x - w, y + h, z - d], u); g.quad([x, y + t, z + d], [x + w, y + h, z + d], [x + w, y + h, z - d], [x, y + t, z - d], u); g.glow = 0; g.mat(L.PAINT, 0xbdb6a6).tri([x - w, y + h, z + d], [x + w, y + h, z + d], [x, y + t, z + d]); g.tri([x + w, y + h, z - d], [x - w, y + h, z - d], [x, y + t, z - d]);
  if (D) { for (let i = 0; i <= 4; i++) { const Z = lerp(z - d, z + d, i / 4); for (const s of [-1, 1]) g.beam([x + s * w, y + h + .01, Z], [x, y + t + .01, Z], .035, .03, [0, 1, 0], false); } g.beam([x, y + t + .02, z - d - .03], [x, y + t + .02, z + d + .03], .09, .04); }
}
/** The same in the slope of a gable roof. p, e, rise, axis: the roof it lies in. */
export function slopeLight(g, p, e, rise, axis, q, D) {
  const c = axis === 'x' ? [p[1], p[2], p[3], p[0]] : p, m0 = mid(c[0], c[1]), m1 = mid(c[3], c[2]), l = dist(m0, m1), d = [(m1[0] - m0[0]) / l, (m1[1] - m0[1]) / l], n = [-d[1], d[0]], half = dist(c[0], c[1]) / 2, v = [q[0] - m0[0], q[1] - m0[1]], o = v[0] * n[0] + v[1] * n[1], t = v[0] * d[0] + v[1] * d[1], s = Math.sign(o) || 1;
  const P = (a, b, up) => [m0[0] + d[0] * (t + b) + n[0] * s * a, e + rise - a * rise / half + .07 + up, m0[1] + d[1] * (t + b) + n[1] * s * a], a0 = clamp(Math.abs(o) - .9, .15, half), a1 = Math.min(half - .1, Math.abs(o) + .9), w = .8, ring = up => { const r = [P(a0, -w, up), P(a0, w, up), P(a1, w, up), P(a1, -w, up)]; return s < 0 ? r : r.reverse(); };
  const hi = ring(.12), lo = ring(-.04); g.mat(L.PAINT, 0xbdb6a6); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; plane(g, [lo[i], lo[j], hi[j], hi[i]]); } g.mat(L.WINDOW, 0xdfe6df); g.glow = 60; g.quad(...hi, [.4, .02, .6, .3]); g.glow = 0; if (D) { g.mat(L.PAINT, 0xbdb6a6); for (let i = 0; i <= 3; i++) g.beam(P(a0, lerp(-w, w, i / 3), .13), P(a1, lerp(-w, w, i / 3), .13), .05, .03, [0, 1, 0], false); }
}

// ---- open sheds ---------------------------------------------------------------------------------
/** Posts, plates and braces along the open sides of a shed, boards inside the closed ones, a boarded roof if it is flat. y: height of the plate, lo: foot of the posts. */
export function openShed(g, p, open, y, lo, D, o = {}) {
  const step = o.step ?? 2.9, col = o.col ?? WOOD, n = p.length; p.forEach((A, i) => { const B = p[(i + 1) % n]; if (!open(i)) { along(g, B, A, l => { g.mat(L.PLANK, INSIDE); rect(g, 0, lo, l, y, .045, [.4, .4, .55, .55]); }); return; }
    along(g, A, B, l => { const m = Math.max(1, Math.round(l / step)), X = k => lerp(.09, l - .09, k / m); g.mat(o.steel ? L.STEEL : L.TIMBER, col); for (let k = 0; k <= m; k++) { g.box(X(k) - .075, lo, -.16, X(k) + .075, y - .15, -.01, 'bt'); if (D && k < m && !o.steel && l > 1.8) for (const [u, v] of [[X(k) + .06, X(k) + .62], [X(k + 1) - .06, X(k + 1) - .62]]) g.beam([u, y - .72, -.085], [v, y - .15, -.085], .08, .08, [0, 0, 1], false); }
      if (o.steel && D) for (let k = 0; k < m; k++) for (const [u, v] of [[.4, y - .3], [y - .3, .4]]) g.rod([X(k), u, -.085], [X(k + 1), v, -.085], .014, .014, 5, false); g.box(0, y - .17, -.17, l, y, -.015); }); });
  if (o.lid) lid(g, p, y);
}
/** A veranda round a house: posts, a deck at the level of its floor, a railing, a flat roof. open(i): the outer sides; gap: [from, to] along x, where the front steps arrive. */
export function veranda(g, p, open, y, P, D, gap) {
  const top = y + 2.62, n = p.length; g.mat(L.PLANK, 0x93887a).prism(p, y - .125, y + .015, { bottom: true }); const q = offsetPoly(p, .22); g.mat(L.TARROOF, 0xffffff).prism(q, top, top + .16, { sides: false }); g.mat(L.PAINT, P[1]).prism(q, top - .06, top + .16, { top: false }); g.mat(L.VGROOVE, 0xe4dcc8); g.ao = .6; g.prism(q, top - .045, top, { sides: false, top: false, bottom: true }); g.ao = 1;
  p.forEach((A, i) => { if (!open(i)) return; const B = p[(i + 1) % n]; along(g, A, B, (l, t) => {
    const m = Math.max(1, Math.round(l / 2.5)), X = k => lerp(.07, l - .07, k / m); g.mat(L.LATTICE, P[1]).quad2([0, -.5, -.05], [l, -.5, -.05], [l, y - .14, -.05], [0, y - .14, -.05]); g.mat(L.PAINT, P[1]); for (let k = 0; k <= m; k++) { g.box(X(k) - .07, -.6, -.15, X(k) + .07, top - .06, -.01, 'bt'); if (D) { g.box(X(k) - .11, y, -.19, X(k) + .11, y + .16, .03, 'b'); g.box(X(k) - .1, top - .24, -.18, X(k) + .1, top - .06, .02, 't'); } } g.box(0, y - .2, -.02, l, y - .02, .03, 'k');
    const [a, b] = i === 0 && gap ? [t(gap[0]), t(gap[1])].sort((u, v) => u - v) : [l, l]; for (const [u, v] of [[0, Math.min(a, l)], [b, l]]) if (v - u > .15) { g.box(u, y + .84, -.12, v, y + .92, -.03); g.box(u, y + .1, -.1, v, y + .16, -.05); if (D) for (let x = u + .1; x < v - .05; x += .13) g.box(x - .018, y + .16, -.095, x + .018, y + .84, -.06, 'bt'); } }); });
}
/** What lies in a shed is laid out along its first open side: fn(length of that side, depth behind it). */
const within = (g, p, open, fn) => { const n = p.length, sides = p.map((_, i) => i).filter(open), i = sides.length === n ? (dist(p[0], p[1]) >= dist(p[1], p[2]) ? 0 : 1) : sides[0] ?? 0, A = p[i], B = p[(i + 1) % n], C = p[(i + 2) % n]; along(g, A, B, l => fn(l, dist(B, C))); };
/** Coal and cordwood in bins. */
export function coal(g, p, open, H, D, seed) {
  within(g, p, open, (l, d) => { const n = Math.max(1, Math.round(l / 3.3)), w = l / n; for (let i = 0; i < n; i++) { const c = w * (i + .5), h = w / 2 - .22; if (i % 3 === 1) { g.push().move(0, 0, -.55); cordwood(g, c - h, c + h, Math.min(1.85, H - .9), Math.min(1.22, d - .8), D, seed + i); g.pop(); } else heap(g, c, 0, -d / 2 - .1, Math.min(h, 1.7), Math.min(d / 2 - .35, 2.1), Math.min(1.5, H - 1), D, seed + i * 3); if (i) g.mat(L.PLANK, 0x7d705e).box(w * i - .04, -.6, -d + .1, w * i + .04, 1.7, -.3, 'b'); } });
}
/** A stack of boards from x0 to x1, their ends toward +z, with laths between the layers. */
function boards(g, x0, x1, z0, z1, h, D, r) {
  const C = [0xd9b98a, 0xcfa977, 0xe0c69c, 0xc49c6b, 0xb98f66]; if (!D) { g.mat(L.PLANK, 0xcfae80).box(x0, -.3, z0, x1, h, z1, 'b'); return; }
  g.mat(L.TIMBER, 0x7d6f5c); for (const z of [z0 + .3, z1 - .3]) g.box(x0 - .05, -.4, z - .08, x1 + .05, .16, z + .08, 'b'); const m = Math.max(1, Math.floor((h - .16) / .105)), k = Math.max(2, Math.round((x1 - x0) / .3)); for (let j = 0; j < m; j++) { const y = .16 + j * .105; for (let i = 0; i < k; i++) { const a = lerp(x0, x1, i / k), b = lerp(x0, x1, (i + 1) / k) - .015, e = r.range(-.02, .09); g.mat(L.PLANK, r.pick(C)).box(a, y, z0 - e * .5, b, y + .07, z1 + e, j === m - 1 ? 'b' : 'bt'); } }
}
/** Sawn lumber in stacks, a gangway between every two. */
export function lumber(g, p, open, H, D, seed) { const r = RNG(seed); within(g, p, open, (l, d) => { let x = .35; while (x < l - 1) { const w = Math.min(r.range(1.05, 1.5), l - .3 - x); if (r.chance(.86)) boards(g, x, x + w, -d + .3, -.35, r.range(.7, Math.min(2.9, H - .5)), D, r); x += w + r.range(.18, .4); } }); }
/** Tall stacks standing in the open, each with a lid of slanting boards. */
export function stacks(g, [x0, z0, x1, z1], H, D, seed) {
  const r = RNG(seed), n = Math.max(1, Math.round((x1 - x0) / 2)), w = (x1 - x0) / n; for (let i = 0; i < n; i++) { const a = x0 + w * i + .14, b = a + w - .28, h = H * r.range(.74, .97); boards(g, a, b, z0, z1, h, D, r); g.mat(L.PLANK, 0xa79a86); g.quad2([a - .12, h + .1, z1 + .25], [b + .12, h + .1, z1 + .25], [b + .12, h + .45, z0 - .2], [a - .12, h + .45, z0 - .2]); if (D) g.mat(L.TIMBER, 0x7d6f5c).box(a, h - .03, z0 + .1, b, h + .4, z0 + .25); }
}
/** Greenhouse: board walls to the knee, glass above, the roof whitewashed against the summer sun; one ridge for every six meters or so. */
export function glasshouse(g, [X0, Z0, X1, Z1], H, D) {
  const turn = X1 - X0 > Z1 - Z0, [x0, z0, x1, z1] = turn ? [-Z1, X0, -Z0, X1] : [X0, Z0, X1, Z1], n = Math.max(1, Math.round((x1 - x0) / 6.2)), w = (x1 - x0) / n, sill = .75, e = Math.max(1.3, H - w * .3), WH = 0xf1efe4, G = [L.PAINT, 0xc2d2c6, 225], uv = [.4, .02, .6, .3]; g.push(); if (turn) g.rotY(PI / 2);
  const wall = (l, ends) => { g.mat(L.VGROOVE, 0xe6e2d4); rect(g, 0, -1, l, sill, 0); g.mat(L.WINDOW, 0x9fb79c); g.glow = 30; g.quad([0, sill, 0], [l, sill, 0], [l, e, 0], [0, e, 0], uv); g.glow = 0; if (ends) for (let i = 0; i < n; i++) { g.mat(...G); g.tri([w * i, e, 0], [w * (i + 1), e, 0], [w * (i + .5), H, 0]); } g.mat(L.PAINT, WH); if (D) { g.box(0, sill - .05, 0, l, sill + .03, .06, 'k'); g.box(0, e - .04, 0, l, e + .04, .05, 'k'); const m = Math.round(l / .62); for (let i = 0; i <= m; i++) g.box(l * i / m - .02, sill, 0, l * i / m + .02, e, .035, 'kbt'); } };
  along(g, [x0, z1], [x1, z1], l => { wall(l, 1); g.mat(L.PAINT, 0x5a6a52); if (l > 2) { const c = w / 2; rect(g, c - .5, .02, c + .5, 2, .075); g.mat(L.WINDOW, 0x9fb79c); g.quad([c - .36, 1, .09], [c + .36, 1, .09], [c + .36, 1.85, .09], [c - .36, 1.85, .09], uv); } }); along(g, [x1, z0], [x0, z0], l => wall(l, 1)); along(g, [x1, z1], [x1, z0], l => wall(l)); along(g, [x0, z0], [x0, z1], l => wall(l));
  for (let i = 0; i < n; i++) { const a = x0 + w * i, b = a + w, m = a + w / 2, t = H + .02; g.mat(...G); g.quad([a, e, z1], [m, t, z1], [m, t, z0], [a, e, z0]); g.quad([m, t, z1], [b, e, z1], [b, e, z0], [m, t, z0]); g.mat(L.PAINT, WH); if (!D) continue;
    const q = Math.round((z1 - z0) / .62); for (let j = 0; j <= q; j++) { const z = lerp(z1 - .02, z0 + .02, j / q); g.beam([a, e + .02, z], [m, t + .02, z], .035, .04, [0, 1, 0], false); g.beam([b, e + .02, z], [m, t + .02, z], .035, .04, [0, 1, 0], false); } g.beam([m, t + .05, z0 - .05], [m, t + .05, z1 + .05], .14, .06); if (i) g.box(a - .07, e - .05, z0, a + .07, e + .05, z1);
    const v = Math.floor((z1 - z0 - 1) / 2.6); for (let j = 0; j < v; j++) { const z = z0 + .8 + (z1 - z0 - 1.6) * (j + .5) / v, k = .24 * w / 2, y = t - .24 * (t - e); g.mat(...G); g.quad2([m + .02, t + .06, z + .55], [m + k, y + .24, z + .55], [m + k, y + .24, z - .55], [m + .02, t + .06, z - .55]); g.mat(L.PAINT, WH).beam([m + k, y + .24, z - .57], [m + k, y + .24, z + .57], .05, .04); } }
  g.pop();
}
/** Open tower of an ice works: coils of pipe with water trickling over them, slanting boards on all sides to keep the spray in. */
export function condenser(g, [x0, z0, x1, z1], H, D) {
  const p = [[x0, z1], [x1, z1], [x1, z0], [x0, z0]]; g.mat(L.PLANK, 0x7f7464).box(x0 - .3, -.4, z0 - .3, x1 + .3, .7, z1 + .3, 'bt'); g.mat(L.ENAMEL, 0x2e3a38, 235).quad([x0 - .3, .6, z1 + .3], [x1 + .3, .6, z1 + .3], [x1 + .3, .6, z0 - .3], [x0 - .3, .6, z0 - .3]); g.mat(L.TIMBER, 0x8a7d6b);
  for (const [a, b] of [...p, [(x0 + x1) / 2, z0], [(x0 + x1) / 2, z1]]) g.cbox(a, -.4, b, .24, H + .4, .24, 'b'); if (!D) { g.mat(L.PLANK, 0x8b8070).box(x0, 1.2, z0, x1, H - .3, z1); return; }
  const n = Math.floor((H - 1.5) / .62); p.forEach((A, i) => along(g, A, p[(i + 1) % 4], l => { for (let k = 0; k < n; k++) { const y = 1.3 + k * .62; g.mat(L.PLANK, k % 3 ? 0x93887a : 0x85796a); g.quad2([-.1, y, .02], [l + .1, y, .02], [l + .1, y + .4, .36], [-.1, y + .4, .36]); } for (let k = 0; k < 3; k++) { const y = 1.4 + k * (H - 2) / 3; g.mat(L.TIMBER, 0x8a7d6b).beam([.1, y, -.05], [l - .1, y + (H - 2) / 3, -.05], .1, .14, [0, 0, 1], false); } }));
  g.mat(L.STEEL, 0x5d5a55); for (let y = 1.6; y < H - .8; y += .8) for (let i = 0; i < 7; i++) { const x = lerp(x0 + .5, x1 - .5, i / 6); g.rod([x, y, z0 + .35], [x, y, z1 - .35], .05, .05, 6); } g.mat(L.TIMBER, 0x8a7d6b); for (const z of [z0, z1]) g.box(x0 - .12, H - .2, z - .12, x1 + .12, H, z + .12); for (const x of [x0, x1]) g.box(x - .12, H - .2, z0, x + .12, H, z1); g.mat(L.STEEL, 0x4a4640).rod([x0 + .9, H - .1, z0 + .3], [x0 + .9, H - .1, z1 - .3], .09, .09, 8);
}
/** Wooden awning over the sidewalk: on posts at the curb where it reaches that far, else hung from irons. */
export function canopy(g, [x0, z0, x1, z1], H, P, D) {
  const up = .3, t = .09, posts = z1 - z0 > 2.55, a = x0, b = x1, slope = (y0, y1, face, col, ao) => { g.mat(face, col); g.ao = ao; const q = [[a, y1, z1], [b, y1, z1], [b, y0, z0], [a, y0, z0]]; g.quad(...(ao < 1 ? q.slice().reverse() : q)); g.ao = 1; }; slope(H + up, H, L.TARROOF, 0xffffff, 1); slope(H + up - t, H - t, L.VGROOVE, 0xe8dfca, .62);
  g.mat(L.PAINT, P[1]); g.box(a - .03, H - .24, z1 - .02, b + .03, H + .05, z1 + .05); for (const x of [a - .03, b]) { g.quad2([x, H - .2, z1], [x, H - .2, z0], [x, H + up + .02, z0], [x, H + .05, z1]); }
  const n = Math.max(1, Math.round((b - a) / 3.3)), X = i => lerp(a + .1, b - .1, i / n); if (posts) for (let i = 0; i <= n; i++) { g.mat(L.PAINT, P[1]).cbox(X(i), -.4, z1 - .14, .13, H + .2, .13, 'bt'); if (D) { g.box(X(i) - .1, -.4, z1 - .24, X(i) + .1, .5, z1 - .04, 'b'); for (const s of [-1, 1]) if (X(i) + s * .5 > a && X(i) + s * .5 < b) g.beam([X(i) + s * .05, H - .7, z1 - .14], [X(i) + s * .5, H - .22, z1 - .14], .06, .06, [0, 0, 1], false); } }
  else if (D) { g.mat(L.STEEL, 0x3f3c37); for (let i = 0; i <= n; i++) g.rod([X(i), H + .02, z1 - .1], [X(i), H + 1.25, z0 + .02], .014, .014, 5, false); }
  return posts ? Array.from({ length: n + 1 }, (_, i) => [X(i) - .12, z1 - .26, X(i) + .12, z1 - .02]) : [];
}

// ---- fronts -------------------------------------------------------------------------------------
/** A poster: a painted scene and a line of lettering. */
const poster = (S, k) => S.art('bill|' + k, 74, 104, (g, W, H) => {
  const r = RNG(k * 17 + 3), sky = [['#c7a24a', '#8a3a24'], ['#5f7f94', '#d9c89a'], ['#7a2f28', '#d8a45c'], ['#3f5a4c', '#d5c08c']][k % 4], q = g.createLinearGradient(0, 0, 0, H * .8); q.addColorStop(0, sky[0]); q.addColorStop(1, sky[1]); g.fillStyle = '#efe5c9'; g.fillRect(0, 0, W, H); g.fillStyle = q; g.fillRect(W * .06, H * .05, W * .88, H * .72); g.fillStyle = 'rgba(50,34,22,.55)'; g.beginPath(); g.moveTo(W * .06, H * .77); for (let i = 0; i <= 6; i++) g.lineTo(W * (.06 + .88 * i / 6), H * r.range(.48, .62)); g.lineTo(W * .94, H * .77); g.fill();
  g.fillStyle = '#2a1d16'; for (const [x, s] of k % 2 ? [[.36, 1], [.62, .94]] : [[.5, 1.12]]) { g.beginPath(); g.arc(W * x, H * (.62 - .2 * s), W * .055 * s, 0, 7); g.fill(); g.beginPath(); g.moveTo(W * (x - .09 * s), H * .77); g.lineTo(W * (x - .06 * s), H * (.62 - .14 * s)); g.lineTo(W * (x + .06 * s), H * (.62 - .14 * s)); g.lineTo(W * (x + .1 * s), H * .77); g.fill(); } g.fillStyle = '#7c2418'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `${H * .13}px "League Gothic", "Oswald", "Arial Narrow", sans-serif`; g.fillText(['PHOTO PLAYS', 'DRAMA', 'COMEDY', 'TO-DAY'][k % 4], W / 2, H * .885);
});
/** The front of a picture house: a lobby open to the street, the ticket booth in its middle, doors behind it, posters on the walls, lamps round the opening. */
export function pictureFront(g, s, hd, D, S, deep) {
  const { a, b } = s, x0 = a + .5, x1 = b - .5, top = Math.min(hd - .12, 3.65), c = (x0 + x1) / 2, dep = Math.min(2.2, deep - .12), CR = 0xeee3c8, RED = 0x7d2a20, GR = 0x46604f, bh = 2.35; g.mat(L.PAINT, CR);
  if (S) { const w = .72, h = 1.02; for (const [x, k] of [[a - .0, 0], [b - w, 1]]) if (b - a > 6.5) S.on(g, poster(S, k), x, 1.05, w, h, .14); S.on(g, S.text('5¢', .62, .5, { fg: '#f6e6b4', bg: '#6c241b', px: 60 }), c - .31, .32, .62, .5, .115); S.on(g, S.text('PHOTO PLAYS', 1.3, .24, { fg: '#6c241b', bg: '#f0e6c8', px: 60 }), c - .65, bh - .02, 1.3, .24, .13); }
  if (!D) { rect(g, a, -.6, b, hd, .02); g.mat(L.PAINT, 0x2e241d); rect(g, x0, .05, x1, top, .03); g.mat(L.PAINT, RED); rect(g, c - .62, .02, c + .62, bh, .045); g.mat(L.WINDOW, 0xe8dcc0); g.glow = 150; g.quad([c - .5, 1.05, .055], [c + .5, 1.05, .055], [c + .5, 1.95, .055], [c - .5, 1.95, .055], [.38, 0, .62, .32]); g.glow = 0; return; }
  for (const [p, q] of [[a, x0], [x1, b]]) { g.box(p, -.6, -.2, q, hd, .1, 'kb'); g.mat(L.PAINT, RED).box(p + .06, .3, .1, q - .06, .92, .125, 'k'); g.mat(L.PAINT, CR); } g.box(x0, top, -.2, x1, hd, .1, 'k');
  g.mat(L.VGROOVE, CR); g.quad([x0, -.2, -.2], [x0, -.2, -dep], [x0, top, -dep], [x0, top, -.2]); g.quad([x1, -.2, -dep], [x1, -.2, -.2], [x1, top, -.2], [x1, top, -dep]); g.ao = .75; g.quad([x0, top, -dep], [x1, top, -dep], [x1, top, -.2], [x0, top, -.2]); g.ao = 1; g.mat(L.PAINT, CR); g.push().move(0, 0, -dep); rect(g, x0, -.2, x1, top, 0);
  const P = [CR, 0xf6efdc, RED], w = 1.3; for (const e of [-1, 1]) { const m = e < 0 ? (x0 + c - .5) / 2 : (x1 + c + .5) / 2; for (const f of [-1, 1]) door(g, m + f * w / 4, .16, P, D, { w: w / 2 - .01, h: 2.1, transom: .45 }); } g.pop(); g.mat(L.CONC, 0xcbbfae).quad([x0, .04, .1], [x1, .04, .1], [x1, .16, -dep], [x0, .16, -dep]); g.quad([x0, -.6, .1], [x1, -.6, .1], [x1, .04, .1], [x0, .04, .1]);
  const Q = Array.from({ length: 6 }, (_, i) => { const t = PI / 6 + i * PI / 3; return [c + Math.cos(t) * .62, -.44 + Math.sin(t) * .62]; }); g.mat(L.PAINT, RED).prism(Q, .02, 1.0, { top: false }); g.mat(L.WINDOW, 0xe8dcc0); g.glow = 170; g.prism(Q, 1.0, 1.98, { sides: true, top: false }); g.glow = 0; g.mat(L.PAINT, 0xf6efdc).prism(offsetPoly(Q, .05), 1.96, 2.12); for (const q of Q) g.cbox(q[0], .02, q[1], .07, 2, .07, 'bt'); g.prism(offsetPoly(Q, .07), .98, 1.05); g.mat(L.PAINT, GR).push().move(c, 0, -.44).lathe([[.68, 2.12], [.5, 2.3], [.2, 2.42], [.05, 2.62], [0, 2.7]], 6, true); g.pop();
  g.mat(L.PAINT, 0xf6efdc); g.box(x0 - .1, top - .02, .1, x1 + .1, top + .12, .2, 'k'); const n = Math.round((x1 - x0) / .32); g.mat(L.BULB, 0xffe9bd); g.glow = 210; for (let i = 0; i <= n; i++) g.sphere(lerp(x0, x1, i / n), top - .06, .13, .036, 7, 5); for (const x of [x0 - .1, x1 + .1]) for (let y = 1.2; y < top - .2; y += .32) g.sphere(x, y, .15, .036, 7, 5); g.glow = 0;
}
/** Rails laid along a line of plan points. H(x, z): the ground there. */
function rails(g, line, H) { g.mat(L.STEEL, 0x8f8880, 225); for (const s of [-1, 1]) for (let i = 0; i + 1 < line.length; i++) { const u = (k) => { const a = line[Math.max(0, k - 1)], b = line[Math.min(line.length - 1, k + 1)], l = dist(a, b); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }, q = (k, d) => { const n = u(k), x = line[k][0] + n[0] * d, z = line[k][1] + n[1] * d; return [x, H(x, z) + .045, z]; }, d = s * .7175; g.quad(q(i, d + .036), q(i + 1, d + .036), q(i + 1, d - .036), q(i, d - .036)); g.quad(q(i, d - .036), q(i + 1, d - .036), q(i + 1, d + .036), q(i, d + .036)); } }
/** The doors of a car barn: one opening to a track, leaves folded back inside, a car waiting in one of them, and the curves out to the avenue. */
export function carDoors(g, s, hd, W, D, S, { T }) {
  const { a, b } = s, n = Math.max(1, Math.round((b - a) / 3.7)), w = (b - a) / n, h = hd - .1, dep = 16.4, LEAF = 0x5b4a38, C = i => a + w * (i + .5);
  if (S && s.no) S.on(g, S.text(String(s.no), .5, .2, { fg: '#ecd394', shade: '#1c1610', px: 40 }), C(0) - .25, hd + .15, .5, .2, .05);
  if (!D) { for (let i = 0; i < n; i++) { g.mat(L.PAINT, 0x2a231d); rect(g, C(i) - w / 2 + .35, 0, C(i) + w / 2 - .35, h, .03); } if (S) { g.push().move(C(n > 2 ? 1 : 0), .05, -8.5); parked(g, SHATTUCK, T.fit, SHATTUCK.nums[6], T.fit.signs); g.pop(); } return; }
  for (let i = 0; i <= n; i++) { const x = a + w * i; g.mat(W[0], W[1]).box(Math.max(a, x - .33), -.8, -.4, Math.min(b, x + .33), hd, 0, i ? i === n ? 'br' : 'b' : 'bl'); } g.mat(L.STEEL, 0x5a4438).box(a + .012, h - .22, -.36, b - .012, hd + .02, .03, 'k');
  g.mat(L.PLANK, 0x6d6252); g.ao = .6; g.quad([a, .02, 0], [b, .02, 0], [b, .02, -dep], [a, .02, -dep]); g.mat(L.BRICK, 0xa09086); g.ao = .34; g.quad([a + .03, 0, 0], [a + .03, 0, -dep], [a + .03, hd, -dep], [a + .03, hd, 0]); g.quad([b - .03, 0, -dep], [b - .03, 0, 0], [b - .03, hd, 0], [b - .03, hd, -dep]); g.mat(L.PLANK, DARK); g.ao = .2; rect(g, a, 0, b, hd, -dep); g.quad([a, hd, -dep], [b, hd, -dep], [b, hd, 0], [a, hd, 0]); g.ao = 1;
  const v = g.world([C(0), 0, 0]), f = [v[0], v[2]], line = STREETS.telegraph.p; let near = 1e9; for (let i = 1; i < line.length; i++) near = Math.min(near, segDist(f[0], f[1], line[i - 1], line[i])); near = near - gauge('telegraph', f[0]) + .04; const R = near - .8;
  for (let i = 0; i < n; i++) { const c = C(i), pts = [[c, -dep], [c, -8], [c, 0], [c, .8]]; if (R > 6) for (let k = 1; k <= 14; k++) { const t = k / 14 * PI / 2; pts.push([c + R - R * Math.cos(t), .8 + R * Math.sin(t)]); } rails(g, pts, (x, z) => { if (z <= 0) return 0; const q = g.world([x, 0, z]); return T.H(q[0], q[2]) - (z > 3.6 ? .15 : 0) - v[1]; });
    if (i === n - 1) for (const e of [-1, 1]) leaf(g, e < 0 ? c - w / 2 + .33 : c + .01, .05, e < 0 ? c - .01 : c + w / 2 - .33, h - .24, -.14, LEAF, D); else for (const e of [-1, 1]) { g.push().move(c + e * (w / 2 - .36), 0, -.42).rotY(PI / 2); leaf(g, 0, .05, 1.45, h - .24, -.03, LEAF, D); g.pop(); } }
  g.push().move(C(n > 2 ? 1 : 0), .05, -8.5); parked(g, SHATTUCK, T.fit, SHATTUCK.nums[6]); g.pop();
}
/** Street front of a works: an office door and tall windows between brick piers. */
export function works(g, s, hd, W, P, D, S) {
  const { a, b } = s, l = b - a, n = Math.max(3, Math.round(l / 3.3)), k = n >> 1, w = l / n, h = Math.min(2.5, hd - 1.75); for (let i = 0; i < n; i++) { const c = a + w * (i + .5); if (i === k) { for (const e of [-1, 1]) door(g, c + e * .43, .12, P, D, { w: .84, h: 2.3, transom: hd - 3.1 }); g.mat(L.CONC, 0xcfc6b6).box(c - 1.1, -.6, 0, c + 1.1, .12, .45, 'k'); if (S && s.no) S.on(g, S.text(String(s.no), .5, .2, { fg: '#ecd394', shade: '#1c1610', px: 40 }), c - .25, 2.62, .5, .2, .1); } else { win(g, c, 1.1, w - 1.25, h, P, D, { mun: 4, rows: 3, lit: 60 }); if (D) { g.mat(L.CONC, 0xd9d0bf); g.box(c - w / 2 + .42, 1.1 + h + .16, 0, c + w / 2 - .42, 1.1 + h + .42, .05, 'k'); g.box(c - w / 2 + .42, .92, 0, c + w / 2 - .42, 1.02, .1, 'k'); } } }
  if (D) { g.mat(W[0], W[1]); for (let i = 0; i <= n; i++) g.box(a + w * i - .26, -.8, 0, a + w * i + .26, hd - .05, .11, 'kb'); g.mat(L.CONC, 0xd9d0bf).box(a - .02, hd - .05, 0, b + .02, hd + .05, .15, 'k'); }
}
