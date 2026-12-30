// The monkey house. They leap from perch to perch, hang by the tail, chase whoever has something to eat and come to the bars when there is a hand with a nut. One of them is bigger than the rest and thinks
// that every nut is his. What the house held in 1912 is not recorded; that there was a house for monkeys is on the survey and in the photographs.
import * as THREE from './three.js';
import { L } from './mat.js';
import { Geo } from './geo.js';
import { loft } from './forms.js';
import { fleet } from './rides1.js';
import { over } from './games.js';
import { Turn, ease, mix } from './turn.js';
import { RNG, clamp, lerp, TAU } from './util.js';
const PI = Math.PI, NIL = new THREE.Matrix4().makeScale(0, 0, 0), NUTS = 16;
/** A monkey sitting. b: its coat, f: its face. */
function monkey(b = 0x6a5236, f = 0xd8b494) { const g = new Geo(4096), C = (c) => g.mat(L.CLOTH, c, 80); C(b); loft(g, [[0, .02, .02], [0, .07, .02], [0, .20, .0], [0, .30, -.02], [0, .35, -.02]], [[.04, .05], [.085, .085], [.08, .075], [.06, .055], [.03, .03]], 10, { side: [1, 0, 0], up: [0, 0, -1] }); g.sphere(0, .42, -.03, .068, 10, 8); C(f); g.sphere(0, .41, -.075, .045, 9, 7); g.sphere(0, .39, -.105, .025, 7, 5); g.mat(L.PAINT, 0x14100c, 240); for (const s of [-1, 1]) { g.sphere(s * .020, .425, -.113, .008, 5, 4); C(f); g.sphere(s * .070, .425, -.03, .022, 6, 5); C(b); loft(g, [[s * .06, .29, -.02], [s * .11, .19, -.06], [s * .08, .13, -.15]], [[.026, .026], [.021, .021], [.016, .016]], 6); loft(g, [[s * .05, .07, -.01], [s * .11, .13, -.12], [s * .08, .02, -.13]], [[.040, .040], [.028, .028], [.018, .018]], 6); g.mat(L.PAINT, 0x14100c, 240); } C(b); const T = Array.from({ length: 14 }, (_, i) => { const a = i / 13; return [Math.sin(a * 5) * .05, .03 - a * .32 + a * a * .06, .08 + a * .06 + Math.max(0, a - .7) * .3]; }); loft(g, T, T.map((_, i) => [lerp(.016, .009, i / 13), lerp(.016, .009, i / 13)]), 5, { side: [1, 0, 0] }); return g; }
/** The front of the west bay: from one post to the other, and which way is out; see monkeys() in park2.js. */
const BAY = { a: [-20.52, -253.32], b: [-21.94, -246.35], n: [-.980, -.200] };

export class Monkeys {
  constructor({ P, mat, scene, games, app }) {
    Object.assign(this, { P, games, app }); const r = this.r = RNG(41), im = (g, n) => { const m = new THREE.InstancedMesh(g.build(), mat, n); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(m); return m; };
    this.spots = P.monkeys; this.list = P.monkeys.filter((_, i) => i % 5 !== 4).map((p, i) => ({ i, x: p[0], y: p[1], z: p[2], a: p, b: p, k: 1, T: .5, w: r() * 5, ry: r() * TAU, s: r.range(.84, 1.12), eat: 0, hang: 0, sill: null, fed: false, big: i === 0 })); this.list[0].s = 1.42;
    this.mm = im(monkey(), this.list.length - 1); this.boss = im(monkey(0x4a4744, 0xb08a78), 1); const g = new Geo(256); g.mat(L.RATTAN, 0xc8955a, 60).sphere(0, 0, 0, .020, 7, 5, .034); this.nm = fleet(P, g, 8, 'nuts'); this.nm.castShadow = false; for (let i = 0; i < 8; i++) this.nm.setMatrixAt(i, NIL);
    this.next = 4; this.M = new THREE.Matrix4(); this.Q = new THREE.Quaternion(); this.E = new THREE.Euler(); this.V = new THREE.Vector3(); this.S = new THREE.Vector3(); const { a, b } = BAY; this.y0 = P.H(-15.3, -248.6) + .93; this.len = Math.hypot(b[0] - a[0], b[1] - a[1]); this.d = [(b[0] - a[0]) / this.len, (b[1] - a[1]) / this.len];
  }
  /** A place on the sill of the west bay, so many metres from its middle, behind the bars. */
  sill(u) { const { a, b, n } = BAY; u += this.len / 2; return [a[0] + this.d[0] * u - n[0] * .17, this.y0, a[1] + this.d[1] * u - n[1] * .17]; }
  leap(m, to, sill = null) { m.a = [m.x, m.y, m.z]; m.b = to; m.k = 0; m.hang = 0; m.sill = sill; const d = Math.hypot(to[0] - m.x, to[2] - m.z); m.T = .30 + d * .115; m.h = .25 + d * .16; if (d > .05) m.ry = Math.atan2(-(to[0] - m.x), -(to[2] - m.z)); }
  free(q) { return !this.list.some(o => o.b === q); }
  near(m, far = 5.2) { const l = this.spots.filter(q => { const d = Math.hypot(q[0] - m.x, q[2] - m.z); return d > .4 && d < far && this.free(q); }); return l.length ? l[this.r() * l.length | 0] : null; }
  say(m, k = 'chatter', v = .8) { this.games.say(k, [m.x, m.y + .3, m.z], v, (m.big ? .72 : 1) * (.92 + .2 * Math.random())); }
  /** It has the nut: off to a perch with it, and two of the others after it. */
  take(m) { m.eat = 7 + 3 * this.r(); m.w = 6; const q = this.near(m, 7); if (q) this.leap(m, q); this.say(m, 'chatter', 1); let n = 0; for (const o of this.list) if (o !== m && !o.eat && o.k >= 1 && o.sill === null && n < 2 && this.r() < .4) { o.w = .3 + .5 * this.r(); o.after = m; n++; } this.app.gaze?.react('monkeys', .3, ['laugh', 'point', 'clap']); }
  update(dt, t, px, pz, lv) {
    const near = this.mm.visible = this.boss.visible = Math.hypot(px + 18, pz + 249) < 75; this.nm.visible = near; if (!near) return; const { r, M, Q, E, V, S } = this; let j = 0, c = 0;
    for (const m of this.list) {
      m.w -= dt; if (m.eat > 0) m.eat = Math.max(0, m.eat - dt); if (m.hang > 0 && (m.hang -= dt) <= 0) m.hang = 0; const idle = m.k >= 1;
      if (idle && m.w < 0 && !m.held) { if (m.sill !== null || m.after || r() < .72) { let q = null; if (m.after) { const o = m.after; q = this.spots.filter(s => this.free(s) && Math.hypot(s[0] - o.b[0], s[2] - o.b[2]) < 2.4 && Math.hypot(s[0] - m.x, s[2] - m.z) < 5.2)[0]; m.after = null; } q ||= this.near(m); if (q) { this.leap(m, q); if (r() < .22) this.say(m); } } else if (r() < .45 && !m.eat) m.hang = 2.5 + 3 * r(); m.w = 1.2 + r() * 6; }
      if (m.k < 1) { m.k = Math.min(1, m.k + dt / m.T); const e = m.k; m.x = lerp(m.a[0], m.b[0], e); m.z = lerp(m.a[2], m.b[2], e); m.y = lerp(m.a[1], m.b[1], e) + 4 * e * (1 - e) * m.h; if (m.k === 1) { if (m.sill !== null) m.ry = Math.atan2(-BAY.n[0], -BAY.n[1]); else m.ry += (r() - .5) * 1.6; } }
      const i = m.i, up = m.hang > 0 ? Math.min(1, m.hang * 3) : 0, s = m.s * 1.05, bob = m.eat ? .10 * Math.sin(t * 11 + i) : 0; V.set(m.x, m.y - up * .14, m.z); if (up) { E.set(PI + .32 * Math.sin(t * 2.3 + i), m.ry, 0, 'YXZ'); } else E.set(m.k < 1 ? -.55 * Math.sin(PI * m.k) : m.sill !== null ? -.16 + .05 * Math.sin(t * 3 + i) : bob * .5, m.ry + (idle && !m.eat ? .6 * Math.sin(t * .7 + i * 2) * Math.sin(t * .23 + i) * (m.sill !== null ? .4 : 1) : 0), idle ? .06 * Math.sin(t * 2.1 + i) : 0, 'YXZ'); Q.setFromEuler(E); S.set(s, s * (1 + .02 * Math.sin(t * 3 + i)), s); M.compose(V, Q, S); m.big ? this.boss.setMatrixAt(0, M) : this.mm.setMatrixAt(j++, M);
      if (m.eat > .4 && c < 8) { V.set(0, .335 + .5 * bob * .1, -.155).applyMatrix4(M); this.nm.setMatrixAt(c++, M.makeTranslation(V.x, V.y, V.z)); }
    }
    for (; c < 8; c++) this.nm.setMatrixAt(c, NIL); this.mm.instanceMatrix.needsUpdate = this.boss.instanceMatrix.needsUpdate = this.nm.instanceMatrix.needsUpdate = true;
    // now and then one of the onlookers holds something out
    if ((this.next -= dt) < 0 && lv > .1 && !this.mine) { this.next = 6 + 7 * r(); const l = this.list.filter(m => m.k >= 1 && !m.eat && m.sill === null), m = l[r() * l.length | 0]; if (m) { const u = (r() - .5) * 4.6; this.leap(m, this.sill(u), u); m.w = 1.6; m.soon = 1.3; } } for (const m of this.list) if (m.soon && (m.soon -= dt) <= 0) { m.soon = 0; if (m.sill !== null) this.take(m); }
  }
}

/** Sixteen nuts, one at a time, between the bars. */
export class Handout extends Turn {
  constructor(P) { super(P, { id: 'monkeys', name: 'Monkey House', label: 'Hold out a nut to the monkeys', fare: '5¢', turn: [.34, .16], aim: 'ring', hold: true, click: 'Hold the button down ', touch: 'Hold a finger down ' }); }
  get B() { return this.P.app.animals?.monkeys; }
  get open() { return !!this.B && this.P.app.crowd.level > .06; }
  /** Before the middle of the bay, an arm's length from the bars. */
  spot(d = .62) { const { a, b, n } = BAY; return [(a[0] + b[0]) / 2 + n[0] * d, (a[1] + b[1]) / 2 + n[1] * d]; }
  near(x, z) { const [X, Z] = this.spot(.9), d = Math.hypot(x - X, z - Z); return d < 2.6 && { k: 0, d: d * .7 }; }
  start() { const { P, B } = this, { me } = P, [x, z] = this.spot(), r = Math.atan2(BAY.n[0], BAY.n[1]); me.stand(x, z, r); me.f.y = P.app.park.H(x, z); B.mine = true; for (const m of B.list) m.fed = false; const e = P.head(me, .04); P.view(e, [x - BAY.n[0] * 2.2, me.f.y + 1.42, z - BAY.n[1] * 2.2]); P.eye.set(...e); this.begin(); }
  stop() { const { B } = this; B.mine = false; for (const m of B.list) m.held = false; this.nut && (this.nut.visible = false); }
  out() { const [x, z] = this.spot(1.2); return [x, z, Math.atan2(BAY.n[0], BAY.n[1])]; }
  fov() { return this.P.app.cam.aspect > 1 ? 58 : 72; }
  /** Where along the bars, and how high, the visitor points. */
  bars() { const { P } = this, { n } = BAY, e = P.eye, c = P.dir, [x, z] = this.spot(0), q = -(c.x * n[0] + c.z * n[1]), k = ((e.x - x) * n[0] + (e.z - z) * n[1] - .04) / Math.max(.2, q), X = e.x + c.x * k, Z = e.z + c.z * k; return [clamp((X - x) * this.B.d[0] + (Z - z) * this.B.d[1], -.62, .62), clamp(e.y + c.y * k, this.B.y0 + .12, this.B.y0 + .62)]; }
  hand(u, y) { const [x, z] = this.spot(.05), { d } = this.B; return [x + d[0] * u, y, z + d[1] * u]; }
  *round() {
    const { P, B, G } = this, { me } = P; for (;;) {
      Object.assign(this, { got: [], over: 0, sn: 0, word: 'Hold a nut still between the bars. Each of them wants one, and the big one wants them all: take your hand away when he comes.' }); for (const m of B.list) m.fed = false; const rest = [.20, 1.10, -.30]; me.hold(1, rest, 1, 1);
      while (this.got.length < NUTS) {
        yield* this.press1(); let t = 0, m = null, done = false; const [u0] = this.bars(), h0 = me.into(...this.hand(...this.bars())); yield* over(.22, k => me.hold(1, mix(rest, h0, ease(k)), 1, 1));
        while (this.held && !done) {
          t += yield; const [u, y] = this.bars(), H = this.hand(u, y); me.hold(1, H, 1); if (!m && t > .25) { const big = B.list[0], l = B.list.filter(o => !o.big && !o.eat && o.k >= 1 && o.sill === null), hungry = l.filter(o => !o.fed), L0 = hungry.length ? hungry : l; m = !big.eat && big.k >= 1 && Math.random() < .36 ? big : L0[Math.random() * L0.length | 0]; if (m) { B.leap(m, B.sill(clamp(u, -2, 2)), u); m.held = true; m.w = 9; if (m.big) { B.say(m, 'chatter', 1); this.word = 'Here he comes, the big one!'; } } }
          if (m && m.k >= 1) { if (Math.abs(m.sill - u) > .34) { B.leap(m, B.sill(u), u); m.T = .22; m.h = .05; continue; } m.pat = (m.pat || 0) + dt1(this); if (m.pat > (m.big ? .42 : .62)) done = true; }
        }
        if (done) { const again = m.fed; m.held = false; m.pat = 0; B.take(m); this.got.push(m.big || again ? 0 : 1); if (!m.big) m.fed = true; else this.sn++; P.mark(m.big ? 'Stolen' : again ? 'Again' : 'Thank you', [m.x, m.y + .5, m.z]); this.word = m.big ? ['He takes it out of your fingers and doesn’t look back.', 'That was the big one again.', 'He has pockets in his cheeks for this.'][this.sn % 3] : again ? 'That one had a nut before.' : ['Small cold fingers. It says something and is gone.', 'It turns the nut over twice before it believes you.', 'Up to the perch with it, and two others after.', 'It looks you in the eye the whole time.'][Math.random() * 4 | 0]; G.say('munch', [m.x, m.y + .3, m.z], .5, 1.6); }
        else if (m) { m.held = false; m.pat = 0; m.w = .5 + Math.random(); this.word = m.big ? 'Quick enough. He pretends he wasn’t interested.' : 'It was nearly there. Hold still a little longer.'; }
        const h1 = me.hands[1].slice(); yield* over(.22, k => me.hold(1, mix(h1, rest, ease(k)), 1, 1)); this.tap = false;
      }
      const n = this.got.filter(Boolean).length, all = B.list.length - 1; P.record('monkeys', n); this.word = n >= all ? 'Every one of them has had a nut. They won’t forget you, or your coat.' : n > 8 ? `${n} of ${all} fed. The big one got ${this.sn || 'none'}.` : `${n} of ${all} fed, and ${this.sn} for the big one. He is asleep now.`; this.over = 1; yield* this.press1();
    }
  }
  update(dt) { const { P } = this, { me } = P; this.dt = dt; this.run.next(dt); me.pose(P.t, dt); P.eye.set(...P.head(me, .04)); if (!this.nut) { const g = new Geo(256); g.mat(L.RATTAN, 0xc8955a, 60).sphere(0, 0, 0, .017, 8, 6, .028); this.nut = new THREE.Mesh(g.build(), P.app.mat); this.nut.frustumCulled = false; P.app.scene.add(this.nut); } this.nut.visible = this.got.length < NUTS; const h = me.palm(1, [0, -.045, -.045]); this.nut.position.set(...h); this.nut.updateMatrixWorld(); }
  hud() { const n = this.got.filter(Boolean).length; return { big: NUTS - this.got.length, unit: NUTS - this.got.length === 1 ? 'nut left' : 'nuts left', shots: Array.from({ length: n }, () => 1), of: this.B.list.length - 1, word: this.word, again: this.over && 'for more nuts', act: this.held ? 'and let go when the big one comes' : 'to hold out a nut', best: this.P.best.monkeys && this.P.best.monkeys + ' monkeys fed' }; }
}
const dt1 = (g) => g.dt || .016;
