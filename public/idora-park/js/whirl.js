// The company on the Social Whirl: eleven people who talk before it starts, shout while it turns, slide off one after the other, watch
// the last of them from the padding and walk back to the middle for another round, while a mother on the bench can hardly look.
// They run the ride as well: the attendant lets them finish what they are saying. What they say is in lines.js, talk.js speaks it.
import * as THREE from './three.js';
import { L } from './mat.js';
import { Geo } from './geo.js';
import { frameM, fleet } from './rides1.js';
import { Figures, dress, Pose, seat, HIP } from './people.js';
import { reach } from './games.js';
import { WHIRL, CRIES } from './lines.js';
import { RNG, clamp, lerp, smooth, TAU } from './util.js';
const PI = Math.PI, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), ease = (k) => smooth(0, 1, k), KEYS = Object.keys(CRIES), NIL = new THREE.Matrix4().makeScale(0, 0, 0);
/** Metres from the middle: the two rings people sit in, the edge of the disc, the foot of the padding, and how far the feet are in front of somebody about to sit down. */
const IN = .86, OUT = 2.02, EDGE = 3.27, PAD = 4.38, STEP = .36;
/** Seconds the ride turns, how quickly it gains and loses speed, and its best, in radians a second. */
const RUN = 33, GAIN = .085, LOSE = .5, BEST = 1.75;
/** Who they are: kind, size, coat, skirt or trousers, trim, hat, ring, place on it, and whose side they come to rest at. */
const COMPANY = {
  J: ['man', 1.01, 0x202840, 0x202840, 0x1b2236, 2, OUT, PI / 2 - .45], M: ['woman', .94, 0xdfe6ea, 0x6a3a3a, 0x8a3a34, 1, OUT, PI / 2 + .15, 'J'], F: ['woman', .91, 0xf0dcd8, 0x34302e, 0x2a4a3a, 1, OUT, PI / 2 + .45, 'M'],
  W: ['man', 1.03, 0x6a6254, 0x6a6254, 0x24344e, 1, IN, -.34], G: ['woman', .93, 0xf2ecde, 0x2c3444, 0x5a2a4a, 1, IN, .34, 'W'], P: ['man', .98, 0x2c2a2a, 0x2c2a2a, 0x1c1a1c, 0, IN, PI + .32], D: ['girl', .58, 0xc88a88, 0xc88a88, 0xf4f0e6, 2, IN, PI - .32, 'P'],
  E: ['boy', .80, 0x3a3230, 0x4a4442, 0x3a3230, 2, OUT, -PI / 2 - .60], S: ['boy', .70, 0xe8e0d0, 0x5a5448, 0x23262e, 2, OUT, -PI / 2 - .30, 'E'], R: ['girl', .77, 0x9ab0c0, 0x9ab0c0, 0xf4f0e6, 2, OUT, -PI / 2 + .30], L: ['girl', .73, 0xf4efe6, 0xf4efe6, 0x9a2a2a, 2, OUT, -PI / 2 + .60, 'R'],
};
/** The rounds: what is said before, who is left at the end (nobody: the floor wins), what is said against the padding and when it has stopped, and in which order the outer ring goes. */
const ROUNDS = [
  { before: 'gale', last: 'G', rim: 'rail', after: 'still', go: 'JMFESRL' }, { before: 'middle', last: 'P', rim: 'moved', after: 'trees', go: 'ESRLJMF' }, { before: 'gum', last: 'D', rim: 'science', after: 'button', go: 'ESJMFRL' },
  { before: 'skirts', last: 'W', rim: 'hat', after: 'flour', go: 'RLJMFES' }, { before: 'hand', last: '', rim: 'red', after: 'legs', go: 'JMFRLES' }, { before: 'chain', last: 'G', rim: 'wave', after: 'first', go: 'RLESJMF' },
];
/** What each of them shouts on letting go, and what is shouted while the ride gathers speed: one from each row, in turn. */
const OFF = { J: 'over', M: 'catch', F: 'again', W: 'hat', G: 'walter', P: 'below', D: 'fly', E: 'solong', S: 'come', R: 'there', L: 'wait' }, BUILD = [[.16, ['here', 'going', 'steady', 'my']], [.40, ['dare', 'who', 'faster', 'brake']], [.66, ['tight', 'hands', 'fast', 'whoa']], [.94, ['slip', 'faster', 'who']]];
const CHEER = { G: ['her', 'grace', 'hang'], P: ['him', 'papa', 'letgo'], D: ['her', 'hang'], W: ['him', 'letgo', 'hang'] }, WON = { G: 'mine', P: 'weight', D: 'won', W: 'told' }, PRIZE = { G: 'lady', P: 'man', D: 'girl', W: 'man' };
/** Attitudes on the floor: how far each foot is out and up, the lean, both arms (shoulder, elbow, away from the side), and how firmly each hand is on the floor. */
const REST = [.88, .87, 0, 0, -.30, -.3, .2, .2, -.3, .2, .2, 1, 1], KNEE = [.88, .46, 0, 0, -.30, -.3, .2, .2, -.3, .2, .2, 1, 1], HOLD = [.80, .74, 0, 0, -.42, -.3, .2, .2, -.3, .2, .2, 1, 1], FLY = [.76, .62, .20, .32, -.46, 2.2, .4, .7, 2.3, .3, .6, 0, 0], BUMP = [.52, .46, .05, .02, .10, .9, .7, .25, .9, .7, .25, 0, 0], TURN = [.42, .38, 0, 0, -.22, -.3, .2, .2, -.3, .2, .2, 1, 1],
  LEAN = [[.86, .85, 0, 0, -.13, .40, .78, .02, .38, .82, .02, 0, 0], [.86, .45, 0, 0, -.13, .40, .78, .02, .92, .42, .02, 0, 0], [.50, .84, 0, 0, -.10, .86, .45, .02, -.2, .2, .2, 0, 1]], JOY = [.84, .60, 0, 0, -.12, 2.7, .25, .35, 2.75, .25, .35, 0, 0];
const TH = .43, SH = .49;
/** The net people find their way on. */
const NET = (() => { const rings = 9, spokes = 32, r0 = 1.18, dr = .37, n = rings * spokes, x = new Float32Array(n), z = new Float32Array(n); for (let k = 0; k < n; k++) { const r = r0 + Math.floor(k / spokes) * dr, a = k % spokes / spokes * TAU; x[k] = Math.cos(a) * r; z[k] = -Math.sin(a) * r; } return { rings, spokes, x, z, cost: new Float32Array(n) }; })();
/** Hip and knee for a foot that is x in front of the hip and y below it, in the figure's own metres. */
const leg = (x, y) => { const d = clamp(Math.hypot(x, y), .12, .9195); return [Math.atan2(x, y) + Math.acos(clamp((TH * TH + d * d - SH * SH) / (2 * TH * d), -1, 1)), PI - Math.acos(clamp((TH * TH + SH * SH - d * d) / (2 * TH * SH), -1, 1))]; };
/** A figure's own frame. */
const into = (f, x, y, z) => { const c = Math.cos(f.r) / f.s, n = Math.sin(f.r) / f.s, X = x - f.x, Z = z - f.z; return [c * X - n * Z, (y - f.y) / f.s, n * X + c * Z]; };

export class Company {
  /** o: P (the park), ride, crowd, figs, games */
  constructor(o) { Object.assign(this, o); this.r = RNG(1908); this.q = {}; this.all = []; this.cries = []; this.later = []; this.turn = {}; this.t = 0; this.last = -9; this.round = 0; this.near = false; this.want = this.saying = null; this.rides = 0; this.said = {}; const { x, y, z } = this.ride; this.x = x; this.y = y; this.z = z; }
  build() {
    // the crowd has drawn lots for this ride's seats; these eleven take them
    const { crowd, figs, r } = this, gone = new Set(crowd.riders.filter(f => f.R === this.ride)); crowd.riders = crowd.riders.filter(f => !gone.has(f)); figs.list = figs.list.filter(f => !gone.has(f));
    const add = (kind, o) => { const f = figs.add(kind, {}); dress(f, kind, r); f.sd = r() * 10; f.q = 0; f.a[30] = 0; f.on = false; return Object.assign(f, o); };
    for (const id in COMPANY) { const [kind, s, coat, low, trim, hat, R, at, mate] = COMPANY[id], f = add(kind, { s }); f.a[24] = coat; f.a[25] = low; f.a[26] = trim; f.a[29] = hat; this.member(id, f, R, at, mate); } this.q.D.f.a[28] = this.q.P.f.a[28]; this.q.D.f.a[27] = this.q.P.f.a[27];
    // the visitor's place, between the sailor and Mae, and a body that nobody sees
    this.guest = this.member('Y', { a: new Float32Array(32), s: 1, sd: 3, kind: { name: 'man' }, on: false }, OUT, PI / 2 - .15); this.all.pop();
    // their mother, on a bench where nobody sits
    { const free = this.P.seats.filter(s => s.kind === 'bench' && Math.hypot(s.x - this.x, s.z - this.z) < 8.6 && !crowd.sitters.some(f => Math.hypot(f.x - s.x, f.z - s.z) < .5)), s = free.sort((a, b) => b.z - a.z)[0]; if (s) { const f = this.ma = add('woman', { s: .95 }); f.a[24] = 0x3a3040; f.a[25] = 0x26262c; f.a[29] = 0; f.x = s.x - Math.sin(s.ry) * .08; f.z = s.z - Math.cos(s.ry) * .08; f.y = s.y + s.dy + HIP - .92 * f.s; f.r = s.ry + PI; seat(f, s.dy); this.q.N = { id: 'N', f, hide: 0 }; } } this.q.B = { id: 'B', f: crowd.staff.find(f => f.post === 'whirl') };
    // Walter's straw hat, for when it is not on his head
    { const g = new Geo(1024); g.push().scale(.92, 1, 1.12); g.mat(L.RATTAN, 0xffeec0, 120).lathe([[0, 0], [.158, .002], [.158, .010], [.094, .010], [.094, .078], [0, .080]], 22, true); g.mat(L.RATTAN, 0xd8c08a, 90).lathe([[.158, .001], [0, 0]], 22); g.mat(L.CLOTH, COMPANY.W[4]).lathe([[.0955, .012], [.0955, .042]], 22, true); g.pop(); const m = fleet(this.P, g, 1, 'boater'); m.setMatrixAt(0, NIL); this.hat = { m, st: 'on', p: [0, 0, 0], v: [0, 0, 0], a: 0, w: 0, tip: 0 }; }
    Object.assign(this.ride, { co: this, update() {}, board: () => this.board(), leave: () => this.leave() }); this.settle(); return this;
  }
  member(id, f, R, at, mate) { const q = this.q[id] = { id, f, R, at, mate, st: 'sit', A: 0, a: 0, r: R, turn: 0, tw: 0, om: 0, vr: 0, end: 0, t: 0, yp: .10, n: REST.slice(), hy: 0, hp: 0, mirth: 0, clap: 0, v: 0, ph: 0, lim: 9, hold: 0, goal: 0, go: 1e9, wait: 0, stop: PAD - .90 * f.s, back: PAD - .165 * f.s, up: 0, look: null, way: null }; this.all.push(q); return q; }
  /** Height of the floor this far from the middle. */
  top(r) { return this.y + (r < .5 ? .44 : r < 1.6 ? lerp(.44, .30, (r - .5) / 1.1) : r < EDGE ? lerp(.30, .178, (r - 1.6) / 1.65) : r < 4.42 ? lerp(.155, .10, (r - EDGE) / 1.15) : .06); }
  /** Where somebody belongs when the whole company is turned by t, mirrored by m, with the pairs of a ring changed about. */
  place(q, t, m, a, b) { let g = q.at; if (q.R === IN) { if (a) g += PI; } else if (b) g += 'ES'.includes(q.id) ? .9 : 'RL'.includes(q.id) ? -.9 : 0; return t + m * g; }
  /** Everybody in place at once, ready to go. */
  settle(guest) { const { ride } = this; for (const q of this.crew = guest ? [...this.all, this.guest] : this.all) { q.st = 'sit'; q.a = this.place(q, 0, 1); q.A = ride.th + q.a; q.r = q.R; q.turn = q.up = q.t = q.mirth = q.clap = 0; q.go = 1e9; q.yp = .10; q.n = (q.f.sd % 3 < 1.5 && q.f.kind.name !== 'woman' && q.f.kind.name !== 'girl' ? KNEE : REST).slice(); q.rest = q.n.slice(); } this.guest.f.on = false; if (this.hat.st !== 'on') this.hatOn(); this.phase('load'); this.stage = 2; ride.w = 0; }
  phase(p) { this.ride.phase = p; this.pt = 0; this.stage = 0; this.asked = 0; }
  get plan() { return ROUNDS[this.round % ROUNDS.length]; }

  // ---- the visitor ------------------------------------------------------------------------------------
  /** Take the place that is kept free. The company sits down at once: the picture is dark while this happens. */
  board() { const R = this.ride, u = R.units[R.pick]; if (this.plan.used) this.round++; this.mine = true; R.mine = true; R.home = false; this.rides++; this.settle(true); this.pt = -1.2; this.want = this.saying = null; this.later.length = 0; const q = this.guest; this.act(q, 0); this.show(q, 0); return { unit: u, seat: 0, get speed() { return (q.st === 'sit' ? R.w : q.om) * q.r; } }; }
  /** The visitor gets off, perhaps before it is over. The others carry on. */
  leave() { this.mine = this.ride.mine = this.ride.home = false; this.crew = this.all; if (this.ride.phase === 'load' && this.stage === 0) this.arrange(); }

  // ---- what is said -----------------------------------------------------------------------------------
  /** Shout something in so many seconds; must: even if somebody has only just shouted. */
  cry(k, s = 0, must = 0) { this.later.push([this.t + s, k, must]); }
  /** The next of several, so that it isn't always the same. */
  next(name, l) { const i = this.turn[name] = (this.turn[name] ?? -1) + 1; return l[i % l.length]; }
  /** Somebody has something to say. talk.js takes it up if a visitor is near enough to hear. */
  ask(id, me) { const l = WHIRL[id], who = {}; for (const s of l) who[s[0]] = this.q[s[0]].f; if (!this.near || Object.values(who).some(f => !f.on)) return; this.want = { k: 'ride', id: 'whirl-' + id, l, who, me, m: Object.values(who), at: -1e3, till: this.t + 5, done: () => { this.saying = null; } }; }
  /** Handed to talk.js, which calls done() when they have finished. */
  take() { const w = this.saying = this.want; this.want = null; this.said[w.id] = (this.said[w.id] || 0) + 1; return w; }
  get busy() { return !!(this.want || this.saying); }
  speaks(q) { return !!((this.want || this.saying)?.m.includes(q.f)); }
  /** Can somebody whose ears are here hear them? */
  hears(p) { return Math.hypot(p.x - this.x, p.z - this.z) < 10.5 && Math.abs(p.y - this.y - 1.6) < 4; }
  noise(k, q, v = 1, rate = 1) { this.games.say(k, [q.f.x, this.top(q.r) + .3, q.f.z], v, rate); }

  // ---- the ride --------------------------------------------------------------------------------------
  /** Called once a frame. dt may be long: it is taken in small steps. */
  update(dt, t, cam, hour, lv) {
    const e = cam.matrixWorld.elements, X = e[12], Z = e[14], d = Math.hypot(X - this.x, Z - this.z), open = lv > .10, room = this.crowd.room; if (open !== this.open) { this.open = open; this.settle(this.mine); if (!open) this.ride.w = 0; } for (const q of Object.values(this.q)) if (q.id !== 'B' && q.id !== 'Y') q.f.on = open && !(room && (q.f.x - X) ** 2 + (q.f.z - Z) ** 2 < room);
    if (!open && !this.mine) { this.want = null; this.cries.length = 0; return; } if (!this.mine && (d > 75 || Math.abs(e[13] - this.y) > 40)) { this.near = false; this.want = null; return; }
    const n = Math.max(1, Math.ceil(dt / .034)); for (let i = 0; i < n; i++) this.step(dt / n); if (dt || !this.shown) { this.shown = 1; for (const q of this.crew) this.show(q, dt); this.mother(dt); this.boater(dt); this.disc(); }
  }
  step(dt) {
    const R = this.ride, { last, before, rim, after } = this.plan, mine = this.mine; this.t += dt; this.pt += dt; if (this.want && (!this.near || this.t > this.want.till)) this.want = null; if (this.saying && this.t > this.want?.till + 30) this.saying = null;
    if (R.phase === 'load') {
      // it has stopped: a word or two, then they get up one by one, walk back and sit down
      if (this.stage === 0) { if (!this.asked && this.pt > 2.7) { this.asked = 1; if (mine) this.ask(this.next('sea', ['sea', 'trunk']), 1); else this.ask(after); } if (mine) { if (this.pt > 3.2 && !this.busy && this.pt > 4.6 || this.pt > 11) R.home = true; } else if (this.crew.every(q => q.st === 'sit')) { this.stage = 1; this.pt = 0; this.asked = 0; this.round++; } }
      // everybody sits: they talk, the attendant looks round, and off it goes
      else if (this.stage < 3) { if (!this.asked && this.pt > .7) { this.asked = 1; this.plan.used = 1; if (mine) this.ask(this.rides === 1 ? 'me1' : this.next('me', ['me2', 'me3']), 1); else this.ask(before); } if (this.asked && !this.busy && this.pt > (this.near ? 2.6 : 2) || this.pt > 24) { this.stage = 3; this.pt = 0; this.cry('set', .1, 1); } }
      else if (this.pt > 1.7) { this.phase('run'); let i = 0; for (const id of this.plan.go) { this.q[id].lim = 1.02 + .045 * i++ + this.r() * .06; this.q[id].hold = 0; } for (const [id, l] of [['P', 1.42], ['D', 1.44], ['W', 1.50], ['G', 1.52], ['Y', 1.22]]) { this.q[id].lim = l + this.r() * .05; this.q[id].hold = 0; } this.b = 0; this.over = 0; }
    } else if (R.phase === 'run') {
      R.w = Math.min(BEST, R.w + GAIN * dt); if (this.b < BUILD.length && R.w > BUILD[this.b][0]) { const k = this.next('b' + this.b, BUILD[this.b][1]); if (k !== 'slip' || last !== 'L') this.cry(k); if (k === 'dare') this.cry('got', 1.5, 1); if (k === 'hands') this.q.S.air = 1.6; this.b++; }
      for (const q of this.crew) if (q.st === 'sit' && q.id !== last && R.w > q.lim) this.slip(q, dt);
      const on = this.crew.filter(q => q.st === 'sit' || q.st === 'slip'), left = on.length - (last ? 1 : 0); if (!this.over && left <= 0 && this.crew.every(q => q.id === last || (q.st === 'rim' && q.t > 1))) { this.over = this.pt; if (last) { this.cry(this.next('c' + last, CHEER[last]), .3); this.cry(this.next('c' + last, CHEER[last]), 1.9); } }
      if (!this.asked && this.pt > 12) { const w = WHIRL[rim].map(s => this.q[s[0]]); if (this.over && this.pt > this.over + (last ? 3.2 : .6) || (left <= 3 && w.every(q => q.st === 'rim' && q.t > 2.4))) { this.asked = this.pt; if (!mine || this.over) this.ask(rim); } }
      if (this.pt > RUN && this.over && this.pt > this.over + (this.near ? 6 : 3) && !this.busy || this.pt > RUN + 14) { this.phase('slow'); if (last) this.cry(WON[last], .1, 1); }
    } else { R.w = Math.max(0, R.w - LOSE * dt); if (!this.asked && R.w < .30) { this.asked = 1; this.cry(last ? PRIZE[last] : 'none', .1, 1); if (last) { for (const q of this.crew) if (q.id !== last && !this.q[q.id].up) q.clap = 2.2 + this.r() * 1.2; this.games.say('applause', [this.x, this.y + 1, this.z], .9); } } if (R.w <= .002) { R.w = 0; this.phase('load'); if (!mine) this.arrange(); if (this.round % 3 === 1) this.cry('easy', 7.5); } }
    R.th += R.w * dt; if (this.later.length) { const now = this.later.filter(l => l[0] <= this.t); if (now.length) { this.later = this.later.filter(l => l[0] > this.t); for (const [, k, must] of now) { const f = this.q[CRIES[k][0]]?.f; if (!this.near || !f?.on || (!must && this.t - this.last < .5)) continue; this.last = this.t; this.cries.push({ i: KEYS.indexOf(k), f, text: CRIES[k].slice(2), k }); } } }
    for (const q of this.crew) this.act(q, dt);
  }
  /** New places for everybody, turned and mirrored so that nobody has far to go. */
  arrange() {
    let best = 1e9, T = null; for (let i = 0; i < 40; i++) for (const m of [1, -1]) for (const a of [0, 1]) for (const b of [0, 1]) { let c = 0; const l = this.all.map(q => { const A = this.place(q, i / 40 * TAU, m, a, b), d = wrap(A - q.A); c += d * d * (q.r > 2 ? 1 : .12); return A; }); if (c < best) { best = c; T = l; } }
    const { last } = this.plan; this.all.forEach((q, i) => { q.goal = T[i]; q.go = q.id === last ? .6 : q.R === IN ? 2.4 + this.r() * 1.6 : 3.4 + this.r() * 3.2; });
  }
  // ---- letting go -----------------------------------------------------------------------------------
  /** One step of a slide: carried round by the disc and outward faster and faster, then over the fixed floor and along the padding until it is spent. */
  glide(o, w, dt) { if (o.r < EDGE) { o.om += (w * (1 - .16 * Math.min(1, o.vr)) - o.om) * Math.min(1, dt * 5); o.vr += (o.om * o.om * o.r * .62 + .30) * dt; } else o.om = Math.max(0, o.om - (o.r >= o.stop ? 3.4 : 2.0) * dt); o.r = Math.min(o.stop, o.r + o.vr * dt); o.A += o.om * dt; }
  /** Where somebody who lets go now will come to rest, and from where on they sweep along the padding. */
  ahead(q) { const o = { A: q.A, r: q.r, om: this.ride.w, vr: 0, stop: q.stop }, h = 1 / 40; let w = this.ride.w, a = q.A; for (let i = 0; i < 160 && (o.om > 0 || o.r < o.stop); i++) { w = Math.min(BEST, w + GAIN * h); this.glide(o, w, h); if (o.r < 3.1) a = o.A; } return [o.A, a]; }
  /** Their time has come. They still hold on until they would land in a free place, beside their own people if those are down already. */
  slip(q, dt) {
    const m = q.mate && this.q[q.mate], { last } = this.plan; if (m && m.st === 'sit' && m.id !== last) return; q.hold += dt; if (!(q.seen > this.t - .15)) { const [a, b] = this.ahead(q); q.seen = this.t; q.e0 = a - q.A; q.f0 = b - q.A; } const T = TAU / this.ride.w, end = q.A + q.e0, from = q.A + q.f0, beside = m && m.id !== last && q.hold < T * 1.3, first = q.hold < T * 1.1, down = (o) => o.st === 'slip' || o.st === 'rim', to = q.id === 'W' && first ? ['M', 'F'].map(k => this.q[k]).filter(down) : [];
    for (const o of this.crew) { if (o === q || !down(o)) continue; const d = wrap(o.end - end); if ((d > from - end - .19 && d < .172) || (o.st === 'slip' && -d > o.from - o.end - .19 && -d < .172) || (!beside && !to.length && first && Math.abs(d) < .56)) return; } if (to.length && !to.some(o => Math.abs(wrap(o.end - end)) < .5)) return; if (beside) { const d = wrap(m.end - end); if (d < .172 || d > .27) return; }
    q.st = 'slip'; q.t = 0; q.seen = 0; [q.end, q.from] = this.ahead(q); q.om = this.ride.w; q.vr = 0; q.tw = (this.r() < .5 ? -1 : 1) * this.r.range(.25, .85); q.gone = 0; if (q.id === 'Y') return; this.cry(OFF[q.id], .12); if (q.id === 'W') this.hatOff(.38); if (q.id === 'R' || (q.id === 'L' && this.q.R.st !== 'rim')) this.cry('look', 1.0);
  }
  /** Down on the padding. */
  land(q) { q.gone = 1; const v = clamp(q.om * q.r / 5); this.noise('thump', q, .55 + .45 * v, (q.f.s < .9 ? 1.15 : .86) + this.r() * .12); q.mirth = 1; for (const o of this.crew) if (o !== q && o.st === 'rim' && this.r() < .45) o.mirth = 1; const by = (id, d = .3) => { const o = this.q[id]; return (o.st === 'rim' || o.st === 'slip') && Math.abs(wrap(o.end - q.end)) < d; }; if (q.id === 'M' && by('J')) this.cry('seat', .7); if (q.id === 'S') this.cry('more', 1.8); if (q.id !== 'M' && by('F')) this.cry('foot', .3); if (q.id === 'W' && (by('M', .9) || by('F', .9))) this.cry('pardon', .9, 1); if ('RL'.includes(q.id) && ['R', 'L'].every(k => this.q[k].st !== 'sit')) { this.cry('well', 1.6); this.cry('right', 3.2, 1); } }
  // ---- what everybody is doing ----------------------------------------------------------------------
  /** Where a body is and what it is about, from one moment to the next. */
  act(q, dt) {
    const { ride } = this, f = q.f, s = f.s; q.t += dt; q.mirth = Math.max(0, q.mirth - dt * .32); q.clap = Math.max(0, q.clap - dt); if (q.air > 0) q.air -= dt;
    if (q.st === 'sit') { q.A = ride.th + q.a; if (ride.phase === 'load' && this.stage === 0 && !this.mine && this.pt > q.go && !this.speaks(q)) this.rise(q); }
    else if (q.st === 'slip') { const r0 = q.r; this.glide(q, ride.w, dt); q.turn += (q.tw - q.turn) * Math.min(1, dt * 2.4); if (!q.gone && q.r >= q.stop) this.land(q); if (q.gone && q.om <= 0 && r0 >= q.stop) { q.st = 'rim'; q.t = 0; q.wait = this.r.range(.35, .9); q.lie = q.tw; q.kind = Math.floor(this.r() * 3); } }
    else if (q.st === 'rim') { q.A += wrap(q.end - q.A) * Math.min(1, dt * 5); const k = clamp((q.t - q.wait) / 1.5), e = ease(k); q.turn = lerp(q.lie, Math.sign(q.lie) * PI, e); q.r = lerp(q.stop, q.back, ease(clamp(k * 1.5 - .5))); if (ride.phase === 'load' && this.stage === 0 && !this.mine && this.pt > q.go && k >= 1 && !this.speaks(q)) this.rise(q); }
    else if (q.st === 'rise') { const k = clamp((q.t - .35) / .9), e = ease(k); this.shift(q, STEP * s * (e - q.up)); q.up = e; q.yp = lerp(.10, .92, e ** 1.15); q.x0 = STEP * (1 - e); if (k >= 1) { q.st = q.id === this.plan.last ? 'cheer' : 'walk'; q.t = 0; q.v = 0; q.look = 0; q.dx = undefined; q.way = q.id === 'W' && this.hat.st === 'lie' ? 'hat' : null; } }
    else if (q.st === 'cheer') { if (q.t > 2.2) { q.st = 'walk'; q.t = 0; q.v = 0; } }
    else if (q.st === 'walk') this.walk(q, dt);
    else if (q.st === 'stoop') { const k = q.t / 1.5; q.yp = .92 - .34 * Math.sin(PI * clamp(k)) ** .8; if (k > .5 && this.hat.st === 'lie') this.hat.st = 'hand'; if (q.t > 2.3) { this.hatOn(); q.st = 'walk'; q.t = 0; q.way = null; q.look = 0; q.dx = undefined; } }
    else if (q.st === 'lower') { const k = clamp((q.t - .5) / .95), e = ease(k); f.r += wrap(q.goal - PI / 2 - f.r) * Math.min(1, dt * 9); if (q.t > .5) { f.r = lerp(f.r, f.r + wrap(q.goal - PI / 2 - f.r), Math.min(1, dt * 14)); q.up = 1 - e; q.yp = lerp(.92, .10, e ** .9); q.x0 = STEP * e; q.r = q.R + STEP * s * (1 - e); this.polar(q, q.goal, q.r); } if (k >= 1) { q.st = 'sit'; q.t = 0; q.go = 1e9; q.a = q.goal - ride.th; q.A = q.goal; q.r = q.R; q.turn = 0; q.yp = .10; q.up = 0; } }
    if (q.st === 'sit' || q.st === 'slip' || q.st === 'rim') { this.polar(q, q.A, q.r); f.r = q.A - PI / 2 + q.turn; }
  }
  polar(q, A, r) { q.f.x = this.x + Math.cos(A) * r; q.f.z = this.z - Math.sin(A) * r; }
  /** Move the way one faces. */
  shift(q, d) { const f = q.f; f.x -= Math.sin(f.r) * d; f.z -= Math.cos(f.r) * d; this.where(q); }
  where(q) { const x = q.f.x - this.x, z = q.f.z - this.z; q.r = Math.hypot(x, z); q.A = Math.atan2(-z, x); }
  rise(q) { q.st = 'rise'; q.t = 0; q.up = 0; q.yp = .10; q.x0 = STEP; q.n0 = [q.n[0], q.n[1]]; }
  /** How far it is to somebody's place from every knot of a net of rings and spokes, round those who sit. */
  route(q, gx, gz) {
    const { rings: M, spokes: N, cost: C } = NET, D = q.net ||= new Float32Array(M * N), S = this.crew.filter(o => o !== q && o.st !== 'walk' && o.st !== 'cheer' && o.st !== 'stoop'), X = (k) => this.x + NET.x[k], Z = (k) => this.z + NET.z[k];
    for (let k = 0; k < M * N; k++) { let c = 1; for (const o of S) { const f = o.f, l = .62 * f.s, ux = -Math.sin(f.r), uz = -Math.cos(f.r), dx = X(k) - f.x, dz = Z(k) - f.z, a = clamp(dx * ux + dz * uz, 0, l), e = Math.hypot(dx - ux * a, dz - uz * a); c += e < .44 ? 14 : e < .70 ? (.70 - e) * 8 : 0; } C[k] = c; D[k] = 1e9; const d = Math.hypot(X(k) - gx, Z(k) - gz); if (d < .5) D[k] = d; }
    const todo = []; for (let k = 0; k < M * N; k++) if (D[k] < 1e9) todo.push(k); while (todo.length) { let b = 0; for (let i = 1; i < todo.length; i++) if (D[todo[i]] < D[todo[b]]) b = i; const k = todo.splice(b, 1)[0], i = Math.floor(k / N), j = k % N; for (let a = -1; a < 2; a++) for (let c = -1; c < 2; c++) { const I = i + a, J = (j + c + N) % N; if (I < 0 || I >= M || (!a && !c)) continue; const n = I * N + J, d = D[k] + Math.hypot(NET.x[n] - NET.x[k], NET.z[n] - NET.z[k]) * (C[n] + C[k]) / 2; if (d < D[n] - 1e-4) { if (D[n] === 1e9 || !todo.includes(n)) todo.push(n); D[n] = d; } } }
  }
  /** On foot to one's place, or to one's hat: round those who sit, and a step aside for those who walk. */
  walk(q, dt) {
    const f = q.f, R1 = q.R + STEP * f.s, hat = q.way === 'hat', gx = hat ? this.hat.p[0] : this.x + Math.cos(q.goal) * R1, gz = hat ? this.hat.p[2] : this.z - Math.sin(q.goal) * R1, d = Math.hypot(gx - f.x, gz - f.z) || 1e-6; if (d < (hat ? .42 : .04)) { if (hat) { q.st = 'stoop'; q.t = 0; return; } f.x = gx; f.z = gz; q.v = 0; if (q.t < 25 && this.crew.some(o => o !== q && o.st === 'walk' && o.v > .1 && Math.hypot(o.f.x - gx, o.f.z - gz) < .62)) { f.r += wrap(q.goal - PI / 2 - f.r) * Math.min(1, dt * 5); return; } q.st = 'lower'; q.t = 0; q.v = 0; return; }
    let vx = (gx - f.x) / d, vz = (gz - f.z) / d; if (!((q.look -= dt) > 0)) { q.look = .35 + this.r() * .15; this.route(q, gx, gz); }
    if (d > .55) { let best = 1e9; for (let k = 0; k < q.net.length; k++) { const X = this.x + NET.x[k] - f.x, Z = this.z + NET.z[k] - f.z, e = X * X + Z * Z; if (e > .81 || e < .04) continue; const l = Math.sqrt(e), c = q.net[k] + l * (NET.cost[k] > 9 ? 9 : 1); if (c < best) { best = c; vx = X / l; vz = Z / l; } } }
    for (const o of this.crew) if (o !== q) { const foot = o.st === 'walk' || o.st === 'cheer' || o.st === 'stoop', X = f.x - o.f.x, Z = f.z - o.f.z, e = Math.hypot(X, Z) || .01, far = foot ? .78 : .54; if (e < far) { const w = (far - e) * (foot ? 3.4 : 7), k = foot ? .8 : 0; vx += (X - Z * k) / e * w; vz += (Z + X * k) / e * w; } }
    const l = Math.hypot(vx, vz) || 1, k = Math.min(1, dt * 7), sp = Math.min(f.s < .7 ? .95 : 1.12, d * 1.6 + .12); q.v += (sp * Math.min(1, l) - q.v) * Math.min(1, dt * 5); q.dx = q.dx === undefined || d < .3 ? vx / l : q.dx + (vx / l - q.dx) * k; q.dz = q.dz === undefined || d < .3 ? vz / l : q.dz + (vz / l - q.dz) * k; f.x += q.dx * q.v * dt; f.z += q.dz * q.v * dt; for (const o of this.crew) if (o !== q) { const X = f.x - o.f.x, Z = f.z - o.f.z, e = Math.hypot(X, Z) || .01, min = .21 * (f.s + o.f.s) + .01; if (e < min) { const c = Math.min(min - e, 1.2 * dt) / e; f.x += X * c; f.z += Z * c; } } this.where(q); if (q.r > PAD - .24) { q.r = PAD - .24; this.polar(q, q.A, q.r); } if (d > .12) f.r += wrap(Math.atan2(-q.dx, -q.dz) - f.r) * Math.min(1, dt * 6.5);
  }
  // ---- how it looks ---------------------------------------------------------------------------------
  /** The body for this frame. */
  show(q, dt) {
    const f = q.f, a = f.a, s = f.s, t = this.t, n = q.n, w = this.ride.w, y0 = this.top(q.r); if (q.id === 'Y') { frameM(this.ride.units[this.ride.pick].m, [f.x, y0, f.z], [-Math.sin(f.r), 0, -Math.cos(f.r)], 0); f.y = y0 - .82; return; } let goal = q.rest, rate = 5, on = 0;
    if (q.st === 'sit') { if (w > .55) goal = HOLD; if (this.ride.phase !== 'run' && this.ride.phase !== 'load' && q.id === this.plan.last || q.air > 0) goal = JOY; }
    else if (q.st === 'slip') { goal = q.gone ? BUMP : FLY; rate = q.gone ? 12 : 8; } else if (q.st === 'rim') { const k = (q.t - q.wait) / 1.5; goal = k < 0 ? BUMP : k < .9 ? TURN : f.kind.name === 'woman' || f.kind.name === 'girl' ? LEAN[0] : LEAN[q.kind]; } else on = 1;
    if (on) {
      const x = q.x0 ?? 0, up = q.up; if (q.st === 'walk' || q.st === 'cheer') { if (q.v > .05 && q.st === 'walk') { q.ph += q.v * dt * 3.7 / s; Pose.walk(a, q.ph, clamp(q.v / 1.1, .35, 1.1)); } else Pose.idle(a, t, f.sd); a[23] = 0; f.y = y0; if (q.st === 'cheer') { const k = ease(q.t * 3) * (1 - ease((q.t - 1.7) * 2.4)), v = .12 * Math.sin(t * 9 + f.sd); a[16] = lerp(a[16], 2.65 + v, k); a[17] = lerp(a[17], 2.7 - v, k); a[20] = a[21] = lerp(a[20], .38, k); f.y += .05 * Math.abs(Math.sin(t * 7)) * k * s; } for (let i = 0; i < 6; i++) n[5 + i] = a[[16, 18, 20, 17, 19, 21][i]]; n[4] = a[22]; n[11] = n[12] = 0; }
      else if (q.st === 'stoop') { const k = Math.sin(PI * clamp(q.t / 1.5)) ** .8; Pose.idle(a, t, f.sd); const [h, k0] = leg(.02, q.yp), [h1, k1] = leg(.10 * k, q.yp); a[12] = h; a[14] = k0; a[13] = h1; a[15] = k1; a[22] = .95 * k; f.y = y0 + (q.yp - .92) * s; const hp = this.hat.p, low = into(f, hp[0], hp[1] + .03, hp[2]), g = q.t < .75 ? low : [lerp(low[0], .06, ease((q.t - .75) / .9)), lerp(low[1], 1.80, ease((q.t - .75) / .9)), lerp(low[2], -.03, ease((q.t - .75) / .9))]; if (q.t < .75) q.grab = low; else for (let i = 0; i < 3; i++) g[i] = lerp(q.grab[i], [.10, 1.79, -.05][i], ease((q.t - .75) / .95)); reach(f, 1, g, ease(q.t / .5) * (1 - ease((q.t - 1.95) / .35))); }
      else { const k = q.st === 'rise' ? clamp(q.t / .35) : 1, XL = q.st === 'rise' ? lerp(q.n0[0], x, ease(k)) : x, XR = q.st === 'rise' ? lerp(q.n0[1], x + .05 * (1 - up), ease(k)) : x + .05 * (1 - up), b = Math.sin(PI * clamp(up)), g = [XL, XR, 0, 0, lerp(-.2, 0, up) + .62 * b, lerp(-.3, .05, up) + .5 * b, .2 + .2 * b, .14, lerp(-.3, .05, up) + .5 * b, .2 + .2 * b, .14, up < .25 ? 1 : 0, up < .25 ? 1 : 0]; for (let i = 0; i < 13; i++) n[i] = i < 4 ? g[i] : n[i] + (g[i] - n[i]) * Math.min(1, dt * 9); this.limbs(q, y0); }
      if (q.clap > 0) this.claps(q); q.hy *= 1 - Math.min(1, dt * 4); q.hp *= 1 - Math.min(1, dt * 4); a[23] = q.hy; a[31] = q.hp; Figures.stand(f); return;
    }
    const k = 1 - Math.exp(-dt * rate); for (let i = 0; i < 13; i++) n[i] += (goal[i] - n[i]) * k; this.limbs(q, y0); if (q.st === 'slip' && !q.gone) { a[16] += .45 * Math.sin(t * 11 + f.sd * 3); a[17] += .45 * Math.sin(t * 10 + f.sd * 5 + 2); a[12] += .10 * Math.sin(t * 9 + f.sd); a[13] -= .10 * Math.sin(t * 9 + f.sd); }
    if (goal === JOY) { a[16] += .16 * Math.sin(t * 10 + f.sd); a[17] -= .16 * Math.sin(t * 10 + f.sd); } a[22] += .03 * q.mirth * Math.sin(t * 15 + f.sd * 4) + .014 * Math.sin(t * .8 + f.sd * 5) - (q.st === 'sit' ? .05 * Math.sin(t * 1.9 + f.sd) * clamp(w - .5) : 0);
    // couples hold hands until they are torn apart
    const m = q.mate ? this.q[q.mate] : this.all.find(o => o.mate === q.id && o.id !== 'M'); if (m && q.id !== 'M' && q.id !== 'J' && q.id !== 'E' && q.id !== 'S' && m.st === q.st && (q.st === 'sit' || (q.st === 'slip' && !q.gone))) { const g = m.f, d = Math.hypot(g.x - f.x, g.z - f.z), h = (1 - smooth(.85, 1.1, d)) * (q.id === 'F' || q.mate === 'M' ? smooth(.6, .9, w) : 1); if (h > .02) { const o = (q.R + STEP * .3) / q.R, p = into(f, this.x + ((f.x + g.x) / 2 - this.x) * o, y0 + .15, this.z + ((f.z + g.z) / 2 - this.z) * o); reach(f, Math.sign(p[0]) || 1, p, h); } }
    if (q.clap > 0) this.claps(q); this.gaze(q, dt); Figures.stand(f);
  }
  /** Legs and arms from the attitude. Feet stay on the floor, which falls away from the middle, and so do the hands that lean on it. */
  limbs(q, y0) {
    const f = q.f, a = f.a, s = f.s, n = q.n, c = Math.cos(f.r - q.A + PI / 2), at = (X) => (y0 - this.top(Math.max(0, q.r + c * X * s))) / s, [h0, k0] = leg(n[0], q.yp - n[2] + at(n[0])), [h1, k1] = leg(n[1], q.yp - n[3] + at(n[1])); a[12] = h0; a[13] = h1; a[14] = k0; a[15] = k1; a[22] = n[4]; a[16] = n[5]; a[18] = n[6]; a[20] = n[7]; a[17] = n[8]; a[19] = n[9]; a[21] = n[10]; f.y = y0 + (q.yp - .92) * s;
    for (const i of [0, 1]) if (n[11 + i] > .02 && q.yp < .2) { const z = .10 - .55 * n[4]; reach(f, i ? 1 : -1, [i ? .25 : -.25, .92 - q.yp + .018 - at(-z), z], n[11 + i]); }
  }
  claps(q) { const k = Math.min(1, q.clap * 2.5), v = .055 * Math.abs(Math.sin(this.t * 11 + q.f.sd)); for (const s of [-1, 1]) reach(q.f, s, [s * (.012 + v), 1.24, -.32], k); }
  /** Heads: before it starts they look at their neighbours, while it turns straight ahead, and from the padding at whoever is left. */
  gaze(q, dt) {
    const f = q.f, t = this.t; let y = .5 * Math.sin(t * .4 + f.sd * 4), p = 0, g = null; if (q.st === 'rim' && q.t > q.wait + .8) { g = this.crew.find(o => o.st === 'slip' && o !== q) || this.q[this.plan.last] || null; if (g === q) g = null; if (Math.sin(t * .31 + f.sd * 9) > .72 && !this.over) g = q.mate ? this.q[q.mate] : g; } else if (q.st === 'sit' && this.ride.w > .3) { const m = q.mate && this.q[q.mate]; g = m && Math.sin(t * .7 + f.sd * 6) > .3 ? m : null; y *= .4; p = -.05; }
    if (g) { const x = g.f.x - f.x, z = g.f.z - f.z, d = Math.hypot(x, z) || 1; y = clamp(wrap(Math.atan2(-x, -z) - f.r), -1.2, 1.2); p = clamp(Math.atan2(f.y + 1.6 * f.s - g.f.y - 1.55 * g.f.s, d), -.4, .5); } const k = Math.min(1, dt * 5.5); q.hy += (y - q.hy) * k; q.hp += (p - q.hp) * k; f.a[23] = q.hy; f.a[31] = q.hp;
  }
  /** On the bench: she watches, and puts her hands before her eyes when her girls go. */
  mother(dt) { const q = this.q.N, f = q?.f; if (!f?.on) return; const a = f.a, t = this.t, G = [this.q.R, this.q.L], fly = G.some(o => o.st === 'slip' && !o.gone), run = this.ride.phase === 'run' && G.some(o => o.st === 'sit') && this.ride.w > .9; q.hide = clamp(q.hide + (fly ? dt * 5 : -dt * .8), 0, 1.4); Pose.sit(a, t, f.sd); Pose.knees(f); const g = G[1].f, h = clamp(q.hide), y = clamp(wrap(Math.atan2(-(g.x - f.x), -(g.z - f.z)) - f.r), -1, 1); q.hy = (q.hy ?? 0) + (y - (q.hy ?? 0)) * Math.min(1, dt * 4); a[23] = q.hy * (1 - .7 * h); a[31] = .12 + .25 * h; a[22] += run ? .14 : 0; if (h > 0) for (const s of [-1, 1]) reach(f, s, [s * .042, 1.625, -.125], ease(h)); Figures.stand(f); }

  // ---- the hat -------------------------------------------------------------------------------------
  hatOff(s) { this.hat.due = this.t + s; }
  hatOn() { const h = this.hat; h.st = 'on'; h.due = 0; h.m.setMatrixAt(0, NIL); h.m.instanceMatrix.needsUpdate = true; this.q.W.f.a[29] = 1; }
  /** It leaves the head with the speed the head had, comes down on the boards and is carried outward like everybody else. */
  boater(dt) {
    const h = this.hat, q = this.q.W, f = q.f, { p, v } = h; if (h.due && this.t > h.due) { h.due = 0; h.st = 'fly'; f.a[29] = 3; const c = Math.cos(f.a[22]), n = Math.sin(f.a[22]), y = .94 + c * .79, z = -n * .79; p[0] = f.x + Math.sin(f.r) * z * f.s; p[1] = f.y + y * f.s; p[2] = f.z + Math.cos(f.r) * z * f.s; const V = q.om * q.r; v[0] = -Math.sin(q.A) * V * .8 + Math.cos(q.A) * .5; v[1] = 1.9; v[2] = -Math.cos(q.A) * V * .8 - Math.sin(q.A) * .5; h.w = 7; h.a = f.r; h.tip = .1; }
    if (h.st === 'on') return; const m = this.m1 ||= new THREE.Matrix4(), g = this.m2 ||= new THREE.Matrix4();
    if (h.st === 'fly') { const dx = p[0] - this.x, dz = p[2] - this.z, r = Math.hypot(dx, dz) || 1, y = this.top(r) + .004; if (p[1] > y || v[1] > 0) { v[1] -= 9.8 * dt; h.tip = .35 * Math.sin(this.t * 6); } if (p[1] <= y) { p[1] = y; v[1] = v[1] < -.8 ? -v[1] * .28 : 0; const on = r < EDGE, w = on ? this.ride.w : 0, k = Math.min(1, dt * (on ? 2.2 : 3.4)); v[0] += (dz * w - v[0]) * k + (on ? dx / r * w * w * r * .55 * dt : 0); v[2] += (-dx * w - v[2]) * k + (on ? dz / r * w * w * r * .55 * dt : 0); h.w += (w - h.w) * k; h.tip *= 1 - Math.min(1, dt * 8); if (!on && Math.hypot(v[0], v[2]) < .05) { h.st = 'lie'; h.tip = 0; } } for (let i = 0; i < 3; i++) p[i] += v[i] * dt; const R = Math.hypot(p[0] - this.x, p[2] - this.z); if (R > PAD - .17) { const e = (PAD - .17) / R; p[0] = this.x + (p[0] - this.x) * e; p[2] = this.z + (p[2] - this.z) * e; v[0] *= .5; v[2] *= .5; } h.a += h.w * dt; if (this.ride.phase === 'load' && v[1] === 0) h.st = 'lie'; }
    if (h.st === 'hand') { const n = q.f, i = 17, S = n.a[i], c = Math.cos(n.a[22]), s = Math.sin(n.a[22]); void S; const P = this.palm(n), k = ease((q.t - .75) / .95); p[0] = P[0]; p[1] = P[1] - .03; p[2] = P[2]; h.tip = .5 * Math.sin(PI * k); h.a = n.r; void c; void s; }
    m.makeRotationY(h.a).multiply(g.makeRotationX(h.tip)).setPosition(p[0], p[1], p[2]); h.m.setMatrixAt(0, m); h.m.instanceMatrix.needsUpdate = true;
  }
  /** Where the right hand has got to. */
  palm(f) { const g = this.q.W.grab, k = ease((this.q.W.t - .75) / .95), o = [0, 1, 2].map(i => lerp(g[i], [.02, 1.735, -.01][i], k)), c = Math.cos(f.r) * f.s, n = Math.sin(f.r) * f.s, y0 = this.top(this.q.W.r); return [f.x + c * o[0] + n * o[2], Math.max(y0 + .03, f.y + o[1] * f.s), f.z - n * o[0] + c * o[2]]; }
  disc() { this.ride.pose(); }
  /** The boards rumble as they go round: [x, y, z, loudness, speed] for gamesound.js. */
  roll() { const w = this.ride.w; return w > .05 && this.near ? [this.x, this.y, this.z, .75 * (w / BEST) ** .8, 1.4 + w * 1.1] : null; }
}
