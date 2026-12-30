// The bear pit, the monkey house, a trained-bird act and a few gulls.
import * as THREE from './three.js';
import { Bears } from './bears.js';
import { Birds } from './cockatoos.js';
import { Monkeys } from './monkeys.js';
import { RNG, TAU } from './util.js';
export class Animals {
  /** o: what the app is made of, among it figs, P (the park), crowd, games, nav, mat and scene. */
  constructor(o) { Object.assign(this, o); this.r = RNG(41); this.bears = new Bears(o); this.monkeys = new Monkeys(o); this.birds = new Birds(o); this.gulls(); }
  sights(p) { return this.birds.sights(p); }
  gulls() { const g = new THREE.InstancedBufferGeometry(), v = [], a = []; const wing = (s) => { v.push(0, 0, -.09, s * .28, .05, -.07, 0, 0, .10, s * .28, .05, -.07, s * .26, .04, .09, 0, 0, .10, s * .28, .05, -.07, s * .66, 0, .03, s * .26, .04, .09); a.push(0, 1, 0, 1, 1, 0, 1, 2, 1); }; wing(1); wing(-1); v.push(0, .02, -.26, .05, 0, -.05, -.05, 0, -.05, .05, 0, -.05, 0, 0, .24, -.05, 0, -.05); a.push(0, 0, 0, 0, 0, 0); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('w', new THREE.Float32BufferAttribute(a, 1)); const n = 16, o = new Float32Array(n * 4); for (let i = 0; i < n; i++) { o[i * 4] = this.r() * TAU; o[i * 4 + 1] = this.r.range(40, 210); o[i * 4 + 2] = this.r.range(22, 60); o[i * 4 + 3] = this.r() * 9; } g.setAttribute('o', new THREE.InstancedBufferAttribute(o, 4)); g.instanceCount = n; const u = this.gu = { t: { value: 0 }, amb: { value: new THREE.Vector3(5, 5, 5) } }; const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: u, side: THREE.DoubleSide, vertexShader: 'attribute float w; attribute vec4 o; uniform float t; varying float vS; void main(){ float dir=o.w>4.5?1.:-1.,a=o.x+dir*t*(5.5/o.y); vec3 c=vec3(cos(a)*o.y-110.,o.z+sin(t*.13+o.w)*5.,sin(a)*o.y-200.); float fl=sin(t*(5.+o.w*.2)+o.w)*smoothstep(-.2,.6,sin(t*.4+o.w*2.)); vec3 p=position; p.y+=abs(p.x)*fl*(w>1.5?.75:.55); p*=1.1; vec2 f=vec2(-sin(a),cos(a))*dir; float bk=.35; p.y+=p.x*bk*-dir; vec3 q=vec3(f.y*-p.x-f.x*p.z,p.y,f.x*p.x-f.y*p.z); vS=.72+.28*step(0.,position.y)-.2*step(1.5,w); gl_Position=projectionMatrix*viewMatrix*vec4(c+q,1.); }', fragmentShader: 'uniform vec3 amb; varying float vS; void main(){ gl_FragColor=vec4(amb*vS*.12,1.); }' })); m.frustumCulled = false; this.scene.add(m); this.gm = m; }
  update(dt, t, cam, hour, lv) { const { x, z } = cam.position; this.gu.t.value = t; this.gm.visible = hour > 5.6 && hour < 19.4; this.bears.update(dt, t, x, z, lv); this.monkeys.update(dt, t, x, z, lv); this.birds.update(dt, t, x, z, lv); }
}
