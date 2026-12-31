// The bears. They wander, sniff, sit down and look at the people, and get up on their hind legs to beg; now and then one walks up to the bars on two legs and leans its paws against them, as a bear of
// this park does in a comedy of 1915. Whoever throws a peanut well sees it caught in the air. The onlookers throw some, and so may the visitor, between the bars. Most of their habits are guesses.
import * as THREE from './three.js';
import { L } from './mat.js';
import { Geo } from './geo.js';
import { bear } from './horses.js';
import { fleet } from './rides1.js';
import { Figures, Pose } from './people.js';
import { over, wait } from './games.js';
import { along, BARS } from './grounds.js';
import { Turn, ease, mix, wrap } from './turn.js';
import { RNG, clamp, lerp, smooth, TAU } from './util.js';
const PI = Math.PI, HIP = [0, 1.0, .56], NECK = [0, 1.30, -.50], MUZZLE = [0, .97, -1.33], NIL = new THREE.Matrix4().makeScale(0, 0, 0), NUTS = 34, BAG = 12;
/** How far from the bars a bear gets up and comes down again, times its size; the top of the rail at a man's breast; and which part of the bars belongs to which bear, from z to z. */
const CLEAR = 1.80, RAIL = 1.323, PLACES = [[-217.3, -220.9], [-226.9, -224.4]];
/** p moved over by a few centimetres, so that what is thrown from it to q goes between two bars. */
const gap = (p, q) => { const [ax, az, n, l] = along(1, 0), w = l / BARS[1], u = (a) => (a[2] - az) * n[0] - (a[0] - ax) * n[1], v = (a) => (a[0] - ax) * n[0] + (a[2] - az) * n[1], k = v(p) / (v(p) - v(q)); if (!(k > 0 && k < .8)) return p; const s = lerp(u(p), u(q), k), d = ((Math.floor(s / w) + .5) * w - s) / (1 - k); return [p[0] - n[1] * d, p[1], p[2] + n[0] * d]; };
/** Rotate y and z of p about o, front end up. */
const tip = (p, o, a) => { const c = Math.cos(a), s = Math.sin(a), y = p[1] - o[1], z = p[2] - o[2]; return [p[0], o[1] + y * c - z * s, o[2] + y * s + z * c]; };

export class Bears {
  constructor({ figs, P, games, app }) {
    Object.assign(this, { P, games, app }); const r = this.r = RNG(43); figs.kind('bear', [bear(2), bear(1), bear(0)], true, 8); this.nuts = []; this.next = 3;
    this.list = P.bears.map(([x, y, z, ry, roam], i) => ({ f: figs.add('bear', { x, y, z, r: ry, s: [.98, .90, .94, .82, .78][i], sd: r() * 9, ph: 0 }), home: [x, z, ry], roam: roam ? 1.7 * roam : 0, y, i, up: 0, sit: 0, down: 0, grip: 0, paw: 0, stride: 0, st: 'stand', t: r() * 4, to: null, place: PLACES[i], paws: [1.6, -.4], chew: 0, look: 0, want: 0, dx: 0 }));
    const g = new Geo(512); g.mat(L.RATTAN, 0xc8955a, 60).lathe([[0, -.030], [.011, -.024], [.013, -.012], [.009, 0], [.014, .013], [.011, .025], [0, .031]], 8); this.m = fleet(P, g, NUTS, 'peanuts'); this.m.castShadow = false; this.M = new THREE.Matrix4(); this.Q = new THREE.Quaternion(); this.E = new THREE.Euler(); this.V = new THREE.Vector3(); this.S = new THREE.Vector3(1.35, 1.35, 1.35); for (let i = 0; i < NUTS; i++) this.m.setMatrixAt(i, NIL);
  }
  /** The place of a point of the bear's body in the world, for so much of standing up. */
  out(b, p, head = 0) { const f = b.f, A = b.tilt || 0; if (head) p = tip(p, NECK, f.a[20]); p = tip(p, HIP, A); const y = p[1] - (b.low || 0), z = p[2] + (b.back || 0), c = Math.cos(f.r) * f.s, s = Math.sin(f.r) * f.s; return [f.x + c * p[0] + s * z, f.y + y * f.s, f.z - s * p[0] + c * z]; }
  mouth(b) { return this.out(b, MUZZLE, 1); }
  /** Where its mouth will be once it stands. */
  high(b) { const f = b.f; return [f.x - Math.sin(b.want) * .26 * f.s, f.y + 2.0 * f.s, f.z - Math.cos(b.want) * .26 * f.s]; }
  pose(b, t, dt) {
    const f = b.f, a = f.a, u = ease(b.up), q = ease(b.sit), A = b.tilt = 1.36 * u + .98 * q * (1 - u) + .03 * Math.sin(t * 1.7 + f.sd) * Math.max(u, q); b.low = .54 * q * (1 - u) + .02 * u; b.back = .10 * q; Pose.trot(a, f.ph, b.go ? .62 : .02); const w = Math.max(u, q), h = Math.min(1, b.grip * 2), beg = Math.sin(t * 5.2 + f.sd) * (b.keen || 0) * (1 - h), leg = b.stride * .30 * Math.sin(f.ph);
    // the front legs, upper and lower half, as angles from straight down toward the front: paws before the chest, held up, or flat against the bars with the heels on the rail
    const dy = b.paws[0] - 1 - Math.sin(A) + b.low, dz = b.paws[1] - .56 + Math.cos(A) - b.back, way = Math.atan2(-dz, -dy), bend = Math.acos(Math.min(1, Math.hypot(dy, dz))), UP = [-.15, 1.85], on = [way - bend, way + bend]; [1, -1].forEach((s, i) => { const o = A * .45 + .30 + .34 * beg * s, g = b.grip * 2, wave = i === (b.right ? 1 : 0) ? smooth(0, .3, b.paw) * smooth(1.6, 1.3, b.paw) * smooth(1.4, 2, g) : 0; let [p, l] = g < 1 ? mix([o, o - .85], UP, ease(g)) : mix(UP, on, ease(g - 1)); p = lerp(p, .10, wave); l = lerp(l, 2.05 + .42 * Math.sin(t * 9 + f.sd), wave); a[12 + i] = lerp(a[12 + i], p - A, w); a[16 + i] = lerp(a[16 + i], l - p, w); });
    a[14] = lerp(a[14], -A + 1.22 * q * (1 - u) + .06 + leg, w); a[15] = lerp(a[15], -A + 1.22 * q * (1 - u) - .04 - leg, w); a[18] = lerp(a[18], .35 * q * (1 - u), w); a[19] = lerp(a[19], .35 * q * (1 - u), w);
    b.chew = Math.max(0, b.chew - dt); const nod = b.chew > 0 ? .07 * Math.sin(t * 17) : 0; a[20] = -A * .80 + nod + (b.go || w > .5 ? .03 * Math.sin(t * .9 + f.sd) : .16 * Math.sin(t * .5 + f.sd) - .06) - .62 * b.down * (1 - w); a[21] = 0; a[22] = .08 * Math.sin(t * .6 + f.sd) - (b.look || 0);
    const s = f.s, c = Math.cos(f.r), n = Math.sin(f.r), C = Math.cos(A), S = Math.sin(A), y0 = HIP[1] - b.low - (HIP[1] * C - HIP[2] * S), z0 = HIP[2] + b.back - (HIP[1] * S + HIP[2] * C); a[0] = c * s; a[1] = n * S * s; a[2] = n * C * s; a[3] = f.x + n * z0 * s; a[4] = 0; a[5] = C * s; a[6] = -S * s; a[7] = f.y + y0 * s; a[8] = -n * s; a[9] = c * S * s; a[10] = c * C * s; a[11] = f.z + c * z0 * s;
  }
  /** Turn to a heading, and tell how far it still is. */
  face(b, h, dt, v = 1.7) { const d = wrap(h - b.f.r); b.f.r += clamp(d, -v * dt, v * dt); return Math.abs(d); }
  /** Somebody throws one at bear b: it gets up and turns to them. */
  alert(b, x, z) { b.keen = 1; if (b.at) { if (b.st === 'hold') b.t = Math.max(b.t, 3.4); return; } /* it is up already, and may not come down with its head between the bars */ b.want = Math.atan2(b.f.x - x, b.f.z - z); b.st = 'beg'; b.t = 3.4; }
  /** Off to the bars: to where somebody stands, if there is anybody, but a step beside whoever is throwing. */
  visit(b, px, pz) { if (this.guest) pz -= 1.2; const [A, B] = b.place, lo = Math.min(A, B), hi = Math.max(A, B), near = pz > lo - 4 && pz < hi + 4 && px < -40 && px > -47, l = near ? null : (this.app.gaze?.by.bears || []).filter(f => f.on && f.z > lo && f.z < hi && f.x > -45.5), z = near ? clamp(pz, lo, hi) : l.length ? l[Math.random() * l.length | 0].z : lerp(lo, hi, this.r()), q = (z + 211.4) / -19.2, s = b.f.s, [X, Z] = along(1, q), h = clamp((this.P.H(X, Z) + RAIL - b.y) / s + .15, 1.46, 1.94), k = Math.sqrt(1 - ((1.958 - h) / .5) ** 2) / 2 + .149; /* so high are its paws, and so far before it, when the lower half of the leg is level */ b.paws = [h, -k]; b.near = along(1, q, -k * s - .022); b.to = along(1, q, -CLEAR * s); b.st = 'go'; b.t = 0; b.want = Math.atan2(b.near[2][0] * -1, b.near[2][1] * -1); }
  /** On two legs to a point, facing the bars; true when it is there. */
  step(b, p, dt, v) { const f = b.f, dx = p[0] - f.x, dz = p[1] - f.z, d = Math.hypot(dx, dz), k = Math.min(d, v * dt); this.face(b, b.want, dt, 1.5); if (d < .02) return true; f.x += dx / d * k; f.z += dz / d * k; f.ph += k * 5.2; b.stride = Math.min(1, b.stride + dt * 3); return false; }
  /** From p so that it comes down at T after sec seconds. */
  toss(p, T, sec, by, b) { if (this.nuts.length >= NUTS) this.nuts.shift(); const n = { p: p.slice(), v: [(T[0] - p[0]) / sec, (T[1] - p[1]) / sec + 4.905 * sec, (T[2] - p[2]) / sec], t: 0, by, b, st: 'air', sp: 6 + 9 * Math.random() }; this.nuts.push(n); return n; }
  act(b, dt, t, px, pz) {
    const f = b.f, { r } = this; b.t -= dt; b.go = false; let up = 0, sit = 0, down = 0; const ground = !b.roam ? null : this.nuts.find(n => n.st === 'lies' && (!n.who || n.who === b) && Math.hypot(n.p[0] - b.home[0], n.p[2] - b.home[1]) < 4.2); if (ground && b.st !== 'beg' && b.st !== 'fetch' && !b.at && ground.t > .5) { b.st = 'fetch'; b.nut = ground; ground.who = b; }
    let grip = 0; b.stride = Math.max(0, b.stride - dt * 1.5); b.paw = Math.max(0, b.paw - dt * .5); if (!b.at) b.look *= 1 - Math.min(1, dt * 3);
    if (b.at) { up = 1; const look = wrap(Math.atan2(f.x - px, f.z - pz) - f.r), close = Math.hypot(px - f.x, pz - f.z) < 7; b.look += ((close ? clamp(look, -.7, .7) : .35 * Math.sin(t * .4 + f.sd)) - b.look) * Math.min(1, dt * 2.5);
      if (b.st === 'rise') { if (this.face(b, b.want, dt, 1.6) < .1 && b.up > .97) b.st = 'near'; } else if (b.st === 'near') { grip = .5; if (this.step(b, b.near, dt, .46)) { b.st = 'hold'; b.t = 9 + 9 * r(); this.say('knock', b, .30, .62); this.app.gaze?.react('bears', .3, ['point', 'laugh', 'clap']); if (r() < .6) this.games.say('ooh', [-43, f.y + 1.6, f.z], .4, 1, .4); } }
      else if (b.st === 'hold') { grip = 1; if (b.paw <= 0 && r() < dt * .28) { b.paw = 1.6; b.right = r() < .5; } if (b.t < 0) b.st = 'back'; } else if (b.st === 'back') { grip = .5; if (this.step(b, b.to, dt, .38)) { b.at = 0; b.st = 'stand'; b.t = 1.5; } } }
    else if (b.st === 'go') { const dx = b.to[0] - f.x, dz = b.to[1] - f.z, d = Math.hypot(dx, dz), e = this.face(b, Math.atan2(-dx, -dz), dt, 1.5); if (d < .08) { b.at = 1; b.st = 'rise'; } else if (b.t < -16) { b.st = 'stand'; b.t = 1; } else if (e < .8 && b.up < .1 && b.sit < .1) { b.go = true; const v = Math.min(d, .62 * dt); f.x += dx / d * v; f.z += dz / d * v; f.ph += v * 4.4; } }
    else if (b.st === 'beg') { up = 1; this.face(b, b.want, dt, 2.6); if (b.t < 0 && !this.nuts.some(n => n.b === b && n.st === 'air')) { b.st = r() < .5 && b.roam ? 'sit' : 'stand'; b.t = 3 + 4 * r(); } }
    else if (b.st === 'sit') { sit = 1; this.face(b, b.home2 ?? b.home[2] + .3 * Math.sin(t * .21 + f.sd), dt, .5); if (b.t < 0) { b.st = r() < .4 ? 'beg' : 'stand'; b.want = Math.atan2(f.x + 44, f.z + 221); b.t = 3 + 3 * r(); } }
    else if (b.st === 'fetch') { const n = b.nut; if (!n || n.st !== 'lies') { b.st = 'stand'; b.t = 1; } else { const dx = n.p[0] - f.x, dz = n.p[2] - f.z, d = Math.hypot(dx, dz), h = Math.atan2(-dx, -dz), e = this.face(b, h, dt, 2); if (d > 1.18 * f.s && b.up < .1 && b.sit < .1) { if (e < .8) { b.go = true; const v = .95 * dt; f.x += dx / d * v; f.z += dz / d * v; f.ph += v * 4.4; } } else if (b.up < .1 && b.sit < .1 && e < .3) { down = 1; if (b.down > .92) { this.eat(b, n, false); b.st = 'stand'; b.t = 1.5 + r(); } } } }
    else if (b.st === 'walk') { const dx = b.to[0] - f.x, dz = b.to[1] - f.z, d = Math.hypot(dx, dz); const e = this.face(b, Math.atan2(-dx, -dz), dt, 1.3); if (d < .12 || b.t < -14) { b.st = 'stand'; b.t = 1 + 3 * r(); } else if (e < .9) { b.go = true; const v = .52 * dt; f.x += dx / d * v; f.z += dz / d * v; f.ph += v * 4.4; } }
    else { down = b.roam && Math.sin(t * .8 + f.sd) > .1 ? .75 : 0; if (!b.roam) this.face(b, b.home[2] + .3 * Math.sin(t * .2 + f.sd), dt, .5); if (b.t < 0) { const q = r(); if (b.place && r() < .34 && Math.hypot(px + 41.5, pz + 221) < 45) this.visit(b, px, pz); else if (b.roam && q < .5) { const a = r() * TAU, R = b.roam * Math.sqrt(r()); b.st = 'walk'; b.to = [b.home[0] + Math.cos(a) * R, b.home[1] + Math.sin(a) * R * 1.25]; b.t = 0; } else if (q < .75) { b.st = 'beg'; b.want = Math.atan2(f.x - (Math.hypot(px + 41.5, pz + 221) < 14 ? px : -44), f.z - (Math.hypot(px + 41.5, pz + 221) < 14 ? pz : -221)); b.t = 4 + 4 * r(); b.keen = r(); if (r() < .5) this.say('huff', b, .7, .9 + .2 * r()); } else { b.st = 'sit'; b.t = 7 + 8 * r(); b.home2 = Math.atan2(f.x + 44, f.z + 221); } } }
    b.keen = Math.max(0, (b.keen || 0) - dt * .12); const to = (k, v, s) => { b[k] += clamp(v - b[k], -dt * s, dt * s); }; to('up', up, 1.7); to('sit', sit, 1.1); to('down', down, 1.5); to('grip', grip, 2.6);
  }
  say(k, b, v = 1, rate = 1) { const m = b.f ? this.mouth(b) : b; this.games.say(k, m, v, rate); }
  eat(b, n, air) { n.st = 'gone'; n.air = air; b.chew = 1.8; this.say('munch', b, .8, .9 + .2 * this.r()); if (air) { this.app.gaze?.react('bears', .35, ['clap', 'laugh', 'clap', 'point']); if (Math.random() < .5 || n.by === 'me') this.games.say('laugh', [-44, b.f.y + 1.6, b.f.z], .5, 1, .3); } }
  update(dt, t, px, pz, lv) {
    const near = Math.hypot(px + 38, pz + 222) < 90; if (!near) { for (const b of this.list) this.pose(b, t, 0); this.m.visible = false; return; }
    for (const b of this.list) { this.act(b, dt, t, px, pz); this.pose(b, t, dt); }
    // one of the onlookers throws
    if ((this.next -= dt) < 0 && lv > .1) { this.next = 4 + 6 * this.r(); const l = (this.app.gaze?.by.bears || []).filter(f => f.on && !f.to && !f.act && !f.par && f.x > -45.5), f = l[Math.random() * l.length | 0]; if (f && !this.nuts.some(n => n.st === 'lies' && n.t < 5)) { const B = this.list.filter(b => Math.abs(b.f.z - f.z) < 8 && b.st !== 'fetch' && b.i !== 4), b = B[Math.random() * B.length | 0]; if (b) { this.alert(b, f.x, f.z); f.act = { k: 'throw', t: t + .55, l: .9 }; this.soon = { t: t + .85, f, b }; } } }
    const q = this.soon; if (q && t > q.t) { this.soon = null; const { f, b } = q, T = this.high(b), e = Math.random() < .68 ? .10 : .75, to = [T[0] + (Math.random() - .5) * e, T[1], T[2] + (Math.random() - .5) * e]; this.toss(gap([f.x - Math.sin(f.r) * .4, f.y + 1.75 * f.s, f.z - Math.cos(f.r) * .4], to), to, 1.05, 'crowd', b); }
    this.fly(dt, t);
  }
  fly(dt, t) {
    let k = 0; const { M, Q, E, V, S } = this; for (const n of this.nuts) { n.t += dt; if (n.st === 'air') { for (let i = 0; i < 3; i++) n.p[i] += n.v[i] * dt; n.v[1] -= 9.81 * dt; const b = n.b; if (b) { const m = this.mouth(b), d = Math.hypot(n.p[0] - m[0], n.p[1] - m[1], n.p[2] - m[2]), f = b.f; if (d < 2.6 && b.up > .5) { /* it shifts a little toward it */ const c = Math.cos(f.r), s = Math.sin(f.r), side = (n.p[0] - m[0]) * c - (n.p[2] - m[2]) * s, mv = clamp(side, -1, 1) * Math.min(1, dt * 5) * .9, to = clamp((b.slid || 0) + mv, -.16, .16) - (b.slid || 0); b.slid = (b.slid || 0) + to; f.x += c * to; f.z -= s * to; } if (d < .22 && n.v[1] < 2) { b.slid = 0; this.eat(b, n, true); continue; } } const g = this.P.H(n.p[0], n.p[2]) + (n.p[0] > -31.4 && n.p[2] > -229 && n.p[2] < -211.5 ? 1.27 : 0) + .02; if (n.p[1] < g) { n.p[1] = g; if (n.v[1] < -1.2 && n.b) { n.v = [n.v[0] * .35, -n.v[1] * .28, n.v[2] * .35]; } else { n.st = 'lies'; n.t = 0; if (n.b) { n.b.slid = 0; n.b.t = Math.min(n.b.t, .6); } } } } if (n.st === 'gone' || (n.st === 'lies' && n.t > 26)) { n.st = 'gone'; continue; }
      V.set(...n.p); E.set(n.st === 'air' ? n.t * n.sp : PI / 2, n.sp, n.st === 'air' ? n.t * n.sp * .7 : 0); M.compose(V, Q.setFromEuler(E), S); if (k < NUTS) this.m.setMatrixAt(k++, M); }
    this.nuts = this.nuts.filter(n => n.st !== 'gone' || n.keep-- > 0); for (let i = k; i < (this.k0 || 0); i++) this.m.setMatrixAt(i, NIL); this.k0 = k; this.m.visible = k > 0; this.m.instanceMatrix.needsUpdate = true;
  }
}

/** Twelve peanuts, from the white fence between the bars. */
export class Peanuts extends Turn {
  constructor(P) { super(P, { id: 'bears', name: 'The Bear Pit', label: 'Throw peanuts to the bears', fare: '5¢', turn: [.62, .30], aim: 'ring', click: 'Click ', touch: 'Tap ' }); }
  get B() { return this.P.app.animals?.bears; }
  get at0() { return this.P.app.park.peanuts; }
  get open() { return !!this.B && !!this.at0 && this.P.app.crowd.level > .06; }
  near(x, z) { const s = this.at0, d = Math.hypot(x - s.x, z - s.z); return d < 2.4 && { k: 0, d: d * .6 }; }
  start() { const { P } = this, { me } = P, s = this.at0; this.B.guest = true; me.stand(s.x, s.z, s.r); me.f.y = s.y; me.lean = .24; me.yaw = me.look = 0; me.w[0] = 1; me.hands[0] = [-.20, 1.335, -.44]; this.bag ||= this.sack(); this.bag.visible = true; P.view(P.head(), [s.x + 6.2, s.y + 1.22, s.z - .3]); this.begin(); }
  stop() { this.bag.visible = false; this.P.me.lean = 0; this.B.guest = false; }
  out() { const s = this.at0; return [s.x - .55, s.z + .07, s.r]; }
  fov() { return this.P.app.cam.aspect > 1 ? 52 : 66; }
  sway(t) { return [.010 * Math.sin(t * 1.9), .013 * Math.sin(t * 2.6 + 1)]; }
  sack() { const m = this.P.app.crowd.trade.f.bag.m.clone(); const g = new THREE.Mesh(m.geometry, m.material); g.frustumCulled = false; g.matrixAutoUpdate = false; g.name = 'sack'; this.P.app.scene.add(g); return g; }
  /** The bear nearest to where the visitor points. */
  mark() { const { P, B } = this; let b = null, bd = 9; for (const q of B.list) for (const p of [B.high(q), B.mouth(q), [q.f.x, q.f.y + 1, q.f.z]]) { const s = P.show(p), d = Math.hypot(s[0] - P.spot[0], (s[1] - P.spot[1]) * .6); if (d < bd) { bd = d; b = q; } } return b; }
  /** Where the peanut goes. The bear gets up and turns round while the arm goes back, so whoever points at its nose throws to where the nose will be, and whoever points beside it throws as far beside. */
  lead(b) { const { P, B } = this, { me } = P, e = P.eye.toArray(), c = P.dir.toArray(), beside = (m) => { const d = Math.max(2.5, m.reduce((n, v, i) => n + (v - e[i]) * c[i], 0)), q = m.map((v, i) => e[i] + c[i] * d - v); return [Math.hypot(...q) / d, q, d]; }, now = beside(B.mouth(b)); B.alert(b, me.f.x, me.f.z); const m = B.high(b), then = beside(m), q = now[0] < then[0] ? now[1] : then[1]; return [m.map((v, i) => v + q[i]), then[2]]; }
  *round() {
    const { P, B, G } = this, { me } = P; for (;;) {
      Object.assign(this, { n: 0, got: [], over: 0, word: 'Aim at a bear’s nose. It stands up when it sees your arm go back.' }); const rest = [.18, 1.315, -.42]; me.hold(1, rest, 1, 1);
      while (this.n < BAG) {
        yield* this.press1(); const b = this.mark(), [T, d] = this.lead(b); yield* over(.16, k => me.hold(1, mix(rest, [.32, 1.60, .02], ease(k)), 1, 1)); let nut = null; yield* over(.15, k => { me.hold(1, mix([.32, 1.60, .02], [.10, 1.62, -.56], k), 1, 1); if (k > .75 && !nut) { nut = B.toss(gap(me.palm(1), T), T, .52 + d * .062, 'me', b); nut.keep = 90; G.say('zip', me.palm(1), .12, 1.7); this.n++; } });
        yield* over(.24, k => me.hold(1, mix([.10, 1.62, -.56], rest, ease(k)), 1, 1)); this.got.push(null); const i = this.got.length - 1; this.watch(nut, b, i);
      }
      yield* wait(1.9); const n = this.got.filter(Boolean).length; P.record('bears', n); this.word = n > 9 ? n + ' of 12 caught in the air. The big one would follow you home.' : n > 6 ? n + ' of 12. Somebody behind you says you have done this before.' : n > 3 ? n + ' of 12 caught. The rest they found by themselves.' : n ? n + ' of 12. Bears are patient, luckily.' : 'None in the air. They picked every one of them up off the ground.'; if (n > 5) G.say('applause', [me.f.x - 1.5, me.f.y + 1, me.f.z], .5); this.over = 1; yield* this.press1();
    }
  }
  /** See what becomes of a nut. */
  watch(nut, b, i) { (this.eyes ||= []).push({ nut, b, i, t: 0 }); }
  update(dt) {
    const { P } = this, { me } = P; this.run.next(dt); me.pose(P.t, dt); P.eye.set(...P.head(me, .10)); const h = me.palm(-1); this.bag.matrix.makeRotationFromEuler(new THREE.Euler(.35, me.f.r, 0, 'YXZ')).setPosition(h[0], h[1] + .03, h[2]); this.bag.matrixWorld.copy(this.bag.matrix);
    this.eyes = (this.eyes || []).filter(q => { q.t += dt; if (q.nut.st === 'gone' && q.nut.air) { this.got[q.i] = 1; P.mark('Caught', this.B.mouth(q.b)); this.word = ['Snap.', 'Right on the nose, and down it goes.', 'He never took his eyes off it.', 'One more, he says, or something like it.', 'You can hear his teeth.'][Math.random() * 5 | 0]; return false; } if (q.nut.st === 'lies' || q.t > 4) { this.got[q.i] = 0; this.word = 'It dropped. He is going to look for it.'; return false; } return true; });
  }
  hud() { return { shots: this.got.map(v => v ? 1 : 0), of: BAG, word: this.word, again: this.over && 'for another bag', act: 'to throw a peanut', best: P0(this.P.best.bears) }; }
}
const P0 = (n) => n && n + ' of 12 caught';
