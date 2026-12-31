// Who is talking near you: picks people close by who fit a conversation, turns them to each other, lets them speak and puts the words over the speaker's head.
// A conversation makes sense only from its beginning to its end, so people begin one when the visitor stands still. Whoever walks past hears a few words that are complete in themselves.
import * as THREE from './three.js';
import { clamp, lerp, smooth, segDist, inPoly } from './util.js';
import { Figures } from './people.js';
import { GUIDE, TOWN } from './guide.js';
import { TALKS, PASSING, CALLS, STREETS } from './lines.js';
import { SPOKEN } from './spoken.js';
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), KIND = { m: 'man', w: 'woman', b: 'boy', g: 'girl' }, WAY = { walk: 'w', street: 't', sit: 's', stand: 'n', car: 'c' };
/** Metres: near enough to overhear, near enough for a call, too far to follow, and as far as the words from the big stage carry. */
const NEAR = 6.5, SHOUT = 11, LOST = 13, HOUSE = 36;
/** Seconds: how long somebody has stood still before people take it that there is time for a conversation, how long a few words in passing take, when the same ones may be said again, and when a whole conversation may. */
const STAND = 2.2, WORDS = 3.4 /* the shortest exchange, in seconds */, AGAIN = 240, TWICE = 900;
/** What a talk moves: the right arm and the head. */
const JOINTS = [17, 19, 21, 23, 31];
/** Seconds a line stays up when nobody can be heard saying it: time to read it at an easy pace. */
const reading = (s) => 1.1 + s.length * .056;
const CALLED = Object.keys(STREETS);
/** Head height above the feet, hat included. */
const top = (f) => 1.84 * f.s + .1;

const SEATS = (a, b) => Math.hypot(a.st[0] - b.st[0], a.st[2] - b.st[2]);
/** The conductor and whoever sits near enough to speak with him. */
const FARE = 3.4;

export class Talk {
  constructor(app, player, root) {
    Object.assign(this, { app, p: player, t: 0, wait: 2.5, cur: null, heard: {}, last: {}, still: 0, going: 0, rows: { c: null, t: 0 }, n: 0, on: true, called: null, voices: app.sound?.voices, turning: new Set(), back: new Map(), you: { x: 0, y: 0, z: 0, s: 1 }, shouts: 0, v: new THREE.Vector3() });
    this.el = document.createElement('div'); this.el.id = 'talk'; this.el.setAttribute('aria-hidden', 'true'); root.prepend(this.el); this.cards = [0, 1, 2, 3, 4].map(() => { const e = document.createElement('p'); this.el.append(e); return { e, o: 0, want: 0, f: null, w: 0, h: 0 }; });
  }
  /** Everybody who is together with somebody: walking, on a bench, side by side at a ride, on the street, in the same car. Attendants stand alone. */
  gather() {
    const C = this.app.crowd, G = [], add = (k, m) => G.push({ k, m, at: -1e3 }), by = new Map();
    for (const f of C.strollers) if (!f.lead) by.set(f, [f]); for (const f of C.strollers) if (f.lead) by.get(f.lead)?.push(f); for (const m of by.values()) if (m.length > 1) add('walk', m);
    const pair = (l, k, d, gap) => { for (const m of this.pairs(l, d, gap)) add(k, m); }, apart = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z), turn = (a, b) => Math.abs(wrap(Math.atan2(a.x - b.x, a.z - b.z) - a.r));
    pair(C.sitters, 'sit', .95, (a, b) => turn(a, b) < 1.85 && turn(b, a) < 1.85 ? apart(a, b) : 9); /* not with whoever sits behind them */ pair(C.watch, 'stand', 1.05, apart); pair(C.street, 'street', 1.5, (a, b) => a.L === b.L && a.dir === b.dir && a.sp === b.sp ? Math.abs(a.at - b.at) : 9);
    const cars = new Map(); for (const f of C.carfolk) if (f.crew === undefined) cars.has(f.c) ? cars.get(f.c).push(f) : cars.set(f.c, [f]); for (const l of cars.values()) pair(l, 'car', .8, SEATS); for (const f of C.carfolk) if (f.crew === 1) G.push(this.fare({}, f, cars.get(f.c) || []));
    for (const f of C.staff) if (CALLS[f.post]) add('post', [f]); for (const g of this.app.games?.groups || []) { g.at = -1e3; G.push(g); } return this.groups = G;
  }
  /** Everybody with whoever is nearest, closer than d. */
  pairs(l, d, gap) { const free = new Set(l), o = []; for (const a of l) { if (!free.has(a)) continue; let b = null, bd = d; for (const q of free) { if (q === a) continue; const e = gap(a, q); if (e < bd) { bd = e; b = q; } } if (b) { free.delete(a); free.delete(b); o.push([a, b]); } } return o; }
  /** The conductor with the passengers near him. While he calls a stop, nobody goes on talking. */
  fare(g, f, l) { const quiet = () => !this.cards[2].want; if (!g.fare) Object.assign(g, { k: 'car', fare: f, at: -1e3, ready: quiet, hold: () => !quiet() }); g.m = [f, ...l.filter(q => SEATS(q, f) < FARE).sort((a, b) => SEATS(a, f) - SEATS(b, f))]; return g; }
  /** In the visitor's car people get on and off: look again who sits beside whom. */
  seated(c) { const R = this.rows; if (R.c === c && this.t - R.t < 12) return; R.c = c; R.t = this.t; const old = this.groups.filter(g => g.k === 'car' && !g.fare); this.groups = this.groups.filter(g => g.k !== 'car' || g.fare).concat(this.pairs(this.app.crowd.carfolk.filter(f => f.c === c && f.crew === undefined && f.st), .8, SEATS).map(m => old.find(g => g.m[0] === m[0] && g.m[1] === m[1]) || { k: 'car', m, at: -1e3 })); const g = this.groups.find(g => g.fare?.c === c); if (g && this.cur?.g !== g) this.fare(g, g.fare, this.app.crowd.carfolk.filter(q => q.c === c && q.crew === undefined && q.on && q.st)); }
  /** How far it is from this figure to the nearest of these places. A place is one of the guide's, or a point. */
  away(ids, f) { let d = 1e9; for (const id of ids) { if (typeof id !== 'string') { d = Math.min(d, Math.hypot(id[0] - f.x, id[1] - f.z)); continue; } const g = (GUIDE[id] || TOWN[id])?.at, p = GUIDE[id] && this.app.park.places.find(p => p.id === id); if (g) d = Math.min(d, segDist(f.x, f.z, [g[0], g[1]], [g[2], g[3]])); if (p) d = Math.min(d, Math.hypot(p.x - f.x, p.z - f.z)); } return d; }
  /** Who of these people takes which part, or nothing if someone is missing. C: the conductor. with: sits beside whoever speaks to him. */
  cast(T, m) { const who = {}, free = [...m]; for (const l of T.l) { const c = l[0]; if (who[c]) continue; const i = free.findIndex(f => c === 'C' ? f.crew === 1 : f.crew === undefined && f.kind.name === KIND[c.toLowerCase()]); if (i < 0) return null; who[c] = free.splice(i, 1)[0]; } if (T.with && !free.some(f => f.kind.name === KIND[T.with] && SEATS(f, Object.values(who).find(q => q.crew === undefined)) < 1.3)) return null; return who; }
  /** Does this belong here and now? 2 to 3: it is about what they have before them, and the higher the nearer; 1: it can be said in many places and this is one; 0: no. */
  fits(T, g) { const h = this.app.hour, f = g.m[0]; if ((T.h && (h < T.h[0] || h > T.h[1])) || (T.k && !T.k.includes(g.fare ? 'f' : WAY[g.k])) || (g.fare && (T.k !== 'f' || (T.go && !this.goes(f.c, T.go))))) return 0; const d = T.at && g.k !== 'car' ? this.away(T.at, f) / (T.r || 16) : 1; if (d < 1) return 3 - d; if (T.at && !T.in) return 0; return !T.in || T.in.includes(g.k === 'car' ? 'c' : inPoly(f.x, f.z, this.app.W.park.lot) ? 'p' : 's') ? 1 : 0; }
  /** Is this stop still ahead of the car? */
  goes(c, name) { return !!this.app.transit.lanes[c.lane]?.stops.some(s => s.name === name && s.s > c.s + 60); }
  /** How far away they will be after so many seconds if they and the visitor go on as they are. */
  off(g, by, sec) { const f = g.m[0], e = this.app.cam.matrixWorld.elements, v = g.k === 'walk' || g.k === 'street' ? f.v ?? f.sp ?? 0 : 0; return Math.hypot(f.x - e[12] - (Math.sin(f.r) * v + by[0]) * sec, f.z - e[14] - (Math.cos(f.r) * v + by[1]) * sec); }
  /** What these people could be talking about. The least heard comes first, then what belongs to the place. by: only a few words in passing, and only what can be said before they are too far away. */
  choose(g, by) {
    let best = null, bs = 1e9; const L = by ? PASSING : TALKS; for (const n in L) { const T = L[n], id = by ? 'by-' + n : n, fit = this.fits(T, g); if (!fit || this.t - (this.last[id] ?? -1e4) < (by ? AGAIN : TWICE)) continue; if (by) { const q = SPOKEN[id]?.at(-1); if (q && this.off(g, by, q[0] + q[1]) > 7.5) continue; } const who = this.cast(T, g.m); if (!who || (g.k === 'walk' && Object.values(who).some(q => Math.hypot(q.x - who[T.l[0][0]].x, q.z - who[T.l[0][0]].z) > 1.7))) continue; const s = (this.heard[id] || 0) * 10 + (fit > 1 ? 3 - fit : 1.3) + Math.random() * 1.7; if (s < bs) { bs = s; best = { id, T, who }; } } return best;
  }
  /** Nothing solid between two points on the ground: the same side of the fence, and in the park no wall or booth. */
  clear(ax, az, bx, bz) { const n = this.app.nav, P = this.app.W.park.lot, inside = inPoly(ax, az, P); if (inside !== inPoly(bx, bz, P)) return false; if (!inside) return true; const k = Math.ceil(Math.hypot(bx - ax, bz - az) / .4); let bad = 0; for (let i = 1; i < k - 3; i++) { const c = n.cell(lerp(ax, bx, i / k), lerp(az, bz, i / k)); if (c >= 0 && !n.cost[c] && ++bad > 3) return false; } return true; }
  /** Somebody near and in sight who has not spoken for a while; the longer the visitor stands there, the farther off they may be. by: how fast the visitor is walking past, east and south; then only those who will still be near when they have finished. */
  find(by) {
    const { app, p } = this, e = app.cam.matrixWorld.elements, px = e[12], pz = e[14], py = e[13] - 1.6, l = Math.hypot(e[8], e[10]) || 1, fx = -e[8] / l, fz = -e[10] / l, car = p.car, W = app.whirl, reach = NEAR + (by ? 0 : clamp(this.still / 2 - 2, 0, 2.5)); let best = null, bs = 1e9; if (W?.near && Math.hypot(px - W.x, pz - W.z) < 8.7) return null;
    if (!this.groups) this.gather(); if (car) this.seated(car); for (const g of this.groups) { const f = g.m[0], dx = f.x - px, dz = f.z - pz, d = Math.hypot(dx, dz), post = g.k === 'post'; if (d > (post ? SHOUT : f.co ? reach + 1.5 : reach) || (g.k === 'car' ? !car || g.m.some(q => q.c !== car) : car) || Math.abs(f.y - py) > 2 || this.t - g.at < (g.every || (post ? 40 : 75)) || g.m.some(q => !q.on || (q.lead || q).err /* on the way to a counter */) || (g.ready && !g.ready())) continue; if (by) { if (g.k === 'ride' || (!post && (this.t - (g.by ?? -1e3) < 45 || d > NEAR + 1.5))) continue; if (this.off(g, by, WORDS) > 7.5) continue; } const see = (dx * fx + dz * fz) / (d || 1); if (see < .4 && !(g.k === 'car' && this.app.sound.c && this.app.sound.on)) continue; if (g.sees ? !g.sees(px, pz) : !post && g.k !== 'car' && !this.clear(px, pz, f.x, f.z)) continue; const s = d * (1.5 - .5 * see) + Math.random() * 2 + (post ? 2.5 : 0) - (g.fare && g.at < 0 ? 5 : 0) /* once on every ride */; if (s < bs) { bs = s; best = g; } } return best;
  }
  /** Begin: they stop where they are and turn to each other. by: a few words, and they go on with what they are doing. */
  begin(g, by) {
    if (by && g.k !== 'post') g.by = this.t; else g.at = this.t; if (g.k === 'ride') { this.cur = { g, id: g.id, who: g.who, l: g.l, i: -1, t: .35, slow: 4 }; this.voices.load(g.id); return; } if (g.k === 'post') { const f = g.m[0], L = CALLS[f.post], i = f.said = ((f.said ?? Math.floor(Math.random() * L.length)) + 1) % L.length; const k = 'call-' + f.post; this.cur = { g, id: SPOKEN[k] ? k : k + (f.kind.name === 'man' ? '-m' : '-w'), who: { m: f }, l: ['m ' + L[i]], n: i, i: -1, t: .1, call: 1, slow: 1.5 }; this.voices.load(this.cur.id); return; }
    const c = this.choose(g, by); if (!c) return; this.heard[c.id] = (this.heard[c.id] || 0) + 1; this.last[c.id] = this.t; this.cur = { g, id: c.id, who: c.who, l: c.T.l, i: -1, t: by ? .05 : .5, slow: by ? .8 : 4, by }; this.voices.load(c.id); if (by) return; if (g.k === 'walk') (g.m[0].lead || g.m[0]).halt = 1; const all = Object.values(c.who); all.forEach((f, i) => { f.to = all[(i + 1) % all.length]; f.face = f.r; if (g.k === 'stand') { f.r0 ??= f.r; this.turning.add(f); } });
  }
  end(sec) { const c = this.cur; if (!c) return; sec ??= !c.by && !c.call ? 4 + Math.random() * 4 : this.going ? 6 + Math.random() * 5 : c.call ? 1.6 : .8; for (const f of Object.values(c.who)) { f.to = null; { const v = JOINTS.map(i => f.a[i]); this.back.set(f, { t: 1.2, v, w: v.slice(), to: v.slice() }); } f.hy = f.hp = undefined; } if (c.g.k === 'walk') (c.g.m[0].lead || c.g.m[0]).halt = 0; this.cards[0].want = this.cards[1].want = 0; this.voices.hush(0); this.voices.hush(1); if (!c.by) c.g.at = this.t; this.cur = null; this.wait = sec; c.g.done?.(); }
  /** The next line, or nothing more to say. */
  next() {
    const c = this.cur; if (++c.i >= c.l.length) { this.end(); return; } const s = c.l[c.i], f = c.f = c.who[s[0]], text = s.slice(2), o = c.l[c.i + 1]?.[0], p = c.l[c.i - 1]?.[0]; c.to = c.who[o && o !== s[0] ? o : p] || (c.g.me ? this.you : null); c.said = this.voices.say(c.id, c.call ? c.n : c.i, f, c.mouth = this.n++ % 2, c.call ? .95 : c.g.k === 'car' ? .62 + .025 * Math.min(8, f.c.v) : undefined); c.t = c.said ? c.said + (o ? 0 : .5) : reading(text); const w = SPOKEN[c.id]?.[c.i]?.[2]; /* as long as whoever answers waited when it was recorded */ c.gap = !c.said ? .25 : w >= 0 ? Math.max(.01, w) : Math.max(.2, .95 - c.said);
    const [a, b] = this.cards, k = a.want ? b : a; a.want = b.want = 0; this.card(k, f, text, c.call ? SHOUT + 4 : LOST); k.keep = c.g.k === 'car' || this.p.mode === 'ride'; c.g.cue?.(c.i);
  }
  card(k, f, text, far) { const e = k.e, r = document.createRange(); e.style.width = ''; e.textContent = text; r.selectNodeContents(e); e.style.width = Math.ceil(r.getBoundingClientRect().width) + 25 + 'px'; k.w = e.offsetWidth; k.h = e.offsetHeight; k.f = f; k.want = 1; k.far = far; }
  /** A shout from the Social Whirl. Two can be up at once, over whatever else is being said. */
  shout(e) { const i = this.shouts++ % 2, k = this.cards[3 + i]; this.voices.load('whirl-cries'); const s = this.voices.say('whirl-cries', e.i, e.f, 3 + i, .95); this.card(k, e.f, e.text, SHOUT + 4); k.left = s ? s + .3 : reading(e.text) * .8; k.keep = this.p.mode === 'ride'; k.air = 0; }
  /** What is called out at the balloon ascension carries far. While it is exciting nobody near the rope begins to talk. */
  calls(dt, quiet) {
    const A = this.app.ascent, q = this.app.cam.position, { p } = this; if (!A?.on) return false; const d = Math.hypot(q.x - A.foot[0], q.z - A.foot[1]), here = !quiet && d < 70 && (p.mode === 'walk' || (p.mode === 'play' && p.play.now?.id === 'ascent')); if (here && !this.nearA) this.voices.load('ascent'); this.nearA = here;
    for (const e of A.cries.splice(0)) if (here) { const i = this.shouts++ % 2, k = this.cards[3 + i]; this.voices.load('ascent'); const s = this.voices.say('ascent', e.i, e.f, 3 + i, e.loud); this.card(k, e.f, e.text, e.far); k.left = s ? s + .4 : reading(e.text); k.keep = false; k.air = 1; } return here && d < 34 && A.hush;
  }
  /** The conductor calls the stop the car is coming to, whoever else is talking. */
  stops(dt) { const { p, app } = this, k = this.cards[2]; if (k.want && ((this.calling -= dt) <= 0 || p.car !== k.f.c)) k.want = 0; const c = p.car, s = c && c.k === 's' && !c.skip ? c.next : null; if (!s || s === this.called) return; this.voices.load('stops'); const d = s.s - c.s, C = this.cur; if (d > 62 || d < 6 || c.v < 1 || (C?.g.fare && C.i >= 0 && C.gap > 0 && d > 12) /* he lets whoever is speaking finish */) return; const f = app.crowd.carfolk.find(f => f.c === c && f.crew === 1); this.called = s; if (!f) return; const text = STREETS[s.name]; this.calling = Math.max(reading(text), this.voices.say('stops', CALLED.indexOf(s.name), f, 2, .8)) + .6; this.card(k, f, text, SHOUT + 4); k.keep = 1; }
  /** A scene of the play in the amphitheatre: everybody before the stage hears it and can read along, and nobody there talks. The play keeps its own time (comedy.js), so whoever comes late comes in the middle of a line. */
  stage(dt, quiet) {
    const { app, p, voices, cards: [a, b] } = this, S = app.crowd?.show; if (!S?.evening) { this.scene = null; return false; } const q = S.now, c = app.cam.position, [X, Z] = S.into(c.x, c.z), here = !quiet && S.company.near && (p.mode === 'walk' || (p.mode === 'play' && p.play.now?.id === 'stalls')) && Z > .8 && Math.hypot(X, Z) < HOUSE; for (const n of [q, S.next]) if (here && n.lines && this.ready !== n.id) { this.ready = n.id; voices.load('stage-' + n.id); }
    if (!here || !q.lines || S.t > q.len) { if (this.scene) { this.scene = null; a.want = b.want = 0; voices.hush(0); voices.hush(1); this.wait = Math.max(this.wait, 1.5); } return false; }
    if (!this.scene) { if (this.cur) this.end(); this.scene = { id: 'stage-' + q.id, i: -1, left: 0, said: 0 }; } const s = this.scene, l = S.company.line, L = l && l.f >= 0 && q.lines[l.i], u = L ? S.t - L.at : 0;
    if (L && l.i !== s.i) { const k = a.want ? b : a, f = S.company.all[l.f].f; s.i = l.i; s.f = f; s.said = 0; s.left = L.n - u + .8; a.want = b.want = 0; this.card(k, f, L.text, HOUSE + 5); k.keep = false; s.m = this.n++ % 2; } if (L && !s.said) s.said = voices.say(s.id, l.i, s.f, s.m, 2.6, u); if ((s.left -= dt) <= 0) a.want = b.want = 0; return true;
  }
  /** Everything about the talk for this frame. Comes after the crowd has moved and before the picture is drawn. */
  update(dt, quiet) {
    this.t += dt; const { p, app } = this, play = this.stage(dt, quiet) || this.calls(dt, quiet), go = p.mode === 'walk' ? Math.hypot(p.vx, p.vz) : 0; if (go > 1) { this.still = 0; this.going = 1; } else if ((this.still += dt) > STAND && this.going) { this.going = 0; this.wait = Math.min(this.wait, .2); } const c = this.cur, W = app.whirl, talk = (p.mode === 'walk' || p.mode === 'car' || p.mode === 'drive' || (p.mode === 'ride' && p.ride === W?.ride)) && !quiet && !play;
    if (W) { const near = W.near = talk && (p.mode === 'ride' || W.hears(app.cam.position)); if (near && !this.nearW) { this.voices.load('whirl-cries'); if (this.wait > 1) this.wait = 1; } this.nearW = near; for (const e of W.cries.splice(0)) if (near) this.shout(e); for (const k of [this.cards[3], this.cards[4]]) if (k.want && ((k.left -= dt) <= 0 || (!near && !k.air))) k.want = 0; if (near && W.want && !c) { this.begin(W.take()); return this.after(dt); } }
    if (talk) this.stops(dt); else this.cards[2].want = 0; if (c) { const f = c.who[Object.keys(c.who)[0]], q = app.cam.position, d = Math.hypot(f.x - q.x, f.z - q.z), gone = Object.values(c.who).some(f => !f.on); if (!talk || gone || (c.g.k !== 'car' && d > (c.call ? SHOUT + 4 : LOST)) || (c.g.k === 'car' && Object.values(c.who).some(q => q.c !== p.car) /* one of them has got off */)) { if (!c.call && c.g.k !== 'ride' && c.i < c.l.length / 2) { this.heard[c.id]--; this.last[c.id] = this.t - TWICE + 90; /* not heard, so somebody else may tell it before long */ } this.end(1.2); } else if ((c.t = this.timing(c, dt)) <= 0) { if (c.gap > 0 && c.i < c.l.length - 1) { c.t = c.gap; c.gap = 0; } else if (c.i >= 0 && c.g.hold?.(c.i)) { /* something has to happen first */ c.t = 0; this.cards[0].want = this.cards[1].want = 0; } else this.next(); } }
    else if (talk && (this.wait -= dt) <= 0) { this.wait = .35; const by = go > 1 ? [p.vx, p.vz] : null; if (by ? go < 4 : this.still > STAND) { const g = this.find(by); if (g) this.begin(g, by); } }
    this.after(dt);
  }
  after(dt) { this.act(dt); this.ease(dt); for (const k of this.cards) this.put(k, dt); }
  /** When the talk is over head and hand go back to what they were doing, and don't snap. */
  ease(dt) { for (const [f, b] of this.back) { if (f.hy !== undefined || (b.t -= dt) <= 0) { this.back.delete(f); continue; } const a = f.a, k = Math.min(1, dt * (4 + 8 * clamp(.6 - b.t))); JOINTS.forEach((i, j) => { if (a[i] !== b.w[j]) b.to[j] = a[i]; b.v[j] += (b.to[j] - b.v[j]) * k; a[i] = b.v[j]; b.w[j] = a[i]; }); } }
  /** Seconds left of this line. The first one waits a moment for its recording; after that the voice sets the pace. */
  timing(c, dt) { if (c.i < 0 && c.slow > 0 && this.voices.coming(c.id)) { c.slow -= dt; return Math.max(.02, c.t - dt); } const end = c.i === c.l.length - 1 ? .5 : 0; return c.said && c.gap ? Math.min(c.t - dt, this.voices.left(c.mouth) + end) : c.t - dt; }
  /** Bodies and heads: whoever speaks moves a hand, whoever listens looks at them. */
  act(dt) {
    const c = this.cur, cam = this.app.cam.position, t = this.t; this.you.x = cam.x; this.you.y = cam.y - 1.55; this.you.z = cam.z; if (c) { const lead = c.g.k === 'walk' && !c.by && (c.g.m[0].lead || c.g.m[0]); if (lead && lead.wait < 1.2) lead.wait = 1.2; const all = Object.values(c.who), nav = this.app.nav; if (lead) for (const f of all) for (const o of all) { if (f === o || f === lead) continue; const dx = f.x - o.x, dz = f.z - o.z, l = Math.hypot(dx, dz) || 1; if (l < .86) { const X = f.x + dx / l * dt * .35, Z = f.z + dz / l * dt * .35; if (nav.free(f.x, f.z, X, Z)) { f.x = X; f.z = Z; } } }
      for (const f of all) { if (f.busy) { /* eyes and hands are taken: the head goes back to its work */ const a = f.a, k = Math.min(1, dt * 7); if (f.hy !== undefined) { f.hy += (a[23] - f.hy) * k; f.hp += (-a[31] - f.hp) * k; a[23] = f.hy; a[31] = -f.hp; } continue; } const says = f === c.f && c.t > .15 && c.gap > 0, o = f === c.f ? c.to : c.f || f.to, a = f.a, e = f.env = clamp((f.env || 0) + (says ? dt * 4 : -dt * 4), 0, 1), w = t * 2.3 + f.sd * 3;
        if (o && o !== f) { const dir = Math.atan2(-(o.x - f.x), -(o.z - f.z)), me = Math.atan2(-(cam.x - f.x), -(cam.z - f.z)); f.face = dir + clamp(wrap(me - dir), -.55, .55); const h = clamp(wrap(dir - f.r), -1.15, 1.15), up = clamp(Math.atan2(o.y + 1.55 * o.s - f.y - 1.55 * f.s, Math.max(.5, Math.hypot(o.x - f.x, o.z - f.z))), -.55, .45), k = Math.min(1, dt * 5); f.hy = (f.hy ?? a[23]) + (h - (f.hy ?? a[23])) * k; f.hp = (f.hp ?? 0) + (up * .8 - (f.hp ?? 0)) * k; a[23] = f.hy; a[31] = .05 * e * Math.sin(w * 2.1) - f.hp; }
        if (!f.par && !f.talk && !f.full) { const ride = c.g.k === 'ride', sit = c.g.k === 'sit' || c.g.k === 'car'; a[17] = lerp(ride ? a[17] : sit ? .32 : .03, c.call ? .75 + .25 * Math.sin(w) : .14 + .10 * Math.sin(w), e); a[19] = lerp(ride ? a[19] : sit ? .86 : .16, c.call ? 1.1 + .35 * Math.sin(w * 1.3) : 1.62 + .28 * Math.sin(w * 1.3 + 1), e); a[21] = lerp(ride ? a[21] : sit ? .02 : .09, c.call ? .3 : .12, e); } if (c.call && !f.talk && !f.full) a[31] = -.12 * e; } }
    const g = c?.g.fare, C = this.guard = g || this.guard; if (C) { /* the conductor turns to the passenger, and then back to his door */ if (C.r0 === undefined) { C.r0 = C.st[3] || 0; C.st = [...C.st]; } const o = g && Object.values(c.who).find(q => q !== C), d = wrap((o ? Math.atan2(C.st[0] - o.st[0], C.st[2] - o.st[2]) : C.r0) - C.st[3]); C.st[3] += d * Math.min(1, dt * 3); if (!g && Math.abs(d) < .01) this.guard = null; }
    for (const f of this.turning) { const R = f.to ? f.face : f.r0, d = wrap(R - f.r); f.r += d * Math.min(1, dt * 3); Figures.stand(f); if (!f.to && Math.abs(d) < .01) this.turning.delete(f); }
  }
  /** Keep a card over its speaker's head and inside the window. */
  put(k, dt) {
    const f = k.f; if (!f) return; const { app } = this, W = innerWidth, H = innerHeight, v = this.v.set(f.x, f.y + top(f), f.z), d = v.distanceTo(app.cam.position); v.applyMatrix4(app.cam.matrixWorldInverse); const back = v.z > -.15, side = v.x; if (!back) v.applyMatrix4(app.cam.projectionMatrix); let x = back ? (side < 0 ? 0 : W) : (v.x * .5 + .5) * W, y = back ? H * .4 : (-v.y * .5 + .5) * H; const out = back || x < -W * .3 || x > W * 1.3, see = k.want && this.on && (!out || k.keep) ? 1 - smooth(k.far - 4, k.far, d) : 0;
    k.o += clamp(see - k.o, -dt * 7, dt * 9); if (k.o <= .01) { if (!k.want) k.f = null; k.o = 0; k.e.style.visibility = 'hidden'; return; } const m = k.w / 2 + 10, X = clamp(x, m, Math.max(m, W - m)); let Y = clamp(y - 8, k.h + (X > W - 360 - k.w / 2 || W < 700 ? 86 : 14), H - 150); for (const q of this.cards) { if (q === k) break; if (q.o > .05 && Math.abs(X - q.X) < (k.w + q.w) / 2 + 6 && Y > q.Y - q.h - 6 && Y - k.h < q.Y + 6) Y = q.Y - q.h - 8 - k.h > 14 ? q.Y - q.h - 8 : q.Y + k.h + 8; } k.X = X; k.Y = Y; const s = k.e.style; s.visibility = 'visible'; s.opacity = k.o.toFixed(3); s.transform = `translate(${(X - k.w / 2).toFixed(1)}px,${(Y - k.h).toFixed(1)}px)`; s.setProperty('--t', clamp(x - X + k.w / 2, 14, k.w - 14).toFixed(1) + 'px');
  }
}
