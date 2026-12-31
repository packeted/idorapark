// Ground: roadways, curbs, sidewalks, yards, the park floor, grass you can walk through, and the far hills and bay.
import * as THREE from './three.js';
import { G, lit, L, SIZE, TERR } from './mat.js';
import { RAISE, WALK, WIDE, NEAR, STREETS, LANES, SEA, far, toEN, lot, lotGrain, shelfAt } from './world.js';
import { LAT } from './suburb.js';
import { SHOPS, fronts } from './stores.js';
import { squares } from './geo.js';
import { clamp, lerp, smooth, RNG, polyArea, inPoly, segDist, polyDist, vnoise, hash2 } from './util.js';
export const TM = [NEAR[0], NEAR[1], NEAR[2] - NEAR[0], NEAR[3] - NEAR[1]], PM = [-280, -352, 330, 330];   // mask rectangles: x, z, width, depth
export class Mask {
  constructor(rect, size) { this.r = rect; this.s = size; const c = this.c = document.createElement('canvas'); c.width = c.height = size; const g = this.g = c.getContext('2d', { willReadFrequently: false }); g.fillStyle = '#000'; g.fillRect(0, 0, size, size); g.setTransform(size / rect[2], 0, 0, size / rect[3], -rect[0] * size / rect[2], -rect[1] * size / rect[3]); g.globalCompositeOperation = 'lighter'; g.lineJoin = g.lineCap = 'round'; }
  poly(p, col, erase) { const g = this.g; g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); this.op(col, erase); g.fill(); return this; }
  line(p, w, col, erase, closed) { const g = this.g; g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); if (closed) g.closePath(); this.op(col, erase); g.lineWidth = w; g.stroke(); return this; }
  disc(x, z, r, col, erase) { const g = this.g; g.beginPath(); g.arc(x, z, r, 0, 7); this.op(col, erase); g.fill(); return this; }
  op(col, erase) { const g = this.g; g.globalCompositeOperation = erase ? 'source-over' : 'lighter'; g.fillStyle = g.strokeStyle = col; }
  tex() { const t = new THREE.CanvasTexture(this.c); t.flipY = false; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4; t.colorSpace = THREE.NoColorSpace; return t; }
}
/** Where grass comes up, by the paint on the ground: x lawn, y single dry stalks, z grass to the waist. The check looks with it for blades that would come through a floor. */
export const GROWS = `uniform sampler2D mT; uniform sampler2D mP; uniform vec4 mTr; uniform vec4 mPr;
 float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);} float gnz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);} float gfb(vec2 p){return gnz(p)*.5+gnz(p*2.03+7.1)*.27+gnz(p*4.1+3.3)*.15+gnz(p*8.3)*.08;}
 vec3 grows(vec2 w0){ vec2 pt=(w0-mPr.xy)*mPr.zw,tt=(w0-mTr.xy)*mTr.zw; vec4 p4=vec4(0.); float lawn=0.,dry=0.,fld=0.,tall=0.;
       if(pt.x>0.&&pt.y>0.&&pt.x<1.&&pt.y<1.){p4=textureLod(mP,pt,0.);fld=step(.62,min(p4.r,p4.g));lawn=p4.r*(1.-p4.b)*(1.-smoothstep(.15,.4,min(p4.r,p4.g)));} vec4 t4=textureLod(mT,tt,0.); tall=step(.6,min(t4.r,t4.g)); lawn=max(lawn,t4.g*(1.-t4.b)*(1.-smoothstep(.15,.4,min(t4.r,t4.g))*step(t4.g*.72,t4.r))); dry=max(max(step(t4.r,.002),step(.0059,t4.g)*step(t4.r,.02))*step(p4.g+p4.r+p4.b,.01),fld)*step(lawn,.1)*step(t4.b,.3); if(dry>.5) dry=step(gfb(w0*.55)*.6+gfb(w0*.09+4.)*.5,fld>.5?.49:.59); /* not on the bare patches, which the ground paints with the same noise */
  return vec3(lawn,dry,tall); }`;
/** Offset outlines with round corners: one point list per distance, all the same length. */
export function rings(p, dists, seg = 5) {
  const n = p.length, out = dists.map(() => []), key = [];
  for (let i = 0; i < n; i++) {
    const a = p[(i + n - 1) % n], b = p[i], c = p[(i + 1) % n], l1 = Math.hypot(b[0] - a[0], b[1] - a[1]), l2 = Math.hypot(c[0] - b[0], c[1] - b[1]), n1 = [(b[1] - a[1]) / l1, -(b[0] - a[0]) / l1], n2 = [(c[1] - b[1]) / l2, -(c[0] - b[0]) / l2], cr = n1[0] * n2[1] - n1[1] * n2[0];
    if (cr > .06) { const a0 = Math.atan2(n1[1], n1[0]); let da = Math.atan2(n2[1], n2[0]) - a0; if (da < 0) da += Math.PI * 2; const k = Math.max(1, Math.round(seg * da / 1.57)); for (let j = 0; j <= k; j++) { const t = a0 + da * j / k; dists.forEach((d, q) => out[q].push([b[0] + Math.cos(t) * d, b[1] + Math.sin(t) * d])); key.push(j === k ? i : -1); } }
    else { let m = [n1[0] + n2[0], n1[1] + n2[1]]; const ml = Math.hypot(...m) || 1; m = [m[0] / ml, m[1] / ml]; const k = 1 / Math.max(.35, m[0] * n1[0] + m[1] * n1[1]); dists.forEach((d, q) => out[q].push([b[0] + m[0] * d * k, b[1] + m[1] * d * k])); key.push(i); }
  }
  return { r: out, key };
}
class GM { // plain mesh: position, kind + ring coordinates
  constructor() { this.p = []; this.a = []; this.i = []; this.nn = []; } get n() { return this.p.length / 3; }
  v(x, y, z, k, d, s, e = 0, nx = 0, ny = 1, nz = 0) { this.p.push(x, y, z); this.a.push(k, d, s, e); this.nn.push(nx, ny, nz); return this.p.length / 3 - 1; }
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nn, 3)); g.setAttribute('aG', new THREE.Float32BufferAttribute(this.a, 4)); g.setIndex(this.i); g.computeBoundingSphere(); return g; }
}
/** What is left of a convex piece outside a convex polygon. */
function without(t, poly) {
  const out = [], s = polyArea(poly) > 0 ? 1 : -1; let rest = t; for (let i = 0; i < poly.length && rest.length > 2; i++) { const a = poly[i], b = poly[(i + 1) % poly.length], side = (p) => s * ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])), o = [], r = []; rest.forEach((p, k) => { const q = rest[(k + 1) % rest.length], f = side(p), g = side(q); (f < 0 ? o : r).push(p); if ((f < 0) !== (g < 0)) { const u = f / (f - g), m = [lerp(p[0], q[0], u), lerp(p[1], q[1], u)]; o.push(m); r.push(m); } }); if (o.length > 2) out.push(o); rest = r; }
  return out;
}
/** Take a convex piece out of the ground, where something is sunk into it. */
function dig(m, poly) {
  const { p, a } = m, x0 = Math.min(...poly.map(q => q[0])), x1 = Math.max(...poly.map(q => q[0])), z0 = Math.min(...poly.map(q => q[1])), z1 = Math.max(...poly.map(q => q[1])), out = []; for (let i = 0; i < m.i.length; i += 3) {
    const T = [m.i[i], m.i[i + 1], m.i[i + 2]], P = T.map(k => [p[k * 3], p[k * 3 + 2]]), Y = T.map(k => p[k * 3 + 1]); if (Math.max(...P.map(q => q[0])) < x0 || Math.min(...P.map(q => q[0])) > x1 || Math.max(...P.map(q => q[1])) < z0 || Math.min(...P.map(q => q[1])) > z1) { out.push(...T); continue; }
    const [A, B, C] = P, D = (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]), y = (q) => { const u = ((q[0] - A[0]) * (C[1] - A[1]) - (q[1] - A[1]) * (C[0] - A[0])) / D, v = ((B[0] - A[0]) * (q[1] - A[1]) - (B[1] - A[1]) * (q[0] - A[0])) / D; return Y[0] + u * (Y[1] - Y[0]) + v * (Y[2] - Y[0]); }, k = T[0] * 4; if (Math.abs(D) < 1e-9) { out.push(...T); continue; } for (const s of without(P, poly)) { const n = s.map(q => m.v(q[0], y(q), q[1], a[k], a[k + 1], a[k + 2], a[k + 3])); for (let e = 2; e < n.length; e++) out.push(n[0], n[e - 1], n[e]); }
  } m.i = out;
}
/** Fill a polygon, split finely enough to follow the slope. */
function fill(m, poly, H, kind, e, maxLen = 24) {
  const pts = poly.map(q => q.slice()), hs = [], at = (i) => hs[i] ??= H(pts[i][0], pts[i][1]), T = THREE.ShapeUtils.triangulateShape(pts.map(q => new THREE.Vector2(q[0], q[1])), []); const mids = new Map(); let tris = T.map(t => t.slice()), go = true, guard = 0;
  const mp = (a, b) => { const k = a < b ? a * 65536 + b : b * 65536 + a; let i = mids.get(k); if (i !== undefined) return i; const A = pts[a], B = pts[b], l = Math.hypot(A[0] - B[0], A[1] - B[1]), M = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]; i = l > (kind >= 2 ? lotGrain(A, B, maxLen) : maxLen) || (l > 3 && Math.abs(H(M[0], M[1]) - (at(a) + at(b)) / 2) > .01) ? pts.push(M) - 1 : -1; /* too long, or the ground bends away from it by more than a centimetre: walks would sink in */ mids.set(k, i); return i; };
  while (go && guard++ < 13) { go = false; const o = []; for (const [a, b, c] of tris) { const x = mp(a, b), y = mp(b, c), z = mp(c, a); if (x < 0 && y < 0 && z < 0) { o.push([a, b, c]); continue; } go = true; if (x >= 0 && y >= 0 && z >= 0) o.push([a, x, z], [x, b, y], [z, y, c], [x, y, z]); else if (x >= 0 && y >= 0) o.push([x, b, y], [a, x, y], [a, y, c]); else if (y >= 0 && z >= 0) o.push([y, c, z], [a, b, y], [a, y, z]); else if (x >= 0 && z >= 0) o.push([a, x, z], [x, b, c], [x, c, z]); else if (x >= 0) o.push([a, x, c], [x, b, c]); else if (y >= 0) o.push([a, b, y], [a, y, c]); else o.push([a, b, z], [z, b, c]); } tris = o; }
  const b0 = m.n; pts.forEach((q, i) => m.v(q[0], at(i), q[1], kind, 0, 0, e)); for (const [a, b, c] of tris) { const A = pts[a], B = pts[b], C = pts[c], s = (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]); s > 0 ? m.i.push(b0 + a, b0 + c, b0 + b) : m.i.push(b0 + a, b0 + b, b0 + c); }
}
export const GROUND_FRAG = /* glsl */`
flat varying float vK; varying vec4 vG; uniform sampler2D mT; uniform sampler2D mP; uniform vec4 mTr; uniform vec4 mPr; uniform sampler2DArray tA; uniform sampler2DArray tB; uniform float uSize[35]; uniform float uWet; uniform float uLamp;
struct S{vec3 a;vec2 n;float r;};
float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float gnz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
float gfb(vec2 p){return gnz(p)*.5+gnz(p*2.03+7.1)*.27+gnz(p*4.1+3.3)*.15+gnz(p*8.3)*.08;}
S sg(int k,vec2 p,vec2 dx,vec2 dy){float z=1./uSize[k];float K=float(k);float b=smoothstep(.42,.58,gnz(p*.21+K*3.7)*.7+gnz(p*1.3)*.3);vec2 u=p*z,q=u*.83+vec2(.37,.71);
 vec4 a=textureGrad(tA,vec3(u,K),dx*z,dy*z),c=textureGrad(tA,vec3(q,K),dx*z*.83,dy*z*.83),n=textureGrad(tB,vec3(u,K),dx*z,dy*z),m=textureGrad(tB,vec3(q,K),dx*z*.83,dy*z*.83);
 S s;s.a=pow(mix(a.rgb,c.rgb,b),vec3(2.2));vec4 t=mix(n,m,b);s.n=t.xy*2.-1.;s.r=t.z;return s;}
S mixS(S a,S b,float k){a.a=mix(a.a,b.a,k);a.n=mix(a.n,b.n,k);a.r=mix(a.r,b.r,k);return a;}
S gs; float gAO;
void ground(vec3 P){vec2 p=P.xz,dx=dFdx(p),dy=dFdy(p);float n1=gfb(p*.55),n2=gfb(p*.09+4.),n3=gnz(p*6.5);float dist=length(P-cameraPosition);gAO=1.;
 #define SG(l) sg(l,p,dx,dy)
 if(vK<.5){ // roadway: packed macadam on the avenues, dirt on the side streets
  vec4 m=texture2D(mT,(p-mTr.xy)*mTr.zw);float r=m.r*2.;float mac=step(1.,r);float c=1.-(mac>.5?r-1.:r);float hw=mac>.5?11.:7.;float d=c*hw;
  S a=SG(${L.DIRT});if(mac>.5||n2>.55){S b=SG(${L.MACADAM});a=mixS(a,b,mac>.5?smoothstep(.30,.50,n1+.18*n2+.12):smoothstep(.5,.62,n1)*.6);}
  float ruts=0.;for(int i=0;i<2;i++){float o=mac>.5?(i==0?3.4:5.9):(i==0?1.2:2.7);ruts+=smoothstep(.36,.0,abs(d-o+.35*(n1-.5)*2.-.15));}
  a.a*=mix(vec3(1.),vec3(.80,.77,.72),ruts*.55);a.a=mix(a.a,a.a*vec3(1.16,1.12,1.04),smoothstep(.45,.8,n2)*.5);a.r=mix(a.r,a.r*.86,ruts*.5);
  float oil=smoothstep(.62,.85,gfb(p*.31+20.))*mac;a.a*=1.-.28*oil; // oiled against the dust
  float wild=smoothstep(.0032,.0006,m.r)*smoothstep(.30,.46,n1*.5+n2*.4);if(wild>.01){S b=SG(${L.DRY});b.a*=vec3(.96,.86,.74)*mix(vec3(1.),vec3(.88,.97,.80),smoothstep(.4,.7,gfb(p*.03)));a=mixS(a,b,wild);} // past the last streets: open land
  float dung=smoothstep(.985,.993,hs(floor(p*1.6)))*smoothstep(.30,.12,length(fract(p*1.6)-.5+.15*(n3-.5)))*(1.-wild);a.a=mix(a.a,vec3(.085,.062,.030)*(.7+.6*n3),dung*step(dist,90.)*.9);gs=a;}
 else if(vK<1.5){ // sidewalk zone; vG.y metres from the curb, vG.z along, vG.w 1 = paved to the building line, 2 = in front of the park, as photographed: a plank on edge for a curb, bare earth, cement from there to the wall; 3 = across from it: cement along the shops, a strip of weeds, no curb; 4 = neither walk nor curb
  float d=vG.y,s=vG.z;float full=vG.w;float e=(gnz(p*3.1)-.5)*.16+(n3-.5)*.05;bool raw=full>2.5,pk=full>1.5&&!raw;float walk=raw?(full<3.5?smoothstep(1.24,1.28,d+e*.3):0.):pk?smoothstep(1.27,1.31,d+e*.25):max(full*smoothstep(.10,.12,d),smoothstep(1.32,1.36,d+e*.35)*smoothstep(3.25,3.21,d+e*.35));
  if(d<-.5)gs=SG(${L.DIRT}); // no gutter of stone there either
  else if(!raw&&d<(pk?.07:.155)){S a;if(pk){vec2 u=vec2(s,d+P.y);a=sg(${L.TIMBER},u,dFdx(u),dFdy(u));a.a*=vec3(.62,.57,.50)*(.85+.3*n1);}else{a=SG(${L.CONC});a.a*=.80+.1*n1;}gs=a;}
  else{S a=SG(${L.DIRT});float gr=raw?smoothstep(.30,.46,n1*.7+n2*.35-.22*smoothstep(.7,.0,d)):smoothstep(.46,.60,n1*.7+n2*.45)*(pk?smoothstep(.52,.66,n3*.4+n1*.6):1.);if(gr>.01){S b=SG(${L.DRY});S g2=SG(${L.LAWN});b=mixS(b,g2,smoothstep(.45,.62,gfb(p*.05+2.)));a=mixS(a,b,gr);}
   if(walk>.001){S w=sg(${L.WALK},vec2(s,d-1.35),vec2(dFdx(s),dFdx(d)),vec2(dFdy(s),dFdy(d)));w.a*=.92+.16*gnz(floor(vec2(s,d-1.35)/1.2)+3.);float cr=smoothstep(.018,.0,abs(gnz(p*.8+2.)-.5)-.0)*step(.75,hs(floor(p*.25)));w.a*=1.-.35*cr;w.a=mix(w.a,w.a*vec3(.72,.68,.62),smoothstep(.55,.8,n1)*.5);a=mixS(a,w,walk);}
   gs=a;gAO=raw?1.:mix(1.,.75,smoothstep(.12,.0,d-.155));}}
 else if(vK<2.5){ // yards and vacant lots
  // green: lawn, blue: dug soil, red: trodden bare (the same channel marks the streets, with higher values)
  vec4 m=texture2D(mT,(p-mTr.xy)*mTr.zw);float e=(n1-.5)*.5+(n3-.5)*.25;float lawn=smoothstep(.42,.58,m.g+e*.9*step(.02,m.g)),soil=smoothstep(.42,.58,m.b+e*.9*step(.02,m.b)),tall=smoothstep(.55,.75,min(m.r,m.g)+e*.4);lawn*=1.-smoothstep(.15,.4,min(m.r,m.g))*step(m.g*.72,m.r)/* as much red as green: the edge of the tall grass. Less red is worn earth in a lawn */;
  S a=SG(${L.DRY});a.a*=vec3(.96,.86,.74);float bare=max(smoothstep(.56,.66,n1*.6+n2*.5),smoothstep(.42,.58,m.r*1.6+e*.9)*step(.1,m.r)*step(m.r,.47))*(1.-tall);a.a*=mix(vec3(1.),vec3(.88,.97,.80),smoothstep(.4,.7,gfb(p*.03)));if(tall>.01){/* red and green: grass to the waist; between the stalks it is dark, from afar only the tops show */ vec3 t=mix(a.a,vec3(dot(a.a,vec3(.32,.55,.13)))*vec3(1.14,1.,.74),.5)*mix(.5,1.02,smoothstep(12.,75.,dist));a.a=mix(a.a,t,tall);}if(bare>.01)a=mixS(a,SG(${L.DIRT}),bare);if(lawn>.01){S b=SG(${L.LAWN});b.a*=mix(vec3(.88,.80,.66),vec3(1.22,.96,.78),n2);a=mixS(a,b,lawn);}if(soil>.01){S b=SG(${L.SOIL});a=mixS(a,b,soil);}gs=a;}
 else { // the park floor
  vec4 m=texture2D(mP,(p-mPr.xy)*mPr.zw);float e=(gnz(p*4.)-.5)*.35+(n3-.5)*.25;float both=min(m.r,m.g),fld=smoothstep(.62,.80,both+e*.5),edg=1.-smoothstep(.15,.4,both)/* no line of lawn or cement round the dry field */;float lawn=edg*smoothstep(.40,.60,m.r+e*step(.01,m.r)*step(m.r,.99)),pav=edg*smoothstep(.47,.53,m.g+e*.08*step(.01,m.g)*step(m.g,.99)),bed=smoothstep(.40,.60,m.b+e*.6*step(.01,m.b)*step(m.b,.99));
  S a=SG(${L.PARKWALK});float ed=smoothstep(.35,.75,n1*.6+n2*.6);a.a*=mix(vec3(1.05,1.02,.97),vec3(.84,.80,.74),ed*.55);float scuff=smoothstep(.55,.75,gfb(p*.9+9.));if(scuff>.01)a=mixS(a,SG(${L.DIRT}),scuff*.55);
  if(pav>.01){S b=SG(${L.CONC});b.a*=vec3(1.02,.99,.93)*(.92+.14*n2);vec2 j=abs(fract(p/1.83)-.5);float jl=smoothstep(.489,.4935,max(j.x,j.y));b.a*=1.-.45*jl;b.a*=.96+.08*hs(floor(p/1.83+.5));a=mixS(a,b,pav);}
  if(lawn>.01){S b=SG(${L.LAWN});b.a*=mix(vec3(.92,.84,.70),vec3(1.20,.96,.80),n2);float worn=smoothstep(.62,.80,gfb(p*.4+31.));b.a=mix(b.a,b.a*vec3(1.5,1.2,.9),worn*.35);a=mixS(a,b,lawn);}
  if(fld>.01){S b=SG(${L.DRY});b.a=mix(b.a,vec3(dot(b.a,vec3(.32,.55,.13)))*vec3(1.10,1.0,.80),.62)*1.12;float bare=smoothstep(.42,.60,n1*.62+n2*.5);S c=SG(${L.DIRT});c.a=mix(c.a,vec3(dot(c.a,vec3(.32,.55,.13)))*vec3(1.08,1.0,.86),.4)*1.32;b=mixS(b,c,bare*.8);a=mixS(a,b,fld);}
  if(bed>.01)a=mixS(a,SG(${L.SOIL}),bed);gs=a;}
 float mac_=.88+.24*gfb(p*.018+1.);gs.a*=mac_;gs.a*=1.-.35*uWet;gs.r=mix(gs.r,gs.r*.45,uWet);
}`;
export class Ground {
  constructor(scene, W, seedHouses) {
    this.W = W; this.town = new Mask(TM, 4096); this.park = new Mask(PM, 4096); const T = this.town;
    // distance ramps down the middle of each street
    const ramp = (p, hw, lo) => { const n = 22; for (let i = 0; i < n; i++) { const v = Math.round(lo + 126 * i / (n - 1)); T.line(p, 2 * hw * (1 - i / n), `rgb(${v},0,0)`, true); } };
    for (const S of Object.values(STREETS)) if (!S.rail && !S.rr) ramp(S.p, Math.min(7, S.w / 2 - 1.6), 1); for (const p of LANES) ramp(p, 7, 1);
    for (const S of Object.values(STREETS)) if (S.rail || S.rr) ramp(S.p, S.w / 2, 128);
    // a street's width round every block is roadway, whether or not a sheet gives it a name; what is left over is open land
    { const g = T.g; g.globalCompositeOperation = 'lighten'; g.lineWidth = 2 * 15.5; const go = (b, c) => { g.strokeStyle = g.fillStyle = c; g.beginPath(); b.p.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); g.fill(); }; for (const b of W.blocks) { go(b, 'rgb(1,0,0)'); g.stroke(); } /* a trace of green inside the lots: there dry grass comes up; the park has a sheet of its own */ for (const b of W.blocks) if (b.id !== 'park') go(b, 'rgb(0,2,0)'); }
    // road surface
    const near = new GM(), H = (x, z) => W.terr(x, z), N = 236, M = 200; const x0 = NEAR[0], z0 = NEAR[1], w = NEAR[2] - x0, d = NEAR[3] - z0; for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) { const x = x0 + w * i / N, z = z0 + d * j / M; near.v(x, H(x, z) - lot(x, z), z, 0, 0, 0); } /* No roadway under the lots: from the balloon the two surfaces would flicker, and behind the park gate the ground lies lower than the street. */ const pk = W.park.p, at = (i, j) => [x0 + w * i / N, z0 + d * j / M];
    for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) {
      const a = j * (N + 1) + i, q = [at(i, j), at(i, j + 1), at(i + 1, j + 1), at(i + 1, j)], b = W.blockAt(...q[0]); if (b && q.every(c => inPoly(...c, b.p) && polyDist(...c, b.p) > .5) && !b.p.some(c => inPoly(...c, q))) continue;
      if (!q.some(c => inPoly(...c, pk)) && !pk.some(c => inPoly(...c, q))) { near.i.push(a, a + N + 1, a + 1, a + 1, a + N + 1, a + N + 2); continue; }
      for (const t of [[q[0], q[1], q[3]], [q[3], q[1], q[2]]]) for (const p of without(t, pk)) { const k = p.map(c => near.v(c[0], H(...c), c[1], 0, 0, 0)); for (let e = 2; e < k.length; e++) near.i.push(k[0], k[e - 1], k[e]); }
    }
    this.raised = near;
    const lines = fronts(W.houses), shops = W.houses.filter(h => 'STRNLDEIV'.includes(h.k) && !SHOPS[h.x + ',' + h.z] && h.s - [-h.r[0][0], -h.r[0][1], h.r[0][2], h.r[0][3]][h.f ?? 3] < 3.5);
    for (const b of W.blocks) this.block(near, b, shops, lines); this.mat = this.material(); this.near = near;
  }
  block(m, b, shops, lines) {
    const H = this.W.terr.bind(this.W), D = [0, 1.1, WALK - .15, WALK, WALK + .02, WALK + .5], { r, key } = rings(b.p, D), n = r[0].length; let run = 0; const full0 = b.id === 'park' ? 1 : 0, rail = b.p.some((p, i) => { const q = b.p[(i + 1) % b.p.length]; for (let t = 0; t <= 1; t += .02) if (this.W.onTrack(lerp(p[0], q[0], t), lerp(p[1], q[1], t), WALK + 2)) return true; return false; });
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, a = r[0][i], c = r[0][j], l = Math.hypot(c[0] - a[0], c[1] - a[1]), lo = Math.hypot(r[3][j][0] - r[3][i][0], r[3][j][1] - r[3][i][1]), tight = this.W.near(b).some(o => polyDist(...a, o.p) < WALK * 3 || polyDist(...c, o.p) < WALK * 3), over = Math.max(a[0], c[0]) > 0 && Math.min(a[0], c[0]) < 70 && Math.min(a[1], c[1]) < -120 && Math.max(a[1], c[1]) > -250 && b.id !== 'park'; let k = Math.max(1, Math.ceil(Math.max(l, lo) / (tight ? 1.2 : over ? 2.5 : 12))); if (!tight) { const y = (t) => H(lerp(a[0], c[0], t), lerp(a[1], c[1], t)), bent = () => { for (let q = 0; q < k; q++) if (Math.abs(y((q + .5) / k) - (y(q / k) + y((q + 1) / k)) / 2) > .01) return true; return false; }; while (l / k > 3 && bent()) k *= 2; } if (lo < 1e-3) continue; /* no sidewalk where the next lot begins without a street; where two walks run together each keeps to its own side, and one lies a hair higher where they touch */
      for (let q = 0; q < k; q++) {
        const t0 = q / k, t1 = (q + 1) / k, P = (e, t) => [lerp(r[e][i][0], r[e][j][0], t), lerp(r[e][i][1], r[e][j][1], t)], mx = P(1, (t0 + t1) / 2); const plank = b.lot && key[i] === b.wide; let full = plank ? 2 : full0; if (!full) for (const s of shops) if (Math.abs(s.x - mx[0]) < 16 && Math.abs(s.z - mx[1]) < 16 && Math.hypot(s.x - mx[0], s.z - mx[1]) < 15) { full = 1; break; } if (!full) for (const [A, B] of lines) if (Math.abs(A[0] - mx[0]) < 60 && Math.abs(A[1] - mx[1]) < 60 && segDist(...mx, A, B) < 7.2) { full = 1; break; }
        if (over) { const [u, v] = shelfAt(...mx); if (v < 0 && v > -2.2 && u > -20.6 && u < 96) full = u < 19 ? 3 : 4; } const raw = full > 2; /* across from the gate, after the photograph of the entrance and the postcard down the avenue: cement along the shops and a little beyond, then weeds and earth as far as the saloon */
        const mid = (e, f) => { const u = P(e, (t0 + t1) / 2), w = P(f, (t0 + t1) / 2); return [(u[0] + w[0]) / 2, (u[1] + w[1]) / 2]; }, off = (e, f, pad) => tight && this.W.beside(b, ...mid(e, f), pad), up = (e) => { const o = tight && this.W.beside(b, ...mid(e, e + 1), WALK); return o && o.id > b.id ? .02 : 0; };
        const s0 = run + lo * t0, s1 = run + lo * t1, top = (e, t, y, kd = 1, dd) => { const p = P(e, t); return m.v(p[0], H(p[0], p[1]) + y, p[1], kd, dd ?? WALK - D[e], t === t0 ? s0 : s1, full); };
        const cut = rail ? [0, 1, 2].find(e => this.W.onTrack(...mid(e, e + 1), (D[e + 1] - D[e]) / 2 + 1.75)) ?? 9 : 9; /* no walk under a railroad's ties */ for (let e = 0; e < Math.min(3, cut); e++) { if (off(e, e + 1, Math.max(0, (D[e] + D[e + 1]) / 2 - .3))) continue; const y = RAISE + up(e), A = top(e, t0, y), B = top(e, t1, y), Y = raw && e === 2 ? -.02 : y, C = top(e + 1, t1, Y), F = top(e + 1, t0, Y); m.i.push(A, B, C, A, C, F); }
        if (plank) { const U = b.lot[b.wide], V = b.lot[(b.wide + 1) % b.lot.length], at = (t) => { const x = lerp(U[0], V[0], t), z = lerp(U[1], V[1], t); return m.v(x, H(x, z) + RAISE, z, 1, WALK + WIDE, t === t0 ? s0 : s1, full); }, A = at(t0), B = at(t1), C = top(0, t1, RAISE), F = top(0, t0, RAISE); m.i.push(A, B, C, A, C, F); } /* the rest of the wide walk, up to the lots */
        if (cut === 9 && off(3, 4, WALK - .02)) continue;
        const nx = (P(3, t1)[1] - P(3, t0)[1]) / lo * k, nz = -(P(3, t1)[0] - P(3, t0)[0]) / lo * k, side = (e, t, y, d = .05) => { const p = P(e, t); return m.v(p[0], H(p[0], p[1]) + y, p[1], 1, d, t === t0 ? s0 : s1, full, nx, 0, nz); }; if (cut < 9) { const A = side(cut, t0, RAISE, .3), B = side(cut, t1, RAISE, .3), C = side(cut, t1, -.03, .3), F = side(cut, t0, -.03, .3); m.i.push(A, B, C, A, C, F); continue; } { if (!raw) { const A = side(3, t0, RAISE), B = side(3, t1, RAISE), C = side(4, t1, -.03), F = side(4, t0, -.03); m.i.push(A, B, C, A, C, F); } }
        { const w = plank || raw ? -1 : .05, A = top(4, t0, .012, 1, w), B = top(4, t1, .012, 1, w), C = top(5, t1, .006, 1, w), F = top(5, t0, .006, 1, w); m.i.push(A, B, C, A, C, F); }
      } run += lo;
    }
    fill(m, b.lot || b.p, (x, z) => H(x, z) + RAISE, b.id === 'park' ? 3 : 2, 0);
  }
  material() {
    const m = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0 }); this.uT = { value: null }; this.uP = { value: null };
    const inv = (r) => ({ value: new THREE.Vector4(r[0], r[1], 1 / r[2], 1 / r[3]) }); this.uni = { mT: this.uT, mP: this.uP, mTr: inv(TM), mPr: inv(PM) };
    return lit(m, 'ground', { uniforms: this.uni, vPars: 'attribute vec4 aG; flat varying float vK; varying vec4 vG;', vBegin: 'vK=aG.x; vG=aG;', fPars: GROUND_FRAG.replace('uSize[35]', `uSize[${SIZE.length}]`),
      fMap: 'ground(vWPos); diffuseColor.rgb=gs.a;', fRough: 'float roughnessFactor=clamp(gs.r,.08,1.); float metalnessFactor=0.;', fNormal: `{ vec3 T_=normalize((viewMatrix*vec4(1.,0.,0.,0.)).xyz),B_=normalize((viewMatrix*vec4(0.,0.,-1.,0.)).xyz); normal=normalize(normal+(T_*gs.n.x+B_*gs.n.y)*(vK>.5&&abs(normal.y)<0.?0.:1.)); }`, fAO: 'reflectedLight.indirectDiffuse*=gAO;' });
  }
  finish(scene, sunk = []) { for (const q of sunk) dig(this.near, q); this.uT.value = this.town.tex(); this.uP.value = this.park.tex(); this.meshes = squares(this.near.geo(), 600).map(g => { const me = new THREE.Mesh(g, this.mat); me.receiveShadow = true; me.castShadow = false; me.matrixAutoUpdate = false; me.name = 'ground'; scene.add(me); return me; }); this.near = null; return this; }
  /** Grass that follows the camera and grows only where the masks say so. */
  grass(scene, count = 42000, R = 30) {
    const blades = 4, vp = [], ix = [], rnd = RNG(77); for (let b = 0; b < blades; b++) { const a = rnd() * 6.28, ox = (rnd() - .5) * .10, oz = (rnd() - .5) * .10, l = .7 + rnd() * .5, lean = .25 + rnd() * .5, w = .0042 + rnd() * .003, b0 = vp.length / 4; for (let s = 0; s < 4; s++) { const t = s / 3; for (const k of s < 3 ? [-1, 1] : [0]) vp.push(ox + Math.cos(a) * k * w * (1 - t * .6) - Math.sin(a) * lean * t * t * .09, t * l, oz + Math.sin(a) * k * w * (1 - t * .6) + Math.cos(a) * lean * t * t * .09, a); } ix.push(b0, b0 + 1, b0 + 2, b0 + 1, b0 + 3, b0 + 2, b0 + 2, b0 + 3, b0 + 4, b0 + 3, b0 + 5, b0 + 4, b0 + 4, b0 + 5, b0 + 6); }
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(vp.length / 4 * 3), 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(new Float32Array(vp.length / 4 * 3).fill(0).map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setAttribute('aV', new THREE.Float32BufferAttribute(vp, 4)); g.setIndex(ix);
    const o = new Float32Array(count * 4), n = Math.ceil(Math.sqrt(count)); for (let i = 0; i < count; i++) { o[i * 4] = ((i % n) + rnd()) / n; o[i * 4 + 1] = (Math.floor(i / n) + rnd()) / n; o[i * 4 + 2] = rnd(); o[i * 4 + 3] = rnd() * 6.283; } g.setAttribute('aO', new THREE.InstancedBufferAttribute(o, 4)); g.instanceCount = count;
    const m = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: .75 }); this.uR = { value: R }; this.uCam = { value: new THREE.Vector3() };
    lit(m, 'grass', { back: .55, uniforms: { ...this.uni, gR: this.uR, gC: this.uCam }, vPars: `attribute vec4 aV; attribute vec4 aO; uniform float gR; uniform vec3 gC; uniform float uTime; uniform vec4 uWind; varying vec3 vT; ${TERR}
 ${GROWS}`,
      vBegin: `vec2 c0=(aO.xy-.5)*2.*gR; vec2 w0=gC.xz+mod(c0-gC.xz+gR,2.*gR)-gR; float ds=length(w0-gC.xz); vec3 gw=grows(w0); float lawn=gw.x,dry=gw.y,tall=gw.z;
       float n0=fract(sin(dot(floor(w0*.7),vec2(12.9,78.2)))*43758.5); float k=step(.55,lawn)+max(dry*step(aO.z,.35+.6*n0),tall); float fade=smoothstep(gR,gR*.62,ds); float hgt=(lawn>.5?mix(.045,.085,aO.z):tall>.5?mix(.42,.92,fract(aO.z*3.7)):mix(.06,.34,aO.z*aO.z*aO.z))*fade*step(.01,k);
       float cs=cos(aO.w),sn=sin(aO.w); vec2 q=mat2(cs,sn,-sn,cs)*aV.xz*(lawn>.5?1.:1.9)*step(.01,k); float gu=sin(w0.x*.35+w0.y*.21-uTime*1.7*uWind.z)*.5+sin(w0.x*1.1-uTime*3.1)*.25; q+=uWind.xy*gu*.10*aV.y*aV.y*(lawn>.5?.4:1.4);
       float wy=terr(w0)+${RAISE.toFixed(2)}; transformed=vec3(w0.x+q.x,wy+aV.y*hgt,w0.y+q.y); if(hgt<=0.) transformed=vec3(0.,-1e4,0.); float tn=fract(aO.z*7.3); vT=lawn>.5?mix(vec3(.050,.090,.020),vec3(.125,.160,.040),tn)*mix(.42,1.25,aV.y):mix(vec3(.27,.205,.085),vec3(.46,.37,.175),tn)*mix(tall>.5?.3:.6,1.12,aV.y);`, vNormal: 'objectNormal=normalize(vec3(sin(aO.w)*.35,1.,cos(aO.w)*.35));',
      fPars: 'varying vec3 vT;', fMap: 'diffuseColor.rgb=vT;', fNormal: 'normal=normalize(vNormal); /* a blade is lit from above whichever side one sees */', fPhys: 'material.specularColor*=.35;' });
    const me = this.grassMesh = new THREE.Mesh(g, m); me.frustumCulled = false; me.receiveShadow = true; me.castShadow = false; scene.add(me); return me;
  }
}
/** Hills, bay and the rest of the city out to the horizon. */
export function farLand(scene, W) {
  const S = 220, R = 88, p = [], ix = [], cx = -205, cz = -245, A = Array.from({ length: S }, (_, i) => i / S * Math.PI * 2); for (const x of [NEAR[0], NEAR[2]]) for (const z of [NEAR[1], NEAR[3]]) { const a = (Math.atan2(z - cz, x - cx) + Math.PI * 2) % (Math.PI * 2); A[Math.round(a / (Math.PI * 2) * S) % S] = a; }
  // the first ring lies on the edge of the modelled ground; one more, sunk, reaches under it
  const edge = A.map(a => { const c = Math.cos(a), s = Math.sin(a); return Math.min(c > 0 ? (NEAR[2] - cx) / c : c < 0 ? (NEAR[0] - cx) / c : 1e9, s > 0 ? (NEAR[3] - cz) / s : s < 0 ? (NEAR[1] - cz) / s : 1e9); });
  for (let j = -1; j <= R; j++) for (let i = 0; i < S; i++) { const r = j < 0 ? edge[i] - 12 : edge[i] * Math.pow(34700 / edge[i], j / R), x = cx + Math.cos(A[i]) * r, z = cz + Math.sin(A[i]) * r; p.push(x, Math.max(W.terr(x, z) - (j < 0 ? 6 : j ? .3 : .12), SEA), z); }
  for (let j = 0; j <= R; j++) for (let i = 0; i < S; i++) { const a = j * S + i, b = j * S + (i + 1) % S; ix.push(a, b, a + S, b, b + S, a + S); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); { const n = g.attributes.normal.array; n.copyWithin(S * 3, S * 6, S * 9); } const m = new THREE.MeshStandardMaterial({ roughness: .95 });
  lit(m, 'far', { fPars: `float hf(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float nf(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hf(i),hf(i+vec2(1,0)),f.x),mix(hf(i+vec2(0,1)),hf(i+vec2(1,1)),f.x),f.y);}float ff(vec2 p){return nf(p)*.5+nf(p*2.1+3.)*.27+nf(p*4.3+7.)*.15+nf(p*8.9)*.08;} float wat;`,
    fMap: `vec2 q=vWPos.xz; float y=vWPos.y; float n=ff(q*.0021),n2=ff(q*.011),n3=ff(q*.05); wat=1.-smoothstep(${(SEA + .15).toFixed(2)},${(SEA + 1.2).toFixed(2)},y); vec3 gold=mix(vec3(.36,.27,.12),vec3(.46,.37,.19),n2),brush=mix(vec3(.050,.066,.030),vec3(.085,.098,.044),n3); float sl=1.-normalize(vNormal).y; float wood=smoothstep(.47,.60,n*.6+n2*.4+.10*smoothstep(30.,200.,y)); vec3 hill=mix(gold,brush,wood);
     vec2 lt=vec2(q.x+${LAT.su.toFixed(4)}*q.y-(${LAT.U0.toFixed(2)}),q.y+${LAT.sv.toFixed(4)}*q.x-(${LAT.V0.toFixed(2)})),lp=vec2(${LAT.PU.toFixed(2)},${LAT.PV.toFixed(2)}),st=abs(fract(lt/lp+.5)-.5)*lp; float rd=min(st.x,st.y),aw=.35+fwidth(q.x)+fwidth(q.y),road=(1.-smoothstep(5.5-aw,5.5+aw,rd))*clamp(9./(aw*2.+7.),0.,1.),walk=smoothstep(6.6-aw*.5,6.6+aw*.5,rd)*(1.-smoothstep(8.4-aw*.5,8.4+aw*.5,rd))*clamp(1.6/(aw+.8),0.,1.); vec2 ed=max(max(vec2(${NEAR[0].toFixed(1)},${NEAR[1].toFixed(1)})-q,q-vec2(${NEAR[2].toFixed(1)},${NEAR[3].toFixed(1)})),0.); float nk=1.-smoothstep(150.,2400.,length(ed)); vec3 town=mix(mix(mix(vec3(.17,.17,.075),vec3(.30,.25,.13),n3),mix(vec3(.245,.160,.056),vec3(.292,.196,.080),n3),nk),brush*1.3,smoothstep(.45,.65,n2)*(1.-.5*nk)); town=mix(town,mix(vec3(.36,.32,.26),vec3(.268,.186,.106),nk),road*.85); town=mix(town,mix(vec3(.52,.50,.45),vec3(.40,.37,.32),nk),walk*.7); float ur=1.-smoothstep(55.,120.,y); diffuseColor.rgb=mix(hill,town,ur*(1.-smoothstep(5000.,9000.,length(q)))); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.13,.13,.095),smoothstep(${(SEA + 3).toFixed(1)},${(SEA + 1).toFixed(1)},y)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.012,.030,.036),wat);`,
    fRough: 'float roughnessFactor=mix(.96,mix(.24,.52,smoothstep(300.,4000.,length(vWPos.xz-cameraPosition.xz))),wat); /* far off, a pixel holds many waves: the low sun lies on them as a broad shine, not as a ball */ float metalnessFactor=0.;', fNormal: `if(wat>.5) normal=normalize((viewMatrix*vec4(normalize(vec3((nf(vWPos.xz*.02+uTime*.05)-.5)*.10,1.,(nf(vWPos.zx*.023-uTime*.04)-.5)*.10)),0.)).xyz);` });
  const me = new THREE.Mesh(g, m); me.frustumCulled = false; me.matrixAutoUpdate = false; scene.add(me); return me;
}
