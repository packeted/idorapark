// Fireworks. Every spark is one long thin square whose flight the graphics chip works out by itself: thrown at a given moment with a given speed, slowed by the air,
// pulled down, and gone after its time. The colours are those of 1912: red from strontium, green from barium, white from magnesium, silver, and gold from charcoal. A good blue was hard to make.
import * as THREE from './three.js';
import { TAU } from './util.js';
const PI = Math.PI;
export const RED = [1, .10, .05], GREEN = [.22, 1, .18], WHITE = [1, .93, .80], SILVER = [.82, .90, 1], GOLD = [1, .52, .14], AMBER = [1, .33, .05], BLUE = [.28, .42, 1];

export class Sparks {
  constructor(scene, n = 6000) {
    this.n = n; this.i = 0; this.t = 0; this.end = 0; const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); this.b = new THREE.InstancedInterleavedBuffer(new Float32Array(n * 16), 16, 1); this.b.setUsage(THREE.DynamicDrawUsage); ['iA', 'iB', 'iC', 'iD'].forEach((k, i) => g.setAttribute(k, new THREE.InterleavedBufferAttribute(this.b, 4, i * 4))); g.instanceCount = n;
    this.u = { uT: { value: 0 }, uE: { value: 1 }, uR: { value: new THREE.Vector2(1600, 1000) }, uW: { value: new THREE.Vector2(1.1, .4) } };
    const m = new THREE.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, vertexShader: /* glsl */`
      attribute vec4 iA,iB,iC,iD; uniform float uT; uniform vec2 uR; uniform vec2 uW; varying vec3 vC; varying vec2 vQ;
      vec3 at(float t){float k=iD.x,e=(1.-exp(-k*t))/k;vec3 p=iA.xyz+iB.xyz*e;p.y-=iD.y/k*(t-e);p.xz+=uW*(t-e);return p;}
      void main(){float t=uT-iA.w,life=iB.w,u=t/max(life,.001);if(t<0.||life<=0.||u>=1.){gl_Position=vec4(2.,2.,2.,1.);return;}
        vec4 a=projectionMatrix*viewMatrix*vec4(at(max(0.,t-iD.z)),1.),b=projectionMatrix*viewMatrix*vec4(at(t),1.);if(a.w<.2||b.w<.2){gl_Position=vec4(2.,2.,2.,1.);return;}
        vec2 A=a.xy/a.w*uR,B=b.xy/b.w*uR,d=B-A;float l=length(d);d=l>.01?d/l:vec2(0.,1.);float px=iC.w*uR.y*projectionMatrix[1][1]/b.w,w=max(px,1.15),thin=min(1.,px/1.15);
        vec4 q=mix(a,b,position.x);q.xy=(mix(A-d*w,B+d*w,position.x)+vec2(-d.y,d.x)*position.y*w)/uR*q.w;gl_Position=q;vQ=position.xy;
        float s=floor(iD.w),tw=fract(iD.w),z=fract(sin(iA.x*12.9+iB.x*78.2+iB.z*37.7)*43758.5),f=1.-u;f=s>1.5?pow(f,.6)*(u<.05?u*20.:1.):f*f*(3.-2.*f);if(tw>0.)f*=mix(1.,step(.55,fract(sin(floor(t*21.+z*9.)*91.7+z*47.)*4375.5)),tw*smoothstep(.25,.6,u)*1.1);
        vec3 c=iC.rgb;if(s>.5&&s<1.5)c=mix(vec3(1.,.9,.7)*1.4,c,smoothstep(0.,.18,u));vC=c*f*thin*(1.+2.2*exp(-t*9.));}`,
      fragmentShader: /* glsl */`uniform float uE; varying vec3 vC; varying vec2 vQ; void main(){float r=1.-vQ.y*vQ.y,h=vQ.x;gl_FragColor=vec4(vC*uE*r*r*(.10+.90*h*h),0.);}` });
    const me = this.mesh = new THREE.Mesh(g, m); me.frustumCulled = false; me.renderOrder = 7; me.name = 'sparks'; me.visible = false; scene.add(me);
  }
  /** One spark: from p at v, in so many seconds; c colour with strength, s half its width, k how hard the air holds it, g its weight, tr how many seconds of its flight glow behind it; kind 0 plain, 1 white at first, 2 burns evenly; twinkle 0 to .99. */
  add(p, v, life, c, s, { k = 1.2, g = 3, tr = .12, kind = 0, tw = 0, at = 0 } = {}) { const A = this.b.array, o = this.i++ % this.n * 16, t0 = this.t + at; A[o] = p[0]; A[o + 1] = p[1]; A[o + 2] = p[2]; A[o + 3] = t0; A[o + 4] = v[0]; A[o + 5] = v[1]; A[o + 6] = v[2]; A[o + 7] = life; A[o + 8] = c[0]; A[o + 9] = c[1]; A[o + 10] = c[2]; A[o + 11] = s; A[o + 12] = k; A[o + 13] = g; A[o + 14] = tr; A[o + 15] = kind + Math.min(.99, tw); this.end = Math.max(this.end, t0 + life); this.dirty = true; }
  update(dt, expo, w, h) { this.t += dt; const on = this.mesh.visible = this.t < this.end; if (!on) { if (this.t > 600) { this.t = this.end = 0; this.b.array.fill(0); this.dirty = true; } return; } this.u.uT.value = this.t; this.u.uE.value = 1 / expo; this.u.uR.value.set(w / 2, h / 2); if (this.dirty) { this.b.needsUpdate = true; this.dirty = false; } }
}
/** What a shell throws out when it bursts at p: n sparks, m how many of them this machine can afford. Returns the colour of its light. */
export const SHELLS = {
  /** A round ball of stars. */
  peony(S, p, r, m, a = RED, b = null) { const n = Math.round(150 * m), V = 34 + r() * 8; for (let i = 0; i < n; i++) { const [x, y, z] = ball(r), v = V * (.90 + .13 * r()), c = b && i % 3 === 0 ? b : a, f = 5.5 + 2 * r(); S.add(p, [x * v, y * v, z * v], 1.7 + .5 * r(), c.map(q => q * f), .13, { k: 1.55, g: 5, tr: .16, kind: 1, tw: .3 }); } return a; },
  /** Two balls of different colour, one inside the other. */
  double(S, p, r, m, a = GREEN, b = RED) { SHELLS.peony(S, p, r, m * .75, a); for (let i = 0; i < 60 * m; i++) { const [x, y, z] = ball(r), v = 15 + r() * 2; S.add(p, [x * v, y * v, z * v], 1.5 + .4 * r(), b.map(q => q * 6), .13, { k: 1.4, g: 4, tr: .14, kind: 1 }); } return a; },
  /** Long golden threads that hang in the air and sink. */
  willow(S, p, r, m) { for (let i = 0; i < 130 * m; i++) { const [x, y, z] = ball(r), v = 23 + r() * 7; S.add(p, [x * v, y * v + 4, z * v], 3.4 + 1.3 * r(), GOLD.map(q => q * (2.6 + r())), .085, { k: 1.05, g: 5.5, tr: .95, kind: 2, tw: .35 }); } return GOLD; },
  /** Stars that crackle and glitter. */
  glitter(S, p, r, m) { for (let i = 0; i < 140 * m; i++) { const [x, y, z] = ball(r), v = 28 + r() * 9; S.add(p, [x * v, y * v, z * v], 2.3 + .9 * r(), SILVER.map(q => q * 6.5), .11, { k: 1.5, g: 4.4, tr: .10, kind: 2, tw: .95 }); } return SILVER; },
  /** A ring, lying as chance will have it. */
  ring(S, p, r, m, a = WHITE) { const u = ball(r), q = Math.abs(u[1]) < .8 ? [0, 1, 0] : [1, 0, 0], X = unit(cross(u, q)), Y = cross(u, X), n = Math.round(64 * m); for (let i = 0; i < n; i++) { const t = i / n * TAU, c = Math.cos(t) * 31, s = Math.sin(t) * 31; S.add(p, [X[0] * c + Y[0] * s, X[1] * c + Y[1] * s, X[2] * c + Y[2] * s], 1.7 + .2 * r(), a.map(f => f * 7), .14, { k: 1.5, g: 5, tr: .15, kind: 1 }); } for (let i = 0; i < 40 * m; i++) { const [x, y, z] = ball(r); S.add(p, [x * 11, y * 11, z * 11], 1.3, RED.map(f => f * 6), .12, { k: 1.4, g: 4, kind: 1 }); } return a; },
  /** Nothing but a flash and a bang. */
  salute(S, p, r, m) { S.add(p, [0, .01, 0], .22, WHITE.map(f => f * 60), 1.5, { k: 1, g: 0, tr: 0 }); for (let i = 0; i < 40 * m; i++) { const [x, y, z] = ball(r), v = 24 + r() * 20; S.add(p, [x * v, y * v, z * v], .5 + .3 * r(), WHITE.map(f => f * 4), .08, { k: 3.2, g: 6, tr: .06 }); } return WHITE; },
};
const ball = (r) => { const z = r() * 2 - 1, a = r() * TAU, q = Math.sqrt(1 - z * z); return [Math.cos(a) * q, z, Math.sin(a) * q]; }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); };
/** A rocket or mortar shell on its way up: where it must be thrown to reach the point p after sec seconds, and the tail it draws. */
export function climb(S, from, p, sec, r, m, c = GOLD) { const k = .55, g = 9.8, e = (1 - Math.exp(-k * sec)) / k, v = [(p[0] - from[0] - 1.1 * (sec - e)) / e, (p[1] - from[1] + g / k * (sec - e)) / e, (p[2] - from[2] - .4 * (sec - e)) / e]; S.add(from, v, sec, c.map(q => q * 4), .10, { k, g, tr: .22, kind: 2 }); for (let i = 0; i < 26 * m; i++) { const t = sec * .92 * i / 26 / m, E = (1 - Math.exp(-k * t)) / k, q = [from[0] + v[0] * E + 1.1 * (t - E), from[1] + v[1] * E - g / k * (t - E), from[2] + v[2] * E + .4 * (t - E)]; S.add(q, [(r() - .5) * 2, -1 - r() * 2, (r() - .5) * 2], .5 + .4 * r(), c.map(f => f * 1.6), .05, { k: 1, g: 3, tr: .08, at: t }); } }
