// The photographer's booth on the midway, with the visitor behind the camera: under the dark cloth the picture stands on its head, two people in a paper
// moon can't sit still, and the plate forgives nothing. The booth and its everyday business are in booths.js and games.js.
import { MOON } from './booths.js';
import { over, wait } from './games.js';
import { snapshot, print } from './snap.js';
import { Turn, FLOOR, PI, ease, mix } from './turn.js';
import { clamp, lerp } from './util.js';
/** The plate is seven by five; the lens takes in the whole moon. */
const AR = 1.4, LENS = 56, FAR = 2.46, r = Math.random;

export class Portrait extends Turn {
  constructor(P) { super(P, { id: 'photos', at: 'photos', name: 'The photographer', label: 'Take the picture yourself', fare: '10¢', turn: [0, 0], whole: true, aim: 'none', click: 'Click ', touch: 'Drag, and let go ' }); }
  near(x, z) { const { F } = this.zone.S[0], [u, v] = this.G.local(F, x, z), d = Math.hypot(u - F.l * .5, v + .3); return u > 0 && u < F.l && v > -2.6 && v < 1.5 && { k: 0, d: Math.max(.6, d * .7) }; }
  start() {
    const { P, G, zone } = this, s = this.s = zone.S[0], { F } = s, { me } = P, p = this.p = zone.bodies[0], cx = this.cx = F.l * .5, q = F.at(cx + .05, FLOOR, -2.62), o = F.at(cx + .86, FLOOR, -2.95); zone.reset(); s.guest = me; s.lift = 0; s.still = 0; s.run = this.sitters(); s.run.next(); me.stand(q[0], q[2], F.r); me.f.y = q[1]; p.free(); p.stand(o[0], o[2], F.r + .25); p.f.y = o[1];
    this.lensAt = F.at(cx + .05, 1.42, -3.57); this.moon = F.at(cx + .08, 1.70, MOON.z); Object.assign(this, { cloth: 0, white: 0, over: 0, act1: 'go', word: 'The two in the moon are waiting. The photographer lends you his camera and holds the flash.', at1: null }); this.begin(); this.update(0);
  }
  stop() { const { P, zone, s } = this, { post } = P.app; post.dof = 0; post.glass = null; s.guest = null; zone.reset(); }
  out() { const { F } = this.s, p = F.at(F.l * .62, 0, 1.15); return [p[0], p[2], F.r]; }
  /** The glass fills most of the window, and shows exactly what will be on the plate. */
  get plate() { const a = this.P.app.cam.aspect, h = Math.min(.84, (innerHeight <= 520 ? 1 - 508 / innerWidth : .94) * a / AR); return [h * AR / a / 2, h / 2]; }
  fov() { return this.cloth < 1 ? 50 : 2 * Math.atan(Math.tan(LENS * PI / 360) / (this.plate[1] * 2)) * 180 / PI; }
  /** How far the lens is racked out, and which way the camera points; the pointer does both. */
  point() { const { P, off } = this, m = this.moon, e = this.lensAt, y = Math.atan2(e[0] - m[0], e[2] - m[2]) + off[0] - P.sx * .17, p = Math.atan2(m[1] - e[1], Math.hypot(e[0] - m[0], e[2] - m[2])); this.f = FAR * Math.exp(off[1] + P.sy * .8); return [y, p]; }
  *round() {
    const { P, G, s, p } = this, { me } = P, { app } = P, { post } = app, F = s.F; for (;;) {
      this.off = [(r() < .5 ? -1 : 1) * (.05 + .06 * r()), (r() < .5 ? -1 : 1) * (.25 + .30 * r())]; this.act1 = 'go'; yield* this.press1(); this.act1 = ''; const c = F.at(this.cx + .05, 1.36, -3.04); yield* over(.45, k => { const e = ease(k); me.lean = .50 * e; me.pitch = -.1 * e; me.hold(-1, [c[0], c[1] - .1, c[2]], e); this.dip = e; }); G.say('lay', c, .8, .6); P.x = P.y = P.sx = P.sy = 0; this.cloth = 1; this.act1 = 'shoot'; this.word = 'Everything is upside down here. Up and down brings it into focus, left and right turns the camera.';
      yield* over(.6, k => { s.lift = ease(k); }); this.tap = false; yield* this.press1(); this.act1 = '';
      // flash, and the plate is exposed for a fifth of a second: whoever moves is on it several times
      G.flash(p); const [yaw, pitch] = this.point(), e = this.lensAt, to = [e[0] - Math.sin(yaw) * Math.cos(pitch), e[1] + Math.sin(pitch), e[2] - Math.cos(yaw) * Math.cos(pitch)], what = s.what, own = me.f.on, pic = [], how = () => s.on.flatMap(b => [...b.f.a.slice(12, 24), b.f.a[31]]), h0 = how(); me.f.on = false; for (let i = 0; i < (s.still ? 1 : 3); i++) { pic.push(snapshot(app, { eye: e, to, fov: LENS, dof: 4, focus: this.f }, 700, 500)); if (!s.still) yield* wait(.13); } me.f.on = own; this.white = 1; const still = Math.max(...how().map((v, i) => Math.abs(v - h0[i]))) < .10; const f = Math.abs(Math.log(this.f / FAR)), dx = this.off[0] - P.sx * .17;
      yield* wait(.5); this.cloth = 0; me.w[0] = 0; me.free(); me.lean = me.pitch = 0; this.dip = 0; this.word = 'He takes the plate to the back. It smells of vinegar there.'; yield* over(.8, k => { s.lift = 1 - ease(k); }); yield* wait(1.5); G.say('lay', p.out([0, 1, -.3]), .8, 1.1);
      const good = still && f < .07 && Math.abs(dx) < .05, note = f > .30 ? 'Out of focus. The photographer calls it artistic and charges full price.' : Math.abs(dx) > .12 ? 'You have cut off half of somebody. They will want to know which half.' : !still ? { hat: 'He was seeing to his hat. Now he has three hands.', wave: 'He waved at the camera. It is hard to say how often.', laugh: 'She was laughing. It is not sharp, and it is the best picture of the day.', look: 'They were looking at each other. They say they will take two.', point: 'She moved to tell you that the camera was ready. It was.', sneeze: 'He sneezed. The moon came out very well.', scratch: 'His nose itched. Everybody will ask about it for fifty years.' }[what] || 'Somebody moved. Somebody always does.' : f > .07 ? 'They sat like statues. The camera was looking a little past them.' : good ? 'Sharp, and nobody moved. The photographer hangs a copy in his window.' : 'They held still, and it is sharp. A little off center, like the two of them.';
      if (good) { for (const b of s.on) b.joy = 1.2; P.record('photos', (P.best.photos || 0) + 1); } this.word = ''; P.give({ kind: 'photo', title: 'In the moon at Idora Park, July 17, 1912', img: this.develop(pic), note }); while (P.card) yield; for (const b of s.on) b.joy = 0; this.word = 'They would like one more, to be sure.';
    }
  }
  /** Several exposures on one plate, printed brown on cream. */
  develop(pic) {
    const [c, ...more] = pic, g = c.getContext('2d'), w = c.width, h = c.height; more.forEach((m, i) => { g.globalAlpha = 1 / (i + 2); g.drawImage(m, 0, 0); }); g.globalAlpha = 1; let q = 7; const n = () => (q = q * 16807 % 2147483647) / 2147483647 - .5;
    return print(c, (R, V, B, i) => { const x = (i % w) / w - .5, y = Math.floor(i / w) / h - .5, vg = 1 - 1.15 * Math.max(0, x * x * 1.5 + y * y * 1.7 - .22), l = clamp((R * .16 + V * .56 + B * .28) * 1.34 * vg - .05), k = clamp(l * l * (3 - 2 * l) * .55 + l * .45 + n() * .055), edge = Math.min(.5 - Math.abs(x), (.5 - Math.abs(y)) / AR) < .018 ? 1 : 0; return edge ? [.965, .93, .85] : [lerp(.17, .975, k), lerp(.115, .915, k), lerp(.075, .79, k)]; });
  }
  /** What people do who have been told to sit still. s.still is 1 only while they really do. */
  *sitters() {
    const { s } = this, [a, b] = s.on, man = a.f.kind.name === 'man', rest = () => { for (const q of s.on) { q.free(); q.lean = q.pitch = q.yaw = 0; q.look = 1; } }, act = function* (d, fn) { yield* over(.35, k => fn(ease(k), 0)); for (let t = 0; t < d;) { t += yield; fn(1, t); } yield* over(.3, k => fn(1 - ease(k), d)); rest(); };
    const ACTS = { hat: [1.3, (e, t) => { a.hold(1, [.13, 1.83 + .02 * Math.sin(t * 9), -.02], e, 1); a.hold(-1, [-.13, 1.83, -.02], e, 1); }], wave: [1.5, (e, t) => { a.hold(-1, [-.30 + .12 * Math.sin(t * 11), 1.86, -.12], e, 1); }], laugh: [1.6, (e, t) => { b.hold(1, [.04, 1.52, -.17], e, 1); b.lean = -.12 * e + .05 * e * Math.sin(t * 14); b.pitch = -.2 * e; a.yaw = -.7 * e; }], look: [1.5, e => { a.yaw = -1.0 * e; b.yaw = 1.0 * e; }], point: [1.3, (e, t) => { b.hold(1, [.10, 1.46 + .03 * Math.sin(t * 8), -.56], e, 1); a.yaw = -.4 * e; }], sneeze: [.7, (e, t) => { const k = Math.max(0, Math.sin(t * 9)); a.hold(1, [.03, 1.55, -.15], e, 1); a.lean = -.12 * e + .42 * k * e; a.pitch = -.3 * e + .6 * k * e; b.yaw = .8 * e; }], scratch: [1.4, (e, t) => { a.hold(1, [.025 + .012 * Math.sin(t * 17), 1.60, -.14], e, 1); }] }, names = Object.keys(ACTS); void man; rest(); let last = ''; yield; for (;;) {
      s.still = 0; for (let i = 1 + (r() < .45 ? 1 : 0); i; i--) { do s.what = names[Math.floor(r() * names.length)]; while (s.what === last); last = s.what; yield* act(...ACTS[s.what]); yield* wait(.12); }
      // quite still now, heads together, for as long as they can bear it
      yield* over(.3, k => { const e = ease(k); a.lean = b.lean = .03 * e; a.yaw = -.06 * e; b.yaw = .06 * e; }); s.still = 1; yield* wait(1.7 + 1.3 * r());
    }
  }
  update(dt) {
    const { P, s } = this, { me } = P, { post } = P.app; if (dt) this.run.next(dt); this.white = Math.max(0, this.white - dt * 2.2); me.pose(P.t, dt);
    if (this.cloth) { const [y, p] = this.point(); P.eye.set(...this.lensAt); P.yaw = y; P.pitch = p; post.dof = 4; post.focus = this.f; post.glass = [...this.plate, 1 + 7 * this.white * this.white]; }
    else { post.dof = 0; post.glass = null; const F = s.F, e = P.head(), d = this.dip || 0, to = F.at(this.cx + .1, lerp(1.52, 1.30, d), lerp(MOON.z, -3.2, d)); P.view(mix(e, F.at(this.cx + .05, 1.42, -2.95), d * .8), to); }
  }
  hud() { return { word: this.word, act: this.act1 === 'shoot' && 'when it is sharp and they sit still', again: this.act1 === 'go' && 'to put your head under the cloth' }; }
}
