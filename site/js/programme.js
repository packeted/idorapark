// What is on in the amphitheatre. In the afternoon six numbers with applause between them, and round again: the band plays all of it, and in four of them people of the comedy company
// whistle and dance on a low stage before it (troupe.js). The tunes are of the time, their order and the acts are made up. From eight o'clock the company plays “Mary's Lamb” on the big stage (comedy.js).
import * as THREE from './three.js';
import { L } from './mat.js';
import { Geo } from './geo.js';
import { Figures, Pose, seat } from './people.js';
import { Body, reach } from './games.js';
import { fleet } from './rides1.js';
import { Troupe } from './troupe.js';
import { STARS, SUMMER, GALOP, MARCH, WAVES, WING, chain } from './tunes.js';
import { band, orchestra, perform, medley, bill, beatAt } from './music.js';
import { EVENING, Company } from './comedy.js';
import { Scenery } from './scenery.js';
import { Pit } from './pit.js';
import { clamp, lerp, smooth } from './util.js';
const PI = Math.PI, ease = (k) => k * k * (3 - 2 * k), pulse = (t, a, b, r = .5) => smooth(a, a + r, t) * (1 - smooth(b, b + r, t)), M4 = new THREE.Matrix4(), Q4 = new THREE.Quaternion(), V = (...a) => new THREE.Vector3(...a), X1 = V(1, 1, 1), FWD = V(0, 0, -1), D3 = V(), P3 = V();
/** who: who has the tune (music.js). up: which of the players stand for their part. along: when the audience claps in time. cast: the company is on the stage. */
export const BILL = [
  bill('stars', 'The Stars and Stripes Forever', 'March by John Philip Sousa, 1896', STARS, 2, 4, { who: (u) => u < 256 ? 0 : u < 384 ? 1 : 2, up: (k, t) => k === 'flute' ? t > 30.6 : (k === 'corn' || k === 'trom') && t > 46.2 }),
  bill('summer', 'In the Good Old Summer Time', 'George Evans, 1902. A lady of the company whistles it', chain(SUMMER[0], SUMMER[1], SUMMER[1]), 3, 2, { who: (u) => u < 48 ? 0 : u < 192 ? 3 : 2, low: (u) => u >= 48 && u < 192 ? .45 : 1, cast: 'summer' }),
  bill('galop', 'Galop from “Orpheus in the Underworld”', 'Jacques Offenbach, 1858. Danced by the company', chain(GALOP[0], GALOP[0], GALOP[1], GALOP[0]), 2, 2, { who: (u) => u < 64 ? 0 : u < 128 ? 1 : u < 192 ? 0 : 2, cast: 'galop' }),
  bill('march', 'A march for Idora Park', 'New, in the old style', MARCH, 2, 2, { who: (u) => u < MARCH.trio ? 0 : 2, along: (t) => t > 38 }),
  bill('waves', 'Over the Waves', 'Waltz by Juventino Rosas, 1888', chain(WAVES[0], WAVES[1]), 3, 1, { who: (u) => u < 48 ? 0 : u < 96 ? 1 : u < 144 ? 0 : 2, cast: 'waves' }),
  bill('wing', 'Red Wing', 'Two-step by Kerry Mills, 1907', chain(WING[0], WING[1]), 2, 4, { who: (u) => u < 64 ? 1 : u < 128 ? 0 : 2, cast: 'wing' }),
];
/** Seconds before the first note, and after the last, where a number doesn't say otherwise. */
const PRE = 5.4, POST = 6.4, pre = (q) => q.pre ?? PRE, post = (q) => q.post ?? POST;
/** The theatre begins at eight and goes on until the last visitors leave. */
export const EIGHT = 20;
const late = (h) => h >= EIGHT || h < 5;
/** Where the hands are on an instrument, left and right, in the frame it is made in: x to the player's left, z ahead, height above the floor for somebody who sits. */
const HOLD = { clar: [[.018, 1.05, .285], [-.018, .905, .41]], flute: [[-.11, 1.195, .165], [-.33, 1.17, .175]], corn: [[.035, 1.13, .33], [-.012, 1.225, .31]], horn: [[.035, 1.13, .33], [-.012, 1.225, .31]], trom: [[.055, 1.16, .30], [.05, 1.15, .44]], tuba: [[.25, .98, .27], [-.02, 1.03, .33]] };
const LEGS = seat({ s: 1 }).knee, NUMBERS = [[[-.3, .74], [0, 1], [0, 0]], [[-.4, .75], [-.25, .97], [.1, 1], [.38, .8], [.33, .55], [-.4, 0], [.42, 0]], [[-.4, .85], [-.1, 1], [.3, .92], [.35, .7], [.05, .54], [.38, .36], [.34, .1], [-.05, 0], [-.42, .14]], [[.2, 0], [.2, 1], [-.42, .3], [.45, .3]], [[.36, 1], [-.3, 1], [-.36, .56], [.05, .62], [.38, .4], [.34, .12], [0, 0], [-.4, .12]], [[.3, .96], [-.1, .8], [-.36, .4], [-.3, .1], [0, 0], [.33, .12], [.34, .38], [.05, .55], [-.3, .42]]];

export class Programme {
  constructor(crowd) {
    const { P } = crowd, B = P.band, U = B.l / 2; Object.assign(this, { crowd, P, y: B.y, k: 0, turn: 0, t: 8, clock: null, playing: true, joy: 0, beat: 0, fun: 0, men: [], kinds: {}, rest: 0, evening: false, dressed: null });
    /** X to the right as the audience sees it, Z toward the audience. */
    this.at = (X, Z) => B.f(U + X, Z + 1); this.r = B.ry; this.mid = this.at(0, 1); const o = this.at(0, 0), c = Math.cos(B.ry), s = Math.sin(B.ry);
    /** And back again. */
    this.into = (x, z) => [(x - o[0]) * c - (z - o[1]) * s, (x - o[0]) * s + (z - o[1]) * c];
  }
  /** The numbers of this part of the day, the one that is on, and the one after it. */
  get list() { return this.evening ? EVENING : BILL; }
  get now() { return this.list[this.k]; }
  get next() { return this.list[(this.k + 1) % this.list.length]; }
  /** The next one for which there is music to be made ready. */
  get soon() { const l = this.list; for (let i = 1; i < l.length; i++) { const q = l[(this.k + i) % l.length]; if (q.p) return q; } return this.now; }
  /** In the evening, while the curtain is up, the audience is quiet. */
  get still() { const { now: q, t } = this; return this.evening && t > 0 && t < q.len && !!q.up?.(t, t - q.len); }
  /** A bandsman takes his place, and is handed his instrument. */
  add(f, ins, x, z, ry) { const p = { f, ins, x, z, ry, y: f.y, up: 0, dn: 0, i: this.men.length }; this.men.push(p); if (HOLD[ins]) (this.kinds[ins] ||= []).push(p); if (ins === 'baton') { this.lead = new Body(f, f.x, f.y, f.z, f.r); this.lead.r0 = f.r; } if (ins === 'timp' || ins === 'drum') p.body = new Body(f, f.x, f.y, f.z, f.r); return p; }
  build(draw) {
    const { P } = this, mk = (fn, cap = 1024) => { const g = new Geo(cap); fn(g); return g; }; this.fl = {}; for (const k in this.kinds) this.fl[k] = fleet(P, mk(g => draw(g, k)), this.kinds[k].length, 'band ' + k); this.fl.slide = fleet(P, mk(g => draw(g, 'slide')), this.kinds.trom.length, 'band slides');
    this.stick = fleet(P, mk(g => { g.mat(L.TIMBER, 0xe8d8b8, 200).rod([0, 0, .08], [0, 0, -.30], .0085, .0065, 6); g.mat(L.CLOTH, 0xf2ead8).sphere(0, 0, -.31, .030, 9, 7); }, 256), 3, 'drumsticks'); this.wand = fleet(P, mk(g => { g.mat(L.PAINT, 0xfaf6ea, 220).rod([0, 0, .06], [0, 0, -.38], .0075, .004, 6); g.mat(L.TIMBER, 0x3a2418).sphere(0, 0, .06, .015, 7, 5); }, 256), 1, 'baton');
    this.cards = NUMBERS.map((q, i) => { const [x, z] = this.at(-2.31, -3.4), g = new Geo(256); g.push().move(x, this.y + 1.365, z).rotY(this.r); g.mat(L.PAINT, 0x17130f); for (let j = 0; j + 1 < q.length; j++) g.beam([q[j][0] * .26, .06 + q[j][1] * .27, .029], [q[j + 1][0] * .26, .06 + q[j + 1][1] * .27, .029], .052, .004, [0, 0, 1]); const m = new THREE.Mesh(g.build(), P.mat); m.visible = false; m.matrixAutoUpdate = false; m.name = 'number ' + (i + 1); P.scene.add(m); return m; });
    this.troupe = new Troupe(this); this.scenery = new Scenery(this); this.pit = new Pit(this, this.scenery.lights); this.company = new Company(this, this.scenery); this.lights = [P.low, this.scenery.lights]; for (const p of this.men) this.hands(p, 0); this.place(true); for (const m of [...Object.values(this.fl), this.stick, this.wand]) m.computeBoundingSphere?.();
  }
  /** The music of a number, as a recording. */
  make(q) { return Array.isArray(q.p) ? medley(24000, q.p, orchestra, { end: true }) : perform(24000, q.p, EVENING.includes(q) ? orchestra : band, { end: true, who: q.who, low: q.low }); }
  /** The stage as it is in the afternoon, or in the evening. */
  dress() {
    const ev = this.dressed = this.evening, { P } = this; this.day ||= [this.crowd.bandMesh, P.low.mesh, ...P.meshes.filter(m => m.name === 'low stage' || m.name === 'band cards')]; for (const m of this.day) m.visible = !ev; this.scenery.group.visible = this.scenery.lights.mesh.visible = ev; if (!ev) { this.pit.set(false); this.company.clear(); this.scenery.open = 0; } else for (const m of this.cards) m.visible = false;
  }
  say(k, X, Z, v, rate, at) { const [x, z] = this.at(X, Z); this.crowd.say?.(k, [x, this.y + .4, z], v, rate, at); }
  /** Number k is next. Out of turn, curtain and scenery are at once where they belong. */
  turnTo(k) { this.leap = k !== (this.k + 1) % this.list.length; this.k = k; this.turn++; this.t = -pre(this.now); this.clock = null; this.said = this.laughed = 0; this.fun = 0; return this.now; }
  update(dt, t, F, px, pz, lv, music, hour) {
    const D = this.D = Math.hypot(this.mid[0] - px, this.mid[1] - pz), near = D < 170, ev = late(hour ?? 12); let q = this.now; if (ev !== this.evening) { this.evening = ev; q = this.turnTo(0); } if (this.dressed !== ev) this.dress(); if (music === false) { this.t = -pre(q); this.clock = null; } else this.t = this.clock ? Math.max(this.t, this.clock()) : this.t + dt; if (this.t > q.len + post(q)) q = this.turnTo((this.k + 1) % this.list.length);
    const T = this.t, e = T - q.len, z = post(q), hands = q.p && e > .55; this.beat = Array.isArray(q.p) ? beatAt(q, clamp(T, 0, q.len))[0] : T / q.sec; this.playing = T > -.02 && e < .55; this.joy = hands ? 1 - smooth(Math.max(.6, z - 2), z, e) : 0; this.rest += clamp((T > -1.5 && e < 1.1 ? 0 : 1) - this.rest, -dt * 1.5, dt * 1.2);
    if (hands && e > .6 + (this.said || 0) * 5 && e < z - 2.4) { this.said = (this.said || 0) + 1; if (D < 110) { for (const [X, Z, d] of [[-6, 8, 0], [1, 6, .12], [6, 9, .25], [-2, 13, .4], [3, 15, .5]]) this.say('applause', X, Z, .75, .92 + Math.random() * .16, d); if (q.cast) this.say('cheer', 0, 9, .55, 1, .2); } }
    if (q.lines) this.laugh(q, T, D); if (ev) { this.theatre(dt, t, F, q, T, e, lv > .05 && music !== false, D, near); for (const p of this.men) p.f.on = false; for (const k of [...Object.values(this.fl), this.stick, this.wand]) k.visible = false; this.troupe.update(dt, t, q, T, false, D); return; }
    this.cards.forEach((m, i) => { m.visible = i === this.k; }); const on = lv > .05; for (const p of this.men) p.f.on = on; for (const k of [...Object.values(this.fl), this.stick, this.wand]) k.visible = on; if (on && near) { this.players(dt, t, F, q, e); this.conduct(dt, t, q, e); } this.troupe.update(dt, t, q, T, on && music !== false, D);
  }
  /** The evening: curtain and scenery, those who play in the pit, those who play on the stage. */
  theatre(dt, t, F, q, T, e, on, D, near) { const { scenery: S, pit, company } = this; if (near && !S.tex) S.paint(this.lean); S.update(dt, on && !!q.up?.(T, e), !!q.sea?.(T, e), q.room(T, e), q.gap?.(T, e) || 0, near && !this.leap); this.leap = false; if (pit.on !== on) pit.set(on); if (on) pit.update(dt, t, F, q, T, D < 70); company.update(dt, t, q, T, on, D); }
  /** After certain lines of a scene the audience laughs. */
  laugh(q, T, D) { const i = q.lines.findLastIndex(l => l.fun && T > l.at + l.n - .25), l = q.lines[i], u = l ? T - l.at - l.n : 9; this.fun = l ? 1 - smooth(.9, 2.3, u) : 0; if (l && u < 1 && this.laughed !== i + 1) { this.laughed = i + 1; if (D < 90) [[-6, 7, 0], [-1, 9, .1], [4, 6.5, .22], [7, 11, .3]].forEach(([X, Z, d]) => this.say('laugh', X, Z, .55, .9 + Math.random() * .25, d)); } }
  /** Those of the audience who clap: the arms of f, after a number, or in time with the band. Returns whether they do. */
  clap(f, t) { const q = this.now, a = f.a; f.k0 ??= (f.sd * 7.31) % 1; let w = null; if (this.fun > .1 + f.k0 * .7) { a[22] += .07 + .035 * Math.sin(t * 12 + f.sd * 9); a[31] = -.12 + .05 * Math.sin(t * 12 + f.sd * 9); return true; } if (this.joy > .1 + f.k0 * .8) w = Math.sin(t * (18 + f.k0 * 7) + f.sd * 9); else if (this.playing && q.along?.(this.t) && f.k0 < .86) w = Math.cos(this.beat * PI * 2 / (q.clapto || 1)); if (w === null) return false; a[16] = a[17] = .66; a[18] = a[19] = 1.44 - .23 * w; a[20] = a[21] = -.03; return true; }
  /** Both hands to the instrument. slide: how far out a trombone's is. */
  hands(p, slide) { const h = HOLD[p.ins]; if (!h) return; const d = ease(p.dn), f = p.f, dy = .35 - .25 * d, dz = -.06 * d; for (const s of [-1, 1]) { const q = h[s < 0 ? 0 : 1], o = p.ins === 'trom' && s > 0 ? slide * .15 : 0; reach(f, s, [-q[0], q[1] + dy - o * .17, -(q[2] + dz + o)]); } }
  /** The instruments go where their players are. */
  place(all) {
    for (const k in this.kinds) { let moved = false; this.kinds[k].forEach((p, i) => { const key = p.up + p.dn * 7; if (!all && p.key === key) return; p.key = key; moved = true; const u = ease(p.up), d = ease(p.dn), s = .26 * u - .06 * d; M4.makeRotationY(p.ry).setPosition(p.x + Math.sin(p.ry) * s, this.y + .35 * u - .25 * d, p.z + Math.cos(p.ry) * s); this.fl[k].setMatrixAt(i, M4); }); if (moved) this.fl[k].instanceMatrix.needsUpdate = true; }
    this.kinds.trom.forEach((p, i) => { const u = ease(p.up), d = ease(p.dn), o = (p.out || 0) * .15, s = .26 * u - .06 * d + o; M4.makeRotationY(p.ry).setPosition(p.x + Math.sin(p.ry) * s, this.y + .35 * u - .25 * d - o * .17, p.z + Math.cos(p.ry) * s); this.fl.slide.setMatrixAt(i, M4); }); this.fl.slide.instanceMatrix.needsUpdate = true;
  }
  players(dt, t, F, q, e) {
    const b = this.beat, w = this.playing ? Math.sin(b * PI) : 0, rise = e > 2.6 && e < 5.4, close = this.D < 48; for (const p of this.men) {
      const { f, ins } = p, a = f.a; if (ins === 'baton') continue; if (ins === 'solo') { if ((f.id + F) % 2) continue; Pose.idle(a, t, f.sd); if (this.joy > .3) this.clap(f, t); Figures.stand(f); continue; }
      if (ins === 'bass') { if ((f.id + F) % 2) continue; Pose.idle(a, t, f.sd); a[23] = .1; a[16] = 1.0; a[18] = 1.75; a[20] = .35; a[17] = .62; a[19] = .75 + .22 * w; a[21] = -.12; a[22] = .06; Figures.stand(f); continue; }
      if (p.body) { this.drum(p, t, q); continue; }
      const up = rise || (this.playing && q.up?.(ins, this.t)) ? 1 : 0; p.up = clamp(p.up + clamp(up - p.up, -dt * 1.5, dt * 1.5)); p.dn = Math.max(0, this.rest - (p.i % 7) * .05 * (1 - this.rest)); if (ins === 'trom') { const n = Math.floor(b * 2 + p.i * .37), h = [0, .55, .2, 1, .4, .8, .1, .65][(n * 5 + p.i * 3) & 7] * (this.playing ? 1 : 0); p.out = (p.out || 0) + (h - (p.out || 0)) * (1 - Math.exp(-dt * 18)); }
      if ((f.id + F) % 2) continue; const u = ease(p.up), H = lerp(LEGS[0], .05, u), K = lerp(LEGS[1], .09, u), s = .26 * u; a[12] = a[13] = H; a[14] = a[15] = K; a[22] = .04 + .025 * w * (f.beat ? 1 : .6) - .05 * this.rest; a[23] = this.rest * .5 * Math.sin(t * .4 + f.sd * 5); a[31] = -.04 + (f.beat ? .03 : -.03) * w + .10 * this.rest; f.x = p.x + Math.sin(p.ry) * s; f.z = p.z + Math.cos(p.ry) * s; f.y = p.y + .35 * u; if (close) this.hands(p, p.out || 0); Figures.stand(f);
    } this.place();
    this.stick.instanceMatrix.needsUpdate = true;
  }
  /** Drumsticks: where they strike and how they get there. */
  drum(p, t, q) {
    const { body, ins } = p, f = p.f, on = this.playing, b = this.beat, hit = (n, off) => { const k = ((b - off) / n % 1 + 1) % 1; return on ? .26 * Math.abs(Math.sin(PI * k)) ** .8 + .01 : .16; }, S = (i, s, X, Y, Z, l, back) => { const [x, z] = this.at(X, Z), y = this.y + Y, c = Math.sin(this.r), k = Math.cos(this.r); body.hold(s, [x + c * back[1] + k * back[0], y + .10 + l * .9, z + k * back[1] - c * back[0]]); return [i, s, x, y + l * 1.15, z]; };
    const L2 = ins === 'timp' ? [S(0, -1, -.16, .82, -1.46, hit(2, 0), [-.02, -.30]), S(1, 1, -.70, .82, -1.46, hit(2, 1), [.02, -.30])] : [S(2, 1, 1.235, .52, -1.50, hit(q.beats, 0) * .5, [.27, -.16])]; if (ins === 'timp') { body.sit = 1; body.lean = .10; } else { body.arm = [.45, .9, .1, 0]; body.lean = .16; } body.pitch = .25; body.pose(t, .016);
    for (const [i, s, x, y, z] of L2) { const o = body.palm(s); D3.set(x - o[0], y - o[1], z - o[2]).normalize(); Q4.setFromUnitVectors(FWD, D3); this.stick.setMatrixAt(i, M4.compose(P3.set(...o), Q4, X1)); }
  }
  conduct(dt, t, q, e) {
    const B = this.lead; if (!B) return; const T = this.t, b = this.beat, n = q.beats, bow = pulse(e, 1.9, 3.0, .45) * (e > 0 ? 1 : 0), turn = e > 0 ? smooth(.8, 1.7, e) * (1 - smooth(5.2, 6.1, e)) : 0, ready = T < 0 ? smooth(-1.9, -1.1, T) : 1, big = .75 + .25 * Math.sin(b * PI / n / 4), i = ((Math.floor(b) % n) + n) % n, u = b - Math.floor(b), S = n === 3 ? [[0, 0], [.17, .05], [.04, .09]] : [[0, 0], [.14, .06]], A = S[i], C = S[(i + 1) % n], k = ease(u), up = .20 * Math.sin(PI * u) ** .8 * (i === n - 1 ? 1.35 : 1); let x = .24 + lerp(A[0], C[0], k) * big, y = 1.16 + lerp(A[1], C[1], k) + up * big, l = [-.26 - lerp(A[0], C[0], k) * .7, 1.14 + up * .8 * big, -.42];
    if (!this.playing) { const w = e > 0 ? Math.max(0, 1 - e * 1.4) : ready; x = lerp(.24, .26, w); y = lerp(.92, 1.46, w); l = [-.26, lerp(.92, 1.42, w), lerp(-.18, -.42, w)]; } const slow = Math.sin(b * PI / n / 8); if (this.playing && slow < .25) l = [-.27, lerp(l[1], 1.02, smooth(.25, 0, slow)), lerp(-.42, -.30, smooth(.25, 0, slow))]; if (q.along?.(T) && this.playing) { /* he turns round and leads the hands of the audience */ B.tw = Math.min(1, (B.tw || 0) + dt * 1.2); } else B.tw = Math.max(0, (B.tw || 0) - dt * 1.2);
    const z = !this.playing && (e > .7 || T < -2) ? -.16 : -.42; B.free(); B.lean = .04 + .85 * bow; B.pitch = .2 * bow; B.f.r = B.r0 + PI * Math.max(turn, ease(B.tw || 0)); if (bow < .5) { B.hold(1, [x, y, z], 1, true); B.hold(-1, e > 3.3 && e < 5.1 ? [-.52, 1.40, -.16] : l, 1, true); } B.pose(t, dt); const o = B.palm(1), r = B.f.r, tip = this.playing ? .35 + .5 * Math.sin(PI * u) : .1; D3.set(-Math.sin(r - .25) * Math.cos(tip), Math.sin(tip), -Math.cos(r - .25) * Math.cos(tip)); if (bow > .3 || !this.playing && z > -.3) D3.set(0, -1, .001); Q4.setFromUnitVectors(FWD, D3.normalize()); this.wand.setMatrixAt(0, M4.compose(P3.set(...o), Q4, X1)); this.wand.instanceMatrix.needsUpdate = true;
  }
}
