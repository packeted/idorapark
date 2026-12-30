// What the films share: how people get from one place to another, sky, trees and signboards, a bowler hat, and a train of 1912.
import * as THREE from './three.js';
import { L } from './mat.js';
import { Figures } from './people.js';
import { HASH } from './film.js';
import { clamp, lerp, smooth, RNG, TAU } from './util.js';
const PI = Math.PI, M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), W = new THREE.Vector3();
/** A number between 0 and 1 for every n, always the same one. */
export const h1 = (n) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
/** Put the i-th of some props at p, turned by ry, then tipped by rx and rz. */
export const put = (m, i, p, ry = 0, rx = 0, rz = 0, s = 1, sy = s, sz = s) => { Q.setFromEuler(E.set(rx, ry, rz, 'YXZ')); m.setMatrixAt(i, M.compose(V.set(p[0], p[1], p[2]), Q, W.set(s, sy, sz))); m.instanceMatrix.needsUpdate = true; };
/** Between the rows [time, values...] of a table, softly. */
export const row = (T, t) => { let i = 0; while (i < T.length - 2 && t > T[i + 1][0]) i++; const a = T[i], b = T[i + 1], k = smooth(a[0], b[0], t), o = []; for (let j = 1; j < a.length; j++) o.push(lerp(a[j], b[j], k)); return o; };
/** Which way somebody at a has to turn to face b. */
export const face = (a, b) => Math.atan2(a[0] - b[0], a[2] - b[2]);
export const mid = (a, b, k = .5) => a.map((v, i) => lerp(v, b[i], k));
/** Forget every pose of a card before. */
export const still = (b) => { b.free(); b.lean = b.squat = b.yaw = b.pitch = b.look = b.walk = b.stride = b.sit = b.joy = 0; b.fast = 1; };
export const stand = (b, p, r) => { b.stand(p[0], p[2], r); b.f.y = p[1]; };
/** How far somebody has come on a way with given rows, for the legs: they walk where the way moves. */
export const gait = (b, T, t, k = 1) => { const a = row(T, t - .06), c = row(T, t + .06), v = Math.hypot(c[0] - a[0], c[2] - a[2]) / .12; b.walk = v > .12 ? Math.min(1.3, v) : 0; b.f.ph = t * 6.4 * k + b.f.sd; return v; };

// ---- running ------------------------------------------------------------------------------------------
/** Straight from row to row at an even pace, with the corners taken off. */
const line = (T, t) => { let i = 0; while (i < T.length - 2 && t > T[i + 1][0]) i++; const a = T[i], b = T[i + 1], k = clamp((t - a[0]) / (b[0] - a[0] || 1)), o = []; for (let j = 1; j < a.length; j++) o.push(lerp(a[j], b[j], k)); return o; };
export const way = (T, t) => { const a = line(T, t - .14), b = line(T, t), c = line(T, t + .14); return b.map((v, i) => (a[i] + v * 2 + c[i]) / 4); };
/** How many metres of the way lie behind at t. */
const gone = (T, t) => { let d = 0; for (let i = 0; i + 1 < T.length && T[i][0] < t; i++) { const a = T[i], b = T[i + 1]; d += Math.hypot(b[1] - a[1], b[3] - a[3]) * clamp((t - a[0]) / (b[0] - a[0] || 1)); } return d; };
/** Somebody on a way [t, x, y, z]: walks or runs as fast as it asks and looks where it goes; standing, he turns to r. Gives the speed. */
export const go = (b, T, t, r = b.f.r) => {
  still(b); const p = way(T, t), a = way(T, t - .06), c = way(T, t + .06), v = Math.hypot(c[0] - a[0], c[2] - a[2]) / .12, run = smooth(1.6, 2.6, v), on = smooth(.05, .5, v), h = v > .05 ? face(a, c) : r; b.walk = v > .1 ? 1.1 * Math.max(.35, on) : 0; b.fast = 1 + .5 * run; b.f.ph = gone(T, t) * (3.6 - .7 * run) / b.f.s + b.f.sd; p[1] += .05 * run * Math.abs(Math.sin(b.f.ph)); stand(b, p, r + Math.atan2(Math.sin(h - r), Math.cos(h - r)) * on); return v;
};
/** Turn a whole figure over, about its hips: a dive, a fall. After its pose. */
export const tip = (b, p, ry, rx, rz = 0) => { Q.setFromEuler(E.set(rx, ry, rz, 'YXZ')); M.compose(V.set(...p), Q, W.set(1, 1, 1)); Figures.ride(b.f, M, 0, -.92 * b.f.s, 0, 0, 0); };
/** A round thing on its rim, rolling along h: turned over by w from upright, spun by a. */
export const roll = (m, i, p, h, a, w = 0, s = 1) => { Q.setFromEuler(E.set(PI / 2 + w, h, 0, 'YXZ')); Q.multiply(Q2.setFromEuler(E.set(0, a, 0))); m.setMatrixAt(i, M.compose(V.set(...p), Q, W.set(s, s, s))); m.instanceMatrix.needsUpdate = true; };
/** Out of the picture. */
export const away = (m, i = 0) => put(m, i, [0, -999, 0]);

// ---- round about ----------------------------------------------------------------------------------------
/** Clouds behind everything; tone: how light at the horizon and how much lighter the clouds are. */
export const sky = (S, base = .86, more = .12, seed = 3) => { const u = { b: { value: base }, m: { value: more } }, m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: u, vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,.9999,1.); }', fragmentShader: `precision highp float; varying vec2 vUv; uniform float b,m; ${HASH} void main(){ float c=fb(vUv*vec2(3.,7.)+${seed.toFixed(1)}); gl_FragColor=vec4(vec3(b+m*smoothstep(.45,.75,c)-.10*vUv.y),1.); }`, depthWrite: false, depthTest: false })); m.frustumCulled = false; m.renderOrder = -1; S.scene.add(m); return u; };
export const tree = (g, r, x, y, z, h, lean = 0) => { const n = 46, X = (k) => x + lean * k * k; g.mat(L.TIMBER, 0x4a3a2a).rod([x, y - .5, z], [X(.55), y + h * .55, z], h * .035, h * .018, 7); g.mat(L.LEAFLIT, 0x46562e); for (let i = 0; i < n; i++) { const a = r() * TAU, v = r() * 2 - 1, e = Math.sqrt(1 - v * v), o = i < 12 ? .45 : .8 + r() * .25, k = h * (i < 12 ? .13 + r() * .05 : .045 + r() * .06), q = .67 + .25 * v * o; g.push().move(X(q) + Math.cos(a) * e * o * h * .30, y + h * q, z + Math.sin(a) * e * o * h * .30).rotX(r() * 3).rotY(r() * 6).scale(k * 1.3, k * .8, k * 1.15).sphere(0, 0, 0, 1, 7, 5).pop(); }
  g.mat(L.TIMBER, 0x4a3a2a); for (let i = 0; i < 5; i++) { const a = i * 1.26 + r(); g.rod([X(.42), y + h * (.36 + i * .03), z], [X(.6) + Math.cos(a) * h * .17, y + h * (.60 + r() * .1), z + Math.sin(a) * h * .17], h * .012, h * .006, 5); } };
/** A painted board, w by h metres, its middle at p. */
export const board = (S, text, w, h, p, ry = 0, o = {}) => {
  const c = document.createElement('canvas'), g = c.getContext('2d'), k = Math.min(900 / w, 420 / h); c.width = Math.round(w * k); c.height = Math.round(h * k); g.fillStyle = o.bg || '#e6dfcc'; g.fillRect(0, 0, c.width, c.height); if (o.rim) { g.strokeStyle = o.fg || '#1c1a18'; g.lineWidth = c.height * .03; g.strokeRect(c.height * .05, c.height * .05, c.width - c.height * .1, c.height * .9); } g.fillStyle = o.fg || '#1c1a18'; g.textAlign = o.left ? 'left' : 'center'; g.textBaseline = 'middle'; const T = text.split('\n'), H = c.height / T.length; T.forEach((t, i) => { let s = H * (o.big || .84); do g.font = `${s -= 2}px "League Gothic", "Oswald", "Arial Narrow", sans-serif`; while (g.measureText(o.fit || t).width > c.width * .90); g.fillText(t, o.left ? c.width * .05 : c.width / 2, H * (i + .54)); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { t: { value: t }, l: { value: o.lit ?? .92 } }, vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'precision highp float; varying vec2 vUv; uniform sampler2D t; uniform float l; void main(){ gl_FragColor=vec4(texture2D(t,vUv).rrr*l,1.); }' })); m.position.set(...p); m.rotation.y = ry; m.frustumCulled = false; S.scene.add(m); return m;
};
/** A bowler, with a bow on its band. */
export const hat = (g) => { g.mat(L.CLOTH, 0x18181c, 170).lathe([[0, -.004], [.130, .010], [.142, .022], [.138, .026], [.092, .010], [.090, .060], [.076, .098], [.044, .118], [0, .122]], 18); g.mat(L.CLOTH, 0x6a665c).lathe([[.093, .012], [.092, .036]], 18, true).box(.086, .012, -.024, .104, .040, .024); };

// ---- a train ----------------------------------------------------------------------------------------------
export const engine = (g) => { // an American type with two pairs of tall driving wheels; its front at z = 0, running along +z
  const black = () => g.mat(L.PAINT, 0x26282c, 210), steel = () => g.mat(L.PAINT, 0xb8b4aa, 230), along = (y, z, prof, seg = 20) => g.push().move(0, y, z).rotX(-PI / 2).lathe(prof, seg).pop();
  black(); along(2.78, -1.45, [[0, 0], [.60, 0], [.80, .05], [.80, 1.45], [.74, 1.46], [.74, 6.2], [.80, 6.25]]); g.mat(L.PAINT, 0x3a3c40, 220); along(2.78, -1.40, [[0, -.07], [.30, -.06], [.56, 0], [.56, .05]]); steel(); for (const z of [-3.1, -4.4, -5.8]) along(2.78, z, [[.752, 0], [.758, .02], [.758, .07], [.752, .09]]); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; g.sphere(Math.cos(a) * .66, 2.78 + Math.sin(a) * .66, -1.43, .03, 5, 4); }
  black(); g.push().move(0, 3.5, -2.2).lathe([[.26, 0], [.21, .12], [.20, .62], [.27, .92], [.29, 1.0], [.23, 1.0], [.18, .9]], 16).pop(); g.push().move(0, 3.45, -3.8).lathe([[.36, 0], [.34, .35], [.26, .55], [.10, .66], [0, .68]], 16).pop(); g.push().move(0, 3.45, -5.5).lathe([[.40, 0], [.38, .4], [.30, .62], [.12, .74], [0, .76]], 16).pop(); g.mat(L.PAINT, 0xc8a050, 240).push().move(0, 3.62, -4.65).lathe([[.17, 0], [.15, .10], [.10, .24], [0, .30]], 12).pop();
  black().box(-.30, 3.56, -1.98, .30, 4.10, -1.45); g.mat(L.PAINT, 0xf8f4e4, 240); g.glow = 150; g.push().move(0, 3.83, -1.44).rotX(PI / 2).lathe([[.22, 0], [0, .03]], 18).pop(); g.glow = 0;
  black().box(-1.42, 1.98, -7.6, -.80, 2.04, -1.7).box(.80, 1.98, -7.6, 1.42, 2.04, -1.7); steel(); for (const s of [-1, 1]) g.rod([s * .92, 3.12, -1.8], [s * .92, 3.12, -7.5], .022, .022, 6); black(); // the cab
  g.box(-1.45, 1.4, -9.7, 1.45, 2.72, -7.6).box(-1.45, 3.62, -9.7, 1.45, 3.85, -7.6); for (const s of [-1, 1]) for (const z of [-7.68, -8.65, -9.62]) g.box(s * 1.40 - .05, 2.7, z - .06, s * 1.40 + .05, 3.64, z + .06); g.push().move(0, 3.84, -8.65).scale(1, .22, 1).rotX(PI / 2).lathe([[0, -1.15], [1.55, -1.15], [1.55, 1.15], [0, 1.15]], 24, true, PI, TAU).pop(); g.mat(L.PAINT, 0x0a0a0c).box(-1.38, 2.7, -7.64, 1.38, 3.62, -7.6);
  black().box(-1.22, 1.05, -.95, 1.22, 1.28, -.75); g.mat(L.PAINT, 0x3a3630); for (let i = 0; i <= 12; i++) { const u = i / 12 * 2 - 1; g.beam([u * 1.22, 1.05, -.86], [u * (1 - .75 * (1 - Math.abs(u))) * 1.3, .16, -.86 + .95 * (1 - Math.abs(u))], .06, .05); } g.beam([-1.3, .16, -.86], [0, .16, .12], .08, .10).beam([1.3, .16, -.86], [0, .16, .12], .08, .10); steel().push().move(0, 1.18, -.70).rotX(PI / 2).lathe([[.10, 0], [.08, .16], [0, .18]], 10).pop();
  black(); for (const s of [-1, 1]) { along1(g, s * 1.10, 1.12, -1.75, .40, 1.15); g.box(s * 1.10 - .34, 1.52, -2.85, s * 1.10 + .34, 1.98, -1.8); } g.box(-.62, 1.0, -9.6, .62, 1.9, -1.2);
};
const along1 = (g, x, y, z, r, l) => g.push().move(x, y, z).rotX(-PI / 2).lathe([[0, -.05], [r * .8, -.04], [r, 0], [r, l], [r * .8, l + .04], [0, l + .05]], 16).pop();
/** Its wheels and rods. o: where its front stands; h: which way it points; d: metres it has run (turned: how far the driving wheels have turned, if they slide). */
export const wheels = (S) => {
  const drive = S.props(g => { g.push().rotZ(PI / 2).mat(L.PAINT, 0xc8c4b8, 230).lathe([[1.02, -.07], [1.09, -.05], [1.12, .06], [1.02, .07]], 30, true); g.mat(L.PAINT, 0x34363a, 210).lathe([[.93, -.05], [1.02, -.06], [1.02, .06], [.93, .05], [.93, -.05]], 30, true).lathe([[0, -.12], [.18, -.12], [.18, .12], [0, .12]], 14, true); g.pop(); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; g.beam([0, Math.cos(a) * .15, Math.sin(a) * .15], [0, Math.cos(a) * .95, Math.sin(a) * .95], .07, .05, [1, 0, 0], false); } g.push().rotX(PI).box(-.05, .45, -.5, .05, .92, .5).pop(); }, 4), small = S.props(g => { g.push().rotZ(PI / 2).mat(L.PAINT, 0x5a5854, 220).lathe([[0, -.06], [.40, -.06], [.47, 0], [.47, .05], [0, .06]], 18).pop(); }, 4), rod1 = S.props(g => { g.mat(L.PAINT, 0xd0ccc0, 240).box(-.035, -.07, -2.72, .035, .07, .12); }, 2), rod2 = S.props(g => { g.mat(L.PAINT, 0xd0ccc0, 240).box(-.03, -.06, -.1, .03, .06, 2.75); }, 2);
  return Object.assign((o, h, d, turned = d) => { const c = Math.cos(h), s = Math.sin(h), loc = (x, y, z) => [o[0] + c * x + s * z, o[1] + y, o[2] - s * x + c * z], w = -turned / 1.10; for (let i = 0; i < 4; i++) { const sd = i % 2 ? 1 : -1; put(drive, i, loc(sd * .80, 1.10, i < 2 ? -4.9 : -7.5), h, -w); put(small, i, loc(sd * .78, .47, i < 2 ? -1.35 : -3.15), h, -d / .47); } for (const i of [0, 1]) { const sd = i ? 1 : -1, a = w + (i ? PI / 2 : 0), y = 1.10 + .33 * Math.cos(a), z = .33 * Math.sin(a); put(rod1, i, loc(sd * .98, y, -4.9 + z), h); put(rod2, i, loc(sd * 1.06, y, -4.9 + z), h, -Math.atan2(1.12 - y, 2.6)); } }, { parts: [drive, small, rod1, rod2] });
};
export const tender = (g) => { g.mat(L.PAINT, 0x24262a, 210).box(-1.42, 1.15, -7.2, 1.42, 2.95, 0).box(-1.5, .98, -7.3, 1.5, 1.17, .1); g.mat(L.PAINT, 0xb8a060, 220); for (const s of [-1, 1]) { g.box(s * 1.425 - .004, 1.26, -7.1, s * 1.425 + .004, 1.29, -.1).box(s * 1.425 - .004, 2.82, -7.1, s * 1.425 + .004, 2.85, -.1); } g.mat(L.ROCK, 0x1a1a1c); const r = RNG(4); for (let i = 0; i < 60; i++) { g.push().move(-1.1 + r() * 2.2, 2.9 + r() * .35, -3.6 + r() * 3.2).rotY(r() * 6).scale(.24, .18, .22).sphere(0, 0, 0, 1, 5, 4).pop(); } trucks(g, [-1.3, -5.9]); };
const trucks = (g, l) => { for (const z of l) { g.mat(L.PAINT, 0x2a2826).box(-.95, .45, z - 1.3, .95, .75, z + 1.3); for (const s of [-1, 1]) for (const d of [-.9, .9]) g.push().move(s * .76, .46, z + d).rotZ(PI / 2).mat(L.PAINT, 0x4a4844, 220).lathe([[0, -.06], [.40, -.06], [.46, 0], [.46, .05], [.40, .06], [0, .06]], 16).pop(); } };
export const coach = (g) => { // a day coach of wood, twenty metres long
  const c = 0x5a2a20; g.mat(L.VGROOVE, c).box(-1.48, 1.12, -19.6, 1.48, 2.05, -.4).box(-1.48, 2.92, -19.6, 1.48, 3.20, -.4); g.mat(L.PAINT, 0x8a7a5a).box(-1.52, 2.03, -19.6, 1.52, 2.09, -.4); g.mat(L.VGROOVE, c); for (const s of [-1, 1]) for (let i = 0; i <= 16; i++) { const z = -.55 - i * 1.18; g.box(s * 1.44 - .05, 2.05, z - .20, s * 1.44 + .05, 2.95, z + .13); } g.mat(L.PAINT, 0x14120e, 250).box(-1.41, 2.05, -19.5, 1.41, 2.95, -.6); g.mat(L.PAINT, 0x4a4640).box(-1.60, 3.20, -20, 1.60, 3.32, 0); g.push().move(0, 3.32, 0); g.quad([-1.6, 0, 0], [-1.6, 0, -20], [-.85, .34, -20], [-.85, .34, 0]).quad([1.6, 0, -20], [1.6, 0, 0], [.85, .34, 0], [.85, .34, -20]).quad([-1.6, 0, 0], [-.85, .34, 0], [.85, .34, 0], [1.6, 0, 0]); g.box(-.85, .34, -19.8, .85, .70, -.2).box(-.95, .70, -20, .95, .78, 0); g.pop(); g.mat(L.PAINT, 0xb8a878); for (const s of [-1, 1]) for (let i = 0; i < 16; i++) g.box(s * .86 - .01, 3.76, -1.6 - i * 1.18, s * .86 + .01, 3.94, -.9 - i * 1.18);
  g.mat(L.PAINT, 0x2a2624).box(-1.4, .85, -20, 1.4, 1.12, 0); trucks(g, [-2.4, -17.6]); };
