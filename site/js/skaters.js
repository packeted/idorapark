// The skaters: clamp-on roller skates with wooden wheels, and two floors to go round on them, the great hall's and the open one.
//
// The survey of 1911 writes "Roller Skating Rink" across the open floor. Everybody goes round the same way, to the left, in lanes: whoever
// shares a lane shares its pace, so nobody rolls through anybody. A visitor on the floor is given a berth, and whoever has to swing out for one is given
// room by the next lane in turn. What goes on in the middle is in rinkshow.js.
import * as THREE from './three.js';
import { L } from './mat.js';
import { Geo } from './geo.js';
import { Figures, Pose, SKATE } from './people.js';
import { S } from './kit.js';
import { HALL_IN, OPEN_Y } from './rink.js';
import { RinkShow, Rail } from './rinkshow.js';
import { RNG, lerp, polyArea, walkLine } from './util.js';
const STEP = .5, SWAY = .12, ROOM = .95, NEAR = 45 * 45, POSED = 70 * 70;
/** Lanes on either floor: distance from its edge, pace in metres a second, how many go round in it alone or two by two. */
const OPEN = [[1.9, 2.5, 9], [3.5, 3.2, 9], [5.3, 2.8, 8], [7.3, 3.6, 7], [9.6, 2.9, 5]], HALL = [[2.8, 2.7, 6], [4.5, 3.3, 5], [6.5, 2.9, 4]], INNER = [[8.9, 2.4, 3]];
/** The way round the open floor: its outline, but past the soft-drinks counter in one sweep. */
const ROUND = [[523, 986], [500, 1117], [543.5, 1176], [671, 1200], [811.5, 1243.5], [853, 1004], [738, 1018], [700, 1039], [606, 1022]];
/** The hall without the first m metres of its north end, where the wing's end wall and a short wall under the gable stand in the way. */
const south = (m) => [0, 1].map(i => [0, 1].map(k => lerp(HALL_IN[i][k], HALL_IN[3 - i][k], m / 74))).concat([HALL_IN[2], HALL_IN[3]]);
/** Lanes at these distances (rising) from the edge of a floor, each a ring of points STEP apart: x, z, direction, and how sharply it turns to the left. The edge is moved in
 *  a little at a time and smoothed as it goes, so that the lanes stay side by side round every corner. */
export function lanes(poly, dist) {
  const ring = (q) => { const o = []; walkLine(q, STEP, (x, z) => o.push([x, z]), true); if (Math.hypot(o[0][0] - o[o.length - 1][0], o[0][1] - o[o.length - 1][1]) < STEP * .5) o.pop(); return o; }, near = (q, i) => q[(i + q.length) % q.length], soften = (q, n) => { for (let k = 0; k < n; k++) q = q.map((p, i) => { const a = near(q, i - 1), b = near(q, i + 1); return [p[0] * .5 + (a[0] + b[0]) * .25, p[1] * .5 + (a[1] + b[1]) * .25]; }); return ring(q); };
  let q = poly.map(p => S(...p)), d = 0; if (polyArea(q) > 0) q.reverse(); q = soften(ring(q), 90); // against the clock, seen from above
  return dist.map(to => {
    while (d < to) { const h = Math.min(.25, to - d); d += h; q = q.map((p, i) => { const a = near(q, i - 2), b = near(q, i + 2), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [p[0] + (b[1] - a[1]) / l * h, p[1] - (b[0] - a[0]) / l * h]; }); q = soften(q, 14); }
    const o = q.map(p => [p[0], p[1], 0, 0, 0]); o.forEach((p, i) => { const a = near(q, i - 2), b = near(q, i + 2), l = Math.hypot(b[0] - a[0], b[1] - a[1]); p[2] = (b[0] - a[0]) / l; p[3] = (b[1] - a[1]) / l; }); o.forEach((p, i) => { const a = near(o, i - 5), b = near(o, i + 5); p[4] = (b[2] * a[3] - b[3] * a[2]) / (10 * STEP); }); return o;
  });
}
/** One skate, its origin on the sole under the ankle: a plate in two parts on a bar, clamps for the sole, a heel cup and a strap, four boxwood wheels. */
function skate() {
  const g = new Geo(1024), W = 0x9b8a6e; g.ao = .62; g.mat(L.STEEL, 0x6a6c6e, 150); g.box(-.041, -.009, -.168, .041, -.002, -.045); g.box(-.033, -.009, -.012, .033, -.002, .090); g.box(-.013, -.017, -.125, .013, -.009, .055, 't');
  for (const s of [-1, 1]) g.box(Math.min(s * .044, s * .052), -.006, -.138, Math.max(s * .044, s * .052), .016, -.098); g.box(-.030, -.004, .088, .030, .036, .095);
  g.ao = .45; for (const z of [-.118, .046]) { g.box(-.017, -.040, z - .013, .017, -.012, z + .013, 't'); g.rod([-.050, -.043, z], [.050, -.043, z], .0055, .0055, 6); for (const s of [-1, 1]) g.mat(L.PAINT, W, 110).rod([s * .021, -.043, z], [s * .046, -.043, z], .027, .027, 14).mat(L.STEEL, 0x6a6c6e, 150); }
  g.ao = .7; g.mat(L.PAINT, 0x2c1c0e, 90).push().move(0, .072, .004).scale(1, 1, 1.2).lathe([[.053, -.010], [.054, .010]], 10, true).pop(); return g;
}
/** The dark close under a skate, where the sky does not reach: it is what sets somebody down on a floor in the shade. */
const shade = (n) => new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4,
  vertexShader: 'varying vec2 vQ; void main(){ vQ=uv*2.-1.; gl_Position=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 vQ; void main(){ float d=1.-length(vQ); if(d<=0.) discard; gl_FragColor=vec4(0.,0.,0.,.86*d*d*(3.-2.*d)); }' }), n);
export class Skaters {
  constructor(crowd, mul = 1) {
    const { P, r } = crowd; this.floor = P.rinkY; this.crowd = crowd; const all = [], some = (n, r) => { for (let i = 0; i < n; i++) { const f = crowd.one(r.pick(['man', 'woman', 'man', 'woman', 'boy', 'girl']), {}); f.k0 = r(); f.k1 = r(); f.ph = r() * 6; all.push(f); } };
    const total = [...OPEN, ...HALL, ...INNER].reduce((s, q) => s + Math.round(q[2] * mul), 0), pairs = Math.round(total / 4); some(Math.round(46 * mul), r); const own = crowd.r = RNG(1907); some(Math.max(0, total + pairs - all.length), own); crowd.r = r;
    // two by two: a man and a woman as a rule, or two children; the rest skate alone
    const by = (...k) => { const i = all.findIndex(f => !f.taken && k.includes(f.kind.name)); if (i < 0) return null; all[i].taken = true; return all[i]; }, sets = [];
    for (let i = 0; i < pairs; i++) { const kids = i % 4 === 3, a = by(...kids ? ['girl', 'boy'] : ['woman']), b = by(...kids ? ['girl', 'boy'] : ['man']); if (a && b) sets.push([b, a]); else for (const f of [a, b]) if (f) f.taken = false; } for (const f of all) if (!f.taken) sets.push([f]);
    for (let i = sets.length - 1; i > 0; i--) { const j = own.int(0, i); [sets[i], sets[j]] = [sets[j], sets[i]]; }
    this.lanes = [[ROUND, OPEN], [south(2.7), HALL], [south(6.2), INNER]].flatMap(([poly, list]) => { const L = lanes(poly, list.map(q => q[0])); return list.map(([d, v, n], i) => ({ L: L[i], v, n, d, y: this.floor + (poly === ROUND ? OPEN_Y : 0), sets: [] })); });
    { let i = 0, left = this.lanes.map(l => Math.round(l.n * mul)); for (const s of sets) { let k = 0; while (left[i] <= 0 && k++ < left.length) i = (i + 1) % left.length; if (left[i] <= 0) break; this.lanes[i].sets.push(s); left[i]--; i = (i + 1) % left.length; } }
    this.units = this.lanes.flatMap(lane => { const n = lane.sets.length, gap = lane.L.length / n; return lane.sets.map((who, i) => ({ who, lane, at: (i + (who[0].k0 - .5) * .5) * gap, sway: Math.min(1.6, gap * .12), sd: who[0].sd, q: Math.min(...who.map(f => f.q)), dg: 0, side: 0 })); });
    const used = new Set(); for (const u of this.units) u.who.forEach((f, i) => { used.add(f); f.a[30] = -1; const m = f.kind.name; if (u.who.length > 1) { f.sta = 4 - i; /* he is on her left */ f.off = i ? .34 : -.34; f.hold = [.86 * Math.max(...u.who.map(f => f.s)), .34]; } else { f.sta = m === 'man' ? (f.k1 < .4 ? 1 : 0) : f.k1 > .82 ? 2 : 0; f.off = (f.k1 - .5) * .3; } });
    for (const f of all) if (!used.has(f)) f.on = false; this.list = [...used];
    crowd.r = RNG(1884); this.show = new RinkShow(crowd, this.middle(OPEN.length - 1), this.middle(this.lanes.length - 1)); this.rail = new Rail(crowd, this.show, this.floor, Math.round(40 * mul)); crowd.r = r; this.guest = null;
    const room = (this.list.length + this.show.list.length + 1) * 2, m = this.mesh = new THREE.InstancedMesh(skate().build(), crowd.mat, room); m.name = 'skates'; m.castShadow = m.receiveShadow = true; this.dark = shade(room); this.dark.name = 'under the skates'; for (const o of [m, this.dark]) { o.count = 0; o.visible = false; o.frustumCulled = false; o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); crowd.scene.add(o); } this.update(0, 0, 0, 0, 0, 1);
  }
  /** The free middle inside a lane: where it is, which way it is long, and how high its floor lies. */
  middle(i) { const { L, y } = this.lanes[i], n = L.length, c = L.reduce((s, p) => [s[0] + p[0] / n, s[1] + p[1] / n], [0, 0]); let xx = 0, xz = 0, zz = 0; for (const p of L) { const a = p[0] - c[0], b = p[1] - c[1]; xx += a * a; xz += a * b; zz += b * b; } const t = Math.atan2(2 * xz, xx - zz) / 2; return { x: c[0], z: c[1], dx: Math.cos(t), dz: Math.sin(t), y }; }
  /** Somebody at x, z steps or rolls out of the way of whoever is there: the point beside them, and who it was. */
  apart(x, z, y, room = .62) { this.met = null; if (Math.abs(y - this.floor) > 1) return [x, z]; for (const l of [this.list, this.show.list]) for (const f of l) { if (!f.on) continue; const dx = x - f.x, dz = z - f.z, d = Math.hypot(dx, dz), r = room * Math.min(1, .35 + f.s * .65); if (d < r && d > 1e-4) { x += dx / d * (r - d); z += dz / d * (r - d); this.met = f; } } return [x, z]; }
  /** Everybody a little farther round, in step with the time that has passed; lv: how full the park is. */
  update(dt, t, px, py, pz, lv) {
    const F = this.floor, here = Math.abs(py - F - 1.6) < 1.6, m = this.mesh, M = m.instanceMatrix.array; let k = 0;
    for (const u of this.units) {
      const on = u.q < lv * 1.1, { L, v } = u.lane, n = L.length; u.at = (u.at + v * dt / STEP) % n; /* those who are not here yet keep their place in the round */ for (const f of u.who) f.on = on; if (!on) { u.dg = u.give = u.side = 0; continue; }
      const w = (u.at + u.sway * Math.sin(t * .15 + u.sd) + n) % n, i = Math.floor(w), e = w - i, a = L[i % n], b = L[(i + 1) % n], x = lerp(a[0], b[0], e), z = lerp(a[1], b[1], e); let dx = lerp(a[2], b[2], e), dz = lerp(a[3], b[3], e); const l = Math.hypot(dx, dz); dx /= l; dz /= l;
      // round somebody who stands in the way, begun some steps before: to the side that is nearer, near the rail rather to the inside, and once chosen it stays
      let go = 0; if (here) { const X = px - x, Z = pz - z, s = X * dx + Z * dz, p = Z * dx - X * dz, r = ROOM + (u.who.length > 1 ? .4 : 0); if (s > -1.6 && s < 5.5 && Math.abs(p) < r + (u.side ? .3 : 0)) { u.side ||= p > (u.lane.d < 5 ? -.5 : 0) || u.lane.d < 3 ? -1 : 1; go = p + u.side * r; } else u.side = 0; } else u.side = 0; go ||= u.give || 0; u.give = 0; u.to = go; u.dg += (go - u.dg) * Math.min(1, dt * (go ? 3.2 : 1.2)); u.x = x; u.z = z; u.dx = dx; u.dz = dz;
      const first = u.who[0], rate = v * 1.25 / Math.sqrt(first.s), R = Math.atan2(-dx, -dz), turn = Math.atan(v * v * lerp(a[4], b[4], e) / 9.81); first.ph += dt * rate; const ph = first.ph, off = SWAY * Math.sin(ph) + u.dg, h = R - Math.atan(SWAY * rate / v * Math.cos(ph));
      for (const f of u.who) {
        const o = off + f.off; f.x = x - dz * o; f.z = z + dx * o; f.r = h; const D = (f.x - px) ** 2 + (f.z - pz) ** 2; f.ph = ph; if (D < POSED || !f.foot) f.up = Pose.skate(f, ph, .05 * Math.cos(ph) - turn * .6); f.fl = u.lane.y; f.y = f.fl + f.up * f.s; Figures.stand(f); if (D < NEAR) k = this.shoe(f, M, k);
      }
    }
    // two who pass each other in neighbouring lanes each move over a little, and whoever swings out round the visitor takes room in the next lane: there they move over by as much as is missing
    for (const u of this.units) if (u.who[0].on) for (const w of this.units) { if (w.side || w.lane === u.lane || w.lane.y !== u.lane.y || !w.who[0].on) continue; const D = u.side && Math.abs(u.to) > Math.abs(u.dg) ? u.to : u.dg, X = u.x - u.dz * D - w.x, Z = u.z + u.dx * D - w.z, s = X * w.dx + Z * w.dz, p = Z * w.dx - X * w.dz, need = 1.22 + (u.who.length + w.who.length - 2) * .34; if (Math.abs(s) < 3.2 && Math.abs(p) < need) w.give = p > 0 ? Math.min(w.give, p - need) : Math.max(w.give, Math.min(p + need, w.lane.d - 1.3)); }
    { const A = this.show.open, B = this.show.hall, d = Math.min(Math.hypot(px - A.x, pz - A.z), Math.hypot(px - B.x, pz - B.z)); this.show.update(dt, lv, d < 110); this.rail.update(dt, t, lv, d < 90); if (d < 80) for (const f of this.show.list) if (f.on && f.foot && (f.x - px) ** 2 + (f.z - pz) ** 2 < NEAR) k = this.shoe(f, M, k); if (this.guest?.foot) k = this.shoe(this.guest, M, k); }
    for (const o of [m, this.dark]) { o.count = k; o.visible = k > 0; if (k) { o.instanceMatrix.clearUpdateRanges(); o.instanceMatrix.addUpdateRange(0, k * 16); o.instanceMatrix.needsUpdate = true; } }
  }
  /** Skates under both of somebody's feet and the dark beneath them, from entry k of the lists on. */
  shoe(f, M, k) {
    const a = f.a, N = this.dark.instanceMatrix.array, small = f.kind.name === 'woman' || f.kind.name === 'girl', side = small ? -.015 : .002, len = small ? .88 : 1, wide = small ? .84 : 1;
    for (let i = 0; i < 2; i++, k++) {
      const F = f.foot, q = i * 4, c = Math.cos(F[q + 3]), s = Math.sin(F[q + 3]), e = f.tip ? f.tip[i] : 0, C = Math.cos(e), E = Math.sin(e), ox = (i ? 1 : -1) * side, tx = F[q] + c * ox, ty = F[q + 1] - .07 * C, tz = F[q + 2] - s * ox - .07 * E, o = k * 16; // e: how far the foot is tipped back
      for (let j = 0; j < 3; j++) { const X = a[j * 4], Y = a[j * 4 + 1], Z = a[j * 4 + 2]; M[o + j] = (X * c - Z * s) * wide; M[o + 4 + j] = Y * C + Z * E; M[o + 8 + j] = (X * s - Y * E + Z * c * C) * len; M[o + 12 + j] = X * tx + Y * ty + Z * tz + a[j * 4 + 3]; } M[o + 3] = M[o + 7] = M[o + 11] = 0; M[o + 15] = 1;
      const up = f.y + (ty - SKATE) * f.s - f.fl + Math.abs(E) * .12, wd = (small ? .36 : .30) * Math.max(0, 1 - up * 9), lg = (small ? .46 : .48) * Math.max(0, 1 - up * 9); for (let j = 0; j < 3; j++) { N[o + j] = M[o + j] * wd; N[o + 4 + j] = j === 1 ? 1 : 0; N[o + 8 + j] = j === 1 ? 0 : M[o + 8 + j] / len * lg; N[o + 12 + j] = j === 1 ? f.fl + .003 : M[o + 12 + j] - M[o + 8 + j] * .036; } N[o + 3] = N[o + 7] = N[o + 11] = 0; N[o + 15] = 1;
    } return k;
  }
  /** The noise of all the wheels as heard from p, for gamesound.js: where it comes from, how loud, and at what pace. Each group is weighed by how loud it is over there. */
  roll(p) {
    const far = (d) => 4 / (4 + 1.2 * Math.max(0, d - 4)), o = [0, 0, 0]; let e = 0; for (const u of this.units) { const f = u.who[0]; if (!f.on) continue; const g = far(Math.hypot(f.x - p.x, f.fl - p.y, f.z - p.z)) ** 2; e += g * u.who.length; o[0] += f.x * g * u.who.length; o[1] += f.fl * g * u.who.length; o[2] += f.z * g * u.who.length; }
    if (e < .02) return null; const q = o.map(v => v / e); return [...q, Math.min(3, .24 * Math.sqrt(e) / far(Math.hypot(q[0] - p.x, q[1] - p.y, q[2] - p.z))), 5];
  }
  /** For the checks: how far every wheel stands off the floor now, foot by foot. */
  gaps() { const o = []; for (const f of this.list) if (f.on) for (let i = 0; i < 2; i++) o.push({ f, i, gap: f.y + (f.foot[i * 4 + 1] - .07 - SKATE) * f.s - f.fl }); return o; }
}
