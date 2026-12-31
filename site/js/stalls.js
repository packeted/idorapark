// A chair before the stage in the amphitheatre. The visitor sits among the audience, looks about, looks closer and claps; what is played and danced is in programme.js, troupe.js and, in the evening, comedy.js.
import { seat, HIP } from './people.js';
import { PI } from './turn.js';
import { clamp, lerp } from './util.js';
/** A title in quotation marks, unless it is a description or has them already. */
const name = (t) => /^A |“/.test(t) ? t : `“${t}”`;

export class Stalls {
  constructor(P) { Object.assign(this, { P, id: 'stalls', bye: 'Leave your seat', turn: [1.2, .45], held: false, tap: false, over: 0, zoom: 0, z: 0, whole: true }); }
  get show() { return this.P.app.crowd?.show; }
  get name() { return this.show?.evening ? '“Mary’s Lamb” on the big stage' : 'Band concert'; }
  get label() { return this.show?.evening ? 'Take a seat for “Mary’s Lamb”' : 'Take a seat before the band'; }
  get open() { return !!this.show && this.P.app.crowd.level > .06 && this.P.app.music !== false; }
  near(x, z) { const [X, Z] = this.show.into(x, z), d = Math.hypot(Math.max(0, Math.abs(X) - 9.9), Math.max(0, 4.7 - Z, Z - 14.3)); return d < 2.8 && { k: 0, d: d + .3 }; }
  start() {
    const { P } = this, { p, me } = P, q = P.app.park.stall, f = me.f; this.from = [p.x, p.z, p.yaw]; this.zoom = this.z = 0; this.n = 0; f.a[29] = 9; me.stand(q.x + Math.sin(q.r) * .04, q.z + Math.cos(q.r) * .04, q.r); me.home = null; f.y = q.y + .47 + HIP - .92 * f.s; seat(f, .47); me.sit = 1; me.free(); me.yaw = me.look = me.pitch = 0; this.eye = null; this.update(0, P.t);
  }
  stop() { const { me } = this.P; me.sit = me.joy = 0; me.free(); }
  out() { const [x, z, r] = this.from; return [x, z, r]; }
  /** Wide enough for the whole low stage, or as near as opera glasses bring it. */
  fov() { return lerp(clamp(this.P.fit(7.7, 2.6, 4.1), 46, 62), 17, this.zoom); }
  wheel(d) { this.z = clamp(this.z - d * .0016); }
  /** What is on, or what comes next. */
  hud() { const s = this.show, q = s.now, e = s.t - q.len; return { big: s.k + 1, unit: 'of ' + s.list.length, word: s.t < -.3 && !q.lines ? 'Next: ' + name(q.t) : e > .6 && q.p && !q.quiet ? 'Applause!' : `${q.lines || q.quiet ? q.t : name(q.t)}. ${q.by}.`, act: 'to clap', hush: true }; }
  press() { this.P.me.joy = Math.min(1.4, this.P.me.joy + .7); }
  update(dt, t) {
    const { P } = this, { me } = P, s = this.show; me.pose(t, dt); this.zoom += (this.z - this.zoom) * (1 - Math.exp(-dt * 6)); this.turn[0] = lerp(1.2, .45, this.zoom); this.turn[1] = lerp(.45, .22, this.zoom);
    if (me.joy > .15) { const n = Math.floor((t * 11 + me.f.sd) / PI); if (n !== this.n) { this.n = n; P.G.say('clap', me.out([0, 1.2, -.3]), .5, .94 + Math.random() * .12); } }
    if (!this.eye) this.eye = P.head(me, .06); const k = this.ev = (this.ev ?? +s.evening) + clamp(+s.evening - (this.ev ?? +s.evening), -dt, dt), [x, z] = s.at(lerp(.1, -.1, k), lerp(2.3, -1.2, k)); P.view(this.eye, [x, lerp(s.troupe.top + .92, s.y + 1.55, k), z]);
  }
}
