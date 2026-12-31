// "Mlle. Marzella's Cockatoos", from the souvenir card of the Idora Park Carnival. The card shows a lace dress and a row of birds along either arm. What they did for the audience is not recorded: the round over
// the heads, the hoop, the bell and the crown of birds are guesses after what such acts did, and so is the bird that comes to the visitor's arm.
import * as THREE from './three.js';
import { L } from './mat.js';
import { Geo } from './geo.js';
import { curve, loft, surf } from './forms.js';
import { Figures, Pose } from './people.js';
import { make, over, wait } from './games.js';
import { HOOP, BELL } from './park3.js';
import { Turn, ease, mix, wrap } from './turn.js';
import { RNG, clamp, lerp, smooth, TAU } from './util.js';
const PI = Math.PI, N = 11, NIL = new THREE.Matrix4().makeScale(0, 0, 0), V3 = THREE.Vector3, M4 = THREE.Matrix4;
const WHITE = 0xfbf8f0, SULPHUR = 0xf0cd3a, HORN = 0x2b2928;
/** A tube through rows of [x, y, z, half width, half height], smoothed. */
const tube = (g, T, n, per, o = {}) => { const S = curve(T, per); return loft(g, S.map(p => p.slice(0, 3)), S.map(p => [Math.max(.001, p[3]), Math.max(.001, p[4])]), n, o); };
/** The hooked beak, the eyes in their bare rings and the raised crest, at a head whose middle is at y, z. */
function face(g, y, z) {
  g.mat(L.PAINT, HORN, 235); tube(g, [[0, y + .006, z - .034, .0195, .0165], [0, y + .008, z - .056, .0185, .0155], [0, y - .002, z - .077, .0140, .0120], [0, y - .022, z - .084, .0080, .0070], [0, y - .035, z - .079, .0015, .0015]], 12, 4, { up: [1, 0, 0] }); tube(g, [[0, y - .016, z - .034, .0085, .0125], [0, y - .023, z - .054, .0070, .0100], [0, y - .024, z - .066, .0030, .0030]], 10, 3, { up: [1, 0, 0] });
  for (const s of [-1, 1]) { g.mat(L.PAINT, 0xd9dde0, 90).push().move(s * .0395, y + .012, z - .017).scale(.40, 1, 1); g.sphere(0, 0, 0, .0112, 12, 8); g.pop(); g.mat(L.ENAMEL, 0x140d0a, 250).sphere(s * .0408, y + .012, z - .018, .0064, 10, 8); g.mat(L.HIDE, 0xf6eeb8, 60).push().move(s * .036, y - .006, z + .002).scale(.5, 1, 1.1); g.sphere(0, 0, 0, .017, 10, 7); g.pop(); }
  for (let i = 0; i < 7; i++) { const a = -.30 + i * .19, l = .050 + .0055 * i, b = [0, y + .036 - .0011 * i * i * .5, z - .020 + i * .0060], w = (i % 2 ? 1 : -1) * .0035, p = (k, c) => [w * k, b[1] + Math.cos(a) * l * k + c, b[2] + Math.sin(a) * l * k - c * 1.1]; g.mat(L.HIDE, i % 2 ? SULPHUR : 0xf5da5c, 70); tube(g, [[0, b[1] - .008, b[2], .0030, .0050], [...p(.4, -.001), .0036, .0080], [...p(.8, .002), .0030, .0074], [...p(1.05, .010), .0012, .0022]], 7, 3, { up: [0, 0, 1] }); }
}
/** A bird sitting; its feet are at the origin and it looks along -z. */
function cockatoo() {
  const g = new Geo(8192); g.mat(L.HIDE, WHITE, 60); tube(g, [[0, -.060, .128, .014, .018], [0, -.015, .098, .036, .034], [0, .050, .058, .057, .056], [0, .125, .024, .063, .064], [0, .195, .002, .055, .057], [0, .250, -.010, .041, .044], [0, .290, -.016, .040, .042], [0, .325, -.022, .0425, .046], [0, .350, -.022, .035, .038], [0, .364, -.021, .018, .020], [0, .3675, -.021, .002, .002]], 16, 4, { up: [0, 0, -1] }); face(g, .325, -.022);
  // folded wings, feather over feather, and the tail under them
  const vane = (u, v) => { const k = 1 - .13 * Math.max(0, Math.cos((v * 9 + Math.abs(u - .5) * 3) * TAU)) ** 6 * smooth(.12, .4, v); return [251 * k, 248 * k, 238 * k]; }; for (const s of [-1, 1]) { g.mat(L.HIDE, 0xffffff, 60); tube(g, [[s * .046, .222, -.012, .008, .014], [s * .060, .180, .006, .013, .036], [s * .064, .115, .036, .014, .043], [s * .053, .040, .074, .012, .035], [s * .034, -.030, .112, .008, .022], [s * .018, -.088, .143, .003, .007]], 12, 5, { up: [0, .4, 1], hue: vane }); }
  for (let i = -2; i <= 2; i++) { g.mat(L.HIDE, i % 2 ? 0xf6efcf : WHITE, 60); tube(g, [[i * .006, -.045, .118, .010, .003], [i * .012, -.100, .152, .014, .003], [i * .018, -.150 + Math.abs(i) * .006, .180, .012, .002], [i * .020, -.166 + Math.abs(i) * .007, .188, .003, .001]], 7, 3, { up: [0, 1, -.6] }); }
  for (const s of [-1, 1]) { g.mat(L.HIDE, WHITE, 60); tube(g, [[s * .022, .082, .036, .004, .004], [s * .024, .054, .024, .014, .016], [s * .027, .030, .013, .012, .012], [s * .027, .012, .008, .008, .009]], 11, 4, { up: [0, 0, 1] }); g.mat(L.PAINT, 0x5d5c60, 90).rod([s * .027, .020, .010], [s * .027, .004, .004], .0065, .0075, 7); for (const [x, z] of [[-.007, -.036], [.009, -.034], [-.008, .034], [.008, .032]]) { const m = [s * .027 + x * .7, .009, .004 + z * .55], e = [s * .027 + x, -.007, .004 + z]; g.rod([s * .027, .005, .004], m, .0062, .0056, 6); g.rod(m, e, .0056, .0038, 6); g.rod(e, [e[0], e[1] - .007, e[2] + Math.sign(z) * .003], .0034, .0008, 5); } }
  return g;
}
/** The same bird in the air, along -z, without its wings. */
const trunk = () => make(g => {
  g.mat(L.HIDE, WHITE, 60); tube(g, [[0, .034, -.226, .012, .014], [0, .031, -.212, .034, .036], [0, .027, -.186, .0425, .045], [0, .016, -.150, .038, .041], [0, .006, -.105, .048, .047], [0, -.004, -.02, .062, .058], [0, .000, .07, .050, .043], [0, .008, .15, .024, .018], [0, .011, .19, .012, .007]], 16, 4); g.push().move(0, .027, -.188).rotX(.30).move(0, -.027, .188); face(g, .027, -.188); g.pop();
  for (const s of [-1, 1]) g.mat(L.PAINT, 0x5d5c60, 90).rod([s * .022, -.045, .05], [s * .026, -.050, .125], .007, .008, 6);
  g.mat(L.HIDE, 0xffffff, 60); for (const f of [0, 1]) surf(g, 20, 4, (u, v) => { const a = ((f ? 1 - u : u) - .5) * .70; return [Math.sin(a) * (.04 + .20 * v), .012 - .010 * Math.abs(a) * 4 * v, .15 + (.03 + .17 * v) * Math.cos(a) + (v === 1 ? .010 * Math.cos(a * 45) : 0)]; }, { hue: (u, v) => { const k = 1 - .10 * Math.max(0, Math.cos(u * 7 * TAU)) ** 5; return [250 * k, 246 * k, (232 - 60 * v * (1 - v)) * k]; } });
}, 8192);
/** Half a wing: from the shoulder to the bend, or from the bend to the tips of the feathers. s: 1 right, -1 left. */
const wing = (s, far) => make(g => {
  g.mat(L.HIDE, 0xffffff, 60); for (const f of [0, 1]) surf(g, far ? 26 : 14, 6, (u, v) => { u = f ? 1 - u : u; if (!far) return [s * .205 * u, .020 * Math.sin(PI * Math.min(1, v * 1.15)) * (1 - .3 * u), lerp(-.085, .098, v) - .012 * u + .006 * v * Math.cos(u * 40)]; const a = lerp(-.080, .020, u ** 1.7), b = lerp(.092, .040, u ** 1.4) + .012 * v * u * Math.cos(u * 52); return [s * (.302 * u - .037), .014 * Math.sin(PI * v) * (1 - u) + .020 * u * u - (u < .1 ? .004 : 0), lerp(a, b, v) + .03 * u * u]; }, { hue: (u, v) => { const k = 1 - .15 * smooth(.30, .55, v) * Math.max(0, -Math.cos((far ? 52 : 40) * (f ? 1 - u : u))) ** 4; return f ? [249 * k, 240 * k, 208 * k] : [251 * k, 248 * k, 240 * k]; } });
}, 4096);
/** A smooth way through points, measured along its length. */
function track(P) { const Q = [], per = 12, G = (i) => P[clamp(i, 0, P.length - 1)]; for (let i = 0; i < P.length - 1; i++) { const a = G(i - 1), b = G(i), c = G(i + 1), d = G(i + 2); for (let k = 0; k < per; k++) { const t = k / per; Q.push([0, 1, 2].map(q => .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t))); } } Q.push(P[P.length - 1].slice()); const S = [0]; for (let i = 1; i < Q.length; i++) S.push(S[i - 1] + Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1], Q[i][2] - Q[i - 1][2])); return { Q, S, L: S[S.length - 1], per, i: 0 }; }
function along(T, s, o) { let i = T.i; while (i < T.S.length - 2 && T.S[i + 1] < s) i++; while (i > 0 && T.S[i] > s) i--; T.i = i; const k = clamp((s - T.S[i]) / (T.S[i + 1] - T.S[i] || 1)), a = T.Q[i], b = T.Q[i + 1]; for (let q = 0; q < 3; q++) o[q] = lerp(a[q], b[q], k); return o; }
/** Off with a push, then steadily on, then braking before the perch. */
const pace = (k) => { const a = .10, b = .18, v = 1 / (1 - a / 2 - b / 2); return k < a ? v * k * k / 2 / a : k > 1 - b ? 1 - v * (1 - k) ** 2 / 2 / b : v * (k - a / 2); };

export class Birds {
  constructor({ P, mat, scene, crowd, games, app, nav }) {
    Object.assign(this, { P, crowd, games, app }); const r = this.r = RNG(47), m = this.at = P.marz, f = this.lady = crowd.one('woman', { q: 0 }); Object.assign(f, { x: m.x, y: m.y, z: m.z, r: m.r, s: .98 }); f.a[24] = f.a[25] = f.a[26] = 0xf4eee0; f.a[28] = 0x2a1c14; f.a[29] = 3; f.a[30] = 0;
    const im = (g, n) => { const m = new THREE.InstancedMesh(g.build(), mat, n); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(m); for (let i = 0; i < n; i++) m.setMatrixAt(i, NIL); return m; };
    // sitting, and in the air: the body, then the four halves of the wings
    this.sit = im(cockatoo(), N); this.fly = [trunk(), wing(-1, 0), wing(1, 0), wing(-1, 1), wing(1, 1)].map(g => im(g, N)); this.lace = [-1, 1].map(s => im(this.sleeve(s), 1)); this.lace.push(im(this.train(), 1)); this.bell = im(make(g => { g.mat(L.GOLD, 0xf0c860, 240).lathe([[.052, -.095], [.046, -.080], [.032, -.045], [.024, -.018], [0, -.006]], 14); g.lathe([[0, -.020], [.022, -.030], [.044, -.092]], 14); g.mat(L.STEEL, 0x4a4238).sphere(0, -.098, 0, .013, 7, 5).rod([0, 0, 0], [0, -.09, 0], .003, .003, 4); }), 1); this.bell.castShadow = false;
    // five on her left arm, four on her right, two on the perch
    this.list = Array.from({ length: N }, (_, i) => ({ i, k: i, home: i, s: i > 8 ? .86 : .82 + (i % 3) * .08, p: [0, 0, 0], v: [0, 0, -1], h: 0, pitch: 0, roll: 0, fl: null, ph: r() * TAU, sd: r() * 9, nod: 0, turn: 0 }));
    this.A = [1.6, 1.6]; this.S = [.05, .05]; this.to = { A: [1.6, 1.6], S: [.05, .05], lean: 0, dip: 0, yaw: 0 }; this.lean = this.dip = this.yaw = this.ring = 0; this.guest = null; this.seen = []; this.run = this.show(); this.run.next(); this.M = new M4(); this.B = new M4(); this.Q = new THREE.Quaternion(); this.E = new THREE.Euler(); this.V = new V3(); this.Z = new V3(); this.W = [new M4(), new M4()];
    // the best place before the platform for somebody who wants a bird on the arm
    let best = -9; for (let i = 0; i < 90; i++) { const a = (i % 15 - 7) * .10, d = 2.25 + (i / 15 | 0) * .14, p = this.out([Math.sin(a) * d, 0, -Math.cos(a) * d]); if (!nav.open(p[0], p[2])) continue; let q = 1.2; for (const o of crowd.watch) q = Math.min(q, Math.hypot(o.x - p[0], o.z - p[2])); const v = q - Math.abs(a) * .5 - d * .1; if (v > best) { best = v; this.spot = { x: p[0], z: p[2], r: Math.atan2(p[0] - m.x, p[2] - m.z), room: q }; } }
  }
  sleeve(s) { const g = new Geo(4096), lace = (u, v) => { const k = Math.sin(u * 46) * Math.sin(v * 30) > .2 ? 1 : .86; return [246 * k, 240 * k, 226 * k]; }, fn = (u, v) => { const x = .20 + .30 * u, d = (.15 + .27 * Math.sin(PI * Math.min(1, u * .62 + .30))) * (1 + .10 * Math.sin(u * 19)); return [s * (x + .03 * v), 1.392 - .012 * u - d * v, .045 * Math.sin(u * 13 + 1) * v + (v < .5 ? 0 : .02 * Math.sin(v * 9))]; }; g.mat(L.CLOTH, 0xffffff, 90); surf(g, 18, 8, fn, { hue: lace }); surf(g, 18, 8, (u, v) => fn(1 - u, v), { hue: (u, v) => lace(1 - u, v) }); return g; }
  /** The train of the dress, which the ordinary figure does not have. */
  train() { const g = new Geo(4096), P0 = (t) => [.12 + 1.02 * t, .30 * (1 - t) ** 3 + .022, -.04 - .26 * t * t], w = (t) => .20 + .17 * t, lace = (u, v) => { const k = Math.sin(u * 46) * Math.sin(v * 30) > .2 ? 1 : .86; return [246 * k, 240 * k, 226 * k]; }, fn = (u, v) => { const t = v, c = P0(t), a = (u - .5) * 2, fold = .022 * Math.sin(u * 22 + t * 5) * (1 - .4 * t); return [c[0] - .08 * a * a * t, Math.max(.012, c[1] * (1 - .55 * a * a) + Math.max(0, fold)), c[2] + a * w(t) + .05 * t]; }; g.mat(L.CLOTH, 0xffffff, 90); surf(g, 18, 8, fn, { hue: lace }); surf(g, 18, 8, (u, v) => fn(1 - u, v), { hue: (u, v) => lace(1 - u, v) }); return g; }
  /** A point of her own frame in the world; heights from the platform she stands on. */
  out(p) { const m = this.at, c = Math.cos(m.r), n = Math.sin(m.r); return [m.x + c * p[0] + n * p[2], m.y + p[1], m.z - n * p[0] + c * p[2]]; }
  /** The same for what stands beside the platform; see HOOP in park3.js. */
  low(p) { return this.out([p[0], p[1] - .42, p[2]]); }
  /** Where a bird sits at place k: 0-4 her left arm, 5-8 her right one, 9 and 10 the perch, from 11 on the visitor's arm. */
  place(k) {
    if (k > 10) return this.guest.seat(k - 11); if (k > 8) return this.low([1.75 + (k === 9 ? .22 : -.17), 1.39, -.1]); const s = k < 5 ? -1 : 1, i = k < 5 ? k : k - 5, j = s < 0 ? 0 : 1, d = .11 + i * .125, A = this.A[j], S = this.S[j], z = .98; let x = s * (.19 + d * Math.sin(A) * Math.cos(S)), y = 1.45 - d * Math.cos(A) * Math.cos(S), w = -d * Math.sin(S); const c = Math.cos(this.lean), n = Math.sin(this.lean), Y = y - .94; y = .94 + c * Y + n * w; w = c * w - n * Y; return this.out([x * z, y * z - this.dip, w * z]);
  }
  say(k, p, v = 1, rate = 1) { this.games.say(k, p, v, rate); }
  /** Send bird b through points of the world to place k. o: { t: seconds, tuck: the point where it folds its wings } */
  send(b, pts, k, o = {}) { const T = track([b.p.slice(), ...pts, this.place(k)]); b.fl = { T, t: 0, len: o.t || T.L / 4.6 + .5, k, q0: this.place(k), tuck: o.tuck === undefined ? -1 : T.S[Math.min(T.S.length - 1, (o.tuck + 1) * T.per)] / T.L, x: b.p.slice() }; b.k = -1; this.say('wings', b.p, .8, .92 + .2 * Math.random()); if (Math.random() < .30) this.say('squawk', b.p, .5, .9 + .25 * Math.random()); }
  get up() { let n = 0; for (const b of this.list) if (b.fl) n++; return n; }
  *land() { while (this.up) yield; }
  /** At least so many seconds of preening; and nothing begins while the visitor has the birds. */
  *rest(d) { for (let t = 0; t < d || this.guest;) t += yield; }
  arms(l, r = l, S = .05) { this.to.A[0] = l; this.to.A[1] = r; this.to.S[0] = this.to.S[1] = S; }
  *thank(big) { const G = this.app.gaze; this.to.lean = .34; this.to.dip = .13; this.say('applause', this.out([0, .6, -3.4]), big ? 1 : .7, 1); if (big) this.say('cheer', this.out([0, .8, -3.6]), .5); G?.react('marzella', big ? .95 : .7, ['clap', 'clap', 'clap', 'up'], big ? 3.6 : 2.4); yield* wait(big ? 1.9 : 1.3); this.to.lean = this.to.dip = 0; yield* wait(1); }
  *show() { yield; for (;;) { yield* this.rest(5); yield* this.round(); yield* this.rest(6); yield* this.hoops(); yield* this.rest(6); yield* this.count(); yield* this.rest(6); yield* this.crown(); yield* this.rest(12); } }
  /** Off her arms one after the other, from the hands inward, once round over the heads and home. */
  *round() {
    const G = this.app.gaze, R0 = 5.3; this.arms(1.95); this.to.yaw = .25; yield* wait(.7); for (const [n, i] of [4, 8, 3, 7, 2, 6, 1, 5, 0].entries()) { const b = this.list[i], s = i < 5 ? -1 : 1, R = R0 + (n % 3 - 1) * .5, h = 3.05 + (n * .37) % .8, W = []; for (let j = 1; j < 8; j++) { const a = j / 8 * TAU; W.push(this.out([-Math.sin(a) * R, h + .35 * Math.sin(a * 2 + n), -R0 - .3 + Math.cos(a) * R])); } this.send(b, [this.out([s * .9, 2.35, -.9]), ...W, this.out([s * 1.3, 2.45, -1.2])], i); yield* wait(.36); if (n === 3) { G?.react('marzella', .7, ['point', 'mouth', 'point', 'up'], 3); this.say('ooh', this.out([0, .8, -4]), .5); } }
    yield* this.land(); this.arms(1.6); this.to.yaw = 0; yield* wait(.3); yield* this.thank(false);
  }
  /** From the right arm through the hoop, over her head and back. */
  *hoops() {
    const G = this.app.gaze, H = this.low(HOOP.p), e = (d, up = 0) => this.low([HOOP.p[0] + HOOP.n[0] * d, HOOP.p[1] + up, HOOP.p[2] + HOOP.n[2] * d]); this.arms(1.75, 1.35, .30); this.to.yaw = -.5; yield* wait(.8);
    for (const i of [8, 7, 6, 5, 9, 10]) { const b = this.list[i]; this.send(b, [this.out([.55, 1.75, -1.05]), e(-.75, .03), H, e(.75, .10), this.out([-2.3, 2.35, .55]), this.out([-.7, 2.55, .45]), this.out([.6, 2.25, .1])], i, { tuck: 2, t: 3.5 }); yield* wait(i === 5 ? 1.5 : .95); if (i === 7 || i === 9) { G?.react('marzella', .35, ['clap', 'point', 'mouth']); this.say('gasp', this.out([0, .8, -3.5]), .35); } }
    yield* this.land(); this.arms(1.6); this.to.yaw = 0; yield* this.thank(false);
  }
  /** She asks how much two and two are. The bird on the perch rings four times, thinks about it, and rings once more. */
  *count() {
    const b = this.list[9], G = this.app.gaze, ding = function* (T) { yield* over(.16, k => { b.nod = ease(k); }); T.ring = 1; T.rt = 0; T.say('ding', T.low(BELL), .8, 1); yield* over(.24, k => { b.nod = 1 - ease(k); }); }; this.to.yaw = -1.0; this.arms(1.6, 1.30, .55); yield* wait(.9); yield* over(.4, k => { b.turn = ease(k); }); yield* wait(.4); for (let i = 0; i < 4; i++) { yield* ding(this); yield* wait(.34); }
    this.to.yaw = .15; G?.react('marzella', .6, ['clap', 'laugh', 'clap']); this.say('applause', this.out([0, .6, -3.4]), .45); yield* wait(2.1); yield* ding(this); this.to.yaw = -1.1; this.say('laugh', this.out([0, .8, -3.6]), .9); G?.react('marzella', .85, ['laugh', 'laugh', 'point', 'clap'], 2.6); yield* wait(1.4); yield* over(.4, k => { b.turn = 1 - ease(k); }); this.arms(1.6); this.to.yaw = 0; yield* this.thank(false);
  }
  /** All of them at once, a turning wheel over her head, and down again. */
  *crown() {
    const G = this.app.gaze; this.arms(2.15); yield* wait(.8); for (const b of this.list) { const i = b.i, a0 = i / N * TAU, W = []; for (let j = 0; j <= 22; j++) { const a = a0 + j * PI / 4 * (1 + .0 * i), k = clamp(j / 3) * clamp((23 - j) / 3), R = lerp(.75, 1.30, k); W.push(this.out([Math.sin(a) * R, 2.45 + .25 * Math.sin(j * .55), Math.cos(a) * R - .12])); } this.send(b, W, i, { t: 9.5 }); if (i % 3 === 2) yield* wait(.05); } yield* wait(1.5); G?.react('marzella', .8, ['point', 'mouth', 'up', 'clap'], 3.4); this.say('ooh', this.out([0, .8, -4]), .7); this.arms(2.5); yield* wait(5.6); this.arms(1.75); yield* this.land(); this.arms(1.6); yield* wait(.2); yield* this.thank(true);
  }
  /** What there is to look at: the lady, and the birds in the air. */
  sights(p) { const f = this.lady; if (!f?.on) return 0; let n = 1; const q = p[0] ||= [0, 0, 0]; q[0] = f.x; q[1] = f.y + 1.5; q[2] = f.z; for (const b of this.list) if (b.fl && n < 4) { const o = p[n++] ||= [0, 0, 0]; o[0] = b.p[0]; o[1] = b.p[1]; o[2] = b.p[2]; } return n; }
  update(dt, t, px, pz, lv) {
    const f = this.lady, m = this.at; f.on = lv > .1; const near = f.on && Math.hypot(px - m.x, pz - m.z) < 120; this.sit.visible = this.bell.visible = near; for (const l of this.lace) l.visible = near; if (!f.on) { for (const w of this.fly) w.visible = false; return; }
    if (near) this.run.next(dt); const k = 1 - Math.exp(-dt * 4.2), T = this.to; for (let i = 0; i < 2; i++) { this.A[i] += (T.A[i] + (i ? -1 : 1) * .05 * Math.sin(t * .8) - this.A[i]) * k; this.S[i] += (T.S[i] - this.S[i]) * k; } this.lean += (T.lean - this.lean) * k; this.dip += (T.dip - this.dip) * k; this.yaw += (T.yaw - this.yaw) * k;
    f.y = m.y - this.dip; Pose.set(f.a, .5 * this.dip, .5 * this.dip, .03, .03, this.S[0], this.S[1], .06, .06, this.A[0], this.A[1], this.lean, this.yaw + .25 * Math.sin(t * .4), this.up ? -.30 : 0); Figures.stand(f); if (!near) { for (const w of this.fly) w.visible = false; return; }
    const { M, B, Q, E, V, Z } = this, F = new M4().makeRotationY(f.r).setPosition(f.x, f.y, f.z).scale(Z.setScalar(f.s)), le = new M4().makeTranslation(0, .94, 0).multiply(new M4().makeRotationX(-this.lean)).multiply(new M4().makeTranslation(0, -.94, 0)); this.lace[2].setMatrixAt(0, F);
    for (const s of [-1, 1]) { const j = s < 0 ? 0 : 1; M.copy(F).multiply(le).multiply(B.makeTranslation(s * .19, 1.415, 0)).multiply(B.makeRotationZ(s * this.A[j])).multiply(B.makeRotationX(this.S[j])).multiply(B.makeRotationZ(-s * 1.6)).multiply(B.makeTranslation(-s * .19, -1.415, 0)); this.lace[j].setMatrixAt(0, M); } for (const l of this.lace) l.instanceMatrix.needsUpdate = true;
    // the bell swings out
    this.rt = (this.rt || 0) + dt; const sw = this.ring * .7 * Math.exp(-this.rt * 1.7) * Math.sin(this.rt * 9.5); V.set(...this.low(BELL)); E.set(0, m.r, sw, 'YXZ'); this.bell.setMatrixAt(0, M.compose(V, Q.setFromEuler(E), Z.setScalar(1))); this.bell.instanceMatrix.needsUpdate = true;
    let air = 0; for (const b of this.list) { if (b.fl) this.soar(b, dt, t); if (b.fl) { this.sit.setMatrixAt(b.i, NIL); this.wings(b, t); air++; } else { for (const w of this.fly) w.setMatrixAt(b.i, NIL); this.perch(b, t, dt); } } this.sit.instanceMatrix.needsUpdate = true; for (const w of this.fly) { w.visible = air > 0 || this.air > 0; w.instanceMatrix.needsUpdate = true; } this.air = air;
  }
  perch(b, t, dt) {
    const { M, Q, E, V, Z } = this, f = this.lady, i = b.i, k = b.k; let p = this.place(k), h; if (k > 10) h = this.guest.gaze(k - 11, p) + .45 * Math.sin(t * .8 + b.sd) * Math.sin(t * .31 + b.sd * 2); else if (k > 8) h = f.r + (k === 9 ? .5 : -.7) + .4 * Math.sin(t * .5 + i); else h = f.r + (k < 5 ? -1 : 1) * (.25 + .25 * Math.sin(t * .9 + i));
    if (b.turn) h = lerp(h, f.r - 1.45, b.turn); const hop = this.up ? 0 : Math.max(0, Math.sin(t * 1.9 + b.sd * 2.4) - .93) * .7; b.land = Math.max(0, (b.land || 0) - dt * 2.4); b.h += wrap(h - b.h) * Math.min(1, dt * 9); b.p[0] = p[0]; b.p[1] = p[1] + hop; b.p[2] = p[2]; V.set(b.p[0], b.p[1], b.p[2]); E.set(-.06 - 1.05 * b.nod - .35 * b.land + .10 * Math.max(0, Math.sin(t * 1.1 + b.sd * 3)) ** 6, b.h, .05 * Math.sin(t * 1.4 + b.sd), 'YXZ'); this.sit.setMatrixAt(i, M.compose(V, Q.setFromEuler(E), Z.set(b.s, b.s * (1 - .10 * b.land), b.s)));
  }
  soar(b, dt, t) {
    const F = b.fl, was = F.x.slice(), o = this.O ||= [0, 0, 0]; F.t += dt; const k = clamp(F.t / F.len), e = pace(k); along(F.T, e * F.T.L, o); { const q = this.place(F.k), w = e * e; for (let j = 0; j < 3; j++) o[j] += (q[j] - F.q0[j]) * w; } F.x[0] = b.p[0] = o[0]; F.x[1] = b.p[1] = o[1]; F.x[2] = b.p[2] = o[2]; F.at = k; F.e = e;
    if (dt > 0) { const vx = (o[0] - was[0]) / dt, vy = (o[1] - was[1]) / dt, vz = (o[2] - was[2]) / dt, l = Math.hypot(vx, vz), q = 1 - Math.exp(-dt * 11); if (l > .3) { const h = Math.atan2(-vx, -vz), d = wrap(h - b.h); b.h += d * q; b.roll += (clamp(wrap(h - (F.h ?? h)) / dt * .24, -.95, .95) - b.roll) * q * .6; F.h = h; } b.pitch += (clamp(Math.atan2(vy, Math.max(1, l)), -.8, .9) - b.pitch) * q; }
    F.tk = F.tuck < 0 ? 0 : smooth(.055, .018, Math.abs(e - F.tuck)); if (k >= 1) { b.k = F.k; b.fl = null; b.land = 1; b.roll = b.pitch = 0; this.say('wings', b.p, .45, 1.15); }
  }
  /** Beat fast to rise and to brake, glide in between. */
  wings(b, t) {
    const F = b.fl, { M, B, Q, E, V, Z } = this, up = 1 - smooth(.06, .16, F.at), br = smooth(.84, .97, F.at), gl = .5 + .5 * Math.sin(F.t * 1.7 + b.sd), amp = lerp(lerp(.30, .72, gl), .95, Math.max(up, br)) * (1 - F.tk), T = F.t * lerp(4.4, 6.4, Math.max(up, br)) * TAU + b.ph, a = amp * Math.sin(T), c = amp * .85 * Math.sin(T - 1.0) - .10; V.set(b.p[0], b.p[1] + lerp(.02, .10, Math.max(br, up)), b.p[2]); E.set(b.pitch * (1 - br) + .95 * br + .35 * up, b.h, b.roll * (1 - F.tk), 'YXZ'); M.compose(V, Q.setFromEuler(E), Z.setScalar(b.s * 1.04)); this.fly[0].setMatrixAt(b.i, M);
    for (const s of [-1, 1]) { const j = s < 0 ? 0 : 1, w = this.W[j].copy(M).multiply(B.makeTranslation(s * .034, .026, -.055)).multiply(B.makeRotationY(-s * 1.25 * F.tk)).multiply(B.makeRotationZ(s * (a + .16))).multiply(B.makeRotationX(-.12 * Math.cos(T))); this.fly[1 + j].setMatrixAt(b.i, w); w.multiply(B.makeTranslation(s * .200, 0, 0)).multiply(B.makeRotationY(-s * .15)).multiply(B.makeRotationZ(s * c)); this.fly[3 + j].setMatrixAt(b.i, w); }
  }
  /** Back to where bird b belongs, over whatever is between. */
  home(b) { const p = b.p, q = this.place(b.home), l = Math.hypot(q[0] - p[0], q[2] - p[2]); this.send(b, [[lerp(p[0], q[0], .3), Math.max(p[1], q[1]) + .45 + l * .10, lerp(p[2], q[2], .3)], [lerp(p[0], q[0], .8), q[1] + .42, lerp(p[2], q[2], .8)]], b.home); }
}

const NEAR = .10, LOSE = .22, ORDER = [1, 0, 2, 3], ALL = 4;
/** Hold the forearm across like a falconer, keep it level, and see how many of them come. The more there are, the more the arm wants to dip and rise. */
export class Perch extends Turn {
  constructor(P) { super(P, { id: 'marzella', name: 'Marzella’s cockatoos', label: 'Hold out your arm for the cockatoos', turn: [.10, .02], click: 'Click ', touch: 'Tap ' }); this.tilt = 0; this.out1 = 0; }
  get B() { return this.P.app.animals?.birds; }
  get open() { return !!this.B?.spot && this.P.app.crowd.level > .1; }
  near(x, z) { const s = this.B.spot, d = Math.hypot(x - s.x, z - s.z); return d < 2.3 && { k: 0, d }; }
  start() { const { P, B } = this, { me } = P, s = B.spot; me.stand(s.x, s.z, s.r); me.f.y = P.app.park.H(s.x, s.z); B.guest = this; this.tilt = this.out1 = this.push = 0; this.arm(); const e = P.head(me, .03); P.eye.set(...e); const c = Math.cos(s.r - .10), n = Math.sin(s.r - .10); P.view(e, [e[0] - n * 2, e[1] + .14, e[2] - c * 2]); this.begin(); }
  stop() { const { B } = this; for (const b of B.list) if (b.k > 10 || b.fl?.k > 10) B.home(b); B.guest = null; B.to.yaw = 0; B.arms(1.6); }
  out() { const s = this.B.spot; return [s.x, s.z, s.r]; }
  fov() { return this.P.app.cam.aspect > 1.2 ? 58 : 76; }
  /** The hand before the chest, higher or lower than the elbow. */
  arm() { this.P.me.hold(1, mix([.24, .98, -.18], [.055, 1.315 + .30 * Math.sin(this.tilt), -.475], ease(this.out1)), 1, 1); }
  /** Three places between the hand and the elbow, and one above it. */
  seat(i) { const u = this.P.me, a = u.f.a, S = a[17], A = a[21], x0 = .032, y0 = -.285 * Math.cos(S), z0 = -.285 * Math.sin(S), c = Math.cos(A), n = Math.sin(A), e = [.19 + c * x0 - n * y0, 1.415 + n * x0 + c * y0, z0], h = u.into(...u.palm(1)), k = [.90, .56, .22][i]; const q = i > 2 ? mix(e, [.19, 1.415, 0], .20) : mix(e, h, k); q[1] += .046; return u.out(q); }
  /** A bird on the arm looks at whoever holds it. */
  gaze(i, p) { const e = this.P.eye; return Math.atan2(p[0] - e.x, p[2] - e.z) + (i % 2 ? .3 : -.35); }
  *round() {
    const { P, B, G } = this, { me } = P; for (;;) {
      Object.assign(this, { n: 0, top: 0, lost: 0, over: 0, live: 0, here: [] }); this.word = 'Mlle. Marzella looks at your sleeve and nods.'; yield* this.press1(); yield* over(.6, k => { this.out1 = k; }); this.live = 1; this.word = 'Keep it level: right or up lifts the hand, left or down lowers it. She is choosing one.'; B.to.yaw = .1; B.arms(1.6, 1.45, .35); let calm = 0, bad = 0, five = 0, come = null; this.tap = false;
      while (this.lost < 3 && five < 7) {
        const dt = yield, a = Math.abs(this.tilt); calm = a < NEAR ? calm + dt : Math.max(0, calm - dt); if (come && !come.fl) { this.here.push(come); come = null; this.n++; this.push -= .16; this.top = Math.max(this.top, this.n); P.mark(['One', 'Two', 'Three', 'All four'][this.n - 1], B.place(11 + ORDER[this.n - 1])); this.word = ['It is lighter than you thought, and its feet are warm.', 'The second one looks at the first as if it had been there before.', 'Three. Your arm begins to feel them.', 'Four! Hold them for the people, and don’t laugh.'][this.n - 1]; G.say('titter', B.out([0, .6, -3.6]), .35); calm = 0; if (this.n === ALL) { B.app.gaze?.react('marzella', .8, ['clap', 'point', 'up'], 3); G.say('ooh', B.out([0, .8, -4]), .5); } }
        if (!come && calm > 1.8 && this.n < ALL) { const free = B.list.filter(b => !b.fl && b.k < 11); come = free[(this.n * 3 + 8) % free.length] || null; if (come) { const q = this.seat(ORDER[this.n]), p = come.p, f = me.out([.25, 2.25, -1.5]); B.send(come, [[lerp(p[0], f[0], .35), 2.95 + me.f.y, lerp(p[2], f[2], .35)], f, [lerp(f[0], q[0], .72), q[1] + .22, lerp(f[2], q[2], .72)]], 11 + ORDER[this.n], { t: 2.1 }); calm = 0; } }
        bad = this.n && a > LOSE ? bad + dt : Math.max(0, bad - dt * 2); if (bad > .45) { bad = 0; const b = this.here.pop(); this.n--; this.lost++; B.home(b); B.say('squawk', b.p, .9, 1); this.push += .10; if (come) { B.home(come); come = null; } this.word = this.lost < 3 ? ['Too steep! It goes back to her.', 'Off it goes. They like a level branch.'][this.lost - 1] : ''; } five = this.n === ALL ? five + dt : 0;
      }
      this.live = 0; const n = this.top, all = this.n === ALL; P.record('marzella', n); if (all) { G.say('applause', B.out([0, .6, -3.4]), 1); G.say('cheer', B.out([0, .8, -3.6]), .5); B.app.gaze?.react('marzella', .95, ['clap', 'clap', 'up'], 3.4); B.to.lean = .34; B.to.dip = .13; } this.word = all ? 'Four on one arm. She makes you a curtsy, and she means it.' : n > 2 ? n + ' at once. Marzella says you may come again tomorrow.' : n ? n + (n > 1 ? ' at once.' : ' of them.') + ' They have decided that you are not a tree.' : 'Not one of them stayed.';
      for (const b of this.here.splice(0).reverse()) { B.home(b); yield* wait(.45); } if (come) B.home(come); yield* wait(.5); B.to.lean = B.to.dip = 0; yield* over(.6, k => { this.out1 = 1 - k; }); this.n = 0; this.over = 1; yield* this.press1();
    }
  }
  update(dt, t) {
    const { P } = this, { me } = P; this.run.next(dt); const n = this.n, w = !this.live ? 0 : (.08 + .12 * n) * (Math.sin(t * .83 + 1) * .55 + Math.sin(t * 1.37 + 2.2) * .35 + Math.sin(t * .41) * .4); this.push *= Math.exp(-dt * 1.1); const to = this.live ? clamp(P.x - P.ox + P.y - P.oy, -1, 1) * .62 + w + this.push : 0; this.tilt += (to - this.tilt) * (1 - Math.exp(-dt * 7)); this.arm(); me.pose(t, dt); P.eye.set(...P.head(me, .03));
  }
  hud() { const all = this.over || !this.live; return { shots: Array.from({ length: this.n }, () => 1), of: ALL, gauge: this.live ? { at: clamp(.5 + this.tilt / .8), good: [.5 - NEAR / .8, .5 + NEAR / .8] } : null, word: this.word, again: this.over && 'to hold out your arm again', act: all ? 'to hold out your arm' : '', best: this.P.best.marzella && ['', 'one bird', 'two birds', 'three birds', 'four birds'][this.P.best.marzella] }; }
}
