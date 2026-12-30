// The visitor on roller skates. The keys are those for walking, but the feet roll: forward pushes off, letting go coasts, back drags a toe, and one goes
// where one looks, in a curve as wide as the pace asks for. Whoever runs into the rail too fast sits down on the floor.
import { Pose, Figures } from './people.js';
import { HALL_IN } from './rink.js';
import { S } from './kit.js';
import { clamp, lerp, store, inPoly } from './util.js';
const PI = Math.PI, TAU = PI * 2, ease = (k) => k * k * (3 - 2 * k), wrap = (a) => a - TAU * Math.round(a / TAU), near = (dt, r) => 1 - Math.exp(-dt * r);
/** Metres and seconds: an easy pace and a hurried one, what a push gives, what the wooden wheels lose, what a dragging toe takes, how hard the wheels hold in a curve, how fast one must be going to be thrown. */
const EASY = 4.3, FAST = 6.3, PUSH = 2.1, LOSS = .20, AIR = .012, TOE = 3.4, HOLD = 5.6, THROWN = 3.7;
/** A fall: down, sitting, up again. */
const DOWN = .42, SIT = 1.5, UP = 1.5, SAT = [1.56, 1.62, .06, .22, -.35, -.30, .25, .25, .30, .30, -.10], CROUCH = [1.85, 1.65, 2.25, 2.05, .75, .9, .5, .6, .30, .30, .50];

export class Glide {
  constructor(P) { Object.assign(this, { P, p: P.p, id: 'skates', name: 'Skating Rink', on: false }); this.quick = () => this.p.cut(() => this.wear()); }
  get rink() { return this.p.app.crowd?.rink; }
  get open() { return !!this.rink && this.P.G.byId.gallery?.open; }
  /** The floors, the rooms and the promenade are all on one level, and nothing else in the park is. */
  inside(x, z, y = this.p.y) { return x > -210 && x < -78 && z > -192 && z < -84 && Math.abs(y - this.rink.floor) < .3; }
  near(x, z) { return !this.on && this.inside(x, z) && { k: 0, d: 6, label: 'Put on a pair of skates' }; }
  /** Onto the floor, at the nearest point of the second lane, facing the way everybody goes. */
  wear() {
    const { p, rink: R, P } = this, { x, z } = p; let b = null, bd = 1e9; for (const l of R.lanes) if (l.d > 3 && l.d < 5) for (const q of l.L) { const d = Math.hypot(q[0] - x, q[1] - z); if (d < bd) { bd = d; b = q; } } p.stand(b[0], b[1], Math.atan2(-b[2], -b[3]), R.floor + .1); p.skates = this; const f = this.f = P.me.f; P.me.free(); f.on = true; f.sta = 2; R.guest = f;
    Object.assign(this, { on: true, v: 0, h: p.yaw, ph: 1.6, bank: 0, fall: 0, shy: 0, way: 0, sum: 0, t: 0, from: null, wrong: 0, bumped: 0, best: store.get('lap') || 0, was: null, scrape: 0, look: 0 }); p.tell('skates', true);
  }
  /** Part of the visitor's release(). */
  off() { if (!this.on) return; this.on = false; this.p.skates = null; const { f } = this; f.on = false; f.a[30] = 0; f.tip = null; f.sta = 0; this.rink.guest = null; this.p.tell('skates', false); }
  /** The noise of the visitor's own wheels, for gamesound.js. */
  roll() { if (!this.on) return null; const { p } = this; return [p.x, p.y, p.z, this.fall ? 0 : clamp(Math.abs(this.v) / 5) * (.42 + .16 * Math.sin(this.ph * 2)), 2 + Math.abs(this.v) * .8]; }
  say(k, v, rate = 1, at = 0) { const { p } = this; p.app.games.say(k, [p.x, p.y + .4, p.z], v, rate, at); }
  tumble() { this.fall = 1e-3; this.was = [...this.f.a.slice(12, 23)]; this.lost = Math.max(this.v, 1); this.say('thump', 1, .8, DOWN - .05); this.say('thud', .5, 1, DOWN); this.say('titter', .5, 1, DOWN + .5); this.p.tell('fell'); }
  update(dt, f, s, run) {
    const { p, rink: R } = this, N = p.app.nav, y = R.floor, calm = p.calm; let push = f > 0 ? f : 0, w = 0; this.bumped -= dt; this.shy -= dt;
    if (this.fall) { push = s = f = 0; this.fall += dt; this.v = this.fall < DOWN + .5 ? this.lost * (1 - this.fall / (DOWN + .5)) * .7 : 0; if (this.fall > DOWN + SIT + UP) { this.fall = 0; this.f.sta = 2; this.way = Math.min(this.way, 40); } }
    // where to: after the eyes while one pushes, and with the sideways keys the eyes come along
    const most = Math.min(2.8, HOLD / Math.max(.8, Math.abs(this.v))); if (push) { const d = wrap(p.yaw - this.h); if (this.v < .3) this.h += d * near(dt, 9); else w = clamp(d * 3.4, -most, most); } if (s) { const q = -s * (this.v > .3 ? most * .9 : 1.7); w = clamp(w + q, -most * 1.1, most * 1.1) || q; if (this.v <= .3) w = q; p.yaw = wrap(p.yaw + q * dt); } this.h = wrap(this.h + w * dt);
    // how fast
    const top = (run ? FAST : EASY) * (this.way < 25 ? .75 : 1); if (push && this.v < top) this.v += PUSH * push * (1 - .55 * this.v / top) * (1 + .7 * Math.sin(this.ph * 2)) * dt; else if (this.v > 0 && (!push || this.v > top)) this.v = Math.max(0, this.v - (LOSS + AIR * this.v * this.v) * dt); this.v -= Math.min(Math.max(0, this.v), Math.abs(w) * this.v * .05 * dt);
    this.scrape = 0; if (f < 0) { if (this.v > .1) { this.v = Math.max(0, this.v + f * TOE * dt); this.scrape = 1; } else { this.v = Math.max(-1.1, this.v + f * 1.2 * dt); this.h += wrap(p.yaw - this.h) * near(dt, 4); } } else if (this.v < 0) this.v = Math.min(0, this.v + (push ? 3 : .8) * dt);
    // along the floor, round everybody else, and not through the rail
    const n = Math.max(1, Math.ceil(Math.abs(this.v) * dt / .12)), ox = p.x, oz = p.z, dx = -Math.sin(this.h), dz = -Math.cos(this.h); let hit = null; for (let i = 0; i < n; i++) { const X = p.x, Z = p.z; let [x, z] = N.push(X + dx * this.v * dt / n, Z + dz * this.v * dt / n, .34, p.y); [x, z] = R.apart(x, z, y); hit ||= R.met; [x, z] = N.push(x, z, .34, p.y); const g = N.floor(x, z, y + .05, .3); if (Math.abs(g - y) > .15) { x = X; z = Z; if (this.shy < 0) { this.shy = 9; p.tell('skates', 'door'); } } p.x = x; p.z = z; }
    const ax = p.x - ox, az = p.z - oz, went = Math.hypot(ax, az), want = Math.abs(this.v) * dt; if (want > 1e-4 && !this.fall) { const along = (ax * dx + az * dz) * Math.sign(this.v) / want; if (along < .985) {
      if (hit) { const c = this.v; if (this.bumped < 0 && c > 1.2) { this.bumped = 1.2; this.say('thump', .35 + .1 * c, 1.2); if (c > THROWN + 1.2) this.tumble(); else p.tell('skates', 'bump'); } this.v *= Math.exp(-dt * 7); }
      else if (along < .5 && this.v > .9) { this.say('knock', Math.min(1, this.v / 4), .6); this.say('thud', Math.min(1, this.v / 5), 1.1); if (this.v > THROWN) this.tumble(); else { this.v *= -.22; if (!calm) p.dv = -.5; } }
      else if (this.v > 0) { this.v = Math.max(0, Math.min(this.v, went / dt * 1.02)) * Math.exp(-dt * .8); if (went > want * .3) this.h += wrap(Math.atan2(-ax, -az) - this.h) * near(dt, 14); } } }
    p.y = y; p.vx = dt ? ax / dt : 0; p.vz = dt ? az / dt : 0; this.way += went; this.round(dt, went); this.body(dt, w, push, y);
  }
  /** Once round, and how long it took. */
  round(dt, went) {
    const { p, rink: R } = this, A = inPoly(p.x, p.z, this.hall ||= HALL_IN.map(q => S(...q))) ? R.show.hall : R.show.open; if (A !== this.from) { this.from = A; this.sum = this.t = 0; this.ang = undefined; } const a = Math.atan2(p.x - A.x, p.z - A.z), r = Math.hypot(p.x - A.x, p.z - A.z); if (this.ang !== undefined && r > 6) this.sum += wrap(a - this.ang); this.ang = a; if (went) this.t += dt;
    if (this.sum < -.9) { this.sum = this.t = 0; if (!this.told) { this.told = true; p.tell('skates', 'wrong'); } } if (this.sum > TAU) { const t = this.t, name = A === R.show.hall ? 'hall' : 'open', B = store.get('laps') || {}, was = B[name]; this.sum -= TAU; this.t = 0; if (!was || t < was) { B[name] = t; store.set('laps', B); } p.tell('lap', { t, was, name }); }
  }
  /** Legs, arms and shadow, and the eye above them. */
  body(dt, w, push, y) {
    const { p, f } = this, a = f.a, v = Math.max(0, this.v), T = p.app.t ?? 0, k = near(dt, 7), calm = p.calm; this.look += dt; if (push && !this.fall) this.ph += dt * Math.max(3.3, v * 1.25); else { const q = (Math.ceil((this.ph / TAU - .25) * 2 - .02) / 2 + .25) * TAU; this.ph = Math.min(q, this.ph + dt * 4.2); } this.bank += (Math.atan(v * w / 9.81) - this.bank) * k; if (this.way > 45) f.sta = 0;
    const green = clamp(1 - this.way / 90), shake = green * .5 * (v > .2 ? 1 : .4), sway = push ? Math.sin(this.ph) : 0; this.sway = lerp(this.sway || 0, sway, k); let up = Pose.skate(f, this.ph, .05 * Math.cos(this.ph) * (push ? 1 : .3) - this.bank * .7), e = 1.60, lean = 0, tip = 0;
    if (f.sta === 2) { a[16] += shake * .7 * Math.sin(this.look * 5.7); a[17] -= shake * .7 * Math.sin(this.look * 4.9 + 1); }
    if (this.fall) { const t = this.fall, q = this.was, G = (A, B, u) => { for (let i = 0; i < 11; i++) a[12 + i] = lerp(A[i], B[i], u); }; if (t < DOWN) G(q, SAT, ease(t / DOWN)); else if (t < DOWN + SIT) G(SAT, SAT, 0); else { const u = (t - DOWN - SIT) / UP; if (u < .5) G(SAT, CROUCH, ease(u * 2)); else { const S = [...a.slice(12, 23)]; G(CROUCH, S, ease(u * 2 - 1)); } } const sit = t < DOWN + SIT + UP * .3, low = Pose.soles(f, sit ? 1 : 0); up = t < DOWN ? lerp(0, low, (t / DOWN) ** 2) : low; if (this.last !== undefined && t > DOWN) up = lerp(this.last, up, near(dt, 12)); const c = Math.cos(a[22]); e = .94 + .66 * c; tip = t < DOWN ? .30 * ease(t / DOWN) : .30 * Math.exp(-(t - DOWN) * 2.2); }
    this.last = up; f.r = this.h; const back = lerp(.13, .36, clamp((-p.pitch - .35) / .7)) * (this.fall ? .4 : 1); /* bent over far enough to see one's own feet */ f.x = p.x + Math.sin(this.h) * back; f.z = p.z + Math.cos(this.h) * back; f.fl = y; f.y = y + up * f.s; Figures.stand(f);
    p.dv += (-p.dip * 190 - p.dv * 22) * dt; p.dip += p.dv * dt; const C = p.app.cam, cs = Math.cos(this.h), sn = Math.sin(this.h), o = calm ? 0 : this.sway * .07, wob = calm ? 0 : shake * .05 * Math.sin(this.look * 3.3) + shake * .03 * Math.sin(this.look * 5.1); lean = calm ? 0 : this.bank * .42 + this.sway * -.018 * (push ? 1 : 0) + wob; C.position.set(p.x + cs * o, f.y + e + .06 + (calm ? 0 : p.dip), p.z - sn * o); p.E.set(clamp(p.pitch + (calm ? 0 : tip), -1.5, 1.5), p.yaw, lean); C.quaternion.setFromEuler(p.E); p.eyeY = y; p.feet = y;
  }
}
