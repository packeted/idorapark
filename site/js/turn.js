// What every game a visitor plays has in common; the games themselves are in stands.js, machines.js and portrait.js.
import { over } from './games.js';
import { lerp, smooth } from './util.js';
export const PI = Math.PI, ease = (k) => smooth(0, 1, k), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), mix = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
/** The floor of the booths above their own zero. */
export const FLOOR = .11;
/** A point of the world in the frame of a booth, and a direction. */
export const into = ({ m }, p) => { const x = p.x - m[9], y = p.y - m[10], z = p.z - m[11]; return [m[0] * x + m[1] * y + m[2] * z, m[3] * x + m[4] * y + m[5] * z, m[6] * x + m[7] * y + m[8] * z]; };
export const turned = ({ m }, d) => [m[0] * d.x + m[1] * d.y + m[2] * d.z, m[3] * d.x + m[4] * d.y + m[5] * d.z, m[6] * d.x + m[7] * d.y + m[8] * d.z];

/** What all turns have in common. A game that goes step by step does so in run. */
export class Turn {
  constructor(P, o) { Object.assign(this, { P, held: false, tap: false, over: 0, word: '' }, o); }
  get G() { return this.P.G; }
  get zone() { return this.G.byId[this.at]; }
  get open() { return this.zone?.open; }
  begin() { this.run = this.round(); this.run.next(); }
  /** Wait for a press. A click that came too early doesn't count, but a button that is still down does, except at the end of a round. */
  *press1() { this.tap = false; while (!this.tap && !(this.hold && this.held && !this.over)) yield; this.tap = false; }
  /** Walk to a spot of the booth, facing its back wall or turned from it. */
  *step(F, x, z, turn, d) { const { me } = this.P, a = [me.f.x, me.f.z, me.f.r], q = F.at(x, 0, z), n = Math.hypot(q[0] - a[0], q[2] - a[1]); yield* over(d, k => { const e = ease(k); me.stand(lerp(a[0], q[0], e), lerp(a[1], q[2], e), a[2] + wrap(F.r + turn - a[2]) * e); me.walk = k < 1 ? n / d * 6 * k * (1 - k) : 0; }); }
  /** Places for the two who make room, in the frame of the stand: x, z and which way they turn. */
  aside(F, ...l) { return l.map(([x, z, r]) => { const p = F.at(x, 0, z); return [p[0], p[2], F.r + r]; }); }
}
