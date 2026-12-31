// People at play: marksmen in the shooting gallery, bowlers on the box ball alleys, strong men at the striker, a photographer and his
// sitters, guests in the lunch room, children on the swings. Each game is a small script that goes round and round; the hands
// follow whatever they hold. The booths themselves are in booths.js, the noises in gamesound.js.
import * as THREE from './three.js';
import { L } from './mat.js';
import { Geo } from './geo.js';
import { loft } from './forms.js';
import { fleet } from './rides1.js';
import { Wires } from './fit.js';
import { Figures, dress, Pose, seat, HIP } from './people.js';
import { GALLERY, ALLEY, MOON, chairs } from './booths.js';
import { RNG, clamp, lerp, smooth, TAU } from './util.js';
const PI = Math.PI, V3 = THREE.Vector3, Q4 = THREE.Quaternion, M4 = THREE.Matrix4, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), ease = (k) => smooth(0, 1, k);
/** One stretch of a script: fn hears how far along it is, from 0 to 1. */
const over = function* (d, fn) { for (let t = 0; t < d;) { t += yield; fn(Math.min(1, t / d)); } };
const wait = function* (d) { for (let t = 0; t < d;) t += yield; };

// ---- hands ------------------------------------------------------------------------------------------
/** Where the palm comes to when the shoulder is bent by S, the elbow by E and the arm held out by A: the same joints as in people.js. s: -1 left, 1 right. */
function palm(s, S, E, A, o) {
  let c = Math.cos(E), n = Math.sin(E), x = s * .013, y = -.30 * c + .006 * n, z = -.30 * n - .006 * c, t = clamp((E - .45) / .5); t = s * .62 * t * t * (3 - 2 * t); c = Math.cos(t); n = Math.sin(t); const X = c * x + n * z; z = c * z - n * x; x = X + s * .032; y -= .285;
  c = Math.cos(S); n = Math.sin(S); const Y = c * y - n * z; z = n * y + c * z; c = Math.cos(s * A); n = Math.sin(s * A); o[0] = c * x - n * Y + s * .19; o[1] = n * x + c * Y + 1.415; o[2] = z;
}
const STARTS = [[.3, 1, 0], [1.1, 1.8, .3], [1.7, 1, .1], [2.4, 1, .1], [.6, .2, -.3], [1.3, 2.2, .5], [1.3, 1, .9], [.7, .7, 1.2]], O = [0, 0, 0], H = [0, 0, 0], J = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], B = [0, 0, 0], N = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
const det = (a, b, c) => a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0]);
/** Bend q = [S, E, A] until the palm is at T; returns by how much it misses. */
function bend(s, T, q, n) {
  let e = 9; for (let k = 0; ; k++) {
    palm(s, q[0], q[1], q[2], O); const a = T[0] - O[0], b = T[1] - O[1], c = T[2] - O[2]; e = Math.hypot(a, b, c); if (e < .003 || k >= n) return e;
    for (let i = 0; i < 3; i++) { q[i] += .001; palm(s, q[0], q[1], q[2], H); q[i] -= .001; for (let j = 0; j < 3; j++) J[i][j] = (H[j] - O[j]) * 1e3; B[i] = J[i][0] * a + J[i][1] * b + J[i][2] * c; }
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) N[i][j] = J[i][0] * J[j][0] + J[i][1] * J[j][1] + J[i][2] * J[j][2] + (i === j ? .0012 : 0);
    const D = det(N[0], N[1], N[2]), d = [0, 1, 2].map(i => { const m = N.map((r, j) => r.map((v, k) => k === i ? B[j] : v)); return clamp(det(m[0], m[1], m[2]) / D, -.5, .5); }); q[0] = clamp(q[0] + d[0], -1, 3.1); q[1] = clamp(q[1] + d[1], .02, 2.5); q[2] = clamp(q[2] + d[2], -.9, 1.7);
  }
}
/** Bring a hand (s: -1 left, 1 right) to a point of the figure's own frame, w of the way from where it is now. The arm never jumps. */
export function reach(f, s, p, w = 1) {
  const a = f.a, i = s < 0 ? 0 : 1, c = Math.cos(a[22]), n = Math.sin(a[22]), y = p[1] - .94, T = [p[0], .94 + c * y - n * p[2], n * y + c * p[2]], m = f.arm ||= { q: [STARTS[0].slice(), STARTS[0].slice()], at: [null, null], rest: [0, 0], lim: [.4, .4] }, q = m.q[i]; let e = bend(s, T, q, 7);
  if (e > .02 && --m.rest[i] < 0) { for (const o of STARTS) { const r = o.slice(), d = bend(s, T, r, 24); if (d < e - .008) { e = d; q[0] = r[0]; q[1] = r[1]; q[2] = r[2]; m.lim[i] = .09; } } m.rest[i] = e > .02 ? 3 : 0; }
  const d = w < .15 || !m.at[i] ? m.at[i] = q.slice() : m.at[i]; const v = m.lim[i] = Math.min(.4, m.lim[i] * 1.25); for (let k = 0; k < 3; k++) d[k] += clamp(q[k] - d[k], -v, v);
  a[16 + i] = lerp(a[16 + i], d[0], w); a[18 + i] = lerp(a[18 + i], d[1], w); a[20 + i] = lerp(a[20 + i], d[2], w); if (w > .99) f.miss = Math.max(f.miss || 0, e); return e;
}

/** Somebody with a place to stand and something to do. */
class Body {
  constructor(f, x, y, z, r) { this.f = f; this.home = { x, y, z, r }; this.hands = [null, null]; this.w = [0, 0]; this.lean = this.squat = this.yaw = this.pitch = this.look = this.walk = this.stride = this.joy = this.sit = 0; this.arm = [0, 0, 0, 0]; this.stand(x, z, r); f.y = y; }
  stand(x, z, r) { const f = this.f; f.x = x; f.z = z; if (r !== undefined) f.r = r; }
  /** A point of this body's own frame, in the world. */
  out(p) { const f = this.f, c = Math.cos(f.r) * f.s, n = Math.sin(f.r) * f.s; return [f.x + c * p[0] + n * p[2], f.y + p[1] * f.s, f.z - n * p[0] + c * p[2]]; }
  /** And the other way round. */
  into(x, y, z) { const f = this.f, c = Math.cos(f.r) / f.s, n = Math.sin(f.r) / f.s, dx = x - f.x, dz = z - f.z; return [c * dx - n * dz, (y - f.y) / f.s, n * dx + c * dz]; }
  /** Hold on to a point of the world, or with own = true to a point of the body's frame. */
  hold(s, p, w = 1, own) { const i = s < 0 ? 0 : 1; this.hands[i] = own ? p : this.into(p[0], p[1], p[2]); this.w[i] = w; }
  free() { this.w[0] = this.w[1] = 0; }
  /** Where the palm really is, with something held at o from it. */
  palm(s, o = [0, 0, 0]) { const a = this.f.a, i = s < 0 ? 0 : 1, c = Math.cos(a[22]), n = Math.sin(a[22]); palm(s, a[16 + i], a[18 + i], a[20 + i], O); const y = O[1] - .94, z = O[2]; return this.out([O[0] + o[0], .94 + c * y + n * z + o[1] - (this.drop || 0) / this.f.s, c * z - n * y + o[2]]); }
  pose(t, dt) {
    const f = this.f, a = f.a, y = f.y; if (this.walk > .02) { Pose.walk(a, f.ph = (f.ph || 0) + this.walk * dt * 3.7 / f.s, clamp(this.walk / 1.1, .3, 1.2) * (this.fast || 1)); if (this.fast > 1) { const k = this.fast - 1; a[18] += 2.0 * k; a[19] += 2.0 * k; a[22] += .26 * k; } } else Pose.idle(a, t, f.sd);
    if (this.sit > 0) { const b = a.slice(12, 24), k = this.sit; Pose.sit(a, t, f.sd); Pose.knees(f); a[22] -= .08; if (k < 1) for (let i = 0; i < 12; i++) a[12 + i] = lerp(b[i], a[12 + i], k); }
    a[22] += this.lean; a[23] = lerp(a[23], this.yaw, this.look); a[31] = this.pitch; if (this.stride) { a[12] += .55 * this.stride; a[14] += .30 * this.stride; a[13] -= .42 * this.stride; a[15] += .25 * this.stride; }
    if (this.squat > 0) { const h = Math.acos(clamp((.92 - this.squat * .5) / .92, .3, 1)) * 1.4, k = h + Math.asin(clamp(.43 * Math.sin(h) / .49)); a[12] += h; a[13] += h; a[14] += k; a[15] += k; } if (this.squat > 0 || this.stride) f.y = y - (.92 - Math.max(.43 * Math.cos(a[12]) + .49 * Math.cos(a[14] - a[12]), .43 * Math.cos(a[13]) + .49 * Math.cos(a[15] - a[13]))) * f.s;
    if (this.joy > 0) { const k = Math.min(1, this.joy * 2), q = .055 * Math.abs(Math.sin(t * 11 + f.sd)); for (const s of [-1, 1]) if (!this.w[s < 0 ? 0 : 1]) reach(f, s, [s * (.012 + q), 1.24, -.32], k); this.joy = Math.max(0, this.joy - dt * .55); }
    if (this.arm[3] > 0) for (let i = 0; i < 3; i++) a[16 + i * 2] = lerp(a[16 + i * 2], this.arm[i], this.arm[3]);
    this.drop = y - f.y; for (const s of [-1, 1]) { const i = s < 0 ? 0 : 1, h = this.hands[i]; if (this.w[i] > 0) reach(f, s, [h[0], h[1] + this.drop / f.s, h[2]], this.w[i]); } Figures.stand(f); f.y = y;
  }
}

// ---- smoke and fire ---------------------------------------------------------------------------------
/** Soft puffs that face the eye: powder smoke, dust from a broken pipe, the light at a muzzle. */
export class Puffs {
  constructor(scene, n = 72) {
    this.n = n; this.l = []; const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); this.b = new THREE.InstancedInterleavedBuffer(new Float32Array(n * 12), 12, 1); this.b.setUsage(THREE.DynamicDrawUsage); ['iA', 'iB', 'iC'].forEach((k, i) => g.setAttribute(k, new THREE.InterleavedBufferAttribute(this.b, 4, i * 4))); g.instanceCount = 0;
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, vertexShader: 'attribute vec4 iA,iB,iC; varying vec4 vB; varying vec4 vQ; void main(){ vB=iB; vQ=vec4(position.xy,iC.yz); float c=cos(iC.x),s=sin(iC.x); vec4 p=viewMatrix*vec4(iA.xyz,1.); p.xy+=vec2(c*position.x-s*position.y,s*position.x+c*position.y)*iA.w; gl_Position=projectionMatrix*p; }',
      fragmentShader: /* glsl */`varying vec4 vB; varying vec4 vQ; float h2(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);} float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y);}
        void main(){ float r=length(vQ.xy); if(r>1.) discard; if(vB.a<0.){ float a=atan(vQ.y,vQ.x),k=mix(1.,.45+.55*pow(abs(cos(a*2.5+vQ.z)),3.),vQ.w),f=pow(max(0.,1.-r/k),1.6)+1.6*pow(max(0.,1.-r*2.4),2.); gl_FragColor=vec4(vB.rgb*f,0.); return; }
          float n=ns(vQ.xy*2.2+vQ.z*7.)*.65+ns(vQ.xy*5.+vQ.z*3.)*.35,a=vB.a*smoothstep(1.,.15,r+.75*(n-.45)); gl_FragColor=vec4(vB.rgb*(.8+.4*n)*a,a); }` });
    const me = this.mesh = new THREE.Mesh(g, m); me.frustumCulled = false; me.renderOrder = 6; me.name = 'puffs'; me.visible = false; scene.add(me);
  }
  /** Smoke at p with speed v, growing from s0 to s1 over a life of so many seconds. fire: a flash instead, brighter than any wall. k: how fast the air stops it, g: how heavy it is, to: the colour it cools to. */
  add(p, v, s0, s1, life, a = .5, o = {}) { if (this.l.length < this.n) this.l.push({ p: p.slice(), v: v.slice(), s0, s1, life, a, t: 0, r: Math.random() * TAU, sd: Math.random() * 10, c: o.c || [.92, .94, 1], to: o.to, k: o.k ?? 2.6, g: o.g || 0, fire: o.fire || 0, star: o.soft ? 0 : 1 }); }
  update(dt, expo) {
    const A = this.b.array, m = Wires.amb.value.x * .30; let k = 0; this.l = this.l.filter(q => (q.t += dt) < q.life);
    for (const q of this.l) { const u = q.t / q.life, d = Math.exp(-dt * q.k), w = q.to ? Math.min(1, u * 2.6) : 0, C = (i) => q.to ? lerp(q.c[i], q.to[i], w) : q.c[i]; for (let i = 0; i < 3; i++) { q.p[i] += q.v[i] * dt; q.v[i] *= d; } q.v[1] += dt * (.12 - q.g); q.r += dt * .3; const s = lerp(q.s0, q.s1, Math.sqrt(u)), f = q.fire ? q.fire / expo * (1 - u * .6) : m, o = k * 12; A[o] = q.p[0]; A[o + 1] = q.p[1]; A[o + 2] = q.p[2]; A[o + 3] = s; A[o + 4] = C(0) * f; A[o + 5] = C(1) * f; A[o + 6] = C(2) * f; A[o + 7] = q.fire ? -1 : q.a * (1 - u) ** 1.4 * Math.min(1, q.t * 24); A[o + 8] = q.r; A[o + 9] = q.sd; A[o + 10] = q.star; k++; }
    this.mesh.geometry.instanceCount = k; this.mesh.visible = k > 0; if (k) this.b.needsUpdate = true;
  }
}

// ---- things ------------------------------------------------------------------------------------------
const make = (fn, cap = 2048) => { const g = new Geo(cap); fn(g); return g; };
/** A slide-action .22 of the kind most galleries used: 41 inches long, the grip at the origin, the barrel along -z. */
const rifle = () => make(g => {
  g.mat(L.TIMBER, 0x74401f, 215); loft(g, [[0, .006, -.02], [0, -.012, .05], [0, -.018, .12], [0, -.040, .22], [0, -.066, .345]], [[.016, .022], [.015, .020], [.017, .026], [.019, .042], [.018, .060]], 8, { up: [0, 1, 0] }); g.mat(L.PAINT, 0x24262b, 120).box(-.017, -.128, .343, .017, -.006, .350); loft(g, [[0, .004, .046], [0, .012, .026], [0, .017, .006], [0, .018, -.02], [0, .018, -.160], [0, .022, -.180]], [[.006, .008], [.0105, .020], [.0135, .030], [.0145, .032], [.0145, .032], [.0125, .024]], 14, { up: [0, 1, 0] }); g.beam([0, .043, .006], [0, .050, .036], .008, .010);
  g.rod([0, -.014, -.035], [0, -.046, -.03], .003, .003, 5); for (let i = 0; i < 5; i++) { const a = PI * i / 5, b = PI * (i + 1) / 5; g.rod([0, -.014 - .034 * Math.sin(a), -.03 - .036 * Math.cos(a)], [0, -.014 - .034 * Math.sin(b), -.03 - .036 * Math.cos(b)], .0035, .0035, 5); }
  g.rod([0, .036, -.17], [0, .036, -.70], .0125, .0105, 8); g.rod([0, .012, -.17], [0, .012, -.60], .0085, .0085, 7); g.box(-.012, .006, -.585, .012, .046, -.570); g.box(-.0015, .046, -.692, .0015, .062, -.676); g.box(-.0075, .048, -.262, .0075, .055, -.254).box(-.0075, .055, -.262, -.0026, .062, -.254).box(.0026, .055, -.262, .0075, .062, -.254);
});
const slide = () => make(g => { g.mat(L.TIMBER, 0x74401f, 200).push().move(0, .012, -.385).rotX(PI / 2); const p = [[0, 0], [.018, .002]]; for (let i = 0; i < 8; i++) p.push([.0205, .008 + i * .015], [.0185, .014 + i * .015]); p.push([.018, .130], [0, .132]); g.lathe(p, 9).pop(); }, 1024);
/** A duck of cast iron, going the way of +x; it stands on y = 0 and falls about that line. */
const duck = (c) => make(g => { g.mat(L.PAINT, c, 170); g.push().scale(1, 1, .42); g.push().move(0, .105, 0).rotZ(.12).scale(.165, .085, .10).sphere(0, 0, 0, 1, 12, 8).pop(); g.sphere(.135, .225, 0, .056, 10, 7); g.pop(); loft(g, [[.085, .13, 0], [.125, .19, 0]], [[.05, .026], [.036, .022]], 8, { side: [1, 0, 0], up: [0, 0, 1] }); g.push().move(-.165, .15, 0).rotZ(.7).scale(.07, .03, .02).sphere(0, 0, 0, 1, 8, 5).pop(); g.mat(L.PAINT, 0xd8842a).push().move(.205, .215, 0).scale(.035, .014, .016).sphere(0, 0, 0, 1, 7, 5).pop(); g.mat(L.PAINT, 0x1a1612); for (const s of [-1, 1]) g.sphere(.15, .24, s * .022, .009, 6, 4); g.mat(L.PAINT, 0x8a5a2a); for (const s of [-1, 1]) g.push().move(-.03, .115, s * .040).rotZ(.15).scale(.085, .042, .008).sphere(0, 0, 0, 1, 9, 5).pop(); g.mat(L.STEEL, 0x2f2c28).box(-.02, -.05, -.008, .02, .04, .008); });
const pipe = () => make(g => { g.mat(L.PAINT, 0xf4f0e6, 190).push().rotZ(-.12).lathe([[.012, 0], [.021, .012], [.026, .04], [.023, .062], [.017, .064]], 9).pop(); g.rod([0, .012, 0], [-.045, .03, 0], .008, .006, 6); g.rod([-.045, .03, 0], [-.17, .062, 0], .006, .0045, 6); g.mat(L.TIMBER, 0x5a3a26).box(-.012, -.03, -.01, .012, .004, .01); }, 1024);
/** A bull's-eye on a hinge at the origin. */
const eye = () => make(g => { [[.235, 0xf4f0e4], [.175, 0x24211e], [.115, 0xf4f0e4], [.055, 0xb02a1e]].forEach(([r, c], i) => { g.mat(L.PAINT, c, 170).push().move(0, -.27, .006 * i).rotX(PI / 2).lathe([[r, 0], [r, .006], [0, .0065]], 22).pop(); }); g.mat(L.STEEL, 0x5a5650).push().move(0, -.27, -.002).rotX(-PI / 2).lathe([[.235, 0], [0, .001]], 22).pop(); g.box(-.02, -.06, -.006, .02, .01, .003); }, 1024);
const ballG = () => make(g => { g.mat(L.TIMBER, 0x5e3018, 235).sphere(0, 0, 0, ALLEY.ball, 18, 12); g.mat(L.PAINT, 0xd8b070); g.lathe([[ALLEY.ball + .0006, -.004], [ALLEY.ball + .0006, .004]], 18, true); });
/** A pin that hangs on its rod from a hinge at the origin. */
const pin = () => make(g => { const h = ALLEY.hinge - ALLEY.y; g.mat(L.STEEL, 0x4a4844).rod([0, 0, 0], [0, -h + .28, 0], .008, .008, 6); g.mat(L.TIMBER, 0xe0c090, 210).push().move(0, -h + .012, 0).lathe([[0, 0], [.030, 0], [.044, .06], [.047, .10], [.036, .16], [.018, .205], [.021, .235], [.026, .255], [.018, .28], [0, .284]], 12).pop(); g.mat(L.PAINT, 0xa82a20).push().move(0, -h + .012, 0).lathe([[.0255, .182], [.0215, .196]], 12, true).pop(); }, 1024);
const lever = () => make(g => { g.mat(L.STEEL, 0x3a3834, 200).rod([0, 0, 0], [0, 1.02, 0], .014, .011, 7); g.mat(L.TIMBER, 0x2c1a10, 230).sphere(0, 1.05, 0, .038, 10, 7); }, 512);
/** The long mallet of the striker: grip at the origin, handle along -z, the head across it. */
const mallet = () => make(g => { g.mat(L.TIMBER, 0xc89a62, 180).rod([0, 0, .06], [0, 0, -.92], .017, .021, 9); g.mat(L.TIMBER, 0x8a5a34, 160).push().move(0, -.14, -.92).lathe([[0, 0], [.082, 0], [.092, .02], [.096, .14], [.092, .26], [.082, .28], [0, .28]], 14).pop(); g.mat(L.STEEL, 0x3a3834); for (const y of [-.115, .085]) g.push().move(0, y, -.92).lathe([[.096, 0], [.0975, .004], [.0975, .026], [.096, .03]], 14, true).pop(); }, 1024);
const chaser = () => make(g => { g.mat(L.PAINT, 0xb02a1e, 210).box(-.055, 0, -.02, .055, .13, .035); g.mat(L.GOLD, 0xffffff).push().move(0, .065, .036).rotX(PI / 2).lathe([[.034, 0], [0, .004]], 12).pop(); }, 512);
/** The flash lamp: a trough of powder on a handle. */
const lamp = () => make(g => { g.mat(L.TIMBER, 0x3a2618).rod([0, -.10, 0], [0, .16, 0], .014, .012, 7); g.mat(L.STEEL, 0x8a8880, 220).box(-.15, .16, -.03, .15, .17, .03).box(-.15, .17, -.03, .15, .20, -.022).box(-.15, .17, .022, .15, .20, .03); g.mat(L.PAINT, 0xd8d8d4).box(-.12, .17, -.018, .12, .182, .018); }, 512);
const cup = () => make(g => { g.mat(L.PAINT, 0xf8f4ec, 230).lathe([[.022, 0], [.036, .012], [.042, .05], [.044, .07], [.038, .068], [.034, .02], [0, .014]], 11); g.mat(L.PAINT, 0x3a2214, 230).push().move(0, .056, 0).lathe([[.039, 0], [0, .001]], 11).pop(); g.mat(L.PAINT, 0xf8f4ec, 230).rod([.042, .055, 0], [.064, .045, 0], .005, .005, 5).rod([.064, .045, 0], [.058, .02, 0], .005, .005, 5).rod([.058, .02, 0], [.037, .016, 0], .005, .005, 5); }, 1024);
/** A swing hanging from the origin, and the plank of a see-saw. */
const swing = (h) => make(g => { g.mat(L.PAINT, 0x9a8460); for (const s of [-1, 1]) g.rod([s * .24, 0, 0], [s * .22, -h, 0], .011, .011, 6); g.mat(L.PLANK, 0x9a6a40).box(-.27, -h - .035, -.11, .27, -h, .11); }, 512);
const plank = () => make(g => { g.mat(L.PLANK, 0xa8784a).box(-.13, .05, -1.75, .13, .095, 1.75); g.mat(L.TIMBER, 0x5a3c28); for (const s of [-1, 1]) { g.rod([-.17, .26, s * 1.22], [.17, .26, s * 1.22], .015, .015, 6); g.rod([0, .09, s * 1.22], [0, .26, s * 1.22], .015, .015, 6); } g.box(-.10, 0, -.10, .10, .05, .10); }, 512);

/** The frame of a booth as built: from its own metres to the world. */
class Frame {
  constructor({ m, l, D }) { this.l = l; this.D = D; this.m = m; this.r = Math.atan2(m[6], m[8]); this.M = new M4().set(m[0], m[3], m[6], m[9], m[1], m[4], m[7], m[10], m[2], m[5], m[8], m[11], 0, 0, 0, 1); }
  at(x, y, z) { const m = this.m; return [m[0] * x + m[3] * y + m[6] * z + m[9], m[1] * x + m[4] * y + m[7] * z + m[10], m[2] * x + m[5] * y + m[8] * z + m[11]]; }
}
const FLOOR = .11, NIL = new M4().makeScale(0, 0, 0), ONE = new V3(1, 1, 1), X = new V3(1, 0, 0), Y = new V3(0, 1, 0), Z = new V3(0, 0, 1);

export { Body, Frame, make, over, wait, palm };
export class Games {
  /** o: scene, P (the park), crowd, figs, nav, W */
  constructor(o) { Object.assign(this, o); this.r = RNG(1890); this.ev = []; this.zones = []; this.byId = {}; this.later = []; this.t = 0; this.tick = 0; this.puffs = new Puffs(this.scene); this.people = []; this.n = 0; }
  who(kind, o = {}) { const f = this.figs.add(kind, {}); dress(f, kind, this.r); f.sd = this.r() * 10; f.q = 0; f.id = this.n++; f.game = 1; f.a[30] = 0; Object.assign(f, o); return f; }
  body(kind, x, y, z, r, o) { const b = new Body(this.who(kind, o), x, y, z, r); this.still(b.f); return b; }
  /** Strollers keep clear of the people at play, and so does the visitor. */
  still(f) { const k = Math.floor(f.x / 1.4) * 4096 + Math.floor(f.z / 1.4), l = this.crowd.still.get(k); l ? l.push(f) : this.crowd.still.set(k, [f]); }
  fleet(g, n, name, shade = false) { const m = fleet(this.P, g, n, name); m.castShadow = shade; for (let i = 0; i < n; i++) m.setMatrixAt(i, NIL); return m; }
  /** A game in its place: who plays, what moves, and what happens in a frame. */
  zone(id, at, far, q) { const z = { id, x: at[0], z: at[2], far, open: false, posts: [], ...q }; z.bodies ||= []; for (const b of z.bodies) { b.f.on = false; this.people.push(b.f); } z.posts = z.bodies.filter(b => b.home && !b.free0).map(b => [b.home.x, b.home.z, 0]); this.nav.posts(z.posts); this.zones.push(z); return this.byId[id] = z; }
  /** The two at a stand let go of everything and stand up straight. */
  rest(s) { for (const b of [s.a, s.b]) { b.free(); b.lean = b.look = b.yaw = b.pitch = b.walk = b.joy = b.squat = b.stride = b.sit = b.arm[3] = 0; } }
  /** They make room for the visitor, whose body is me, and look on from these places: x, z and which way. */
  lend(s, me, at) { this.rest(s); s.guest = me; [s.a, s.b].forEach((b, i) => { const [x, z, r] = at[i]; b.stand(x, z, r); b.f.y = this.nav.floor(x, z); }); }
  /** And come back to where they were. */
  back(z, s) { if (!s.guest) return; s.guest = null; for (const b of [s.a, s.b]) { b.stand(b.home.x, b.home.z, b.home.r); b.f.y = b.home.y; } z.fresh(s); }
  soon(s, fn) { this.later.push([this.t + s, fn]); }
  say(k, p, v = 1, rate = 1, at = 0) { this.ev.push({ k, p, v, rate, at }); }
  *build(mul = 1) { this.mul = mul; const F = this.F = this.P.booths.map(b => new Frame(b)); this.gallery(F[4]); yield 'gallery'; this.alleys(F[1]); yield 'alleys'; this.striker(); yield 'striker'; this.photographer(F[2]); yield 'photos'; this.lunch(F[3]); yield 'lunch'; this.playground(); yield 'swings'; }

  // ---- the shooting gallery -------------------------------------------------------------------------
  gallery(F) {
    const { l, D } = F, r = this.r, G = GALLERY, zt = D + G.line, len = l - 2 * G.hood, n = Math.ceil((len + 1) / G.gap), rows = G.rows.map((y, j) => ({ y, dir: j ? -1 : 1, n, L: n * G.gap, at: r() * 9, down: new Float32Array(n), m: this.fleet(duck(j ? 0xe8c25a : 0xf6f2e6), n, 'ducks' + j) }));
    const np = Math.max(7, Math.round((l - 2 * G.hood - .55) / .42)), pipes = { m: this.fleet(pipe(), np, 'pipes'), x: Array.from({ length: np }, (_, i) => lerp(G.hood + .35, l - G.hood - .2, i / (np - 1))), up: new Float32Array(np).fill(1), gone: new Uint8Array(np) }, eyes = { m: this.fleet(eye(), 3, 'eyes'), t: [9, 9, 9] };
    const guns = this.fleet(rifle(), 3, 'rifles', true), slides = this.fleet(slide(), 3, 'slides'), cast = [['man', 'woman', { s: 1.02 }, { s: .95 }], ['boy', 'man', { s: .84 }, { s: 1.0 }], ['man', 'man', { s: .99 }, { s: 1.03 }]], SK = { man: .74, woman: .66, boy: .5 };
    const S = G.stands.map((u, i) => {
      const x = lerp(.3, l - .3, u / 4), [ka, kb, oa, ob] = cast[i], P = (dx, z) => F.at(x + dx, FLOOR, z), a = P(-.34, -.86), b = P(.42, -.70), q = { i, x, F, k: 0, grip: 0, pull: 0, kick: 0, aim: new V3(...F.at(x, 1.6, D)), goal: null, M: new M4(), rest: { p: new V3(...F.at(x - .30, 1.045, -1.40)), q: new Q4().setFromAxisAngle(Y, F.r).multiply(new Q4().setFromAxisAngle(Z, PI / 2)) } };
      q.a = this.body(ka, ...a, F.r, oa); q.b = this.body(kb, ...b, F.r + .22, ob); for (const m of [q.a, q.b]) m.skill = SK[m.f.kind.name]; return q;
    });
    const T = { rows, pipes, eyes, F, zt }; const Zn = this.zone('gallery', F.at(l / 2, 0, -4), 130, { bodies: S.flatMap(s => [s.a, s.b]), meshes: [...rows.map(q => q.m), pipes.m, eyes.m, guns, slides], S, T,
      guns, slides, fresh: (s) => { s.k = s.grip = s.pull = s.kick = 0; s.goal = null; this.rest(s); s.run = this.shoot(s, T); }, reset() { for (const s of S) this.fresh(s); },
      step: (dt, t) => { this.targets(T, dt); for (const s of S) { if (s.guest) s.a.pose(t, dt); else { s.run.next(dt); this.gun(s, dt, t, guns, slides); } s.b.pose(t, dt); } guns.instanceMatrix.needsUpdate = slides.instanceMatrix.needsUpdate = true; } }); return Zn;
  }
  /** The chains run, what was hit lies down until it has been round the corner, broken pipes are replaced when a new hand begins. */
  targets(T, dt) {
    const { rows, pipes, eyes, F, zt } = T, G = GALLERY, m = this.m1 ||= new M4(), n = this.m2 ||= new M4(), x0 = G.hood - .45;
    for (const R of rows) { R.at = (R.at + dt * .42) % R.L; for (let i = 0; i < R.n; i++) { const u = (R.at + i * G.gap) % R.L, x = R.dir > 0 ? x0 + u : F.l - x0 - u; if (u < .3) R.down[i] = 0; if (R.down[i] > 0) R.down[i] = Math.min(1, R.down[i] + dt * 7); m.makeTranslation(x, R.y, zt); if (R.down[i]) m.multiply(n.makeRotationX(-1.45 * ease(R.down[i]))); if (R.dir < 0) m.multiply(n.makeRotationY(PI)); R.m.setMatrixAt(i, m.premultiply(F.M)); } R.m.instanceMatrix.needsUpdate = true; }
    pipes.x.forEach((x, i) => { if (!pipes.gone[i] && pipes.up[i] < 1) pipes.up[i] = Math.min(1, pipes.up[i] + dt * 1.6); pipes.m.setMatrixAt(i, pipes.gone[i] ? NIL : m.makeTranslation(x, G.pipes + .02 - .12 * (1 - pipes.up[i]), zt).premultiply(F.M)); }); pipes.m.instanceMatrix.needsUpdate = true;
    G.eyes.forEach(([u, y], i) => { const t = eyes.t[i] += dt; eyes.m.setMatrixAt(i, m.makeTranslation(F.l * u, y + .29, zt - .08).multiply(n.makeRotationX(-.75 * Math.exp(-t * 1.7) * Math.abs(Math.sin(t * 8)))).premultiply(F.M)); }); eyes.m.instanceMatrix.needsUpdate = true;
  }
  /** What to shoot at next: mostly a duck that is coming along, sometimes a pipe or the bull's-eye. */
  choose(s, T) {
    const { F, rows, pipes, zt } = T, G = GALLERY, r = this.r, k = r(); if (k < .16) { const i = clamp(Math.round(r.gauss() * .5 + s.i), 0, 2); return { k: 'eye', i, y: G.eyes[i][1], at: () => F.at(F.l * G.eyes[i][0], G.eyes[i][1] + .02, zt) }; }
    if (k < .40) { const c = pipes.x.map((x, i) => [Math.abs(x - s.x) + r() * 2, i]).filter(q => !pipes.gone[q[1]] && !pipes[q[1]]).sort((a, b) => a[0] - b[0])[0]; if (c) return { k: 'pipe', i: c[1], at: () => F.at(pipes.x[c[1]] - .01, G.pipes + .05, zt) }; }
    const R = r.pick(rows), pos = (i) => { const u = (R.at + i * G.gap) % R.L, x0 = G.hood - .45; return R.dir > 0 ? x0 + u : F.l - x0 - u; }; let b = 0, bd = 1e9; for (let i = 0; i < R.n; i++) { const x = pos(i), go = R.dir > 0 ? F.l - G.hood - x : x - G.hood; if (R.down[i] || go < 1.3 || (R.dir > 0 ? x < G.hood + .2 : x > F.l - G.hood - .2)) continue; const d = Math.abs(x + R.dir * .5 - s.x) + r() * 1.4; if (d < bd) { bd = d; b = i; } } return { k: 'duck', R, i: b, at: () => F.at(pos(b), R.y + .11, zt) };
  }
  /** One stand at the counter, over and over: take the rifle up, fire, work the slide, lay it down, let the other one try. */
  *shoot(s, T) {
    const r = this.r; yield* wait(r.range(.2, 2.6)); for (;;) {
      const p = s.a; yield* over(.55, k => { s.grip = ease(k); p.lean = .30 * s.grip; }); yield* over(.85, k => { s.k = ease(k); p.lean = .30 * (1 - s.k); }); yield* wait(r.range(.2, .7)); const n = r.int(5, 8); let got = 0;
      for (let i = 0; i < n; i++) {
        s.goal = this.choose(s, T); const up = s.k; yield* over(i ? .4 : .65, k => { s.k = lerp(up, 2, ease(k)); }); yield* wait(r.range(.35, 1.0)); got += this.fire(s, T, p) ? 1 : 0; yield* wait(.24); this.say('slide', p.out([-.05, 1.5, -.4]), .5, r.range(.95, 1.06)); yield* over(.34, k => { s.pull = Math.sin(PI * k); }); s.pull = 0;
      }
      yield* over(.5, k => { s.k = 2 - ease(k); }); s.goal = null; if (got > n * .6) s.b.joy = 1.3; yield* wait(r.range(.3, 1.2)); yield* over(.85, k => { s.k = 1 - ease(k); p.lean = .30 * ease(k); }); this.say('lay', p.out([0, .95, -.5]), .5); yield* over(.45, k => { s.grip = 1 - ease(k); p.lean = .30 * s.grip; });
      yield* wait(r.range(.3, 1.2)); yield* this.swap(s, .5); this.mend(T, s); yield* wait(r.range(.2, 1.4));
    }
  }
  mend({ pipes }, s) { let i = 0; pipes.gone.forEach((g, k) => { if (g && Math.abs(pipes.x[k] - s.x) < 3) { pipes.gone[k] = 0; pipes.up[k] = -.6 * i++; } }); }
  /** Two people change places, each going round the other. s.a is always the one whose turn it is. */
  *swap(s, flat = .5) {
    const p = s.a, q = s.b, A = [p.f.x, p.f.z, p.f.r], C = [q.f.x, q.f.z, q.f.r], mx = (A[0] + C[0]) / 2, mz = (A[1] + C[1]) / 2, ux = (A[0] - C[0]) / 2, uz = (A[1] - C[1]) / 2, R = Math.hypot(ux, uz), F = s.F, vx = F.m[6] * R * flat, vz = F.m[8] * R * flat; yield* over(1.5, k => { const a = PI * ease(k), c = Math.cos(a), n = Math.sin(a), v = PI * R * 6 * k * (1 - k) / 1.5; for (const [b, o, from, to] of [[p, 1, A, C], [q, -1, C, A]]) { b.stand(mx + o * (ux * c + vx * n), mz + o * (uz * c + vz * n)); const go = Math.atan2(o * (ux * n - vx * c), o * (uz * n - vz * c)), w = smooth(0, .25, k) * (1 - smooth(.7, 1, k)), base = from[2] + wrap(to[2] - from[2]) * ease(k); b.f.r = base + wrap(go - base) * w; b.walk = v; } });
    for (const b of [p, q]) b.walk = 0; p.stand(C[0], C[1], C[2]); q.stand(A[0], A[1], A[2]); const h = p.home; p.home = q.home; q.home = h; s.a = q; s.b = p; }
  /** The shot itself. Returns whether it told. */
  fire(s, T, p) {
    const r = this.r, g = s.goal, M = this.blast(s.M), hit = r() < p.skill, P = g.at(), dt = Math.hypot(P[0] - M[0], P[1] - M[1], P[2] - M[2]) / 330; s.kick = 1; this.shots = (this.shots || 0) + 1; if (hit) this.soon(dt, () => { this.hits = (this.hits || 0) + 1; this.told(T, g, P); if (g.k === 'eye') s.b.joy = 1.2; });
    else { const a = r() * TAU, e = r.range(.14, .32); this.soon(dt, () => this.astray([P[0] + Math.cos(a) * e, P[1] + Math.abs(Math.sin(a)) * e, P[2] + (s.F.m[8] < 0 ? .4 : -.4)])); } return hit;
  }
  /** Crack, flame and smoke at the muzzle of the rifle that lies as m says. Returns where that is. thin: less smoke, for whoever looks along the barrel. */
  blast(m, thin) {
    const r = this.r, p = new V3(0, .036, -.72).applyMatrix4(m), d = new V3(0, 0, -1).transformDirection(m), v = [d.x, d.y, d.z], M = [p.x, p.y, p.z], w = (k) => [M[0] + v[0] * k, M[1] + v[1] * k, M[2] + v[2] * k]; this.say('crack', M, 1, r.range(.94, 1.07));
    this.puffs.add(w(.05), [0, 0, 0], .10, .17, .055, 1, { fire: 26, c: [1, .66, .28] }); this.puffs.add(w(.16), [0, 0, 0], .06, .10, .045, 1, { fire: 18, c: [1, .74, .4] }); for (let i = 0; i < 4; i++) this.puffs.add(w(.05 + i * .10), [v[0] * (1.5 + i * .5) + r.gauss() * .06, v[1] + .10 + r.gauss() * .06, v[2] * (1.5 + i * .5) + r.gauss() * .06], .035, (thin ? .10 : .20) + .06 * i, (thin ? .5 : 1.1) + r() * .8, thin ? .20 : .34); return M;
  }
  /** Whatever g stands for falls, breaks or rings, hit at P. */
  told(T, g, P) {
    const r = this.r; if (g.k === 'duck') { g.R.down[g.i] ||= .01; this.say('ping', P, .8, r.range(.86, 1.18)); } else if (g.k === 'pipe') { T.pipes.gone[g.i] = 1; this.say('clay', P, .7, r.range(.9, 1.15)); for (let i = 0; i < 4; i++) this.puffs.add(P, [r.gauss() * .4, .3 + r() * .4, r.gauss() * .4], .02, .13, .5, .7, { c: [1, .98, .92] }); } else { T.eyes.t[g.i] = 0; this.say('bell', P, .9); }
  }
  /** Lead on the steel wall. */
  astray(P) { this.say('steel', P, .55, this.r.range(.85, 1.2)); this.puffs.add(P, [0, .1, 0], .03, .12, .35, .5, { c: [.7, .7, .7] }); }
  /** Where the rifle is, and the hands on it. s.k: 0 on the counter, 1 held ready, 2 at the shoulder. */
  gun(s, dt, t, guns, slides) {
    const p = s.a, f = p.f, u = clamp(s.k - 1), h = p.home.r, A = s.aim, C = [.055, 1.58, -.11], v = this.v ||= { p: new V3(), q: new Q4(), a: new V3(), b: new V3(), c: new V3(), m: new M4(), e: new Q4() };
    if (s.goal) { const g = s.goal.at(), k = 1 - Math.exp(-dt * 8), w = .035; A.x += (g[0] + Math.sin(t * 1.3 + s.i) * w - A.x) * k; A.y += (g[1] + Math.sin(t * 1.7 + 2 * s.i) * w - A.y) * k; A.z += (g[2] - A.z) * k; } s.kick *= Math.exp(-dt * 13);
    const yaw = Math.atan2(f.x - A.x, f.z - A.z), up = Math.atan2(A.y - f.y - 1.56 * f.s, Math.hypot(A.x - f.x, A.z - f.z)); if (!p.walk) f.r = h + wrap(yaw - .5 - h) * u; const ph = wrap(yaw - f.r); p.yaw = ph; p.look = .35 * clamp(s.k) + .65 * u; p.pitch = .45 * u + .10 * clamp(s.k) * (1 - u); if (u) p.lean = .05 * u;
    // held ready across the chest
    const pp = p.out([.12, 1.10, -.26]), z = v.a.set(.60, -.62, .50).normalize(), x = v.b.set(.55, .2, .8).cross(z).normalize(), y = v.c.crossVectors(z, x); v.e.setFromRotationMatrix(v.m.makeBasis(x, y, z)); const ready = v.e.premultiply(v.q.setFromAxisAngle(Y, f.r)); s.q ||= new Q4(); s.q2 ||= new Q4();
    // at the shoulder: the stock along the cheek
    const e = .12 + .34 * (1 / f.s - 1), ap = p.out([C[0] - Math.sin(ph) * e, C[1] - .036 / f.s, C[2] - Math.cos(ph) * e]), aq = s.q2.setFromAxisAngle(Y, yaw).multiply(v.q.setFromAxisAngle(X, up + .035 * s.kick));
    if (s.k <= 1) { v.p.set(...pp).lerp(s.rest.p, 1 - s.k); v.p.y += .10 * Math.sin(PI * s.k); s.q.copy(s.rest.q).slerp(ready, s.k); } else { v.p.set(...pp).lerp(v.a.set(...ap), u); s.q.copy(ready).slerp(aq, u); }
    v.p.addScaledVector(v.a.set(0, 0, 1).applyQuaternion(s.q), .022 * s.kick); s.M.compose(v.p, s.q, ONE); const show = f.on; guns.setMatrixAt(s.i, show ? s.M : NIL); slides.setMatrixAt(s.i, show ? v.m.makeTranslation(0, 0, .075 * s.pull).premultiply(s.M) : NIL);
    const g = (x, y, z) => { v.a.set(x, y, z).applyMatrix4(s.M); return [v.a.x, v.a.y, v.a.z]; }; if (s.grip > 0) { p.hold(1, g(.004, -.030, .035), s.grip); p.hold(-1, g(-.004, -.016, -.315 + .075 * s.pull), s.k < 1 ? s.grip * smooth(.35, .85, s.k) : 1); } else p.free(); p.pose(t, dt);
  }

  // ---- box ball -------------------------------------------------------------------------------------
  alleys(F) {
    const { l } = F, A = ALLEY, r = this.r, balls = this.fleet(ballG(), 9, 'balls'), pins = this.fleet(pin(), 15, 'pins'), levers = this.fleet(lever(), 3, 'levers'), cast = [['man', 'man', { s: 1.01 }, { s: .98 }], ['woman', 'man', { s: .94 }, { s: 1.02 }], ['boy', 'boy', { s: .82 }, { s: .76 }]];
    const S = A.x.map((u, i) => { const x = l * u, [ka, kb, oa, ob] = cast[i], q = { i, x, F, balls: [0, 1, 2].map(j => ({ st: 'rack', slot: j, u: 0, p: [0, 0, 0], a: 0 })), pins: A.pins.map(() => ({ a: 0, to: 0 })), pull: 0, thrown: 0 }; q.a = this.body(ka, ...F.at(x - .12, FLOOR, -.92), F.r, oa); q.b = this.body(kb, ...F.at(x - .70, FLOOR, -.80), F.r - .35, ob); return q; });
    this.zone('alleys', F.at(l / 2, 0, -3), 120, { bodies: S.flatMap(s => [s.a, s.b]), meshes: [balls, pins, levers], S,
      fresh: (s) => { s.balls.forEach((b, j) => Object.assign(b, { st: 'rack', slot: j, u: 0 })); s.pins.forEach(q => { q.a = q.to = 0; }); s.pull = s.thrown = 0; this.rest(s); s.run = this.bowl(s); }, reset() { for (const s of S) this.fresh(s); },
      step: (dt, t) => { const m = this.m1, n = this.m2; for (const s of S) { if (!s.guest) s.run.next(dt); s.a.pose(t, dt); s.b.pose(t, dt); this.roll(s, dt); for (const b of s.balls) if (b.st === 'hand') b.p = (s.guest || s.a).palm(1, [-.03, .045, -.045]); s.balls.forEach((b, j) => balls.setMatrixAt(s.i * 3 + j, s.a.f.on ? m.makeTranslation(...b.p).multiply(n.makeRotationX(-b.a)).premultiply(b.st === 'hand' ? n.identity() : F.M) : NIL)); s.pins.forEach((q, j) => { q.a += clamp(q.to - q.a, -dt * 13, dt * 9); pins.setMatrixAt(s.i * 5 + j, m.makeTranslation(s.x + A.pins[j], A.hinge, A.front - A.length + .09).multiply(n.makeRotationX(q.a)).premultiply(F.M)); }); levers.setMatrixAt(s.i, m.makeTranslation(s.x + A.w + .37, .02, A.front + .26).multiply(n.makeRotationX(.42 * s.pull)).premultiply(F.M)); } for (const q of [balls, pins, levers]) q.instanceMatrix.needsUpdate = true; } });
  }
  /** Balls on their way: down the alley, into the pit, and back along the side to the rack. */
  roll(s, dt) {
    const A = ALLEY, R = A.ball, end = A.front - A.length, side = s.x + A.w + .18, rackZ = (j) => A.front + .42 - j * .155;
    for (const b of s.balls) {
      if (b.st === 'roll') { b.v = Math.max(2.6, b.v - dt * .5); b.p[2] -= b.v * dt; b.p[0] += b.vx * dt; b.drop = Math.max(0, (b.drop || 0) - dt * .9); const e = A.w - R; if (Math.abs(b.p[0] - s.x) > e) { b.p[0] = s.x + Math.sign(b.p[0] - s.x) * e; b.vx *= -.35; } b.p[1] = A.y + R + b.drop; b.a += b.v * dt / R; b.loud = b.v / 5; if (b.p[2] < end + .12) { b.st = 'pit'; b.t = .9; let n = 0; s.pins.forEach((q, i) => { if (!q.to && Math.abs(b.p[0] - s.x - A.pins[i]) < R + .045) { q.to = -1.75; n += [5, 4, 3, 4, 5][i]; } }); s.score = n; const P = s.F.at(b.p[0], A.y + .2, end); if (n) this.say('pins', P, .8, this.r.range(.9, 1.12)); this.say('thud', P, .6, 1, .10); } }
      else if (b.st === 'pit') { b.p[2] = Math.max(end - .35, b.p[2] - dt * 3); if ((b.t -= dt) <= 0) { b.st = 'back'; b.p = [side, 0, end + .28]; b.v = .6; } b.loud = 0; }
      else if (b.st === 'back') { const n = s.balls.filter(q => q !== b && q.st === 'rack').length; b.v = Math.min(3.0, b.v + dt * 1.1); b.p[2] += b.v * dt; b.p[0] = side; b.a -= b.v * dt / R; b.p[1] = R + A.tray + .17 * clamp((A.front - .1 - b.p[2]) / (A.length - .4)); b.loud = b.v / 6; if (b.p[2] > rackZ(n)) { b.st = 'rack'; b.slot = n; b.loud = 0; this.say('knock', s.F.at(side, A.tray, rackZ(n)), .55, this.r.range(.92, 1.1)); } }
      else if (b.st === 'rack') { b.p[0] = side; b.p[1] = A.tray + R; b.p[2] = rackZ(b.slot); b.loud = 0; }
    }
  }
  /** Fetch a ball, swing it, let it go, watch it. After three balls the lever sets the pins up for the next one. */
  *bowl(s) {
    const r = this.r, A = ALLEY, F = s.F; yield* wait(r.range(0, 2.5)); for (;;) for (let turn = 0; ; turn++) {
      const p = s.a, f = p.f, k0 = f.s, [hx, , hz] = [p.home.x, 0, p.home.z], go = (x, z, turn, d) => { const q = F.at(x, 0, z), a = [f.x, f.z, f.r], to = F.r + turn, l = Math.hypot(q[0] - a[0], q[2] - a[1]); return over(d, k => { const e = ease(k); p.stand(lerp(a[0], q[0], e), lerp(a[1], q[2], e), a[2] + wrap(to - a[2]) * e); p.walk = k < 1 ? l / d * 6 * k * (1 - k) : 0; }); };
      if (turn === 3) { // the lever
        const lx = A.w + .37 - .30 * k0, lz = A.front + .26 + .42 * k0; yield* go(s.x + lx, lz, -.62, .7); const grip = k0 > .9 ? 1.05 : .90, knob = () => { const a = .42 * s.pull; return F.at(s.x + A.w + .37, .02 + grip * Math.cos(a), A.front + .26 + grip * Math.sin(a)); }; yield* over(.4, k => { p.hold(1, knob(), ease(k)); p.lean = .22 * ease(k); }); let rung = 0; yield* over(.55, k => { s.pull = Math.sin(PI * k); p.hold(1, knob()); if (k > .45 && !rung) { rung = 1; for (const q of s.pins) q.to = 0; this.say('setup', F.at(s.x, A.y + .3, A.front - A.length), .8); this.say('lay', F.at(s.x + .7, .6, A.front), .5, .8); } }); s.pull = 0; yield* over(.35, k => { p.hold(1, knob(), 1 - ease(k)); p.lean = .22 * (1 - k); }); p.free(); yield* go(...this.local(F, hx, hz), 0, .7); yield* wait(r.range(.3, 1)); yield* this.swap(s, .6); yield* wait(r.range(.3, 1.2)); break;
      }
      let b; while (!(b = s.balls.filter(q => q.st === 'rack').sort((a, c) => a.slot - c.slot)[0])) yield* wait(.2);
      const side = s.x + A.w + .18; const near = .53 * k0, deep = k0 > .9 ? .52 : .44; yield* go(side - .863 * near, A.front + .42 + .505 * near, -1.02, .55); const at = () => F.at(b.p[0], b.p[1] + .05, b.p[2]); yield* over(.45, k => { const e = ease(k); p.lean = .95 * e; p.squat = deep * e; p.pitch = .3 * e; p.hold(1, at(), e); p.hold(-1, [-.16, .82, -.3], e * .6, 1); });
      b.st = 'hand'; for (const q of s.balls) if (q !== b && q.st === 'rack' && q.slot > b.slot) q.slot--; const low = p.into(...F.at(side, A.tray + A.ball, A.front + .42)), chest = [.07, 1.10, -.36], hand = low.slice(), carry = () => { p.hold(1, [hand[0] + .03, hand[1] - .045, hand[2] + .045], 1, 1); };
      const q0 = F.at(s.x - .12, 0, -.92), a0 = [f.x, f.z, f.r]; yield* over(.7, k => { const e = ease(k); p.lean = .95 * (1 - e); p.squat = deep * (1 - e); p.pitch = .3 * (1 - e) + .12 * e; p.stand(lerp(a0[0], q0[0], e), lerp(a0[1], q0[2], e), a0[2] + wrap(F.r - a0[2]) * e); for (let i = 0; i < 3; i++) hand[i] = lerp(low[i], chest[i], e) - (i === 2 ? .12 * Math.sin(PI * e) : 0); carry(); p.hold(-1, [hand[0] - .10, hand[1] - .02, hand[2] + .03], ease(k), 1); });
      yield* wait(0); yield* over(r.range(.3, .8), () => carry()); const mid = [.24, .72, -.22], back = [.27, 1.0, .20], rel = [.09, (A.y + A.ball + .05 - FLOOR) / k0, -.50 / k0];
      const bez = (a, m, c, k) => { for (let i = 0; i < 3; i++) hand[i] = (1 - k) * (1 - k) * a[i] + 2 * k * (1 - k) * m[i] + k * k * c[i]; }; yield* over(.46, k => { const e = ease(k); bez(chest, mid, back, e); p.lean = .55 * e; p.stride = .5 * e; carry(); p.w[0] = 1 - e; p.arm = [.35, .55, .75, e]; }); yield* over(.24, k => { bez(back, [.24, .80, .04], rel, k * k); p.lean = lerp(.55, .92, k); p.stride = lerp(.5, 1, k); p.squat = .18 * k; carry(); });
      { const q = b.p, [lx, lz] = this.local(F, q[0], q[2]); const want = A.pins[r.int(0, 4)] + r.gauss() * .07, y = q[1] - F.at(0, 0, 0)[1]; b.st = 'roll'; b.v = r.range(4.6, 5.6) * (k0 < .9 ? .86 : 1); b.p = [clamp(lx, s.x - .3, s.x + .3), y, lz]; b.drop = Math.max(0, y - A.y - A.ball); b.vx = (s.x + want - b.p[0]) / (A.length / b.v * 1.06); this.say('drop', F.at(b.p[0], A.y, lz), .5); }
      yield* over(.36, k => { bez(rel, [.10, .84, -.70], [.09, 1.12, -.52], ease(k)); p.hold(1, hand.slice(), 1, 1); p.lean = lerp(.92, .4, ease(k)); }); yield* over(.5, k => { const e = ease(k); p.w[1] = p.arm[3] = 1 - e; p.lean = .4 * (1 - e); p.stride = 1 - e; p.squat = .18 * (1 - e); p.pitch = .1; }); p.free();
      while (b.st === 'roll') { p.look = .8; p.yaw = 0; yield; } p.look = 0; p.pitch = 0; if (s.score >= 5) { s.b.joy = .9; p.joy = s.score > 6 ? 1 : 0; } yield* wait(r.range(.5, 1.3));
    }
  }
  local(F, x, z) { const m = F.m, dx = x - m[9], dz = z - m[11]; return [m[0] * dx + m[2] * dz, m[6] * dx + m[8] * dz]; }

  // ---- try your strength ----------------------------------------------------------------------------
  striker() {
    const { x, y, z, top } = this.P.striker, ry = 1.2, c = Math.cos(ry), n = Math.sin(ry), at = (u, h, v) => [x + c * u + n * v, y + h, z - n * u + c * v], F = { m: [c, 0, -n, 0, 1, 0, n, 0, c, x, y, z], r: ry, at, M: new M4().makeRotationY(ry).setPosition(x, y, z) }, mal = this.fleet(mallet(), 1, 'mallet', true), ch = this.fleet(chaser(), 1, 'chaser'), H = (u, v) => this.P.H(at(u, 0, v)[0], at(u, 0, v)[2]);
    const s = { F, i: 0, H: [0, 1.01, -.26], b0: -1.42, slip: .07, h: 0, v: 0, up: false }; s.a = this.body('man', at(0, 0, 1.84)[0], H(0, 1.84), at(0, 0, 1.84)[2], ry, { s: 1.04 }); s.b = this.body('man', at(1.15, 0, 2.45)[0], H(1.15, 2.45), at(1.15, 0, 2.45)[2], ry + .45, { s: 1.0 }); for (const b of [s.a, s.b]) { b.f.a[24] = 0xeee6d6; b.f.a[29] = this.r.pick([1, 2]); }
    // friends who look on; they belong to the crowd and talk like the rest of it
    for (const [u, v, k] of [[-1.35, 1.75, 'woman'], [-1.75, 2.5, 'man'], [-.95, 3.15, 'boy'], [.2, 3.7, 'woman'], [.95, 3.5, 'man'], [2.0, 2.6, 'woman'], [2.05, 1.55, 'girl']]) { const [X1, , Z1] = at(u, 0, v), K = this.nav.cell(X1, Z1); if (K < 0 || !this.nav.cost[K]) continue; const f = this.who(k); f.x = f.hx = X1; f.z = f.hz = Z1; f.y = this.P.H(X1, Z1); f.r = Math.atan2(-(x + n * .8 - X1), -(z + c * .8 - Z1)); f.ox = f.oz = 0; f.game = 0; f.q = .1 + this.r() * .4; Pose.idle(f.a, 0, f.sd); Figures.stand(f); this.crowd.watch.push(f); this.still(f); (s.fans ||= []).push(f); }
    this.zone('striker', [x, y, z], 110, { bodies: [s.a, s.b], meshes: [mal, ch], S: [s], fresh: () => { s.h = s.v = 0; s.up = false; s.H = [0, 1.01, -.26]; s.b0 = -1.42; s.slip = .07; this.rest(s); s.run = this.strike(s); }, reset() { this.fresh(); },
      step: (dt, t) => { const g = 9.81; if (s.up) { s.v -= g * dt; s.h += s.v * dt; if (s.h >= top && s.v > 0) { s.h = top; s.v = -.3; this.rang = (this.rang || 0) + 1; this.say('gong', at(0, top + .8, .1), 1); for (const f of s.fans || []) f.cheer = 1.6 + this.r() * .8; s.b.joy = 1.5; } if (s.h <= 0) { s.h = 0; if (s.v < -1.2) { this.say('clack', at(0, .7, .15), .4 * clamp(-s.v / 9), .9); s.v *= -.18; } else { s.v = 0; s.up = false; } } }
        if (!s.guest) s.run.next(dt); else s.a.pose(t, dt); const p = s.guest || s.a, m = this.m1, q = this.m2, w = p.out(s.H), dir = p.f.r; m.makeRotationY(dir).multiply(q.makeRotationX(s.b0)).setPosition(...w); mal.setMatrixAt(0, p.f.on ? m : NIL); const e = [s.H[0], s.H[1], s.H[2]], u = [0, Math.sin(s.b0), -Math.cos(s.b0)], G = (k, o) => [e[0] + o, e[1] + u[1] * k, e[2] + u[2] * k]; if (s.grip ?? 1) { p.hold(1, G(s.slip, .012), 1, 1); p.hold(-1, G(0, -.012), 1, 1); } p.pose(t, dt); s.b.pose(t, dt); ch.setMatrixAt(0, m.makeTranslation(0, .66 + s.h, .125).premultiply(F.M)); mal.instanceMatrix.needsUpdate = ch.instanceMatrix.needsUpdate = true;
        for (const f of s.fans || []) if (f.cheer > 0 && f.on) { f.cheer -= dt; const k = Math.min(1, f.cheer * 2), q2 = .055 * Math.abs(Math.sin(t * 11 + f.sd)); for (const o of [-1, 1]) reach(f, o, [o * (.012 + q2), 1.24, -.32], k); } } });
  }
  /** The mallet on its way: 0 at rest, 1 lifted in front of the chest, 2 over the head, 3 on the anvil, 4 at rest again. These ways were searched for so that both hands can stay on the handle throughout. */
  heave(s, p, at) {
    const REST = [0, 1.01, -.26], LIFT = [0, 1.05, -.30], TOP = [0, 1.78, -.06], BLOW = [0, 1.08, -.42], W = [[REST, REST, LIFT, -1.42, 1.2, .07, .08, 0, 0, 0, .4], [LIFT, [0, 1.2, -.40], TOP, 1.2, 2.2, .08, .12, 0, -.10, .4, .4], [TOP, [0, 1.3, -.75], BLOW, 2.2, -.72, .12, .06, -.10, .52, .4, .8], [BLOW, [0, 1.2, -.65], REST, -.72, -1.42, .06, .07, .52, 0, .8, 0]], i = Math.min(3, Math.floor(at)), q = at - i, k = i === 2 ? q ** 1.3 : ease(q), [a, m, b, b0, b1, s0, s1, l0, l1, d0, d1] = W[i];
    s.H = a.map((v, j) => (1 - k) * (1 - k) * v + 2 * k * (1 - k) * m[j] + k * k * b[j]); s.b0 = lerp(b0, b1, k); s.slip = lerp(s0, s1, i === 2 ? q : k); p.lean = lerp(l0, l1, k); p.stride = lerp(d0, d1, i === 2 ? q : k);
  }
  /** The blow: w is how far up the scale it goes; from 1 on, the gong rings. */
  whack(s, w) { const r = this.r; s.h = .001; s.v = Math.sqrt(2 * 9.81 * this.P.striker.top * (w >= 1 ? 1.09 : w * .97)); s.up = true; this.blows = (this.blows || 0) + 1; this.say('whack', s.F.at(0, .4, .8), 1, r.range(.94, 1.06)); this.say('zip', s.F.at(0, 2.5, .2), .5 * w, .8 + .25 * w); }
  *strike(s) {
    const r = this.r; yield* wait(r.range(.5, 2)); for (;;) {
      const p = s.a; for (let i = r.int(2, 3); i; i--) {
        yield* over(.65, k => this.heave(s, p, k * .9999)); yield* wait(r.range(.25, .7)); yield* over(.6, k => this.heave(s, p, 1 + k * .9999)); yield* wait(.10); yield* over(.23, k => this.heave(s, p, 2 + k * .9999)); this.whack(s, clamp(r.range(.52, 1.12))); p.pitch = 0;
        yield* over(.14, k => { s.b0 = -.72 + .12 * Math.sin(PI * k); }); yield* over(1.1, k => { p.pitch = -.45 * ease(k * 2); }); yield* over(.8, k => { this.heave(s, p, 3 + k); p.pitch = -.45 * (1 - ease(k)); }); yield* wait(r.range(1.2, 2.8));
      }
      // the mallet goes to the other man: both hands meet on it
      yield* wait(.5); yield* this.swap(s, .5); yield* wait(r.range(1.5, 4));
    }
  }

  // ---- the photographer -----------------------------------------------------------------------------
  photographer(F) {
    const { l } = F, M = MOON, cx = l * .5, r = this.r, lamps = this.fleet(lamp(), 1, 'flashlamp'), cam = [cx + .05, -2.62], out = [cx + .70, -2.75]; const p = this.body('man', ...F.at(out[0], FLOOR, out[1]), F.r, { s: 1.0 }); p.f.a[24] = 0x2a2a30; p.f.a[29] = 2;
    const seatY = M.y + M.dy - M.r, sit = (u) => { const dy = M.r - Math.sqrt(M.r * M.r - u * u); return [cx + M.dx + u, seatY + dy, M.z + .01]; }, pair = (ka, kb, oa, ob, k) => [[ka, oa, -.23], [kb, ob, .23]].map(([kind, o, u], i) => { const wt = k ? [l * .80 + i * .58, -2.3 - i * .25] : [l * .885, -3.75 - i * .62], S = sit(u), b = this.body(kind, ...F.at(...(k ? [S[0], FLOOR, M.z + .55] : [wt[0], FLOOR, wt[1]])), F.r + (k ? PI : PI * .62), o); b.wait = wt; b.seat = S; b.f.a[30] = 0; b.f.seatFit = seat(b.f, .62, .3); return b; });
    const s = { F, on: pair('man', 'woman', { s: 1.0 }, { s: .94 }, 1), off: pair('woman', 'woman', { s: .95 }, { s: .92 }, 0), lift: 0, lamp: 1 }; for (const b of [...s.on, ...s.off]) if (b.f.kind.name === 'woman') b.f.a[29] = 1;
    /** From standing before the moon (0) to sitting in it (1). */
    s.climb = (b, k) => { const e = ease(k), a = F.at(b.seat[0], FLOOR, M.z + .55), c = F.at(b.seat[0], b.seat[1], b.seat[2]), y = c[1] + HIP - .92 * b.f.s; b.sit = e; b.stand(lerp(a[0], c[0], e), lerp(a[2], c[2], e), F.r + PI + (b.seat[0] < cx + M.dx ? -.12 : .12) * e); b.f.y = lerp(a[1], y, e) + .12 * Math.sin(PI * e); };
    this.zone('photos', F.at(l / 2, 0, -3), 80, { bodies: [p, ...s.on, ...s.off], meshes: [lamps], S: [s], reset: () => { p.free(); p.lean = p.pitch = p.walk = 0; p.stand(...((q) => [q[0], q[2]])(F.at(out[0], 0, out[1])), F.r); s.lift = 0; for (const b of s.on) s.climb(b, 1); for (const b of s.off) { b.sit = b.walk = 0; const q = F.at(b.wait[0], FLOOR, b.wait[1]); b.stand(q[0], q[2], F.r + PI * .62); b.f.y = q[1]; } s.run = this.portrait(s, p, cam, out); },
      step: (dt, t) => { s.run.next(dt); for (const b of [...s.on, ...s.off]) { if (s.guest && s.on.includes(b)) { /* they sit for the visitor: portrait.js says how */ } else if (b.sit > .5) { b.look = s.still ? 1 : .5; b.yaw = 0; b.pitch = s.still ? 0 : .08; } else b.look = b.pitch = 0; b.pose(s.still ? 0 : t, dt); } const k = s.lift, h = [[.30, .20, .24], [.95, 1.30, 1.86], [-.16, -.95, -.22]].map(([a, m, b]) => (1 - k) * (1 - k) * a + 2 * k * (1 - k) * m + k * k * b); if (s.lift > 0) p.hold(1, h, Math.min(1, s.lift * 4), 1); p.pose(t, dt); const q = p.out(h); lamps.setMatrixAt(0, p.f.on && s.lift > .02 ? this.m1.makeRotationY(p.f.r).setPosition(q[0], q[1], q[2]) : NIL); lamps.instanceMatrix.needsUpdate = true; } });
  }
  /** Magnesium powder: a white flash in the photographer's raised hand, and smoke. */
  flash(p) { const { r } = this, q = p.out([.24, 2.08, -.22]); this.flashes = (this.flashes || 0) + 1; this.say('poof', q, 1); this.puffs.add(q, [0, 0, 0], .9, 1.5, .13, 1, { fire: 40, soft: 1, c: [1, .97, .92] }); this.puffs.add(q, [0, 0, 0], .35, .6, .16, 1, { fire: 90, soft: 1, c: [1, 1, 1] }); for (let j = 0; j < 9; j++) this.puffs.add([q[0] + r.gauss() * .08, q[1] + .05 + r() * .1, q[2] + r.gauss() * .08], [r.gauss() * .35, .7 + r() * .7, r.gauss() * .35], .10, .42 + r() * .25, 2.2 + r() * 1.6, .55); }
  *portrait(s, p, cam, out) {
    const r = this.r, F = s.F, step = (x, z, d, turn = 0) => { const q = F.at(x, 0, z), a = [p.f.x, p.f.z, p.f.r], n = Math.hypot(q[0] - a[0], q[2] - a[1]); return over(d, k => { const e = ease(k); p.stand(lerp(a[0], q[0], e), lerp(a[1], q[2], e), a[2] + wrap(F.r + turn - a[2]) * e); p.walk = k < 1 ? n / d * 6 * k * (1 - k) : 0; }); }; yield* wait(r.range(1, 5)); for (;;) {
      for (let i = r.int(2, 3); i; i--) {
        yield* step(...cam, .8); const c = F.at(cam[0], 1.36, cam[1] - .42); yield* over(.5, k => { const e = ease(k); p.lean = .50 * e; p.pitch = -.1 * e; p.hold(-1, [c[0], c[1] - .1, c[2]], e); }); yield* wait(r.range(1.8, 3.4)); yield* over(.5, k => { const e = 1 - ease(k); p.lean = .50 * e; p.pitch = -.1 * e; p.w[0] = e; }); p.free(); yield* step(...out, .7); yield* over(.8, k => { s.lift = ease(k); }); s.still = 1; yield* wait(r.range(.7, 1.3));
        this.flash(p);
        yield* wait(.5); s.still = 0; yield* over(.7, k => { s.lift = 1 - ease(k); }); p.free(); yield* wait(r.range(1.5, 4));
      }
      // the next couple, please
      const { on, off } = s, way = (b, i, back) => { const m = [b.seat[0], MOON.z + .55], q = [F.l * .5 + 1.45 + i * .52, MOON.z + 1.3 - i * .1], w = b.wait, P = back ? [m, q, w] : [w, q, m]; return P.map(v => F.at(v[0], 0, v[1])); }, go = (b, P, k) => { const d = P.slice(1).map((q, i) => Math.hypot(q[0] - P[i][0], q[2] - P[i][2])), L = d[0] + d[1], u = ease(k) * L, j = u > d[0] ? 1 : 0, v = clamp((u - j * d[0]) / d[j]), a = P[j], c = P[j + 1], R = Math.atan2(a[0] - c[0], a[2] - c[2]); b.stand(lerp(a[0], c[0], v), lerp(a[2], c[2], v), b.f.r + wrap(R - b.f.r) * .12); b.walk = k < 1 ? L / 4.2 * 6 * k * (1 - k) : 0; };
      yield* over(1.1, k => { for (const b of on) s.climb(b, 1 - k); }); const back = on.map((b, i) => way(b, i, 1)), come = off.map((b, i) => way(b, i, 0)); let u = 0; yield* over(4.2, k => { on.forEach((b, i) => go(b, back[i], k)); }); yield* over(.4, k => { for (const b of on) b.f.r += wrap(F.r + PI * .62 - b.f.r) * k; }); yield* over(4.2, k => { off.forEach((b, i) => go(b, come[i], k)); }); yield* over(.5, k => { for (const b of off) b.f.r += wrap(F.r + PI - b.f.r) * k; }); yield* over(1.1, k => { for (const b of off) s.climb(b, k); }); s.on = off; s.off = on; yield* wait(r.range(1, 3)); void u;
    }
  }

  // ---- the lunch room -------------------------------------------------------------------------------
  lunch(F) {
    const r = this.r, C = chairs(F.l, F.D), take = [0, 1, 4, 6, 7, 8, 9, 10, 13, 15].slice(0, Math.max(4, Math.round(10 * Math.min(1, this.mul)))), kinds = ['man', 'woman', 'woman', 'man', 'girl', 'man', 'woman', 'boy', 'man', 'woman'], cups = this.fleet(cup(), take.length, 'cups');
    const S = take.map((c, i) => { const [x, z, a, t] = C[c], q = F.at(x + Math.cos(a) * .04, .46, z + Math.sin(a) * .04), b = new Body(this.who(kinds[i], kinds[i] === 'girl' ? { s: .72 } : kinds[i] === 'boy' ? { s: .76 } : {}), q[0], q[1], q[2], 0), f = b.f; f.r = F.r + wrap(-(a - PI / 2)) ; { const u = F.at(x, 0, z), v = F.at(x - Math.cos(a), 0, z - Math.sin(a)); f.r = Math.atan2(u[0] - v[0], u[2] - v[2]); } f.a[29] = f.kind.name === 'man' ? 2 : f.a[29]; seat(f, .35); f.y = q[1] + HIP - .92 * f.s; b.sit = 1; b.free0 = 1; b.u = r() * 9; b.t = t; b.i = i; b.cup = F.at(x - Math.cos(a) * .40 + Math.sin(a) * .10, .745, z - Math.sin(a) * .40 - Math.cos(a) * .10); return b; });
    this.zone('lunch', F.at(F.l / 2, 0, -5), 60, { bodies: S, meshes: [cups], S, reset: () => { for (const b of S) b.free(); }, step: (dt, t) => { for (const b of S) { b.u += dt; const T = 9 + b.i % 4, k = b.u % T, e = smooth(0, .7, k) * (1 - smooth(2.3, 3.0, k)), lift = smooth(.6, 1.2, k) * (1 - smooth(1.7, 2.3, k)), m = b.out([.035, 1.545 - .02, -.20]), c = b.cup, q = [lerp(c[0], m[0], lift), lerp(c[1], m[1], lift) , lerp(c[2], m[2], lift)]; b.lean = .10 + (b.f.s < .8 ? .16 * e : 0); b.f.a[23] = 0; if (e > 0) b.hold(1, [q[0], q[1] + .03, q[2]], e); else b.w[1] = 0; b.pose(t, dt); cups.setMatrixAt(b.i, b.f.on ? this.m1.makeRotationY(b.f.r + .4).setPosition(q[0], q[1], q[2]) : NIL); } cups.instanceMatrix.needsUpdate = true; } });
  }

  // ---- swings and see-saws --------------------------------------------------------------------------
  playground() {
    const K = this.P.kids; if (!K) return; const r = this.r, h = 2.60, c = Math.cos(K.ry), n = Math.sin(K.ry), at = (u, y, v) => [K.x + c * u + n * v, K.y + y, K.z - n * u + c * v], sw = this.fleet(swing(h), 4, 'swings', true), pl = this.fleet(plank(), 3, 'seesaws', true), base = new M4().makeRotationY(K.ry).setPosition(K.x, K.y, K.z);
    const kid = (o) => { const f = this.who(r.pick(['girl', 'boy']), { s: .62 + r() * .18, ...o }); f.a[30] = 0; return { f }; }, S = [-2.75, -1.25, 1.25, 2.75].map((x, i) => ({ ...kid(), x, i, w: Math.sqrt(9.81 / (h - .25)) * (1 + .01 * i), A: [.55, .38, .62, .30][i], p: r() * TAU, m: new M4() })), W = [-1.15, 0, 1.15].map((x, i) => ({ x, i, w: TAU / (2.7 + i * .35), p: r() * TAU, m: new M4(), k: [kid(), kid()] }));
    for (const s of S) seat(s.f, .8, .3); this.zone('swings', at(3, 0, 0), 120, { bodies: [...S, ...W.flatMap(s => s.k)].map(b => ({ f: b.f, free0: 1 })), meshes: [sw, pl], S, reset() {}, step: (dt, t) => {
      for (const s of S) { const a = s.A * Math.sin(t * s.w + s.p), v = Math.cos(t * s.w + s.p), f = s.f; s.m.makeTranslation(s.x, 3.07, 0).multiply(this.m1.makeRotationX(a)).premultiply(base); sw.setMatrixAt(s.i, s.m); const g = -v * .35 * s.A / .5; Pose.set(f.a, 1.28 + .22 * g, 1.28 + .22 * g, .75 - .85 * g, .75 - .85 * g, .3, .3, 1.8, 1.8, .4, .4, -.10 - .22 * g, 0, 0); for (const o of [-1, 1]) reach(f, o, [o * .235 / f.s, 1.30, -.13]); Figures.ride(f, s.m, 0, -h, .0, 0, HIP - .92 * f.s); const q = Math.sign(v); if (s.q !== q) { s.q = q; if (s.A > .5) this.say('creak', at(s.x, 3, 0), .25, .9 + s.i * .05 + (q > 0 ? .12 : 0)); } }
      for (const s of W) { const a = .235 * Math.tanh(2.4 * Math.sin(t * s.w + s.p)) / .984; s.m.makeTranslation(8 + s.x, .55, -1.2).multiply(this.m1.makeRotationX(a)).premultiply(base); pl.setMatrixAt(s.i, s.m); s.k.forEach(({ f }, i) => { const o = i ? 1 : -1, y = .55 - Math.sin(a) * o * 1.5 + .09; seat(f, Math.max(.12, y), .7); Pose.sit(f.a, t, f.sd); Pose.knees(f); f.a[22] = .10; for (const e of [-1, 1]) reach(f, e, [e * .12 / f.s, 1.10, -.30 / f.s]); Figures.ride(f, s.m, 0, .095, o * 1.5, i ? 0 : PI, HIP - .92 * f.s); }); const q = Math.sign(a); if (s.q !== q) { s.q = q; this.say('thump', at(8 + s.x, .3, -1.2 + q * 1.5), .18, 1.1, .2); } }
      sw.instanceMatrix.needsUpdate = pl.instanceMatrix.needsUpdate = true; } });
  }

  /** The balls that roll at this moment, for the ear. */
  balls() { const o = []; for (const s of this.byId.alleys?.S || []) for (const b of s.balls) if (b.loud > .05 && this.byId.alleys.near) { const p = s.F.at(...b.p); o.push([...p, clamp(b.loud), b.v]); } return o.sort((a, b) => b[3] - a[3]); }
  /** hour, how full the park is, and how bright the picture is exposed. */
  update(dt, t, cam, hour, lv, expo = 1) {
    this.t += dt; this.m1 ||= new M4(); this.m2 ||= new M4(); const open = lv > .10, room = this.crowd.room, e = cam.matrixWorld.elements, x = e[12], z = e[14]; this.tick++;
    for (const s of this.zones) {
      const kids = s.id === 'swings' && hour > 20.5, on = open && !kids, d = Math.hypot(s.x - x, s.z - z); if (on !== s.open) { s.open = on; for (const p of s.posts) p[2] = on ? .27 : 0; for (const b of s.bodies) b.f.on = on; s.reset(); s.lag = 0; s.new = 2; }
      const near = d < s.far && Math.abs(e[13] - this.P.striker.y) < 90; if (s.near !== near) { s.near = near; for (const m of s.meshes) m.visible = near; } if (!on && !s.new) continue; if (room) for (const b of s.bodies) b.f.on = on && (b.f.x - x) ** 2 + (b.f.z - z) ** 2 > room; else if (s.room) for (const b of s.bodies) b.f.on = on; s.room = room;
      s.lag += dt; if (!s.new && (!near || (d > 55 && (this.tick + s.x | 0) % 3))) { s.lag = Math.min(s.lag, .1); continue; } if (s.new) s.new--; const n = Math.max(1, Math.ceil(s.lag / .034)), q = s.lag / n; for (let i = 0; i < n; i++) s.step(q, this.t); s.lag = 0; }
    if (this.later.length) this.later = this.later.filter(([a, fn]) => a > this.t || (fn(), false)); this.puffs.update(dt, expo); if (this.ev.length > 60) this.ev.length = 0;
  }
}
