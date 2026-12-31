// The machines of the Penny Arcade, worked by the visitor: four picture machines, the punching bag, the grip tester, the scale, the fortune teller, three
// cabinets full of cards and the piano. What they look like is in arcade.js, how they move on their own is in pennies.js, their films are in reels.js.
import { MUTO, BAG, SEER, SCALE, GRIP, PANE } from './arcade.js';
import { over, wait } from './games.js';
import { stoop } from './pennies.js';
import { Studio, PACE } from './film.js';
import { REELS } from './reels.js';
import { picture, VIEWS12, SIGNS, LETTERS, FORTUNES } from './cards.js';
import { Turn, ease, mix } from './turn.js';
import { clamp, lerp, smooth, TAU } from './util.js';
const curve = (a, b, c, k) => a.map((v, i) => (1 - k) * (1 - k) * v + 2 * k * (1 - k) * b[i] + k * k * c[i]);

/** What they have in common: a frame M that stands on the floor with its face at plus z, a slot for a cent, and room for one. */
class Machine extends Turn {
  constructor(P, o) { super(P, { at: 'arcade', fare: '1¢', off: .8, ...o }); }
  get V() { return this.zone.V; }
  /** How far somebody at x, z is from the spot d metres before a machine, if that is near enough. */
  by(M, x, z, d = this.off, r = .85) { const p = M.at(0, 0, d), e = Math.hypot(p[0] - x, p[2] - z); return e < r ? e : null; }
  place(M, d) { const { me } = this.P, q = M.at(0, 0, d); this.M = M; me.stand(q[0], q[2], M.r); me.f.y = q[1]; return me; }
  out() { const q = this.M.at(0, 0, this.off + .12); return [q[0], q[2], this.M.r, q[1]]; }
  say(k, p, v = 1, rate = 1, at) { this.G.say(k, this.M.at(...p), v, rate, at); }
  stop() { }
  /** A cent out of the left pocket and into the slot. */
  *cent(slot, lean = .22) { const { me } = this.P, a = [-.20, .90, -.08], b = me.into(...this.M.at(...slot)); yield* over(.22, k => me.hold(-1, a, ease(k), 1)); yield* over(.45, k => { me.hold(-1, mix(a, b, ease(k)), 1, 1); me.lean = lean * ease(k); }); this.say('coin', slot, .9, .95 + .1 * Math.random()); yield* wait(.12); yield* over(.35, k => { me.w[0] = 1 - ease(k); me.lean = lean * (1 - ease(k)); }); me.free(); }
  /** Let the eye follow the head, looking at a point of the machine. */
  watch(to, dt, fwd) { const { P } = this, e = P.head(P.me, fwd), o = this.eye1, t = this.M.at(...to), q = this.look1; if (!q) this.look1 = t; else { const k = 1 - Math.exp(-dt * 7); t.forEach((v, i) => { q[i] += (v - q[i]) * k; }); } P.view(o ? mix(e, this.M.at(...o), this.in1 || 0) : e, this.look1); }
}

const FILMS = [
  ['niagara', 'Niagara Falls', 'The makers of this machine took their camera to Niagara in 1896.', 'The light goes out. The straw hat suits him.'],
  ['pillows', 'A Pillow Fight', 'Edison sold a pillow fight in 1897, his rivals another one in 1902. It never failed.', 'The light goes out. The lady in black has a good arm.'],
  ['express', 'Empire State Express', 'A film of this train was on the bill when these pictures were first thrown on a screen in New York, in October 1896.', 'The light goes out. You are still on the right side of the track.'],
  ['fight', 'The Big Fight, Round Six', 'In 1899 a whole prize fight was filmed at Coney Island, under hundreds of arc lamps.', 'The light goes out at the count of eight. Nobody here has ever seen nine.'],
];
/** Eyes to the hood, a hand on the crank. The pictures come as fast as the visitor turns, and only forward, whichever way he turns. */
export class Peep extends Machine {
  constructor(P) { super(P, { id: 'muto', name: 'Picture machine', label: 'Look into a picture machine', off: .60, turn: [0, 0], whole: true, hold: true, click: 'Hold the button down ', touch: 'Hold a finger down ' }); this.q = stoop(1, 0); }
  near(x, z) { let b = null; this.V.muto.forEach((M, k) => { const d = this.by(M, x, z, .60, .75); if (d !== null && (!b || d < b.d)) b = { k, d, label: 'Look at “' + FILMS[k][1] + '”' }; }); return b; }
  start(i) { const { P, zone } = this, { app } = P; this.i = i; [this.film, this.name, this.fact, this.end] = FILMS[i]; zone.take('muto', i); this.place(this.V.muto[i], this.q.off); this.studio ||= new Studio(app, REELS); Object.assign(this, { k: 0, pos: 0, v: 0, lamp: 0, over: 0, fl: 0, hand: 0, word: '', F: null, look1: null }); app.view = () => this.peek(); this.begin(); this.update(0); }
  stop() { this.P.app.view = null; this.zone.give('muto', this.i); }
  fov() { return 54; }
  get N() { return Math.floor(this.F.long * PACE) - 1; }
  *round() {
    const { P, i, zone } = this, { me } = P; yield* this.cent([MUTO.slot[0], MUTO.slot[1], MUTO.slot[2] + .02], .26); yield* over(.6, k => { const e = ease(k); this.k = k; me.lean = this.q.lean * e; me.pitch = this.q.pitch * e; this.hand = e; }); this.k = 1; yield; this.F = this.studio.film(this.film); yield;
    for (;;) {
      Object.assign(this, { pos: 0, over: 0, word: 'Point higher to turn faster, lower for slow motion.' }); yield* over(.5, k => { this.lamp = ease(k); });
      for (let seen = 0; this.pos < this.N - 1;) { const dt = yield, w = this.held ? Math.max(.12, 1 + P.y * 1.1) : 0; this.v += (w - this.v) * Math.min(1, dt * 7); if (this.v < .004) this.v = 0; this.crank(this.v * dt); seen += this.v * dt; if (seen > 5) this.word = this.fact; }
      this.pos = this.N - 1; this.word = this.end; this.over = 1; this.say('clack', [0, .95, .1], .5, 1.5); yield* over(.35, k => { this.lamp = 1 - ease(k); this.v *= .9; }); this.v = 0; this.lamp = 0; yield* this.press1(); this.say('coin', MUTO.slot, .9);
    }
  }
  crank(d) { this.pos = Math.min(this.N - 1, this.pos + d * PACE); this.zone.turn[this.i] += d * TAU; this.zone.setCrank(this.i); if ((this.fl -= d) <= 0 && d) { this.fl = .5; this.say('flutter', [0, .95, .1], .75 * Math.min(1, .4 + this.v), .85 + .15 * this.v); } }
  wheel(dy) { if (this.lamp > .9 && !this.over) this.crank(Math.min(12, Math.abs(dy) * .03) / PACE); }
  /** What the eye sees at the hood; before that it sees the room. */
  peek() { if (this.k < 1) return false; const { F, studio } = this; if (!F) { const r = this.P.app.r; r.setRenderTarget(null); r.setClearColor(0x000000, 1); r.clear(); return true; } const n = Math.floor(this.pos); studio.peep(F, n, this.pos - n, this.lamp * (1 - this.P.app.post.fade)); return true; }
  update(dt) {
    const { P, M } = this, { me } = P; if (dt) this.run.next(dt); const [cx, cy, cz] = MUTO.crank, a = this.zone.turn[this.i]; if (this.hand) { me.hold(1, M.at(cx + .055, cy + Math.cos(a) * MUTO.arm, cz + Math.sin(a) * MUTO.arm), this.hand); me.hold(-1, M.at(...MUTO.rest), this.hand); } me.pose(P.t, dt);
    const e = smooth(.1, 1, this.k), [, hy, hz] = MUTO.eye, at = mix(P.head(), M.at(0, hy + .024, hz + .021), e); P.view(at, mix(M.at(0, 1.20, .10), M.at(0, hy - .15, hz - .13), e));
  }
  hud() { return { word: this.word, act: this.lamp && this.v < .05 && 'to turn the crank', again: this.over && 'for another cent’s worth', gauge: this.F && { at: this.pos / this.N, good: [0, 0] } }; }
}

/** Three blows at a bag that swings. What counts is to meet it at the bottom of its swing, on its way back. */
export class Bag extends Machine {
  constructor(P) { super(P, { id: 'bag', name: 'Punching bag', label: 'Hit the punching bag', off: .74, turn: [.16, .10], hold: true, click: 'Hold the button down ', touch: 'Hold a finger down ' }); }
  near(x, z) { const d = this.by(this.V.bag, x, z, .74, .8); return d !== null && { k: 0, d }; }
  start() { this.zone.take('bag'); this.place(this.V.bag, .74); this.look1 = null; this.look = [0, 1.68, .02]; this.at1 = 0; Object.assign(this, { blows: [], high: 0, over: 0 }); this.begin(); this.watch(this.look, 0, -.24); }
  stop() { this.zone.U.keep = 0; this.zone.give('bag'); }
  fov() { return this.P.app.cam.aspect < 1 ? 74 : 60; }
  *round() {
    const { P, zone, M } = this, { me } = P, { U } = zone, R = M.r, hit = [0, 1.42, BAG.z + .115], guard = [-.14, 1.42, -.40], rest = [.15, 1.39, -.38], back = [.38, 1.34, -.02], push = () => me.into(...M.at(0, 1.44, hit[2] + .01));
    yield* this.cent([.20, 1.05, .26], .1); for (;;) {
      Object.assign(this, { blows: [], high: 0, over: 0, word: 'Meet it at the bottom of its swing, on its way back to you.' }); yield* over(.35, k => { const e = ease(k); me.hold(-1, guard, e, 1); me.hold(1, rest, e, 1); me.lean = .08 * e; });
      yield* over(.16, k => me.hold(-1, mix(guard, push(), k), 1, 1)); U.w = -2.6; U.keep = .52; this.say('whap', hit, .25, 1.5); yield* over(.25, k => me.hold(-1, mix(push(), guard, ease(k)), 1, 1));
      for (let i = 0; i < 3; i++) {
        this.look = [0, 1.70, .04]; yield* this.press1(); let k = 0; for (; this.held || k < 1;) { k = Math.min(1, k + (yield) / .26); const e = ease(k); me.hold(1, mix(rest, back, e), 1, 1); me.f.r = R - .50 * e; me.lean = lerp(.08, -.05, e); }
        yield* over(.13, u => { me.f.r = R + lerp(-.50, .20, u); me.hold(1, curve(back, [.10, 1.18, -.26], me.into(...M.at(...hit)), u ** 1.5), 1, 1); me.lean = lerp(-.05, .20, u); });
        const q = (1 - smooth(.13, .50, Math.abs(U.a))) * (U.w > -.4 ? 1 : .5), v = Math.min(1, .28 + .73 * q); zone.land(me, v); this.jolt = -.02; const n = Math.round(v * 100); this.high = Math.max(this.high, n); this.blows.push(v > .95 ? 1 : 0); P.record('bag', n); this.look = [0, 1.80, .02]; P.mark(n, M.at(0, BAG.dial[1] + .05, .05));
        this.word = v > .95 ? 'The bell! That is all the machine has.' : v > .75 ? 'Good and solid. A little closer to the bottom of the swing.' : U.a > 0 ? 'Too late. It was on top of you already.' : 'Too soon. Let it come to you.';
        const s = me.hands[1].slice(); yield* over(.40, u => { const e = ease(u); me.f.r = R + .20 * (1 - e); me.hold(1, mix(s, rest, e), 1, 1); me.lean = lerp(.20, .08, e); }); yield* wait(.75);
      }
      const b = this.blows.filter(Boolean).length; this.word = b === 3 ? 'Three bells. The young man in the straw hat would like to know your trainer.' : b ? 'You rang it. The young man in the straw hat says that he loosened it up for you.' : this.high > 75 ? 'No bell, but nobody is laughing.' : 'The bag is ahead on points.'; U.keep = 0; this.over = 1; yield* over(.4, k => { me.w[0] = me.w[1] = 1 - ease(k); me.lean = .08 * (1 - k); }); me.free(); yield* this.press1(); this.say('coin', [.2, 1.05, .2], .9);
    }
  }
  /** The hand of the panel goes round with the bag; in the red, a fist that starts now arrives at the right moment. */
  update(dt) { const { P, zone } = this, { U } = zone; this.run.next(dt); this.jolt = (this.jolt || 0) * Math.exp(-dt * 9); P.me.pose(P.t, dt); const ph = Math.atan2(U.a * 5.37, U.w) + 5.37 * .13; this.at1 = U.keep ? ((ph / TAU + .5) % 1 + 1) % 1 : 0; this.watch(this.look, dt, -.24); }
  hud() { return { big: this.high, unit: 'of 100', shots: this.blows, of: 3, gauge: { at: this.at1, good: [.43, .57] }, word: this.word, again: this.over && 'for three more blows', act: this.held ? 'and let go in the red' : 'to draw back your fist', best: this.P.best.bag }; }
}

/** Two handles and a dial: as fast as you can for five seconds. */
export class Grip extends Machine {
  constructor(P) { super(P, { id: 'grip', name: 'Grip tester', label: 'Test your grip', off: .62, turn: [.10, .08], click: 'Click ', touch: 'Tap ' }); }
  near(x, z) { const d = this.by(this.V.grip, x, z, .62, .75); return d !== null && { k: 0, d }; }
  start() { this.place(this.V.grip, .50); this.look1 = null; Object.assign(this, { n: 0, high: 0, left: 5, going: 0, over: 0, show: 0, word: '' }); this.begin(); this.watch([0, 1.22, 0], 0); }
  stop() { this.zone.dial[1] = -2.2; }
  fov() { return this.P.app.cam.aspect < 1 ? 66 : 54; }
  *round() {
    const { P, zone, M } = this, { me } = P, [bx, by, bz] = GRIP.bar; const hold = (w, sh = 0) => { for (const s of [-1, 1]) me.hold(s, M.at(s * (bx + .03) + sh, by + .01, bz + .03), w); }; yield* this.cent([.10, .98, .24], .12); yield* over(.4, k => { hold(ease(k)); me.lean = .10 * ease(k); }); for (;;) {
      Object.assign(this, { n: 0, high: 0, left: 5, going: 0, over: 0, word: 'Five seconds, both hands. It starts with your first squeeze.' }); this.tap = false; while (!this.tap) { yield; hold(1); } this.going = 1; this.word = '';
      for (let t = 0; t < 5;) { const dt = yield; t += dt; this.left = Math.max(0, 5 - t); if (this.tap) { this.tap = false; this.n += .125 * (1 - this.n); this.say('creak', GRIP.dial, .25 + this.n * .5, 1.5 + this.n * .6); } this.n -= .60 * this.n * dt; const v = clamp(1.42 * this.n); this.high = Math.max(this.high, v); hold(1, .004 * v * Math.sin(t * 47)); me.lean = .10 + .10 * v; }
      this.going = 0; const lb = Math.round(this.high * 200), top = P.record('grip', lb); this.word = (top ? 'Your best yet. ' : '') + (lb < 70 ? 'Enough to open a jar of pickles.' : lb < 110 ? 'Enough to hold on to a hat on the Scenic Railway.' : lb < 150 ? 'Enough to be the last one on the Social Whirl.' : lb < 180 ? 'Enough to stop the miniature train.' : 'You can let go now. The bar is bending.'); if (lb >= 150) this.say('bell', GRIP.dial, .6, 1.2); this.over = 1; let u = 0; this.tap = false; for (; !this.tap || u < .8;) { const dt = yield; u += dt; if (u < .8) this.tap = false; this.n *= Math.exp(-dt * 1.2); me.lean = lerp(me.lean, .10, Math.min(1, dt * 3)); hold(1); } this.say('coin', [.1, .98, .2], .9);
    }
  }
  update(dt) { const { P, zone } = this; this.run.next(dt); const want = clamp(1.42 * this.n); this.show += (want - this.show) * Math.min(1, dt * 14); zone.dial[1] = -2.2 + 4.4 * this.show; P.me.pose(P.t, dt); this.watch([0, 1.24, 0], dt); }
  hud() { return { big: Math.round((this.over ? this.high : this.show) * 200), unit: 'pounds', word: this.word, again: this.over && 'to try again', act: 'as fast as you can', gauge: { at: this.left / 5, good: [0, 0] }, best: this.P.best.grip && this.P.best.grip + ' pounds' }; }
}

/** Step up and see what you weigh in July 1912. */
export class Scale extends Machine {
  constructor(P) { super(P, { id: 'scale', name: 'Your weight', label: 'Step on the scale', off: .66, turn: [.12, .10], click: 'Click ', touch: 'Tap ' }); }
  near(x, z) { const d = this.by(this.V.scale, x, z, .66, .75); return d !== null && { k: 0, d }; }
  start() { const me = this.place(this.V.scale, .58); this.y0 = me.f.y; this.look1 = null; Object.assign(this, { over: 0, a: 0, word: '' }); this.begin(); this.watch([0, 1.46, -.1], 0, -.26); }
  stop() { this.zone.dial[0] = 0; }
  fov() { return this.P.app.cam.aspect < 1 ? 66 : 54; }
  *round() {
    const { P, zone, M } = this, { me } = P, a = M.at(0, 0, .58), b = M.at(0, .138, .22); yield* over(.6, k => { const e = ease(k); me.stand(lerp(a[0], b[0], e), lerp(a[2], b[2], e), M.r); me.f.y = lerp(a[1], b[1], smooth(.1, .7, k)); me.walk = Math.sin(Math.PI * k) * .7; }); me.walk = 0; me.f.on = false; /* he doesn't see himself from behind */ this.say('clack', [0, .1, .1], .4, .8); for (;;) {
      this.over = 0; this.word = 'The gentleman before you weighed as much as his trunk.'; yield* this.press1(); this.say('coin', [.1, 1.2, 0], .9); this.word = ''; yield* wait(.3); this.say('clack', SCALE.dial, .5, 1.3); let w = 0, x = 0; const to = 3.75; for (let t = 0; t < 3.4;) { const dt = Math.min(.04, yield); t += dt; w += ((to - x) * 34 - w * 3.6) * dt; x += w * dt; zone.dial[0] = x; } this.word = 'It stops to think.'; yield* wait(1.3); yield* over(2.6, k => { zone.dial[0] = lerp(x, 0, smooth(0, 1, k)) + .05 * Math.sin(k * 30) * (1 - k); }); zone.dial[0] = 0; this.say('clack', SCALE.dial, .4, 1.1);
      this.word = 'Nothing at all. The machine is quite right: this is July 1912, and you have not been born yet.'; this.over = 1; yield* wait(.8);
    }
  }
  update(dt) { this.run.next(dt); this.P.me.pose(this.P.t, dt); this.watch([0, 1.50, -.1], dt, -.26); }
  hud() { return { word: this.word, act: this.word && 'to put in a cent' }; }
}

/** The old lady behind the glass sees what has long been over. */
export class Seer extends Machine {
  constructor(P) { super(P, { id: 'seer', name: 'Your fortune told', label: 'Have your fortune told', off: .72, turn: [.12, .10], click: 'Click ', touch: 'Tap ' }); this.n = Math.floor(Math.random() * FORTUNES.length); }
  near(x, z) { const d = this.by(this.V.seer, x, z, .72, .85); return d !== null && { k: 0, d }; }
  start() { this.zone.take('seer'); this.place(this.V.seer, .74); this.look1 = null; this.look = [0, 1.33, -.05]; this.word = ''; this.over = 0; this.begin(); this.watch(this.look, 0); }
  stop() { this.zone.give('seer'); }
  fov() { return this.P.app.cam.aspect < 1 ? 60 : 50; }
  *round() {
    const { P, zone, M } = this, { me } = P, S = zone.S1; for (;;) {
      this.word = 'She sees everything that is going to happen. She has never been wrong.'; this.idle = 1; yield* this.press1(); this.idle = 0; this.word = 'Her hand moves over the cards.'; yield* this.cent([.24, 1.0, .33], .12); S.t = 0; this.look = [.03, 1.26, .0]; let t = 0; while (S.t < 9.2 && t < 12) t += yield; this.look = [.16, .98, .24];
      const tray = M.at(SEER.tray[0], SEER.tray[1] + .02, SEER.tray[2]); yield* over(.5, k => { me.hold(1, tray, ease(k)); me.lean = .30 * ease(k); }); yield* over(.4, k => { me.hold(1, mix(me.into(...tray), [.08, 1.30, -.34], ease(k)), 1, 1); me.lean = .30 * (1 - ease(k)); }); const [text, note] = FORTUNES[this.n = (this.n + 5) % FORTUNES.length]; P.give({ kind: 'fortune', title: 'Your fortune', text, note }); this.look = [0, 1.33, -.05]; while (P.card) yield; yield* over(.3, k => { me.w[1] = 1 - ease(k); }); me.free();
    }
  }
  update(dt) { this.run.next(dt); this.P.me.pose(this.P.t, dt); this.watch(this.look, dt); }
  hud() { return { word: this.word, act: this.idle && 'to put in a cent' }; }
}

const PILES = [['picture', 'Picture cards', 'Choose a picture card', 'to draw this card'], ['letters', 'Love letters', 'Choose a love letter', 'to draw this letter'], ['stars', 'Your horoscope', 'Read your horoscope', 'to draw this card']];
/** A window with twelve cards, four in a row. Point at one. */
export class Cabinet extends Machine {
  constructor(P) { super(P, { id: 'cards', name: 'Cards', off: .66, turn: [.06, .05], aim: 'ring', click: 'Click ', touch: 'Drag to choose, let go ' }); }
  near(x, z) { let b = null; this.V.cards.forEach((M, k) => { const d = this.by(M, x, z, .66, .75); if (d !== null && (!b || d < b.d)) b = { k, d, label: PILES[k][2] }; }); return b; }
  start(k) { this.kind = k; [, this.name, , this.act] = PILES[k]; this.place(this.V.cards[k], .74); this.look1 = null; Object.assign(this, { over: 0, wait: 0, n: 0, word: '' }); this.begin(); this.watch(this.pane(), 0); }
  pane() { return [PANE.x + 1.5 * PANE.dx, PANE.y + PANE.dy, PANE.z]; }
  fov() { return this.P.fit(.62, .78, .74); }
  card(n) { return this.M.at(PANE.x + (n % 4) * PANE.dx, PANE.y + (n >> 2) * PANE.dy, PANE.z); }
  *round() {
    const { P, M } = this, { me } = P; for (;;) {
      this.wait = 0; yield* this.press1(); this.wait = 1; const n = this.n; yield* this.cent([-.12, .80, .20], .12); this.say('slide', [0, .8, .2], .8, 1.2); yield* wait(.35); this.say('drop', [0, .62, .22], .35, 1.7); const tray = M.at(0, .64, .24); yield* over(.45, k => { me.hold(1, tray, ease(k)); me.lean = .34 * ease(k); });
      if (this.kind === 0) P.give(picture(P.app, n)); else if (this.kind === 1) { const [a, b, c] = LETTERS[n]; P.give({ kind: 'letter', lead: a, text: b, sign: c }); } else { const [a, b, c] = SIGNS[n]; P.give({ kind: 'stars', title: a, lead: b, text: c }); } yield* over(.35, k => { me.w[1] = 1 - ease(k); me.lean = .34 * (1 - ease(k)); }); me.free(); while (P.card) yield;
    }
  }
  update(dt) {
    const { P } = this; this.run.next(dt); P.me.pose(P.t, dt); this.watch(this.pane(), dt); if (this.wait) return; let b = 1e9; const a = P.app.cam.aspect; for (let i = 0; i < 12; i++) { const [x, y] = P.show(this.card(i)), d = Math.hypot((x - P.spot[0]) * a, y - P.spot[1]); if (d < b) { b = d; this.n = i; } } const s = P.show(this.card(this.n)), q = Math.min(1, dt * 14); this.s ||= s; P.spot[0] = this.s[0] += (s[0] - this.s[0]) * q; P.spot[1] = this.s[1] += (s[1] - this.s[1]) * q;
  }
  hud() { const { n, kind: k } = this; return { word: k === 0 ? VIEWS12[n][0] : k === 1 ? 'They are written by nobody in particular. Number ' + (n + 1) + '.' : SIGNS[n][0] + ', ' + SIGNS[n][1], act: this.act }; }
}

/** The piano needs only a nickel and no player. */
export class Nickel extends Machine {
  constructor(P) { super(P, { id: 'piano', label: 'Drop a nickel in the piano', fare: '5¢' }); }
  near(x, z) { const d = this.by(this.V.piano, x, z, .8, 1.0); return d !== null && !this.G.piano.play && !(this.G.piano.on && this.G.piano.t > .1) && { k: 0, d }; }
  /** Nothing to aim at and nothing to wait for. */
  quick() { const q = this.G.piano; this.M = this.V.piano; this.say('coin', [.3, 1.2, .2], 1, .9); this.G.soon(.6, () => { q.t = 0; q.on = true; }); }
}
export const MACHINES = [Peep, Bag, Grip, Scale, Seer, Cabinet, Nickel];
