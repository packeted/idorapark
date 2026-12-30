// The car tracks of the avenues, the Key Route, and the railroads west of Grove Street: paving between the rails, planks at the crossings, ties, rails.
// The paving lies less than an inch above the road and a rail's head is less than three inches wide, so from the balloon
// neither could be told from its surroundings without help: the road showed through, and the rails twinkled.
import * as THREE from './three.js';
import { L, SIZE, uberMaterial } from './mat.js';
import { Geo } from './geo.js';
import { STREETS, gauge } from './world.js';
import { segDist } from './util.js';
import { resample, smoothLine } from './town.js';
const RAIL = .036, GAUGE = .7175, TIE = 1.2, STEP = .62, FAR = 1350;
/** How far off single ties can still be told apart, and how long a piece of track is drawn or left out as one. */
const SIGHT = 330, PIECE = 200;

/** Rails (aW.w = 0) never get thinner than 1.2 picture points; they fade by as much as they are widened. Ties (1) go where they
 *  can no longer be told apart, and a tone of the same average color (2) comes in their place. Planks (3) stay as they are. */
const thin = {
  key: 'rail', vPars: 'attribute vec4 aW; varying float vCov; uniform vec2 uRes;',
  vBegin: /* glsl */`vCov=1.; if(aW.w<2.5){ vec3 lat=vec3(aW.x,0.,aW.y),tg=vec3(aW.y,0.,-aW.x),c=transformed-lat*aW.z; mat4 VP=projectionMatrix*viewMatrix;
   vec4 a=VP*vec4(c,1.),e=VP*vec4(c+tg*.4,1.); if(min(a.w,e.w)>.05){ vec2 o=a.xy/a.w,t=(e.xy/e.w-o)*uRes*.5; float l=length(t);
    if(aW.w<.5){ vec4 b=VP*vec4(c+lat*abs(aW.z),1.); vec2 s=(b.xy/b.w-o)*uRes*.5; float px=l>1e-5?abs(s.x*t.y-s.y*t.x)/l:1.,k=clamp(.6/max(px,1e-4),1.,40.); transformed=c+lat*aW.z*k; vCov=1./k; }
    else { float f=smoothstep(2.2,5.,l*${(STEP / .4).toFixed(3)}); vCov=aW.w<1.5?f:.30*(1.-f); } } else if(aW.w>1.5) vCov=0.; }`,
  fPars: 'varying float vCov;', fEnd: 'diffuseColor.a*=vCov;',
};

/** Builds all tracks and returns the line of every street: its centre line c and off(x), half the distance between its two tracks. */
export function tracks(T) {
  const { W, scene } = T, bed = new Geo(16384), top = new Geo(65536), lines = {}, sets = []; let g = top, tag = []; const rails = tag;
  /** What a run of new corners belongs to: the direction across the track, the distance from the middle of the rail, the kind. */
  const mark = (n0, p, q, kind) => { for (let i = n0; i < g.n; i++) tag.push(-p[3], p[2], typeof q === 'function' ? q(i - n0) : q, kind); };
  const near = (k, x, z, d) => { const A = STREETS[k].p; for (let i = 1; i < A.length; i++) if (segDist(x, z, A[i - 1], A[i]) < d) return true; return false; };
  // A railroad crosses every street that comes up to it, also where the street's middle line ends at the lots.
  const reach = (S) => { const p = S.p, on = (a, b) => { const l = Math.hypot(a[0] - b[0], a[1] - b[1]); return [a[0] + (a[0] - b[0]) / l * 32, a[1] + (a[1] - b[1]) / l * 32]; }; return [on(p[0], p[1]), ...p, on(p[p.length - 1], p[p.length - 2])]; }, OWN = { cal: ['California Street', 'Occidental Street', 'Stanford Avenue'], low: ['Lowell Street'], ice: ['Lowell Street', 'Stanford Avenue'] }, roads = Object.values(STREETS).map(S => [S, reach(S)]);
  const over = (id, x, z) => roads.some(([S, A]) => { if (S.rr || OWN[id]?.includes(S.name)) return false; for (let i = 1; i < A.length; i++) if (segDist(x, z, A[i - 1], A[i]) < S.w / 2 - 1.5) return true; return false; });
  for (const k of ['shattuck', 'telegraph', 'grove', 's55', ...W.tracks.map(t => t.id).filter(id => !/^k55|^cl/.test(id))]) {
    const rr = W.tracks.find(t => t.id === k), key = k === 's55' || !!rr, off = rr ? () => 0 : (x) => gauge(k, x), c = smoothLine(rr ? rr.p : STREETS[k].p, rr ? 2 : 3), P = resample(c, 4), n = P.length, O = P.map(p => off(p[0])), H = k === 's55' ? (x, z) => W.keyLevel(x, z) : (x, z) => W.terr(x, z); lines[k] = { c, off };
    const at = (p, d, y) => { const X = p[0] - p[3] * d, Z = p[1] + p[2] * d; return [X, H(X, Z) + y, Z]; }, on = (i) => rr || Math.abs(P[i][1]) <= FAR;
    // where the avenue and the Key Route cross, planks lie between the rails
    const cross = P.map(p => rr ? over(k, p[0], p[1]) : key ? ['shattuck', 'telegraph', 'grove'].some(a => near(a, p[0], p[1], STREETS[a].w / 2 - 2.66)) : near('s55', p[0], p[1], gauge('s55', p[0]) + 2.6)), two = (i) => Math.max(O[i], O[i + 1]) > .02, wide = (i) => Math.min(O[i], O[i + 1]) > TIE + .05;
    const strip = (g, i, a, b, y, lay, col) => { g.mat(lay, col); const p = P[i], q = P[i + 1], s = 1 / SIZE[lay], [a0, a1] = a, [b0, b1] = b; g.quad(at(p, a0, y), at(p, b0, y), at(q, b1, y), at(q, a1, y)); g.U.set([a0 * s, p[4] * s, b0 * s, p[4] * s, b1 * s, q[4] * s, a1 * s, q[4] * s], (g.n - 4) * 2); };
    const span = (i, t, d) => [t * O[i] + d, t * O[i + 1] + d];
    for (let i = 0; i < n - 1; i++) { if (!on(i)) continue; const x = cross[i];
      if (key) { if (x) for (const t of two(i) ? [-1, 1] : [0]) { const n0 = top.n; strip(top, i, span(i, t, -1.5), span(i, t, 1.5), .02, L.PLANK, 0x8f8272); mark(n0, P[i], 0, 3); } else { strip(bed, i, span(i, -1, -1.85), [0, 0], .02, L.GRAVEL, 0xf0e6d8); strip(bed, i, [0, 0], span(i, 1, 1.85), .02, L.GRAVEL, 0xf0e6d8); } }
      else if (!x) { const e = O[i] - 1.32; for (const [a, b, tone] of [[-O[i] - 1.32, -e, 0xffffff], [-e, e, 0xf0ece4], [e, O[i] + 1.32, 0xffffff]]) strip(bed, i, [a, a], [b, b], .014, L.BASALT, tone); } }
    // ties under the open track of the Key Route, and the tone they turn into far away
    if (key) { for (let i = 0; i < n - 1; i++) if (on(i) && !cross[i]) for (const [a, b] of wide(i) ? [[span(i, -1, -TIE), span(i, -1, TIE)], [span(i, 1, -TIE), span(i, 1, TIE)]] : [[span(i, -1, -TIE), span(i, 1, TIE)]]) { const n0 = top.n; strip(top, i, a, b, .024, L.TIMBER, 0x9a8a7a); mark(n0, P[i], 0, 2); }
      let piece = -1; for (const p of resample(c, STEP)) { if (cross[Math.min(n - 1, Math.round(p[4] / 4))] || !on(Math.min(n - 1, Math.round(p[4] / 4)))) continue; const m = Math.floor(p[4] / PIECE); if (m !== piece) { piece = m; g = new Geo(16384); tag = []; sets.push({ g, tag, x: p[0], z: p[1] }); } const o = off(p[0]), one = o <= TIE + .05, ry = Math.atan2(p[2], p[3]); for (const t of one ? [0] : [-1, 1]) { const q = at(p, t * o, .012), w = TIE + (one ? o : 0), n0 = g.n; g.at(...q, ry, G => G.mat(L.TIMBER, 0x9a8a7a).box(-w, 0, -.1, w, .028, .1, 'b')); mark(n0, p, 0, 1); } } g = top; tag = rails; }
    // the groove for the wheels' flanges, then the rails on top
    const ribbon = (i, d, w, y, kind) => { const p = P[i], q = P[i + 1], n0 = top.n; top.quad(at(p, d[0] - w, y), at(p, d[0] + w, y), at(q, d[1] + w, y), at(q, d[1] - w, y)); mark(n0, p, (j) => j === 0 || j === 3 ? -w : w, kind); };
    for (const rail of [0, 1]) for (const t of [-1, 1]) for (const s of [-1, 1]) for (let i = 0; i < n - 1; i++) { if (!on(i) || (t > 0 && !two(i))) continue; const d = span(i, t, s * GAUGE), p = P[i], q = P[i + 1];
      if (!rail) { top.mat(L.STEEL, 0x3a332c); ribbon(i, d.map(v => v - s * .070), .025, .019, 0); continue; }
      top.mat(L.STEEL, 0x9a938c, 235); const lo = .015, hi = .047; for (const e of [-1, 1]) { const w = e * RAIL, a = at(p, d[0] + w, lo), b = at(q, d[1] + w, lo), c1 = at(q, d[1] + w, hi), d1 = at(p, d[0] + w, hi), n0 = top.n; e < 0 ? top.quad(b, a, d1, c1) : top.quad(a, b, c1, d1); mark(n0, p, w, 0); } ribbon(i, d, RAIL, hi, 0); }
  }
  const add = (g, o, mat) => { const m = new THREE.Mesh(g, mat); Object.assign(mat, { polygonOffset: true, ...o }); m.receiveShadow = true; m.matrixAutoUpdate = false; m.frustumCulled = false; scene.add(m); return m; };
  const shape = (q, l) => { const b = q.build(); b.setAttribute('aW', new THREE.BufferAttribute(new Float32Array(l), 4)); return b; }, steel = uberMaterial(thin), o = { transparent: true, depthWrite: false, polygonOffsetFactor: -2, polygonOffsetUnits: -14 };
  T.bed = add(bed.build(), { polygonOffsetFactor: -1, polygonOffsetUnits: -6 }, uberMaterial()); T.ties = sets.filter(s => s.g.n).map(s => { const m = add(shape(s.g, s.tag), o, steel), b = m.geometry; b.computeBoundingSphere(); m.frustumCulled = true; m.renderOrder = 1; return { m, c: b.boundingSphere.center, r: b.boundingSphere.radius }; });
  T.rails = add(shape(top, rails), o, steel); T.rails.renderOrder = 2; return lines;
}
/** Single ties are drawn only where they can be told apart. */
export function nearTies(T, p) { for (const s of T.ties) s.m.visible = p.distanceTo(s.c) < SIGHT + s.r; }
