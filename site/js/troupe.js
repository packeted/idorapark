// People of the comedy company who entertain between the band's pieces: four couples and the two who lead them, on a low stage before the band. They come out of the
// doorway on the right, dance, bow and go off again. Every dance is a function of the beat: where somebody is, which way they face and what arms and legs do. All of it is made up.
import * as THREE from './three.js';
import { L } from './mat.js';
import { Geo } from './geo.js';
import { Figures, Pose } from './people.js';
import { Body, reach } from './games.js';
import { fleet } from './rides1.js';
import { APRON } from './bandstand.js';
import { M_HOLD, W_HOLD } from './rinkshow.js';
import { RNG, clamp, lerp, smooth, TAU } from './util.js';
const PI = Math.PI, ease = (k) => (k = clamp(k)) * k * (3 - 2 * k), wrap = (a) => a - TAU * Math.round(a / TAU), M4 = new THREE.Matrix4(), NIL = new THREE.Matrix4().makeScale(0, 0, 0), Q4 = new THREE.Quaternion(), EU = new THREE.Euler(), P3 = new THREE.Vector3(), X1 = new THREE.Vector3(1, 1, 1), DN = new THREE.Vector3(0, -1, 0), D3 = new THREE.Vector3();
/** Angles of the joints in the order of Pose.set: hips, knees, shoulders, elbows, arms out, lean, turn and nod of the head. */
const STAND = [.02, -.02, .04, .04, .05, .05, .25, .25, .10, .10, 0, 0, 0], SKIRTS = [.02, -.02, .05, .05, .12, .12, .42, .42, .62, .62, 0, 0, -.03], CLASP = [.02, -.02, .05, .05, .52, .52, 1.18, 1.18, -.12, -.12, 0, 0, -.05], AKIMBO = [.02, -.02, .05, .05, -.30, -.30, 1.45, 1.45, .62, .62, 0, 0, -.03], LINK = [.02, -.02, .05, .05, -.16, -.16, .10, .10, 1.36, 1.36, -.02, 0, -.06], ARMSUP = [.03, -.05, .05, .08, 2.55, 2.55, .15, .15, .50, .50, -.07, 0, -.18], KNEEL = [1.46, -.10, 1.50, 1.60, 1.0, .1, .25, .5, 1.0, .45, .04, 0, -.10], BOW = [.10, .14, .10, .16, .02, .62, .25, 1.55, .12, -.08, .92, 0, .35], CURTSY = [.50, -.24, .88, .82, .15, .15, .42, .42, .68, .68, .22, 0, .30], PARASOL = [.02, -.02, .05, .05, -.30, .35, 1.45, 1.75, .62, .02, 0, 0, -.03], CLAPS = [.02, -.02, .05, .05, .64, .64, 1.4, 1.4, -.03, -.03, .02, 0, 0], FLIP = [.80, -.62, .10, .25, 3.0, 3.0, .05, .05, .06, .06, -.10, 0, .30];
/** From inside the doorway to the top of the steps. */
const WAY = [[9.75, -4.7], [9.75, -2.6], [9.7, 1.4], [9.35, 3.4], [8.6, 4.06], [5.5, 4.10], [4.5, 4.08], [4.15, 3.5]], SEG = WAY.slice(1).map((b, i) => Math.hypot(b[0] - WAY[i][0], b[1] - WAY[i][1])), LONG = SEG.reduce((a, b) => a + b);
const way = (u) => { let i = 0; while (i < SEG.length - 1 && u > SEG[i]) u -= SEG[i++]; const a = WAY[i], b = WAY[i + 1], k = clamp(u / SEG[i]); return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), Math.atan2(b[0] - a[0], b[1] - a[1])]; };
/** The line in which they bow, and the one in which they kick. */
const BOWS = [0, 4, 1, 5, 9, 8, 2, 6, 3, 7], ROW = [0, 4, 1, 5, 2, 6, 3, 7];

// ---- steps: what the legs do on beat b ---------------------------------------------------------------------
const legs = (o, b, f) => { const n = Math.floor(b), u = b - n; f(n, u, Math.sin(PI * Math.min(1, u * 1.1)), o.p); };
/** Knee up, kick, the other knee up, kick. */
const kick = (o, b, hi) => legs(o, b, (n, u, e, p) => { const g = (n >> 1) & 1, up = n & 1; p[g] = (up ? 1 : .8) * hi * e; p[2 + g] = up ? .08 + .4 * (1 - e) : 1.5 * e; p[1 - g] = .05; p[3 - g] = .08 + .16 * (1 - e); p[10] = -.03 - .06 * e * up; o.air = .055 * e; });
/** A hop from one foot to the other. */
const skip = (o, b, k = 1) => legs(o, b, (n, u, e, p) => { const g = n & 1; p[g] = .74 * e * k; p[2 + g] = 1.05 * e * k; p[1 - g] = -.10 * e; p[3 - g] = .08 + .14 * (1 - e); o.air = .085 * e * k; });
/** Soft shoe: tap in front, brush back, the other foot. */
const soft = (o, b) => legs(o, b, (n, u, e, p) => { const g = n & 1, a = Math.sin(PI * clamp(u * 2)), r = Math.sin(PI * clamp(u * 2 - 1)); p[g] = .46 * a - .24 * r; p[2 + g] = .04 + .85 * r; p[1 - g] = .05; p[3 - g] = .16 - .10 * a; o.air = .02 * Math.abs(Math.sin(TAU * u)); });
/** From side to side, a bar each way. */
const sway = (o, b, n = 3) => { const w = Math.sin(PI * b / n), p = o.p; o.X += .13 * w; o.tilt = .045 * w; p[0] = .02 + .16 * Math.max(0, w); p[2] = .05 + .22 * Math.max(0, w); p[1] = .02 + .16 * Math.max(0, -w); p[3] = .05 + .22 * Math.max(0, -w); };
/** Steps to one side and back. */
const vine = (o, b) => legs(o, b, (n, u, e, p) => { const g = n & 1; p[g] = .42 * e * (n & 2 ? -.6 : 1); p[2 + g] = .10 + .40 * e; p[1 - g] = -.05 * e; p[3 - g] = .12 + .08 * (1 - e); o.air = .03 * e; });
/** Closed hold: a whole turn in two bars. */
const waltz = (o, man, x, z, b, dir = 1) => { const n = b / 3, h = dir * PI * (n + .055 * Math.sin(TAU * n)), s = man ? -1 : 1, d = .225, w = Math.sin(PI * n), e = man ? 1 : -1, p = o.p, B = man ? M_HOLD : W_HOLD; o.X = x + s * (Math.sin(h) * d - Math.cos(h) * .05); o.Z = z + s * (Math.cos(h) * d + Math.sin(h) * .05); o.h = man ? h : h + PI; for (let i = 0; i < 13; i++) p[i] = B[i]; p[0] += e * w * .28; p[1] -= e * w * .28; p[2] += .3 * Math.max(0, e * w); p[3] += .3 * Math.max(0, -e * w); o.air = .02 * Math.abs(Math.sin(PI * b)); o.fast = 1; o.hold = 1; };
/** Under the partner's arm: he stands, she turns, one turn in n beats. */
const twirl = (o, man, x, z, b, n = 6) => { o.X = x + (man ? .26 : -.26); o.Z = z + (man ? -.12 : .05); set(o, man ? STAND : SKIRTS); if (man) { o.h = -.35; sway(o, b); o.X = x + .26; } else { const k = b / n; o.h = TAU * (Math.floor(k) + ease(k % 1)); vine(o, b); o.spread = .10; o.fast = 1; } o.arch = [x - .26, z + .05]; };
const set = (o, q) => { for (let i = 0; i < 13; i++) o.p[i] = q[i]; };
export { STAND, SKIRTS, CLASP, AKIMBO, LINK, ARMSUP, KNEEL, BOW, CURTSY, PARASOL, CLAPS, FLIP, legs, kick, skip, soft, sway, vine, waltz, twirl, set, ease, wrap };
/** Head over heels: the whole body turned about its middle, which is higher while the hands are on the floor. */
export function over(f, y, q) { const c = Math.cos(f.r), s = Math.sin(f.r), e = Math.cos(-q), n = Math.sin(-q), k = f.s, a = f.a, h = lerp(.95, 1.10, Math.sin(q / 2) ** 2) * k; const X = [c, 0, -s], Y = [s * n, e, c * n], Z = [s * e, -n, c * e]; for (let i = 0; i < 3; i++) { a[i * 4] = X[i] * k; a[i * 4 + 1] = Y[i] * k; a[i * 4 + 2] = Z[i] * k; a[i * 4 + 3] = [f.x, y + h, f.z][i] - Y[i] * k * .92; } }
const PACE = new Float32Array(32);
/** Performer o, who was at X, Z before this frame, does with body and limbs what g asks for. walk: the legs carry them; swift: how quickly the joints follow; floor: how high it is there. */
export function settle(o, g, X, Z, walk, swift, dt, show, floor) {
  const { f, now } = o, a = f.a, moved = Math.hypot(o.X - X, o.Z - Z); o.sp += ((dt ? moved / dt : 0) - o.sp) * Math.min(1, dt * 10); if (walk && !g.roll && o.sp > .25) { const W = PACE; o.ph += moved * 3.5 / f.s; Pose.walk(W, o.ph, clamp(o.sp / 1.2, .3, 1.25)); for (let i = 0; i < 4; i++) g.p[i] = W[12 + i]; if (!g.par && !g.walk) for (let i = 4; i < 11; i++) g.p[i] = W[12 + i]; g.air = 0; swift = 24; }
  const k = 1 - Math.exp(-dt * (g.roll ? 30 : swift)); for (let i = 0; i < 13; i++) now[i] += (g.p[i] - now[i]) * k; Pose.set(a, ...now); o.spread = lerp(o.spread || 0, g.spread, Math.min(1, dt * 8)); a[30] = g.par ? 1 : o.man ? 0 : o.spread;
  let low = 9; for (let i = 0; i < 2; i++) { const H = now[i], S = H - now[2 + i], kn = .92 - .43 * Math.cos(H), y = kn - .42 * Math.cos(S); low = Math.min(low, kn - .06, y - .07 * Math.cos(S) + Math.min(0, .15 * Math.sin(S))); } o.lift = -low; o.y += (floor - o.y) * Math.min(1, dt * 14); const [x, z] = show.at(o.X, o.Z); f.x = x; f.z = z; f.r = show.r + PI + o.h; f.y = o.y + o.lift * f.s + g.air; o.tilt = lerp(o.tilt || 0, g.tilt, Math.min(1, dt * 12));
  if (g.roll) over(f, o.y, g.roll); else if (Math.abs(o.tilt) > .004) Figures.tilt(f, o.tilt); else Figures.stand(f);
}

// ---- dances: performer i on beat b. 0-3 men, 4-7 their partners, 8 the lady and 9 the gentleman who lead ------------------------------------
const DANCE = {
  summer(o, i, b) {
    const c = i & 3, man = i < 4, sx = [-3.5, -1.95, 1.95, 3.5][c]; if (i < 8) {
      if (b < 96) { set(o, man ? STAND : PARASOL); o.par = !man; o.X = sx + (man ? -.29 : .29); o.Z = 1.72 + (c % 3 ? 0 : .28); o.h = -sx * .05; o.p[11] = clamp(-sx * .14, -.5, .5); if (man) { o.p[5] = .35; o.p[7] = 1.35; } sway(o, b); }
      else if (b < 120) { const a = TAU * (b - 96) / 12 + PI / 2, z = 2.3; set(o, man ? AKIMBO : PARASOL); o.par = !man; o.fast = 1; if (man) { o.X = sx; o.Z = z; o.h = a; sway(o, b); o.X = sx; } else { o.X = sx + .68 * Math.sin(a); o.Z = z + .68 * Math.cos(a); o.h = a + PI / 2; o.walk = 1; } }
      else { const a = [.75, .25, -.25, -.75][c] * PI + TAU * (1 - clamp((b - 120) / 43)), A = 3.3, B = .92, tx = -A * Math.sin(a), tz = B * Math.cos(a), l = Math.hypot(tx, tz), e = man ? .27 : -.27; set(o, man ? STAND : PARASOL); o.par = !man; if (man) { o.p[5] = .35; o.p[7] = 1.35; } o.X = A * Math.cos(a) + tz / l * e; o.Z = 2.38 + B * Math.sin(a) - tx / l * e; o.h = Math.atan2(-tx, -tz); o.walk = 1; if (b > 163) { o.h = 0; o.walk = 0; set(o, man ? ARMSUP : PARASOL); if (man) { o.hat = 1; o.p[4] = .1; o.p[6] = .3; o.p[8] = .1; } } }
    } else if (b < 96) {
      if (i === 8) { const n = Math.floor((b - 24) / 12), u = ((b - 24) % 12) / 12, g = b < 24 ? 0 : smooth(0, .22, u) * (1 - smooth(.72, .95, u)), R = [1, 0, 2][(n + 3) % 3]; set(o, CLASP); o.X = .34 * Math.sin(TAU * b / 48); o.Z = 3.08; o.h = .32 * Math.sin(TAU * b / 24); if (R !== 1) { o.p[4] = lerp(.52, 1.15, g); o.p[6] = lerp(1.18, .30, g); o.p[8] = lerp(-.12, .85, g); } if (R) { o.p[5] = lerp(.52, 1.15, g); o.p[7] = lerp(1.18, .30, g); o.p[9] = lerp(-.12, .85, g); } o.p[12] = -.12 - .10 * g; sway(o, b, 6); }
      else { const k = ease((b - 48) / 14), a = lerp(PI / 2, -PI / 2, k), ax = .34 * Math.sin(TAU * b / 48); set(o, STAND); o.X = ax * .5 + 1.0 * Math.sin(a) * (1 - .1 * Math.sin(PI * k)); o.Z = 2.95 - 1.0 * Math.cos(a); o.h = a + PI - Math.sign(Math.sin(a)) * .7 * (1 - Math.sin(PI * k)); if (k > .02 && k < .98) { o.walk = 1; o.h = a - PI / 2; } o.hat = 2; }
    } else if (b < 160) waltz(o, i === 9, 0, 2.38, b); else { set(o, i === 8 ? CURTSY : ARMSUP); o.X = i === 8 ? -.42 : .42; o.Z = 3.0; o.h = 0; if (i === 9) { o.hat = 1; o.p[4] = .1; o.p[6] = .3; o.p[8] = .1; } else o.spread = .12; }
  },
  galop(o, i, b) {
    if (i > 7) { set(o, CLAPS); const w = Math.cos(PI * b); o.p[6] = o.p[7] = 1.42 - .2 * w; o.X = i === 8 ? -4.15 : 4.15; o.Z = 1.5; o.h = i === 8 ? .5 : -.5; o.air = .02 * Math.abs(w); return; } const man = i < 4, j = ROW.indexOf(i), c = i & 3, hi = man ? 1.32 : 1.12;
    if (b < 32 || b >= 96) { // the line
      set(o, LINK); o.p[8] = o.p[9] = man ? 1.44 : 1.27; o.X = (j - 3.5) * .94; o.Z = 2.95; o.h = 0; if (b < 32) { kick(o, b, hi); o.X += .30 * Math.sin(TAU * b / 16); } else if (b < 112) { kick(o, b, hi * 1.08); } else if (b < 126) { const k = b - 112 - j * .75; if (k > 0 && k < 6) { kick(o, Math.floor(k / 2) * 4 + 1 + (k % 2) / 2 + (j & 1) * 2, hi * 1.12); } else skip(o, b, .4); } else { set(o, man ? KNEEL : ARMSUP); o.Z = man ? 3.2 : 2.6; if (man) o.hat = 1; }
    } else if (b < 64) { // two wheels, four hands in the middle, one way and then the other
      const s = j < 4 ? -1 : 1, a = (j & 3) * PI / 2 + s * TAU / 16 * (b < 48 ? b - 32 : 64 - b), d = b < 48 ? s : -s, R = .93; set(o, STAND); o.X = s * 2.15 + R * Math.sin(a); o.Z = 2.38 + R * Math.cos(a); o.h = a + d * PI / 2; const k = d > 0 ? 1 : 0; o.p[4 + k] = .30; o.p[8 + k] = 1.38; o.p[6 + k] = .10; o.p[5 - k] = man ? -.3 : .12; o.p[7 - k] = man ? 1.45 : .42; o.p[9 - k] = .62; o.fast = 1; skip(o, b, .8); if (!man) o.spread = .06;
    } else if (man) { // the men show what they can do: two of them go head over heels from side to side
      const t = b - 64; set(o, AKIMBO); o.Z = 3.2; if (c === 1 || c === 2) { o.X = c === 1 ? -.75 : .75; o.Z = 2.0; if (t < 16) { o.Z = 3.1; kick(o, b + (c === 1 ? 0 : 2), 1.35); o.h = c === 1 ? .15 : -.15; } else { set(o, CLAPS); o.p[6] = o.p[7] = 1.42 - .2 * Math.cos(PI * b); o.Z = 1.55; } }
      else { const s = c ? 1 : -1, z = c ? 2.55 : 3.25, n = 3, w = 5, k = clamp((t - (c ? 17 : 1)) / w, 0, n), m = Math.min(n - 1e-6, k), u = m - Math.floor(m), g = Math.floor(m) + ease(u); o.Z = z; o.X = s * (3.45 - 6.9 * g / n); o.h = -s * PI / 2; o.fast = 2; if (k > 0 && k < n) { set(o, FLIP); o.roll = TAU * ease(u); } else { o.h = k ? 0 : -s * .6; if (k) set(o, ARMSUP); else skip(o, b, .5); } }
    } else { const t = b - 64, w = Math.sin(PI * b / 2); set(o, SKIRTS); o.X = (c - 1.5) * 1.55; o.Z = 1.72; o.h = .55 * w; o.spread = .14; vine(o, b); }
  },
  waves(o, i, b) {
    const n = b / 3, man = i < 4 || i === 9, c = i & 3, t2 = (a, z) => n >= a && n < z; if (n >= 62) { set(o, man ? BOW : CURTSY); const x = i > 7 ? 0 : [-3.3, -1.65, 1.65, 3.3][c]; o.X = x + (man ? .36 : -.36); o.Z = 2.75; o.h = man ? -.7 : .7; if (!man) o.spread = .12; return; }
    if (t2(24, 32) || n >= 56) { const x = i > 7 ? 0 : [-3.35, -1.68, 1.68, 3.35][c]; twirl(o, man, x, i > 7 ? 2.95 : c % 3 ? 2.35 : 2.8, b); return; } if (i > 7) { waltz(o, man, 0, 2.38, b); return; }
    const s = c < 2 ? -1 : 1, d = n < 28 ? 1 : -1, a = s * d * TAU * n / 9 + (c & 1) * PI, R = .74; waltz(o, man, s * 2.62 + R * Math.sin(a), 2.38 + .66 * Math.cos(a), b, d);
  },
  wing(o, i, b) {
    const man = i < 4, c = i & 3, x = (c - 1.5) * 1.5, tri = (u) => 2 * Math.abs(u - Math.round(u)) * 2 - 1; if (b < 32 && man) {
      set(o, STAND); o.X = x; o.Z = 2.9; o.cane = 1; if (b < 16) { soft(o, b); o.X += .5 * tri(b / 16); o.p[4] = .3 * Math.sin(PI * b); o.p[5] = .72; o.p[7] = .42; o.p[9] = .10; } else if (b < 24) { const u = (b - 16) / 4; o.h = TAU * (Math.floor(u) ? 1 - ease((u % 1) * 1.25) : ease(u * 1.25)); o.fast = 1; soft(o, b); o.cane = 2; o.p[5] = 1.9; o.p[7] = .5; o.p[9] = .55; } else { const s = Math.floor(b / 2) & 1 ? 1 : -1, k = Math.sin(PI * (b / 2 % 1)); vine(o, b); o.tilt = s * .15 * k; o.hat = 1; o.p[4] = 2.2; o.p[6] = .5; o.p[8] = .35; o.p[5] = .72; o.p[7] = .42; } return; }
    if (b < 32) { const w = Math.cos(PI * b), X = [-3.7, -2.4, 2.4, 3.7, -1.0, 1.0][i - 4]; set(o, CLAPS); o.p[6] = o.p[7] = 1.42 - .2 * w; o.X = X; o.Z = 1.55; o.h = -X * .06; sway(o, b, 2); return; }
    const back = man || i === 9, m = back ? man ? [0, 1, 3, 4][c] : 2 : i === 8 ? 2 : [0, 1, 3, 4][c], X = (m - 2) * 1.55 + (back ? 0 : 0), d = back ? -1 : 1; set(o, back ? AKIMBO : SKIRTS); o.X = X; o.Z = back ? 1.75 : 3.05; if (man) { o.cane = 2; o.p[5] = 1.2; o.p[7] = .5; o.p[9] = .9; } if (!back) o.spread = .12;
    if (b < 48) { o.X += d * .55 * tri((b - 32) / 8 + .25); vine(o, b); o.h = d * .25 * Math.sin(PI * b / 4); } else if (b < 56) { kick(o, b, back ? 1.1 : .85); } else if (b < 61) { o.h = d * TAU * ease((b - 56) / 4.6); o.fast = 1; skip(o, b, .5); } else { o.cane = 0; set(o, back ? KNEEL : ARMSUP); o.Z = back ? 3.25 : 2.3; if (back) { o.hat = 1; o.X += .55 * (m < 3 ? -1 : 1) * (m === 2 ? 0 : 1); } }
  },
};

export class Troupe {
  constructor(show) {
    const { crowd, P } = show, r = crowd.r; crowd.r = RNG(1912); const mk = (fn) => { const g = new Geo(512); fn(g); return g; }; this.show = show; this.top = show.y - APRON.drop; this.all = []; const cream = 0xf2ecde, coat = [0x34507a, 0x9a3a34, 0x9a3a34, 0x34507a], frock = [0xf0c8c0, 0xf4efe6, 0xf4efe6, 0xf0c8c0], sash = [0x9a2a2a, 0x34507a, 0x34507a, 0x9a2a2a];
    for (let i = 0; i < 10; i++) { const kind = i < 4 || i === 9 ? 'man' : i === 8 ? 'woman' : 'dancer', f = crowd.one(kind, { q: 0 }), a = f.a, c = i & 3, wear = kind === 'dancer' ? [frock[c], frock[c], sash[c], 1] : i < 4 ? [coat[c], cream, coat[c], 1] : i === 8 ? [0xf4efe6, 0xf4efe6, 0xe8dcc0, 0] : [cream, cream, 0x2a3042, 1]; a[24] = wear[0]; a[25] = wear[1]; a[26] = wear[2]; a[29] = wear[3]; a[30] = 0; f.s = kind === 'man' ? [1.0, 1.02, 1.02, 1.0][c] : .95; f.on = false; this.all.push({ f, i, man: kind === 'man', X: WAY[0][0], Z: WAY[0][1], h: 0, y: this.top, u: 0, mode: 0, wait: 0, now: STAND.slice(), hat0: wear[3], body: kind === 'man' ? new Body(f, 0, 0, 0, 0) : null, ph: 0, sp: 0, lift: 0 }); }
    this.goal = Object.assign({ p: STAND.slice() }, {}); this.men = this.all.filter(o => o.man);
    this.canes = fleet(P, mk(g => { g.mat(L.TIMBER, 0x3a2216, 220).rod([0, .06, 0], [0, -.84, 0], .010, .008, 6); g.mat(L.GOLD, 0xffffff).sphere(0, .07, 0, .018, 7, 5); g.mat(L.STEEL, 0xc8c4bc).rod([0, -.84, 0], [0, -.88, 0], .009, .009, 6); }), 4, 'canes'); this.hats = fleet(P, mk(g => { g.push().scale(.92, 1, 1.12); g.mat(L.CLOTH, 0xeadfbe, 90).lathe([[0, 0], [.158, .002], [.158, .010], [.094, .010], [.094, .078], [0, .080]], 14, true); g.mat(L.CLOTH, 0x2a3042).lathe([[.0955, .012], [.0955, .046]], 14, true); g.pop(); }), 5, 'boaters');
    for (const m of [this.canes, this.hats]) for (let i = 0; i < m.count; i++) m.setMatrixAt(i, NIL); crowd.r = r;
  }
  /** What performer o should do now: at time T of number q, e after its end. */
  plan(o, q, T) {
    const g = this.goal, e = T - q.len; Object.assign(g, { X: 0, Z: 2.4, h: 0, air: 0, spread: 0, par: false, tilt: 0, roll: 0, walk: 0, fast: 0, hat: 0, cane: 0, arch: null, hold: 0 }); const N = q.cast ? q : this.show.next;
    if (!q.cast && e < 0) { set(g, STAND); g.X = 3; g.Z = 3; return g; } if (q.cast && e < 1.15) { DANCE[q.cast](g, o.i, clamp(T, 0, q.len) / q.sec - (T >= q.len ? .02 : 0)); return g; }
    if (q.cast && e < 4.2) { const k = smooth(1.6, 2.1, e) * (1 - smooth(3.0, 3.5, e)); g.X = (BOWS.indexOf(o.i) - 4.5) * .86; g.Z = 2.9; for (let i = 0; i < 13; i++) g.p[i] = lerp(STAND[i], (o.man ? BOW : CURTSY)[i], k); if (!o.man) g.spread = .10 * k; return g; }
    if (this.show.next.cast) DANCE[this.show.next.cast](g, o.i, 0); else set(g, STAND); return g;
  }
  ground(X, Z) { if (Z > .9 && ((Math.abs(X) < APRON.w && Z < APRON.d) || (X > APRON.land && X < APRON.w && Z < APRON.z))) return this.top; const [x, z] = this.show.at(X, Z), y = this.show.P.H(x, z); if (Z > APRON.d - .1 && Z < APRON.z && X >= APRON.w && X < APRON.w + .70) return lerp(this.top, y, Math.ceil((X - APRON.w + .08) / .35) / 3); return y; }
  /** Whether the company is wanted, and who goes first. */
  call(on, q, T) {
    const list = this.all.filter(o => on ? o.mode === 0 || o.mode > 2 : o.mode === 1 || o.mode === 2); if (!list.length) return; const X = (o) => on ? { ...this.plan(o, this.show.now.cast ? q : this.show.next, 0) }.X : -o.X; list.map(o => [X(o), o]).sort((a, b) => a[0] - b[0]).forEach(([, o], n) => { o.wait = n * .38; o.mode = on ? 1 : 3; if (on && o.u >= LONG) o.mode = 2; });
  }
  update(dt, t, q, T, on, D) {
    const e = T - q.len, nx = this.show.next, want = on && (e < 0 ? !!q.cast : e < 4.3 ? !!q.cast || (!!nx.cast && e > 2.6) : !!nx.cast), near = on && D < 150; if (!near) { if (this.near) for (const o of this.all) o.f.on = false; this.near = false; return; } if (!this.near) { this.near = true; for (const o of this.all) { o.mode = want ? 2 : 0; o.u = want ? LONG : 0; const g = this.plan(o, q, T); if (want) { o.X = g.X; o.Z = g.Z; o.h = g.h; } } this.want = want; } if (want !== this.want) { this.want = want; this.call(want, q, T); }
    let hats = false; for (const o of this.all) {
      const { f } = o; f.on = o.mode > 0; if (!f.on) { if (o.hat || o.cane) this.props(o, 0, 0, t); continue; } let g = this.goal, X = o.X, Z = o.Z, walk = false, swift = 16; o.wait -= dt;
      if (o.mode === 2) { this.plan(o, q, T); const dx = g.X - X, dz = g.Z - Z, d = Math.hypot(dx, dz), v = g.fast > 1 ? 9 : 3.1, s = Math.min(d, d * (1 - Math.exp(-dt * 13)), v * dt); if (d > 1e-5) { o.X += dx / d * s; o.Z += dz / d * s; } walk = !!g.walk || d > .42; const h = d > .55 && !g.fast ? Math.atan2(dx, dz) : g.h, w = wrap(h - o.h); o.h += clamp(w * (1 - Math.exp(-dt * (g.fast ? 24 : 9))), -dt * 14, dt * 14); if (d > .55 && !g.roll) { set(g, STAND); g.air = 0; g.spread = 0; } }
      else { Object.assign(g, { air: 0, spread: 0, par: false, tilt: 0, roll: 0, hat: 0, cane: 0, arch: null, hold: 0 }); set(g, STAND); if (o.mode === 3 && o.wait <= 0) { const [ex, ez] = WAY[WAY.length - 1], dx = ex - X, dz = ez - Z, d = Math.hypot(dx, dz), s = Math.min(d, 2.9 * dt); if (d > .06) { o.X += dx / d * s; o.Z += dz / d * s; o.h += wrap(Math.atan2(dx, dz) - o.h) * Math.min(1, dt * 9); } else { o.mode = 4; o.u = LONG; } walk = true; } else if (o.wait <= 0) { o.u += (o.mode === 1 ? 1 : -1) * dt * 2.9; const [x, z, h] = way(clamp(o.u, 0, LONG)); o.X = x; o.Z = z; o.h += wrap((o.mode === 1 ? h : h + PI) - o.h) * Math.min(1, dt * 9); walk = true; if (o.mode === 1 && o.u >= LONG) { o.mode = 2; o.u = LONG; } if (o.mode === 4 && o.u <= 0) { o.mode = 0; o.u = 0; f.on = false; continue; } } }
      settle(o, g, X, Z, walk, swift, dt, this.show, this.ground(o.X, o.Z)); if (g.arch) { const c = Math.cos(o.h), n = Math.sin(o.h), dx = g.arch[0] - o.X, dz = g.arch[1] - o.Z; /* her hand and his meet over her head */ reach(f, 1, [-(c * dx - n * dz) / f.s, (1.93 - o.lift) / f.s, -(n * dx + c * dz) / f.s], o.arm = Math.min(1, (o.arm || 0) + dt * 4)); } else o.arm = 0;
      if (o.man) { this.props(o, g.hat, g.cane, t); hats = true; }
    } if (hats || this.moved) { this.canes.instanceMatrix.needsUpdate = this.hats.instanceMatrix.needsUpdate = true; this.moved = false; }
    if (q.cast === 'wing' && T > 0 && e < 0 && D < 40) { const n = Math.floor(T / q.sec * 2); if (n !== this.tap) { this.tap = n; this.show.say('clack', ((n * 7) % 5) - 2, 2.9, .16 + .06 * (n & 1), 1.5 + (n % 3) * .1); } } if (q.cast === 'galop' && T > 0 && e < 0 && D < 40) { const n = Math.floor(T / q.sec); if (n !== this.tap) { this.tap = n; this.show.say('thump', ((n * 5) % 7) - 3, 2.8, .22, 1.3); } }
  }
  /** A boater in the left hand (1 held high, 2 at the chest) and a cane in the right (1 on the floor, 2 swung). */
  props(o, hat, cane, t) {
    const { f, body } = o, i = this.men.indexOf(o); o.hat = hat; o.cane = cane; f.a[29] = hat ? 3 : o.hat0; if (hat === 2) reach(f, -1, [-.02, 1.24, -.26], 1); this.moved = true; if (hat) { const p = body.palm(-1); EU.set(hat === 1 ? .5 : 1.25, f.r, hat === 1 ? .35 : 0, 'YXZ'); this.hats.setMatrixAt(i, M4.compose(P3.set(p[0], p[1] + (hat === 1 ? .05 : 0), p[2]), Q4.setFromEuler(EU), X1)); } else this.hats.setMatrixAt(i, NIL);
    if (i < 4) { if (!cane) { this.canes.setMatrixAt(i, NIL); return; } const p = body.palm(1), c = Math.cos(f.r), s = Math.sin(f.r); if (cane === 1) { const k = .10 * Math.abs(Math.sin(this.show.beat * PI)); D3.set(-s * .30 - c * .02, -(p[1] - o.y - k) / .88, -c * .30 + s * .02); } else { const w = this.show.beat * PI; D3.set(c * Math.sin(w), Math.cos(w), -s * Math.sin(w)); } this.canes.setMatrixAt(i, M4.compose(P3.set(...p), Q4.setFromUnitVectors(DN, D3.normalize()), X1)); }
  }
}
