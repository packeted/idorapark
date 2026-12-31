// Shading shared by everything: one sun with four shadow cascades, a 3D volume of lamp light,
// a few moving lamps, haze coloured by the sky, and one "uber" material for all built things.
import * as THREE from './three.js';
import { L, SIZE, LAYERS, NOISE } from './tex.js';
import { LOTGL } from './world.js';
const V3 = THREE.Vector3, V4 = THREE.Vector4;
export const CASC = 4, MOVING = 8; /* six for the cars, two for the volcano */
/** Uniforms every material shares by reference. */
export const G = {
  uTime: { value: 0 }, uWind: { value: new V4(.8, .35, 1, 0) }, uNight: { value: 0 }, uLamp: { value: 0 }, uWet: { value: 0 },
  uRes: { value: new THREE.Vector2(1600, 900) }, uSunDir: { value: new V3(0, 1, 0) }, uTerr: { value: new Float32Array(10) }, uFix: { value: null }, uFixR: { value: new V4() },
  skyT: { value: null }, fogP: { value: new V4(1.2e-4, .004, 0, 1) },
  csmM: { value: [0, 1, 2, 3].map(() => new THREE.Matrix4()) }, csmI: { value: [0, 1, 2, 3].map(() => new V4()) },
  csmT0: { value: null }, csmT1: { value: null }, csmT2: { value: null }, csmT3: { value: null },
  tA: { value: null }, tB: { value: null }, uSize: { value: new Float32Array(SIZE) },
  lvP: { value: null }, lvPa: { value: new V3() }, lvPb: { value: new V3(1, 1, 1) }, lvT: { value: null }, lvTa: { value: new V3() }, lvTb: { value: new V3(1, 1, 1) },
  mlP: { value: Array.from({ length: MOVING }, () => new V4(0, -999, 0, 1)) }, mlD: { value: Array.from({ length: MOVING }, () => new V4(0, -1, 0, -1)) }, mlC: { value: Array.from({ length: MOVING }, () => new V3()) },
};

const C = THREE.ShaderChunk;
/** The ground's height, the same as World.terr() inside the survey. */
export const TERR = /* glsl */`uniform float uTerr[10]; uniform highp sampler2D uFix; uniform vec4 uFixR;
${LOTGL}float terr(vec2 p){float e=lot(p)+textureLod(uFix,(p-uFixR.xy)*uFixR.zw,0.).r;p/=500.;return e+uTerr[0]+uTerr[1]*p.x+uTerr[2]*p.y+uTerr[3]*p.x*p.x+uTerr[4]*p.x*p.y+uTerr[5]*p.y*p.y+uTerr[6]*p.x*p.x*p.x+uTerr[7]*p.x*p.x*p.y+uTerr[8]*p.x*p.y*p.y+uTerr[9]*p.y*p.y*p.y;}
`;
// ---- haze: everything far away takes the colour of the sky behind it --------------------------
C.fog_pars_vertex = `#ifdef USE_FOG
varying vec3 vWPos;
#endif`;
C.fog_vertex = `#ifdef USE_FOG
{ vec4 w_=vec4(transformed,1.);
#ifdef USE_INSTANCING
 w_=instanceMatrix*w_;
#endif
 vWPos=(modelMatrix*w_).xyz; }
#ifdef GROUNDED
 vHg=vWPos.y-terr(vWPos.xz)+lot(vWPos.xz);
#endif
#endif`;
C.fog_pars_fragment = `#ifdef USE_FOG
varying vec3 vWPos; uniform sampler2D skyT; uniform vec4 fogP; uniform float uNight; uniform float uTime;
vec3 skyLut(vec3 d){float e=asin(clamp(d.y,-1.,1.));return textureLod(skyT,vec2(atan(d.z,d.x)*.15915494+.5,.5+.5*sign(e)*sqrt(abs(e)*.63661977)),0.).rgb;}
vec3 haze(vec3 c){vec3 v=vWPos-cameraPosition;float d=length(v);v/=d;float k=1.-exp(-d*fogP.x-pow(d*fogP.z,2.));return mix(c,skyLut(normalize(vec3(v.x,max(v.y,.015),v.z))),min(k,fogP.w));}
#endif`;
C.fog_fragment = `#ifdef USE_FOG
gl_FragColor.rgb=haze(gl_FragColor.rgb);
#endif`;
// ---- sun shadows ------------------------------------------------------------------------------
/** Does the graphics chip compare depths properly? Some answer "in shade" to everything (Apple's iPhone simulator does). Asked once, of a tiny texture; if the answer is wrong the shader compares by itself. */
export const COMPARES = (() => {
  try {
    const g = document.createElement('canvas').getContext('webgl2'), p = g.createProgram(), px = new Uint8Array(4); for (const [t, s] of [[g.VERTEX_SHADER, 'void main(){gl_Position=vec4(vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.,0.,1.);}'], [g.FRAGMENT_SHADER, 'precision highp float;precision highp sampler2DShadow;uniform sampler2DShadow t;out vec4 o;void main(){o=vec4(texture(t,vec3(.5,.5,.3)),texture(t,vec3(.5,.5,.7)),0.,1.);}']]) { const x = g.createShader(t); g.shaderSource(x, '#version 300 es\n' + s); g.compileShader(x); g.attachShader(p, x); }
    g.linkProgram(p); g.useProgram(p); g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.texStorage2D(g.TEXTURE_2D, 1, g.DEPTH_COMPONENT24, 4, 4); for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_COMPARE_MODE, g.COMPARE_REF_TO_TEXTURE], [g.TEXTURE_COMPARE_FUNC, g.LEQUAL]]) g.texParameteri(g.TEXTURE_2D, k, v);
    const f = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, f); g.framebufferTexture2D(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.TEXTURE_2D, g.getParameter(g.TEXTURE_BINDING_2D), 0); g.clearDepth(.5); g.clear(g.DEPTH_BUFFER_BIT); g.bindFramebuffer(g.FRAMEBUFFER, null);
    g.drawArrays(g.TRIANGLES, 0, 3); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); g.getExtension('WEBGL_lose_context')?.loseContext(); return px[3] !== 255 || (px[0] > 200 && px[1] < 50);
  } catch { return true; }
})();
const SHADE = COMPARES ? 'sampler2DShadow' : 'sampler2D';
const shadeMap = (size) => { const rt = new THREE.WebGLRenderTarget(size, size, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, generateMipmaps: false }), d = rt.depthTexture = new THREE.DepthTexture(size, size, THREE.UnsignedIntType); d.compareFunction = COMPARES ? THREE.LessEqualCompare : null; d.minFilter = d.magFilter = COMPARES ? THREE.LinearFilter : THREE.NearestFilter; return rt; };
C.shadowmap_pars_vertex = ''; C.shadowmap_vertex = '';
C.shadowmap_pars_fragment = `
#if defined(USE_SHADOWMAP) && defined(USE_FOG)
precision highp ${SHADE};
uniform ${SHADE} csmT0; uniform ${SHADE} csmT1; uniform ${SHADE} csmT2; uniform ${SHADE} csmT3; uniform mat4 csmM[4]; uniform vec4 csmI[4];
${COMPARES ? `float pcf(sampler2DShadow t,vec3 c,float px){float s=4.*texture(t,c);
 s+=2.*(texture(t,vec3(c.x+px,c.y,c.z))+texture(t,vec3(c.x-px,c.y,c.z))+texture(t,vec3(c.x,c.y+px,c.z))+texture(t,vec3(c.x,c.y-px,c.z)));
 s+=texture(t,vec3(c.x+px,c.y+px,c.z))+texture(t,vec3(c.x-px,c.y+px,c.z))+texture(t,vec3(c.x+px,c.y-px,c.z))+texture(t,vec3(c.x-px,c.y-px,c.z));return s*.0625;}` : `float pcf(sampler2D t,vec3 c,float px){float s=0.,n=float(textureSize(t,0).x);vec2 p=c.xy*n-.5,i=floor(p),f=p-i;
 for(int y=-1;y<3;y++)for(int x=-1;x<3;x++){vec2 w=vec2(x<0?1.-f.x:x>1?f.x:1.,y<0?1.-f.y:y>1?f.y:1.);s+=w.x*w.y*step(c.z,textureLod(t,(i+vec2(x,y)+.5)/n,0.).r);}return s/9.;}`}
vec3 csmAt(int i,vec3 p,vec3 n){vec3 c=(csmM[i]*vec4(p+n*csmI[i].y*1.7,1.)).xyz;c.z-=csmI[i].z;return c;}
float csmTap(int i,vec3 c){float r=csmI[i].x*csmI[i].w;return i==0?pcf(csmT0,c,r):i==1?pcf(csmT1,c,r):i==2?pcf(csmT2,c,r):pcf(csmT3,c,r);}
float sunShadow(vec3 p,vec3 n){for(int i=0;i<4;i++){vec3 c=csmAt(i,p,n);vec2 e=abs(c.xy-.5);float m=max(e.x,e.y);if(m<.49&&c.z<1.){float s=csmTap(i,c);float b=smoothstep(.42,.49,m);if(b>0.&&i<3){vec3 d=csmAt(i+1,p,n);s=mix(s,csmTap(i+1,d),b);}else if(b>0.)s=mix(s,1.,b);return s;}}return 1.;}
#endif`;
// all directional lights are cascades of the same sun: light once
const lf = C.lights_fragment_begin, a = lf.indexOf('#if ( NUM_DIR_LIGHTS > 0 )'), b = lf.indexOf('#if ( NUM_RECT_AREA_LIGHTS');
C.lights_fragment_begin = lf.slice(0, a) + `
vec3 sunE=vec3(0.),sunL=vec3(0.,1.,0.);
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
 getDirectionalLightInfo( directionalLights[0], directLight );
 #if defined( USE_SHADOWMAP ) && defined( USE_FOG )
 if(receiveShadow){ float sh_=dot(geometryNormal,directLight.direction)>-.25?sunShadow(vWPos,inverseTransformDirection(geometryNormal,viewMatrix)):SHADE_BACK; directLight.color*=sh_; }
 #endif
 sunE=directLight.color; sunL=directLight.direction;
 RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
` + lf.slice(b);
C.lights_fragment_maps = C.lights_fragment_maps.replace('#if defined( RE_IndirectDiffuse )', `
#if defined( USE_FOG ) && defined( RE_IndirectDiffuse )
 if(uNight>.001){ vec3 wn_=inverseTransformDirection(geometryNormal,viewMatrix); irradiance+=lampLight(vWPos,wn_)*uNight; moving(vWPos,wn_,irradiance); }
#endif
#if defined( RE_IndirectDiffuse )`);
export const LAMPS = /* glsl */`
#ifndef SHADE_BACK
#define SHADE_BACK 0.
#endif
precision highp sampler3D; uniform sampler3D lvP; uniform sampler3D lvT; uniform vec3 lvPa,lvPb,lvTa,lvTb; uniform vec4 mlP[${MOVING}]; uniform vec4 mlD[${MOVING}]; uniform vec3 mlC[${MOVING}];
vec3 lvS(sampler3D t,vec3 c,vec3 n,vec3 vx){vec4 o=texture(t,c);vec3 w=vec3(.2126,.7152,.0722);float l=dot(o.rgb,w);if(l<1e-5)return o.rgb;vec3 g=vec3(dot(texture(t,c+vec3(vx.x,0,0)).rgb,w),dot(texture(t,c+vec3(0,vx.y,0)).rgb,w),dot(texture(t,c+vec3(0,0,vx.z)).rgb,w))-l;g/=vx;float gl=length(g);float k=clamp(gl*.05/l,0.,1.),f=.38+.95*dot(n,g/max(gl,1e-6));return o.rgb*mix(1.,.04+.5*(f+sqrt(f*f+.14)),max(k,.35));}
vec3 lampLight(vec3 p,vec3 n){vec3 q=p+n*.35;vec3 c=(q-lvPa)*lvPb;vec3 e=abs(c-.5);float m=max(e.x,max(e.y,e.z));if(m<.499)return lvS(lvP,c,n,vec3(1./132.,1./22.,1./120.));c=(q-lvTa)*lvTb;e=abs(c-.5);m=max(e.x,max(e.y,e.z));if(m<.499)return lvS(lvT,c,n,1./vec3(textureSize(lvT,0)));return vec3(0.);}
void moving(vec3 p,vec3 n,inout vec3 irr){for(int i=0;i<${MOVING};i++){vec3 c=mlC[i];if(c.r<=0.)continue;vec3 v=mlP[i].xyz-p;float d2=dot(v,v),r=mlP[i].w;if(d2>r*r||(mlD[i].w<-1.5&&p.y>mlD[i].y))continue;float d=sqrt(d2);v/=d;float a=1./(d2+.25);float w=1.-d2/(r*r);a*=w*w;if(mlD[i].w>-.99)a*=smoothstep(mlD[i].w,mix(mlD[i].w,1.,.55),dot(-v,mlD[i].xyz));irr+=c*a*max(0.,dot(n,v)*.8+.2);}}
`;

/** Hand the ground's shape to the shaders: the smooth surface as ten numbers, what departs from it as a small picture of heights. */
export function setTerrain(W) {
  const F = W.fix, t = new THREE.DataTexture(Uint16Array.from(F.h, v => THREE.DataUtils.toHalfFloat(v)), F.n, F.m, THREE.RedFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true;
  G.uTerr.value.set(W.coef); G.uFix.value = t; G.uFixR.value.set(F.at[0] - F.step / 2, F.at[1] - F.step / 2, 1 / (F.n * F.step), 1 / (F.m * F.step));
}
/** Hook a MeshStandardMaterial into the shared lighting. Extra GLSL goes in by name. */
export function lit(mat, key, o = {}) {
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, G, o.uniforms || {});
    let v = s.vertexShader, f = s.fragmentShader;
    v = v.replace('#include <common>', '#include <common>\n' + (o.vPars || ''));
    if (o.vNormal) v = v.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n' + o.vNormal);
    if (o.vBegin) v = v.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + o.vBegin);
    if (o.vEnd) v = v.replace('#include <fog_vertex>', '#include <fog_vertex>\n' + o.vEnd);
    f = f.replace('#include <lights_physical_pars_fragment>', '#include <lights_physical_pars_fragment>\n' + (o.back !== undefined ? `#define SHADE_BACK ${o.back.toFixed(2)}\n` : '') + LAMPS);
    f = f.replace('#include <normal_pars_fragment>', '#include <normal_pars_fragment>\n' + (o.fPars || ''));
    if (o.fMap) f = f.replace('#include <map_fragment>', o.fMap);
    if (o.fRough) f = f.replace('#include <roughnessmap_fragment>', o.fRough).replace('#include <metalnessmap_fragment>', '');
    if (o.fNormal) f = f.replace('#include <normal_fragment_maps>', o.fNormal);
    if (o.fEmis) f = f.replace('#include <emissivemap_fragment>', o.fEmis);
    if (o.fPhys) f = f.replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n' + o.fPhys);
    if (o.fAO) f = f.replace('#include <aomap_fragment>', o.fAO);
    s.vertexShader = v; s.fragmentShader = f;
  };
  mat.customProgramCacheKey = () => 'idora-' + key; mat.fog = true; return mat;
}

const TBN = /* glsl */`
mat3 tbn(vec3 eye,vec3 n,vec2 uv){vec3 q0=dFdx(eye),q1=dFdy(eye);vec2 s0=dFdx(uv),s1=dFdy(uv);vec3 a=cross(q1,n),b=cross(n,q0);vec3 T=a*s0.x+b*s1.x,B=a*s0.y+b*s1.y;float d=max(dot(T,T),dot(B,B));float k=d==0.?0.:inversesqrt(d);return mat3(T*k,B*k,n);}
float nz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
#define H_(q) fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453)
 return mix(mix(H_(i),H_(i+vec2(1,0)),f.x),mix(H_(i+vec2(0,1)),H_(i+vec2(1,1)),f.x),f.y);}
`;
/** The one material nearly everything built is drawn with. Attributes: aC tint + ao, aL layer, glow, seed, gloss. */
export function uberMaterial(o = {}) {
  const m = new THREE.MeshStandardMaterial({ side: o.side ?? THREE.FrontSide }); m.shadowSide = THREE.DoubleSide;
  return lit(m, 'uber' + (o.side ?? 0) + (o.key || ''), {
    vPars: `#define GROUNDED
attribute vec4 aC; attribute vec4 aL; attribute vec2 aU; varying vec4 vC; flat varying vec4 vL; varying vec2 vU; varying float vHg; ${TERR}${o.vPars || ''}`,
    vBegin: `vC=vec4(pow(aC.rgb,vec3(2.2)),aC.a); vL=aL; vU=aU;
#ifdef USE_INSTANCING_COLOR
 vC.rgb*=instanceColor;
#endif
${o.vBegin || ''}`, vNormal: o.vNormal,
    fPars: `precision highp sampler2DArray; uniform sampler2DArray tA; uniform sampler2DArray tB; varying vec4 vC; flat varying vec4 vL; varying vec2 vU; varying float vHg; uniform float uLamp; ${LOTGL}${TBN}${o.fPars || ''}`,
    fMap: /* glsl */`
 float K=floor(vL.x+.5); vec2 uvT=vU; vec4 ta=texture(tA,vec3(uvT,K)), tb=texture(tB,vec3(uvT,K));
 if(K==${L.LATTICE}.&&ta.a<.5) discard;
 vec3 grN=vec3(0.); if(K==${L.CRAG}.){ /* where the photographer of 1912 saw the rock edge-on his picture gives way to plain plaster; within a few steps, creases and grain, laid on from three sides */
  vec3 vn=normalize(vNormal),wt=(vec4(vn,0.)*viewMatrix).xyz,p=vWPos; wt*=wt; wt*=wt; wt/=wt.x+wt.y+wt.z; float nr=1.-smoothstep(5.,26.,length(vViewPosition)),own=vL.z>200.?smoothstep(.30,.64,abs(dot(vn,normalize((viewMatrix*vec4(-108.81,5.93,-215.74,1.)).xyz+vViewPosition)))):1.;
  tb.xy=mix(vec2(.5),tb.xy,own); ta.rgb=mix(vec3(.72+.26*(nz(p.xz*1.3+p.y*.7)*.6+nz(p.zx*3.1+p.y*2.3)*.4)),ta.rgb,own);
  if(nr>0.){ vec2 x=p.zy*.51,y=p.xz*.51,z=p.xy*.51; float g=texture(tA,vec3(x,${L.ROCK}.)).g*wt.x+texture(tA,vec3(y,${L.ROCK}.)).g*wt.y+texture(tA,vec3(z,${L.ROCK}.)).g*wt.z; ta.rgb*=mix(1.,mix(.74,1.20,clamp(g*1.9-.45,0.,1.)),nr);
   #define GR_(q) ((texture(tB,vec3(q,${L.ROCK}.)).xy-.5)*1.1+(texture(tB,vec3(q*2.6,${L.STUCCO}.)).xy-.5)*2.6)
   vec2 a=GR_(x)*wt.x,b=GR_(y)*wt.y,c=GR_(z)*wt.z; grN=vec3(b.x+c.x,a.y+c.y,a.x+b.y)*nr; } }
 bool isWin=K==${L.WINDOW}., isBulb=K==${L.BULB}.; float seed=vL.z/255.;
 vec3 alb=pow(ta.rgb,vec3(2.2)); alb*=mix(vec3(1.),vC.rgb,K==${L.TILE}.?1.:ta.a);
 float mv=nz(vWPos.xz*.31+vWPos.y*.37)*.6+nz(vWPos.zx*1.7+vWPos.y*1.3)*.4; alb*=.91+.18*mv;
 float hg=vHg-lot(vWPos.xz); /* height above the ground: worked out at the corners, but for the one lot that is built up */ alb*=mix(vec3(1.),vec3(.80,.74,.66),.55*exp(-max(hg,0.)*2.6)*step(-.5,hg));
 if(K==${L.CORR}.){ float ru=smoothstep(.60,.90,nz(vU*vec2(1.7,.55)+seed*50.)*.62+nz(vU*vec2(7.,1.9))*.38); alb=mix(alb*(.90+.2*nz(vU*vec2(1.25,.36)+3.)),vec3(.17,.085,.045)*(.6+.8*nz(vU*27.)),ru*.55); }
 if(K==${L.BRICK}.){ vec2 bq=vec2(vU.x*4.,vU.y*12.); bq.x+=mod(floor(bq.y),2.)*.5; float bh=fract(sin(dot(floor(bq),vec2(12.9898,78.233)))*43758.5453); float pb=step(250.,vL.w); alb=mix(alb*mix(.80,1.14,bh)*mix(vec3(1.),vec3(.66,.58,.58),step(.94,bh)),vC.rgb*(.72+.14*bh+.62*dot(alb,vec3(.6))/max(dot(vC.rgb,vec3(.6)),.01)),pb); }
 float gloss=K==${L.BRICK}.?1.:vL.w/128.;
 vec3 winE=vec3(0.);
 if(isWin&&vL.w>250.){ // a shade drawn to the small panes and a pair of lace curtains below, as the photograph of 5965 Shattuck shows
  vec2 w=vU,q=vec2(w.x*2.07,w.y*3.96); float s=seed*6.283,pale=step(254.5,vL.w),up=step(mix(.605,.625,pale),w.y),e=w.x-.41-.13*fract(seed*5.3)-.007*sin(q.y*2.6+s),d=(abs(e)-.004-.045*fract(seed*9.1)*max(0.,1.-w.y/.6))*2.07,b=min(d,q.y+.02);
  float am=mix(.95,.18,smoothstep(.12,.42,abs(e)+.14*sin(s*7.+step(0.,e)*2.))),f=.5+.5*sin(w.x*64.+s*3.+5.*nz(vec2(w.x*5.+seed*30.,q.y*.30))),f2=.5+.5*sin(w.x*137.+s*5.+4.*nz(vec2(w.x*7.+9.,q.y*.45)));
  float tone=mix(.66,.28+.74*f*f+.16*f2,am)*(.90+.16*nz(q*vec2(26.,30.))),run=d<q.y+.02?q.y:q.x,hole=1.-smoothstep(.16,.52,length(vec2(fract(run/.105+.3*nz(q*3.+s))-.5,(b-.095)/.125)));
  tone=mix(tone,.98,max(smoothstep(.0,.008,b)*(1.-smoothstep(.022,.034,b)),smoothstep(.160,.170,b)*(1.-smoothstep(.188,.200,b)))); vec3 cloth=vC.rgb*vec3(1.,.95,.86)*tone*mix(1.,.80,am); float on=smoothstep(.0,.010,d)*(1.-.62*hole)*mix(.42,1.,pale);
  alb=mix(mix(vec3(.030,.023,.017),cloth*.35,on),vC.rgb*mix(vec3(.26,.21,.15),vec3(.51+.05*w.y),pale)*(1.-.35*smoothstep(.645,.625,w.y)*pale)*(1.-pale*(.20*smoothstep(.93,1.,w.y)+.14*smoothstep(.07,0.,w.x))),up);
  winE=mix(mix(vec3(.55,.30,.12)*.8,cloth*vec3(1.,.64,.33)*.62,on),vec3(.80,.52,.25)*mix(.22,.85,pale),up)*step(1.-vL.y/255.,fract(seed*11.7+.13)); }
 else if(isWin){ vec2 w=vU; float side=abs(w.x-.5)*2.; float fold=.72+.28*sin(w.x*62.+seed*40.); float open=mix(.35,.8,fract(seed*7.3));
  float cur=smoothstep(open-.05,open+.05,side+.10*sin(w.y*5.+seed*9.)); float shade=step(1.-mix(.12,.62,fract(seed*3.7)),w.y);
  vec3 room=mix(vec3(.018,.015,.013),vec3(.05,.042,.034),(1.-w.y)*.6); vec3 cloth=vC.rgb*fold; alb=mix(room,cloth*.55,cur*.85); alb=mix(alb,mix(vec3(.62,.55,.40),vec3(.30,.36,.26),step(.6,fract(seed*5.1)))*.6,shade);
  winE=mix(vec3(.55,.30,.12)*(.55+.6*w.y),cloth*vec3(1.,.62,.30)*.55,cur*.75); winE=mix(winE,vec3(.70,.42,.18)*.8,shade)*step(1.-vL.y/255.,fract(seed*11.7+.13)); }
 diffuseColor.rgb=alb; ${o.fEnd || ''}`,
    fRough: `float roughnessFactor=clamp(tb.z/max(gloss,.05),.06,1.); float metalnessFactor=tb.w*clamp(gloss*2.-1.,0.,1.); /* painted or weathered sheet, gloss below 128, hardly mirrors the sky */ if(isWin){roughnessFactor=.07;metalnessFactor=0.;}`,
    fNormal: `if(!isWin&&!isBulb){ vec2 nn=tb.xy*2.-1.; vec3 mapN=vec3(nn,sqrt(max(0.,1.-dot(nn,nn)))); normal=normalize(tbn(-vViewPosition,normal,vU)*mapN+(viewMatrix*vec4(grN,0.)).xyz); }
 else if(isWin){ vec2 q=vWPos.xz*1.3+vWPos.y*1.9; normal=normalize(normal+.018*vec3(nz(q)-.5,nz(q+9.)-.5,0.)); }`,
    fEmis: `if(isBulb) totalEmissiveRadiance+=vC.rgb*(vL.y/255.)*(.04+9.*uLamp); else if(isWin) totalEmissiveRadiance+=winE*uLamp*.62; else totalEmissiveRadiance+=alb*(vL.y/255.)*1.5*uLamp;`,
    fPhys: `if(isWin) material.specularColor=vec3(.09);`,
    fAO: `reflectedLight.indirectDiffuse*=vC.a; reflectedLight.indirectSpecular*=vC.a*mix(1.,.55,step(.5,roughnessFactor)); reflectedLight.directDiffuse*=mix(1.,vC.a,.35);`,
    ...o.extra });
}
/** Same surfaces seen through glass or cut from cloth: extra variants. */
export function glassMaterial(tint = 0xdfeee8, opacity = .22) { const m = new THREE.MeshStandardMaterial({ color: tint, transparent: true, opacity, roughness: .04, metalness: 0, depthWrite: false, side: THREE.DoubleSide }); return lit(m, 'glass', { fPhys: 'material.specularColor=vec3(.10);' }); }

/** Water: still in a pool (uv in metres) or running down a chute. */
export function waterMaterial(o = {}) { const m = new THREE.MeshStandardMaterial({ color: o.color ?? 0x24382f, roughness: .05, metalness: 0 }); return lit(m, 'water' + (o.flow ? 1 : 0), { vPars: 'varying vec2 vW2;', vBegin: 'vW2=uv;', fPars: `varying vec2 vW2; ${TBN} float wh(vec2 p){ return ${o.flow ? 'nz(vec2(p.x*5.,p.y*1.6-uTime*5.))*.6+nz(vec2(p.x*11.,p.y*3.6-uTime*9.))*.4' : 'nz(p*1.1+uTime*vec2(.35,.22))*.55+nz(p*2.7-uTime*vec2(.31,.5))*.3+nz(p*6.3+uTime*vec2(.9,-.6))*.15'}; }`, fMap: o.flow ? 'float fo=smoothstep(.48,.80,wh(vW2)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.72,.78,.78),fo*.8);' : 'float fo=smoothstep(.80,.93,wh(vW2*1.6)); diffuseColor.rgb=mix(diffuseColor.rgb*(.8+.4*wh(vW2*.3)),vec3(.5,.56,.55),fo*.25);', fNormal: `{ float e=.04,h0=wh(vW2); vec2 gd=vec2(wh(vW2+vec2(e,0.))-h0,wh(vW2+vec2(0.,e))-h0)/e; normal=normalize(tbn(-vViewPosition,normal,vW2)*normalize(vec3(-gd*${o.flow ? '.10' : '.060'},1.))); }` }); }
/** Four shadow cascades around the camera. */
export class Sun {
  constructor(scene, size = 2048, radii = [13, 42, 140, 560]) {
    this.radii = radii; this.size = size; this.frame = 0; this.lights = []; this.dir = new V3(.3, .8, .2);
    for (let i = 0; i < CASC; i++) {
      const l = new THREE.DirectionalLight(0xffffff, 1); l.castShadow = true; const s = l.shadow; s.mapSize.set(size, size); s.autoUpdate = false; s.needsUpdate = true;
      const d = (s.map = shadeMap(size)).depthTexture;
      const r = radii[i], c = s.camera; c.left = c.bottom = -r; c.right = c.top = r; c.near = 1; c.far = i < 2 ? 420 : 1500; c.updateProjectionMatrix(); this['T' + i] = d; G['csmT' + i].value = d; G.csmM.value[i] = s.matrix;
      G.csmI.value[i].set(1 / size, 2 * r / size, (i < 2 ? .02 : .05) * (1 + i * .8) / (c.far - c.near), [1.15, 1.05, .9, .8][i]);
      scene.add(l, l.target); this.lights.push(l);
    }
  }
  /** Aim at the camera's surroundings; far cascades refresh less often. */
  update(cam, force) {
    const z = this.dir, x = new V3(0, 1, 0).cross(z).normalize(), y = z.clone().cross(x), f = new V3(); cam.getWorldDirection(f); this.frame++;
    for (let i = 0; i < CASC; i++) {
      const every = [1, this.lean ? 2 : 1, this.lean ? 6 : 3, this.slow || 12][i]; if (!force && (this.frame + i) % every) continue;
      const r = this.radii[i], l = this.lights[i], tx = 2 * r / this.size, c = cam.position.clone().addScaledVector(f, i === 3 ? 0 : r * .72); c.y = Math.min(c.y, 60); if (i === 3) { const { x: a, z: b } = cam.position, k = 1 - Math.min(.4, 330 / (Math.hypot(a, b) || 1)); c.set(a * k, 0, b * k); } /* leans toward the park, but never leaves the viewer behind */
      const u = Math.round(c.dot(x) / tx) * tx, v = Math.round(c.dot(y) / tx) * tx, w = c.dot(z); const p = x.clone().multiplyScalar(u).addScaledVector(y, v).addScaledVector(z, w);
      l.target.position.copy(p); l.position.copy(p).addScaledVector(z, i < 2 ? 210 : 750); l.target.updateMatrixWorld(); l.updateMatrixWorld(); l.shadow.needsUpdate = true;
    }
  }
  /** Change the shadow maps' size when the quality level changes. */
  resize(size) {
    if (size === this.size) return; this.size = size; for (let i = 0; i < CASC; i++) { const s = this.lights[i].shadow, r = this.radii[i], c = s.camera; s.map.dispose(); s.map.depthTexture.dispose(); s.mapSize.set(size, size);
      const d = (s.map = shadeMap(size)).depthTexture; s.needsUpdate = true; this['T' + i] = d; G['csmT' + i].value = d; G.csmI.value[i].x = 1 / size; G.csmI.value[i].y = 2 * r / size; }
  }
  set(color, intensity) { for (const l of this.lights) { l.color.copy(color); l.intensity = intensity; } }
}

/** Lamp light, gathered into a 3D texture once. lamps: [x,y,z,r,g,b,power] */
export function lightVolume(lamps, min, max, dims, reach, gain = 1) {
  const [nx, ny, nz] = dims, a = new Float32Array(nx * ny * nz * 4), s = [(max[0] - min[0]) / nx, (max[1] - min[1]) / ny, (max[2] - min[2]) / nz], soft = Math.max(s[0] * .55, .8) ** 2;
  for (const q of lamps) {
    const R = reach * Math.min(1.6, Math.sqrt(q[6])), i0 = Math.max(0, Math.floor((q[0] - R - min[0]) / s[0])), i1 = Math.min(nx - 1, Math.ceil((q[0] + R - min[0]) / s[0])), j0 = Math.max(0, Math.floor((q[1] - R - min[1]) / s[1])), j1 = Math.min(ny - 1, Math.ceil((q[1] + R - min[1]) / s[1])), k0 = Math.max(0, Math.floor((q[2] - R - min[2]) / s[2])), k1 = Math.min(nz - 1, Math.ceil((q[2] + R - min[2]) / s[2]));
    for (let k = k0; k <= k1; k++) for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const dx = min[0] + (i + .5) * s[0] - q[0], dy = min[1] + (j + .5) * s[1] - q[1], dz = min[2] + (k + .5) * s[2] - q[2], d2 = dx * dx + dy * dy + dz * dz; if (d2 > R * R) continue;
      const w = 1 - d2 / (R * R), e = gain * q[6] * w * w / (d2 + soft), o = (i + nx * (j + ny * k)) * 4; a[o] += e * q[3]; a[o + 1] += e * q[4]; a[o + 2] += e * q[5]; a[o + 3] += e;
    }
  }
  const h = new Uint16Array(a.length); for (let i = 0; i < a.length; i++) h[i] = THREE.DataUtils.toHalfFloat(Math.min(a[i], 6e4));
  const t = new THREE.Data3DTexture(h, nx, ny, nz); t.format = THREE.RGBAFormat; t.type = THREE.HalfFloatType; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true;
  return { tex: t, a: new V3(...min), b: new V3(1 / (max[0] - min[0]), 1 / (max[1] - min[1]), 1 / (max[2] - min[2])) };
}
export { L, SIZE };
