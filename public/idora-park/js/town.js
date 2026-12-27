// The neighborhood around the park: blocks of surveyed buildings at two levels of detail, yards and fences,
// poles and wires, car tracks, water tanks, the ball park and the Key Route stops.
import * as THREE from './three.js';
import { L, SIZE } from './mat.js';
import { Geo, squares } from './geo.js';
import { RAISE, WALK, STREETS, WIRED, gauge, inNear } from './world.js';
import { building, frame, wallFrame, win, door, gable, steps, shopfront } from './houses.js';
import { LAND, landmarks } from './landmarks.js';
import { fronts } from './stores.js';
import { tracks, nearTies } from './tracks.js';
import { RNG, clamp, lerp, offsetEdges, inPoly, segDist, walkLine } from './util.js';
export const STEELC = [.045, .04, .035];
/** From these distances on a block shows without its small parts, and then without its windows. Poles and lamps are lost to sight at the third. */
const PLAIN = 330, BARE = 850, POLES = 750;
/** Fixed-spacing resample of a street centre line with headings. */
export function resample(P, step) { const o = []; walkLine(P, step, (x, z, dx, dz, s) => o.push([x, z, dx, dz, s])); return o; }
export const smoothLine = (P, it = 3) => { let p = P; for (let k = 0; k < it; k++) { const o = [p[0]]; for (let i = 0; i < p.length - 1; i++) { const a = p[i], b = p[i + 1]; o.push([a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25], [a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]); } o.push(p[p.length - 1]); p = o; } return p; };
/** Where the map shows a shed or a cottage close beside a house, tracing took both for one building. A part that touches nothing gets walls and a roof of its own (h.more); scraps of lettering and of tank frames go. */
function split(h) {
  if (h.r.length < 2 || !'1BHG2C3F4XAZ-Q'.includes(h.k) || LAND[h.x + ',' + h.z]) return; const near = (a, b) => a[0] - .35 < b[2] && b[0] - .35 < a[2] && a[1] - .35 < b[3] && b[1] - .35 < a[3], area = (q) => (q[2] - q[0]) * (q[3] - q[1]);
  const group = (from, all) => { const on = [from]; for (let i = 0; i < on.length; i++) for (const q of all) if (!on.includes(q) && near(q, on[i])) on.push(q); return all.filter(q => on.includes(q)); }; const own = group(h.r[0], h.r); let rest = h.r.filter(q => !own.includes(q)); if (!rest.length) return; h.r = own; h.more = [];
  while (rest.length) {
    const G = group(rest[0], rest).sort((a, b) => area(b) - area(a)), M = G[0], w = M[2] - M[0], d = M[3] - M[1]; rest = rest.filter(q => !G.includes(q)); if (Math.min(w, d) < 1.3 || area(M) < 5) continue; const X = (M[0] + M[2]) / 2, Z = (M[1] + M[3]) / 2, c = Math.cos(h.a), s = Math.sin(h.a), r2 = (v) => Math.round(v * 100) / 100;
    h.more.push({ kind: 'b', b: h.b, k: Math.min(w, d) >= 5 && w * d > 36 ? '1' : '-', x: r2(h.x + X * c - Z * s), z: r2(h.z + X * s + Z * c), a: h.a, f: h.f, s: 999, r: G.map(q => [q[0] - X, q[1] - Z, q[2] - X, q[3] - Z]) });
  }
}
export class Town {
  constructor(scene, W, ground, mat, fit) {
    Object.assign(this, { scene, W, mat, fit, ground }); this.colliders = []; this.fences = []; this.posts = W.posts = []; this.trees = []; this.keep = []; this.floors = []; this.clear = []; this.known = []; this.mills = []; this.towers = []; this.close = []; this.blocks = new Map(); this.queue = null; this.detailR = 150; this.rnd = RNG(1911); const by = new Map(); for (const h of W.houses) { split(h); if (!by.has(h.b)) by.set(h.b, []); by.get(h.b).push(h); }
    for (const b of W.blocks) { const hs = by.get(b.id) || []; this.blocks.set(b.id, { b, hs, far: null, near: null, st: 0 }); }
    this.H = (x, z) => W.terr(x, z) + RAISE;
  }
  one(g, h, D) {
    const W = this.W, { R, a } = frame(h), y = this.H(h.x, h.z), c = Math.cos(a), s = Math.sin(a), gy = (X, Z) => W.terr(h.x + X * c - Z * s, h.z + X * s + Z * c) + RAISE - y, wp = (X, Z) => [h.x + X * c - Z * s, h.z + X * s + Z * c]; const sign = D ? null : (g2, name, x, yy, w, hh, z, r) => { const cs = r.pick([['#2f3d33', '#f3e6c0'], ['#f0e6cc', '#7a2a1c'], ['#5a2018', '#f4e8c8'], ['#e9dcb8', '#26313a'], ['#1f2c3a', '#e8cf8a']]); this.fit.town.on(g2, this.fit.town.text(name, w, hh, { bg: cs[0], fg: cs[1], border: cs[1], px: 44 }), x, yy, w, hh, z); };
    g.push().move(h.x, y, h.z).rotY(-a); const lm = LAND[h.x + ',' + h.z], o = lm ? lm(g, h, D, D ? null : this.fit.town, { T: this, gy, wp, y }) : building(g, h, D, gy, sign); const M = R[0], r = RNG(h.x * 3.3 + h.z * 9.7), dw = !lm && '1BHG2C3F4'.includes(h.k), Z1 = Math.max(h.s, M[3] + .4), gap = Z1 - M[3];
    if (dw && gap < 40) {
      g.mat(L.CONC, 0xe4ddd0); const n = Math.max(1, Math.ceil((Z1 + 1 - o.ze) / 3)); for (let i = 0; i < n; i++) { const z0 = lerp(o.ze - .1, Z1 + 1.1, i / n), z1 = lerp(o.ze - .1, Z1 + 1.1, (i + 1) / n), x0 = o.sx - .6, x1 = o.sx + .6; g.quad([x0, gy(x0, z1) + .025, z1], [x1, gy(x1, z1) + .025, z1], [x1, gy(x1, z0) + .025, z0], [x0, gy(x0, z0) + .025, z0]); }
      const lot = Math.min(2.2, 1 + r() * 1.6), X0 = M[0] - lot, X1 = M[2] + lot, fence = gap > 1.6 && r.chance(.42), kind = r.int(0, 2); if (fence) for (const [a0, a1] of [[X0, o.sx - .62], [o.sx + .62, X1]].flatMap(([p, q]) => this.gaps(h, p, q, x => wp(x, Z1 - .12)))) if (a1 - a0 > .5) { const P1 = kind === 1 ? 0xe9e4d6 : o.P[1], z = Z1 - .12, hh = kind === 2 ? .75 : .95; g.mat(L.PAINT, P1); if (!D) { this.fences.push({ x: h.x, z: h.z, c, s, r: [a0, z - .07, a1, z + .05] }); g.mat(L.LATTICE, P1).quad2([a0, gy(a0, z), z], [a1, gy(a1, z), z], [a1, gy(a1, z) + hh, z], [a0, gy(a0, z) + hh, z]); continue; } for (const q of [.22, hh - .22]) g.beam([a0, gy(a0, z) + q, z - .03], [a1, gy(a1, z) + q, z - .03], .04, .07, [0, 1, 0], false); const m = Math.round((a1 - a0) / .13); for (let i = 0; i <= m; i++) { const x = lerp(a0, a1, i / m), yy = gy(x, z); if (i % 16 === 0) { g.cbox(x, yy - .1, z - .05, .1, hh + .22, .1, 'b'); continue; } g.quad2([x - .035, yy + .05, z], [x + .035, yy + .05, z], [x + .035, yy + hh - .05, z], [x - .035, yy + hh - .05, z]); g.tri([x - .035, yy + hh - .05, z], [x + .035, yy + hh - .05, z], [x, yy + hh, z]); } }
      if (!D) { // paint the yard once
        const poly = (a0, b0, a1, b1) => [wp(a0, b0), wp(a1, b0), wp(a1, b1), wp(a0, b1)], T = this.ground.town; const yard = r(); if (gap > 1.2) { if (yard < .62) T.poly(poly(X0, M[3] + .3, X1, Z1 - .1), 'rgb(0,235,0)'); else if (yard < .8) T.poly(poly(X0, M[3] + .3, X1, Z1 - .1), 'rgb(0,0,215)'); T.poly(poly(M[0] + .1, M[3] + .15, o.sx - 1.1, M[3] + 1.0), 'rgb(0,0,235)', true); T.poly(poly(o.sx + 1.1, M[3] + .15, M[2] - .1, M[3] + 1.0), 'rgb(0,0,235)', true); }
        if (r.chance(.45)) T.poly(poly(M[0] + r() * 2, M[1] - 9, M[0] + 3 + r() * 4, M[1] - 2.5), 'rgb(0,0,225)', true); if (r.chance(.35)) T.poly(poly(M[0] - 1, M[1] - 5, M[2] + 1, M[1] - .3), 'rgb(0,215,0)');
        const put = (sp, X, Z, sc) => { const p = wp(X, Z); this.trees.push({ sp, x: p[0], z: p[1], s: sc }); }; for (const [a0, a1] of [[M[0] + .4, o.sx - 1.4], [o.sx + 1.4, M[2] - .4]]) for (let x = a0; x < a1; x += r.range(.8, 1.7)) if (r.chance(.62)) { const deep = this.porch(R, M, x); put(r.pick(['shrub', 'shrub', 'rose', 'fern', 'hydrangea']), x, deep + .55, r.range(.6, 1.15)); }
        if (gap > 4.5 && r.chance(.34)) put(r.pick(['palm', 'fanpalm', 'dracaena', 'dracaena', 'acacia', 'plum', 'magnolia']), r.chance(.5) ? lerp(X0, M[0], .4) + .8 : lerp(M[2], X1, .6) - .8, lerp(M[3], Z1, .55), r.range(.45, .85)); const nb = r.int(0, 2); for (let i = 0; i < nb; i++) put(r.pick(['plum', 'plum', 'pepper', 'acacia', 'euc', 'cypress', 'walnut']), r.range(X0 - 1, X1 + 1), M[1] - r.range(4.5, 13), r.range(.55, 1)); }
    }
    g.pop(); if (!D) for (const q of o.solid || R) this.colliders.push({ x: h.x, z: h.z, c, s, r: q }); for (const q of h.more || []) this.one(g, q, D); return o;
  }
  porch(R, M, x) { let z = M[3]; for (const q of R) if (x > q[0] - .5 && x < q[2] + .5 && q[3] > z && q[3] < M[3] + 5) z = q[3]; return z; }
  /** The light version of every block, always on screen. */
  *buildFar() { for (const [id, B] of this.blocks) { if (!B.hs.length) continue; const g = new Geo(8192); for (const h of B.hs) this.one(g, h, false); const [a, b] = g.sift(), all = g.ni, m = B.far = this.mesh(g), R = m.geometry.drawRange; B.show = (q) => { R.count = B.n = q > BARE ? a : q > PLAIN ? b : all; }; B.show(1e9); m.onBeforeShadow = () => { R.count = a; }; m.onAfterShadow = () => { R.count = B.n; }; yield; } }
  mesh(g) { const m = new THREE.Mesh(g.build(), this.mat); m.castShadow = m.receiveShadow = true; m.matrixAutoUpdate = false; this.scene.add(m); return m; }
  /** Swap in full detail near the camera, a few milliseconds of work per frame. */
  update(cam, budget = 4) {
    nearTies(this, cam.position); const t0 = performance.now(), px = cam.position.x, pz = cam.position.z, d = (B) => { const q = B.b.bb; return Math.hypot(Math.max(q[0] - px, 0, px - q[2]), Math.max(q[1] - pz, 0, pz - q[3])) + Math.max(0, cam.position.y - 12) * .8; };
    for (const s of this.street || []) s.m.visible = cam.position.distanceTo(s.c) < POLES + s.r;
    if (!this.job) { let best = null, bd = this.detailR; for (const B of this.blocks.values()) { if (!B.hs.length) continue; const q = d(B); B.show?.(q); if (B.near) { if (q > this.detailR * 1.35) { this.scene.remove(B.near); B.near.geometry.dispose(); B.near = null; B.far.visible = true; } } else if (q < bd) { bd = q; best = B; } } if (best) this.job = { B: best, g: new Geo(65536), i: 0 }; }
    while (this.job && performance.now() - t0 < budget) { const J = this.job; if (J.i < J.B.hs.length) this.one(J.g, J.B.hs[J.i++], true); else { J.B.near = this.mesh(J.g); J.B.far.visible = false; this.job = null; } }
    if (!this.job) this.carve(px, pz, t0, budget); return !this.job;
  }
  /** Carving that only shows from close by, such as single shingles: made when someone comes near, dropped when they leave. */
  carve(px, pz, t0, budget) {
    for (const q of this.close) {
      const d = Math.hypot(q.x - px, q.z - pz); if (q.mesh) { if (d > q.r * 1.3 || this.detailR < 80) { this.scene.remove(q.mesh); q.mesh.geometry.dispose(); q.mesh = null; } continue; }
      if (!q.work) { if (d > q.r || this.detailR < 80) continue; q.g = new Geo(65536); q.work = q.make(q.g); }
      while (performance.now() - t0 < budget) if (q.work.next().done) { q.mesh = this.mesh(q.g); q.mesh.castShadow = false; q.g = q.work = null; break; }
    }
  }
  /** Rails, paving between them, poles, trolley wire, telephone wire, lamps. */
  streets() {
    const { W, fit } = this, g = new Geo(65536), H = (x, z) => W.terr(x, z), r = RNG(77), curb = (x, z) => W.blockAt(x, z, WALK); this.lines = tracks(this);
    for (const k of ['shattuck', 'telegraph', 'grove', 's55']) {
      const H = k === 's55' ? (x, z) => W.keyLevel(x, z) : (x, z) => W.terr(x, z), S = STREETS[k], { c, off } = this.lines[k];
      // trolley poles each side with a span wire, and the running wire
      const st = 34, hw = S.w / 2 - WALK + .35, wy = 5.75; let prev = null; for (const p of resample(c, st)) { let [x, z, dx, dz] = p; if (!inNear(x, z, -60)) { prev = null; continue; } const K = this.known.find(q => Math.abs((q[0] - x) * dx + (q[1] - z) * dz) < st / 2 && Math.hypot(q[0] - x, q[1] - z) < 30); if (K) { const s = (K[0] - x) * dx + (K[1] - z) * dz; x += dx * s; z += dz * s; } else for (let i = 1, x0 = x, z0 = z; i < 36 && ![-1, 1].every(q => this.open(x - dz * hw * q, z + dx * hw * q)); i++) { const s = (i % 2 ? .4 : -.4) * Math.ceil(i / 2); x = x0 + dx * s; z = z0 + dz * s; } const y = H(x, z), e = []; let bare = false; const o = off(x); for (const q of [-1, 1]) { let d = hw; let X = x - dz * d * q, Z = z + dx * d * q; while (k === 's55' && d > o + 2.6 && W.blockAt(X, Z, .4)) { d -= .2; X = x - dz * d * q; Z = z + dx * d * q; } /* at the curb, wherever the lots begin */ while (d > o + 2.4 && curb(X, Z)) { d -= .1; X = x - dz * d * q; Z = z + dx * d * q; } while (d < hw + 9 && !curb(X, Z)) { d += .1; X = x - dz * d * q; Z = z + dx * d * q; } if (d > hw + 5) bare = true; d += .3; X = x - dz * d * q; Z = z + dx * d * q; const y0 = H(X, Z) + RAISE; if (!bare && K && Math.hypot(X - K[0], Z - K[1]) < 3) this.tele(g, X, y0, Z, K[2], Math.atan2(dx, dz)); else if (!bare) this.pole(g, X, y0, Z, 7.9, k !== 'telegraph'); e.push([X, y0 + 6.7, Z]); } if (!bare) fit.wires.span(e[0], e[1], .35, .005, STEELC, 6); const w = [-1, 1].map(t => [x - dz * t * o, y + wy, z + dx * t * o]), pair = prev && Math.hypot(prev.w[0][0] - prev.w[1][0], prev.w[0][2] - prev.w[1][2]) > .1; if (prev) for (let i = 0; i < 2; i++) { if (!i || pair || o > .05) fit.wires.span(prev.w[i], w[i], .08, .006, [.10, .06, .035], 3); if (!bare) fit.wires.span(prev.e[i], e[i], .5, .008, STEELC, 6); } prev = { w, e: bare && prev ? prev.e : e }; }
    }
    // the electric railroads in the streets west of Grove: a pole at either curb, a wire across, and a running wire over every track
    for (const [k, ids] of Object.entries(WIRED)) {
      const S = STREETS[k], c = smoothLine(S.p, 2), own = ids.map(id => ({ p: W.tracks.find(t => t.id === id)?.p || [], prev: null })), st = 38; let last = null; for (let [x, z, dx, dz] of resample(c, st)) {
        if (!inNear(x, z, 6)) { last = null; for (const q of own) q.prev = null; continue; } const y = H(x, z), e = []; for (const q of [-1, 1]) { let d = 3.4; const at = (d) => [x - dz * d * q, z + dx * d * q]; while (d < S.w / 2 + 9 && !curb(...at(d))) d += .1; d += .3; for (let i = 0; i < 12 && !this.open(...at(d)); i++) d += .25; const [X, Z] = at(d); if (d > S.w / 2 + 6 || !this.open(X, Z)) { e.push(null); continue; } const y0 = H(X, Z) + RAISE; this.pole(g, X, y0, Z, 8.4, true); e.push([X, y0 + 7.2, Z]); }
        const run = []; for (const q of own) { let b = null, bo = S.w / 2 + 7; for (let i = 1; i < q.p.length; i++) { const [ax, az] = q.p[i - 1], [bx, bz] = q.p[i], s0 = (ax - x) * dx + (az - z) * dz, s1 = (bx - x) * dx + (bz - z) * dz; if (s0 * s1 > 0 || s0 === s1) continue; const t = s0 / (s0 - s1), X = lerp(ax, bx, t), Z = lerp(az, bz, t), o = Math.hypot(X - x, Z - z); if (o < bo) { bo = o; b = [X, H(X, Z) + 6.1, Z]; } } if (b) { if (q.prev) fit.wires.span(q.prev, b, .08, .006, [.10, .06, .035], 3); run.push([(b[0] - x) * -dz + (b[2] - z) * dx, b]); } q.prev = b; }
        if (e[0] && e[1]) { fit.wires.span(e[0], e[1], .35, .005, STEELC, 6); if (last) for (const i of [0, 1]) fit.wires.span(last[i], e[i], .5, .008, STEELC, 6); last = e; } else last = null; }
    }
    // telephone and light poles along the block fronts
    const AV = ['shattuck', 'telegraph', 'grove', 'adeline', 'stanford', 'california'].map(k => this.lines[k]?.c || STREETS[k].p); let lampN = 0; for (const b of W.blocks) { for (const [a, c] of offsetEdges(b.p, WALK - .55)) { const l = Math.hypot(c[0] - a[0], c[1] - a[1]); if (l < 45) continue; const dx = (c[0] - a[0]) / l, dz = (c[1] - a[1]) / l, ns = Math.abs(dz) > Math.abs(dx); let near = false; for (const L2 of AV) { for (let j = 0; j < L2.length - 1; j++) if (segDist((a[0] + c[0]) / 2, (a[1] + c[1]) / 2, L2[j], L2[j + 1]) < 20) near = true; } const out = ns ? dx * 0 + dz > 0 : dx < 0; if (near || !out) continue; const m = Math.max(1, Math.round((l - 8) / 38)); let pv = null; for (let j = 0; j <= m; j++) { const t = (4 + (l - 8) * j / m), x = a[0] + dx * t, z = a[1] + dz * t, y = this.H(x, z), ht = 9.6 + r() * 1.2; if (!inNear(x, z, 6)) { pv = null; continue; } if (!this.open(x, z) || W.beside(b, x, z, WALK - .9)) { if (W.near(b).length) pv = null; continue; } const arms = this.tele(g, x, y, z, ht, Math.atan2(dx, dz)); if (pv) arms.forEach((p, w) => pv[w] && fit.wires.span(pv[w], p, .55 + .1 * (w % 3), .0045, STEELC, 7)); pv = arms; if (j === 0 || j === m) { lampN++; const L0 = [x - dz * 2.2, y + 6.6, z + dx * 2.2], nx = dz, nz = -dx; g.mat(L.STEEL, 0x33302c); const o = [x + nx * 2.4, y + 7.3, z + nz * 2.4]; g.rod([x, y + 7.0, z], o, .03, .025, 6); g.push().move(o[0], o[1] - .55, o[2]); g.mat(L.STEEL, 0x4a5048).lathe([[0, .55], [.10, .52], [.10, .28], [.34, .16], [.33, .13], [.06, .2]].reverse(), 12); g.mat(L.PAINT, 0xf4f0e2); g.glow = 255; g.sphere(0, .08, 0, .12, 10, 7); g.pop(); fit.bulbs.add(o[0], o[1] - .48, o[2], [.86, .90, 1], 3.4, 0); fit.townLamps.push([o[0], o[1] - .5, o[2], .86, .90, 1, 9]); } } } }
    const whole = g.build(); this.street = squares(whole, 420).map(q => { const m = new THREE.Mesh(q, this.mat), n = q.index.count; m.castShadow = m.receiveShadow = true; m.matrixAutoUpdate = false; m.name = 'poles'; m.onBeforeShadow = (_, o, c, s) => { q.drawRange.count = s.right > 200 ? 0 : n; }; m.onAfterShadow = () => { q.drawRange.count = n; }; this.scene.add(m); return { m, c: q.boundingSphere.center, r: q.boundingSphere.radius }; }); return g;
  }
  pole(g, x, y, z, h, wood) { this.posts.push([x, z]); if (wood) { g.mat(L.TIMBER, 0x9b8c7c).rod([x, y - .4, z], [x, y + h, z], .15, .11, 9); } else { g.mat(L.STEEL, 0x39463c).rod([x, y - .2, z], [x, y + h * .42, z], .10, .10, 10); g.rod([x, y + h * .42, z], [x, y + h * .75, z], .082, .082, 10); g.rod([x, y + h * .75, z], [x, y + h, z], .064, .064, 10); g.push().move(x, y, z).lathe([[.19, 0], [.19, .12], [.13, .2], [.13, .7], [.105, .78]], 12).pop(); g.sphere(x, y + h + .05, z, .09, 8, 6); } }
  tele(g, x, y, z, h, a) { this.posts.push([x, z]); g.mat(L.TIMBER, 0x8d7f70).rod([x, y - .4, z], [x, y + h, z], .15, .10, 9); const c = Math.cos(a), s = Math.sin(a), out = []; for (const [i, yy] of [[0, h - .35], [1, h - .95]]) { g.beam([x - c * 1.15, y + yy, z + s * 1.15], [x + c * 1.15, y + yy, z - s * 1.15], .09, .11); for (const q of i ? [-1.0, 1.0] : [-1.05, -.45, .45, 1.05]) { const X = x + c * q, Z = z - s * q; g.mat(L.PAINT, 0x5f8a7a, 220).cbox(X, y + yy + .055, Z, .06, .11, .06, 'b'); g.mat(L.TIMBER, 0x8d7f70); out.push([X, y + yy + .17, Z]); } } return out; }
  /** Trees in the parking strips, a different kind for each block front, and the open ground of Bushrod Park. */
  streetTrees(T) { const r = RNG(33), own = T.list.length; for (const b of this.W.blocks) { if (b.id === 'park') continue; for (const [a, c] of offsetEdges(b.p, WALK - .75)) { const l = Math.hypot(c[0] - a[0], c[1] - a[1]); if (l < 40 || r.chance(.42)) continue; const sp = r.pick(['elm', 'elm', 'walnut', 'acacia', 'pepper', 'palm', 'plum', 'magnolia']), st = r.range(9, 14), sc = sp === 'palm' ? r.range(.6, .9) : r.range(.62, 1.0); for (let t = 9 + r() * 4; t < l - 8; t += st) { if (r.chance(.24)) continue; const x = a[0] + (c[0] - a[0]) * t / l, z = a[1] + (c[1] - a[1]) * t / l; if (!inNear(x, z, 6)) continue; const s = sc * r.range(.85, 1.12); if (!this.W.beside(b, x, z, WALK - 1.1)) T.add(sp, x, z, s); } } }
    const free = (x, z, m) => !this.keep.some(k => Math.hypot(x - k[0], z - k[1]) < k[2]) && !this.wallNear(x, z, m);
    for (const b of this.W.blocks) { if (b.id === 'park' || b.id === 'bushrod') continue; const A = (b.bb[2] - b.bb[0]) * (b.bb[3] - b.bb[1]), n = Math.min(60, A / 420); let row = r.pick(['plum', 'walnut', 'acacia', 'euc', 'pepper', 'cypress']); for (let i = 0; i < n; i++) { if (r.chance(.3)) row = r.pick(['plum', 'plum', 'walnut', 'acacia', 'euc', 'pepper', 'cypress', 'magnolia', 'shrub', 'shrub', 'rose']); const x = r.range(b.bb[0] + 3, b.bb[2] - 3), z = r.range(b.bb[1] + 3, b.bb[3] - 3); if (!inPoly(x, z, b.p) || !free(x, z, 3.2)) continue; T.add(row, x, z, r.range(.5, .95)); } }
    const B = this.W.blocks.find(b => b.id === 'bushrod'); if (B) for (let i = 0; i < 90; i++) { const x = r.range(B.bb[0] + 5, B.bb[2] - 5), z = r.range(B.bb[1] + 5, B.bb[3] - 5), e = Math.min(x - B.bb[0], B.bb[2] - x, z - B.bb[1], B.bb[3] - z); if (e > 16 && r.chance(.75) || !inPoly(x, z, B.p) || Math.hypot(x + 190, z + 670) < 46 || Math.hypot(x + 156, z + 668) < 46) continue; T.add(r.pick(['euc', 'cypress', 'euc', 'pepper']), x, z, r.range(.6, .95)); }
    const F = fronts(this.W.houses); T.list = T.list.filter((t, i) => i < own || this.open(t.x, t.z) && !this.wallNear(t.x, t.z, .8) && !F.some(([a, b]) => segDist(t.x, t.z, a, b) < 4.8)); }   // no tree hides a shopfront
  /** Whether a photograph leaves this spot free for a tree or a pole. A pole that a photograph does show goes on the list `known`: place and height. */
  /** Within m metres of the middle of a Key Route track? */
  onKey(x, z, m) { const A = STREETS.s55.p; for (let i = 1; i < A.length; i++) if (segDist(x, z, A[i - 1], A[i]) < gauge('s55', x) + m) return true; return false; }
  /** The first building closer than m to a spot: [building, how far along it, how far behind its front], or nothing. */
  /** What is left of a fence from a to b where other buildings of the block stand in its way: a store or a shed in front of the house. at(x) gives the place on the ground. */
  gaps(h, a, b, at) {
    const near = (this.blocks.get(h.b)?.hs || []).filter(q => q !== h && q.x + ',' + q.z !== h.x + ',' + h.z && Math.abs(q.x - h.x) < 60 && Math.abs(q.z - h.z) < 60), n = Math.max(1, Math.ceil((b - a) / .4)), out = []; let s = null, e = null;
    const hit = ([x, z]) => near.some(q => { const { R, a } = q.fr ??= frame(q), dx = x - q.x, dz = z - q.z, c = Math.cos(a), t = Math.sin(a), u = dx * c + dz * t, v = -dx * t + dz * c; return R.some(k => u > k[0] - .25 && u < k[2] + .25 && v > k[1] - .25 && v < k[3] + .25); });
    for (let i = 0; i <= n; i++) { const x = i === n ? b : a + (b - a) * i / n; if (!hit(at(x))) { s ??= x; e = x; } else if (s !== null) { out.push([s, e]); s = null; } } if (s !== null) out.push([s, e]); return out;
  }
  wallNear(x, z, m) { for (const c of this.colliders) { const dx = x - c.x, dz = z - c.z; if (Math.abs(dx) > 40 || Math.abs(dz) > 40) continue; const u = dx * c.c + dz * c.s, v = -dx * c.s + dz * c.c, q = c.r; if (u > q[0] - m && u < q[2] + m && v > q[1] - m && v < q[3] + m) return [c, u, v]; } return null; }
  /** Where a plant meant for this spot can grow: a step out from a neighbor's wall, or nowhere if the yard is too narrow. */
  rootFor(x, z, m) {
    if (this.W.tanks.some(t => Math.hypot(x - t[0], z - t[1]) < t[4] + m)) return null; const id = this.W.blockAt(x, z); for (let n = 0; n < 3; n++) { const w = this.wallNear(x, z, m); if (!w) return this.W.blockAt(x, z) === id ? [x, z] : null; let [c, u, v] = w; const q = c.r, d = [u - q[0], q[2] - u, v - q[1], q[3] - v], i = d.indexOf(Math.min(...d)), e = m + .02; if (i === 0) u = q[0] - e; else if (i === 1) u = q[2] + e; else if (i === 2) v = q[1] - e; else v = q[3] + e; x = c.x + u * c.c - v * c.s; z = c.z + u * c.s + v * c.c; } return null;
  }
  open(x, z) { if (this.onKey(x, z, 2.3) || this.W.onTrack(x, z, 2.3)) return false; return !this.clear.some(k => Math.hypot(x - k[0], z - k[1]) < k[2]); }
  /** The water tanks of the survey, most of them with a windmill: [x, z, height of the tank's foot, turn, half the width of the base, radius of the tank, base, windmill].
      Base 0 is an open frame, 1 to 3 are walled storeys, -1 means the legs rise out of a building; a radius of 0 is a windmill by itself. A landmark built from a photograph brings its own (`towers`). */
  tanks() {
    const g = new Geo(16384), g2 = new Geo(2048), r = RNG(5), WOOD = 0xa8998a;
    for (const [x, z, h, a, w, R, base, mill] of this.W.tanks) {
      if (this.towers.some(q => Math.hypot(x - q[0], z - q[1]) < 3)) continue;
      const y = this.H(x, z), t = R ? Math.min(w, R * .85 + .1) : .3, half = (Y) => lerp(w, t, clamp(Y / h)), c = Math.cos(a), s = Math.sin(a), side = (fn) => { for (let k = 0; k < 4; k++) { g.push().rotY(k * Math.PI / 2); fn(k); g.pop(); } };
      let shut = base > 0 ? base * 2.7 + .3 : 0; if (shut && h - shut < 1.5) shut = h; g.push().move(x, y, z).rotY(-a);
      // legs, girts and braces
      g.mat(L.TIMBER, WOOD); for (const i of [-1, 1]) for (const j of [-1, 1]) { g.beam([i * half(shut), shut - .4, j * half(shut)], [i * t, h, j * t], .16, .16); if (!base) this.posts.push([x + (i * c - j * s) * w, z + (i * s + j * c) * w]); }
      const open = h - shut, n = open > 1 ? Math.max(1, Math.round(open / 2.3)) : 0; side(() => { for (let i = 0; i < n; i++) { const Y0 = shut + open * i / n, Y1 = shut + open * (i + 1) / n, a0 = half(Y0), a1 = half(Y1); if (i || shut) g.beam([-a0, Y0 + .1, a0], [a0, Y0 + .1, a0], .06, .13); g.beam([-a0, Y0 + .1, a0 + .06], [a1, Y1 - .05, a1 + .06], .04, .09); g.beam([a0, Y0 + .1, a0 + .1], [-a1, Y1 - .05, a1 + .1], .04, .09); } });
      if (n) g.mat(L.STEEL, 0x6e6a62).rod([.3, shut, .3], [.3, h, .3], .04, .04, 6, false);
      if (shut) this.tankHouse(g, r, half, shut, w, h, base); if (base > 0) this.colliders.push({ x, z, c, s, r: [-w - .12, -w - .12, w + .12, w + .12] });
      // platform, tank with its hoops, and a shingled lid
      const P = R ? R + .32 : .6, T = R ? clamp(R * 1.35, 1.5, 2.5) : 0, Y = R ? h + .3 : h; if (!R) g.mat(L.PLANK, 0xb0a08c).cbox(0, h - .1, 0, 2 * P, .1, 2 * P); else { g.mat(L.TIMBER, WOOD); for (const q of [-.62, 0, .62]) g.cbox(q * P, h, 0, .1, .16, 2 * P); g.mat(L.PLANK, 0xb0a08c).cbox(0, h + .16, 0, 2 * P, .14, 2 * P);
      g.mat(L.PLANK, r.pick([0x9a7f66, 0x8c7a68, 0xa8907a])).push().move(0, Y, 0).lathe([[R, 0], [R * .95, T]], 22, true); g.mat(L.STEEL, 0x3a3632); for (const q of [.06, .22, .42, .66, .92]) { const k = lerp(R, R * .95, q) + .012; g.lathe([[k, T * q], [k, T * q + .05]], 22, true); }
      g.mat(L.PAINT, 0x8d7f70).lathe([[R * .94, T - .04], [R + .2, T - .04]], 22, true); g.mat(L.ROOF, 0xffffff).lathe([[R + .2, T - .04], [0, T + .35 + R * .32]], 22, true); g.pop(); }
      if (mill) { const y0 = Y + T, top = y0 + 2.7, q = R ? Math.min(.72, R * .62) : .28; g.mat(L.STEEL, 0x9aa09a); for (const i of [-1, 1]) for (const j of [-1, 1]) g.beam([i * q, y0 - .1, j * q], [i * .08, top, j * .08], .05, .05); side(() => { const m = lerp(q, .08, .45); g.beam([-m, lerp(y0, top, .45), m], [m, lerp(y0, top, .45), m], .03, .04); }); this.mills.push([x, y + top, z, r() * 6, h]); }
      g.pop();
    }
    this.mesh(g); const R = 1.35; g2.mat(L.STEEL, 0xc8ccc4); for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; g2.push().rotZ(a); g2.quad2([-.05, .35, .02], [.13, .35, -.05], [.21, R, -.07], [-.10, R, .05]); g2.pop(); } g2.push().rotX(Math.PI / 2); g2.lathe([[R * .72, -.02], [R * .72, .02]], 24); g2.pop(); g2.rod([0, 0, -.5], [0, 0, .1], .06, .06, 8); const im = this.millMesh = new THREE.InstancedMesh(g2.build(), this.mat, this.mills.length); im.castShadow = true; im.frustumCulled = false; this.scene.add(im); }
  /** The boarded part of a tank house: walls that lean in with the legs, a door, a window to each storey, and a skirt of roof where the open frame begins. */
  tankHouse(g, r, half, top, w, h, storeys) {
    const col = r.pick([0xe8e0cc, 0xcfc6ae, 0xb7b9a6, 0xa8876a, 0x9a4f3c, 0xd8cdb4]), trim = r.pick([0xf4eee0, 0xe6dcc4, 0x6a5a48]), lay = r.pick([L.CLAP, L.VGROOVE]), P = [col, trim, 0x5a4a3a, 0xffffff], e = .1, b = (Y) => half(Y) + e, lean = Math.atan2(w - half(top), top);
    for (let k = 0; k < 4; k++) {
      g.push().rotY(k * Math.PI / 2); const b1 = b(top), b0 = b(0) + .06; g.mat(lay, col).quad([-b0, -.5, b0], [b0, -.5, b0], [b1, top, b1], [-b1, top, b1], undefined, [.75, .75, .95, .95]);
      g.mat(L.PAINT, trim).beam([-b0 - .01, -.4, b0 + .01], [-b1 - .01, top, b1 + .01], .14, .14, [0, 0, 1], false); g.beam([-b1, top - .08, b1 + .02], [b1, top - .08, b1 + .02], .05, .16);
      for (let i = 0; i < storeys; i++) { const Y = i * 2.7 + (i ? 1 : 1.15); if (Y + 1.2 > top || !i && !k || (k + i) % 2) continue; g.push().move(0, Y, b(Y) + .012).rotX(-lean); win(g, 0, 0, .7, 1, P, true, { lit: 14, c: .07 }); g.pop(); }
      if (!k) { g.push().move(0, .02, b(0) + .02).rotX(-lean); g.mat(L.CONC, 0xb8b0a0).box(-.55, -.4, -.1, .55, .02, .5, 'k'); g.mat(L.PLANK, P[2]).box(-.42, .04, 0, .42, 2.02, .04, 'k'); g.mat(L.PAINT, trim); for (const x of [-.5, .42]) g.box(x, .04, 0, x + .08, 2.12, .06, 'k'); g.box(-.5, 2.04, 0, .5, 2.14, .07, 'k'); g.mat(L.STEEL, 0x3a3632).sphere(.32, 1, .07, .03, 6, 4); g.pop(); }
      if (top < h) { const E = b1 + .24, u = half(top + .5) - .06; g.mat(L.ROOF, 0xffffff).quad([-E, top - .05, E], [E, top - .05, E], [u, top + .5, u], [-u, top + .5, u]); g.mat(L.PAINT, trim).quad([-E, top - .13, E], [E, top - .13, E], [E, top - .05, E], [-E, top - .05, E]); g.quad([E, top - .13, E], [-E, top - .13, E], [-b1, top - .13, b1], [b1, top - .13, b1]); }
      g.pop();
    }
    if (top < h) { const u = half(top + .5) - .06; g.mat(L.PLANK, 0xb0a08c).quad([-u, top + .5, u], [u, top + .5, u], [u, top + .5, -u], [-u, top + .5, -u]); }
  }
  landmarks() { landmarks(this, Geo); }
  tick(t) { if (this.millMesh) { const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(), p = new THREE.Vector3(); this.mills.forEach(([x, y, z, ph, , k = 1], i) => { s.setScalar(k); e.set(0, -1.9 + Math.sin(t * .05 + ph) * .3, t * (1.1 + .3 * Math.sin(ph)) + ph, 'YXZ'); q.setFromEuler(e); m.compose(p.set(x, y, z), q, s); this.millMesh.setMatrixAt(i, m); }); this.millMesh.instanceMatrix.needsUpdate = true; } }
}
