// Games the visitor can play. Whoever comes up to a stand may take a turn at it: the pointer aims, a click, a tap or the space bar acts, E leaves.
// What moves and how it sounds belongs to games.js and pennies.js; here is what the visitor does with it. The panel with the score is in playui.js.
import * as THREE from './three.js';
import { ALLEY, GALLERY } from './booths.js';
import { CATS } from './arcade.js';
import { Body, over, wait } from './games.js';
import { clamp, lerp, smooth, store } from './util.js';
const PI = Math.PI, V3 = THREE.Vector3, Q4 = THREE.Quaternion, M4 = THREE.Matrix4, X = new V3(1, 0, 0), Y = new V3(0, 1, 0), Z = new V3(0, 0, 1), ONE = new V3(1, 1, 1), ease = (k) => smooth(0, 1, k), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), mix = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
/** The floor of the booths above their own zero. */
const FLOOR = .11;
/** A point of the world in the frame of a booth, and a direction. */
const into = ({ m }, p) => { const x = p.x - m[9], y = p.y - m[10], z = p.z - m[11]; return [m[0] * x + m[1] * y + m[2] * z, m[3] * x + m[4] * y + m[5] * z, m[6] * x + m[7] * y + m[8] * z]; };
const turned = ({ m }, d) => [m[0] * d.x + m[1] * d.y + m[2] * d.z, m[3] * d.x + m[4] * d.y + m[5] * d.z, m[6] * d.x + m[7] * d.y + m[8] * d.z];

export class Play {
  constructor(app, p) {
    Object.assign(this, { app, p, now: null, t: 0, x: 0, y: 0, sx: 0, sy: 0, fov: 50, yaw: 0, pitch: 0, eye: new V3(), dir: new V3(0, 0, -1), spot: [0, 0], marks: [], best: store.get('best') || {} }); this.E = new THREE.Euler(0, 0, 0, 'YXZ'); this.list = app.games?.byId.gallery ? [new Gallery(this), new Striker(this), new Alley(this), new Cats(this)] : [];
  }
  get G() { return this.app.games; }
  /** The visitor's own body, in a dark suit and leather gloves. The eye is where the head would be, and so nobody has to say what that looks like. */
  get me() { if (this.body) return this.body; const f = this.G.who('man', { s: 1 }); f.a[24] = f.a[25] = 0x2b2d35; f.a[27] = 0x6e4a30; f.a[29] = 9; f.on = false; return this.body = new Body(f, 0, 0, 0, 0); }
  /** The nearest game with a place for one more. */
  offer(x, z) { let b = null; for (const g of this.list) { const o = g.open && g.near(x, z); if (o && (!b || o.d < b.d)) b = { g, ...o }; } return b; }
  start(g, k) { const { p } = this; p.cut(() => { p.release(); p.mode = 'play'; this.now = g; this.x = this.y = this.sx = this.sy = 0; this.marks = []; this.me.f.on = true; g.held = g.tap = false; g.start(k); p.zoom = 1; p.first = true; this.lens(); p.tell('mode', 'play'); }); }
  leave() { const g = this.now, { p } = this; if (!g || p.then) return; p.cut(() => { const [x, z, r, y] = g.out(); p.stand(x, z, r, y); }); }
  /** Part of the visitor's release(): the stand goes back to whoever was there. */
  stop() { const g = this.now; if (!g) return; this.now = null; const { me } = this; me.free(); me.lean = me.squat = me.stride = me.walk = 0; me.f.on = false; g.stop(); }
  /** Keep the best result of a game, also for the next visit. */
  record(id, n) { const was = this.best[id] || 0; if (n > was) { this.best[id] = n; store.set('best', this.best); } return n > was && was > 0; }
  // ---- the eye ---------------------------------------------------------------------------------
  /** Where the eye of somebody is who leans as far as b does. */
  head(b = this.me, fwd = .05) { const c = Math.cos(b.lean), n = Math.sin(b.lean); return b.out([0, .94 + .66 * c - fwd * n, -.66 * n - fwd * c]); }
  /** Look from e toward a point. */
  view(e, to) { this.eye.set(...e); this.yaw = Math.atan2(e[0] - to[0], e[2] - to[2]); this.pitch = Math.atan2(to[1] - e[1], Math.hypot(e[0] - to[0], e[2] - to[2])); }
  /** The lens that shows w by h metres at a distance d, whatever shape the window has. */
  fit(w, h, d) { return 2 * Math.atan(Math.max(h, w / this.app.cam.aspect) / 2 / d) * 180 / PI; }
  lens() { const C = this.app.cam, g = this.now, k = g.turn || [.1, .06]; this.E.set(this.pitch + this.sy * k[1] + (this.p.calm ? 0 : g.jolt || 0), this.yaw - this.sx * k[0], 0); C.quaternion.setFromEuler(this.E); C.position.copy(this.eye); }
  /** The line of sight through a point of the window, both ways from -1 to 1. */
  ray(x, y, o = this.dir) { const C = this.app.cam, h = Math.tan(C.fov * PI / 360); return o.set(x * h * C.aspect, y * h, -1).normalize().applyQuaternion(C.quaternion); }
  /** Where a point of the world shows, in the same measure. */
  show(p) { const v = this.v ||= new V3(), C = this.app.cam; v.set(...p).sub(C.position).applyQuaternion((this.q ||= new Q4()).copy(C.quaternion).invert()); const h = Math.tan(C.fov * PI / 360); return [v.x / -v.z / h / C.aspect, v.y / -v.z / h]; }
  /** A word that rises from where something was hit. */
  mark(text, p) { this.marks.push({ text, p, t: 0 }); }
  update(dt) {
    const g = this.now, K = this.p.keys, h = (a, b) => K.has(a) || K.has(b) ? 1 : 0; if (!g) return; this.t += dt; if (!g.open && !this.p.then) this.leave();
    const u = h('ArrowRight', 'KeyD') - h('ArrowLeft', 'KeyA'), v = h('ArrowUp', 'KeyW') - h('ArrowDown', 'KeyS'), q = 1 - Math.exp(-dt * 7); this.x = clamp(this.x + u * dt * .7, -1, 1); this.y = clamp(this.y + v * dt * .7, -1, 1); this.sx += (this.x - this.sx) * q; this.sy += (this.y - this.sy) * q; for (const m of this.marks) m.t += dt; this.marks = this.marks.filter(m => m.t < 1.1);
    this.lens(); const w = g.sway && !this.p.calm ? g.sway(this.t) : [0, 0]; this.spot[0] = this.x + w[0]; this.spot[1] = this.y + w[1]; this.ray(...this.spot); g.update(dt, this.t); this.fov = g.fov();
  }
  press() { const g = this.now; if (g && !this.p.then) { g.held = g.tap = true; g.press?.(); } }
  release() { const g = this.now; if (g?.held) { g.held = false; g.release?.(); } }
}

/** What all turns have in common. A game that goes step by step does so in run. */
class Turn {
  constructor(P, o) { Object.assign(this, { P, held: false, tap: false, over: 0, word: '' }, o); }
  get G() { return this.P.G; }
  get zone() { return this.G.byId[this.at]; }
  get open() { return this.zone?.open; }
  begin() { this.run = this.round(); this.run.next(); }
  /** Wait for a press; one that came too early doesn't count. */
  *press1() { this.tap = false; while (!this.tap) yield; this.tap = false; }
  /** Walk to a spot of the booth, facing its back wall or turned from it. */
  *step(F, x, z, turn, d) { const { me } = this.P, a = [me.f.x, me.f.z, me.f.r], q = F.at(x, 0, z), n = Math.hypot(q[0] - a[0], q[2] - a[1]); yield* over(d, k => { const e = ease(k); me.stand(lerp(a[0], q[0], e), lerp(a[1], q[2], e), a[2] + wrap(F.r + turn - a[2]) * e); me.walk = k < 1 ? n / d * 6 * k * (1 - k) : 0; }); }
  /** Places for the two who make room, in the frame of the stand: x, z and which way they turn. */
  aside(F, ...l) { return l.map(([x, z, r]) => { const p = F.at(x, 0, z); return [p[0], p[2], F.r + r]; }); }
}

/** Ten shots at ducks, clay pipes and bull's-eyes. */
class Gallery extends Turn {
  constructor(P) { super(P, { id: 'gallery', at: 'gallery', name: 'Shooting gallery', label: 'Take a rifle', fare: '5¢', turn: [.05, .02], aim: 'ring' }); this.v = { a: new V3(), b: new V3(), q: new Q4(), r: new Q4(), m: new M4(), p: new V3() }; }
  near(x, z) { const { S, T } = this.zone, [u, v] = this.G.local(T.F, x, z); if (u < 0 || u > T.F.l || v < -1.2 || v > 1.5) return null; let k = 0; S.forEach((s, i) => { if (Math.abs(s.x - u) < Math.abs(S[k].x - u)) k = i; }); return { k, d: Math.hypot(u - S[k].x, v + .5) }; }
  start(k) {
    const { P, G } = this, { S, T } = this.zone, s = this.s = S[k], { F } = T, { me } = P, q = F.at(s.x, FLOOR, -.80); me.stand(q[0], q[2], F.r); me.f.y = q[1]; G.lend(s, me, this.aside(F, [s.x - .62, .42, -.12], [s.x + .60, .55, .12]));
    P.view(me.out([0, 1.60, -.02]), F.at(lerp(s.x, F.l / 2, .8), 1.98, T.zt)); this.load(); this.up = 0;
  }
  load() { Object.assign(this, { left: 10, shots: [], points: 0, wait: .3, kick: 0, pull: 0, over: 0, word: '' }); this.G.mend(this.zone.T, this.s); }
  stop() { this.G.back(this.zone, this.s); }
  out() { const { F } = this.zone.T, p = F.at(this.s.x, 0, 1.15); return [p[0], p[2], F.r]; }
  fov() { return this.P.fit(this.P.app.cam.aspect > 1.3 ? 9.0 : 5.5, 3.2, 13.4); }
  /** Nobody holds a rifle quite still. */
  sway(t) { const k = .030 / (1 + .8 * (this.P.app.cam.aspect < 1)); return [k * (Math.sin(t * 1.1) + .5 * Math.sin(t * 2.3 + 1)), k * 1.3 * (Math.sin(t * 1.43 + 2) + .5 * Math.sin(t * 2.9))]; }
  update(dt, t) {
    const { P, G, s, v } = this, { me, eye, dir } = P, { guns, slides } = this.zone; this.wait -= dt; this.up = Math.min(1, this.up + dt * 1.8); this.kick *= Math.exp(-dt * 11); this.jolt = .006 * this.kick; const down = 1 - ease(this.up), done = this.over ? Math.min(1, this.over += dt) : 0, n = .62 - this.wait; this.pull = n > .22 && n < .56 && this.left >= 0 && this.shots.length ? Math.sin(PI * (n - .22) / .34) : 0; if (n > .22 && !this.slid) { this.slid = true; G.say('slide', me.out([-.05, 1.5, -.4]), .5); }
    // the tip of the front sight lies on the line of sight, a little above the rear sight
    const low = down + .55 * ease(done); v.q.setFromAxisAngle(Y, Math.atan2(-dir.x, -dir.z)).multiply(v.r.setFromAxisAngle(X, Math.asin(dir.y) + .0081 + .030 * this.kick - .5 * low - .020 * this.pull)).multiply(v.r.setFromAxisAngle(Z, .07 * this.pull + .25 * low)); v.p.copy(eye).sub(v.a.set(0, .070, .30).applyQuaternion(v.q)).addScaledVector(v.a.set(0, 0, 1).applyQuaternion(v.q), .030 * this.kick); v.p.y -= .24 * low;
    s.M.compose(v.p, v.q, ONE); guns.setMatrixAt(s.i, s.M); slides.setMatrixAt(s.i, v.m.makeTranslation(0, 0, .075 * this.pull).premultiply(s.M)); const at = (x, y, z) => v.a.set(x, y, z).applyMatrix4(s.M).toArray(); me.f.r = Math.atan2(-dir.x, -dir.z) - .55; me.hold(1, at(.004, -.030, .035)); me.hold(-1, at(-.004, -.016, -.315 + .075 * this.pull)); me.pose(t, dt);
  }
  press() { if (this.over > .8) { this.load(); return; } if (this.wait > 0 || this.up < 1 || !this.left) return; this.fire(); }
  /** What the line of sight meets first: a duck, a pipe, a bull's-eye, or else boards and steel. */
  find() {
    const { rows, pipes, F, zt } = this.zone.T, H = GALLERY, o = into(F, this.P.eye), d = turned(F, this.P.dir), at = (z) => { const k = (z - o[2]) / d[2]; return [o[0] + d[0] * k, o[1] + d[1] * k]; }, x0 = H.hood - .45, w = at(zt + .2), [x, y] = at(zt); if (w[0] < H.hood || w[0] > F.l - H.hood || w[1] < .5 || w[1] > 3) return { k: 'board', P: F.at(w[0], w[1], zt + .24) };
    for (let i = 0; i < 3; i++) { const q = at(zt - .08), r = Math.hypot(q[0] - F.l * H.eyes[i][0], q[1] - H.eyes[i][1] - .02); if (r < .245) return { k: 'eye', i, n: r < .06 ? 5 : r < .12 ? 3 : r < .18 ? 2 : 1, P: F.at(q[0], q[1], zt) }; }
    for (const R of rows) for (let i = 0; i < R.n; i++) { const u = (R.at + i * H.gap) % R.L, q = (x - (R.dir > 0 ? x0 + u : F.l - x0 - u)) * R.dir, h = y - R.y; if (R.down[i] || h < .01) continue; if ((q / .19) ** 2 + ((h - .105) / .105) ** 2 < 1 || Math.hypot(q - .14, h - .225) < .075) return { k: 'duck', R, i, n: 1, P: F.at(x, y, zt) }; }
    for (let i = 0; i < pipes.x.length; i++) { if (pipes.gone[i]) continue; const q = x - pipes.x[i], h = y - H.pipes - .02; if (Math.hypot(q, h - .035) < .052 || (q < 0 && q > -.18 && Math.abs(h - .02 + q * .24) < .022)) return { k: 'pipe', i, n: 3, P: F.at(x, y, zt) }; }
    return { k: 'wall', P: F.at(...at(F.D + .5), F.D + .5) };
  }
  fire() {
    const { P, G } = this, h = this.find(), n = h.n || 0; G.blast(this.s.M, true); this.kick = 1; this.wait = .62; this.slid = false; this.left--; this.shots.push(n); this.points += n; G.soon(.04, () => { if (n) { G.told(this.zone.T, h, h.P); P.mark('+' + n, h.P); } else if (h.k === 'board') { G.say('knock', h.P, .6, 1.3); G.puffs.add(h.P, [0, .1, 0], .02, .10, .4, .5, { c: [.85, .75, .6] }); } else G.astray(h.P); });
    if (!this.left) { this.over = .001; const top = P.record('gallery', this.points), p = this.points, hits = this.shots.filter(Boolean).length; this.word = top ? 'Your best yet.' : p >= 24 ? 'The man behind the counter has taken his hat off.' : p >= 15 ? 'You have done this before.' : hits >= 7 ? 'Good shooting. The pipes and the bull’s-eyes count for more.' : hits >= 3 ? 'The ducks are in no hurry. Neither should you be.' : 'The ducks thank you.'; if (p >= 12) { this.s.a.joy = this.s.b.joy = 1.6; G.say('applause', this.s.a.out([0, 1.2, 0]), .6); } }
  }
  hud() { return { big: this.points, unit: 'points', shots: this.shots, of: 10, best: this.P.best.gallery, word: this.over ? this.word : 'Ducks count 1, pipes 3, a bull’s-eye up to 5.', act: this.over ? 'for ten more shots' : 'to fire' }; }
}

/** Three blows with the mallet. Hold to lift it, let go when the hand of the dial stands in the red. */
class Striker extends Turn {
  constructor(P) { super(P, { id: 'striker', at: 'striker', name: 'Try your strength', label: 'Take the mallet', fare: '5¢', turn: [.35, .25], hold: true, click: 'Hold the button down ', touch: 'Hold a finger down ' }); }
  near(x, z) { const s = this.zone.S[0], [u, v] = this.G.local(s.F, x, z), d = Math.hypot(u, v - 2.1); return d < 1.8 && { k: 0, d }; }
  start() { const { P, G } = this, s = this.s = this.zone.S[0], { F } = s, { me } = P, q = F.at(0, 0, 1.84); me.stand(q[0], q[2], F.r); me.f.y = G.P.H(q[0], q[2]); G.lend(s, me, this.aside(F, [1.35, 1.72, .5], [1.2, 2.5, .45])); s.h = s.v = 0; s.up = false; G.heave(s, me, 0); this.low = -.62; this.near1 = 0; P.view(P.head(), F.at(0, 1, 0)); P.pitch = this.low; this.begin(); }
  stop() { this.G.back(this.zone, this.s); }
  out() { const { F } = this.s, p = F.at(-.35, 0, 2.35); return [p[0], p[2], F.r]; }
  fov() { return this.P.app.cam.aspect < 1 ? 74 : 62; }
  *round() {
    const { P, G, s } = this, { me } = P, { top } = G.P.striker; for (;;) {
      Object.assign(this, { tries: [], high: 0, over: 0, word: '' }); for (let i = 0; i < 3; i++) {
        this.low = -.62; this.at1 = 0; yield* this.press1(); let k = 0; for (let t = 0; this.held;) { const dt = yield; t += dt; k = Math.min(2, k + dt * 2.6); G.heave(s, me, Math.min(1.9999, k)); this.at1 = .5 - .5 * Math.cos(t * (3.9 + i * .8)); this.low = lerp(-.62, -.34, k / 2); this.near1 = smooth(.6, 1.7, k); }
        const q = Math.abs(this.at1 - .5) * 2, w = k < 1.8 ? .12 + .12 * k : q < .17 ? 1.1 : .97 * (1 - .62 * (q - .17) / .83), k0 = Math.min(1.9999, k); if (k < 1.8) yield* over(.15, u => G.heave(s, me, lerp(k0, 1.9999, u))); this.low = -.72; yield* over(.20, u => { G.heave(s, me, 2 + u * .9999); this.near1 = 1 - u; }); this.jolt = -.03; G.whack(s, w); this.high = 0; let peak = 0; while (s.up) { yield; peak = Math.max(peak, s.h); this.high = Math.round(Math.min(1, peak / top) * 100); this.low = Math.atan2(s.h + .5 - 1.6, 1.75); if (s.h < peak - 1.2 && s.v < 0 && s.h < 2) break; }
        this.tries.push(w >= 1 ? 1 : 0); this.low = -.62; yield* over(.8, u => G.heave(s, me, Math.min(3.9999, 3 + u))); G.heave(s, me, 0);
        const best = Math.max(this.best1 || 0, this.high); this.best1 = best; if (i < 2) this.word = w >= 1 ? 'That was the gong. Do it again.' : k < 1.8 ? 'Lift it all the way over your head first.' : this.high > 80 ? 'So close. A hair sooner or later.' : 'It is not strength. It is letting go at the right moment.';
      }
      const n = this.tries.filter(Boolean).length; P.record('striker', n); this.word = ['No gong this time. The man beside you says it was the mallet.', 'One gong out of three. They heard it at the gate.', 'Two gongs. People are taking a step back.', 'Three out of three. Somebody asks what circus you are with.'][n]; if (n) { s.a.joy = s.b.joy = 1.8; G.say('applause', s.F.at(1, 1.2, 2.6), .35 + .2 * n); for (const f of s.fans || []) f.cheer = 1.5 + n * .5; } this.over = 1; yield* this.press1();
    }
  }
  update(dt) { const { P } = this; this.run.next(dt); this.jolt = (this.jolt || 0) * Math.exp(-dt * 9); P.eye.set(...P.head(P.me, .05 + .20 * this.near1)); P.pitch += (this.low - P.pitch) * (1 - Math.exp(-dt * 11)); }
  hud() { return { big: this.high, unit: 'of 100', shots: this.tries, of: 3, gauge: { at: this.at1 || 0, good: [.415, .585] }, word: this.word, act: this.over ? 'for three more blows' : this.held ? 'and let go in the red' : 'to lift the mallet', best: this.P.best.striker && ['', 'one gong', 'two gongs', 'three gongs'][this.P.best.striker] }; }
}

/** Three balls down the alley; twenty-one takes all five pins. The pins hang so close that a ball through a gap takes two. */
class Alley extends Turn {
  constructor(P) { super(P, { id: 'alley', at: 'alleys', name: 'Box ball', label: 'Bowl three balls', fare: '5¢', turn: [.03, .02], aim: 'ring', hold: true, click: 'Hold the button down ', touch: 'Hold a finger down ' }); }
  near(x, z) { const { S } = this.zone, { F } = S[0], [u, v] = this.G.local(F, x, z); if (u < 0 || u > F.l || v < -1.4 || v > 1.4) return null; let k = 0; S.forEach((s, i) => { if (Math.abs(s.x - u) < Math.abs(S[k].x - u)) k = i; }); return { k, d: Math.hypot(u - S[k].x, v + .5) }; }
  start(k) { const { P, G } = this, s = this.s = this.zone.S[k], { F } = s, { me } = P, q = F.at(s.x - .12, FLOOR, -.92); me.stand(q[0], q[2], F.r); me.f.y = q[1]; G.lend(s, me, this.aside(F, [s.x - .66, .30, -.1], [s.x + .56, .42, .15])); s.balls.forEach((b, j) => Object.assign(b, { st: 'rack', slot: j, u: 0 })); s.pins.forEach(q => { q.a = q.to = 0; }); s.pull = 0; P.view(P.head(), F.at(s.x, .80, ALLEY.front - ALLEY.length)); this.p0 = P.pitch - .012; this.wide = 1; this.begin(); }
  stop() { const { s } = this; for (const b of s.balls) if (b.st === 'hand') b.st = 'rack'; this.G.back(this.zone, s); }
  out() { const { s } = this, p = s.F.at(s.x, 0, 1.0); return [p[0], p[2], s.F.r]; }
  fov() { const w = this.wide, a = this.P.app.cam.aspect; return lerp(this.P.fit(a > 1.3 ? 3.2 : 1.5, 1.7, 11.3), 46, w); }
  *round() {
    const { P, G, s } = this, { me } = P, { F } = s, A = ALLEY, end = A.front - A.length, side = s.x + A.w + .18; let first = true; for (;;) {
      if (!first) yield* this.lever(); first = false; Object.assign(this, { rolls: [], score: 0, over: 0, word: 'A ball between two pins takes both.' });
      for (let i = 0; i < 3; i++) {
        let b; while (!(b = s.balls.filter(q => q.st === 'rack').sort((a, c) => a.slot - c.slot)[0])) yield;
        // take it from the rack beside the alley
        yield* over(.35, k => { const e = ease(k); this.wide = Math.max(this.wide, e); me.lean = .62 * e; me.f.r = F.r - .55 * e; me.hold(1, F.at(b.p[0], b.p[1] + .05, b.p[2]), e); }); b.st = 'hand'; for (const q of s.balls) if (q !== b && q.st === 'rack' && q.slot > b.slot) q.slot--; const low = me.into(...F.at(side, A.tray + A.ball, A.front + .42)), up = [.11, 1.32, -.42], put = (h, w = 1) => { me.hold(1, [h[0] + .03, h[1] - .045, h[2] + .045], 1, 1); me.hold(-1, [h[0] - .10, h[1] - .03, h[2] + .02], w, 1); };
        yield* over(.45, k => { const e = ease(k); me.lean = .62 * (1 - e); me.f.r = F.r - .55 * (1 - e); put(mix(low, up, e), e); }); this.ready = 1; this.tap = false; this.t0 = 0; yield* over(.25, k => { this.wide = 1 - ease(k); });
        yield* this.press1(); let k = 0; const back = [.27, 1.0, .20], mid = [.24, .72, -.22], bez = (a, m, c, u) => a.map((v, j) => (1 - u) * (1 - u) * v + 2 * u * (1 - u) * m[j] + u * u * c[j]); for (; this.held || k < 1;) { const dt = yield; this.t0 += dt; k = Math.min(1, k + dt / .42); const e = ease(k); const h = bez(up, mid, back, e); me.hold(1, [h[0] + .03, h[1] - .045, h[2] + .045], 1, 1); me.w[0] = 1 - e; me.lean = .30 * e; me.stride = .5 * e; }
        const want = this.aim1(), rel = [.10, (A.y + A.ball + .05 - FLOOR), -.50]; this.ready = 0; yield* over(.22, u => { const h = bez(back, [.24, .80, .04], rel, u * u); me.hold(1, [h[0] + .03, h[1] - .045, h[2] + .045], 1, 1); me.lean = lerp(.30, .62, u); me.stride = lerp(.5, 1, u); }); { const [lx, lz] = G.local(F, b.p[0], b.p[2]), y = b.p[1] - F.at(0, 0, 0)[1]; b.st = 'roll'; b.v = 5.4; b.p = [clamp(lx, s.x - .3, s.x + .3), y, lz]; b.drop = Math.max(0, y - A.y - A.ball); b.vx = (s.x + want - b.p[0]) / (A.length / b.v * 1.06); G.say('drop', F.at(b.p[0], A.y, lz), .5); }
        s.score = 0; let t = 0; while (b.st === 'roll') { t += yield; const e = ease(Math.min(1, t / .5)); me.lean = .62 * (1 - e); me.stride = 1 - e; me.w[1] = 1 - e; } me.free(); this.rolls.push(s.score); this.score += s.score; if (s.score) P.mark('+' + s.score, F.at(s.x, A.hinge + .1, end)); if (s.score >= 5) s.b.joy = 1.2; yield* wait(.75);
      }
      const n = this.score, top = P.record('alley', n); this.word = n === 21 ? 'Twenty-one! Every pin with three balls. The man in the cap writes it on the wall.' : top ? 'Your best yet.' : n >= 16 ? 'Sixteen and more is good bowling.' : n >= 9 ? 'The outer pairs are worth nine. Aim at the gaps.' : 'The gutter would be proud of you, if there were one.'; if (n >= 16) { s.a.joy = s.b.joy = 1.6; G.say('applause', s.a.out([0, 1.2, 0]), .6); } this.over = 1; yield* this.press1();
    }
  }
  /** The lever beside the alley sets the pins up again. */
  *lever() { const { P, G, s } = this, { me } = P, { F } = s, A = ALLEY, knob = () => { const a = .42 * s.pull; return F.at(s.x + A.w + .37, .02 + 1.05 * Math.cos(a), A.front + .26 + 1.05 * Math.sin(a)); }; this.wide = 1; yield* this.step(F, s.x + .34, -.88, -.45, .5); yield* over(.3, k => { me.hold(1, knob(), ease(k)); me.lean = .15 * ease(k); }); let rung = 0; yield* over(.5, k => { s.pull = Math.sin(PI * k); me.hold(1, knob()); if (k > .45 && !rung) { rung = 1; for (const q of s.pins) q.to = 0; G.say('setup', F.at(s.x, A.y + .3, A.front - A.length), .8); } }); s.pull = 0; yield* over(.25, k => { me.hold(1, knob(), 1 - ease(k)); me.lean = .15 * (1 - k); }); me.free(); yield* this.step(F, s.x - .12, -.92, 0, .5); }
  /** Where the ball would pass the pins. The arm swings, and so does the aim. */
  aim1() { const w = this.held ? .15 * Math.sin((this.t0 || 0) * 4.4) : 0; return clamp(this.P.x * .95 + w, -.33, .33); }
  update(dt) {
    const { P, s } = this, A = ALLEY; this.run.next(dt); P.me.pose(P.t, dt); P.eye.set(...P.head()); const w = this.wide, q = 1 - Math.exp(-dt * 8), F = s.F; P.pitch += (this.p0 - .30 * w - P.pitch) * q; P.yaw += wrap(lerp(F.r, P.me.f.r, .8) + .010 - P.yaw) * q; const at = P.show(F.at(s.x + this.aim1(), A.y + .12, A.front - A.length + .1)); P.spot[0] = at[0]; P.spot[1] = at[1]; this.wait = this.ready ? 0 : 1;
  }
  hud() { return { big: this.score, unit: 'of 21', shots: this.rolls, of: 3, word: this.word, act: this.over ? 'to set up the pins again' : this.held ? 'and let go when the ring is where you want it' : 'to swing the ball', best: this.P.best.alley }; }
}

/** Three balls at a dozen cats. Half of every cat is yarn. */
class Cats extends Turn {
  constructor(P) { super(P, { id: 'cats', at: 'ballgame', name: 'Ball game', label: 'Throw three balls', fare: '5¢', turn: [.12, .06], aim: 'ring', hold: true, click: 'Hold the button down ', touch: 'Hold a finger down ' }); }
  near(x, z) { const s = this.zone.turn, [u, v] = this.G.local(s.F, x, z); return Math.abs(u) < 2 && v > -.3 && v < 1.9 && { k: 0, d: Math.hypot(u, v - .5) }; }
  start() { const { P, G } = this, s = this.s = this.zone.turn, { F } = s, { me } = P, x = -.1, z = .42, q = F.at(x, 0, z); me.stand(q[0], q[2], F.r); me.f.y = this.zone.gy(x, z); G.lend(s, me, this.aside(F, [-.95, .62, -.25], [.85, .70, .25])); for (const b of [s.a, s.b]) { const [u, v] = G.local(F, b.f.x, b.f.z); b.f.y = this.zone.gy(u, v); } this.zone.C.forEach(c => { if (c.hit) c.up = 1; }); this.zone.Q.forEach((b, i) => { b.m = 'tray'; b.p = this.zone.trayAt(i); }); P.view(P.head(), F.at(0, 1.52, CATS.z)); this.begin(); }
  stop() { this.G.back(this.zone, this.s); }
  out() { const { F } = this.s, p = F.at(0, 0, 1.25); return [p[0], p[2], F.r]; }
  fov() { return this.P.fit(this.P.app.cam.aspect > 1.3 ? 5.6 : 3.5, 2.3, 4.5); }
  sway(t) { const k = this.held && this.pow > 1 ? .035 : .014; return [k * Math.sin(t * 2.1), k * 1.4 * Math.sin(t * 2.7 + 1)]; }
  *round() {
    const { P, G, s } = this, Z = this.zone, { me } = P, { F } = s; for (;;) {
      Object.assign(this, { downs: [], over: 0, pow: 0, word: 'Knock them down, don’t just touch them.' }); for (let i = 0; i < 3; i++) {
        const b = Z.Q[i], up = [.24, 1.44, -.42]; b.told = ''; yield* over(.25, k => { me.hold(1, [b.p[0], b.p[1] + .03, b.p[2]], ease(k)); me.lean = .25 * ease(k); }); b.m = 'hand'; const h0 = me.hands[1].slice(); yield* over(.3, k => { me.hold(1, mix(h0, up, ease(k)), 1, 1); me.lean = .25 * (1 - ease(k)); }); this.wait = 0;
        yield* this.press1(); let t = 0; const back = [.34, 1.72, .14], top = [.16, 1.88, -.30], out = [.12, 1.55, -.52]; for (; this.held || t < .22;) { t += yield; const e = ease(Math.min(1, t / .4)); me.hold(1, mix(up, back, e), 1, 1); me.lean = -.10 * e; me.stride = .5 * e; me.f.r = F.r - .35 * e; this.pow = Math.min(1.15, t / .62); } this.wait = 1;
        // full strength carries it to where the ring is; less, and it drops short
        const c = P.dir, v = lerp(5.5, 13.5, Math.min(1, this.pow)); let gone = 0; yield* over(.16, k => { me.hold(1, k < .5 ? mix(back, top, k * 2) : mix(top, out, k * 2 - 1), 1, 1); me.lean = lerp(-.10, .20, k); me.f.r = F.r + lerp(-.35, .14, k); if (k > .7 && !gone) { gone = 1; const p = me.palm(1), k1 = (CATS.z - into(F, P.eye)[2]) / turned(F, c)[2], T = [P.eye.x + c.x * k1, P.eye.y + c.y * k1, P.eye.z + c.z * k1], d = Math.hypot(T[0] - p[0], T[2] - p[2]), tt = d / 13.5; b.p = p; b.v = [(T[0] - p[0]) / d * v, (T[1] - p[1]) / tt * (v / 13.5) + 4.905 * tt, (T[2] - p[2]) / d * v]; b.m = 'air'; G.say('zip', p, .25, 1.6); } });
        this.pow = 0; for (let u = 0; u < .55;) { u += yield; const e = ease(Math.min(1, u / .5)); me.w[1] = 1 - e; me.lean = .20 * (1 - e); me.stride = .5 * (1 - e); me.f.r = F.r + .14 * (1 - e); } me.free(); while (b.m === 'air') yield; const hit = b.told === 'cat'; this.downs.push(hit ? 1 : 0); if (hit) { s.b.joy = 1; P.mark('Down', F.at(b.cat.x, b.cat.y + .3, CATS.z)); } this.word = hit ? 'Down it goes.' : b.told === 'yarn' ? 'That was only yarn. The cat inside is thin.' : b.told === 'shelf' ? 'On the shelf. A little higher.' : v < 9 ? 'Too soft. Hold longer before you let go.' : 'Between two cats. There is more room than it looks.';
      }
      const n = this.downs.filter(Boolean).length; P.record('cats', n); this.word = ['Nothing for the mantelpiece this time.', 'One down. The sign says pick your prize, and the keeper means the lowest shelf.', 'Two down. The keeper lets you look at the vases.', 'Three for three. The largest bear is yours, and the keeper is not smiling.'][n]; if (n > 1) { s.a.joy = s.b.joy = 1.6; G.say('applause', s.a.out([0, 1.2, 0]), .5); } this.over = 1; yield* this.press1(); this.over = 0; this.wait = 1; this.word = 'The keeper sets up the cats.'; Z.st.ask = 1; while (Z.st.ask) yield;
    }
  }
  update(dt) { const { P } = this; this.run.next(dt); P.me.pose(P.t, dt); P.eye.set(...P.head()); }
  hud() { return { shots: this.downs, of: 3, gauge: { at: Math.min(1, this.pow), good: [.86, 1] }, word: this.word, act: this.over ? 'for three more balls' : this.held ? 'and let go' : 'to wind up', best: this.P.best.cats && ['', 'one cat', 'two cats', 'three cats'][this.P.best.cats] }; }
}
