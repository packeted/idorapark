// Passengers. People wait at the kerb, walk out when a car stops for them, pay the conductor and find a seat, and get
// off again further along. The same figures go round: whoever sits down joins the seated passengers that crowd.js looks
// after, and whoever stands up is taken from them. Nobody appears or vanishes within sight of the visitor.
import { Figures, Pose, seat, HIP } from './people.js';
import { RNG, clamp, lerp, KEEP } from './util.js';
import { atGate } from './grounds.js';
const PI = Math.PI, DOOR = 6.38, PF = .82, FL = .98;
const WAIT = 0, OUT = 1, UP = 2, AISLE = 3, RISE = 4, STAND = 5, DOWN = 6, KERB = 7, LEAVE = 8, GONE = 9, COME = 10, BACK = 11, ON_FOOT = [1, 1, 0, 0, 0, 0, 0, 1, 1, 0, 1, 1];
const STEPS = [[1.98, 0, DOOR], [1.24, .42, DOOR], [.62, PF, DOOR - .05]], PLATFORM = [[.62, PF, DOOR], [.12, PF, 6.02], [-.02, PF, 6.62], [.42, PF, 6.86]];
const NEAR = 130, along = (P, u) => { const n = P.length - 1, t = clamp(u) * n, i = Math.min(n - 1, Math.floor(t)), k = t - i; return P[i].map((v, j) => lerp(v, P[i + 1][j], k)); };
const turn = (f, R, k) => { f.r += Math.atan2(Math.sin(R - f.r), Math.cos(R - f.r)) * Math.min(1, k); };
/** Where on the ground the back step of a car stands when it is at each stop. */
export function doorsteps(T) { const out = []; for (const L of Object.values(T.lanes)) if (L.id !== 's55') for (const s of L.stops) { const q = L.tk.at(Math.max(0, s.s - DOOR), {}); out.push({ s, L, x: q.p[0], z: q.p[2], t: [...q.t] }); } return out; }
/** Where the cars' passengers cross the walk into the hall of the main gate, and the turnstiles they pass. */
const HALL = [atGate(10.7, -.5), atGate(9.18, -7)];
export class Fares {
  constructor(o) { Object.assign(this, o); this.r = RNG(5); this.list = []; this.stops = []; this.gone = []; this.road = []; this.taken = 0; this.tmp = new Float32Array(32); }
  build(mul = 1) {
    const { transit: T, crowd: C, W, trees, town, r } = this, N = C.nav, up = (x, z) => N.floor(x, z) - W.terr(x, z) > .05, gate = { telegraph: HALL, shattuck: [[-269.5, -197.2], [-262, -200]] };
    for (const { s, L, x, z, t } of doorsteps(T)) {
      const l = Math.hypot(t[0], t[2]) || 1, dx = t[0] / l, dz = t[2] / l, rx = -dz, rz = dx; let e = 2.6; while (e < 13 && !up(x + rx * e, z + rz * e)) e += .1; if (e >= 13) continue; // no sidewalk to wait on
      const at = (a, b) => [x + rx * (e + b) + dx * a, z + rz * (e + b) + dz * a], S = { s, at, e, dx, dz, rx, rz, x, z, spots: [], foot: [], due: r() * 6 }, posts = [...trees.list.map(t => [t.x, t.z, .85]), ...town.posts.map(p => [p[0], p[1], .55])].filter(p => Math.hypot(p[0] - x, p[1] - z) < 26);
      for (const k of [1, -1]) { let d = 0; while (d < 90) { const p = at(k * (d + 4), 1.7); if (!up(...p)) break; d += 4; } if (!S.run || d > S.run) { S.run = d; S.way = k; } }
      for (let a = -3.9; a < 3.1; a += .72) { const A = a + r.range(-.14, .14), b = r.range(.34, .62), p = at(A, b); if (up(...p) && !posts.some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < q[2])) S.spots.push({ p, f: null }); }
      const park = s.name === 'Idora Park', inner = park && Math.hypot(at(0, 0)[0] + 130, at(0, 0)[1] + 190) < 138; if (inner) S.gate = gate[L.id]; S.n = Math.min(S.spots.length, Math.max(1, Math.round((park ? 7 : r.pick([1, 2, 2, 3, 4])) * Math.min(1, .35 + mul * .65)))); s.fare = S; this.stops.push(S);
      while (S.spots.filter(q => q.f).length < S.n) this.settle(this.person(), S);
    }
  }
  person() { const C = this.crowd, k = C.who(.12), f = C.one(k, { q: this.r() * .92 }); f.sp = this.r.range(1.2, 1.45); f.ph = 0; f.m = GONE; if (k === 'woman' && this.r.chance(.14)) f.sun = 1; this.list.push(f); return f; }
  parasol(f, on) { f.a[30] = on ? 1 : 0; f.par = on ? 1 : 0; }
  /** Straight to a free place at the kerb: only ever done out of sight. */
  settle(f, S) { const q = S.spots.filter(q => !q.f); if (!q.length) return false; const g = this.r.pick(q); g.f = f; f.spot = g; f.S = S; f.m = WAIT; f.x = g.p[0]; f.z = g.p[1]; f.y = this.crowd.nav.floor(f.x, f.z); this.face(f); this.parasol(f, f.sun); Figures.stand(f); return true; }
  face(f) { const S = f.S, k = this.r.range(.25, 1), j = this.r.chance(.75) ? 1 : -.3; f.want = Math.atan2(-(-S.dx * k * j - S.rx * (1.15 - k)), -(-S.dz * k * j - S.rz * (1.15 - k))); f.r = f.want; }
  leaveSpot(f) { if (f.spot) { f.spot.f = null; f.spot = null; } }
  retire(f) { this.leaveSpot(f); f.m = GONE; f.on = false; f.S = null; f.c = null; this.gone.push(f); }
  /** The stop a car is standing at, if its doors are open to the public. */
  halted(c) { const T = this.transit, n = c.next; if (!n || c.v > .05 || Math.abs(n.s - c.s) > 9) return null; return (c === T.mine && T.drive) || c.hold > 0 ? n : null; }
  local(c, x, z) { const e = c.m.elements; return [e[0] * x + e[8] * z + e[12], e[2] * x + e[10] * z + e[14]]; }
  /** Walk toward a point; true on arrival. */
  walk(f, x, z, dt, v = f.sp, tol = .12) {
    const dx = x - f.x, dz = z - f.z, d = Math.hypot(dx, dz); if (d < tol) return true; let vx = dx / d, vz = dz / d; const me = this.eye; if (me && this.crowd.solidMe) { const mx = f.x - me[0], mz = f.z - me[1], q = Math.hypot(mx, mz) || 1; if (q < 1.25) { const w = (1.25 - q) * 2.6, s = Math.sign(mx * vz - mz * vx) || 1; vx += mx / q * w + vz * s * w * .7; vz += mz / q * w - vx * s * w * .7; } }
    // round the others at this stop, on the side that is nearer
    const foot = f.S?.foot || [], far = Math.min(.85, d * .9 + .3); for (const o of foot) { if (o === f) continue; const X = f.x - o.x, Z = f.z - o.z, e = Math.hypot(X, Z) || .01; if (e < far) { const w = (far - e) * 3.2, k = X * dz - Z * dx < 0 ? -.9 : .9; vx += (X - Z * k) / e * w; vz += (Z + X * k) / e * w; } }
    const l = Math.hypot(vx, vz) || 1, st = Math.min(d, v * dt * Math.min(1, l)); f.x += vx / l * st; f.z += vz / l * st;
    for (const o of foot) if (o !== f) { const X = f.x - o.x, Z = f.z - o.z, e = Math.hypot(X, Z) || .01, min = .2 * (f.s + o.s) + .01; if (e < min) { const c = Math.min(min - e, 1.3 * dt) / e; f.x += X * c; f.z += Z * c; } }
    turn(f, Math.atan2(-vx, -vz), dt * 6); f.ph += st * 3.7 / f.s; f.y += (this.crowd.nav.floor(f.x, f.z) - f.y) * Math.min(1, dt * 12); const sp = f.sp; f.sp = v; this.crowd.stride(f); f.sp = sp; Figures.stand(f); return false;
  }
  idle(f, t) { Pose.idle(f.a, t, f.sd); if (f.par) { f.a[17] = .35; f.a[19] = 1.75; f.a[21] = .02; } }
  /** Move inside a car along [x, y, z] points, facing the way of travel. */
  carry(f, p, ry) { f.lp = p; Figures.ride(f, f.c.m, p[0], p[1], p[2], ry); }
  toward(f, q, dt, v = 1.05) { const p = f.lp, dx = q[0] - p[0], dz = q[2] - p[2], d = Math.hypot(dx, dz); if (d < .05) { p[1] = q[1]; return true; } const st = Math.min(d, v * dt), k = st / d; p[0] += dx * k; p[1] += (q[1] - p[1]) * k; p[2] += dz * k; f.lr ??= 0; const R = Math.atan2(-dx, -dz); f.lr += Math.atan2(Math.sin(R - f.lr), Math.cos(R - f.lr)) * Math.min(1, dt * 7); f.ph += st * 3.7 / f.s; Pose.walk(f.a, f.ph, .75); this.carry(f, p, f.lr); return false; }
  sitting(f, k, t) { const s = f.st, a = f.a, A = this.tmp; Pose.idle(a, t, f.sd); if (!f.knee) seat(f, .475); Pose.sit(A, t, f.sd); Pose.knees(f, A); for (let i = 12; i < 24; i++) a[i] = lerp(a[i], A[i], k); const R = s[3] || 0; f.lr ??= 0; const ry = f.lr + Math.atan2(Math.sin(R - f.lr), Math.cos(R - f.lr)) * Math.min(1, k * 1.6); Figures.ride(f, f.c.m, lerp(Math.sign(s[0]) * .12, s[0], k), lerp(FL, s[1] + HIP - .92 * f.s, k), s[2], ry); }
  free(c) { const C = this.crowd, taken = new Set(); for (const f of C.carfolk) if (f.c === c && f.k !== undefined) taken.add(f.k); for (const f of this.list) if (f.c === c && f.k !== undefined) taken.add(f.k); if (C.me?.c === c && C.me.k !== undefined) taken.add(C.me.k); return c.seats.map((_, k) => k).filter(k => !taken.has(k)); }
  update(dt, t, cam, lv) {
    const { transit: T, crowd: C, r } = this, px = cam.position.x, pz = cam.position.z, ce = cam.matrixWorld.elements, seen = (x, z, near) => { const dx = x - px, dz = z - pz, d = Math.hypot(dx, dz); return d < near || (d < 75 && dx * -ce[8] + dz * -ce[10] > d * .25); }; this.eye = T.me; this.road.length = 0; const e = Math.min(.1, dt);
    for (const c of T.cars) {
      if (c.k !== 's') continue; const near = c.d < NEAR, n = c.next, S = n?.fare; c.q ||= {}; c.line ||= []; c.off ||= [];
      if (!near) { if (c.line.length || c.off.length || c.step) { for (const f of [...c.line]) { f.m = BACK; f.c = null; } for (const f of c.off) this.retire(f); c.line.length = c.off.length = 0; c.step = null; } c.at = null; c.wait = 0; continue; }
      // on the way in: some of the passengers get up and go to the back platform
      if (S && !c.skip && c.v > .3 && n.s - c.s < 46 && n.s > c.s && c.ask !== n) { c.ask = n; const load = C.carfolk.filter(f => f.c === c && f.k !== undefined), many = clamp(Math.round((n.name === 'Idora Park' ? r.range(1.5, 4.4) : r.range(-.4, 2.4)) * lv + (load.length > c.seats.length * .6 ? 2 : 0)), 0, 4); load.filter(f => f.on).map(f => [f, -f.st[2] + r() * 4]).sort((a, b) => a[1] - b[1]).slice(0, many).forEach(([f], i) => { C.carfolk.splice(C.carfolk.indexOf(f), 1); f.m = RISE; f.ph ||= 0; f.u = -i * .8; f.lr = f.st[3] || 0; f.sp ||= r.range(1.2, 1.45); f.S = S; this.list.push(f); c.off.push(f); }); }
      const here = this.halted(c); if (here && c.at !== here) { c.at = here; c.ext = 0; const F = here.fare; if (F) { const room = this.free(c); for (const g of F.spots) { const f = g.f; if (!f || f.m !== WAIT || !f.on || !room.length) continue; f.m = OUT; f.c = c; f.lag = r.range(.5, 1.6); f.k = room.splice(r.int(0, room.length - 1), 1)[0]; f.st = c.seats[f.k]; c.line.push(f); } c.line.sort((a, b) => Math.hypot(a.x - F.x, a.z - F.z) - Math.hypot(b.x - F.x, b.z - F.z)); } }
      if (!here && c.at && c.v > .25) { for (const f of c.line) { f.m = BACK; f.c = null; f.k = undefined; } c.line.length = 0; c.at = null; }
      c.wait = here ? c.line.length + (c.step ? 1 : 0) + c.off.length : 0; if (c.wait && c.hold > 0 && c.hold < .9 && c.ext < 14) { c.ext += dt; c.hold = .9; }
    }
    for (const S of this.stops) S.foot.length = 0; for (const f of this.list) if (f.on && f.S && ON_FOOT[f.m]) f.S.foot.push(f); C.kerb = this.stops.flatMap(S => S.foot);
    for (let i = this.list.length - 1; i >= 0; i--) {
      const f = this.list[i], c = f.c, S = f.S; if (f.m === GONE) { f.on = false; continue; } const dx = f.x - px, dz = f.z - pz, d2 = dx * dx + dz * dz; f.on = f.q < lv && d2 < 25600 && d2 >= C.room && !KEEP.out(f.x, f.z);
      switch (f.m) {
        case WAIT: if (d2 < 6400 && (f.id + C.tick) % 2 === 0) { this.idle(f, t); turn(f, f.want, dt * 4); Figures.stand(f); } break;
        case OUT: { if ((f.lag -= dt) > 0) { this.idle(f, t); break; } const q = c.line.indexOf(f), go = q === 0 && !c.step && !c.off.length, kerb = f.out || this.clear(S, f); if (!kerb) { this.idle(f, t); f.lag = .3; break; } if (!f.out) { f.out = 1; if (f.par) this.parasol(f, 0); } this.road.push([f.x, f.z]); const w = this.local(c, go ? STEPS[0][0] : 2.2 + .14 * (q % 2), go ? DOOR : DOOR - .95 - .68 * q); if (this.walk(f, w[0], w[1], e, f.sp)) { if (go) { c.line.shift(); c.step = f; f.m = UP; f.u = 0; f.out = 0; this.leaveSpot(f); f.y0 = 0; } else { this.idle(f, t); const D = this.local(c, .6, DOOR); turn(f, Math.atan2(-(D[0] - f.x), -(D[1] - f.z)), dt * 5); Figures.stand(f); } } break; }
        case UP: { f.u += dt / 1.35; f.ph += dt * 4.4; Pose.walk(f.a, f.ph, .9); this.carry(f, along(STEPS, f.u), PI / 2); if (f.u >= 1) { f.m = AISLE; f.pay = .8; f.lr = PI / 2; f.leg = 0; } break; }
        case AISLE: {
          if (f.pay > 0) { f.pay -= dt; Pose.idle(f.a, t, f.sd); f.a[17] = 1.05; f.a[19] = .55; f.a[21] = .02; this.carry(f, f.lp, PI / 2); if (f.pay <= 0) { c.step = null; if (c === T.rider || c === T.mine) { this.taken++; T.events.push({ t: 'fare', c }); } } break; }
          if (f.leg < 3) { const q = [[.05, PF, 6.02], [0, FL, 5.5], [0, FL, f.st[2]]][f.leg]; if (this.toward(f, q, e)) { f.leg++; f.u = 0; } break; }
          f.u += dt / .75; this.sitting(f, clamp(f.u), t); if (f.u >= 1) { f.m = undefined; f.S = null; this.list.splice(i, 1); C.carfolk.push(f); } break;
        }
        case RISE: { if (f.u < 1) { f.u += dt / .75; this.sitting(f, 1 - clamp(f.u), t); if (f.u >= 1) { f.lp = [Math.sign(f.st[0]) * .12, FL, f.st[2]]; f.leg = 0; f.lr = f.st[3] || 0; f.k = undefined; } break; } if (this.toward(f, f.leg ? [0, FL, 5.5] : [0, FL, f.st[2]], e, 1.25)) { if (f.leg++) f.m = STAND; } break; }
        case STAND: { const q = c.off.filter(o => o.m === STAND || o.m === DOWN).indexOf(f), p = PLATFORM[Math.min(q, 3)]; if (this.toward(f, p, e)) { Pose.idle(f.a, t, f.sd); f.a[16] = q ? .05 : 1.3; f.a[18] = q ? .18 : .7; turnLocal(f, -PI / 2, dt * 5); this.carry(f, f.lp, f.lr); if (q === 0 && !c.step && this.halted(c)) { f.m = DOWN; f.u = 0; c.step = f; } } break; }
        case DOWN: { f.u += dt / 1.2; f.ph += dt * 4.4; Pose.walk(f.a, f.ph, .9); const p = along(STEPS, 1 - f.u); this.carry(f, p, -PI / 2); if (f.u >= 1) { c.step = null; c.off.splice(c.off.indexOf(f), 1); const F = c.at?.fare || S; f.S = F; f.c = null; f.m = KERB; f.r = Math.atan2(-F.rx, -F.rz); f.y = this.crowd.nav.floor(f.x, f.z); f.aim = F.gate ? F.gate[0] : F.at(F.way * r.range(2.6, 4.2), r.range(1.3, 2.1)); f.leg = 0; f.for = 0; } break; }
        case KERB: this.road.push([f.x, f.z]); if (this.walk(f, ...f.aim, e, f.sp * 1.05, .3)) { f.m = LEAVE; if (f.sun) this.parasol(f, 1); f.goal = r.pick(C.goals); f.aim = S.gate ? S.gate[1] : S.at(S.way * Math.max(8, S.run - 3), 1.5 + r() * .6); } break;
        case LEAVE: { f.for += dt; let done = false; if (S.gate && f.leg) { const D = this.dir ||= [0, 0], k = C.nav.dir(f.goal.f, f.x, f.z, D); done = k >= 0 && k < 30; if (!done) this.walk(f, f.x + D[0] * 2, f.z + D[1] * 2, e); } else if (this.walk(f, ...f.aim, e)) { if (S.gate) f.leg = 1; else done = true; } if (S.gate) { const p = C.nav.push(f.x, f.z, .22, f.y); f.x = p[0]; f.z = p[1]; } if (done && d2 < 5000) this.idle(f, t); if ((done || f.for > 7) && !seen(f.x, f.z, 13)) this.retire(f); break; }
        case COME: if (d2 > 25600 || this.walk(f, ...f.spot.p, e)) { f.x = f.spot.p[0]; f.z = f.spot.p[1]; f.m = WAIT; } break;
        case BACK: this.road.push([f.x, f.z]); f.out = 0; if (!f.spot) { this.retire(f); break; } if (d2 > 25600 || this.walk(f, ...f.spot.p, e, 1.3)) { f.x = f.spot.p[0]; f.z = f.spot.p[1]; f.m = WAIT; if (f.sun) this.parasol(f, 1); } break;
      }
    }
    // more people walk up to a stop that has emptied, starting from beyond where the visitor can see
    for (const S of this.stops) { if ((S.due -= dt) > 0) continue; S.due = r.range(3, 8); let n = 0; for (const q of S.spots) if (q.f) n++; if (n >= S.n) continue; const d = Math.hypot(S.x - px, S.z - pz), f = this.gone.pop() || (this.list.length < 260 ? this.person() : null); if (!f) continue; if (d > 170) { this.settle(f, S); continue; } let ok = false; for (const k of [S.way, -S.way]) { const p = S.at(k * Math.min(S.run, 78) * (k === S.way ? 1 : .6), 1.7), D = Math.hypot(p[0] - px, p[1] - pz); if (S.run < 20 || seen(p[0], p[1], 34) && D < 75) continue; const g = S.spots.filter(q => !q.f); if (!g.length) break; f.spot = r.pick(g); f.spot.f = f; f.S = S; f.m = COME; f.x = p[0]; f.z = p[1]; f.y = C.nav.floor(p[0], p[1]); f.want = 0; this.face(f); this.parasol(f, f.sun); ok = true; break; } if (!ok) this.gone.push(f); }
    C.road = this.road;
  }
  /** Look before stepping off the kerb: nothing on wheels about to pass between here and the car. */
  clear(S, f) { for (const v of this.traffic.list) { if (!v.lane || v.v < .3) continue; const e = v.m.elements, x = e[12] - S.x, z = e[14] - S.z; if (Math.abs(x) > 14 || Math.abs(z) > 14) continue; const a = x * S.dx + z * S.dz, b = x * S.rx + z * S.rz, w = -(e[8] * S.dx + e[10] * S.dz) * v.v; if (b > 1.8 && b < S.e + .5 && a + w * 2.6 > -7 && a < 5) return false; } return true; }
}
function turnLocal(f, R, k) { f.lr += Math.atan2(Math.sin(R - f.lr), Math.cos(R - f.lr)) * Math.min(1, k); }
