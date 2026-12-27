// Idora Park assembled: shared context for the building modules, walkable floors, walls you cannot pass, flags and planting.
import * as THREE from './three.js';
import { G, L, lit } from './mat.js';
import { Geo } from './geo.js';
import { RAISE } from './world.js';
import { bulbText } from './fit.js';
import { RNG, lerp, clamp, inPoly, polyDist, TAU, offsetPoly } from './util.js';
import * as A from './park1.js';
import * as B from './park2.js';
import { bandstand } from './bandstand.js';
import { restaurant, ampGate } from './portal.js';
import * as C from './park3.js';
import { globe } from './kit.js';
import { lamps } from './lamps.js';
export class Park {
  constructor(scene, W, ground, mat, fit) {
    Object.assign(this, { scene, W, mat, fit, ground }); this.mask = ground.park; this.groups = new Map(); this.meshes = []; this.flags = []; this.walks = []; this.solids = []; this.seats = []; this.plants = []; this.places = []; this.shut = []; this.sellers = []; this.paths = []; this.monkeys = []; this.r = RNG(1903); this.words = new Map();
    this.H = (x, z) => W.terr(x, z) + RAISE;
  }
  /** One mesh per corner of the park. */
  g(name) { let g = this.groups.get(name); if (!g) this.groups.set(name, g = new Geo(65536)); return g; }
  bulbText(t, pitch) { const k = t + pitch; let v = this.words.get(k); if (!v) this.words.set(k, v = bulbText(t, pitch)); return v; }
  floor(p, y, lift = 0, lay = L.CONC, col = 0xf0e8dc) { const q = offsetPoly(p.map(v => v.length > 2 ? [v[0], v[2]] : v), -.012); this.g('floor').at(0, 0, 0, 0, g => g.mat(lay, col).prism(q, y + lift - .5, y + lift + .01)); this.walk(p, y + lift + .01); } // a hair inside its walls, or the two would flicker
  walk(p, y) { this.walks.push({ p, y, b: box(p) }); }
  /** Sloping walk: corners a,b at the top height, c,d at the foot. With n, a flight of that many treads. */
  ramp(p, y0, y1, n = 0) { const [a, b, c, d] = p, m0 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], m1 = [(c[0] + d[0]) / 2, (c[1] + d[1]) / 2], dx = m1[0] - m0[0], dz = m1[1] - m0[1], l = dx * dx + dz * dz; this.walks.push({ p, b: box(p), f: (x, z) => { const u = clamp(((x - m0[0]) * dx + (z - m0[1]) * dz) / l); return lerp(y0, y1, n ? Math.min(n - 1, Math.floor(u * n)) / n : u); } }); }
  /** A wall. Given lo and hi, it only stops feet that stand between those levels. */
  solid(p, lo, hi, under) { const q = p.map(v => v.length > 2 ? [v[0], v[2]] : v), s = { p: q, b: box(q) }; if (typeof lo === 'number') { s.lo = lo; s.hi = hi; s.under = under; } this.solids.push(s); }
  /** A straight wall between two points, t to either side. */
  bar(a, b, t = .06, lo, hi, under) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = -(b[1] - a[1]) / l * t, z = (b[0] - a[0]) / l * t; this.solid([[a[0] - x, a[1] - z], [b[0] - x, b[1] - z], [b[0] + x, b[1] + z], [a[0] + x, a[1] + z]], lo, hi, under); }
  ringSolid(x, z, r, n = 22) { this.solid(Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * TAU) * r, z + Math.sin(i / n * TAU) * r])); }
  place(id, name, at, ev = 1) { this.places.push({ id, name, x: at[0], z: at[1], ev }); }
  /** Somebody serving behind a counter: a point and facing in the shop's own frame. */
  seller(g, x, y, z, post) { const a = g.world([x, y, z]), b = g.world([x, y, z + 1]); this.sellers.push([...a, Math.atan2(b[0] - a[0], b[2] - a[2]), post]); }
  seat(x, y, z, ry, dy = .47, kind = 'bench', chair) { this.seats.push({ x, y, z, ry, dy, kind, chair }); }
  plant(sp, x, z, s = 1, y) { this.plants.push([sp, x, z, s, y]); }
  wxz(g, x, z) { const q = g.world([x, 0, z]); return [q[0], q[2]]; }
  inside(p, x, z, pad = 0) { return inPoly(x, z, p) && polyDist(x, z, p) > pad; }
  hang(a, b) { A.lanterns(this, a, b, .32, Math.max(4, Math.round(Math.hypot(a[0] - b[0], a[2] - b[2]) / .62)), { s: .95 }); }
  gooseneck(x, z, a) { A.gooseneck(this, x, z, a); }
  /** What each booth sells. */
  stall(g, k, l, D) {
    const r = this.r, shelf = (y, z, fn, n) => { g.mat(L.PLANK, 0xb89468).box(.5, y, z - .26, l - .5, y + .04, z + .12); for (let i = 0; i < n; i++) fn(lerp(.75, l - .75, (i + .5) / n), y + .04, z - .07, i); }, cols = [0xb03a2a, 0xe8c25a, 0x3f7a86, 0xf0e8d6, 0x5f8a50, 0xd8848a, 0x7a4a86];
    if (k === 0) for (let j = 0; j < 4; j++) shelf(.9 + j * .55, D + .42, (x, y, z, i) => { const c = r.pick(cols); g.mat(L.PAINT, c, 210); const t = r.int(0, 3); if (t === 0) g.push().move(x, y, z).lathe([[.05, 0], [.09, .05], [.10, .13], [.05, .22], [.06, .26]], 9).pop(); else if (t === 1) { g.mat(L.CLOTH, 0xa8794a).sphere(x, y + .1, z, .09, 8, 6, .11).sphere(x, y + .25, z, .07, 8, 6); g.sphere(x - .06, y + .31, z, .026, 6, 4); g.sphere(x + .06, y + .31, z, .026, 6, 4); } else if (t === 2) g.cbox(x, y, z, .17, .13, .10); else { g.push().move(x, y + .13, z).rotX(1.35).lathe([[.12, 0], [0, .03]], 14).pop(); } }, Math.round(l * 3.6));
    if (k === 1) { g.mat(L.CLOTH, 0x2f4a40).quad([.3, .8, D + 1.3], [l - .3, .8, D + 1.3], [l - .3, 3, D + 1.0], [.3, 3, D + 1.0]); for (let j = 0; j < 3; j++) shelf(.95 + j * .62, D + 1.75 - j * .1, (x, y, z, i) => { g.mat(L.CLOTH, r.pick(cols)); g.push().move(x, y, z).lathe([[.09, 0], [.12, .16], [.08, .27], [.02, .3]], 9).pop(); g.mat(L.PAINT, 0xf2d8bc).sphere(x, y + .38, z, .10, 9, 7); g.mat(L.PAINT, 0x2a211a).sphere(x, y + .43, z - .02, .105, 9, 5, .07); for (const e of [-.035, .035]) g.sphere(x + e, y + .39, z + .092, .012, 5, 4); }, Math.round(l * 2.3)); for (const x of [l * .3, l * .7]) { g.mat(L.RATTAN, 0xd8b078).push().move(x, 1.02, -1.45).lathe([[.14, 0], [.2, .13], [.19, .13], [.13, .03]], 12).pop(); g.mat(L.CANVAS, 0xf0e8d8); for (let i = 0; i < 7; i++) g.sphere(x + r.gauss() * .09, 1.12 + (i > 4 ? .05 : 0), -1.45 + r.gauss() * .09, .04, 7, 5); } }
    if (k === 2) { g.mat(L.CANVAS, 0xb8c4c0).quad([l * .15, .1, D + .5], [l * .85, .1, D + .5], [l * .85, 2.8, D + .5], [l * .15, 2.8, D + .5]); g.mat(L.PAINT, 0xf2ecd2, 180); const cx = l * .5, cy = 1.65, z = D + .8, K = 22; let pv = null; for (let i = 0; i <= K; i++) { const a = .62 + i / K * (Math.PI * 2 - 1.24) - Math.PI / 2 + Math.PI * .0, o = [cx + Math.cos(a) * .95, cy + Math.sin(a) * .95], n = [cx + .28 + Math.cos(a) * .72, cy + .16 + Math.sin(a) * .72]; if (pv) { g.quad([pv[0][0], pv[0][1], z], [o[0], o[1], z], [n[0], n[1], z], [pv[1][0], pv[1][1], z]); } pv = [o, n]; } g.mat(L.PAINT, 0xd8b45a); for (let i = 0; i < 12; i++) g.sphere(lerp(l * .2, l * .8, r()), lerp(1.6, 2.7, r()), D + .54, .03, 5, 4); g.mat(L.TIMBER, 0x5a3c28); for (const a of [0, 2.1, 4.2]) g.beam([l * .5, 1.3, -1.9], [l * .5 + Math.cos(a) * .4, 0, -1.9 + Math.sin(a) * .4], .04); g.mat(L.PLANK, 0x7a4a2c, 200).cbox(l * .5, 1.3, -1.95, .34, .34, .42); g.mat(L.STEEL, 0xc8a860, 230).push().move(l * .5, 1.47, -2.16).rotX(-Math.PI / 2).lathe([[.07, 0], [.07, .1]], 12).pop(); }
    if (k === 3) { for (let i = 0; i < 4; i++) { const x = lerp(1, l - 1, (i + .5) / 4), z = lerp(-3, D + 1.4, i % 2 ? .7 : .25); g.mat(L.CLOTH, 0xf4f0e6).push().move(x, .74, z).lathe([[.52, -.22], [.5, 0], [0, .005]], 16).pop(); g.mat(L.TIMBER, 0x6a4a34).rod([x, 0, z], [x, .72, z], .05, .05, 7); for (let c = 0; c < 4; c++) { const a = c * 1.57 + .4, X = x + Math.cos(a) * .72, Z = z + Math.sin(a) * .72; g.mat(L.RATTAN, 0xc89a60).cbox(X, .42, Z, .36, .04, .36); for (const u of [-.15, .15]) for (const v of [-.15, .15]) g.mat(L.TIMBER, 0x8a5a34).rod([X + u, 0, Z + v], [X + u, .42, Z + v], .016, .016, 5); g.push().move(X, .45, Z).rotY(-a + Math.PI / 2); g.mat(L.TIMBER, 0x8a5a34); g.beam([-.16, 0, .17], [-.16, .45, .2], .03); g.beam([.16, 0, .17], [.16, .45, .2], .03); g.beam([-.16, .42, .2], [.16, .42, .2], .03, .08); g.pop(); } } shelf(1.5, D + .4, (x, y, z) => { g.mat(L.PAINT, r.pick([0x3a5a3a, 0x6a3a20, 0xd8c8a0]), 240).push().move(x, y, z).lathe([[.04, 0], [.04, .16], [.015, .22], [.017, .28]], 8).pop(); }, Math.round(l * 5)); }
    if (k === 4) { g.mat(L.STEEL, 0x4a4844).quad([.3, 0, D + .4], [l - .3, 0, D + .4], [l - .3, 3, D + .4], [.3, 3, D + .4]); const duck = (x, y, z, c) => { g.mat(L.PAINT, c); g.push().move(x, y, z); g.sphere(0, .1, 0, .13, 8, 5, .09); g.sphere(.13, .22, 0, .055, 7, 5); g.pop(); }; for (let j = 0; j < 3; j++) { g.mat(L.STEEL, 0x2f2c28).box(.4, 1.0 + j * .5, D + .62 - .06, l - .4, 1.02 + j * .5, D + .66); for (let i = 0; i < l * 2.2; i++) duck(.7 + i * .45, 1.02 + j * .5, D + .64, j === 1 ? 0xe8c25a : 0xf4f0e4); } for (const [x, y] of [[l * .3, 2.6], [l * .7, 2.6]]) { const C2 = [0xf4f0e4, 0xb03a2a, 0xf4f0e4, 0xb03a2a]; C2.forEach((c, i) => { g.mat(L.PAINT, c).push().move(x, y, D + .45 + i * .006).rotX(Math.PI / 2).lathe([[.3 - i * .075, 0], [0, .001]], 18).pop(); }); } for (let i = 0; i < 4; i++) { const x = l * (i + .7) / 4.4; g.mat(L.TIMBER, 0x6a3c22).beam([x, 1.09, -1.3], [x + .04, 1.07, -1.62], .04, .07); g.mat(L.STEEL, 0x3a3a3c, 220).rod([x + .04, 1.08, -1.6], [x + .1, 1.07, -2.35], .013, .012, 7); } }
  }
  /** Build everything, in a few steps so the page can breathe. */
  *raise() {
    const P = this, jobs = [A.gateway, A.theatre, A.mall, A.socialWhirl, A.midwayRow, A.pictures, restaurant, B.amphitheatre, bandstand, B.arcade, ampGate, B.monkeys, B.bears, C.rink, C.mgr, C.swingBase, C.scenicStation, C.smalls, C.fences, lamps];
    C.gardens(P); for (const j of jobs) { j(P); yield j.name; }
  }
  finish(trees) {
    for (const [n, g] of this.groups) { if (!g.n) continue; const m = new THREE.Mesh(g.build(), this.mat); m.name = n; m.castShadow = m.receiveShadow = true; m.matrixAutoUpdate = false; this.scene.add(m); this.meshes.push(m); } this.tris = this.meshes.reduce((s, m) => s + m.geometry.index.count / 3, 0); this.groups.clear();
    for (const [sp, x, z, s, y] of this.plants) trees.add(sp, x, z, s, y !== undefined ? { y } : {}); this.cloth = new Flags(this.scene, this.flags);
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
