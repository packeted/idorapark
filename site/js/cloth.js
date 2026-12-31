// Large pieces of thin cotton that change their shape before your eyes: the bag of the smoke balloon and the parachute of ascent.js. Each is a tube of rows laid round a line from one end
// to the other. Where the rows lie and how wide they are is worked out anew while it moves; the sun shines through it a little.
import * as THREE from './three.js';
import { L, uberMaterial } from './mat.js';
import { curve } from './forms.js';
import { clamp, lerp, smooth, TAU } from './util.js';
const PI = Math.PI, unit = (v) => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], mix3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
/** Seams between the strips it is sewn from, dirt, patches; and the light that comes through. */
const PARS = 'float seam(float x,float w){float d=abs(fract(x+.5)-.5),f=fwidth(x);return (1.-smoothstep(w,w+max(f,.02),d))*(1.-smoothstep(.2,.6,f));}';
const through = (k) => `reflectedLight.indirectDiffuse*=vC.a; reflectedLight.indirectSpecular*=vC.a*.6; reflectedLight.directDiffuse+=BRDF_Lambert(material.diffuseColor)*sunE*max(0.,-dot(geometryNormal,sunL))*${k.toFixed(2)};`;
/** Smoked cotton: brown at the crown and round the mouth, with a square let in here and there. */
const SMOKED = `{ vec2 q=vU; float w=q.x/24.,n=mix(nz(vec2(q.x*.42,q.y*.30)),nz(vec2((q.x-24.)*.42,q.y*.30)),w)*.6+nz(vec2(q.x*2.3,q.y*.9))*.4,run=nz(vec2(q.x*3.1,q.y*.16)); diffuseColor.rgb*=mix(.62,1.12,n)*mix(.86,1.05,run); vec2 c=floor(q); float h=fract(sin(dot(c,vec2(12.9898,78.233)))*43758.5453),k=fract(h*37.); vec2 e=abs(fract(q)-vec2(.5,.35+.3*k)); float on=step(.955,h)*step(e.x,.13+.12*k)*step(e.y,.24-.10*k)*step(.6,q.y),hem=on*(1.-step(e.x,.115+.12*k)*step(e.y,.225-.10*k)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.46,.42,.33)*(.7+.6*fract(h*91.)),on*.5)*(1.-.35*hem); diffuseColor.rgb*=1.-.34*seam(q.x,.012); }`;
/** The parachute: every other strip dyed red, a hem along the edge. */
const STRIPED = `{ float k=mod(floor(vU.x+.001),2.); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.36,.045,.035)*(.75+.5*nz(vU*vec2(3.,2.))),k); diffuseColor.rgb*=1.-.30*seam(vU.x,.02); }`;
export const bagMaterial = () => uberMaterial({ side: THREE.DoubleSide, key: 'bag', fPars: PARS, fEnd: SMOKED, extra: { back: 1, fAO: through(.20) } });
export const canopyMaterial = () => uberMaterial({ side: THREE.DoubleSide, key: 'canopy', fPars: PARS, fEnd: STRIPED, extra: { back: 1, fAO: through(.55) } });

export class Skin {
  /** m points round, n rows, the strips it is sewn from, metres from end to end, and paint(v) for the shade of a row from 0 to 1: a colour 0 to 255 and how much light gets there. */
  constructor(scene, mat, { m, n, strips, long, paint, name }) {
    const W = m + 1, N = W * n, g = new THREE.BufferGeometry(), dyn = (k) => { const b = new THREE.BufferAttribute(new Float32Array(N * 3), 3); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, b); return b; }; Object.assign(this, { m, n, W, pos: dyn('position'), nor: dyn('normal') });
    const U = new Float32Array(N * 2), C = new Uint8Array(N * 4), A = new Uint8Array(N * 4), ix = []; for (let j = 0; j < n; j++) { const [r, gr, b, ao] = paint(j / (n - 1)); for (let i = 0; i < W; i++) { const k = j * W + i; U[k * 2] = i / m * strips; U[k * 2 + 1] = j / (n - 1) * long / 1.5; C.set([r, gr, b, (ao ?? 1) * 255], k * 4); A.set([L.CANVAS, 0, 0, 90], k * 4); if (i < m && j < n - 1) ix.push(k, k + 1, k + W + 1, k, k + W + 1, k + W); } }
    g.setAttribute('aU', new THREE.BufferAttribute(U, 2)); g.setAttribute('aC', new THREE.BufferAttribute(C, 4, true)); g.setAttribute('aL', new THREE.BufferAttribute(A, 4, false)); g.setIndex(ix); this.cs = Array.from({ length: W }, (_, i) => [Math.cos(i / m * TAU), Math.sin(i / m * TAU), i / m * TAU]);
    const me = this.mesh = new THREE.Mesh(g, mat); me.name = name; me.frustumCulled = false; me.castShadow = me.receiveShadow = true; me.matrixAutoUpdate = false; me.visible = false; scene.add(me);
  }
  /** Row j: its middle p and its two half axes a and b. fold: how deep the cloth lies in folds, k of them; droop: how far the folds that stand out hang down. */
  row(j, p, a, b, fold = 0, k = 9, ph = 0, droop = 0) { const { cs, W } = this, P = this.pos.array; let o = j * W * 3; for (let i = 0; i < W; i++) { const [c, s, q] = cs[i], e = fold ? Math.cos(k * q + ph) * .7 + Math.cos((k + 4) * q - ph * 1.7) * .3 : 0, w = 1 + fold * e; P[o++] = p[0] + (a[0] * c + b[0] * s) * w; P[o++] = p[1] + (a[1] * c + b[1] * s) * w - droop * e; P[o++] = p[2] + (a[2] * c + b[2] * s) * w; } }
  /** After the last row: which way the cloth faces everywhere, and off to the graphics card. */
  done() {
    const { m, n, W } = this, P = this.pos.array, N = this.nor.array; for (let j = 0; j < n; j++) { const u = Math.max(0, j - 1) * W, d = Math.min(n - 1, j + 1) * W, r = j * W; for (let i = 0; i < W; i++) { const l = (r + (i ? i - 1 : m - 1)) * 3, q = (r + (i < m ? i + 1 : 1)) * 3, a = (u + i) * 3, b = (d + i) * 3, x0 = P[q] - P[l], y0 = P[q + 1] - P[l + 1], z0 = P[q + 2] - P[l + 2], x1 = P[b] - P[a], y1 = P[b + 1] - P[a + 1], z1 = P[b + 2] - P[a + 2], x = y0 * z1 - z0 * y1, y = z0 * x1 - x0 * z1, z = x0 * y1 - y0 * x1, k = 1 / (Math.sqrt(x * x + y * y + z * z) || 1), o = (r + i) * 3; N[o] = x * k; N[o + 1] = y * k; N[o + 2] = z * k; } }
    this.pos.needsUpdate = this.nor.needsUpdate = true;
  }
  /** Where the cloth is at row j and so far round it, from 0 to 1. */
  at(j, u) { const P = this.pos.array, o = (Math.round(j) * this.W + Math.round((u - Math.floor(u)) * this.m)) * 3; return [P[o], P[o + 1], P[o + 2]]; }
}
/** An outline walked from the crown in n equal steps: [radius, depth below the crown] each, and its length. */
const steps = (pts, n) => { const c = curve(pts, 12), l = [0]; for (let i = 1; i < c.length; i++) l.push(l[i - 1] + Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1])); const len = l.at(-1), o = []; for (let j = 0, i = 0; j < n; j++) { const s = len * j / (n - 1); while (i < l.length - 2 && l[i + 1] < s) i++; const k = clamp((s - l[i]) / (l[i + 1] - l[i] || 1)); o.push([lerp(c[i][0], c[i + 1][0], k), lerp(c[i][1], c[i + 1][1], k)]); } return { o, len }; };

// ---- the bag ------------------------------------------------------------------------------------------
const ROWS = 28, PEAR = steps([[.02, 0], [2.5, .32], [4.5, 1.5], [5.7, 3.5], [6.0, 5.7], [5.65, 8.1], [4.75, 11.0], [3.45, 14.0], [2.15, 16.6], [1.25, 17.9]], ROWS);
/** How long its cloth is from crown to mouth, how deep it hangs when it is full, and the row where the men's ropes are sewn on. */
export const CLOTH = PEAR.len, DEEP = 17.9, BAND = 15;
export class Bag extends Skin {
  constructor(scene, lean) { super(scene, bagMaterial(), { m: lean ? 30 : 48, n: ROWS, strips: 24, long: CLOTH, name: 'smoke balloon', paint: (v) => { const k = lerp(.60, 1, smooth(0, .22, v)) * lerp(.74, 1, smooth(1, .80, v)); return [204 * k, 190 * k * lerp(.95, 1, k), 158 * k * lerp(.88, 1, k), lerp(.8, 1, smooth(1, .85, v))]; } }); this.rows = Array.from({ length: ROWS }, () => ({ p: [0, 0, 0], a: [1, 0, 0], b: [0, 0, 1], w: 0, k: 11, d: 0 })); }
  /** Held at the crown, top, or risen above it. f: how full, from nothing to 1; dir: the way from the crown to the mouth; g: where the ground is, on which the rest of the cloth lies in folds round the flue; sway: how much it flaps. */
  hang(top, f, dir = [0, -1, 0], g = -1e9, t = 0, sway = 0) {
    const a = unit(Math.abs(dir[2]) > .9 ? cross(dir, [1, 0, 0]) : cross(dir, [0, 0, 1])), b = cross(a, dir), D = CLOTH / (ROWS - 1), e = 1.16 - 1.36 * f, wide = lerp(.60, 1, smooth(.08, .80, f)); let d = 0, on = -1, r0 = 0;
    for (let j = 0; j < ROWS; j++) {
      const R = this.rows[j], v = j / (ROWS - 1), k = smooth(e - .20, e + .12, 1 - v), [r1, y1] = PEAR.o[j]; if (j) d += lerp(D, (y1 - PEAR.o[j - 1][1]) * lerp(1.12, 1, wide), k); let r = lerp(.10 + r1 * .20 + .10 * v, r1 * wide, k); const s = D * j, fl = sway * v * (1 - k * .8), x = fl * Math.sin(s * .62 - t * 6.1), z = fl * .8 * Math.sin(s * .50 - t * 5.2 + 1.3); R.w = (1 - k) * .34 + .010 * k; R.k = k > .8 ? 24 : 11; R.d = 0;
      R.p = [top[0] + dir[0] * d + a[0] * x + b[0] * z, top[1] + dir[1] * d + a[1] * x + b[1] * z, top[2] + dir[2] * d + a[2] * x + b[2] * z]; if (R.p[1] < g + .5 && dir[1] < 0) { /* on the ground: out in a roll, and back to the flue */ if (on < 0) { on = s; r0 = r; } const q = clamp((s - on) / Math.max(3, CLOTH - on)); r = lerp(r0, 1.25, q) + Math.min(1.5, (CLOTH - on) * .16) * Math.sin(PI * q); R.p[1] = g + lerp(.5, .10, smooth(0, .35, q)) + .16 * Math.sin(PI * q); R.w = Math.max(R.w, .13); R.k = 13; R.d = .16 * Math.sin(PI * q); }
      R.a = [a[0] * r, a[1] * r, a[2] * r]; R.b = [b[0] * r, b[1] * r, b[2] * r];
    } return this;
  }
  /** Limp, with its crown downward: q metres of it lie on the ground from p on in the direction d, the rest still stands in the air above and comes down. */
  lie(p, d, q, t = 0, sway = 0) {
    const side = [-d[1], 0, d[0]], D = CLOTH / (ROWS - 1); for (let j = 0; j < ROWS; j++) { const R = this.rows[j], s = D * j, v = j / (ROWS - 1), r1 = PEAR.o[j][0], l = smooth(q + 1.2, q - .6, s), u = Math.min(s, q) * .74, h = Math.max(0, s - q), x = sway * v * Math.sin(s * .6 - t * 5.6) * (1 - l), w = lerp(.16 + r1 * .24, .5 + r1 * .60, l), b = lerp(.16 + r1 * .24, .10 + .045 * r1, l); R.p = [p[0] + d[0] * u + side[0] * x, p[1] + h + lerp(0, .10 + .05 * r1 + .05 * Math.sin(s * 1.9), l), p[2] + d[1] * u + side[2] * x]; R.a = [side[0] * w, 0, side[2] * w]; R.b = [lerp(-d[0], 0, l) * b, lerp(0, b, l), lerp(-d[1], 0, l) * b]; R.w = lerp(.34, .16, l); R.k = 11; R.d = l * .10; } return this;
  }
  /** Remember the shape as it is, to go over from it into the next. */
  keep() { this.old = this.rows.map(R => ({ p: R.p.slice(), a: R.a.slice(), b: R.b.slice(), w: R.w, d: R.d })); }
  /** On its way from the shape kept to this one: k from 0 to 1, the crown ahead of the mouth. */
  draw(k = 1) { this.rows.forEach((R, j) => { const o = k < 1 && this.old?.[j], q = o ? smooth(0, 1, clamp(k * 1.6 - .6 * j / (ROWS - 1))) : 1; if (o) this.row(j, mix3(o.p, R.p, q), mix3(o.a, R.a, q), mix3(o.b, R.b, q), lerp(o.w, R.w, q), R.k, j * .11, lerp(o.d, R.d, q)); else this.row(j, R.p, R.a, R.b, R.w, R.k, j * .11, R.d); }); this.done(); }
}

// ---- the parachute ---------------------------------------------------------------------------------------
const RINGS = 11, DOME = steps([[.14, 0], [1.3, .10], [2.45, .48], [3.4, 1.15], [4.0, 2.0], [4.22, 2.85], [4.12, 3.35]], RINGS);
/** The cloth from the hole in its top to the edge, the cords from there to the hoop, and how many. */
export const SILK = DOME.len, CORDS = 16;
export class Canopy extends Skin {
  constructor(scene) { super(scene, canopyMaterial(), { m: 64, n: RINGS, strips: CORDS, long: SILK, name: 'parachute', paint: (v) => [236, 226, 202, lerp(.9, 1, v)] }); }
  /** From the top p along dir, wide open or not at all. t: it breathes and flaps. */
  open(p, dir, o, t = 0) {
    const a = unit(Math.abs(dir[2]) > .9 ? cross(dir, [1, 0, 0]) : cross(dir, [0, 0, 1])), b = cross(a, dir); let d = 0; for (let j = 0; j < RINGS; j++) { const v = j / (RINGS - 1), s = SILK * v, k = smooth(v * .45, v * .45 + .55, o), [r1, y1] = DOME.o[j]; if (j) d += lerp(SILK / (RINGS - 1), y1 - DOME.o[j - 1][1], k); const r = lerp(.09 + .13 * Math.sin(PI * Math.min(1, v * 1.15)) + .05 * v, r1 * (1 + .012 * Math.sin(t * 3.3 + v * 2)), k), f = (1 - k) * .30 * Math.min(1, o * 8 + .25) * Math.sin(s * 1.5 - t * 17) * v, x = f * .6, q = [p[0] + dir[0] * d + a[0] * x, p[1] + dir[1] * d + a[1] * x, p[2] + dir[2] * d + a[2] * x]; this.row(j, q, a.map(c => c * r), b.map(c => c * r), lerp(.42, .018 * v, k), k > .5 ? CORDS : 7, PI, k * .10 * v * v); } this.done();
  }
  /** Laid out along a line, path(s) at so many metres of it, or in a heap: flat to the ground, w wide. */
  lay(path, w = .20) { for (let j = 0; j < RINGS; j++) { const v = j / (RINGS - 1), s = SILK * v, p = path(s), q = path(s + .1), d = unit([q[0] - p[0], 0, q[2] - p[2]]), r = w * (.55 + .75 * Math.sin(PI * Math.min(1, v * 1.1))); this.row(j, [p[0], p[1] + .05 + r * .16, p[2]], [-d[2] * r, 0, d[0] * r], [0, r * .30 + .03, 0], .30, 7, j * .4, .02); } this.done(); }
}
