// Past the edge of the survey sheets the town carries on as typical blocks: a street lattice in line with the
// surveyed one, houses copied from surveyed neighbors close in, and small plain ones out toward the bay and hills.
import * as THREE from './three.js';
import { L } from './mat.js';
import { Geo } from './geo.js';
import { STREETS, NEAR, SEA } from './world.js';
import { RNG, lerp, inPoly, segDist, polyCenter } from './util.js';
/** The lattice, in sheared coordinates: U runs along the cross streets, V across them. The far ground's shader paints the same one. */
export const LAT = { U0: -281.9, PU: 236.3, V0: -359, PV: 88, su: .015, sv: .056, half: 9.15 };
const K = 1 - LAT.su * LAT.sv, toXZ = (U, V) => { const x = (U - LAT.su * V) / K; return [x, V - LAT.sv * x]; }, TURN = Math.atan(-LAT.sv);
const lots = (r, w) => { const o = []; for (let u = 1.5; ;) { const l = r.range(9.8, 14.5); if (u + l > w - 1) break; o.push([u + l / 2, l]); u += l; } return o; };

/** Give the unsurveyed corners of the ground plan blocks and houses of their own. Returns how many houses were added. */
export function fillNear(W) {
  const r = RNG(5811), surveyed = W.blocks.slice(), DW = '1BHG2C3F4', all = W.houses.filter(h => DW.includes(h.k) && h.f !== undefined), rail = Object.values(STREETS).filter(s => s.p);
  const shape = all.map(h => { const f = h.f ?? 3, q = h.r[0], w = f === 3 || f === 1 ? q[2] - q[0] : q[3] - q[1], d = f === 3 || f === 1 ? q[3] - q[1] : q[2] - q[0], front = f === 3 ? q[3] : f === 1 ? -q[1] : f === 2 ? q[2] : -q[0], back = f === 3 ? -q[1] : f === 1 ? q[3] : f === 2 ? -q[0] : q[2]; return { h, w, d, front, back }; }).filter(s => s.w > 5.5 && s.w < 10.8 && s.d > 8 && s.d < 19 && s.h.s - s.front < 12);
  const blocked = (x, z, close) => {
    if (x < NEAR[0] + 14 || x > NEAR[2] - 14 || z < NEAR[1] + 14 || z > NEAR[3] - 14) return true;
    for (const b of close) { const q = b.bb; if (x < q[0] - 19 || x > q[2] + 19 || z < q[1] - 19 || z > q[3] + 19) continue; if (inPoly(x, z, b.p)) return true; for (let i = 0, n = b.p.length; i < n; i++) if (segDist(x, z, b.p[i], b.p[(i + 1) % n]) < 18.3) return true; }
    for (const s of rail) for (let i = 0; i < s.p.length - 1; i++) if (segDist(x, z, s.p[i], s.p[i + 1]) < s.w / 2) return true;
    return Math.hypot(x - 420, z + 704) < 48;                      // the ornamental lake
  };
  const run = (n, ok) => { let a = -1, best = null; for (let i = 0; i <= n; i++) { if (i < n && ok(i)) { if (a < 0) a = i; } else if (a >= 0) { if (!best || i - a > best[1] - best[0]) best = [a, i]; a = -1; } } return best; };
  let id = 0, added = 0;
  for (let i = -6; i <= 6; i++) for (let j = -11; j <= 14; j++) {
    const u0 = LAT.U0 + i * LAT.PU + LAT.half, u1 = u0 + LAT.PU - 2 * LAT.half, v0 = LAT.V0 + j * LAT.PV + LAT.half, v1 = v0 + LAT.PV - 2 * LAT.half, nu = 36, nv = 14, E = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(q => toXZ(...q)), X = E.map(q => q[0]), Z = E.map(q => q[1]), close = surveyed.filter(b => b.bb[0] - 19 < Math.max(...X) && b.bb[2] + 19 > Math.min(...X) && b.bb[1] - 19 < Math.max(...Z) && b.bb[3] + 19 > Math.min(...Z)), g = Array.from({ length: nu }, (_, a) => Array.from({ length: nv }, (_, b) => !blocked(...toXZ(lerp(u0, u1, (a + .5) / nu), lerp(v0, v1, (b + .5) / nv)), close)));
    const cu = run(nu, a => g[a].every(Boolean)), cv = run(nv, b => g.every(c => c[b])); let R = null; if (cu && (cu[1] - cu[0]) * (u1 - u0) / nu > 32) R = [lerp(u0, u1, cu[0] / nu), v0, lerp(u0, u1, cu[1] / nu), v1]; else if (cv && (cv[1] - cv[0]) * (v1 - v0) / nv > 32) R = [u0, lerp(v0, v1, cv[0] / nv), u1, lerp(v0, v1, cv[1] / nv)]; if (!R) continue;
    const p = [[R[0], R[1]], [R[2], R[1]], [R[2], R[3]], [R[0], R[3]]].map(q => toXZ(...q)), xs = p.map(q => q[0]), zs = p.map(q => q[1]), B = { kind: 'block', id: 'typical' + id++, p, fill: 1, bb: [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)], c: polyCenter(p) }; W.blocks.push(B);
    const dense = r.range(.34, .8); for (const south of [0, 1]) for (const [u, lw] of lots(r, R[2] - R[0])) {
      if (!r.chance(dense) || (!south && R[3] - R[1] < 44)) continue; let s = null; for (let k = 0; k < 12 && !s; k++) { const t = r.pick(shape); if (t.w < lw - 1.8) s = t; } if (!s) continue;
      const a = TURN + (south ? 0 : Math.PI), gap = r.range(3.4, 6.2), so = s.front + gap, P = toXZ(R[0] + (south ? u : R[2] - R[0] - u), south ? R[3] : R[1]), h = { ...s.h, b: B.id, fill: 1, x: +(P[0] + Math.sin(a) * so).toFixed(2), z: +(P[1] - Math.cos(a) * so).toFixed(2), a: a - [Math.PI / 2, Math.PI, -Math.PI / 2, 0][s.h.f ?? 3], s: so }; W.houses.push(h); added++;
      if (r.chance(.3)) { const bk = so + s.back + r.range(5, 9), side = r.range(-2.5, 2.5); W.houses.push({ kind: 'b', b: B.id, fill: 1, k: '-', x: P[0] + Math.sin(a) * bk + Math.cos(a) * side, z: P[1] - Math.cos(a) * bk + Math.sin(a) * side, a, f: 3, s: bk, r: [[-r.range(1.3, 2.4), -r.range(1.4, 2.2), r.range(1.3, 2.4), r.range(1.4, 2.2)]] }); }
    }
  }
  return added;
}

// ---- farther out ----------------------------------------------------------------------------------
const PAINT = [[0xe9dcb6, 0xf6f1e2], [0xd8bd83, 0xf0e4c4], [0xb9bdb6, 0xf4f2ea], [0xa9b18c, 0xf0ead2], [0xf1ede0, 0xfbf8ef], [0xafc0c4, 0xf5f3ea], [0xd3a596, 0xf5ead9], [0x8d8a62, 0xeae0c0], [0x9c6b4b, 0xe6d3ae], [0x98a59a, 0xf0eee0]];
/** A house of about forty triangles: body, roof, porch and a few windows. */
function tiny(g, r) {
  const [C, T] = r.pick(PAINT), w = r.range(6.6, 9.4), d = r.range(10, 14.5), two = r.chance(.28), h = two ? 6.4 : 3.9, x = w / 2, z = d / 2, up = r.range(2.1, 3.1), e = .5, roof = r.pick([0xffffff, 0xe6dcd2, 0xd8d0c8]);
  g.mat(L.CLAP, C).box(-x, -1.2, -z, x, h, z, 'bt'); g.mat(L.ROOF, roof);
  if (r.chance(.5)) { g.quad([-x - e, h - .2, z + e], [x + e, h - .2, z + e], [x * .25, h + up, z * .3], [-x * .25, h + up, z * .3]); g.quad([x + e, h - .2, z + e], [x + e, h - .2, -z - e], [x * .25, h + up, -z * .3], [x * .25, h + up, z * .3]); g.quad([x + e, h - .2, -z - e], [-x - e, h - .2, -z - e], [-x * .25, h + up, -z * .3], [x * .25, h + up, -z * .3]); g.quad([-x - e, h - .2, -z - e], [-x - e, h - .2, z + e], [-x * .25, h + up, z * .3], [-x * .25, h + up, -z * .3]); g.quad([-x * .25, h + up, z * .3], [x * .25, h + up, z * .3], [x * .25, h + up, -z * .3], [-x * .25, h + up, -z * .3]); }
  else { g.quad([x + e, h - .2, z + e], [x + e, h - .2, -z - e], [0, h + up * 1.25, -z - e], [0, h + up * 1.25, z + e]); g.quad([-x - e, h - .2, -z - e], [-x - e, h - .2, z + e], [0, h + up * 1.25, z + e], [0, h + up * 1.25, -z - e]); g.mat(L.SHINGLE, C); g.tri([-x, h, z], [x, h, z], [0, h + up * 1.15, z]); g.tri([x, h, -z], [-x, h, -z], [0, h + up * 1.15, -z]); }
  g.mat(L.PAINT, T).box(-x * .9, -.6, z, x * .3, .5, z + 2, 'b'); g.quad([-x * .95, 2.9, z + 2.2], [x * .35, 2.9, z + 2.2], [x * .35, 3.6, z], [-x * .95, 3.6, z]); for (const q of [-x * .85, x * .25]) g.cbox(q, .5, z + 1.85, .2, 2.4, .2, 'bt');
  g.mat(L.WINDOW, 0xf0ead8); g.glow = 120; const pane = (a, b, c, f) => { g.seed = r.int(0, 255); g.quad(a, b, c, f, [0, 0, 1, 1]); };
  for (const s of [-1, 1]) for (const q of [-.5, 0, .5]) for (const y of two ? [1.2, 4.1] : [1.2]) { const X = s * (x + .03), a = q * d * .6; s > 0 ? pane([X, y, a + .5], [X, y, a - .5], [X, y + 1.6, a - .5], [X, y + 1.6, a + .5]) : pane([X, y, a - .5], [X, y, a + .5], [X, y + 1.6, a + .5], [X, y + 1.6, a - .5]); }
  for (const y of two ? [1.2, 4.1] : [1.2]) pane([x * .45, y, z + .03], [x * .85, y, z + .03], [x * .85, y + 1.7, z + .03], [x * .45, y + 1.7, z + .03]);
}
/** Instanced houses on the lattice from the edge of the modelled ground out to about two and a half kilometres. */
export class FarTown {
  constructor(scene, W, mat, trees) {
    const r = RNG(909), c = [-205, -245], R1 = 2500, SECT = 12, sect = Array.from({ length: SECT }, () => []), rail = Object.values(STREETS).filter(s => s.p), o = new THREE.Object3D(); this.meshes = []; let n = 0;
    for (let i = -13; i <= 14; i++) for (let j = -31; j <= 33; j++) {
      const u0 = LAT.U0 + i * LAT.PU + LAT.half, v0 = LAT.V0 + j * LAT.PV + LAT.half, w = LAT.PU - 2 * LAT.half, d = LAT.PV - 2 * LAT.half, m = toXZ(u0 + w / 2, v0 + d / 2), dist = Math.hypot(m[0] - c[0], m[1] - c[1]); if (dist > R1) continue; const y0 = W.terr(...m); if (y0 < SEA + 4 || y0 > 95) continue;
      const near = m[0] > NEAR[0] - 90 && m[0] < NEAR[2] + 90 && m[1] > NEAR[1] - 30 && m[1] < NEAR[3] + 30, dense = lerp(.82, .42, dist / R1) * (y0 > 45 ? .55 : 1) * r.range(.55, 1.1);
      for (const south of [0, 1]) for (const [u] of lots(r, w)) {
        if (!r.chance(dense)) continue; const back = r.range(9.5, 13), p = toXZ(u0 + u, south ? v0 + d - back : v0 + back); if (near && p[0] > NEAR[0] - 12 && p[0] < NEAR[2] + 12 && p[1] > NEAR[1] - 12 && p[1] < NEAR[3] + 12) continue;
        let on = false; for (const s of rail) for (let k = 0; k < s.p.length - 1 && !on; k++) on = segDist(p[0], p[1], s.p[k], s.p[k + 1]) < s.w / 2 + 8; if (on) continue;
        o.position.set(p[0], W.terr(...p) - .1, p[1]); o.rotation.set(0, -TURN + (south ? 0 : Math.PI), 0); o.scale.setScalar(1); o.updateMatrix(); sect[Math.floor((Math.atan2(p[1] - c[1], p[0] - c[0]) / (2 * Math.PI) + .5) * SECT) % SECT].push(o.matrix.clone()); n++;
        if (r.chance(.34)) { const q = toXZ(u0 + u + r.range(-5, 5), v0 + d / 2 + r.range(-12, 12)); trees.add(r.pick(['plum', 'acacia', 'euc', 'elm', 'cypress', 'pepper']), q[0], q[1], r.range(.6, 1.05), { y: W.terr(...q) - .2 }); }
      }
    }
    const KIND = 4; sect.forEach((list, s) => { for (let k = 0; k < KIND; k++) { const mine = list.filter((_, i) => i % KIND === k); if (!mine.length) continue; const g = new Geo(256); tiny(g, RNG(s * 17 + k * 5 + 3)); const me = new THREE.InstancedMesh(g.build(), mat, mine.length); mine.forEach((m, i) => me.setMatrixAt(i, m)); me.computeBoundingSphere(); me.castShadow = false; me.receiveShadow = true; me.matrixAutoUpdate = false; scene.add(me); this.meshes.push(me); } }); this.count = n;
  }
  set visible(v) { for (const m of this.meshes) m.visible = v; }
}
