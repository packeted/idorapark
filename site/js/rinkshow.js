// What there is to see in the middle of the two skating floors, inside the innermost lanes: a trick skater and a waltzing couple who take turns on the open
// floor, a beginner with a teacher beside them, and in the hall a chain of children who crack the whip. No source describes an afternoon here; these are the
// things rinks of the time advertised.
import { Figures, Pose, SKATE } from './people.js';
import { RINK_IN } from './rink.js';
import { S } from './kit.js';
import { RNG, clamp, lerp } from './util.js';
const PI = Math.PI, TAU = PI * 2, ease = (k) => k * k * (3 - 2 * k), wrap = (a) => a - TAU * Math.round(a / TAU);
const over = function* (d, fn) { for (let t = 0; t < d;) { t += yield; fn(Math.min(1, t / d), Math.min(t, d)); } };
/** Angles of the joints in the order of Pose.set: hips, knees, shoulders, elbows, arms out, lean, turn and nod of the head. */
const P0 = [.14, .10, .28, .24, .05, .05, .30, .30, .16, .16, .06, 0, 0], FREE = [.16, -.55, .34, .40, .10, -.05, .20, .20, .95, 1.0, .08, .2, .05], SPIN1 = [.05, .12, .10, .24, .2, .2, .15, .15, 1.35, 1.35, 0, 0, 0], SPIN2 = [.02, .02, .04, .04, .95, .95, 1.95, 1.95, .05, .05, 0, 0, 0], SPIRAL = [.10, -1.28, .16, .05, .35, .25, .05, .05, 1.30, 1.35, 1.02, 0, -.55], TUCKED = [1.15, 1.0, 1.7, 1.55, .5, .5, 1.3, 1.3, .55, .55, .22, 0, 0], BOW = [.06, .20, .10, .42, .75, -.55, 1.35, 1.1, .05, .25, .95, 0, .35], PROUD = [.05, .05, .08, .08, .3, .3, .1, .1, 1.75, 1.75, -.06, 0, -.1], SAT = [1.56, 1.66, .06, .30, -.52, -.46, .12, .12, .24, .26, -.12, 0, .1], CROUCH = [1.85, 1.65, 2.25, 2.05, .55, .75, .5, .6, .35, .35, .62, 0, .1], HELP = [.10, .22, .20, .36, 1.05, 1.15, .22, .18, .12, .10, .42, 0, .25], FLAIL = [-.05, .55, .25, .5, 1.9, -.9, .2, .3, .85, .95, -.30, .3, 0];
export const M_HOLD = [.05, .05, .12, .12, .62, .86, .55, 1.05, .98, .12, .03, .35, 0], W_HOLD = [.05, .05, .12, .12, 1.22, .62, .80, .55, .16, .98, -.05, .35, -.05];
/** One performer: x and z, the way they face, the pose they are on their way to, and how they get about. */
class One {
  constructor(show, kind, o = {}) { const f = this.f = show.crowd.one(kind, { q: o.q ?? .02 }); Object.assign(this, { show, x: 0, z: 0, r: 0, v: 0, ph: 0, tilt: 0, sat: 0, air: 0, how: 'stand', now: P0.slice(), to: P0, swift: 5 }); if (o.s) f.s = o.s; f.sta = o.sta || 0; (o.wear || []).forEach((c, i) => { if (c !== undefined) f.a[24 + i] = c; }); }
  /** Take up a pose, sooner or later. */
  pose(p, swift = 5) { this.how = 'stand'; this.to = p; this.swift = swift; this.v = 0; }
  /** Skate: strides or, while s is 0, coast. */
  go(dt, v, r, turn = 0) { if (this.how !== 'skate') { this.how = 'skate'; this.mix = 0; this.was = this.now.slice(); } this.v = v; this.r = r; this.ph += dt * Math.max(2.2, Math.abs(v) * 1.3) / Math.sqrt(this.f.s) * (v < 0 ? -1 : 1); this.bank = Math.atan(v * v * turn / 9.81) * .8; this.x -= Math.sin(r) * v * dt; this.z -= Math.cos(r) * v * dt; }
  /** Roll in a direction without moving the legs. */
  roll(dt, v, dir) { this.x -= Math.sin(dir) * v * dt; this.z -= Math.cos(dir) * v * dt; }
  draw(dt, y) {
    const { f, now, to } = this, a = f.a; if (this.how === 'skate') { this.mix = Math.min(1, this.mix + dt * 3.5); const up = Pose.skate(f, this.ph, .05 * Math.cos(this.ph) - (this.bank || 0)); if (this.wild) { const w = this.wild, t = this.show.t; a[16] += w * .8 * Math.sin(t * 6.1); a[17] -= w * .8 * Math.sin(t * 5.3 + 1); a[20] = .75 + w * .5 * Math.sin(t * 4.7); a[21] = .75 - w * .5 * Math.sin(t * 5.9); a[22] = .16 + w * .22 * Math.sin(t * 3.1); a[30] = -1 - w * .30 * Math.sin(t * 4.1); } if (this.hands) { const h = this.hands; a[16] = a[17] = h[0]; a[18] = a[19] = h[1]; a[20] = a[21] = h[2]; } let up2 = up; if (this.mix < 1) { const k = ease(this.mix), w = this.was; for (let i = 0; i < 11; i++) a[12 + i] = lerp(w[i], a[12 + i], k); up2 = Pose.soles(f); } this.lift = up2; for (let i = 0; i < 11; i++) now[i] = a[12 + i]; now[11] = a[23]; now[12] = a[31]; f.x = this.x; f.z = this.z; f.r = this.r; f.fl = y; f.y = y + this.lift * f.s; Figures.stand(f); return; }
    const k = 1 - Math.exp(-dt * this.swift); for (let i = 0; i < 13; i++) now[i] += (to[i] - now[i]) * k; Pose.set(a, ...now); const up = Pose.soles(f, this.sat); this.lift = this.sat ? up : lerp(this.lift ?? up, up, Math.min(1, dt * 14)); f.x = this.x; f.z = this.z; f.r = this.r; f.fl = y; f.y = y + Math.max(this.lift, up) * f.s + this.air; if (this.tilt) Figures.tilt(f, this.tilt); else Figures.stand(f);
  }
}
/** The dance: a turn in two bars of "Over the Waves". */
const BAR = 1.08;
export class RinkShow {
  /** open and hall: centre and long axis of the free middle of either floor, and the height of its boards. */
  constructor(crowd, open, hall) {
    Object.assign(this, { crowd, open, hall, t: 0, r: RNG(1884), cheers: [], also: [] }); const one = (...a) => new One(this, ...a), dark = 0x1d1e24, white = 0xf4efe6;
    this.star = one('man', { wear: [white, dark, dark, undefined, 0x2a1c14, 3], s: 1.02 }); this.man = one('man', { wear: [dark, dark, dark, undefined, undefined, 3], s: 1.03 }); this.lady = one('woman', { wear: [0xf0dcd8, 0xf0dcd8, 0x9a2a2a, undefined, undefined, 3], s: .95 }); this.pupil = one('man', { sta: 2, wear: [0x6a6254, 0x5a5448, 0x24344e, undefined, undefined, 1], s: .99, q: .05 }); this.coach = one('man', { wear: [0xe8e0d0, dark, 0x23262e, undefined, undefined, 5], s: 1.01, q: .05 });
    this.chain = ['boy', 'girl', 'boy', 'girl', 'boy'].map((k, i) => one(k, { s: [.86, .80, .78, .74, .68][i], q: .06 })); this.all = [this.star, this.man, this.lady, this.pupil, this.coach, ...this.chain]; this.list = this.all.map(o => o.f); this.runs = [this.floor(), this.lesson(), this.whip()]; for (const r of this.runs) r.next();
  }
  /** A point of the open floor or the hall: u along its middle, w across it, to the right. */
  at(A, u, w = 0) { return [A.x + A.dx * u - A.dz * w, A.z + A.dz * u + A.dx * w]; }
  /** The way to face for looking along the middle, turned to the left by a. */
  dir(A, a = 0) { return Math.atan2(-A.dx, -A.dz) + a; }
  put(o, A, u, w, a = 0) { [o.x, o.z] = this.at(A, u, w); o.r = this.dir(A, a); }
  say(o, k, v = 1, rate = 1, at = 0) { if (this.near) this.crowd.say?.(k, [o.x, this.y(o) + 1.2, o.z], v, rate, at); }
  y(o) { return this.chain.includes(o) ? this.hall.y : this.open.y; }
  /** Something that goes on beside the main act. */
  aside(run) { run.next(); this.also.push(run); }
  /** Applause from the rail: whoever watches this floor claps for a while. */
  clap(A, v, sec) { this.cheers.push([A, this.t + sec, v]); for (let i = 0; i < 3; i++) if (this.near) this.crowd.say?.('applause', [A.x + (i - 1) * 9, A.y + 1.5, A.z + 13 * (i % 2 ? 1 : -1)], v, .94 + i * .06, .2 + i * .4); }
  /** Is somebody at the rail of floor A clapping now, and how much. */
  joy(A) { let v = 0; for (const [B, end, k] of this.cheers) if (B === A && this.t < end) v = Math.max(v, k); return v; }
  /** Skate to a point: turn toward it as one goes, slow down before it. */
  *to(o, [X, Z], v = 2.4) { for (let n = 0; n < 1200; n++) { const dt = yield, dx = X - o.x, dz = Z - o.z, d = Math.hypot(dx, dz); if (d < .12) return; const w = wrap(Math.atan2(-dx, -dz) - o.r), q = clamp(w, -dt * 3.2, dt * 3.2), s = Math.min(v, .35 + d * 1.1, (o.v || .4) + dt * 1.6) * Math.max(.18, Math.cos(w)); o.go(dt, s, o.r + q, dt ? q / dt / Math.max(1, s) : 0); } }
  *turn(o, r, sec = .7) { const a = o.r, d = wrap(r - a); yield* over(sec, k => { o.r = a + d * ease(k); }); }
  /** The two who share the open floor, by turns. */
  *floor() {
    const A = this.open, S = this.star, M = this.man, L = this.lady, side = [9.2, -2.6], rest = [9.8, 2.7]; this.put(S, A, -6, 0, PI); this.put(M, A, rest[0], rest[1], PI / 2 + .4); this.put(L, A, rest[0] + .8, rest[1] + .15, PI / 2 + .7);
    for (;;) { yield* this.tricks(S, A); yield* this.to(S, this.at(A, ...side)); S.pose(P0, 4); this.aside(this.turn(S, this.dir(A, PI / 2 - .3))); this.act = 1; yield* this.waltz(M, L, A, rest); this.act = 0; }
  }
  *tricks(S, A) {
    const r = this.r, D = this.dir(A), O = this.at(A, -5, 0); yield* this.to(S, this.at(A, -5, .1), 3); yield* this.turn(S, D, .5);
    { // a figure of eight on one foot: a circle to the left, then on the other foot one to the right
      const R = 2.25, v = 2.95; for (const s of [1, -1, 1]) { const c = [O[0] + Math.sin(D + PI / 2) * -R * s, O[1] + Math.cos(D + PI / 2) * -R * s], a0 = S.r; S.pose(s > 0 ? FREE : mirror(FREE), 4.5); yield* over(TAU * R / v, k => { S.r = a0 + s * TAU * k; const a = S.r + s * PI / 2; S.x = c[0] + Math.sin(a) * R; S.z = c[1] + Math.cos(a) * R; S.tilt = s * .33 * Math.min(1, k * 8, (1 - k) * 8); }); S.r = a0; } S.tilt = 0; this.clap(A, .35, 2.5);
    }
    { // round the middle for speed, then one long curve with a leg stretched out behind
      let v = 2.2; const lap = (s) => { const a = s * TAU; return this.at(A, -4 + 9 * Math.sin(a), 4.2 * Math.cos(a)); }; for (let s = .1; s < 1.06;) { const dt = yield; v = Math.min(4.6, v + dt * .7); let p = lap(s); while (Math.hypot(p[0] - S.x, p[1] - S.z) < 2.6) p = lap(s += .004); const w = clamp(wrap(Math.atan2(S.x - p[0], S.z - p[1]) - S.r), -dt * 2.4, dt * 2.4); S.go(dt, v, S.r + w, dt ? w / dt / v : 0); }
      S.pose(SPIRAL, 3.2); let w = 0; yield* over(4.6, (k, t) => { const dt = t - w; w = t; v = lerp(4.6, 2.9, k); S.r += v / 4.1 * dt; S.roll(dt, v, S.r); S.tilt = .30 * Math.min(1, k * 6, (1 - k) * 6); }); S.tilt = 0; S.pose(P0, 6); this.clap(A, .5, 3);
    }
    { // a leap with a whole turn in it
      yield* this.to(S, this.at(A, 1.5, 0), 3.4); yield* this.turn(S, this.dir(A, PI), .3); let w = 0; S.pose(CROUCH, 9); yield* over(.34, (k, t) => { S.roll(t - w, 3, S.r); w = t; }); const h = S.r; w = 0; S.pose(TUCKED, 14); this.say(S, 'clack', .6); yield* over(.62, (k, t) => { S.air = .62 * 4 * k * (1 - k); S.r = h + TAU * ease(k); S.roll(t - w, 3, h); w = t; }); S.air = 0; S.r = h; this.say(S, 'thump', .7); S.pose(CROUCH, 16); w = 0; yield* over(.25, (k, t) => { S.roll(t - w, 2.6, h); w = t; }); S.pose(PROUD, 6); w = 0; yield* over(1.1, (k, t) => { S.roll(t - w, 2.4 * (1 - k), h); w = t; }); this.clap(A, .8, 3.5);
    }
    { // and a spin that quickens as he draws his arms in
      S.pose(SPIN1, 7); let v = 0; yield* over(1.3, (k, t) => { v = 5.5 * k; S.r += v * .02; }); let w = 0, p = 1; yield* over(5.6, (k, t) => { const dt = t - w; w = t; if (p && k > .12) { p = 0; S.pose(SPIN2, 3); } if (!p && k > .80) { p = 1; S.pose(SPIN1, 5); } v = k < .16 ? lerp(5.5, 7, k / .16) : k < .5 ? lerp(7, 15.5, ease((k - .16) / .34)) : k < .8 ? 15.5 : lerp(15.5, 1, (k - .8) / .2); S.r += v * dt; }); S.r = wrap(S.r);
      const d = this.dir(A, -PI / 2); yield* this.turn(S, d, .5); S.pose(PROUD, 7); this.clap(A, 1, 6); if (this.near) this.crowd.say?.('cheer', [A.x, A.y + 1.5, A.z + 12], .7); yield* over(1.0, () => {}); S.pose(BOW, 4); yield* over(1.5, () => {}); S.pose(P0, 4); yield* this.turn(S, d + PI, .9); S.pose(BOW, 4); yield* over(1.5, () => {}); S.pose(P0, 4); yield* over(.7 + r(), () => {});
    }
  }
  /** Closed hold, a whole turn in two bars, once and a half round the middle. */
  *waltz(M, L, A, rest) {
    const go = [this.to(M, this.at(A, 5, 2.4), 2), this.to(L, this.at(A, 5.45, 2.4), 2)]; for (const g of go) g.next(); for (let n = 0, a = 1, b = 1; (a || b) && n < 900; n++) { const dt = yield; if (a) a = !go[0].next(dt).done; if (b) b = !go[1].next(dt).done; }
    const X = 9, Z = 3.6, way = (s) => { const a = s * TAU; return this.at(A, -4 + X * Math.cos(a), Z * Math.sin(a)); }; M.pose(M_HOLD, 4); L.pose(W_HOLD, 4); let s = .16, a = M.r, k = 0, t = 0; const c = [(M.x + L.x) / 2, (M.z + L.z) / 2];
    while (s < 1.66 || t < 20) { const dt = yield; t += dt; k = Math.min(1, k + dt * .5); s += 1.25 * k * dt / 40; const p = way(s), g = Math.min(1, dt * 1.5); c[0] += (p[0] - c[0]) * g; c[1] += (p[1] - c[1]) * g; const beat = t / BAR; a += TAU / (2 * BAR) * k * (1 + .35 * Math.sin(TAU * beat)) * dt; const d = .23; M.x = c[0] + Math.sin(a) * d - Math.cos(a) * .05; M.z = c[1] + Math.cos(a) * d + Math.sin(a) * .05; M.r = a; L.x = c[0] - Math.sin(a) * d + Math.cos(a) * .05; L.z = c[1] - Math.cos(a) * d - Math.sin(a) * .05; L.r = a + PI; const w = Math.sin(TAU * beat / 2), q = .30 * k; for (const [o, base, e] of [[M, M_HOLD, 1], [L, W_HOLD, -1]]) { const n = o.now; o.to = base; n[0] = base[0] + e * w * q; n[1] = base[1] - e * w * q; n[2] = base[2] + q * Math.max(0, e * w); n[3] = base[3] + q * Math.max(0, -e * w); } }
    M.pose(P0, 4); L.pose(P0, 4); M.pose(BOW, 3.5); L.pose([.5, .35, .9, .8, .2, .2, .4, .4, .5, .5, .25, 0, .3], 3.5); this.clap(A, .8, 4.5); yield* over(1.7, () => {}); M.pose(P0, 4); L.pose(P0, 4); yield* over(.6, () => {}); const back = [this.to(M, this.at(A, ...rest), 2), this.to(L, this.at(A, rest[0] + .9, rest[1] + .1), 2)]; for (const g of back) g.next(); this.aside(function* () { for (let a = 1, b = 1; a || b;) { const dt = yield; if (a) a = !back[0].next(dt).done; if (b) b = !back[1].next(dt).done; } M.pose(P0, 4); L.pose(P0, 4); }());
  }
  /** A young man who is learning, and the skate boy who holds him up most of the time. */
  *lesson() {
    const A = this.open, P = this.pupil, C = this.coach, r = this.r; let s = -1, n = 0; this.put(P, A, 13, -3.2, -PI / 2); this.put(C, A, 13, -2.1, PI / 2); P.wild = 0;
    for (;;) {
      const D = this.dir(A, s > 0 ? PI / 2 : -PI / 2), fall = n % 3 !== 2, len = fall ? 3.2 + r() * 2 : 5.4; let v = 0, d = 0, f = 0; C.pose(HELP, 5); P.pose(P0, 4); yield* over(1.1, () => {}); C.hands = [1.05, .25, .12];
      while (d < len) { const dt = yield; v = Math.min(.95, v + dt * .5); d += v * dt; f = Math.min(1, f + dt * .7); P.wild = f * (.55 + .45 * d / len); P.go(dt, v, D + .16 * Math.sin(this.t * 1.7)); const e = 1.05 + .18 * f * Math.sin(this.t * 1.1), X = P.x - Math.sin(D) * e, Z = P.z - Math.cos(D) * e; C.go(dt, -v, D + PI); C.x += (X - C.x) * Math.min(1, dt * 3); C.z += (Z - C.z) * Math.min(1, dt * 3); }
      if (fall) {
        C.hands = null; C.pose(HELP, 4); this.say(P, 'gasp', .3, 1.1); P.pose(FLAIL, 11); let w = 0; yield* over(.62, (k, t) => { P.roll(t - w, .9, D); C.roll(t - w, 2.2 * (1 - k * .5), D); w = t; }); P.sat = 1; P.pose(SAT, 13); w = 0; const h = P.lift; yield* over(.30, (k, t) => { P.roll(t - w, .8 * (1 - k), D); w = t; P.air = Math.max(0, (h + .8) * (1 - k * k)) * P.f.s; }); P.air = 0; this.say(P, 'thump', .9, .8); this.say(P, 'titter', .5, 1, .5); yield* over(.12, k => { P.air = .05 * Math.sin(PI * k); }); P.air = 0; yield* over(1.9 + r(), (k, t) => { SHAKE[11] = .5 * Math.sin(t * 4) * (1 - k); P.to = SHAKE; });
        P.sat = 0; P.pose(CROUCH, 3.2); C.pose(HELP, 5); { let w = 0; yield* over(1.2, (k, t) => { const e = Math.hypot(C.x - P.x, C.z - P.z); if (e > 1.0) C.roll(t - w, .9, D + PI); w = t; }); } P.pose(P0, 2.4); yield* over(1.3, () => {}); C.pose(P0, 4);
      } else { C.hands = null; C.pose(PROUD, 5); P.pose(PROUD, 5); this.clap(A, .3, 2.5); yield* over(1.6, () => {}); }
      { const u = (P.x - A.x) * A.dx + (P.z - A.z) * A.dz, w = -(P.x - A.x) * A.dz + (P.z - A.z) * A.dx; P.pose(P0, 4); s = w > 0 ? 1 : -1; const E = this.dir(A, s > 0 ? PI / 2 : -PI / 2), round = [this.at(A, u + 1.1, w), this.at(A, u, w - s * 1.15)], self = this, g = function* () { for (const q of round) yield* self.to(C, q, 1.6); }(); g.next(); const t = this.turn(P, E, 2.6); t.next(); for (let a = 1, b = 1, k = 0; (a || b) && k < 400; k++) { const dt = yield; if (a) a = !g.next(dt).done; if (b) b = !t.next(dt).done; } C.pose(P0, 5); yield* this.turn(C, E + PI, .6); } n++;
    }
  }
  /** Crack the whip: the first one stands and turns, the last one flies. */
  *whip() {
    const A = this.hall, K = this.chain, r = this.r, gap = [0, 1.08, 2.10, 3.08, 4.0], TOP = 1.32; let a = 0, turn = 1; const on = (n, ang, bend) => { for (let i = 0; i < n; i++) { const g = ang - turn * bend * gap[i] * .10, o = K[i]; o.x = A.x + Math.sin(g) * gap[i]; o.z = A.z + Math.cos(g) * gap[i]; o.r = g + (turn > 0 ? PI / 2 : -PI / 2) + PI; } }; on(5, 0, 0); for (const o of K) o.hands = null;
    for (;;) {
      for (const [i, o] of K.entries()) { o.hands = [.05, .10, 1.12]; o.pose([.1, .1, .2, .2, .05, .05, .10, .10, i ? 1.15 : 1.0, i < 4 ? 1.15 : 1.0, .05, 0, 0], 4); } let w = 0; yield* over(1.2, () => {});
      while (w < TOP) { const dt = yield; w = Math.min(TOP, w + dt * .16); a += turn * w * dt; on(5, a, w); K.forEach((o, i) => { const v = w * gap[i]; if (i && v > .4) { const x = o.x, z = o.z; o.go(dt, v, o.r, turn * .3); o.x = x; o.z = z; o.hands = [.05, .10, 1.12]; } else o.r = o.r; }); }
      // once more round, until he will fly down the length of the hall
      yield* this.round(K, 5, on, () => a, d => { a += turn * TOP * d; }, TOP, gap, turn, () => Math.abs(Math.sin(K[4].r - this.dir(A))) < .05);
      { // and he lets go
        const o = K[4], D = o.r; let v = TOP * gap[4], w2 = TOP; o.hands = null; o.f.sta = 2; this.say(o, 'shriek2', .30, 1.2); for (let t = 0; t < 2.4 && v > .5;) { const dt = yield; t += dt; v = Math.max(0, v - dt * 2.4); o.wild = .8; o.go(dt, v, D + turn * .06 * t); w2 = Math.max(0, w2 - dt * .75); a += turn * w2 * dt; on(4, a, w2); for (let i = 1; i < 4; i++) { const q = K[i], x = q.x, z = q.z; if (w2 * gap[i] > .4) { q.go(dt, w2 * gap[i], q.r, turn * .3); q.x = x; q.z = z; q.hands = [.05, .10, 1.12]; } } }
        o.wild = 0; o.pose(FLAIL, 12); yield* over(.35, () => {}); o.sat = 1; o.pose(SAT, 14); const h = o.lift; yield* over(.26, k => { o.air = Math.max(0, (h + .8) * (1 - k * k)) * o.f.s; }); o.air = 0; this.say(o, 'thump', .6, 1.2); this.say(o, 'titter', .7, 1.35, .3); K.slice(0, 4).forEach(q => { q.hands = null; q.pose(PROUD, 6); }); yield* over(1.8, () => {}); K.slice(0, 4).forEach(q => q.pose(P0, 4)); o.sat = 0; o.pose(CROUCH, 4); yield* over(.8, () => {}); o.pose(P0, 3.5); yield* over(.8, () => {}); o.f.sta = 0;
        turn = r() < .5 ? 1 : -1; a = Math.atan2(K[1].x - A.x, K[1].z - A.z); const g = this.to(o, [A.x + Math.sin(a) * gap[4], A.z + Math.cos(a) * gap[4]], 2.6), rest = [1, 2, 3].map(i => this.to(K[i], [A.x + Math.sin(a) * gap[i], A.z + Math.cos(a) * gap[i]], 1.2)); g.next(); for (const q of rest) q.next(); const more = [g, ...rest], who = [o, K[1], K[2], K[3]], live = more.map(() => 1); for (let n = 0; live.some(Boolean) && n < 700; n++) { const dt = yield; more.forEach((q, i) => { if (live[i] && q.next(dt).done) { live[i] = 0; who[i].pose(P0, 5); } }); } K.forEach(q => q.pose(P0, 5)); const h2 = K.map(q => q.r); yield* over(.6, k => K.forEach((q, i) => { const g = a + (turn > 0 ? PI / 2 : -PI / 2) + PI; q.r = h2[i] + wrap(g - h2[i]) * ease(k); })); on(5, a, 0);
      }
    }
  }
  *round(K, n, on, ang, add, w, gap, turn, now) { for (let t = 0; t < 2.5 || !now();) { const dt = yield; t += dt; add(dt); on(n, ang(), w); K.forEach((o, i) => { if (!i || i >= n) return; const x = o.x, z = o.z; o.go(dt, w * gap[i], o.r, turn * .3); o.x = x; o.z = z; o.hands = [.05, .10, 1.12]; }); } }
  update(dt, lv, near) {
    this.near = near; this.t += dt; if (dt) { for (const g of this.runs) g.next(dt); this.also = this.also.filter(g => !g.next(dt).done); } this.cheers = this.cheers.filter(c => c[1] > this.t); for (const o of this.all) { o.f.on = o.f.q < lv; if (o.f.on) o.draw(dt, this.y(o)); }
  }
}
/** Lookers-on along the promenade's rail. Their heads follow whoever is performing, and they clap when the show does well. */
export class Rail {
  constructor(crowd, show, floor, n) {
    const q = RINK_IN.slice(0, 6).map(p => S(...p)), A = show.open, r = crowd.r, spot = [], len = q.slice(1).map((b, i) => Math.hypot(b[0] - q[i][0], b[1] - q[i][1])), all = len.reduce((a, b) => a + b); this.show = show; this.list = [];
    for (let k = 0; spot.length < n && k < n * 30; k++) { let d = 5 + r() * (all - 8), i = 0; if (r() < .6 && spot.length) d = spot[Math.floor(r() * spot.length)] + (r() < .5 ? -1 : 1) * (.62 + r() * .3); if (d < 5 || d > all - 3 || spot.some(e => Math.abs(e - d) < .6)) continue; const D = d; while (d > len[i]) d -= len[i++]; const a = q[i], b = q[i + 1], t = d / len[i]; if (d < .8 || d > len[i] - .8) continue; let nx = (b[1] - a[1]) / len[i], nz = -(b[0] - a[0]) / len[i]; const x = lerp(a[0], b[0], t), z = lerp(a[1], b[1], t); if ((A.x - x) * nx + (A.z - z) * nz > 0) { nx = -nx; nz = -nz; } spot.push(D);
      const f = crowd.one(crowd.who(.26), {}), o = .60 + r() * .10; f.x = x + nx * o; f.z = z + nz * o; f.y = floor; f.r0 = Math.atan2(nx, nz); f.r = f.r0 + clamp(wrap(Math.atan2(f.x - A.x, f.z - A.z) - f.r0), -.5, .5); f.k0 = .15 + r() * .6; f.k1 = r(); f.gaze = 0; f.sta = f.kind.name === 'man' ? [0, 1, 3, 4][Math.floor(r() * 4)] : f.k1 < .5 ? 4 : 0; Pose.idle(f.a, 0, f.sd); Figures.stand(f); this.list.push(f); }
  }
  /** star: where they look. */
  update(dt, t, lv, near) {
    const { show } = this, joy = show.joy(show.open), star = show.act ? [(show.man.x + show.lady.x) / 2, (show.man.z + show.lady.z) / 2] : [show.star.x, show.star.z]; for (const f of this.list) { f.on = f.q < lv; if (!f.on || !near) continue; const a = f.a, w = clamp(wrap(Math.atan2(f.x - star[0], f.z - star[1]) - f.r), -1, 1); f.gaze += (w - f.gaze) * Math.min(1, dt * (2.5 + f.k1 * 3)); Pose.idle(a, t, f.sd); if (joy > f.k0) { a[16] = a[17] = .62; a[18] = a[19] = 1.42 + .24 * Math.sin(t * (17 + f.k1 * 6) + f.sd * 9); a[20] = a[21] = -.02; a[22] = .02; } else if (f.sta === 4) { const s = Math.min(1, 1 / f.s); a[22] = .20 * s; a[16] = .72; a[17] = .66; a[18] = a[19] = .55; a[20] = a[21] = .10; } else if (f.sta) Pose.stance(a, f.sta); a[23] = f.gaze; }
  }
}
const SHAKE = SAT.slice();
/** The same pose the other way round: left becomes right. */
function mirror(p) { return [p[1], p[0], p[3], p[2], p[5], p[4], p[7], p[6], p[9], p[8], p[10], -p[11], p[12]]; }
