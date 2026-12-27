// The visitor: on foot, in the air, in a ride, in a streetcar or at its controller. Decides where the camera is.
import * as THREE from './three.js';
import { clamp, lerp, smooth, segDist, inPoly } from './util.js';
import { STREETS } from './world.js';
import { GUIDE, TOWN } from './guide.js';
const PI = Math.PI, TAU = PI * 2, V3 = THREE.Vector3, k = (dt, r) => 1 - Math.exp(-dt * r), wrap = (a) => { a = ((a % TAU) + TAU) % TAU; return a > PI ? a - TAU : a; };
/** Edges of the survey: beyond them there is only painted country. */
export const EDGE = [-1378, -1092, 938, 858];
/** Running speed, metres a second. Walking is 2.5. */
export const RUN = 7.5;
/** What can be read about from the street. */
const OUTSIDE = { ...TOWN, gate: GUIDE.gate, shattuckgate: GUIDE.shattuckgate };
const RIDES = { fig8: 1, race: 1, rapids: 1, scenic: 1, mgr: 1, whirl: 1, slide: 1, tickler: 1, schooner: 1, balloon: 1, swing: 1, flying: 1 };
export class Player {
  constructor(app) {
    Object.assign(this, { app, mode: 'still', x: -13, y: 0, z: -150, yaw: 0, pitch: 0, vx: 0, vz: 0, fly: new V3(), keys: new Set(), stick: [0, 0], turn: [0, 0], zoom: 1, fov: 60, bob: 0, step: 0, black: 0, dir: 0, then: null, out: false, orb: 9, base: 0, roll: 0, seatI: 0, car: null, ride: null, hold: null, runT: false });
    this.calm = matchMedia('(prefers-reduced-motion: reduce)').matches; this.Q = new THREE.Quaternion(); this.q0 = new THREE.Quaternion(); this.E = new THREE.Euler(0, 0, 0, 'YXZ'); this.v = new V3(); this.w = new V3(); this.first = true; this.on = {};
  }
  tell(e, d) { this.on[e]?.(d); }
  // ---- cuts: go dark, do it, come back ---------------------------------------------------------
  cut(fn, fast) { if (this.then) return false; this.then = fn; this.dir = fast ? 9 : 4.2; return true; }
  blackout(dt) { if (this.then) { this.black = Math.min(1, this.black + dt * this.dir); if (this.black >= 1) { const f = this.then; this.then = null; f(); this.jump = 3; } } else if (this.jump > 0) this.jump--; else if (this.black > 0) this.black = Math.max(0, this.black - dt * 2.4); this.app.post.fade = smooth(0, 1, this.black); }
  // ---- places ----------------------------------------------------------------------------------
  /** Put the visitor on the ground here, facing that way. */
  stand(x, z, yaw, y) { this.release(); this.mode = 'walk'; const p = this.app.nav.push(x, z, .34, y); this.x = p[0]; this.z = p[1]; this.y = this.app.nav.floor(p[0], p[1], y ?? 1e9, y === undefined ? .56 : .9); this.vx = this.vz = 0; if (yaw !== undefined) { this.yaw = yaw; this.pitch = 0; } this.first = true; this.tell('mode', 'walk'); }
  /** Give back whatever we were sitting in. */
  release() { const { app } = this; if (this.ride) { this.ride.leave(); this.ride = null; this.hold = null; app.crowd.taken = null; } if (this.car) { app.transit.mine = null; app.transit.drive = false; app.crowd.me = null; this.car.notch = 0; this.car.brake = 0; this.car = null; } this.out = false; }
  go(x, z, yaw, y) { this.cut(() => this.stand(x, z, yaw, y)); }
  soar(x, y, z, yaw, pitch) { this.cut(() => { this.release(); this.mode = 'fly'; this.x = x; this.y = y; this.z = z; this.yaw = yaw; this.pitch = pitch; this.fly.set(0, 0, 0); this.tell('mode', 'fly'); }); }
  toggleFly() { if (this.mode === 'walk') { this.mode = 'fly'; this.y += 1.66; this.fly.set(0, 5, 0); this.tell('mode', 'fly'); } else if (this.mode === 'fly') { this.y = this.app.nav.floor(this.x, this.z); const x = this.x, z = this.z, w = this.yaw; this.cut(() => this.stand(x, z, w), true); } }
  // ---- rides -----------------------------------------------------------------------------------
  board(id) { const R = this.app.rides[id]; if (!R) return; this.cut(() => { this.release(); this.mode = 'ride'; this.ride = R; this.from = [this.x, this.z]; if (id === 'mgr') { const n = R.units.findIndex((u, i) => i > 2 && !u.chariot && u.r > 5.5); R.pick = n < 0 ? 0 : n; } const h = this.hold = R.board(), s = h.unit.seats[h.seat]; this.app.crowd.taken = { unit: h.unit, k: h.seat }; this.base = s[3] || 0; this.yaw = this.pitch = 0; this.out = this.calm && id !== 'balloon'; this.orb = id === 'balloon' ? 14 : 8; this.first = true; this.tell('mode', 'ride'); }); }
  getOff() { const R = this.ride; if (!R || this.then) return; this.cut(() => { const e = R.exit, c = R.P?.places?.find?.(p => p.id === R.id) || this.app.park.places.find(p => p.id === R.id); this.tell('rode', R.id); const o = R.x !== undefined ? R : c; this.stand(e[0], e[1], o ? Math.atan2(o.x - e[0], o.z - e[1]) : 0); this.yaw = this.outlook(this.yaw); }); }
  /** The direction nearest to this one in which there is no wall in front of one's nose. */
  outlook(yaw) { const N = this.app.nav, free = (w) => { for (let d = .6; d < 6; d += .6) { const x = this.x - Math.sin(w) * d, z = this.z - Math.cos(w) * d, q = N.push(x, z, .3, this.y); if (Math.hypot(q[0] - x, q[1] - z) > .02) return d; } return 6; }; let best = yaw, b = 0; for (let i = 0; i < 24 && b < 6; i++) { const w = yaw + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * PI / 12, f = free(w); if (f > b) { b = f; best = w; } } return best; }
  static eye(s) { const t = s[4]; return [s[0], s[1] + (t === 'stand' ? 1.6 : t === 'ride' ? .84 : t === 'slide' ? .74 : t === 'floor' ? .85 : .78), s[2] - .04]; }
  // ---- streetcars ------------------------------------------------------------------------------
  /** Where a passenger may be in a car: beside the motorman, in a seat on either side, on the back platform. */
  spots(c) { const E = c.sp.L / 2, y = c.stand[0][1], S = c.seats.map((s, i) => [s, i]).filter(([s]) => Math.abs(s[2]) < E - 3), near = (sx, z) => S.filter(([s]) => s[0] * sx > 0).sort((a, b) => Math.abs(a[0][2] - z) - Math.abs(b[0][2] - z))[0]; const L = near(-1, .4), R = near(1, -.4); return [{ n: 'beside the motorman', p: [.80, y, -(E - .98)], ry: 0, stand: 1 }, L && { n: 'in a seat, facing east or west', p: L[0], ry: L[0][3], k: L[1] }, R && { n: 'in a seat across the aisle', p: R[0], ry: R[0][3], k: R[1] }, { n: 'on the back platform', p: [-.42, y, E - .72], ry: PI, stand: 1 }].filter(Boolean); }
  aboard(c, i = 0) { this.cut(() => { this.release(); this.mode = 'car'; this.car = c; c.hold = Math.max(c.hold, 2.5); this.sit(i); this.tell('mode', 'car'); }); }
  sit(i) { const S = this.spots(this.car); this.seatI = ((i % S.length) + S.length) % S.length; this.spot = S[this.seatI]; this.app.crowd.me = { c: this.car, k: this.spot.k }; this.base = this.spot.ry; this.yaw = this.pitch = 0; this.out = false; this.first = true; }
  takeController() { const c = this.car, T = this.app.transit; if (!c) return; T.mine = c; T.drive = true; c.notch = 0; c.brake = 0; c.hold = 0; this.mode = 'drive'; this.app.crowd.me = { c, k: 'crew' }; this.base = 0; this.yaw = 0; this.pitch = 0; this.out = false; T.onEnd = () => this.cut(() => this.turnBack()); this.tell('mode', 'drive'); }
  handBack() { const T = this.app.transit; T.mine = null; T.drive = false; this.car.notch = 0; this.car.brake = 0; this.mode = 'car'; this.sit(0); this.tell('mode', 'car'); }
  /** At the end of the surveyed line the car starts again from the other end, on the other track. */
  turnBack() { const c = this.car, T = this.app.transit; if (!c) return; const id = c.lane.slice(0, -1) + (c.lane.endsWith('+') ? '-' : '+'), A = T.lanes[c.lane], B = T.lanes[id]; A.cars.splice(A.cars.indexOf(c), 1); B.cars.push(c); c.lane = id; const lim = this.span(c); let s = lim[0] + 12; while (B.cars.some(o => o !== c && !o.lead && Math.abs(o.s - s) < 34)) s += 8; c.s = s; c.v = 0; c.next = null; c.notch = 0; this.tell('turned', c); }
  /** The part of a line that lies inside the survey. */
  span(c) { const L = this.app.transit.lanes[c.lane]; if (L.span) return L.span; let a = 1e9, b = 0; for (let s = 0; s < L.tk.len; s += 6) { const p = L.tk.at(s).p; if (p[0] > EDGE[0] && p[0] < EDGE[2] && p[2] > EDGE[1] && p[2] < EDGE[3]) { a = Math.min(a, s); b = Math.max(b, s); } } return L.span = [a, b]; }
  door() { // the nearest car standing (or creeping) with a step beside us
    let best = null, bd = 2.3; for (const c of this.app.transit.cars) { if (c.d > 14 || c.v > .7 || c.lead || c.k !== 's') continue; const e = c.m.elements, dx = this.x - e[12], dz = this.z - e[14], u = dx * e[0] + dz * e[2], v = dx * e[8] + dz * e[10], E = c.sp.L / 2; for (const s of [-1, 1]) { const d = Math.hypot(Math.max(0, Math.abs(u) - 1.4), v - s * (E - 1.1)); if (d < bd) { bd = d; best = { c, end: s }; } } } return best; }
  stepOff() { const c = this.car; if (!c || c.v > 1.3) return; const e = c.m.elements, s = this.seatI === 3 ? 1 : -1, E = c.sp.L / 2 - 1.1, a = 2.7, x = e[12] + e[0] * a + e[8] * s * E, z = e[14] + e[2] * a + e[10] * s * E; const w = Math.atan2(-e[0], -e[2]); this.cut(() => this.stand(x, z, w), true); }
  // ---- naming where we are ---------------------------------------------------------------------
  /** The name of this spot, the card that belongs to it and, out in the streets, that card's title. */
  where() {
    const P = this.app.park, W = this.app.W, x = this.app.cam.position.x, z = this.app.cam.position.z; if (this.app.cam.position.y - W.terr(x, z) > 45) return ['Above North Oakland', null]; if (inPoly(x, z, W.park.lot)) { let b = null, d = 34; for (const p of P.places) { const e = p.top ? Math.min(Math.hypot(p.x - x, p.z - z), Math.hypot(p.top[0] - x, p.top[1] - z)) : Math.hypot(p.x - x, p.z - z); if (e < d) { d = e; b = p; } } return [b ? b.name : 'Idora Park', b && d < 17 ? b.id : null]; }
    let t = null, td = 17; for (const id in OUTSIDE) { const q = OUTSIDE[id].at, d = segDist(x, z, [q[0], q[1]], [q[2], q[3]]); if (d < td) { td = d; t = id; } } const T = t && OUTSIDE[t].t;
    let a = null, b = null; for (const id in STREETS) { const s = STREETS[id]; let d = 1e9; for (let i = 1; i < s.p.length; i++) d = Math.min(d, segDist(x, z, s.p[i - 1], s.p[i])); d -= s.w / 2 + 3; const q = { n: s.name, d, id }; if (a?.n === q.n) { if (d < a.d) a = q; } else if (!a || d < a.d) { b = a; a = q; } else if (!b || d < b.d) b = q; } if (!a || a.d > 26) return ['North Oakland', t, T]; if (/^\d+(st|nd|rd|th) Street/.test(a.n) && b && b.d < 14 && !/^\d/.test(b.n)) [a, b] = [b, a]; return [a.n + (b && b.d < 30 ? ' at ' + b.n : ''), t, T];
  }
  // ---- what can be done here -------------------------------------------------------------------
  offers() {
    const A = []; if (this.then) return A; const add = (key, label, sub, act) => A.push({ key, label, sub, act });
    if (this.mode === 'walk') {
      const d = this.door(); if (d) add('E', 'Step aboard', 'Fare 5¢', () => this.aboard(d.c, d.end > 0 ? (d.c.sp.L ? 3 : 0) : 0)); else { let b = null, bd = 7.5; for (const p of this.app.park.places) { if (!RIDES[p.id]) continue; const e = Math.min(Math.hypot(p.x - this.x, p.z - this.z), p.top ? Math.hypot(p.top[0] - this.x, p.top[1] - this.z) : 1e9); if (e < bd) { bd = e; b = p; } } if (b) add('E', b.id === 'rapids' ? 'Shoot the Rapids' : 'Ride ' + the(b.name), b.id === 'race' ? '10¢' : '5¢', () => this.board(b.id)); }
      const w = this.near; if (w?.[1]) add('R', 'About ' + (w[2] ? w[2].replace(/^The /, 'the ') : the(w[0])), null, () => this.tell('read', w[1]));
    } else if (this.mode === 'ride') { add('E', 'Get off', null, () => this.getOff()); add('V', this.out ? 'Back to your seat' : 'Watch from outside', null, () => this.view()); }
    else if (this.mode === 'car') { add('E', 'Take the controller', null, () => this.takeController()); add('V', 'Change places', null, () => this.view()); if (this.car.v < 1.3) add('X', 'Step off', null, () => this.stepOff()); }
    else if (this.mode === 'drive') { add('E', 'Hand back the controller', null, () => this.handBack()); add('V', this.out ? 'Back to the platform' : 'Watch from outside', null, () => this.view()); }
    return A;
  }
  view() { if (this.mode === 'ride' || this.mode === 'drive') { this.out = !this.out; this.yaw = this.out ? .7 : 0; this.pitch = this.out ? -.22 : 0; this.orb = this.mode === 'drive' ? 17 : this.ride?.id === 'balloon' ? 14 : 8; this.first = true; } else if (this.mode === 'car') { if (this.out) this.sit(0); else if (this.seatI === this.spots(this.car).length - 1) { this.out = true; this.yaw = .7; this.pitch = -.2; this.orb = 17; this.app.crowd.me = null; this.first = true; } else this.sit(this.seatI + 1); } else if (this.mode === 'walk' || this.mode === 'fly') this.toggleFly(); }
  look(dx, dy) { const s = this.zoom; this.yaw = wrap(this.yaw - dx * s); this.pitch = clamp(this.pitch - dy * s, this.out ? -1.35 : -1.45, this.out ? .25 : 1.45); }
  // ---- every frame -----------------------------------------------------------------------------
  input(dt) { const K = this.keys, h = (...n) => n.some(c => K.has(c)) ? 1 : 0; const r = h('ArrowLeft') - h('ArrowRight'), drive = this.mode === 'drive'; this.look(-r * dt * 1.7 * (drive ? .6 : 1) + this.turn[0] * dt * 2.2, this.turn[1] * dt * 1.5); let f = h('KeyW', 'ArrowUp') - h('KeyS', 'ArrowDown') - this.stick[1], s = h('KeyD') - h('KeyA') + this.stick[0]; const l = Math.hypot(f, s); if (l > 1) { f /= l; s /= l; } return [f, s, h('ShiftLeft', 'ShiftRight') || (this.runT && this.mode === 'walk') || l > 1.35 ? 1 : 0, h('KeyE', 'Space', 'PageUp') - h('KeyQ', 'KeyC', 'PageDown')]; }
  update(dt) {
    const { app } = this, cam = app.cam, [f, s, run, lift] = this.input(dt), T = app.transit; this.blackout(dt); app.crowd.solidMe = app.traffic.solidMe = this.mode === 'walk'; app.crowd.myV = this.mode === 'walk' ? [this.vx, this.vz] : null; T.me = this.mode === 'walk' ? [this.x, this.z] : null; T.rider = this.car && !this.out ? this.car : null; let fov = 60, near = .1; const a = cam.aspect; if (a < 1.25) fov = Math.min(78, 2 * Math.atan(Math.tan(.55) / a) * 180 / PI); if (a > 2.1) fov = 52;
    if (this.mode === 'walk') { this.walk(dt, f, s, run); fov += clamp(Math.hypot(this.vx, this.vz) - 3, 0, 4) * .8; }
    else if (this.mode === 'fly') { this.air(dt, f, s, run, lift); near = this.clear(); }
    else if (this.mode === 'ride') { const R = this.ride, u = this.hold.unit; if (R.id === 'race') { R.throttle = f > 0 ? 1 : f < 0 ? 0 : this.hold.auto ?? .55; } this.attach(dt, u.m, Player.eye(u.seats[this.hold.seat]), R.id === 'balloon' ? 0 : 1); near = this.out ? .3 : R.id === 'balloon' ? .15 : .05; fov += this.out ? 0 : 6; if (R.home && !this.then) this.getOff(); }
    else if (this.mode === 'car') { const c = this.car, S = this.spot, p = S.p; this.attach(dt, c.m, S.stand ? [p[0], p[1] + 1.62, p[2]] : [p[0], p[1] + .78, p[2]], 1); near = .05; if (c.s > this.span(c)[1] && !this.then) this.cut(() => this.turnBack()); }
    else if (this.mode === 'drive') { const c = this.car, p = c.stand[0]; this.attach(dt, c.m, [p[0], p[1] + 1.63, p[2] - .36], 1); near = .05; if (c.s > this.span(c)[1] && !this.then) this.cut(() => this.turnBack()); }
    if (this.mode === 'still') return; const F = fov * this.zoom; this.fov = this.first ? F : lerp(this.fov, F, k(dt, 9)); if (Math.abs(cam.fov - this.fov) > .01 || cam.near !== near) { cam.fov = this.fov; cam.near = near; cam.updateProjectionMatrix(); } this.first = false; if (!((this.tick = (this.tick || 0) + 1) % 12)) this.near = this.where();
  }
  walk(dt, f, s, run) {
    const { app } = this, N = app.nav, sp = run ? RUN : 2.5, pace = run ? 1.8 : .74, sn = Math.sin(this.yaw), cs = Math.cos(this.yaw), wx = (-sn * f + cs * s) * sp, wz = (-cs * f - sn * s) * sp, q = k(dt, 9); this.vx += (wx - this.vx) * q; this.vz += (wz - this.vz) * q; let v = Math.hypot(this.vx, this.vz); if (v < .02) v = this.vx = this.vz = 0; const n = Math.max(1, Math.ceil(v * dt / .16)), ox = this.x, oz = this.z;
    for (let i = 0; i < n; i++) { let [x, z] = N.push(this.x + this.vx * dt / n, this.z + this.vz * dt / n, .34, this.y); [x, z] = this.cars(x, z); x = clamp(x, EDGE[0], EDGE[2]); z = clamp(z, EDGE[1], EDGE[3]); const low = (a, b) => N.low(a, b, this.y); if (low(x, z) && !low(this.x, this.z)) { if (!low(x, this.z)) z = this.z; else { if (low(this.x, z)) z = this.z; x = this.x; } } this.x = x; this.z = z; const y = N.floor(x, z, this.y); if (y < this.y - .6) { this.fall = (this.fall || 0) + 9.8 * dt / n; this.y = Math.max(y, this.y - this.fall * dt / n); } else { this.fall = 0; this.y = y; } }
    this.edge = this.x <= EDGE[0] + .1 || this.x >= EDGE[2] - .1 || this.z <= EDGE[1] + .1 || this.z >= EDGE[3] - .1; const go = Math.hypot(this.x - ox, this.z - oz); this.step += go / pace; const g = Math.floor(this.step); if (g !== this.foot) { this.foot = g; if (go > .001) this.tell('foot', [g, run]); } this.eyeY = this.first || this.eyeY === undefined ? this.y : lerp(this.eyeY, this.y, k(dt, 12)); const b = this.calm ? 0 : clamp(go / (dt || 1) / 2.5) * .016 * (run ? 1.7 : 1); this.bob = lerp(this.bob, b, k(dt, 6)); const ph = this.step * PI;
    const C = app.cam; C.position.set(this.x + cs * Math.sin(ph) * this.bob * .5, this.eyeY + 1.66 - Math.abs(Math.sin(ph)) * this.bob, this.z - sn * Math.sin(ph) * this.bob * .5); this.E.set(this.pitch, this.yaw, 0); C.quaternion.setFromEuler(this.E);
  }
  /** A streetcar, a wagon and a horse are not things you walk through. */
  cars(x, z) {
    const off = (e, hw, z0, z1) => { const m = (z0 + z1) / 2, dx = x - e[12] - e[8] * m, dz = z - e[14] - e[10] * m, u = dx * e[0] + dz * e[2], v = dx * e[8] + dz * e[10], pu = hw - Math.abs(u), pv = (z1 - z0) / 2 - Math.abs(v); if (pu <= 0 || pv <= 0) return; const s = pu < pv ? Math.sign(u || 1) * pu : Math.sign(v || 1) * pv, i = pu < pv ? 0 : 8; x += e[i] * s; z += e[i + 2] * s; };
    for (const c of this.app.transit.cars) if (c.d < 24) off(c.m.elements, c.sp.hw + .42, -c.sp.L / 2 - .4, c.sp.L / 2 + .4);
    for (const v of this.app.traffic.list) if (v.vis && Math.abs(v.m.elements[12] - x) < 7 && Math.abs(v.m.elements[14] - z) < 7) off(v.m.elements, v.K.box[0] + .32, v.K.box[1] - .32, v.K.box[2] + .32);
    return [x, z];
  }
  air(dt, f, s, run, lift) { const g = this.app.W.terr(this.x, this.z), h = this.y - g, sp = clamp(4 + h * .55, 5, 70) * (run ? 2.6 : 1), cp = Math.cos(this.pitch), sn = Math.sin(this.yaw), cs = Math.cos(this.yaw), w = this.w.set((-sn * cp * f + cs * s) * sp, Math.sin(this.pitch) * f * sp + lift * sp * .7, (-cs * cp * f - sn * s) * sp); this.fly.lerp(w, k(dt, 3.2)); this.x = clamp(this.x + this.fly.x * dt, EDGE[0] - 300, EDGE[2] + 300); this.z = clamp(this.z + this.fly.z * dt, EDGE[1] - 300, EDGE[3] + 300); this.y = clamp(this.y + this.fly.y * dt, this.app.W.terr(this.x, this.z) + 1.2, 420); const C = this.app.cam; C.position.set(this.x, this.y, this.z); this.E.set(this.pitch, this.yaw, clamp(-(cs * this.fly.x - sn * this.fly.z) / sp * .05, -.05, .05) * (this.calm ? 0 : 1)); C.quaternion.setFromEuler(this.E); }
  /** How far ahead the picture may begin. High up nothing is near, and the farther it begins, the better thin layers on the ground, such as the paving of the tracks, are told apart. */
  clear() { const e = this.app.rides.balloon?.units[0]?.m.elements, d = e ? Math.hypot(this.x - e[12], this.y - e[13], this.z - e[14]) - 24 : 1e9; return clamp(Math.min(this.y - this.app.W.terr(this.x, this.z) - 32, d) * .5, .1, 60); }
  /** Sit in something that moves. tilt 0 keeps the horizon level. */
  attach(dt, m, eye, tilt) {
    const C = this.app.cam, v = this.v; if (this.out) { const e = m.elements, y = e[13] + 1.4, c = Math.cos(this.pitch), R = this.orb * this.zoom, a = this.mode === 'ride' ? this.yaw : this.yaw + Math.atan2(e[8], e[10]); v.set(e[12] + Math.sin(a) * c * R, y - Math.sin(this.pitch) * R, e[14] + Math.cos(a) * c * R); v.y = Math.max(v.y, this.app.W.terr(v.x, v.z) + .5); if (this.first) C.position.copy(v); else C.position.lerp(v, k(dt, 16)); C.up.set(0, 1, 0); C.lookAt(e[12], y, e[14]); this.x = e[12]; this.z = e[14]; this.y = e[13]; return; }
    v.set(...eye).applyMatrix4(m); this.q0.setFromRotationMatrix(m); if (!tilt) { this.E.setFromQuaternion(this.q0); this.E.x = this.E.z = 0; this.q0.setFromEuler(this.E); } if (this.first) this.Q.copy(this.q0); else this.Q.slerp(this.q0, k(dt, 22)); this.E.set(this.pitch, this.base + this.yaw, 0); C.position.copy(v); C.quaternion.copy(this.Q).multiply(this.q0.setFromEuler(this.E)); this.x = v.x; this.z = v.z; this.y = v.y;
  }
}
export const the = (n) => /^(The|Mlle|L\.A\.|Moving|Penny|Children|Shooting)/.test(n) ? n.replace(/^The /, 'the ') : 'the ' + n;
