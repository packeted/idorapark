// What people look at. Whoever stands before a ride follows one of its cars with the head until it is gone, then picks up the next one; when something happens they point, wave, clap or
// put a hand to the mouth, each after a moment of their own. When the juggler begins, those before the sideshow turn to him; when fire comes out of the mountain, or a man goes up on a balloon,
// everybody turns round.
import { Figures } from './people.js';
import { reach } from './games.js';
import { clamp, lerp, smooth, TAU } from './util.js';
const PI = Math.PI, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
/** Which sight belongs to the crowds of crowd.js, in their order, and to the goals of those who walk about. */
export const VIEWS = ['slide', 'sideshow', 'slide', null, 'monkeys', 'fig8', 'bears', 'swing', 'mgr', 'rapids', 'rapids', 'tickler', null, 'amph', 'marzella', 'juggler'];
const GOAL = { band: 'amph', amph: 'amph', swings: null };

export class Gaze {
  constructor(app) {
    this.app = app; this.F = 0; this.sky = null; this.hot = 0; const { rides, animals, crowd, games } = app, m = (q, e, up) => { q[0] = e[12]; q[1] = e[13] + up; q[2] = e[14]; }, units = (R, up = .9, ok = null) => (p) => { let n = 0; for (const u of R.units) if (!ok || ok(u)) m(p[n] ||= [0, 0, 0], u.m.elements, up), n++; return n; }, cars = (R) => (p) => { let n = 0; for (const T of R.tr) m(p[n] ||= [0, 0, 0], T.cars[0].m.elements, 1), n++; return n; }, folk = (l, up) => (p) => { let n = 0; for (const f of l()) if (f.on !== false) { const q = p[n++] ||= [0, 0, 0]; q[0] = f.x; q[1] = f.y + up * (f.s || 1); q[2] = f.z; } return n; };
    let act; const pit = animals.bears.list.map(b => b.f), S = this.S = { slide: { get: units(rides.slide, .7, u => u.wait <= .8) }, fig8: { get: cars(rides.fig8) }, scenic: { get: cars(rides.scenic) }, rapids: { get: cars(rides.rapids) }, swing: { get: units(rides.swing, .6) }, flying: { get: units(rides.flying, .6) }, mgr: { get: units(rides.mgr, 1.5) }, tickler: { get: units(rides.tickler, .8) }, race: { get: units(rides.race, .8) }, balloon: { get: units(rides.balloon, 3) }, schooner: { get: units(rides.schooner, 2) }, bears: { get: folk(() => pit, .9) }, monkeys: { get: (p) => { let n = 0; for (const q of animals.monkeys.list) { const o = p[n++] ||= [0, 0, 0]; o[0] = q.x; o[1] = q.y + .3; o[2] = q.z; } return n; } }, marzella: { get: (p) => animals.sights(p) }, amph: { get: (p) => { const T = crowd.show?.troupe; let n = T ? folk(() => T.all.filter(o => o.mode).map(o => o.f), 1.5)(p) : 0; if (!n) { const l = crowd.band.find(f => f.ins === 'baton'); if (l) { p[0] ||= [0, 0, 0]; p[0][0] = l.x; p[0][1] = l.y + 1.5; p[0][2] = l.z; n = 1; } } return n; } }, sideshow: { get: act = (p) => { const A = app.act, on = A?.on, f = on ? A.f : crowd.staff.find(q => q.talk); if (!f) return 0; const q = p[0] ||= [0, 0, 0]; q[0] = f.x; q[1] = f.y + (on ? 1.75 + (A.high || 0) * .6 : 1.5); q[2] = f.z; return 1; } }, juggler: { get: (p) => act(p) }, ascent: { get: (p) => app.ascent?.seen(p) || 0 } }; for (const k in S) Object.assign(S[k], { p: [], n: 0, F: -1, stir: 0 });
    for (const f of crowd.watch) f.r1 = f.r; this.by = {}; for (const f of crowd.watch) if (f.sub) (this.by[f.sub] ||= []).push(f);
  }
  of(id) { const q = this.S[id]; if (!q) return null; if (q.F !== this.F) { q.F = this.F; q.n = q.get(q.p); } return q; }
  /** Something happened at one of the sights: so many of those who watch it answer, in one of these ways. */
  react(id, share, ways, sec = 1.6) { const l = this.by[id], t = this.t; if (l) for (const f of l) if (f.on && !f.act && !f.to && !f.par && !(f.has && !f.has.toy) && Math.random() < share) this.does(f, ways[Math.random() * ways.length | 0], t + .15 + Math.random() * .9, sec * (.7 + .7 * Math.random())); }
  does(f, k, t, l) { f.act = { k, t, l }; }
  /** Once a frame, before the crowd moves. */
  update(dt, t) { this.t = t; this.F++; const v = this.app.volcano, A = this.app.ascent, s = this.src = v?.sight ? v : A?.sight ? A : null; this.sky = s ? s.sight : null; this.hot = s ? s.fl : 0; if (v?.cheer && s !== v) v.cheer = 0; if (v?.cheer) { for (const f of this.app.crowd.watch) if (f.on && !f.to && !f.par && Math.hypot(f.x - v.C[0], f.z - v.C[2]) < 120 && f.sd % 1 < .8) this.does(f, f.sd % 3 < 2.2 ? 'clap' : 'up', t + Math.random() * .8, 3.5 + 3 * Math.random()); v.cheer = 0; } }
  /** What this person looks up at: the mountain wherever they are; the balloon all the time from the field, elsewhere when it goes up and when he cuts himself loose. */
  above(f) { const s = this.src; return s && (!s.holds || s.holds(f)) ? this.sky : null; }
  /** Should this stroller stop and look at the sky? */
  stops(f) { const s = this.src; if (!s || f.sd % 1 > .82) return null; if (s.halts !== undefined) return s.halts && Math.hypot(f.x - s.foot[0], f.z - s.foot[1]) < s.wide ? s.foot : null; return Math.abs(f.x - s.C[0]) < 130 && Math.hypot(f.x - s.C[0], f.z - s.C[2]) < 170 ? this.at2 ||= [s.C[0], s.C[2]] : null; }
  /** Head, and if need be the whole person f, toward what there is to see. e: seconds since the last time; id: the sight before which f stands; still: seated, or walking. */
  turn(f, t, e, id, still = false) {
    if (f.to || f.env > .02 || f.busy) { f.gy = undefined; return; } const a = f.a, sky = this.above(f), round = !sky && this.app.act?.on && (id === 'sideshow' || id === 'juggler'); let p = null, keen = 0; if (round) { p = this.of(id).p[0]; keen = 1; } else if (sky && !f.talk) { p = sky; keen = .75 + this.hot; } else if (id) { const S = this.of(id in GOAL ? GOAL[id] : id); if (S && S.n) { let k = f.eye ?? -1; const off = (q) => Math.abs(wrap(Math.atan2(f.x - q[0], f.z - q[2]) - (f.r1 ?? f.r))), far = (q) => (q[0] - f.x) ** 2 + (q[2] - f.z) ** 2; if (k < 0 || k >= S.n || off(S.p[k]) > 1.25 || far(S.p[k]) > 3600 || (f.lag2 = (f.lag2 ?? f.sd) - e) < 0) { let b = 1.25; k = -1; f.lag2 = 4 + (f.sd * 7.7) % 5; for (let i = 0; i < S.n; i++) { const d = far(S.p[i]); if (d > 3600) continue; const v = off(S.p[i]) + Math.sqrt(d) * .02 + ((i * 7.13 + f.sd * 3 + (t * .1 | 0)) % 1) * .4; if (v < b && off(S.p[i]) < 1.2) { b = v; k = i; } } f.eye = k; } if (k >= 0) { p = S.p[k]; keen = S.stir; } } }
    const y0 = a[23], on = p && (keen > (f.sd * 3.7) % 1 || Math.sin(t * .21 + f.sd * 7) > -.45); let y = y0, u = 0; if (on) { const h = Math.atan2(f.x - p[0], f.z - p[2]); y = wrap(h - f.r); u = -Math.atan2(p[1] - f.y - 1.56 * f.s, Math.hypot(p[0] - f.x, p[2] - f.z) + .1); if ((sky || round) && !still && f.r1 !== undefined && Math.abs(y) > .5) { f.r += clamp(y, -1.6, 1.6) * Math.min(1, e * 1.5); f.spun = 1; Figures.stand(f); } if (Math.abs(y) > 1.45) { y = y0; u = 0; } else y = clamp(y, -1.2, 1.2) + y0 * .12; }
    if (f.spun && !sky && !round) { const d = wrap(f.r1 - f.r); f.r += d * Math.min(1, e * 1.1); if (Math.abs(d) < .02) f.spun = 0; Figures.stand(f); } const k = Math.min(1, e * (on ? 6 : 3)); f.gy = (f.gy ?? y0) + (y - (f.gy ?? y0)) * k; f.gp = (f.gp ?? 0) + (clamp(u, -.85, .5) - (f.gp ?? 0)) * k; a[23] = f.gy; a[31] = f.gp;
    if (on && !f.act && !f.par && !f.err && Math.random() < e * (sky ? .02 + .10 * this.hot : .012)) this.does(f, sky ? (Math.random() < .55 ? 'point' : 'mouth') : u < -.2 && this.app.hour < 18 ? 'shade' : Math.random() < .5 ? 'point' : 'wave', t, 1.4 + 1.4 * Math.random()); if (f.act) this.act(f, t);
  }
  act(f, t) {
    const A = f.act, u = t - A.t, a = f.a; if (u < 0) return; const kid = f.kind.name === 'boy' || f.kind.name === 'girl'; if (u > A.l) { f.act = null; if (f.y1 !== undefined) { f.y = f.y1; f.y1 = undefined; Figures.stand(f); } return; } const w = smooth(0, .28, u) * (1 - smooth(A.l - .35, A.l, u)), to = (i, v) => { a[i] = lerp(a[i], v, w); };
    if (A.k === 'clap') { const c = Math.sin(t * (19 + f.sd % 6) + f.sd * 9); to(16, .66); to(17, .66); to(18, 1.44 - .23 * c); to(19, 1.44 - .23 * c); to(20, -.03); to(21, -.03); }
    else if (A.k === 'wave') { const c = Math.sin(t * 9 + f.sd); to(17, 2.75); to(19, .30 + .22 * c); to(21, .16 + .20 * c); }
    else if (A.k === 'up') { const c = Math.sin(t * 7 + f.sd) * .1; to(16, 2.7 + c); to(17, 2.65 - c); to(18, .25); to(19, .25); to(20, .25); to(21, .25); }
    else if (A.k === 'point') { to(17, PI / 2 - .08 - (f.gp || 0)); to(19, .06); to(21, clamp(-(f.gy || 0), -.30, .9)); }
    else if (A.k === 'throw') { const q = clamp((u - .32) / .20); to(17, u < .32 ? lerp(.5, 2.9, u / .32) : lerp(2.9, .9, q)); to(19, lerp(1.25, .25, q)); a[22] += w * lerp(-.08, .14, q); }
    else if (A.k === 'shade') { reach(f, 1, [.07, 1.655, -.155], w); a[22] -= .03 * w; }
    else if (A.k === 'mouth') { reach(f, 1, [.02, 1.485, -.165], w); if (f.sd % 2 < 1) reach(f, -1, [-.03, 1.485, -.165], w); }
    else if (A.k === 'laugh') { a[22] += w * (.12 + .05 * Math.sin(t * 13 + f.sd)); a[31] += w * .1; if (f.sd % 2 < 1) reach(f, 1, [.02, 1.485, -.165], w); }
    if (kid && f.r1 !== undefined && (A.k === 'wave' || A.k === 'up' || A.k === 'clap')) { f.y1 ??= f.y; f.y = f.y1 + .11 * w * Math.abs(Math.sin(t * 6.5 + f.sd)); Figures.stand(f); }
  }
}
