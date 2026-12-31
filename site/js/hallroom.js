// The inside of the Moving Pictures: the room, its light, the people in it, the pianist and the effects man. What is on the screen is the business of hall.js.
// The survey of 1911 gives the size of the hall and says that walls and ceiling were clad in iron. No picture of the inside is known, so the rest is a guess after halls of its kind.
import * as THREE from './three.js';
import { L } from './mat.js';
import { Stage, HASH } from './film.js';
import { seat, pictureHat } from './people.js';
import { surf } from './forms.js';
import { hat, put, away, still, tip } from './sets.js';
import { clamp, lerp, smooth, RNG, TAU } from './util.js';
const PI = Math.PI, V3 = THREE.Vector3, M = new THREE.Matrix4();
/** The picture on the wall, and the hole in the wall it comes from, far behind the last row. */
export const SCREEN = [4.2, 3.0, 3.2], PORT = [0, 3.95, 29];
const ROWS = 6, NEAR = 3.2, STEP = .9, WIDE = .55, SIT = .45, X = 3.9, LONG = 12, EAVE = 4.5, TOP = 5.75, FLAT = 2.4;
/** The visitor's chair: the last row but one to be seen, a little right of the middle. */
export const MINE = [WIDE, NEAR + STEP * 5];

// Light comes from the picture itself, in three upright strips; from tulips along the walls while the house is lit; from two shaded lamps, for the piano and for the drums; and from a red lamp at either exit.
const LIGHT = /* glsl */`uniform sampler2D uPic; uniform float uScreen,uFilm; uniform vec4 uLit; uniform vec3 uL1,uL2,uTint;
vec3 strip(float i){ vec3 c=textureLod(uPic,vec2((i+.5)/3.,.5),7.).rgb; return pow(mix(c,vec3(dot(c,vec3(.10,.42,.48)))*uTint,uFilm),vec3(2.2))*uScreen; }
float spot(vec3 L,vec3 P,vec3 n,float s){ vec3 d=L-P; float r=dot(d,d); return max(0.,dot(n,d)/sqrt(r)*.88+.12)/(r+s); }
float cone(vec3 L,vec3 P){ vec3 d=L-P; return smoothstep(.12,.62,d.y/length(d)); }`;
const FS = /* glsl */`precision highp float; precision highp sampler2DArray;
#ifdef MAP
uniform sampler2D uMap;
#else
uniform sampler2DArray tA;
#endif
${LIGHT} varying vec3 vN,vP,vC; varying vec2 vU; varying float vA; flat varying vec2 vK;
void main(){
 #ifdef MAP
 vec3 al=pow(texture2D(uMap,vU).rgb,vec3(2.2));
 #else
 vec4 ta=texture(tA,vec3(vU,vK.x)); vec3 al=pow(ta.rgb,vec3(2.2))*mix(vec3(1.),vC,ta.a);
 #endif
 vec3 n=normalize(vN),E=vec3(0.); if(!gl_FrontFacing) n=-n; float g=vK.y,h=0.;
 for(int i=0;i<3;i++){ vec3 p=strip(float(i)),d=vec3(-1.4+1.4*float(i),3.2,.03)-vP; float r=dot(d,d); vec3 l=d/sqrt(r); E+=p*(max(0.,-l.z)*max(0.,dot(n,l)*.92+.08)*5.2/(r+1.2)+.034); }
 for(int i=0;i<4;i++) for(int s=0;s<2;s++) h+=spot(vec3(s==0?-3.52:3.52,2.84,1.9+2.7*float(i)),vP,n,.08);
 E+=vec3(1.,.70,.42)*uLit.x*(h*1.5+.26)+vec3(1.,.66,.36)*(uLit.y*spot(uL1,vP,n,.03)*cone(uL1,vP)+uLit.z*spot(uL2,vP,n,.03)*cone(uL2,vP))*.16;
 E+=vec3(1.,.06,.03)*uLit.w*(spot(vec3(-3.45,2.60,.30),vP,n,.05)+spot(vec3(3.45,2.60,.30),vP,n,.05))*.035;
 vec3 c=al*E*mix(1.,vA,.85); if(g>30.) c+=al*(g<100.?uLit.x*7.:g<180.?3.:uLit.w*2.2); gl_FragColor=vec4(c,1.); }`;
const VM = 'uniform float uGlow; varying vec3 vN,vP,vC; varying vec2 vU; varying float vA; flat varying vec2 vK; void main(){ vU=uv; vC=vec3(1.); vA=1.; vK=vec2(0.,uGlow); vec4 w=modelMatrix*vec4(position,1.); vP=w.xyz; vN=mat3(modelMatrix)*normal; gl_Position=projectionMatrix*viewMatrix*w; }';

/** Pressed iron: nu by nv plates on the plane that u and v span from o, raised toward n. */
const RINGS = [0, .10, .27].map(k => [[0, 0], [1, 0], [1, 1], [0, 1]].map(([x, y]) => [k + x * (1 - 2 * k), k + y * (1 - 2 * k)])), RISE = [0, .024, .004];
const tin = (g, o, u, v, nu, nv, n) => { for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const q = (k, e) => { const [x, y] = RINGS[k][e], a = (i + x) / nu, b = (j + y) / nv; return o.map((w, m) => w + u[m] * a + v[m] * b + n[m] * RISE[k]); }; for (let e = 0; e < 4; e++) for (const k of [0, 1]) g.quad(q(k, e), q(k, (e + 1) % 4), q(k + 1, (e + 1) % 4), q(k + 1, e)); g.quad(q(2, 0), q(2, 1), q(2, 2), q(2, 3)); } };

function shell(g) {
  const Z0 = -.12, D = LONG - Z0, wall = () => g.mat(L.PAINT, 0xa89468, 120), roof = () => g.mat(L.PAINT, 0xc4b898, 120), dark = () => g.mat(L.TIMBER, 0x2a170e, 160);
  g.mat(L.PLANK, 0x5a3e2c, 60).quad([-X, 0, LONG], [X, 0, LONG], [X, 0, Z0], [-X, 0, Z0]); g.mat(L.CLOTH, 0x641a1e); for (const s of [-1, 1]) g.box(s < 0 ? -3.78 : 3.0, 0, Z0, s < 0 ? -3.0 : 3.78, .008, LONG);
  for (const s of [-1, 1]) {
    const x = s * X, box = (w, y0, y1) => g.box(Math.min(x, x - s * w), y0, Z0, Math.max(x, x - s * w), y1, LONG); g.mat(L.VGROOVE, 0x3c2317).quad([x, 0, Z0], [x, 0, LONG], [x, 1.16, LONG], [x, 1.16, Z0]); dark(); box(.03, 0, .15); box(.06, 1.14, 1.22);
    wall(); tin(g, [x, 1.22, Z0], [0, 0, D], [0, EAVE - 1.22, 0], 29, 8, [-s, 0, 0]); roof(); { const w = X - FLAT, h = TOP - EAVE, m = Math.hypot(w, h); tin(g, [x, EAVE, Z0], [0, 0, D], [-s * w, h, 0], 29, 4, [-s * h / m, -w / m, 0]); } dark(); box(.12, EAVE - .10, EAVE + .02); g.mat(L.PAINT, 0xb08a3c, 220); box(.13, EAVE - .13, EAVE - .10);
    for (let i = 0; i < 4; i++) { const z = 1.9 + 2.7 * i, a = x - s * .36; g.mat(L.STEEL, 0xb8904a, 230).push().move(x - s * .03, 2.70, z).rotZ(s * PI / 2).lathe([[.07, -.03], [.07, 0], [.03, .03]], 14).pop(); g.rod([x - s * .03, 2.70, z], [a, 2.66, z], .011, .011, 6).rod([a, 2.66, z], [a, 2.75, z], .011, .018, 6); g.mat(L.PAINT, 0xffd8a0, 200); g.glow = 90; g.push().move(a, 2.76, z).lathe([[.026, 0], [.062, .04], [.070, .10], [.088, .16], [.082, .16], [.05, .04], [0, .03]], 14).pop(); g.glow = 0; }
  }
  roof(); tin(g, [-FLAT, TOP, Z0], [0, 0, D], [2 * FLAT, 0, 0], 29, 11, [0, -1, 0]); dark(); for (let i = 0; i < 5; i++) { const z = .55 + 2.7 * i, P = [[-X, EAVE], [-FLAT, TOP], [FLAT, TOP], [X, EAVE]]; for (let k = 0; k < 3; k++) g.beam([P[k][0], P[k][1] - .05, z], [P[k + 1][0], P[k + 1][1] - .05, z], .12, .14); }
  // the wall at the front: boards below, a painted field above, and round the picture a frame of gilt plaster
  g.mat(L.VGROOVE, 0x3c2317).quad([-X, 0, Z0], [X, 0, Z0], [X, 1.30, Z0], [-X, 1.30, Z0]); dark().box(-X, 1.28, Z0, X, 1.36, Z0 + .06); g.mat(L.STUCCO, 0x4a2a22).quad([-X, 1.3, Z0], [X, 1.3, Z0], [X, TOP + .1, Z0], [-X, TOP + .1, Z0]); g.mat(L.PAINT, 0x050404); { const [w, h, y] = SCREEN, a = w / 2, b = h / 2, m = .11; g.box(-a - m, y - b - m, Z0, a + m, y + b + m, .01);
    const gilt = () => g.mat(L.PAINT, 0xb8903c, 230), r = .24, x0 = a + m, y0 = y - b - m, y1 = y + b + m; gilt(); for (const s of [-1, 1]) { g.box(s < 0 ? -x0 - r : x0, y0 - r, Z0, s < 0 ? -x0 : x0 + r, y1 + r, .07); g.box(-x0, s < 0 ? y0 - r : y1, Z0, x0, s < 0 ? y0 : y1 + r, .07); for (const [d, q] of [[.03, .030], [r - .03, .036], [r / 2, .050]]) { g.rod([s * (x0 + d), y0 - d, .07], [s * (x0 + d), y1 + d, .07], q, q, 8); const e = s < 0 ? y0 - d : y1 + d; g.rod([-x0 - d, e, .07], [x0 + d, e, .07], q, q, 8); } for (const e of [y0 - r / 2, y1 + r / 2]) { g.cbox(s * (x0 + r / 2), e - .16, .05, .34, .32, .18); g.push().move(s * (x0 + r / 2), e, .14).rotX(PI / 2).lathe([[.13, 0], [.12, .02], [.09, .012], [.075, .035], [.03, .05], [0, .052]], 18).pop(); } for (let i = 0; i < 26; i++) { const u = (i + .5) / 26; g.sphere(lerp(-x0, x0, u), s < 0 ? y0 - r / 2 : y1 + r / 2, .12, .026, 6, 5); if (i < 18) g.sphere(s * (x0 + r / 2), lerp(y0, y1, (i + .5) / 18), .12, .026, 6, 5); } }
    // a shell with leaves, over the middle
    for (let i = 0; i < 9; i++) { const q = (i / 8 - .5) * 2.5; g.push().move(0, y1 + r - .02, .10).rotZ(-q).scale(.055, .20, .05).sphere(0, 1.05, 0, 1, 8, 6).pop(); } g.sphere(0, y1 + r, .15, .075, 10, 8); for (const s of [-1, 1]) for (let i = 0; i < 6; i++) g.push().move(s * (.24 + i * .13), y1 + r + .035 - i * .006, .09).rotZ(-s * (1.05 + i * .06)).scale(.036, .11 - i * .008, .03).sphere(0, 0, 0, 1, 7, 5).pop(); }
  // curtains to either side, tied back, and swags along the top
  g.mat(L.CLOTH, 0x7a141c, 60); for (const s of [-1, 1]) surf(g, 40, 14, (u, v) => { const y = lerp(5.20, .02, v), t = (y - 2.1) / 1.1, n = 1 - .46 * Math.exp(-t * t), w = .92 * n, x = 2.62 + .06 * (1 - n) + u * w; return [s * x, y, .06 + .045 * n * Math.cos(u * TAU * 6) + .02 * Math.sin(v * 9 + u * 20)]; });
  g.mat(L.PAINT, 0xb8903c, 220); for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const a = i / 8 * PI; g.sphere(s * (2.70 + .56 * i / 8), 2.10 - .05 * Math.sin(a), .13 + .03 * Math.sin(a), .026, 6, 5); }
  for (let k = 0; k < 5; k++) { const x0 = -3.1 + k * 1.24, at = (u, v, o = 0) => { const sag = .30 * Math.sin(PI * u); return [x0 + 1.24 * u, 5.52 - .16 * (1 - Math.abs(2 * u - 1)) * .3 - v * (.16 + sag) - o, .14 + .035 * Math.sin(v * PI * 5) * Math.sin(PI * u) + .05 * v]; }; g.mat(L.CLOTH, 0x7a141c, 60); surf(g, 14, 12, (u, v) => at(u, v)); g.mat(L.CLOTH, 0xc09a48); surf(g, 14, 1, (u, v) => at(u, 1, v * .07)); }
}
/** A chair with its sitter looking along -z. */
const chair = (g) => { g.mat(L.TIMBER, 0x6a3c1e, 190).box(-.20, .425, -.20, .20, SIT, .20); for (const s of [-1, 1]) { g.rod([s * .17, 0, -.18], [s * .165, .43, -.165], .015, .019, 7).rod([s * .185, 0, .24], [s * .18, .45, .195], .015, .019, 7).rod([s * .18, .45, .195], [s * .19, .93, .265], .017, .014, 7); g.rod([s * .168, .20, -.17], [s * .18, .20, .22], .009, .009, 5); } g.box(-.20, .86, .245, .20, .95, .268); for (let i = 0; i < 5; i++) { const x = -.12 + i * .06; g.rod([x, .45, .19], [x * 1.05, .87, .252], .007, .007, 5); } };
/** Keys toward +z, their front edge at z = 0. */
const upright = (g) => {
  const W = .74; g.mat(L.TIMBER, 0x4a2212, 230).box(-W, 0, -.64, W, .62, -.24, 'b').box(-W, .60, -.64, W, .71, .02).box(-W, .71, -.64, W, 1.26, -.22).box(-W - .03, 1.26, -.66, W + .03, 1.31, -.17); for (const s of [-1, 1]) { g.box(s < 0 ? -W : .62, .71, -.22, s < 0 ? -.62 : W, .80, .02); g.push().move(s * .68, 0, -.05).lathe([[.05, 0], [.045, .04], [.028, .10], [.045, .28], [.03, .46], [.05, .60]], 12).pop(); }
  g.mat(L.PAINT, 0xf4ecd8, 230).box(-.61, .71, -.155, .61, .738, .005); g.mat(L.PAINT, 0x0c0a0a, 230); for (let i = 0; i < 51; i++) { const x = -.61 + (i + 1) * 1.22 / 52; if (![2, 6].includes((i + 5) % 7)) g.box(x - .006, .738, -.155, x + .006, .752, -.06); } g.mat(L.PAINT, 0x241008); for (let i = 1; i < 52; i++) g.box(-.61 + i * 1.22 / 52 - .0008, .7382, -.155, -.61 + i * 1.22 / 52 + .0008, .7386, .006);
  g.mat(L.TIMBER, 0x3a1a0e).box(-.42, .86, -.215, .42, .88, -.13); g.mat(L.PAINT, 0xf6f0e0); for (const s of [-1, 1]) g.quad([s < 0 ? -.27 : .01, .88, -.150], [s < 0 ? -.01 : .27, .88, -.150], [s < 0 ? -.01 : .27, 1.21, -.205], [s < 0 ? -.27 : .01, 1.21, -.205]); g.mat(L.PAINT, 0x3a342c); for (const s of [-1, 1]) for (let i = 0; i < 6; i++) for (let k = 0; k < 5; k++) { const y = .915 + i * .046 + k * .0052, z = -.150 - (y - .88) / .33 * .055 + .0012, x = s * .14; g.quad([x - .115, y, z], [x + .115, y, z], [x + .115, y + .0012, z], [x - .115, y + .0012, z]); }
  // a lamp with a green shade that lights the notes and the keys
  g.mat(L.STEEL, 0xb8904a, 230).push().move(.50, 1.31, -.36).lathe([[.07, 0], [.06, .02], [.012, .03], [.010, .22]], 12).pop(); g.rod([.50, 1.53, -.36], [.16, 1.60, -.13], .008, .008, 6); shade(g, .12, 1.52, -.10);
  g.mat(L.TIMBER, 0x3a1a0e, 210).push().move(0, 0, .62).lathe([[.18, .46], [.18, .50], [0, .50]], 18).lathe([[.02, .05], [.02, .46]], 8).lathe([[.17, 0], [.17, .03], [.03, .06]], 14).pop();
};
const shade = (g, x, y, z) => { g.mat(L.PAINT, 0x1c4a34, 230).push().move(x, y, z).lathe([[.105, 0], [.075, .055], [.022, .085], [0, .087]], 16); g.mat(L.PAINT, 0xffe0b0, 220); g.glow = 150; g.sphere(0, .018, 0, .024, 8, 6); g.glow = 0; g.pop(); };
/** Drums and noises; the man stands behind them, at z = .60. */
const kit = (g) => {
  const drum = (r, h, c) => { g.mat(L.PAINT, c, 200).lathe([[r, 0], [r, h]], 24, true); g.mat(L.TIMBER, 0x8a5a2a, 200).lathe([[r + .012, 0], [r + .012, .03], [r - .01, .03]], 24, true).lathe([[r - .01, h - .03], [r + .012, h - .03], [r + .012, h]], 24, true); g.mat(L.PAINT, 0xe8dcc0).lathe([[r, h - .004], [0, h - .004]], 24, true).lathe([[0, .004], [r, .004]], 24, true); };
  g.push().move(0, .42, -.38).rotX(PI / 2); drum(.40, .32, 0x7a1c1c); g.pop(); g.push().move(-.30, .80, .06).rotX(.10); drum(.18, .13, 0xc0a050); g.pop(); g.mat(L.STEEL, 0x8a8a88); for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + .4; g.rod([-.30, .78, .06], [-.30 + Math.cos(a) * .24, 0, .06 + Math.sin(a) * .24], .009, .009, 5); }
  g.rod([.34, .62, -.30], [.34, 1.16, -.30], .008, .008, 6); g.mat(L.STEEL, 0xd0a848, 240).push().move(.34, 1.16, -.30).rotX(.16).lathe([[.20, 0], [.06, .018], [.045, .045], [0, .05]], 26).lathe([[0, .046], [.042, .040], [.06, .014], [.20, -.003]], 26).pop();
  g.mat(L.TIMBER, 0x5a3018).box(.46, .74, -.16, 1.02, .78, .26); for (const x of [.49, .99]) for (const z of [-.13, .23]) g.rod([x, 0, z], [x, .74, z], .018, .018, 6); g.mat(L.BARK, 0x4a2e1a); for (const x of [.56, .68]) g.push().move(x, .78, .08).rotX(0).scale(1, .8, 1).lathe([[.055, 0], [.05, .03], [.03, .05], [0, .056]], 12).pop(); g.mat(L.STEEL, 0xc8a050, 240).push().move(.86, .78, .02).lathe([[.05, 0], [.04, .035], [.02, .05], [0, .052]], 12).pop(); g.mat(L.PAINT, 0xb8a060).rod([.80, .80, .16], [.96, .80, .18], .014, .014, 8);
  g.mat(L.STEEL, 0x6a6a68).rod([-.80, 0, -.24], [-.80, 2.18, -.24], .014, .014, 6).rod([-.84, 2.16, -.24], [-.22, 2.16, -.24], .012, .012, 6); g.rod([.10, 1.10, -.52], [.10, 1.52, -.44], .008, .008, 6); shade(g, .10, 1.50, -.38);
};
const iron = (g) => { g.mat(L.STEEL, 0x9a9a98, 210); for (let i = 0; i < 8; i++) { const y = (k) => -k * .14, z = (k) => .012 * Math.sin(k * 1.9); g.quad([-.27, y(i + 1), z(i + 1)], [.27, y(i + 1), z(i + 1)], [.27, y(i), z(i)], [-.27, y(i), z(i)]); } };

/** Light on its way to the screen, seen in the smoke: slices of it, one behind the other. */
function beam(S, n = 22) {
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-.5, -.5, 0, .5, -.5, 0, .5, .5, 0, -.5, .5, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('iZ', new THREE.InstancedBufferAttribute(Float32Array.from({ length: n }, (_, i) => .25 + (i + .5) / n * 7.0), 1)); g.instanceCount = n; const [w, h, y] = SCREEN;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: S.U, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, vertexShader: `attribute float iZ; varying vec2 vU; varying vec3 vP; void main(){ float k=iZ/${PORT[2].toFixed(1)}; vec3 a=vec3(position.xy*vec2(${w.toFixed(2)},${h.toFixed(2)})*(1.-k)+vec2(0.,mix(${y.toFixed(2)},${PORT[1].toFixed(2)},k)),iZ); vU=position.xy+.5; vP=a; gl_Position=projectionMatrix*viewMatrix*vec4(a,1.); }`,
    fragmentShader: `precision highp float; varying vec2 vU; varying vec3 vP; uniform sampler2D uPic; uniform float uScreen,uT,uFilm; uniform vec3 uTint; ${HASH} void main(){ vec2 e=abs(vU-.5)*2.; float a=smoothstep(1.,.86,e.x)*smoothstep(1.,.84,e.y),s=ns(vP.xy*1.1+vP.z*vec2(.55,.40)+uT*vec2(.05,-.035))*.6+ns(vP.xy*2.7+vP.z*vec2(-.9,.8)+uT*vec2(-.07,-.06))*.4; vec3 p=textureLod(uPic,vU,4.).rgb; p=pow(mix(p,vec3(dot(p,vec3(.10,.42,.48)))*uTint,uFilm),vec3(2.2)); gl_FragColor=vec4(p*uScreen*a*(.25+1.5*s*s)*${(.17 / n).toFixed(5)},1.); }` }));
  m.frustumCulled = false; m.renderOrder = 8; S.scene.add(m); return m;
}

export class Room {
  constructor(app) {
    const S = this.S = new Stage(app.figs, { fs: FS, noshade: true, eye: [MINE[0], 1.25, MINE[1]], to: [0, 3, 0], uniforms: { uPic: { value: null }, uScreen: { value: 0 }, uLit: { value: new THREE.Vector4(1, 1, 1, 1) }, uL1: { value: new V3() }, uL2: { value: new V3() }, uT: { value: 0 } } }); S.cam.near = .08; S.cam.far = 80; S.set(shell, 98304);
    // the musicians: he and she turn toward the front, and so half away from the audience
    const frame = (x, z, r) => { const c = Math.cos(r), s = Math.sin(r); return { r, at: (a, b, d) => [x + c * a + s * d, b, z - s * a + c * d] }; }; const A = this.A = frame(-2.80, .82, .80), B = this.B = frame(2.62, .95, -.62); S.set(g => { g.push().move(-2.80, 0, .82).rotY(A.r); upright(g); g.pop(); g.push().move(2.62, 0, .95).rotY(B.r); kit(g); g.pop(); }, 32768); S.U.uL1.value.set(...A.at(.12, 1.53, -.10)); S.U.uL2.value.set(...B.at(.10, 1.51, -.38)); this.iron = S.props(iron, 1);
    this.lady = S.who('woman', .98, [0xf2ece0, 0x2a2c36, 0x2a2628, 0xe2b494, 0x4a2c1a, 3]); this.man = S.who('man', 1.0, [0x3a3432, 0x2a2828, 0x2a2628, 0xd8a888, 0x3a2a1e, 3]); this.hand = [[0, 0], [0, 0]]; this.sheet = 0;
    this.folk = []; this.chairs(); this.beam = beam(S); this.papers();
  }
  /** A sheet of paper or a board on the wall, w by h metres. */
  card(c, w, h, p, ry, glow = 0) { const { S } = this, t = c.isTexture ? c : new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 4; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({ uniforms: { ...S.U, uMap: { value: t }, uGlow: { value: glow } }, vertexShader: VM, fragmentShader: FS, defines: { MAP: 1 }, side: THREE.DoubleSide })); m.position.set(...p); m.rotation.y = ry; m.frustumCulled = false; S.scene.add(m); return m; }
  papers() {
    const draw = (w, h, fn) => { const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = w; c.height = h; g.textAlign = 'center'; g.textBaseline = 'middle'; fn(g, w, h); return c; }, type = (g, t, y, s, W, col, face = '"League Gothic", "Oswald", "Arial Narrow", sans-serif') => { do g.font = `${s}px ${face}`; while (g.measureText(t).width > W && (s -= 2)); g.fillStyle = col; g.fillText(t, g.canvas.width / 2, y); };
    const exit = draw(256, 96, (g, w, h) => { g.fillStyle = '#1a0403'; g.fillRect(0, 0, w, h); type(g, 'EXIT', h * .54, 84, 220, '#ff3a20'); }); for (const s of [-1, 1]) this.card(exit, .44, .165, [s * 3.66, 2.62, -.02], 0, 200);
    const bill = (bg, fg, L, art) => draw(420, 620, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = fg; g.lineWidth = 8; g.strokeRect(16, 16, w - 32, h - 32); art?.(g, w, h); for (const [t, y, s] of L) type(g, t, y * h, s, w * .82, fg); });
    const hills = (g, w, h) => { g.fillStyle = '#c8a860'; g.fillRect(24, h * .30, w - 48, h * .40); g.fillStyle = '#7a8a8c'; g.beginPath(); g.moveTo(24, h * .62); for (const [x, y] of [[.2, .40], [.34, .52], [.5, .34], [.62, .50], [.78, .38], [.94, .60]]) g.lineTo(x * w, y * h); g.lineTo(w - 24, h * .70); g.lineTo(24, h * .70); g.fill(); g.fillStyle = '#4a5a3a'; for (let i = 0; i < 11; i++) { const x = 40 + i * 34; g.beginPath(); g.moveTo(x - 16, h * .70); g.lineTo(x, h * (.58 + .02 * (i % 3))); g.lineTo(x + 16, h * .70); g.fill(); } };
    const ball = (g, w, h) => { g.fillStyle = '#e8d8a8'; g.beginPath(); g.ellipse(w / 2, h * .44, 92, 104, 0, 0, TAU); g.fill(); g.strokeStyle = '#8a2a20'; g.lineWidth = 5; for (const k of [-.6, 0, .6]) { g.beginPath(); g.ellipse(w / 2, h * .44, Math.abs(k) * 92 || 2, 104, 0, 0, TAU); g.stroke(); } g.fillStyle = '#6a4020'; g.fillRect(w / 2 - 17, h * .65, 34, 24); for (const s of [-1, 1]) { g.beginPath(); g.moveTo(w / 2 + s * 60, h * .565); g.lineTo(w / 2 + s * 15, h * .65); g.stroke(); } };
    const B = [bill('#ece2c8', '#7a1c18', [['NEXT WEEK', .13, 92], ['A TRIP TO', .22, 44], ['THE YOSEMITE', .80, 96], ['A TRAVEL PICTURE', .90, 42]], hills), bill('#20344a', '#f0dca0', [['SATURDAY', .12, 100], ['UP IN A', .22, 46], ['BALLOON', .80, 120], ['TWO REELS OF LAUGHTER', .91, 42]], ball), bill('#7a1c18', '#f4e6c4', [['FIVE CENTS', .16, 100], ['ADMITS YOU', .28, 60], ['TO THE WHOLE', .40, 60], ['PROGRAM', .53, 110], ['STAY AS LONG', .72, 54], ['AS YOU LIKE', .82, 54]])], quiet = draw(560, 150, (g, w, h) => { g.fillStyle = '#efe6d0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#7a1c18'; g.lineWidth = 8; g.strokeRect(10, 10, w - 20, h - 20); type(g, 'NO SMOKING', h * .54, 112, w * .86, '#7a1c18'); });
    this.card(B[0], .80, 1.18, [-X + .04, 2.32, 3.25], PI / 2); this.card(B[1], .80, 1.18, [X - .04, 2.32, 3.25], -PI / 2); this.card(B[2], .80, 1.18, [X - .04, 2.32, 5.95], -PI / 2); this.card(quiet, .92, .25, [-X + .04, 2.35, 5.95], PI / 2);
  }
  /** Who has come. Children like the front row. */
  chairs() {
    const { S } = this, r = RNG(1912), C = S.props(chair, ROWS * 11), hats = [], laps = []; let n = 0; const DARK = [0x1c1a20, 0x2a2430, 0x3a2420, 0x24303a, 0x4a3a2a, 0xd8ccb4];
    for (let j = 0; j < ROWS; j++) for (let i = 0; i < 11; i++) {
      const x = (i - 5) * WIDE, z = NEAR + STEP * j; put(C, n++, [x, 0, z], (r() - .5) * .05); const u = r(), v = r(), w = r(), here = j * 11 + i, front = here === 4 * 11 + 6; if (j === 5 && i === 6 || !front && u < (j ? .15 : .05) || j === 5 && (i < 3 || i > 9)) continue;
      const kid = j < 1 ? v < .75 : j < 4 && v < .12, kind = front ? 'woman' : kid ? (w < .6 ? 'boy' : 'girl') : w < .54 ? 'man' : 'woman', s = kid ? .70 + .14 * r() : (j === 4 && i > 2 && i < 9 ? .90 : .95) + .07 * r(), b = S.who(kind, s, front ? [0x5a6a7c, 0x2c3444, 0xe4dcc8, , 0x3a2416, 0] : undefined, j < 2 ? 1 : 0), f = b.f; Object.assign(b, { at: [x + (r() - .5) * .04, z], row: j, lag: .05 + .45 * r(), nerve: .12 + .5 * r(), late: here !== 48 && r() < .16 ? 4 + 5 * r() : -1, kid, turn: (r() - .5) * .16, kindly: r() }); f.sd = r() * 9;
      if (kind === 'woman') { if (front || r() < .72) { f.a[29] = 0; b.hat = hats.length; b.wait = front ? 5.0 : .7 + 3.4 * r(); hats.push(f.a[26] = front ? 0xe4dcc8 : DARK[Math.floor(r() * 6)]); } else f.a[29] = 3; } else if (kind === 'man') { f.a[29] = 3; if (r() < .7) { b.lap = laps.length; laps.push(b); } } else if (kind === 'girl') f.a[29] = 2; else f.a[29] = 3; this.folk.push(b);
    }
    const paint = (m, l) => l.forEach((c, i) => m.setColorAt(i, new THREE.Color().setHex(c))); this.hats = S.props(g => pictureHat(g, 1), hats.length); paint(this.hats, hats); this.laps = S.props(hat, laps.length);
  }
  /** Everybody in the hall. t: seconds since the visitor sat down; asked: how long ago the ladies were asked to take off their hats; mood(name, lag): how strongly something is felt, 0 to 1; sway: which way a picture leans, how far back. */
  people(t, dt, asked, mood, sway = [0, 0]) {
    for (const b of this.folk) {
      const { f, lag } = b, on = (k) => { const v = mood(k, lag); return v > 0 ? smooth(b.nerve - .1, b.nerve + .2, v) : 0; }, laugh = on('laugh'), gasp = on('gasp'), clap = on('clap'), up = b.late < 0 ? 1 : smooth(b.late, b.late + 1.1, t), wild = b.kid && b.row < 1 && b.kindly < .4 ? on('wild') : 0, sad = f.kind.name === 'woman' ? on('sad') : 0, s = f.s; still(b);
      const look = Math.sin(t * .23 + f.sd * 5) * Math.sin(t * .11 + f.sd), side = smooth(.55, .8, Math.abs(look)) * Math.sign(look) * (1 - Math.max(laugh, gasp)); b.sit = up * (1 - wild); b.look = 1; b.yaw = .55 * side + (up < 1 ? .6 * Math.sin(t * .7 + f.sd) : 0); b.lean = .05 + .09 * gasp - .09 * laugh + .045 * laugh * Math.sin(t * 25 + f.sd * 3) + .05 * Math.sin(t * .17 + f.sd * 2) * (1 - gasp); b.pitch = -.80 * Math.atan2(1.9, b.at[1]) * (1 - Math.abs(side)) - .16 * laugh + .30 * sad;
      seat(f, SIT); b.stand(b.at[0], b.at[1] - .10 * (1 - up), b.turn); f.y = lerp(0, SIT + .06 - .92 * s, up) + wild * (.92 * s - .06); if (b.sit > .5) { if (gasp > .1) for (const q of [-1, 1]) b.hold(q, [q * .055, 1.50, -.17], gasp * (b.kindly > .4 || q > 0 ? 1 : 0), true); else if (laugh > .3 && b.kindly > .62) b.hold(1, [.17, 1.10 + .15 * Math.abs(Math.sin(t * 7 + f.sd)), -.36], laugh, true); if (sad > .1) b.hold(1, [.045, 1.62, -.15], sad, true); }
      if (clap > .1) b.joy = .6 * clap; if (wild > .4) for (const q of [-1, 1]) b.hold(q, [q * .24, 1.75 + .12 * Math.sin(t * 9 + q), -.22], 1, true);
      if (b.hat !== undefined) { const u = asked - b.wait, k = smooth(.30, 1.25, u), own = (a, c, d) => (1 - k) ** 2 * a + 2 * k * (1 - k) * c + k * k * d, p = [0, own(1.758, 2.10, 1.085), own(.006, -.42, -.30)]; f.a[29] = u < .3 ? 0 : 3; if (u > -.5 && u < 1.9) { const w = smooth(-.5, 0, u) * smooth(1.9, 1.4, u); for (const q of [-1, 1]) b.hold(q, [q * .215, p[1] + .02, p[2] - .02], w, true); } b.brim = u > .3 ? [p, .30 * Math.sin(PI * k)] : null; }
      b.pose(t, dt); if (b.hat !== undefined) { if (b.brim) put(this.hats, b.hat, b.out(b.brim[0]), f.r, b.brim[1], 0, s); else away(this.hats, b.hat); } if (b.lap !== undefined) { if (up > .98) put(this.laps, b.lap, b.out([.02, 1.055, -.27]), f.r + 1, .1, .05, s); else away(this.laps, b.lap); }
      const [x, y] = sway, k = up * (.7 + .5 * b.kindly) * (1 - wild); if (Math.abs(x) + Math.abs(y) > .004) tip(b, [f.x, f.y + .92 * s, f.z], f.r, y * k, x * k);
    }
  }
  /** The pianist plays what is heard: keys [left, right], strong: how hard the last stroke was, a moment ago. The effects man does what he is needed for: act [kind, seconds since, how long]. */
  music(t, dt, keys, act) {
    const { lady, man, A, B, hand } = this, Y = .775, key = (m) => clamp((m - 28) / 75) * 1.22 - .61; still(lady); lady.sit = 1; seat(lady.f, .5); const o = A.at(0, 0, .60); lady.stand(o[0], o[2], A.r); lady.f.y = .50 + .06 - .92 * lady.f.s; lady.look = 1; const up = .5 + .5 * Math.sin(t * .31); lady.yaw = -.50 * up; lady.pitch = -.42 * up + .12; lady.lean = .10 + .03 * Math.sin(t * 1.7);
    [-1, 1].forEach((s, i) => { const [m, ago] = keys[i], h = hand[i]; if (m) h[0] += (key(m) - h[0]) * Math.min(1, dt * 16); const lift = m ? .055 * smooth(.02, .16, ago) * smooth(.9, .3, ago) : .03; h[1] += (lift - h[1]) * Math.min(1, dt * 30); lady.hold(s, A.at(h[0], Y + h[1], -.03)); }); lady.pose(t, dt);
    still(man); const p = B.at(.02, 0, .62), [kind, ago, len] = act || ['', 9, 0], own = (s, x, y, z) => man.hold(s, B.at(x, y, z)); man.stand(p[0], p[2], B.r); man.look = 1; man.yaw = .30; man.pitch = -.30; man.lean = .06; const beat = (r) => .5 + .5 * Math.sin(ago * r), live = ago < len + .3; let shake = 0;
    if (kind === 'thunder' && live) { shake = smooth(len + .3, len * .4, ago); own(-1, -.62, 1.24 + .03 * Math.sin(t * 40), -.16); own(1, -.40, 1.24 + .03 * Math.sin(t * 40), -.14); man.yaw = -.5; } else if (kind === 'roll' && live) { own(-1, -.36, .99 + .05 * beat(42), .12); own(1, -.24, .99 + .05 * beat(42 * 1.07 + 2), .12); man.pitch = .2; } else if ((kind === 'shells' || kind === 'chain') && live) { own(1, .68, .86 + .07 * beat(22), .10); own(-1, .56, .86 + .07 * beat(22 + .001) * -1 + .07, .10); man.yaw = .6; man.pitch = .25; } else if ((kind === 'slide' || kind === 'toot' || kind === 'quack' || kind === 'wind') && live) { man.hold(1, [.03, 1.555, -.17], 1, true); man.hold(-1, [-.02, 1.50, -.30 - .10 * beat(5)], 1, true); } else if (ago < .6) { const k = smooth(.0, .5, ago), c = kind === 'crash'; own(1, c ? .34 : -.24, lerp(c ? 1.24 : .98, 1.45, k), c ? -.18 : .10); own(-1, -.38, .98 + .10 * k, .14); } else { own(1, .02, 1.02, .20); own(-1, -.34, 1.02, .16); }
    man.pose(t, dt); this.sheet += (shake - this.sheet) * Math.min(1, dt * 9); put(this.iron, 0, B.at(-.52, 2.14, -.24), B.r, this.sheet * .10 * Math.sin(t * 31), this.sheet * .04 * Math.sin(t * 23));
  }
}
