// The people in the Penny Arcade and at the four booths beside it, and whatever moves there: the cranks of the picture machines, the punching
// bag and its needle, the old woman of wax, the keys of the piano, the cats of the ball game and the balls thrown at them.
import * as THREE from './three.js';
import { L } from './mat.js';
import { PENNY } from './lines.js';
import { RAG } from './rag.js';
import { Body, Frame, make, over, wait } from './games.js';
import { ROOM, MUTO, BAG, SEER, SCALE, GRIP, PANE, KEYS, WEST, EAST, NORTH, CATS, east } from './arcade.js';
import { clamp, lerp, smooth, TAU } from './util.js';
const PI = Math.PI, M4 = THREE.Matrix4, NIL = new M4().makeScale(0, 0, 0), ease = (k) => smooth(0, 1, k), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), mix = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
/** From a to b by way of v, half-way: an arm can't take every straight line. */
const by = (a, v, b, k) => a.map((p, i) => { const c = 2 * v[i] - (p + b[i]) / 2; return (1 - k) * (1 - k) * p + 2 * k * (1 - k) * c + k * k * b[i]; });
const FL = ROOM.floor;

const crank = () => make(g => { g.mat(L.STEEL, 0x8a8880, 210).box(-.006, -.018, -.018, .010, MUTO.arm + .014, .018); g.rod([.004, MUTO.arm, 0], [.030, MUTO.arm, 0], .007, .007, 7); g.mat(L.TIMBER, 0x5a2e16, 220).push().move(.028, MUTO.arm, 0).rotZ(-PI / 2).lathe([[.010, 0], [.017, .012], [.015, .045], [.018, .066], [0, .074]], 10).pop(); }, 512);
const pear = () => make(g => { g.mat(L.STEEL, 0x6a6862).rod([0, 0, 0], [0, -.12, 0], .006, .006, 6); g.mat(L.CLOTH, 0x6a3a20, 190).push().move(0, -BAG.len - .13, 0).lathe([[0, 0], [.07, .012], [.112, .06], [.122, .12], [.10, .20], [.06, .28], [.028, .335], [.02, .36]], 18).pop(); g.mat(L.PAINT, 0x3a2012); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; g.rod([Math.cos(a) * .123, -BAG.len - .01, Math.sin(a) * .123], [Math.cos(a) * .062, -BAG.len + .15, Math.sin(a) * .062], .003, .003, 4, false); } }, 1024);
const needle = () => make(g => { g.mat(L.PAINT, 0x14100c, 200).box(-.006, -.04, 0, .006, .165, .003, 'k'); g.mat(L.GOLD, 0xffffff).push().rotX(PI / 2).lathe([[.018, 0], [.014, .008], [0, .010]], 12).pop(); }, 256);
const hand = () => make(g => { g.mat(L.PAINT, 0x8c2a20, 200).box(-.005, -.035, 0, .005, .13, .003, 'k'); g.tri([-.011, .125, .003], [.011, .125, .003], [0, .168, .003]); g.mat(L.STEEL, 0x8a8880, 210).push().rotX(PI / 2).lathe([[.014, 0], [.011, .006], [0, .008]], 12).pop(); }, 256);
/** Her head from the neck up, looking along plus z. */
const wax = () => make(g => { const skin = () => g.mat(L.PAINT, 0xe4c2a2, 190); skin().rod([0, -.02, 0], [0, .06, .004], .030, .028, 10); g.push().move(0, .108, .006).scale(.86, 1.08, .96); skin().sphere(0, 0, 0, .078, 16, 12); g.pop(); g.push().move(0, .098, .082).rotX(.2); skin().lathe([[.013, -.016], [.012, 0], [.005, .016]], 8); g.pop(); g.mat(L.PAINT, 0x2a1c14, 230); for (const s of [-1, 1]) g.sphere(s * .027, .122, .073, .0075, 7, 5); g.mat(L.PAINT, 0xb8b2a6); for (const s of [-1, 1]) g.beam([s * .015, .140, .078], [s * .042, .137, .068], .004, .004, [0, 0, 1], false); g.mat(L.PAINT, 0xa8584a).box(-.016, .064, .074, .016, .068, .080, 'k'); g.mat(L.CLOTH, 0xb4b0a8).push().move(0, .125, -.018).sphere(0, 0, 0, .080, 14, 10).pop(); g.mat(L.CLOTH, 0xf4f0e4).push().move(0, .150, -.026).rotX(-.35).lathe([[.092, 0], [.094, .012], [.078, .05], [.04, .078], [0, .085]], 16).pop(); }, 2048);
const armG = () => make(g => { g.mat(L.CLOTH, 0x2a2430).rod([0, 0, 0], [.02, -.19, .10], .050, .040, 9).rod([.02, -.19, .10], [-.11, -.205, .215], .038, .030, 9); g.mat(L.PAINT, 0xf0ead8).rod([-.11, -.205, .215], [-.122, -.206, .226], .034, .034, 9); g.mat(L.PAINT, 0xe4c2a2, 190).push().move(-.146, -.212, .246).rotY(.8).scale(1, .5, 1.5).sphere(0, 0, 0, .028, 9, 7).pop().rod([-.158, -.214, .262], [-.185, -.222, .292], .007, .005, 6); }, 1024);
const slip = () => make(g => { g.mat(L.PAINT, 0xf8f2e0, 160).box(-.034, 0, -.050, .034, .0016, .050); g.mat(L.PAINT, 0x5a4a3a).box(-.024, .0016, -.034, .024, .0018, .004, 'b'); }, 256);
const key = () => make(g => { g.mat(L.PAINT, 0xf6f0e0, 230).box(-KEYS.w / 2 + .0008, -.020, 0, KEYS.w / 2 - .0008, 0, KEYS.len, 'kb'); }, 128);
/** A cat of stuffed canvas on a hinge, with a ruff of yarn all round. */
const cat = (c) => make(g => {
  const h = CATS.h; g.mat(L.TIMBER, 0x5a3c28).box(-.07, 0, -.025, .07, .035, .025); g.mat(L.CLOTH, c, 60).push().move(0, .035, 0).scale(1, 1, .55).lathe([[.05, 0], [.085, .04], [.095, .10], [.075, .18], [.05, .225]], 12).pop(); g.push().move(0, .30, 0).scale(1, .95, .62).sphere(0, 0, 0, .085, 12, 9).pop(); for (const s of [-1, 1]) g.tri([s * .078, .33, .02], [s * .024, .375, .02], [s * .068, h, .0]), g.tri([s * .024, .375, .02], [s * .078, .33, .02], [s * .068, h, .0]);
  g.mat(L.PAINT, c === 0x4a3c34 ? 0xf0d060 : 0x181410); for (const s of [-1, 1]) g.sphere(s * .032, .315, .048, .010, 6, 5); g.mat(L.PAINT, 0x181410); g.tri([-.010, .292, .055], [0, .280, .056], [.010, .292, .055]); for (const s of [-1, 1]) for (const k of [0, 1]) g.beam([s * .016, .286 - k * .008, .053], [s * .07, .292 - k * .020, .046], .002, .002, [0, 0, 1], false);
  g.mat(L.CLOTH, c === 0x4a3c34 ? 0x2a221c : 0xf4ecd8, 50); for (let i = 0; i < 22; i++) { const a = i / 22 * TAU, x = Math.cos(a) * .080, y = .30 + Math.sin(a) * .078; if (Math.sin(a) > .55) continue; g.rod([x * .9, y, -.01], [x * 1.42, .30 + (y - .30) * 1.42, -.012], .010, .002, 4, false); } for (let i = 0; i < 9; i++) { const x = -.085 + i * .021; g.rod([x, .055 + (i % 2) * .012, .03], [x * 1.15, .012, .045], .008, .002, 4, false); }
}, 4096);
const ball = () => make(g => { g.mat(L.PAINT, 0xf0ead6, 80).sphere(0, 0, 0, .037, 10, 8); }, 256);

/** Bend a[22] and a[31] so that the eyes of somebody s tall, standing h above the floor, come to the hood; and how far off to stand. */
export function stoop(s, h, e = [1.452, .262]) {
  const look = .85, at = (a) => { const p = look - a, u = .2 * Math.cos(p) - .09 * Math.sin(p), v = .09 * Math.cos(p) + .2 * Math.sin(p); return [h + s * (.94 + (.53 + u) * Math.cos(a) - v * Math.sin(a)), s * ((.53 + u) * Math.sin(a) + v * Math.cos(a))]; }; let lo = .12, hi = 1.1; for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; at(m)[0] > e[0] ? lo = m : hi = m; } const a = (lo + hi) / 2; return { lean: a, pitch: look - a, off: e[1] + at(a)[1], miss: at(a)[0] - e[0] };
}

export function pennies(G) {
  const { P, nav } = G, r = G.r, F = new Frame({ m: P.pennies.m, l: 4.3, D: ROOM.z1 }), m1 = new M4(), m2 = new M4(), groups = G.groups ||= [];
  /** The frame of a machine against a wall: at() takes a point of the machine into the world, m does the same for a mesh, r is where somebody looks who stands before it. */
  const west = (z, d) => ({ at: (a, b, c) => F.at(ROOM.x0 + d + c, FL + b, z - a), m: F.M.clone().multiply(m1.makeRotationY(PI / 2).setPosition(ROOM.x0 + d, FL, z)), r: F.r + PI / 2 }), eastW = (z, d) => ({ at: (a, b, c) => F.at(east(z) - d - c, FL + b, z + a), m: F.M.clone().multiply(m1.makeRotationY(-PI / 2).setPosition(east(z) - d, FL, z)), r: F.r - PI / 2 }), north = (x, d) => ({ at: (a, b, c) => F.at(x + a, FL + b, ROOM.z1 + d + c), m: F.M.clone().multiply(m1.makeTranslation(x, FL, ROOM.z1 + d)), r: F.r });
  const face = (a, b) => F.r + Math.atan2(-(b[0] - a[0]), -(b[1] - a[1])), put = (kind, x, z, R, o, h = 0) => G.body(kind, ...F.at(x, FL + h, z), R, o), sees = (px, pz) => { const m = F.m, dx = px - m[9], dz = pz - m[11], x = m[0] * dx + m[2] * dz, z = m[6] * dx + m[8] * dz; return z > ROOM.z1 && x > ROOM.x0 && x < east(z) && z < .2 || z >= .2 && z < 5 && Math.abs(x - 3.7) < 2 + z * .35; };
  const say = (k, p, v, rate, at) => G.say(k, p, v, rate, at);

  // ---- the picture machines ----
  const cranks = G.fleet(crank(), 4, 'cranks'), turn = [.4, 0, 2.1, 1.2], muto = WEST.filter(w => w[0] === 'muto').map(w => west(w[1], MUTO.in)), setCrank = (i) => { cranks.setMatrixAt(i, m2.multiplyMatrices(muto[i].m, m1.makeRotationX(turn[i]).setPosition(...MUTO.crank))); };
  const viewer = (i, kind, o, h) => { const M = muto[i], q = stoop(o.s, h), p = M.at(0, h, q.off), b = G.body(kind, p[0], p[1], p[2], M.r, o); return Object.assign(b, { M, i, q, down: 0, v: 0, on: 0, fl: 0, knob: [0, 0, 0] }); };
  const man = viewer(1, 'man', { s: 1.0 }, 0); man.f.a[29] = 1; man.f.a[24] = 0x4a4438;
  const big = viewer(3, 'boy', { s: .84 }, .20), small = put('boy', 1.42, WEST[3][1] - .70, 0, { s: .68 }); { const a = [1.42, WEST[3][1] - .70]; small.f.r = small.home.r = face(a, [ROOM.x0 + MUTO.in + big.q.off, WEST[3][1]]); } big.f.a[29] = small.f.a[29] = 2;
  /** One look: a penny in the slot, the eyes to the hood, the hand on the crank for about a minute. */
  const penny = function* (s) { const pocket = [-.20, .86, -.06], slot = s.M.at(MUTO.slot[0], MUTO.slot[1], MUTO.slot[2] + .02); yield* over(.55, k => { s.hold(-1, pocket, ease(k), 1); s.lean = .06 * k; }); yield* wait(.35); const a = s.into(...slot); yield* over(.6, k => { s.hold(-1, mix(pocket, a, ease(k)), 1, 1); s.lean = lerp(.06, .30, ease(k)); s.pitch = .35 * k; }); say('coin', slot, .8, .95 + r() * .1); yield* wait(.25); };
  const look = function* (s, sec, over1) {
    yield* penny(s); const l0 = s.lean, p0 = s.pitch; yield* over(.7, k => { const e = ease(k); s.lean = lerp(l0, s.q.lean, e); s.pitch = lerp(p0, s.q.pitch, e); s.w[0] = 1 - e; s.on = e; s.down = e; }); for (let t = 0; t < sec && !s.stop;) { const dt = yield; t += dt; s.v += (1.0 + .18 * Math.sin(t * .7 + s.i) - s.v) * Math.min(1, dt * 2.5); } s.stop = 0;
    yield* over(.35, k => { s.v *= 1 - k; }); s.v = 0; if (over1) yield* over1(s); yield* over(.6, k => { const e = 1 - ease(k); s.lean = s.q.lean * e; s.pitch = s.q.pitch * e; s.on = e; s.down = e; }); s.free();
  };
  const watch = (s, dt, t) => { // hands on the crank and on the case, and the cards going by: a thousand to the reel, about sixteen a second
    turn[s.i] += s.v * dt * TAU; const [cx, cy, cz] = MUTO.crank, a = turn[s.i], k = s.M.at(cx + .055, cy + Math.cos(a) * MUTO.arm, cz + Math.sin(a) * MUTO.arm); if (s.on > .01) { s.hold(1, k, s.on); s.hold(-1, s.M.at(...MUTO.rest), s.on); } s.knob = k; if (s.v > .25 && (s.fl -= dt) <= 0) { s.fl = .5 / s.v; say('flutter', s.M.at(0, .95, .1), .55 * Math.min(1, s.v), .92 + .1 * s.v); } s.f.busy = s.down > .5 ? 1 : 0; setCrank(s.i); s.pose(t, dt);
  };
  const manRun = function* () { yield* over(.01, () => { }); for (;;) { yield* look(man, r.range(46, 62)); yield* wait(r.range(2.5, 6)); } };
  // two boys and one penny: the one on the step looks, the other wants to know
  const boys = { k: 'ride', id: 'boxing', l: PENNY.boxing.l, who: { b: small.f, B: big.f }, m: [small.f, big.f], every: 55, sees, ready: () => big.down > .9, cue(i) { if (i === 3 && big.down > .5) big.stop = 1; } }; groups.push(boys);
  const boyRun = function* () { for (;;) { yield* look(big, 1e4, function* () { yield* wait(.1); }); const h = big.home, M = big.M; yield* over(.5, k => { big.f.r = M.r - .95 * ease(k); }); yield* wait(r.range(9, 14)); yield* over(.5, k => { big.f.r = M.r - .95 * (1 - ease(k)); }); void h; } };

  // ---- the punching bag: he can't make the needle go up, and she can ----
  const E = eastW(EAST[0][1], BAG.in), bagM = G.fleet(pear(), 1, 'punching bag'), ndl = G.fleet(needle(), 1, 'needle'), spot = [east(-3.6) - BAG.in - .74, -3.6], aside = [2.62, -4.55], young = put('man', ...spot, E.r, { s: .99 }), girl = put('woman', ...aside, 0, { s: .95 }); young.f.a[29] = 1; young.f.a[24] = 0xe8dcc0; girl.f.a[29] = 1; girl.f.a[30] = 0;
  const U = { a: 0, w: 0, n: 0, to: 0, fall: 0, hit: 0, rang: 0, swap: 0, ask: 0 }, hitAt = [0, 1.42, BAG.z + .115]; girl.f.r = girl.home.r = face(aside, [east(-3.6) - .35, -3.6]);
  const land = (b, v) => { U.w = -(5 + 8 * v); U.to = v; U.fall = 0; U.hit++; const p = U.at = E.at(...hitAt); U.who = b; say('whap', p, .75 + .25 * v, 1.06 - .12 * v); if (v > .95) { say('bell', E.at(0, BAG.dial[1] + .3, 0), .9, 1.06, .16); U.rang++; } };
  /** One blow with the right. v from 0 to 1 is how far the needle goes. */
  const blow = function* (b, v, wide) {
    const R = b.f.r, guard = [-.13, 1.27, -.30], back = wide ? [.36, 1.27, -.04] : [.22, 1.17, -.02], rest = [.13, 1.24, -.30], go = b.into(...E.at(hitAt[0], hitAt[1], hitAt[2])); yield* over(.35, k => { const e = ease(k); b.hold(-1, guard, e, 1); b.hold(1, rest, e, 1); b.lean = .08 * e; }); yield* over(wide ? .55 : .42, k => { const e = ease(k); b.hold(1, mix(rest, back, e), 1, 1); b.f.r = R - (wide ? .55 : .38) * e; b.lean = lerp(.08, -.05, e); });
    yield* over(.17, k => { b.f.r = R + lerp(wide ? -.55 : -.38, .20, k); const q = b.into(...E.at(hitAt[0], hitAt[1], hitAt[2])); b.hold(1, by(back, [.10, 1.18, -.26], q, k ** 1.6), 1, 1); b.lean = lerp(-.05, .20, k); }); void go; land(b, v);
    const s = b.hands[1].slice(); yield* over(.42, k => { const e = ease(k); b.f.r = R + .20 * (1 - e); b.hold(1, mix(s, rest, e), 1, 1); b.lean = lerp(.20, .05, e); }); yield* over(.45, k => { const e = 1 - ease(k); b.w[0] = b.w[1] = e; b.lean = .05 * e; }); b.free();
  };
  /** Walk to a place of the room and turn. */
  const walk = function* (b, to, R, d) { const m = F.m, dx = b.f.x - m[9], dz = b.f.z - m[11], a = [m[0] * dx + m[2] * dz, m[6] * dx + m[8] * dz], n = Math.hypot(to[0] - a[0], to[1] - a[1]), r0 = b.f.r, W = n > .15 ? face(a, to) : r0; yield* over(d, k => { const e = ease(k), q = F.at(lerp(a[0], to[0], e), 0, lerp(a[1], to[1], e)), u = smooth(0, .25, k), v = smooth(.7, 1, k); b.stand(q[0], q[2], r0 + wrap(W - r0) * u); b.f.r += wrap(R - b.f.r) * v; b.walk = k < 1 ? n / d * 6 * k * (1 - k) : 0; }); b.walk = 0; };
  const both = function* (a, b) { let x, y; const p = [a, b], d = [0, 0]; for (;;) { x = yield; p.forEach((g, i) => { if (!d[i]) d[i] = g.next(x).done ? 1 : 0; }); if (d[0] && d[1]) return y; } };
  const duel = { k: 'ride', id: 'punch', l: PENNY.punch.l, who: { m: young.f, w: girl.f }, m: [young.f, girl.f], every: 60, sees, cue(i) { this.wait = i === 0 || i === 3; U.ask = i + 1; }, hold() { return this.wait; }, done() { this.wait = false; U.ask = 9; } }; groups.push(duel);
  const duelRun = function* () {
    const side = [2.46, -2.72], look1 = (at) => face(at, [east(-3.6) - .35, -3.6]); for (;;) {
      // by himself, until somebody comes to listen
      for (let t = r.range(1, 3); !U.ask;) { t -= yield; if (t <= 0 && !U.ask) { yield* blow(young, .30 + .12 * r()); t = r.range(4, 8); } }
      while (U.ask < 1) yield; yield* wait(.5); yield* blow(young, .16); yield* wait(.35); duel.wait = false; while (U.ask < 4) yield; if (U.ask < 9) { yield* wait(.55); yield* both(walk(young, side, look1(side), 1.5), (function* () { yield* wait(.5); yield* walk(girl, spot, E.r, 1.5); })()); yield* blow(girl, 1, 1); yield* wait(.5); duel.wait = false; girl.joy = 1; }
      while (U.ask < 9) yield; yield* wait(3.5); const dist = Math.hypot(young.f.x - F.at(...[spot[0], 0, spot[1]])[0], young.f.z - F.at(spot[0], 0, spot[1])[2]); if (dist > .3) yield* both(walk(girl, aside, look1(aside), 1.7), (function* () { yield* wait(.6); yield* walk(young, spot, E.r, 1.7); })()); U.ask = 0; yield* wait(r.range(2, 4));
    }
  };

  // ---- the fortune ----
  const N = north(NORTH[0][1], SEER.in + .02), head = G.fleet(wax(), 1, 'fortune teller'), arm = G.fleet(armG(), 1, 'fortune teller’s arm'), note = G.fleet(slip(), 1, 'fortune'), ada = put('woman', .56, -6.60, F.r - .30, { s: .96 }), bee = put('woman', 1.20, -6.58, F.r + .55, { s: .93 }), S = { t: 0, run: 0 }; ada.f.a[29] = 0; bee.f.a[29] = 1; ada.f.a[30] = bee.f.a[30] = 0; ada.f.full = 1;
  const fate = { k: 'ride', id: 'fortune', l: PENNY.fortune.l, who: { w: bee.f, W: ada.f }, m: [bee.f, ada.f], every: 60, sees }; groups.push(fate);

  // ---- the desk, the counters ----
  const D = eastW(-1.42, .98), keep = (kind, p, R, post, o = {}) => { const b = G.body(kind, p[0], p[1], p[2], R, { s: o.s }); b.f.post = post; groups.push({ k: 'post', m: [b.f] }); return Object.assign(b, { reachTo: o.to, turn: o.turn || 0, bow: o.bow || .12 }); }, white = (b) => { b.f.a[24] = 0xf2eee2; b.f.a[26] = 0xf4f0e6; b.f.a[29] = b.f.kind.name === 'man' ? 2 : 3; return b; };
  const teller = keep('man', D.at(-.05, 0, -.56), D.r + PI, 'change', { s: .98, to: [.24, 1.10, -.34] }); teller.f.a[29] = 3; const tend = [teller], K = {}; for (const k of P.keepers || []) { const b = K[k.post] = keep(k.kind, k.at, k.ry + PI, k.post, { s: k.kind === 'man' ? 1 : .95, to: k.post === 'keepsakes' ? [.07, 1.28, -.42] : k.post === 'popcorn' ? [.10, 1.18, -.46] : [.12, .86, -.44], bow: k.post === 'cones' ? .5 : .12, turn: { popcorn: 1.35, cones: 1.45, keepsakes: PI - .2 }[k.post] }); if (k.post !== 'cats') { white(b); tend.push(b); } else { b.f.a[29] = 1; b.f.a[24] = 0x5a2a24; } }
  /** Now and then to the wares and back. */
  const mind = function* (b) { const R = b.home.r; yield* wait(r.range(1, 7)); for (;;) { if (b.turn) yield* over(.7, k => { b.f.r = R + b.turn * ease(k); }); yield* over(.6, k => { b.hold(1, b.reachTo, ease(k), 1); b.lean = b.bow * ease(k); b.pitch = .30 * ease(k); }); for (let t = r.range(1.5, 3), u = 0; u < t;) { u += yield; b.hold(1, [b.reachTo[0] + .06 * Math.sin(u * 3.1), b.reachTo[1] + .02 * Math.sin(u * 5), b.reachTo[2]], 1, 1); } yield* over(.5, k => { const e = 1 - ease(k); b.w[1] = e; b.lean = b.bow * e; b.pitch = .30 * e; }); b.free(); if (b.turn) yield* over(.7, k => { b.f.r = R + b.turn * (1 - ease(k)); }); yield* wait(r.range(4, 11)); } };

  // ---- the piano ----
  const pianoN = north(NORTH[1][1], .33), keys = G.fleet(key(), KEYS.n, 'piano keys'), down = new Float32Array(KEYS.n), want = new Float32Array(KEYS.n), setKey = (i) => keys.setMatrixAt(i, m2.multiplyMatrices(pianoN.m, m1.makeRotationX(down[i] * .055).setPosition((i + .5 - KEYS.n / 2) * KEYS.w, KEYS.y, KEYS.z - KEYS.len))); for (let i = 0; i < KEYS.n; i++) setKey(i); const piano = G.piano = { at: pianoN.at(0, 1.1, -.1), t: 0, on: true };

  // ---- what the visitor may take over: who has it makes room ----
  const V = { muto, bag: E, seer: N, piano: pianoN, scale: west(WEST[4][1], SCALE.in), grip: eastW(EAST[1][1], GRIP.in), cards: [west(WEST[5][1], PANE.in), eastW(EAST[2][1], PANE.in), north(NORTH[2][1], PANE.in)] }, dials = G.fleet(hand(), 2, 'dial hands'), dial = [0, -2.2], T1 = new M4(), setDials = () => [[V.scale, SCALE], [V.grip, GRIP]].forEach(([W, d], i) => dials.setMatrixAt(i, m2.multiplyMatrices(W.m, m1.makeRotationX(d.tilt).setPosition(...d.dial)).multiply(T1.makeRotationZ(-dial[i]).setPosition(0, 0, d.face)))), off = {};
  const aside1 = (b, x, z, look) => { const q = F.at(x, FL, z); b.free(); Object.assign(b, { lean: 0, pitch: 0, walk: 0, joy: 0, yaw: 0, look: 0, stride: 0 }); b.stand(q[0], q[2], face([x, z], look)); b.f.y = q[1]; b.f.busy = 0; }, home = (b) => { b.free(); b.lean = b.pitch = b.walk = 0; b.stand(b.home.x, b.home.z, b.home.r); b.f.y = b.home.y; };
  const scripts = [], again = (i, s) => { scripts[i] = s; s.next(); };
  G.zone('arcade', F.at(2.2, FL, -4), 48, { bodies: [man, big, small, young, girl, ada, bee, ...tend], meshes: [cranks, bagM, ndl, head, arm, note, keys, dials], S: [man, big, small, young, girl, ada, bee, ...tend], U, cranks: [man, big], V, S1: S, F, dial, turn, setCrank, land,
    take(id, i) { if (id === 'muto' && i === 1) { off[0] = 1; man.on = man.down = man.v = 0; aside1(man, 1.86, -2.62, [.45, -2.15]); } if (id === 'muto' && i === 3) { off[1] = 1; big.on = big.down = big.v = 0; aside1(big, 1.92, -4.02, [.45, -4.05]); } if (id === 'bag') { const at = [east(-3.6) - .35, -3.6]; off[2] = 1; aside1(young, 2.40, -2.70, at); aside1(girl, 2.55, -4.62, at); } if (id === 'seer') { S.guest = 1; S.t = 14; aside1(ada, .56, -5.86, [.86, -7.7]); aside1(bee, 1.42, -5.90, [.86, -7.7]); } },
    give(id, i) { if (id === 'muto' && i === 1) { off[0] = 0; home(man); again(0, manRun()); } if (id === 'muto' && i === 3) { off[1] = 0; home(big); again(1, boyRun()); } if (id === 'bag') { off[2] = 0; home(young); home(girl); U.ask = 0; duel.wait = false; again(2, duelRun()); } if (id === 'seer') { S.guest = 0; home(ada); home(bee); } },
    reset() { for (const b of this.bodies) { b.free(); b.lean = b.pitch = b.walk = b.joy = b.yaw = b.look = 0; b.stand(b.home.x, b.home.z, b.home.r); b.f.y = b.home.y; b.f.busy = 0; } for (const s of [man, big]) { s.on = s.down = s.v = s.stop = 0; } Object.assign(U, { a: 0, w: 0, n: 0, to: 0, ask: 0 }); duel.wait = false; scripts.length = 0; scripts.push(manRun(), boyRun(), duelRun(), ...tend.map(mind)); for (const s of scripts) s.next(); for (let i = 0; i < 4; i++) setCrank(i); setDials(); },
    step(dt, t) {
      scripts.forEach((s, i) => { if (!off[i]) s.next(dt); }); setDials(); watch(man, dt, t); watch(big, dt, t); small.look = .8; small.yaw = 0; small.pitch = -.18; small.pose(t, dt);
      // the bag hangs like a pendulum, the needle jumps and sinks back
      const amp = U.keep ? Math.hypot(U.a, U.w / 5.37) : 0; U.w += (-9.81 / .34 * Math.sin(U.a) - (!U.keep || amp > U.keep + .05 ? 2.3 : amp < U.keep ? -1.2 : 0) * U.w) * dt; // for the visitor it goes on swinging
      U.a = clamp(U.a + U.w * dt, -1.15, .8); if (U.a <= -1.15 && U.w < 0) U.w *= -.35; bagM.setMatrixAt(0, m2.multiplyMatrices(E.m, m1.makeRotationX(-U.a).setPosition(0, BAG.top + .02, BAG.z))); if (U.n < U.to) { U.n = Math.min(U.to, U.n + dt * 7); if (U.n >= U.to) U.to = 0; } else if ((U.fall += dt) > .9) U.n = Math.max(0, U.n - dt * .55); ndl.setMatrixAt(0, m2.multiplyMatrices(E.m, m1.makeRotationZ(-(-2.2 + 4.4 * U.n)).setPosition(0, BAG.dial[1], -.040)));
      for (const b of [young, girl]) { b.look = 0; b.pitch = 0; b.pose(t, dt); }
      // she turns her head and passes her hand over the cards; then one falls into the tray
      S.t = S.guest ? Math.min(14, S.t + dt * 1.3) : S.t + dt; const run = S.t % 15, q = smooth(1, 2.2, run) * (1 - smooth(8, 9.5, run)); if (run < dt * 1.5) say('coin', N.at(.3, 1, .3), .5, 1.1); if (S.run !== (q > .02)) { S.run = q > .02; if (!S.run) say('lay', N.at(...SEER.tray), .5, 1.5); } head.setMatrixAt(0, m2.multiplyMatrices(N.m, m1.makeRotationY(q * .42 * Math.sin(S.t * 1.05)).multiply(new M4().makeRotationX(.10 + .26 * q)).setPosition(...SEER.neck))); arm.setMatrixAt(0, m2.multiplyMatrices(N.m, m1.makeRotationY(q * .34 * Math.sin(S.t * 1.7)).setPosition(...SEER.arm)));
      ada.lean = .04; ada.pitch = .36; ada.hold(1, [.075, 1.225, -.27], 1, 1); ada.hold(-1, [-.075, 1.215, -.27], 1, 1); ada.pose(t, dt); bee.pose(t, dt); { const p = ada.palm(1, [-.02, 0, -.02]), o = ada.palm(-1, [.02, 0, -.02]); note.setMatrixAt(0, ada.f.on ? m1.makeRotationY(ada.f.r).multiply(m2.makeRotationX(.75)).setPosition((p[0] + o[0]) / 2, (p[1] + o[1]) / 2 + .02, (p[2] + o[2]) / 2) : NIL); }
      for (const b of tend) b.pose(t, dt);
      piano.t = piano.play ? piano.play() : piano.t + dt; piano.on = piano.t < 2 * RAG.length; if (piano.t > 2 * RAG.length + 24 && !piano.play) { piano.t = 0; piano.on = true; } want.fill(0); if (piano.on) for (const i of RAG.at(piano.t % RAG.length)) want[i] = 1; for (let i = 0; i < KEYS.n; i++) if (down[i] !== want[i]) { const d = want[i] - down[i]; down[i] = Math.abs(d) < .03 ? want[i] : down[i] + d * Math.min(1, dt * 28); setKey(i); } keys.instanceMatrix.needsUpdate = true;
      for (const m of [cranks, bagM, ndl, head, arm, note, dials]) m.instanceMatrix.needsUpdate = true;
    } });

  if (P.booth4?.['BALL GAME']) ballgame(G, K.cats);
  void nav; return G;
}

/** Three balls, twelve cats: a man throws, she claps, and when the balls are gone the keeper lays out three new ones and pulls the cats up again. */
function ballgame(G, keeper) {
  const { P } = G, r = G.r, B = new Frame({ m: P.booth4['BALL GAME'].m, l: 4.2, D: -CATS.deep }), m1 = new M4(), m2 = new M4(), fur = [0xe0d2ac, 0x4a3c34].map(c => G.fleet(cat(c), 6, 'cats')), balls = G.fleet(ball(), 3, 'throwing balls', true), at = B.at.bind(B), gy = (x, z) => Math.max(...[-.16, 0, .08].map(d => { const q = at(x, 0, z + d); return P.H(q[0], q[2]); })) + .004;
  const x0 = -.45, z0 = .46, feet = at(x0, 0, z0), man = G.body('man', feet[0], gy(x0, z0), feet[2], B.r, { s: 1.0 }), w = at(.42, 0, .62), she = G.body('woman', w[0], gy(.42, .62), w[2], B.r + .22, { s: .94 }); man.f.a[29] = 2; man.f.a[24] = 0xd8d0bc; she.f.a[29] = 1; she.f.a[30] = 0;
  const C = Array.from({ length: 12 }, (_, i) => ({ x: (i % 6 - 2.5) * CATS.gap, y: CATS.rows[i / 6 | 0], a: 0, w: 0, hit: 0 })), tray = (i) => at(-.40 + i * .076, 1.025, -.15), Q = [0, 1, 2].map(i => ({ m: 'tray', p: tray(i), v: [0, 0, 0], t: 0 })), base = B.M.clone(), set = (i) => { const c = C[i]; fur[(i + (i / 6 | 0)) % 2].setMatrixAt(i >> 1, m2.multiplyMatrices(base, m1.makeRotationX(-c.a).setPosition(c.x, c.y, CATS.z))); }, st = { down: 0, thrown: 0 }, turn = { a: man, b: she, F: B };
  const throwing = function* () {
    yield* wait(1); for (;;) {
      for (let i = 0; i < 3; i++) {
        // take one from the counter
        const b = Q[i], t0 = b.p, r0 = man.f.r; yield* over(.6, k => { const e = ease(k); man.f.r = r0 + (B.r - r0) * Math.min(1, k * 2); man.hold(1, [t0[0], t0[1] + .03, t0[2]], e); man.lean = .30 * e; man.pitch = .30 * e; }); b.m = 'hand'; const h0 = man.into(...t0), up = [.12, 1.22, -.28]; yield* over(.45, k => { const e = ease(k); man.hold(1, mix(h0, up, e), 1, 1); man.lean = .30 * (1 - e); man.pitch = .30 * (1 - e); }); yield* wait(r.range(.35, .9));
        const left = C.map((c, j) => j).filter(j => !C[j].hit), c = C[r.pick(left)], good = r.chance(.52), T = good ? at(c.x + r.gauss() * .02, c.y + .22 + r.gauss() * .03, CATS.z + .05) : at(c.x + (r.chance(.5) ? 1 : -1) * (.24 + r() * .06), c.y + .20 + r() * .5, CATS.z - .50), back = [.34, 1.72, .14], top = [.16, 1.88, -.30], out = [.12, 1.58, -.50], R = B.r + Math.atan2(-(c.x - x0), 4.6);
        yield* over(.42, k => { const e = ease(k); man.hold(1, by(up, [.15, 1.50, -.10], back, e), 1, 1); man.hold(-1, [-.20, 1.30, -.36], e, 1); man.lean = -.12 * e; man.stride = .55 * e; man.f.r = R - .42 * e; }); let gone = 0; yield* over(.17, k => { const p = k < .5 ? mix(back, top, k * 2) : mix(top, out, k * 2 - 1); man.hold(1, p, 1, 1); man.lean = lerp(-.12, .24, k); man.f.r = R + lerp(-.42, .16, k); man.w[0] = 1 - k; if (k > .72 && !gone) { gone = 1; b.m = 'fly'; b.p = man.palm(1); b.a = b.p.slice(); b.T = T; b.t = 0; b.d = Math.hypot(T[0] - b.p[0], T[2] - b.p[2]) / 13.5; b.c = good ? c : null; st.thrown++; } });
        yield* over(.40, k => { const e = ease(k); man.hold(1, mix(out, [-.12, 1.05, -.32], e), 1, 1); man.lean = lerp(.24, .12, e); man.f.r = R + lerp(.16, .22, e); }); yield* over(.50, k => { const e = 1 - ease(k); man.w[1] = e; man.lean = .12 * e; man.stride = .55 * e; man.f.r = R + .22 * e; }); man.free(); man.stride = 0; yield* wait(r.range(.6, 1.5));
      }
      yield* wait(1.2); st.ask = 1; while (st.ask) yield; yield* wait(r.range(.8, 2));
    }
  };
  /** The keeper: over to the tray with three balls, then a pull on the cord. */
  const serving = function* () { const h = keeper.home, R = h.r, go = function* (x, z, turn, d) { const a = [keeper.f.x, keeper.f.z], r0 = keeper.f.r, q = at(x, 0, z), n = Math.hypot(q[0] - a[0], q[2] - a[1]); yield* over(d, k => { const e = ease(k); keeper.stand(lerp(a[0], q[0], e), lerp(a[1], q[2], e), r0 + wrap(turn - r0) * e); keeper.walk = k < 1 ? n / d * 6 * k * (1 - k) : 0; }); keeper.walk = 0; }; for (;;) { while (!st.ask) yield; yield* go(-.17, -.82, R, 1.7); yield* over(.6, k => { const p = tray(1); keeper.hold(1, [p[0], p[1] + .05, p[2]], ease(k)); keeper.lean = .52 * ease(k); keeper.pitch = .3 * ease(k); }); Q.forEach((b, i) => { b.m = 'tray'; b.p = tray(i); }); say('drop', .35); yield* over(.5, k => { const e = 1 - ease(k); keeper.w[1] = e; keeper.lean = .52 * e; keeper.pitch = .3 * e; }); keeper.free(); if (C.some(c => c.hit)) { yield* go(1.62, -1.15, R, 2.0); yield* over(.4, k => keeper.hold(-1, [-.24, 1.72, -.10], ease(k), 1)); C.forEach(c => { if (c.hit) c.up = 1; }); say('clack', .6); yield* over(.3, k => keeper.hold(-1, [-.24, lerp(1.72, 1.30, k), -.10], 1, 1)); yield* over(.5, k => { keeper.w[0] = 1 - ease(k); }); keeper.free(); } else yield* go(1.62, -1.15, R, 2.0); st.ask = 0; } }, say = (k, v, rate = 1, p = at(0, 1.4, CATS.z)) => G.say(k, p, v, rate);
  /** A ball the visitor has thrown goes where it was thrown. Half of what looks like a cat is yarn, and a ball goes through that. */
  const air = (b, dt) => {
    const m = B.m, own = (p) => { const x = p[0] - m[9], y = p[1] - m[10], z = p[2] - m[11]; return [m[0] * x + m[2] * z, y, m[6] * x + m[8] * z]; }, o = own(b.p); b.v[1] -= 9.81 * dt; for (let j = 0; j < 3; j++) b.p[j] += b.v[j] * dt; const q = own(b.p), v = Math.hypot(...b.v), stop = (k, f) => { b.m = 'drop'; b.t = 0; b.v = [m[6] * k + (r() - .5) * .6, .4 + r() * .8, m[8] * k + (r() - .5) * .6]; b.told = f; };
    if (o[2] > CATS.z + .05 && q[2] <= CATS.z + .05) { for (const c of C) { const dx = Math.abs(q[0] - c.x), dy = q[1] - c.y; if (c.hit || dy < -.02 || dy > .44) continue; if (dx < .098) { c.hit = 1; b.cat = c; c.w = 2 + v * .28; c.a = .02; st.down++; say('whump', .7, 1.25, b.p); stop(.7, 'cat'); return; } if (dx < .15) { c.a = .10; c.brush = 1; b.told = 'yarn'; say('whump', .25, 1.7, b.p); } } for (const y of CATS.rows) if (Math.abs(q[1] - y + .02) < .055) { say('knock', .7, .8, b.p); stop(1.4, b.told || 'shelf'); return; } }
    if (q[2] < .35 - CATS.deep || Math.abs(q[0]) > 1.95 || q[1] > 2.9) { say('whump', .8, .95, b.p); stop(.6, b.told || 'curtain'); } else if (q[1] < .05) { say('knock', .4, .6, b.p); stop(.3, b.told || 'floor'); }
  };
  const scripts = []; for (let i = 0; i < 12; i++) set(i);
  G.zone('ballgame', at(0, 1, -1), 60, { bodies: [man, she, keeper], meshes: [...fur, balls], S: [man, she, keeper], C, Q, st, trayAt: tray, turn, gy,
    fresh() { G.rest(turn); C.forEach(c => { c.up = c.hit; }); Q.forEach((b, i) => { b.m = 'tray'; b.p = tray(i); }); scripts[0] = throwing(); scripts[0].next(); },
    reset() { for (const b of this.bodies) { b.free(); b.lean = b.pitch = b.walk = b.joy = b.stride = 0; b.stand(b.home.x, b.home.z, b.home.r); b.f.y = b.home.y; } C.forEach((c, i) => { c.a = c.w = c.hit = c.up = 0; set(i); }); Q.forEach((b, i) => { b.m = 'tray'; b.p = tray(i); }); st.ask = 0; scripts.length = 0; scripts.push(throwing(), serving()); for (const s of scripts) s.next(); },
    step(dt, t) {
      scripts.forEach((s, i) => { if (i || !turn.guest) s.next(dt); }); she.look = .5; she.yaw = turn.guest ? .1 : -.1; for (const b of this.bodies) b.pose(t, dt);
      C.forEach((c, i) => { if (c.brush && !c.hit) { c.a = Math.max(0, c.a - dt * .5); if (!c.a) c.brush = 0; } else if (c.up) { c.a = Math.max(0, c.a - dt * 6); if (!c.a) c.up = c.hit = c.w = 0; } else if (c.hit && c.a < 1.45) { c.w += (4 + 16 * Math.sin(c.a)) * dt; c.a += c.w * dt; if (c.a >= 1.45) { c.a = 1.45; if (c.w > 1.5) say('thump', .5, 1.5, at(c.x, c.y, CATS.z - .2)); } } else return; set(i); });
      Q.forEach((b, i) => {
        if (b.m === 'hand') b.p = (turn.guest || man).palm(1, [0, -.02, -.02]); else if (b.m === 'air') air(b, dt); else if (b.m === 'fly') { b.t += dt; const k = Math.min(1, b.t / b.d); b.p = mix(b.a, b.T, k); b.p[1] += 4.905 * b.d * b.d * k * (1 - k); if (k >= 1) { b.m = 'drop'; b.t = 0; b.v = [(r() - .5) * .8, .6 + r() * .8, 0]; const q = B.m, n = .7 + r(); b.v[0] += q[6] * n; b.v[2] = q[8] * n; if (b.c) { b.c.hit = 1; b.c.w = 5; b.c.a = .02; st.down++; she.joy = 1; say('whump', .6, 1.25, b.p); } else say('whump', .8, .95, b.p); } }
        else if (b.m === 'drop') { b.t += dt; b.v[1] -= 9.81 * dt; for (let j = 0; j < 3; j++) b.p[j] += b.v[j] * dt; const y = B.m[10] + .04; if (b.p[1] < y) { b.p[1] = y; if (b.v[1] < -1) { say('knock', .25 * Math.min(1, -b.v[1] / 4), .6, b.p); b.v[1] *= -.38; } else b.v[1] = 0; b.v[0] *= .6; b.v[2] *= .6; } }
        balls.setMatrixAt(i, m1.makeTranslation(...b.p)); });
      for (const m of [...fur, balls]) m.instanceMatrix.needsUpdate = true;
    } });
}
