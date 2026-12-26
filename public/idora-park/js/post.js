// From HDR scene to picture: contact shading from depth, glow, exposure, film curve, a little grain.
import * as THREE from './three.js';
const VS = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
const mat = (u, fs) => new THREE.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: 'precision highp float;varying vec2 vUv;' + fs, depthTest: false, depthWrite: false });
const tex = () => ({ value: null }), v2 = () => ({ value: new THREE.Vector2() });
export class Post {
  constructor(r, samples = 4) {
    this.r = r; this.samples = samples; this.cam = new THREE.Camera(); this.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.q.frustumCulled = false; this.s = new THREE.Scene(); this.s.add(this.q); this.ao = true; this.exposure = 1; this.dof = 0; this.focus = 10; this.sepia = 0; this.fade = 0;
    this.mAO = mat({ d: tex(), px: v2(), P: { value: new THREE.Matrix4() }, Pi: { value: new THREE.Matrix4() }, rad: { value: 1.1 } }, `uniform sampler2D d;uniform vec2 px;uniform mat4 P,Pi;uniform float rad;
      vec3 vp(vec2 u){float z=texture2D(d,u).r*2.-1.;vec4 p=Pi*vec4(u*2.-1.,z,1.);return p.xyz/p.w;}
      void main(){vec2 U=(floor(vUv/px-.5)+.5)*px;float z0=texture2D(d,U).r;if(z0>=.999999){gl_FragColor=vec4(1.,1e5,0.,1.);return;}vec3 p=vp(U);vec3 r=vp(U+vec2(px.x,0))-p,l=p-vp(U-vec2(px.x,0)),t=vp(U+vec2(0,px.y))-p,b=p-vp(U-vec2(0,px.y));vec3 dx=abs(r.z)<abs(l.z)?r:l,dy=abs(t.z)<abs(b.z)?t:b;vec3 n=normalize(cross(dx,dy));
       float a0=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2831853;float sum=0.;float R=rad*(1.+smoothstep(20.,160.,-p.z)*3.);float sr=R*P[1][1]*.5/-p.z;sr=min(sr,.13);R=sr*-p.z/(P[1][1]*.5);float bias=.012-p.z*.0011;
       for(int i=0;i<14;i++){float k=(float(i)+.5)/14.;float a=a0+k*6.2831853*5.;vec2 o=vec2(cos(a),sin(a))*sr*k;o.x*=px.x/px.y;vec3 q=vp((floor((U+o)/px)+.5)*px)-p;float dd=dot(q,q),dn=dot(q,n)-bias;float f=max(0.,R*R-dd);sum+=f*f*f*max(0.,dn/(dd+.02))/(R*R*R*R*R*R);}
       gl_FragColor=vec4(clamp(1.-sum*2.3*R/14.*1.9,0.,1.),-p.z,0.,1.);}`);
    this.mBl = mat({ t: tex(), px: v2(), dir: v2() }, `uniform sampler2D t;uniform vec2 px,dir;void main(){vec2 c=texture2D(t,vUv).rg;float s=c.r*.28,w=.28;for(int i=1;i<=4;i++){float g=exp(-float(i*i)*.11)*.2;for(int j=-1;j<=1;j+=2){vec2 q=texture2D(t,vUv+dir*px*float(i*j)).rg;float k=g*max(0.,1.-abs(q.g-c.g)/(.06*c.g+.15));s+=q.r*k;w+=k;}}gl_FragColor=vec4(s/w,c.g,0.,1.);}`);
    this.mDn = mat({ t: tex(), px: v2(), first: { value: 0 }, th: { value: 1 } }, `uniform sampler2D t;uniform vec2 px;uniform float first,th;vec3 S(vec2 o){vec3 c=min(texture2D(t,vUv+o*px).rgb,vec3(220.));return c;}
      void main(){vec3 a=S(vec2(0))*4.,b=S(vec2(-1,-1))+S(vec2(1,-1))+S(vec2(-1,1))+S(vec2(1,1));vec3 c=(a+b)/8.;if(first>.5){vec3 q[5];q[0]=S(vec2(0));q[1]=S(vec2(-1,-1));q[2]=S(vec2(1,-1));q[3]=S(vec2(-1,1));q[4]=S(vec2(1,1));vec3 s=vec3(0);float w=0.;for(int i=0;i<5;i++){float k=1./(1.+max(q[i].r,max(q[i].g,q[i].b))*th*.25);s+=q[i]*k;w+=k;}c=s/w;float l=max(c.r,max(c.g,c.b))*th;c*=smoothstep(.55,2.2,l)*.9+.035;}gl_FragColor=vec4(c,1.);}`);
    this.mUp = mat({ t: tex(), u: tex(), px: v2(), k: { value: 1 } }, `uniform sampler2D t,u;uniform vec2 px;uniform float k;void main(){vec3 c=vec3(0);c+=texture2D(t,vUv+vec2(-1,1)*px).rgb+texture2D(t,vUv+vec2(1,1)*px).rgb+texture2D(t,vUv+vec2(-1,-1)*px).rgb+texture2D(t,vUv+vec2(1,-1)*px).rgb;c+=2.*(texture2D(t,vUv+vec2(0,1)*px).rgb+texture2D(t,vUv+vec2(0,-1)*px).rgb+texture2D(t,vUv+vec2(1,0)*px).rgb+texture2D(t,vUv+vec2(-1,0)*px).rgb);c+=4.*texture2D(t,vUv).rgb;gl_FragColor=vec4(c/16.*k+texture2D(u,vUv).rgb,1.);}`);
    // The eye settles on a scene: a one-pixel picture remembers how bright the view has been.
    const one = () => new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false }); this.e0 = one(); this.e1 = one(); this.adapt = 1; this.snap = 2;
    this.mEye = mat({ t: tex(), o: tex(), ex: { value: 1 }, k: { value: .04 }, j: { value: 0 } }, `uniform sampler2D t,o;uniform float ex,k,j;void main(){float s=0.,w=0.;for(int y=0;y<9;y++)for(int x=0;x<14;x++){vec2 u=(vec2(float(x),float(y))+.5+.35*vec2(sin(j*1.7+float(y)),cos(j*2.3+float(x))))/vec2(14.,9.);vec3 c=min(texture2D(t,u).rgb,vec3(80.));float l=dot(c,vec3(.25,.65,.1))*ex;vec2 d=(u-vec2(.5,.45))*vec2(1.,1.25);float g=exp(-dot(d,d)*3.2);s+=log2(clamp(l,.004,3.))*g;w+=g;}float a=s/w,p=texture2D(o,vec2(.5)).r;if(!(p>-20.&&p<20.))p=a;gl_FragColor=vec4(mix(p,a,k),0.,0.,1.);}`);
    this.mOut = mat({ eye: tex(), ad: { value: 1 }, t: tex(), b: tex(), a: tex(), dp: tex(), aoOn: { value: 1 }, ex: { value: 1 }, bl: { value: .06 }, tm: { value: 0 }, px: v2(), sepia: { value: 0 }, fade: { value: 0 }, dof: { value: 0 }, focus: { value: 10 }, Pi: { value: new THREE.Matrix4() }, warm: { value: 0 }, vig: { value: .20 }, cyl: { value: new THREE.Vector4() }, cyr: v2() }, `uniform sampler2D t,b,a,dp,eye;uniform vec4 cyl;uniform vec2 cyr;uniform float ad,aoOn,ex,bl,tm,sepia,fade,dof,focus,warm,vig;uniform vec2 px;uniform mat4 Pi;
      vec3 agxC(vec3 x){vec3 x2=x*x,x4=x2*x2;return 15.5*x4*x2-40.14*x4*x+31.96*x4-6.868*x2*x+.4298*x2+.1191*x-.00232;}
      vec3 agx(vec3 v){const mat3 m=mat3(.842479062253094,.0423282422610123,.0423756549057051,.0784335999999992,.878468636469772,.0784336,.0792237451477643,.0791661274605434,.879142973793104);v=m*v;v=clamp(log2(max(v,vec3(1e-10))),-12.47393,4.026069);v=(v+12.47393)/16.5;return agxC(v);}
      vec3 agxE(vec3 v){const mat3 m=mat3(1.19687900512017,-.0528968517574562,-.0529716355144438,-.0980208811401368,1.15190312990417,-.0980434501171241,-.0990297440797205,-.0989611768448433,1.15107367264116);return m*v;}
      float dist(vec2 u){float z=texture2D(dp,u).r*2.-1.;vec4 p=Pi*vec4(u*2.-1.,z,1.);return -p.z/p.w;}
      float n1(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
      void main(){vec2 V=vUv;if(cyl.z>0.){float as=px.y/px.x;vec2 d=(vUv-cyl.xy)*vec2(as,1.);float cr=cos(cyr.x),sr=sin(cyr.x),te=(d.x*sr+d.y*cr)/cyl.z+cyr.y,an=clamp((d.x*cr-d.y*sr)/cyl.z,-1.4,1.4);V=.5+cyl.w*vec2(tan(an)/as,te/cos(an));}
       vec3 c;if(dof>0.){float d0=dist(V);float co=clamp(abs(d0-focus)/max(d0,.1)*dof,0.,1.)*14.;c=vec3(0);float w=0.;for(int i=0;i<40;i++){float f=float(i);float r=sqrt((f+.5)/40.),an=f*2.39996;vec2 o=vec2(cos(an),sin(an))*r*px;float d1=dist(V+o*14.);float c1=clamp(abs(d1-focus)/max(d1,.1)*dof,0.,1.)*14.;float rr=d1<d0-.3?c1:min(co,max(c1,co*.25));vec3 s=min(texture2D(t,V+o*rr).rgb,vec3(60.));c+=s;w+=1.;}c/=w;}else c=texture2D(t,V).rgb;
       if(aoOn>.5){float ao=texture2D(a,V).r;float l=dot(c,vec3(.3,.6,.1))*ex;c*=mix(ao,1.,smoothstep(.25,2.6,l)*.55);}
       float av=texture2D(eye,vec2(.5)).r,am=clamp((-2.35-av)*.52,-.45,1.15)*ad;c=c+texture2D(b,V).rgb*bl;c*=ex*exp2(am);c*=mix(vec3(1),vec3(1.055,1.,.93),warm);
       vec2 q=(vUv-.5);float vg=1.-vig*smoothstep(.12,.72,dot(q,q)*1.7);c*=vg;
       c=agx(c);float lm=dot(c,vec3(.2126,.7152,.0722));c=pow(max(c,0.),vec3(1.24));c=mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,1.27);c=agxE(c);c=clamp(c,0.,1.);
       if(sepia>0.){float g=dot(c,vec3(.25,.65,.10));g=pow(g,.92);vec3 sp=mix(vec3(.115,.082,.055),vec3(.985,.93,.80),smoothstep(0.,1.,g));c=mix(c,sp,sepia);}
       c+=(n1(gl_FragCoord.xy+fract(tm)*61.)-.5)*mix(.014,.05,sepia);c*=1.-fade;gl_FragColor=vec4(c,1.);}`);
  }
  size(w, h) {
    if (this.w === w && this.h === h) return; this.w = w; this.h = h; for (const k of ['main', 'a0', 'a1']) this[k]?.dispose(); this.mips?.forEach(m => m.dispose()); this.ups?.forEach(m => m.dispose());
    const o = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false };
    this.main = new THREE.WebGLRenderTarget(w, h, { ...o, depthBuffer: true, samples: this.samples }); this.main.depthTexture = new THREE.DepthTexture(w, h, THREE.FloatType); this.main.depthTexture.minFilter = this.main.depthTexture.magFilter = THREE.NearestFilter;
    const hw = Math.ceil(w / 2), hh = Math.ceil(h / 2); this.a0 = new THREE.WebGLRenderTarget(hw, hh, o); this.a1 = new THREE.WebGLRenderTarget(hw, hh, o);
    this.mips = []; this.ups = []; let x = hw, y = hh; for (let i = 0; i < 7 && Math.min(x, y) > 6; i++) { this.mips.push(new THREE.WebGLRenderTarget(x, y, o)); this.ups.push(new THREE.WebGLRenderTarget(x, y, o)); x = x >> 1; y = y >> 1; }
  }
  /** Bend the flat picture into a swing-lens panorama: centre (0..1), focal length in screen heights, roll, horizon shift. Null for a flat picture. */
  bend(o) { const c = this.mOut.uniforms; if (!o) { c.cyl.value.z = 0; return; } c.cyl.value.set(o.cx, o.cy, o.f, o.fp); c.cyr.value.set(o.roll, o.rise); }
  run(m, rt) { this.q.material = m; this.r.setRenderTarget(rt); this.r.render(this.s, this.cam); }
  render(scene, cam, time) {
    const r = this.r, sm = r.shadowMap; r.setRenderTarget(this.main); r.render(scene, cam); const au = sm.autoUpdate; sm.autoUpdate = false;
    if (this.ao) { const u = this.mAO.uniforms; u.d.value = this.main.depthTexture; u.px.value.set(1 / this.w, 1 / this.h); u.P.value.copy(cam.projectionMatrix); u.Pi.value.copy(cam.projectionMatrixInverse); this.run(this.mAO, this.a0); const b = this.mBl.uniforms; b.px.value.set(2 / this.w, 2 / this.h); b.t.value = this.a0.texture; b.dir.value.set(1, 0); this.run(this.mBl, this.a1); b.t.value = this.a1.texture; b.dir.value.set(0, 1); this.run(this.mBl, this.a0); }
    const d = this.mDn.uniforms; let src = this.main.texture; this.mips.forEach((m, i) => { d.t.value = src; d.first.value = i ? 0 : 1; d.th.value = this.exposure; d.px.value.set(1 / (m.width * 2), 1 / (m.height * 2)); this.run(this.mDn, m); src = m.texture; });
    const p = this.mUp.uniforms, n = this.mips.length; let low = this.mips[n - 1].texture; for (let i = n - 2; i >= 0; i--) { p.t.value = low; p.u.value = this.mips[i].texture; p.px.value.set(1 / this.mips[i + 1].width, 1 / this.mips[i + 1].height); p.k.value = 1; this.run(this.mUp, this.ups[i]); low = this.ups[i].texture; }
    { const e = this.mEye.uniforms, dt = Math.min(.1, Math.max(0, time - (this.lt ?? time))); this.lt = time; e.t.value = this.main.texture; e.o.value = this.e0.texture; e.ex.value = this.exposure; e.k.value = this.snap > 0 ? 1 : 1 - Math.exp(-dt * 1.7); if (this.snap > 0) this.snap--; e.j.value = time * 13 % 61; this.run(this.mEye, this.e1); [this.e0, this.e1] = [this.e1, this.e0]; }
    const o = this.mOut.uniforms; o.eye.value = this.e0.texture; o.ad.value = this.adapt; o.t.value = this.main.texture; o.b.value = low; o.a.value = this.a0.texture; o.dp.value = this.main.depthTexture; o.aoOn.value = this.ao ? 1 : 0; o.ex.value = this.exposure; o.tm.value = time; o.px.value.set(1 / this.w, 1 / this.h); o.sepia.value = this.sepia; o.fade.value = this.fade; o.dof.value = this.dof; o.focus.value = this.focus; o.Pi.value.copy(cam.projectionMatrixInverse); this.run(this.mOut, null); sm.autoUpdate = au;
  }
}
