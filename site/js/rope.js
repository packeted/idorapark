// A rope of the smoke balloon in the visitor's own hands, and the field glasses after that. While the bag fills it pulls harder and harder; when Hamilton calls out, everybody has to let go at once,
// and whoever holds on goes up with it. Later one follows him with the eye, or nearer, through the glasses; from right below little is to be seen of his tricks, so the eye may also go up beside him,
// which nobody could do then. What happens in the air is in ascent.js.
import { CUT, GO, rise } from './ascent.js';
import { FLUE, HOLDERS, STEP, YOURS } from './launch.js';
import { clamp, lerp, smooth } from './util.js';
const FEET = 3.2808, DOING = { hang: 'He hangs by his hands.', pike: 'He pulls himself up.', sit: 'He sits on the bar and waves to you.', knees: 'He hangs by his knees!', ankles: 'By his ankles, head down!' };

export class Rope {
  constructor(P) { Object.assign(this, { P, id: 'ascent', name: 'Balloon ascension', bye: 'Go back behind the rope', late: 'The balloon only goes up in the afternoon, so the clock has moved.', turn: [1.1, .5], hold: true, whole: true, held: false, tap: false, zoom: 0, z: 0, up: 0, rope: false, aloft: false, far: 1, o: 0 }); }
  get A() { return this.P.app.ascent; }
  get open() { return !!this.A?.on && this.P.app.crowd.level > .06; }
  /** While the bag fills there is a rope to take, and before the next one goes up. In between one can only watch. */
  get early() { const { T, LAND } = this.A; return T < GO - 5 || T > LAND + 4; }
  get first() { return +this.early; }
  get label() { return this.early ? 'Take hold of a rope' : 'Watch through field glasses'; }
  near(x, z) { const d = Math.hypot(x - STEP[0] - 1.1, z - STEP[1]); return d < 2.4 && { k: this.first, d }; }
  start(k) {
    const { P, A } = this, { me } = P, [x, z] = k ? HOLDERS[YOURS] : [STEP[0] + .9, STEP[1]]; A.guest = this; if (k && (A.T < 30 || A.T > A.LAND)) A.turnTo(30); Object.assign(this, { rope: !!k, zoom: 0, z: 0, up: 0, v: 0, let: 0, word: '', to: null, aloft: false, far: 1, o: 0 }); me.home = null; me.free(); me.stand(x, z, Math.atan2(x - FLUE[0], z - FLUE[1])); this.g = me.f.y = P.app.park.H(x, z); me.f.a[29] = 9; this.update(0, P.t);
  }
  stop() { const { me } = this.P; me.free(); me.lean = me.squat = me.stride = me.pitch = me.look = 0; this.A.guest = null; this.rope = this.aloft = false; document.body.classList.remove('glasses'); }
  out() { return [STEP[0] + 1.3, STEP[1], Math.PI / 2]; }
  /** With the naked eye, or through the glasses: then the lens takes in ten metres around him, and later the parachute above him too. */
  fov() { if (this.aloft) return this.P.app.cam.aspect < 1 ? 66 : 52; const { A } = this, e = this.P.eye, w = this.P.app.cam.aspect < 1 ? 76 : 62, d = Math.hypot(e.x - A.eye[0], e.y - A.eye[1], e.z - A.eye[2]), n = clamp(2 * Math.atan(lerp(3.2, 8, A.T > CUT && A.T < A.LAND ? A.o : 0) / d) * 180 / Math.PI, 2.2, w); return w * (n / w) ** this.zoom; }
  wheel(d) { if (this.aloft) this.far = clamp(this.far * Math.exp(d * .0012), .55, 4); else if (!this.rope) this.z = clamp(this.z - d * .0016); }
  /** He is in the air, and one can go up beside him. */
  get high() { return this.A.T > this.A.OFF && this.A.T < this.A.LAND - 1; }
  /** Up beside him, or back to where one stands. */
  rise(on) { this.P.p.cut(() => { this.aloft = on; this.z = this.zoom = 0; this.to = null; this.o = 0; }, true); }
  /** Between two balloons, and while the next one is filled, one can take a rope again. */
  get over() { const { T, LAND } = this.A; return !this.rope && (T > LAND + 12 || T < GO - 9); }
  press() {
    const { P, A } = this; if (this.over) { P.p.cut(() => this.start(1)); return; } if (this.aloft) { this.rise(false); return; } if (!this.rope) { if (this.z > .5 && this.high) this.rise(true); else this.z = this.z > .5 ? 0 : 1; return; }
    if (A.T < GO - 1.1) { this.word = A.T < GO - 8 ? 'Not yet! It would lean over without you.' : 'Not yet! Wait until he calls.'; this.said = P.t; return; } this.off();
  }
  /** Let go. How long after the call? */
  off() { const { P, A } = this, t = Math.max(0, A.T - GO + .25); this.rope = false; this.let = t; P.me.free(); P.G.say('whap', P.me.out([0, 1.2, -.4]), .5); if (this.up < 1.45) P.record('ascent', Math.max(1, Math.round(1000 - t * 500))); this.word = this.up > .9 ? 'It had you off the ground!' : t < .02 ? 'A hair too soon, but nobody saw it.' : t < .5 ? 'Right on the word!' : 'In time. It was just about to take you along.'; this.said = P.t; }
  hud() {
    const { A, P } = this, { T } = A, fresh = this.word && P.t - this.said < 3.6; if (this.rope) { const now = T > GO - 1.05; return { big: '', word: now ? 'LET GO!' : fresh ? this.word : T > GO - 7 ? 'He takes hold of the bar. Get ready.' : T > GO - 17 ? 'Here comes Frank Hamilton.' : A.f > .8 ? 'It is nearly full. Lean back and hold on.' : A.f > .4 ? 'The smoke wants to go up. Keep the rope tight.' : 'The bag fills with smoke from the fire.', gauge: { at: this.pull, good: [.90, 1] }, act: 'to let go when he calls' }; }
    const h = Math.max(0, (A.he.f.y - A.g) * FEET), high = T > A.OFF && T < A.LAND; return { big: high ? Math.round(h / 10) * 10 : '', unit: high ? 'feet up' : '', word: fresh ? this.word : T < 14 ? 'The men pull up the empty bag.' : T < GO - 17 ? 'Smoke from the fire fills the bag.' : T < GO - 8 ? 'Here comes Frank Hamilton.' : T < GO ? 'He takes hold of the bar.' : this.over ? 'The men spread out the bag for the next one.' : T > A.LAND ? 'He is down, and not a scratch on him.' : T > CUT + 3 ? 'The parachute is open. He comes down.' : T > CUT ? 'He has cut himself loose!' : T > CUT - 5 ? 'He reaches for the cord.' : high ? DOING[A.doing] || '' : 'He runs along underneath.', again: this.over && (T < GO ? 'to take hold of a rope' : 'to hold a rope of the next balloon'), act: this.aloft ? 'to come back down' : this.z < .5 ? 'to raise your field glasses' : high ? 'to go up there with him' : 'to lower your field glasses', best: this.best };
  }
  get best() { const b = this.P.best.ascent; return b && 'let go ' + ((1000 - b) / 500).toFixed(2) + ' s after the call'; }
  update(dt, t) {
    const { P, A } = this, { me } = P, { T } = A, f = me.f, [hx, hz, a] = HOLDERS[YOURS], gust = A.gust(a), full = smooth(.45, 1, A.f); this.pull = clamp(.06 + .86 * A.f ** 1.5 * (.90 + .16 * gust) + (T > GO - 6 ? .06 : 0)); me.walk = 0; me.look = 1; me.yaw = 0;
    if (this.rope) {
      // the balloon tugs; after the call it takes along whoever has not let go
      this.up = T > GO + .05 ? rise(T - GO - .05) : 0; this.v = 0; const R = .25 * full * gust, x = hx - Math.cos(a) * R, z = hz - Math.sin(a) * R; me.stand(x, z, Math.atan2(x - FLUE[0], z - FLUE[1])); f.y = this.g + this.up; me.lean = -.20 * full * (.6 + .4 * gust) * (1 - clamp(this.up)); me.stride = .7 * full * (1 - clamp(this.up)); const E = me.out([lerp(.07, .20, clamp(this.up)), 1.28 + .10 * full * gust + .55 * clamp(this.up), -.42]), p = A.bag.at(A.band, a / Math.PI / 2), l = Math.hypot(...p.map((v, i) => v - E[i])); this.end = E; me.hold(1, E); me.hold(-1, E.map((v, i) => v + (p[i] - v) / l * .24)); if (dt && A.f > .55 && Math.random() < dt * .7) P.G.say('creak', E, .25 + .2 * full, 1.3); if (this.up > 1.5) this.off();
    } else if (this.up > 0) { this.v -= 9.81 * dt; this.up += this.v * dt; if (this.up <= 0) { if (this.v < -2.5) { P.G.say('thud', me.out([0, 0, 0]), .7); A.laughs(); this.jolt = -.06; } this.up = 0; } f.y = this.g + this.up; } else { me.lean = lerp(me.lean, 0, Math.min(1, dt * 4)); me.stride = lerp(me.stride, 0, Math.min(1, dt * 4)); }
    this.jolt = (this.jolt || 0) * Math.exp(-dt * 8); me.pose(t, dt); this.zoom += (this.z - this.zoom) * (1 - Math.exp(-dt * 7)); const near = 1 - this.zoom; this.turn[0] = lerp(.05, 1.1, near ** 2); this.turn[1] = lerp(.04, .5, near ** 2); document.body.classList.toggle('glasses', this.zoom > .55);
    if (this.aloft) { /* round him with the pointer; farther off when the parachute is over him */
      if (T > A.LAND + 10 || T < GO) { if (!P.p.then) this.rise(false); } this.o += ((T > CUT && T < A.LAND + 4 ? A.o : 0) - this.o) * (1 - Math.exp(-dt * 1.6)); const a = 2.2 + .05 * (T - GO) - P.sx * 2.6, e = clamp(.22 - P.sy * .75, -.5, 1.2), d = (lerp(4.4, 15, this.o) + (T > A.LAND ? 2 : 0)) * this.far, c = A.eye.slice(); c[1] += lerp(.25, 4.6, this.o); const x = c[0] + Math.sin(a) * Math.cos(e) * d, z = c[2] + Math.cos(a) * Math.cos(e) * d; this.turn[0] = this.turn[1] = 0; P.view([x, Math.max(P.app.park.H(x, z) + 1.3, c[1] + Math.sin(e) * d), z], c); return; }
    if (this.z > 0 && T > A.LAND - 5.5 && T < A.LAND) this.z = 0; // by now the naked eye is enough
    // the eye goes to the bag, then to him, and stays with him
    const e = P.head(me, .06), w = smooth(GO - 16.5, GO - 15, T) * lerp(.84, .50, clamp(P.app.cam.aspect * 2 - 2)), bag = [FLUE[0], A.g + lerp(3.4, 5.0, smooth(0, .8, A.f)) + (T > GO ? rise(T - GO) * 1.3 : 0), FLUE[1]], him = A.eye, to = this.rope && T > GO ? bag : T < GO + .3 ? bag.map((v, i) => lerp(v, him[i], T > GO - 17 ? w : 0)) : T > A.LAND + 14 ? [FLUE[0], A.g + 3, FLUE[1]] : him, k = dt ? 1 - Math.exp(-dt * lerp(T > GO && T < GO + 3 ? 5 : 3.2, 14, this.zoom)) : 1; this.to = this.to ? this.to.map((v, i) => lerp(v, to[i], k)) : to.slice(); P.view(e, this.to);
  }
}
