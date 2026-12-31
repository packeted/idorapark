// Idora Park assembled: shared context for the building modules, walkable floors, walls you cannot pass, flags and planting.
import * as THREE from './three.js';
import { vendors } from './wagon.js';
import { G, L, lit } from './mat.js';
import { Geo } from './geo.js';
import { RAISE } from './world.js';
import { bulbText } from './fit.js';
import { RNG, lerp, clamp, inPoly, polyDist, TAU, offsetPoly } from './util.js';
import * as A from './park1.js';
import { gateway } from './gate.js';
import { midwayRow, pictures } from './midway.js';
import { socialWhirl } from './whirlhouse.js';
import * as B from './park2.js';
import { bandstand } from './bandstand.js';
import { ampGate } from './portal.js';
import { restaurant } from './restaurant.js';
import { amphitheatre } from './amph.js';
import * as C from './park3.js';
import * as D from './grounds.js';
import * as SW from './swing.js';
import { rink } from './rink.js';
import { theatre, fireShed } from './theatre.js';
import { globe } from './kit.js';
import { scenicStation } from './station.js';
import { lamps } from './lamps.js';
import { interior } from './booths.js';
import { launch } from './launch.js';
export class Park {
  constructor(scene, W, ground, mat, fit) {
    Object.assign(this, { scene, W, mat, fit, ground }); this.mask = ground.park; this.groups = new Map(); this.meshes = []; this.flags = []; this.walks = []; this.solids = []; this.seats = []; this.roofs = []; this.plants = []; this.places = []; this.shut = []; this.sellers = []; this.paths = []; this.monkeys = []; this.booths = []; this.r = RNG(1903); this.words = new Map();
    this.H = (x, z) => W.terr(x, z) + RAISE;
  }
  /** One mesh per corner of the park. */
  g(name) { let g = this.groups.get(name); if (!g) this.groups.set(name, g = new Geo(65536)); return g; }
  bulbText(t, pitch) { const k = t + pitch; let v = this.words.get(k); if (!v) this.words.set(k, v = bulbText(t, pitch)); return v; }
  floor(p, y, lift = 0, lay = L.CONC, col = 0xf0e8dc, inset = .012) { const q = offsetPoly(p.map(v => v.length > 2 ? [v[0], v[2]] : v), -inset); this.g('floor').at(0, 0, 0, 0, g => g.mat(lay, col).prism(q, y + lift - .5, y + lift + .01)); this.walk(p, y + lift + .01); } // a hair inside its walls, or the two would flicker
  walk(p, y) { this.walks.push({ p, y, b: box(p) }); }
  /** Sloping walk: corners a,b at the top height, c,d at the foot. With n, a flight of that many treads. */
  ramp(p, y0, y1, n = 0) { const [a, b, c, d] = p, m0 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], m1 = [(c[0] + d[0]) / 2, (c[1] + d[1]) / 2], dx = m1[0] - m0[0], dz = m1[1] - m0[1], l = dx * dx + dz * dz; this.walks.push({ p, b: box(p), f: (x, z) => { const u = clamp(((x - m0[0]) * dx + (z - m0[1]) * dz) / l); return lerp(y0, y1, n ? Math.min(n - 1, Math.floor(u * n)) / n : u); } }); }
  /** A wall. Given lo and hi, it only stops feet that stand between those levels. Something low can be given its height, as in P.solid(…).top = y + .8: then a jump clears it, and one can stand on it, unless it is a .rope. Whatever has none stays shut. */
  solid(p, lo, hi, under) { const q = p.map(v => v.length > 2 ? [v[0], v[2]] : v), s = { p: q, b: box(q) }; if (typeof lo === 'number') { s.lo = lo; s.hi = hi; s.under = under; } this.solids.push(s); return s; }
  /** A straight wall between two points, t to either side. */
  bar(a, b, t = .06, lo, hi, under) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = -(b[1] - a[1]) / l * t, z = (b[0] - a[0]) / l * t; return this.solid([[a[0] - x, a[1] - z], [b[0] - x, b[1] - z], [b[0] + x, b[1] + z], [a[0] + x, a[1] + z]], lo, hi, under); }
  ringSolid(x, z, r, n = 22) { this.solid(Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * TAU) * r, z + Math.sin(i / n * TAU) * r])); }
  place(id, name, at, ev = 1) { this.places.push({ id, name, x: at[0], z: at[1], ev }); }
  /** Somebody serving behind a counter: a point and facing in the shop's own frame. */
  seller(g, x, y, z, post) { const a = g.world([x, y, z]), b = g.world([x, y, z + 1]); this.sellers.push([...a, Math.atan2(b[0] - a[0], b[2] - a[2]), post]); }
  /** The same for somebody who has work to do there (pennies.js). */
  keep(g, x, z, post, kind) { const a = g.world([x, 0, z]), b = g.world([x, 0, z + 1]); (this.keepers ||= []).push({ at: a, ry: Math.atan2(b[0] - a[0], b[2] - a[2]), post, kind }); }
  seat(x, y, z, ry, dy = .47, kind = 'bench', chair) { this.seats.push({ x, y, z, ry, dy, kind, chair }); }
  plant(sp, x, z, s = 1, y, sy, r) { this.plants.push([sp, x, z, s, y, sy, r]); }
  wxz(g, x, z) { const q = g.world([x, 0, z]); return [q[0], q[2]]; }
  inside(p, x, z, pad = 0) { return inPoly(x, z, p) && polyDist(x, z, p) > pad; }
  hang(a, b) { A.lanterns(this, a, b, .32, Math.max(4, Math.round(Math.hypot(a[0] - b[0], a[2] - b[2]) / .62)), { s: .95 }); }
  gooseneck(x, z, a) { A.gooseneck(this, x, z, a); }
  /** The inside of booth k on the midway, l metres wide and D deep. Remembers where it stands, for those who play there. */
  stall(g, k, l, D) { this.booths[k] = { m: g.M.slice(), l, D }; interior(this, g, k, l, D); }
  /** Build everything, in a few steps so the page can breathe. */
  *raise() {
    const P = this, jobs = [gateway, D.terrace, theatre, A.mall, socialWhirl, midwayRow, pictures, restaurant, amphitheatre, bandstand, B.arcade, ampGate, B.monkeys, D.grotto, D.bearPen, rink, C.mgr, SW.swingBase, scenicStation, C.smalls, C.marzella, vendors, fireShed, SW.stripedBooth, D.cement, D.oldStand, D.boardShed, C.fences, D.streetWall, lamps, launch];
    C.gardens(P); for (const j of jobs) { j(P); yield j.name; }
  }
  finish(trees) {
    for (const [n, g] of this.groups) { if (!g.n) continue; const m = new THREE.Mesh(g.build(), this.mat); m.name = n; m.castShadow = m.receiveShadow = true; m.matrixAutoUpdate = false; this.scene.add(m); this.meshes.push(m); } this.tris = this.meshes.reduce((s, m) => s + m.geometry.index.count / 3, 0); this.groups.clear();
    for (const [sp, x, z, s, y, sy, r] of this.plants) trees.add(sp, x, z, s, { y, sy, r }); this.cloth = new Flags(this.scene, this.flags);
  }
}
export const box = (p) => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); } return [a, b, c, d]; };
/** Bunting. The national flag has 48 stars in six even rows, as it did from the Fourth of July, 1912. */
export class Flags {
  constructor(scene, list) {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d'); const us = (x, y, w, h) => { for (let i = 0; i < 13; i++) { g.fillStyle = i % 2 ? '#efe8da' : '#9c2c2c'; g.fillRect(x, y + h * i / 13, w, h / 13 + 1); } g.fillStyle = '#27335a'; const cw = w * .4, ch = h * 7 / 13; g.fillRect(x, y, cw, ch); g.fillStyle = '#f2ecdf'; for (let j = 0; j < 6; j++) { for (let i = 0; i < 8; i++) { const X = x + cw * (i + .5) / 8, Y = y + ch * (j + .5) / 6, R = ch * .055; g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, q = k % 2 ? R * .4 : R; g.lineTo(X + Math.cos(a) * q, Y + Math.sin(a) * q); } g.fill(); } } }; us(0, 0, 512, 290); g.fillStyle = '#a8332a'; g.fillRect(512, 0, 512, 290); g.fillStyle = '#f0e6cc'; g.fillRect(512, 100, 512, 90); g.fillStyle = '#e0b04a'; g.fillRect(0, 300, 512, 212); g.fillStyle = '#2e6a70'; g.fillRect(512, 300, 512, 212);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8; const N = 14, M = 6, p = [], ix = []; for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) p.push(i / N, -j / M, 0); for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i; ix.push(a, a + N + 1, a + 1, a + 1, a + N + 1, a + N + 2); }
    const G0 = new THREE.InstancedBufferGeometry(); G0.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); G0.setAttribute('normal', new THREE.Float32BufferAttribute(p.map((_, i) => i % 3 === 2 ? 1 : 0), 3)); G0.setAttribute('uv', new THREE.Float32BufferAttribute(p.filter((_, i) => i % 3 < 2), 2)); G0.setIndex(ix); const a = [], b = []; for (const f of list) { a.push(f.x, f.y, f.z, (f.x * 3.7 + f.z) % 6.28); const k = { us: [0, 1, .5, .4336], red: [.5, 1, .5, .4336], gold: [0, .414, .5, .414], teal: [.5, .414, .5, .414] }[f.kind] || [0, 1, .5, .4336]; b.push(f.w, f.h, k[0] + (f.kind === 'us' ? 0 : 0), k[1], k[2], k[3]); } G0.setAttribute('iA', new THREE.InstancedBufferAttribute(new Float32Array(a), 4)); const ib = new THREE.InstancedInterleavedBuffer(new Float32Array(b), 6, 1); G0.setAttribute('iB', new THREE.InterleavedBufferAttribute(ib, 2, 0)); G0.setAttribute('iC', new THREE.InterleavedBufferAttribute(ib, 4, 2)); G0.instanceCount = list.length;
    const m = new THREE.MeshStandardMaterial({ map: t, side: THREE.DoubleSide, roughness: .85 }); lit(m, 'flag', { back: .7, vPars: 'attribute vec4 iA; attribute vec2 iB; attribute vec4 iC; uniform float uTime; uniform vec4 uWind; varying vec4 vC4; vec3 cloth(vec2 q,out vec3 nn){ float w=clamp(uWind.z*.75,.15,1.4); float ph=iA.w+uTime*(3.2+2.4*w); float am=q.x*(.07+.10*w); float x=q.x,y=q.y; float s=sin(x*7.5-ph+y*1.1)*am+sin(x*13.-ph*1.7+y*2.3)*am*.35; float ds=cos(x*7.5-ph+y*1.1)*am*7.5+cos(x*13.-ph*1.7+y*2.3)*am*4.5; vec2 d=normalize(uWind.xy+vec2(1e-4)); float dr=(1.-min(1.,w))*x*x*.8; vec3 o=vec3(d.x*x*iB.x*(1.-dr*.4)-d.y*s*iB.x*.55,y*iB.y-dr*iB.x*.5-x*.05*iB.x,d.y*x*iB.x*(1.-dr*.4)+d.x*s*iB.x*.55); nn=normalize(vec3(-d.y-d.x*ds*.55,.05,d.x-d.y*ds*.55)); return o; }', vNormal: 'vec3 fn; cloth(position.xy,fn); objectNormal=fn;', vBegin: 'vec3 f2; transformed=iA.xyz+cloth(position.xy,f2); vC4=iC;', fPars: 'varying vec4 vC4;', fMap: 'vec3 ft=texture2D(map,vec2(vC4.x+vMapUv.x*vC4.z,vC4.y+vMapUv.y*vC4.w)).rgb; diffuseColor.rgb=pow(ft,vec3(2.2));' });
    this.mesh = new THREE.Mesh(G0, m); this.mesh.frustumCulled = false; this.mesh.castShadow = false; this.mesh.receiveShadow = true; scene.add(this.mesh);
  }
}
