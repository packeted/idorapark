// Games the visitor can play. Whoever comes up to a stand or a machine may take a turn at it: the pointer aims, a click, a tap or the space bar acts, E leaves.
// Here is what they share: who has a place free, the visitor's own body, the eye and the pointer. The panel with the score is in playui.js.
import * as THREE from './three.js';
import { Body } from './games.js';
import { Gallery, Striker, Alley, Cats } from './stands.js';
import { MACHINES } from './machines.js';
import { Portrait } from './portrait.js';
import { Hall } from './hall.js';
import { Glide } from './glide.js';
import { Stalls } from './stalls.js';
import { Peanuts } from './bears.js';
import { Handout } from './monkeys.js';
import { Perch } from './cockatoos.js';
import { Rope } from './rope.js';
import { PI } from './turn.js';
import { clamp, store } from './util.js';
const V3 = THREE.Vector3, Q4 = THREE.Quaternion;

export class Play {
  constructor(app, p) {
    Object.assign(this, { app, p, now: null, t: 0, x: 0, y: 0, sx: 0, sy: 0, fov: 50, yaw: 0, pitch: 0, eye: new V3(), dir: new V3(0, 0, -1), spot: [0, 0], ox: 0, oy: 0, marks: [], best: store.get('best') || {} }); this.E = new THREE.Euler(0, 0, 0, 'YXZ'); this.list = app.games?.byId.gallery ? [Gallery, Striker, Alley, Cats, Portrait, Hall, Glide, Stalls, Peanuts, Handout, Perch, Rope, ...MACHINES].map(G => new G(this)) : [];
  }
  get G() { return this.app.games; }
  /** The visitor's own body, in a dark suit and leather gloves. The eye is where the head would be, and so nobody has to say what that looks like. */
  get me() { if (this.body) return this.body; const f = this.G.who('man', { s: 1 }); f.a[24] = f.a[25] = 0x2b2d35; f.a[27] = 0x6e4a30; f.a[29] = 9; f.on = false; return this.body = new Body(f, 0, 0, 0, 0); }
  /** The nearest game with a place for one more. */
  offer(x, z) { let b = null; for (const g of this.list) { const o = g.open && g.near(x, z); if (o && (!b || o.d < b.d)) b = { g, ...o }; } return b; }
  start(g, k) { if (g.quick) { g.quick(k); return; } const { p } = this; p.cut(() => { p.release(); p.mode = 'play'; this.now = g; this.room(); this.x = this.ox; this.y = this.oy; this.sx = this.sy = 0; this.marks = []; this.me.f.on = true; g.held = g.tap = false; g.start(k); p.zoom = 1; p.first = true; this.lens(); p.tell('mode', 'play'); }); }
  leave() { const g = this.now, { p } = this; if (!g || p.then) return; if (this.card) { this.card = null; return; } p.cut(() => { const [x, z, r, y] = g.out(); p.stand(x, z, r, y); }); }
  /** Part of the visitor's release(): the stand goes back to whoever was there. */
  stop() { const g = this.now; if (!g) return; this.now = this.card = null; this.room(); const { me } = this; me.free(); me.lean = me.squat = me.stride = me.walk = 0; me.f.on = false; g.stop(); }
  /** Keep the best result of a game, also for the next visit. */
  record(id, n) { const was = this.best[id] || 0; if (n > was) { this.best[id] = n; store.set('best', this.best); } return n > was && was > 0; }
  // ---- the eye ---------------------------------------------------------------------------------
  /** Where the eye of somebody is who leans as far as b does. */
  head(b = this.me, fwd = .05) { const c = Math.cos(b.lean), n = Math.sin(b.lean); return b.out([0, .94 + .66 * c - fwd * n, -.66 * n - fwd * c]); }
  /** Look from e toward a point. */
  view(e, to) { this.eye.set(...e); this.yaw = Math.atan2(e[0] - to[0], e[2] - to[2]); this.pitch = Math.atan2(to[1] - e[1], Math.hypot(e[0] - to[0], e[2] - to[2])); }
  /** In a small window the panel takes up much of it, below or at the side, so what one looks at moves to the middle of what is left: so far, in halves of the window. Games that fill the window themselves don't want that. The sizes are those in site.css. */
  room() { const g = this.now, C = this.app.cam, W = innerWidth, H = innerHeight, low = H <= 520, k = !g || g.whole ? 0 : 1; this.ox = low ? -k * 254 / W : 0; this.oy = !low && W <= 760 ? k * .13 : 0; const v = this.ox || this.oy ? [this.ox, this.oy, W, H].join() : ''; if (v === (this.off || '')) return; this.off = v; if (v) C.setViewOffset(W, H, -this.ox * W / 2, this.oy * H / 2, W, H); else C.clearViewOffset(); }
  /** The lens that shows w by h metres at a distance d, whatever shape the window has. */
  fit(w, h, d) { return 2 * Math.atan(Math.max(h / (1 - this.oy), w / this.app.cam.aspect / (1 + this.ox)) / 2 / d) * 180 / PI; }
  lens() { const C = this.app.cam, g = this.now, k = g.turn || [.1, .06]; this.E.set(this.pitch + this.sy * k[1] + (this.p.calm ? 0 : g.jolt || 0), this.yaw - this.sx * k[0], 0); C.quaternion.setFromEuler(this.E); C.position.copy(this.eye); }
  /** The line of sight through a point of the window, both ways from -1 to 1. */
  ray(x, y, o = this.dir) { const C = this.app.cam, h = Math.tan(C.fov * PI / 360); return o.set((x - this.ox) * h * C.aspect, (y - this.oy) * h, -1).normalize().applyQuaternion(C.quaternion); }
  /** Where a point of the world shows, in the same measure. */
  show(p) { const v = this.v ||= new V3(), C = this.app.cam; v.set(...p).sub(C.position).applyQuaternion((this.q ||= new Q4()).copy(C.quaternion).invert()); const h = Math.tan(C.fov * PI / 360); return [v.x / -v.z / h / C.aspect + this.ox, v.y / -v.z / h + this.oy]; }
  /** A word that rises from where something was hit. */
  mark(text, p) { this.marks.push({ text, p, t: 0 }); }
  update(dt) {
    const g = this.now, K = this.p.keys, h = (a, b) => K.has(a) || K.has(b) ? 1 : 0; if (!g) return; this.t += dt; if (!g.open && !this.p.then) this.leave(); this.room();
    const u = h('ArrowRight', 'KeyD') - h('ArrowLeft', 'KeyA'), v = h('ArrowUp', 'KeyW') - h('ArrowDown', 'KeyS'), q = 1 - Math.exp(-dt * 7); this.x = clamp(this.x + u * dt * .7, -1, 1); this.y = clamp(this.y + v * dt * .7, -1, 1); this.sx += (this.x - this.ox - this.sx) * q; this.sy += (this.y - this.oy - this.sy) * q; for (const m of this.marks) m.t += dt; this.marks = this.marks.filter(m => m.t < 1.1);
    this.lens(); const w = g.sway && !this.p.calm ? g.sway(this.t) : [0, 0]; this.spot[0] = this.x + w[0]; this.spot[1] = this.y + w[1]; this.ray(...this.spot); g.update(dt, this.t); this.fov = g.fov();
  }
  /** Hand the visitor a card to look at; the next press puts it away. */
  give(card) { card.at = this.t; this.card = card; }
  press() { const g = this.now; if (this.card && !this.p.then) { if (this.t - this.card.at > .3) this.card = null; return; } if (g && !this.p.then) { g.held = g.tap = true; g.press?.(); } }
  release() { const g = this.now; if (g?.held) { g.held = false; g.release?.(); } }
}
