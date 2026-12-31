// The camera behind the picture machines. Each film is a small scene of its own, taken the way an orthochromatic plate would have seen it: no colour, red nearly
// black, blue nearly white. A picture is worked out from its number alone, so the crank may turn as fast or as slowly as the visitor likes, or stand still.
// The films themselves are in reels.js.
import * as THREE from './three.js';
import { G } from './mat.js';
import { HUMAN, dress } from './people.js';
import { Body, make } from './games.js';
import { clamp, RNG } from './util.js';
const V3 = THREE.Vector3, V4 = THREE.Vector4, M4 = THREE.Matrix4, NIL = new M4().makeScale(0, 0, 0);
/** Cards that go by in a second at the speed the film was taken. */
export const PACE = 14;

const VS = /* glsl */`attribute vec4 aC; attribute vec4 aL; attribute vec2 aU; uniform vec3 uL; uniform float uF; varying vec3 vN,vP,vC; varying vec2 vU; varying float vA; flat varying vec2 vK;
#ifdef FIGURE
${HUMAN}
#endif
void main(){ vec3 p=position,n=normal,c=pow(aC.rgb,vec3(2.2)); vA=aC.a; vU=aU; vK=aL.xy;
 #ifdef FIGURE
 if(iP4.y>3.5&&iP4.y<3.9&&floor(aL.z+.5)==6.&&p.y<.95) p.y=.95-(.95-p.y)*1.76; /* a nightgown down to the floor */ pose(p,n); p=gP; n=gN; float sl=floor(aL.y+.5),lb=floor(aL.z+.5); vec3 q=sl==1.?unp(iP3.x):sl==2.?unp(iP3.y):sl==3.?unp(iP3.z):sl==4.?unp(iP3.w):sl==5.?unp(iP4.x):vec3(-1.); if(q.r>=0.) c*=pow(q,vec3(2.2)); if(sl>3.5) vU*=.015; vK.y=0.;
 if(iP4.y>3.2&&iP4.y<3.4){ if(lb==0.||lb==2.||lb==3.) c=pow(unp(iP3.w),vec3(2.2))*(sl==4.?.22:1.); else if(lb==6.) c=pow(unp(iP3.y),vec3(2.2)); } // stripped to the waist, for the ring
 #endif
 #ifdef USE_INSTANCING_COLOR
 if(aL.y>.5&&aL.y<3.5) c*=instanceColor; // a hat in the colours of whoever took it off
 #endif
 #ifdef USE_INSTANCING
 p=(instanceMatrix*vec4(p,1.)).xyz; n=mat3(instanceMatrix)*n;
 #endif
 vec4 w=modelMatrix*vec4(p,1.); vN=mat3(modelMatrix)*n; vC=c;
 #ifdef FLAT
 w.xz-=uL.xz/uL.y*max(0.,w.y-uF); w.y=uF+.006;
 #endif
 vP=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;
const FS = /* glsl */`precision highp float; precision highp sampler2DArray; uniform sampler2DArray tA; uniform vec3 uL,uH; uniform vec2 uK; uniform float uS,uE; uniform vec4 uP; varying vec3 vN,vP,vC; varying vec2 vU; varying float vA; flat varying vec2 vK;
float tone(float l){ l*=uE; return pow(1.-exp(-l*1.35),.4545); }
void main(){ float pool=mix(uP.w,1.,1.-smoothstep(uP.z*.55,uP.z,length(vP.xz-uP.xy))),z=length(vP-cameraPosition),hz=1.-exp(-z*uH.y);
 #ifdef FLAT
 gl_FragColor=vec4(vec3(tone(mix(uS*pool,uH.x,hz))),1.); return;
 #endif
 vec4 ta=texture(tA,vec3(vU,vK.x)); vec3 al=pow(ta.rgb,vec3(2.2))*mix(vec3(1.),vC,ta.a); float a=dot(al,vec3(.10,.42,.48)); vec3 n=normalize(vN); if(!gl_FrontFacing) n=-n;
 float l=a*(uK.x*max(0.,dot(n,uL))+uK.y*(.42+.58*(.5+.5*n.y)))*mix(1.,vA,.8)*pool+a*vK.y/255.*2.4; gl_FragColor=vec4(vec3(tone(mix(l,uH.x,hz))),1.); }`;
const CVS = /* glsl */`attribute vec4 iA,iB; varying vec2 vQ; varying vec4 vB; void main(){ vQ=position.xy; vB=iB; float c=cos(iB.z),s=sin(iB.z); vec4 p=viewMatrix*vec4(iA.xyz,1.); p.xy+=vec2(c*position.x-s*position.y,s*position.x+c*position.y)*iA.w; gl_Position=projectionMatrix*p; }`;
export const HASH = /* glsl */`float h2(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); } float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y); } float fb(vec2 p){ float s=0.,a=.5; for(int i=0;i<5;i++){ s+=a*ns(p); p=p*2.03+vec2(17.1,9.2); a*=.5; } return s; }`;
const CFS = /* glsl */`precision highp float; varying vec2 vQ; varying vec4 vB; ${HASH} void main(){ float r=length(vQ); if(r>1.) discard; float n=ns(vQ*2.1+vB.w*7.)*.62+ns(vQ*4.7+vB.w*3.)*.38,a=vB.y*smoothstep(1.,.1,r+.8*(n-.45)); gl_FragColor=vec4(vec3(vB.x*(.82+.36*n)*a),a); }`;

/** Smoke, steam, mist: soft puffs that always face the camera. set() places one of them. */
export class Clouds {
  constructor(scene, n) {
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const b = this.b = new THREE.InstancedInterleavedBuffer(this.a = new Float32Array(n * 8), 8, 1); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute('iA', new THREE.InterleavedBufferAttribute(b, 4, 0)); g.setAttribute('iB', new THREE.InterleavedBufferAttribute(b, 4, 4)); g.instanceCount = 0; this.g = g; this.n = n;
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, vertexShader: CVS, fragmentShader: CFS })); m.frustumCulled = false; m.renderOrder = 5; scene.add(m);
  }
  clear() { this.g.instanceCount = 0; }
  set(x, y, z, size, shade, alpha, turn, seed) { if (alpha <= .004 || this.g.instanceCount >= this.n) return; this.a.set([x, y, z, size, shade, alpha, turn, seed], this.g.instanceCount++ * 8); }
  done() { this.b.needsUpdate = true; }
}

/** A set, a cast and a camera. at(t) of a film puts everything where it is t seconds after the start. */
export class Stage {
  /** sun: where the light comes from; key, fill: how strong; haze: its tone, how thick; pool: the lit circle [x, z, radius, how bright it is outside]; shade: the tone of a shadow on the floor; fs, uniforms: another way to colour it. */
  constructor(figs, o) {
    this.figs = figs; this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(o.fov || 38, 1.4, .1, 3000); this.eye = o.eye; this.to = o.to; this.o = o; this.men = []; this.pools = {}; this.twins = [];
    this.U = { tA: G.tA, uL: { value: new V3(...(o.sun || [.3, .8, .5])).normalize() }, uK: { value: new THREE.Vector2(o.key ?? 1.5, o.fill ?? .7) }, uH: { value: new V3(...(o.haze || [.5, 0]), 0) }, uF: { value: o.floor || 0 }, uS: { value: o.shade ?? .10 }, uE: { value: o.expose || 1 }, uP: { value: new V4(...(o.pool || [0, 0, 1e6, 1])) }, ...o.uniforms }; this.look();
  }
  look(eye = this.eye, to = this.to) { this.cam.position.set(...eye); this.cam.lookAt(...to); this.cam.updateMatrixWorld(); }
  mat(defs = {}, side = THREE.DoubleSide) { return new THREE.ShaderMaterial({ uniforms: this.U, vertexShader: VS, fragmentShader: this.o.fs || FS, defines: defs, side }); }
  get stuff() { return this.m0 ||= this.mat(); }
  get flat() { return this.m1 ||= this.mat({ FLAT: 1 }); }
  /** What stands there. */
  set(fn, cap, shade) { const g = make(fn, cap).build(), m = new THREE.Mesh(g, this.stuff); m.frustumCulled = false; this.scene.add(m); if (shade) this.shade(m); return m; }
  /** What moves, n of a kind: place them with setMatrixAt. */
  props(fn, n, shade) { const g = make(fn).build(), m = new THREE.InstancedMesh(g, this.stuff, n); m.frustumCulled = false; for (let i = 0; i < n; i++) m.setMatrixAt(i, NIL); this.scene.add(m); if (shade) this.shade(m); return m; }
  /** Its shadow on the floor: the same thing laid flat. */
  shade(m) { const s = m.isInstancedMesh ? new THREE.InstancedMesh(m.geometry, this.flat, m.count) : new THREE.Mesh(m.geometry, this.flat); if (m.isInstancedMesh) s.instanceMatrix = m.instanceMatrix; else { s.matrix = m.matrix; s.matrixAutoUpdate = false; } s.frustumCulled = false; this.scene.add(s); this.twins.push([m, s]); }
  /** Somebody of a kind, in clothes [coat, trousers or skirt, hat, skin, hair, kind of hat: 3 none, 3.3 stripped to the waist, 3.7 in a nightgown]. far: drawn with less detail. */
  who(kind, s, c, far = 0) {
    const n = this.men.length, f = { kind: { name: kind }, a: new Float32Array(32), on: true, x: 0, y: 0, z: 0, r: 0, sd: n * 1.7 + .4, ph: 0 }; dress(f, kind, RNG(40 + n)); c?.forEach((v, i) => { if (v !== undefined) f.a[24 + i] = v; }); f.a[30] = 0; f.s = s; const b = new Body(f, 0, 0, 0, 0); this.men.push(b);
    const id = kind + far; let p = this.pools[id]; if (!p) { const G0 = this.figs.kinds[kind].lods[far].G, g = new THREE.InstancedBufferGeometry(); g.index = G0.index; for (const k of ['position', 'normal', 'aC', 'aL', 'aU']) g.setAttribute(k, G0.attributes[k]); p = this.pools[id] = { g, arr: new Float32Array(32 * 32), c: 0 }; const buf = p.buf = new THREE.InstancedInterleavedBuffer(p.arr, 32, 1); buf.setUsage(THREE.DynamicDrawUsage); ['iA0', 'iA1', 'iA2', 'iP0', 'iP1', 'iP2', 'iP3', 'iP4'].forEach((k, j) => g.setAttribute(k, new THREE.InterleavedBufferAttribute(buf, 4, j * 4))); for (const d of [{ FIGURE: 1, SHADE: 1 }, { FIGURE: 1, SHADE: 1, FLAT: 1 }]) { if (d.FLAT && this.o.noshade) continue; const m = new THREE.Mesh(g, this.mat(d)); m.frustumCulled = false; this.scene.add(m); } } p.men = [...p.men || [], b]; return b;
  }
  /** Take the arms where they belong, however far they were on the card before. */
  pose(b, t) { for (let i = 0; i < 4; i++) b.pose(t, 0); }
  flush() { for (const [m, s] of this.twins) { s.visible = m.visible; if (m.isInstancedMesh) s.count = m.count; } for (const k in this.pools) { const p = this.pools[k]; let n = 0; for (const b of p.men) if (b.f.on && n < 32) p.arr.set(b.f.a, n++ * 32); p.g.instanceCount = n; p.buf.needsUpdate = true; } }
}

// ---- the machine ------------------------------------------------------------------------------------
const HOOD = /* glsl */`precision highp float; varying vec2 vUv; uniform sampler2D a,b,ttl; uniform vec2 isT; uniform float asp,flip,num,lamp,turn; ${HASH}
vec3 card(sampler2D t,vec2 q,float n,float title){ // q: -1.4..1.4, -1..1 on the card; every card has its own grain, dust and place in the pile
 vec2 j=(vec2(h2(vec2(n,3.1)),h2(vec2(n,7.7)))-.5)*vec2(.012,.016); vec2 u=vec2(q.x/2.8,q.y/2.)*1.045+.5+j; float l=texture2D(t,u).r,s=0.; for(int i=0;i<4;i++){ float w=float(i)*1.5708+.6; s+=texture2D(t,u+vec2(cos(w)*.0028,sin(w)*.0040)).r; } l=mix(l,s*.25,.55); if(title>.5) l=texture2D(ttl,vec2(q.x/2.8,q.y/2.)+.5).r;
 float gr=(ns(u*vec2(330.,236.)+n*3.7)-.5)*.16+(h2(floor(u*vec2(520.,372.))+n)-.5)*.10; l=clamp(l*(.95+.08*h2(vec2(n,1.3)))+gr*(.35+l*(1.-l)*2.6),0.,1.); l=smoothstep(.0,1.02,l);
 for(int i=0;i<3;i++){ vec2 d=vec2(h2(vec2(n,11.+float(i))),h2(vec2(n,23.+float(i)))); float k=length((u-d)*vec2(1.4,1.)+.004*sin(u.yx*90.)); l=mix(l,step(.5,d.x),smoothstep(.0046*d.y+.0012,0.,k)*.8); }
 vec2 e=abs(q)-vec2(1.33,.93); float in1=1.-smoothstep(-.012,.004,max(e.x,e.y)); float pap=.80+.05*ns(q*40.); vec3 c=mix(vec3(.020,.017,.014),vec3(.86,.80,.69),mix(pap,l*.93+.02,in1)); return c; }
void main(){ vec2 p=(vUv-.5)*vec2(asp,1.)*2.; float h=min(.66,asp*.90/1.4); vec2 q=p/h; q*=1.+.022*dot(q,q); vec3 c=vec3(0.);
 float f=smoothstep(.70,1.,flip),th=f*f*1.75+flip*.07-.02,cs=cos(th),sn=sin(th),D=4.6; bool ti=num<16.5;
 // the card behind, dim until the one in front has gone
 vec2 k=q; float lit=1.10-.20*(k.y*.5+.5)*-1.-.16*dot(k,k)*.3; if(abs(k.x)<1.4&&abs(k.y)<1.) c=card(b,k,num+1.,num<15.5?1.:0.)*lit*(.72+.28*f);
 else if(abs(k.x)<1.4){ float y=abs(k.y)-1.,w=k.y>0.?1.:-1.,e=pow(y,.72)*21.-w*(num+flip)*.5,st=smoothstep(.10,.32,fract(e))*smoothstep(.98,.72,fract(e)); c=vec3(.80,.73,.61)*st*exp(-y*(w>0.?2.6:4.2))*.62*(.8+.2*h2(vec2(floor(e),2.))); }
 // the one in front bends, slips off its catch and falls towards the eye
 float v=D*(q.y+1.)/(D*cs+q.y*sn),s=D/(D-v*sn),x=q.x/s; if(v>=0.&&v<=2.&&abs(x)<1.4&&s>0.){ vec3 o=card(a,vec2(x,v-1.),num,ti?1.:0.); c=o*lit*(1.-.75*f)*(1.+.10*sn*(v-1.)); }
 else if(f<.02&&v>2.&&v<2.05&&abs(x)<1.4) c=vec3(.9,.84,.72)*.9;
 float r=length(q*vec2(.62,.80)); c*=lamp*mix(vec3(1.02,.90,.70),vec3(1.05,.98,.86),smoothstep(-1.,1.,q.y)); c*=smoothstep(1.06,.84,r); float rim=smoothstep(1.02,1.08,r)*smoothstep(1.30,1.08,r); c+=vec3(.10,.075,.045)*rim*lamp*(.5+.5*smoothstep(-.4,1.,q.y))*(.6+.4*ns(q*9.)); 
 gl_FragColor=vec4(pow(clamp(c,0.,1.),vec3(.86)),1.); }`;
export class Studio {
  constructor(app, films) { Object.assign(this, { app, r: app.r, figs: app.figs, films, made: {} }); }
  film(id) { return this.made[id] ||= this.films[id](this.figs); }
  sheet() { return new THREE.WebGLRenderTarget(560, 400, { samples: 4, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false }); }
  /** One picture of a film, t seconds after its start. */
  shoot(F, t, rt) { const { r } = this, sm = r.shadowMap, was = sm.autoUpdate; sm.autoUpdate = false; F.at(clamp(t, 0, F.long)); F.S.flush(); r.setRenderTarget(rt); r.render(F.S.scene, F.S.cam); r.setRenderTarget(null); sm.autoUpdate = was; }
  /** The first cards carry the title. */
  title(F) {
    const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 700; c.height = 500; g.fillStyle = '#080706'; g.fillRect(0, 0, 700, 500); g.strokeStyle = '#d8d0c0'; g.lineWidth = 5; g.strokeRect(40, 40, 620, 420); g.lineWidth = 2; g.strokeRect(52, 52, 596, 396); g.fillStyle = '#f0e8d8'; g.textAlign = 'center'; g.textBaseline = 'middle'; const L = F.title.split('\n'); L.forEach((t, i) => { let s = 118; do g.font = `${s -= 4}px "League Gothic", "Oswald", "Arial Narrow", sans-serif`; while (g.measureText(t).width > 540); g.fillText(t, 350, 232 + (i - (L.length - 1) / 2) * 112); }); g.font = 'italic 30px "Goudy Bookletter 1911", Georgia, serif'; g.fillText(F.sub, 350, 402);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; return t;
  }
  /** Look into the machine: card n, and how far it has bent (0 to 1) before the next one shows. */
  peep(F, n, flip, lamp) {
    const { r } = this; if (!this.q) { this.a = this.sheet(); this.b = this.sheet(); this.m = new THREE.ShaderMaterial({ uniforms: { a: { value: null }, b: { value: null }, ttl: { value: null }, isT: { value: new THREE.Vector2() }, asp: { value: 1 }, flip: { value: 0 }, num: { value: 0 }, lamp: { value: 1 }, turn: { value: 0 } }, vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: HOOD, depthTest: false, depthWrite: false }); this.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.m); this.q.frustumCulled = false; this.s = new THREE.Scene(); this.s.add(this.q); this.cam = new THREE.Camera(); this.has = [null, -1, -1]; }
    const [w, i, j] = this.has; if (w !== F || i !== n) { if (w === F && j === n) [this.a, this.b] = [this.b, this.a]; else this.shoot(F, n / PACE, this.a); this.shoot(F, (n + 1) / PACE, this.b); this.has = [F, n, n + 1]; }
    const u = this.m.uniforms; u.a.value = this.a.texture; u.b.value = this.b.texture; u.ttl.value = F.ttl ||= this.title(F); u.asp.value = this.app.cam.aspect; u.flip.value = flip; u.num.value = n; u.lamp.value = lamp; r.setRenderTarget(null); r.render(this.s, this.cam);
  }
}
