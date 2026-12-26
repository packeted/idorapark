// The sky over Oakland, 37.84 N, on a July day in 1912: scattering, high cloud, the fog bank over the bay,
// stars and moon. Rendered to a small panorama that also feeds reflections, ambient light and haze.
import * as THREE from './three.js';
import { G } from './mat.js';
import { NOISE } from './tex.js';
import { DEG, smooth, lerp } from './util.js';
const V3 = THREE.Vector3;
const ATM = /* glsl */`
const float RE=6360e3,RA=6460e3;const vec3 bR=vec3(5.8e-6,13.56e-6,33.1e-6);uniform float mie;
float raySph(vec3 o,vec3 d,float r){float b=dot(o,d),c=dot(o,o)-r*r,h=b*b-c;return h<0.?-1.:-b+sqrt(h);}
vec3 dens(float h){return vec3(exp(-h/8000.),exp(-h/1200.),max(0.,1.-abs(h-25000.)/15000.));}
vec3 trans(vec3 od){return exp(-(bR*od.x+vec3(4.4e-6*mie)*od.y*1.1+vec3(.65e-6,1.881e-6,.085e-6)*od.z));}
vec3 toSun(vec3 p,vec3 s){float t=raySph(p,s,RA);vec3 od=vec3(0);float dt=t/8.;for(int i=0;i<8;i++){vec3 q=p+s*dt*(float(i)+.5);od+=dens(max(0.,length(q)-RE))*dt;}
 float b=dot(p,s);float cl=length(p-s*b)-RE;float vis=b<0.?smoothstep(-9000.,5000.,cl):1.;return trans(od)*vis;}
vec3 atmos(vec3 d,vec3 s){vec3 o=vec3(0,RE+60.,0);float t=raySph(o,d,RA);float g=raySph(o,d,RE);if(d.y<0.){float b=dot(o,d),h=b*b-(dot(o,o)-RE*RE);if(h>0.)t=min(t,-b-sqrt(h));}
 float mu=dot(d,s);float pR=.0596831*(1.+mu*mu);float gg=.78;float pM=.1193662*((1.-gg*gg)*(1.+mu*mu))/((2.+gg*gg)*pow(1.+gg*gg-2.*gg*mu,1.5));
 vec3 od=vec3(0),L=vec3(0),ms=vec3(0);float prev=0.;for(int i=0;i<28;i++){float x=(float(i)+1.)/28.;float tt=t*x*x;float dt=tt-prev;vec3 q=o+d*(prev+dt*.5);prev=tt;vec3 r=dens(max(0.,length(q)-RE));od+=r*dt;vec3 T=trans(od),S=toSun(q,s);vec3 sc=bR*r.x,sm=vec3(4.4e-6*mie)*r.y;L+=T*S*(sc*pR+sm*pM)*dt;ms+=T*(sc+sm)*dt*(S*.5+.5*toSun(o+vec3(0,4000.,0),s));}
 return L+ms*.022;}
`;
const DIRV = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
/** The sun's height over the equator, in degrees: the middle of July, and what the winter photographs need instead. */
export const SUMMER = 21.6;
export class Sky {
  constructor(renderer, scene) {
    this.r = renderer; this.hour = -1; this.dec = SUMMER; this.haze = 0; this.sun = new V3(); this.color = new THREE.Color(); this.lux = 0;
    this.I = 20; this.mie = 3.2; this.cover = .34; this.fogBank = .55;
    const mk = (w, h) => new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, depthBuffer: false, generateMipmaps: false });
    this.lut = mk(384, 192); G.skyT.value = this.lut.texture;
    // tiling noise for the clouds
    this.noise = new THREE.WebGLRenderTarget(512, 512, { type: THREE.UnsignedByteType, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, depthBuffer: false, generateMipmaps: true });
    this.cam = new THREE.Camera(); this.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.q.frustumCulled = false; this.qs = new THREE.Scene(); this.qs.add(this.q);
    this.pass(new THREE.ShaderMaterial({ vertexShader: DIRV, fragmentShader: `precision highp float;varying vec2 vUv;${NOISE}void main(){vec2 u=vUv;float a=fbm(u*8.,vec2(8)),b=fbm(u*20.+3.,vec2(20)),c=1.-wor(u*10.,vec2(10)).x,d=fbm(vec2(u.x*3.,u.y*26.)+vec2(fbm(u*4.,vec2(4))*0.,0.),vec2(3,26));gl_FragColor=vec4(a,b,c,d);}` }), this.noise);
    this.lutM = new THREE.ShaderMaterial({ uniforms: { s: { value: this.sun }, m: { value: new V3() }, mie: { value: 3 }, I: { value: 20 }, night: { value: 0 }, grd: { value: new V3() }, bank: { value: .5 } }, vertexShader: DIRV, depthTest: false, depthWrite: false,
      fragmentShader: `precision highp float;varying vec2 vUv;uniform vec3 s,m,grd;uniform float I,night,bank;${ATM}
      void main(){float a=(vUv.x-.5)*6.2831853,v=vUv.y*2.-1.;float e=sign(v)*v*v*1.5707963;vec3 d=vec3(cos(e)*cos(a),sin(e),cos(e)*sin(a));vec3 dd=normalize(vec3(d.x,max(d.y,.0015),d.z));
       vec3 c=atmos(dd,s)*I;c+=vec3(.0022,.0033,.0062)*night*(1.+.9*exp(-dd.y*5.))+vec3(.012,.0066,.0028)*night*exp(-dd.y*9.)*.55;c+=atmos(dd,m)*I*.0016*night;
       if(d.y<0.){float k=smoothstep(0.,-.12,d.y);c=mix(c,grd,k);}gl_FragColor=vec4(max(c,0.),1.);}` });
    this.dome = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { ...G, nz: { value: this.noise.texture }, sc: { value: new V3() }, amb: { value: new V3() }, moon: { value: new V3(0, 1, 0) }, night: { value: 0 }, cover: { value: .3 }, bank: { value: .5 }, disc: { value: 1 }, north: { value: 8 * DEG } },
      vertexShader: 'varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*vec4(mat3(modelViewMatrix)*position,1.);gl_Position=p.xyww;}',
      fragmentShader: `precision highp float;varying vec3 vD;uniform sampler2D skyT,nz;uniform vec3 uSunDir,sc,amb,moon;uniform float uTime,night,cover,bank,disc;
      vec3 lut(vec3 d){float e=asin(clamp(d.y,-1.,1.));return textureLod(skyT,vec2(atan(d.z,d.x)*.15915494+.5,.5+.5*sign(e)*sqrt(abs(e)*.63661977)),0.).rgb;}
      float cum(vec2 p){vec4 a=texture2D(nz,p*.00009),b=texture2D(nz,p*.00031+.3);float n=a.r*.62+a.b*.30+b.g*.24-b.b*.10;return smoothstep(1.02-cover*.62,1.26-cover*.40,n+.24);}
      float cir(vec2 p){vec2 k=(textureLod(nz,p*.0000052,3.).rg-.5)*15000.;vec2 q=p+k;vec4 a=texture2D(nz,vec2(q.x*.000028+q.y*.000012,q.y*.000052-q.x*.000006)+.2),b=texture2D(nz,q*.00013),c=texture2D(nz,p*.0000062+.6);return smoothstep(.40,.98,a.a*.46+a.r*.50+b.g*.20-.10)*smoothstep(.36,.62,c.r);}
      float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
      void main(){vec3 d=normalize(vD);vec3 c=lut(d);float mu=dot(d,uSunDir);
       if(night>.01&&d.y>0.){vec3 q=d*210.;vec3 i=floor(q),f=fract(q)-.5;float r=h3(i);float tw=.75+.25*sin(uTime*(2.+5.*r)+r*90.);float st=step(.9905,r)*smoothstep(.42,.05,length(f))*(.3+1.7*pow(h3(i+7.),4.));c+=mix(vec3(.75,.85,1.),vec3(1.,.86,.68),h3(i+3.))*st*tw*night*.05*smoothstep(0.,.18,d.y);
        float mm=dot(d,moon);float dsc=smoothstep(.99994,.99997,mm);vec2 mp=vec2(dot(d,normalize(cross(moon,vec3(0,1,0)))),d.y-moon.y)*150.;float cr=.72+.28*texture2D(nz,mp*.35+.5).r;c+=vec3(1.,.95,.84)*(dsc*.62*cr+.0045*pow(max(mm,0.),900.)+.0016*pow(max(mm,0.),60.))*night;}
       c+=sc*disc*(smoothstep(.999955,.99998,mu)*60.+.35*pow(max(mu,0.),1800.));
       if(d.y>.012){vec2 w=vec2(uTime*5.,uTime*1.6);float t1=1500./(d.y+.035);vec2 p=d.xz*t1+w;float k=cum(p);vec2 sd=uSunDir.xz/max(uSunDir.y,.18)*230.;float o=cum(p+sd*.5)*.6+cum(p+sd)*.4;float lit=exp(-o*1.9)*(.72+.28*(1.-k))+.55*pow(max(mu,0.),10.)*(1.-k);
        float hz=smoothstep(.012,.16,d.y);vec3 cc=sc*.115*lit+amb*(.62+.28*(1.-k));c=mix(c,mix(lut(vec3(d.x,.03,d.z)),cc,hz),k*hz*.94);
        float t2=5200./(d.y+.05);float ci=cir(d.xz*t2+w*2.)*smoothstep(.03,.3,d.y)*.42;c=mix(c,sc*(.075+.10*pow(max(mu,0.),6.))+amb*.75,ci*(1.-k)*.8);}
       // the summer fog lying off the Golden Gate, to the west
       vec2 az=normalize(d.xz);float we=smoothstep(.15,.95,dot(az,vec2(-.985,.17)));float top=.020+.055*bank*we*(.7+.5*texture2D(nz,vec2(atan(d.z,d.x)*.6,.2)+uTime*.0004).r);float fk=smoothstep(top,top*.45,d.y)*step(-.02,d.y)*we*bank;c=mix(c,sc*.085*(.75+.25*max(0.,mu))+amb*.95,fk*.85);
       gl_FragColor=vec4(c,1.);}` }));
    this.dome.frustumCulled = false; this.dome.renderOrder = -10; scene.add(this.dome);
    this.env = new THREE.Scene(); this.envDome = new THREE.Mesh(this.dome.geometry, this.dome.material); this.envDome.frustumCulled = false; this.env.add(this.envDome); this.pm = new THREE.PMREMGenerator(renderer); this.pm.compileEquirectangularShader?.();
  }
  pass(m, rt) { const o = this.r.getRenderTarget(); this.q.material = m; this.r.setRenderTarget(rt); this.r.render(this.qs, this.cam); this.r.setRenderTarget(o); }
  static sunAt(h, day = SUMMER) { const dec = day * DEG, lat = 37.84 * DEG, H = (h - 12.22) * 15 * DEG; const e = Math.asin(Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos(H)); const az = Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(lat) - Math.tan(dec) * Math.cos(lat)) + Math.PI; const a = az + 8 * DEG; return new V3(Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)); }
  /** Direct sunlight colour through the air (same model as the shader, on the CPU). */
  trans(s) { const RE = 6360e3, RA = 6460e3, o = [0, RE + 60, 0]; const b = o[1] * s.y, t = -b + Math.sqrt(b * b - (o[1] * o[1] - RA * RA)); let r = 0, m = 0, z = 0; const n = 24; for (let i = 0; i < n; i++) { const d = t * (i + .5) / n, x = s.x * d, y = o[1] + s.y * d, w = s.z * d, h = Math.max(0, Math.sqrt(x * x + y * y + w * w) - RE); r += Math.exp(-h / 8000) * t / n; m += Math.exp(-h / 1200) * t / n; z += Math.max(0, 1 - Math.abs(h - 25000) / 15000) * t / n; } return [[5.8e-6, .65e-6], [13.56e-6, 1.881e-6], [33.1e-6, .085e-6]].map(([R, O]) => Math.exp(-(R * r + 4.4e-6 * this.mie * 1.1 * m + O * z))); }
  update(hour, sun, scene, force) {
    if (this.dec !== this.was || this.haze !== this.veil) force = true; if (!force && Math.abs(hour - this.hour) < .0008) return false; this.hour = hour; this.was = this.dec; this.veil = this.haze;
    const s = Sky.sunAt(hour, this.dec); this.sun.copy(s); const e = Math.asin(s.y) / DEG, night = 1 - smooth(-11, -1.5, e); this.night = night; this.elev = e;
    const up = smooth(-1.2, 1.6, e), T = this.trans(new V3(s.x, Math.max(s.y, .004), s.z).normalize());
    const mh = hour < 12 ? hour + 24 : hour, moon = Sky.sunAt(12.2).set(Math.sin((mh - 22.5) * .2 + 2.6), .55 - Math.abs(mh - 23.5) * .035, -Math.cos((mh - 22.5) * .2 + 2.6)).normalize(); this.moon = moon;
    const day = up > 0; const lightDir = e > -1.2 ? new V3(s.x, Math.max(s.y, .035), s.z).normalize() : moon; sun.dir.copy(lightDir); G.uSunDir.value.copy(s);
    if (e > -1.2) sun.set(new THREE.Color(T[0], T[1], T[2]), this.I * up * (1 - this.haze)); else sun.set(new THREE.Color(.55, .68, 1), .045 * smooth(-1.2, -7, e));
    const k = this.I * up * Math.max(0, s.y) / Math.PI, u = this.lutM.uniforms; u.m.value.copy(moon); u.mie.value = this.mie; u.I.value = this.I; u.night.value = night; u.bank.value = this.fogBank;
    const skyI = lerp(.012, 1, smooth(-7, 25, e)) * .55; u.grd.value.set((T[0] * k + skyI * .75) * .30, (T[1] * k + skyI * .9) * .26, (T[2] * k + skyI * 1.1) * .19); this.pass(this.lutM, this.lut);
    const d = this.dome.material.uniforms, low = smooth(-7, 2, e); d.sc.value.set(T[0], T[1], T[2]).multiplyScalar(this.I * lerp(.35 * low, 1, up)).add(new V3(.05, .06, .09).multiplyScalar(night)); const am = lerp(.010, 1.25, smooth(-9, 32, e)); d.amb.value.set(.62 * am, .78 * am, 1.0 * am); d.moon.value.copy(moon); d.night.value = night; d.cover.value = lerp(this.cover, 1.1, this.haze); d.bank.value = this.fogBank;
    this.color.setRGB(...T); this.lux = this.I * up;
    if (!force && Math.abs(hour - (this.envHour ?? -9)) < .05) return true; this.envHour = hour; d.disc.value = 0; const old = this.envRT; this.envRT = this.pm.fromScene(this.env, 0, .1, 10); d.disc.value = 1; scene.environment = this.envRT.texture; old?.dispose(); return true;
  }
}
