// The noise a crowd makes, worked out voice by voice: laughter, gasps, cheers, shrieks from the rides, children at play. No recording is behind it.
// A voice is a row of pulses from the throat and some breath, sent through the resonances of a mouth. One alone would sound like a toy; two dozen, each a little different, sound like people.
import { lerp, smooth, TAU } from './util.js';
const PI = Math.PI, HZ = 32000; // as in gamesound.js
const MOUTH = { a: [[730, 90], [1130, 110], [2480, 170], [3500, 260]], e: [[550, 85], [1770, 120], [2520, 170], [3500, 260]], uh: [[590, 95], [1420, 130], [2520, 180], [3450, 260]], o: [[460, 80], [880, 100], [2400, 170], [3400, 260]], u: [[340, 70], [860, 100], [2280, 160], [3300, 260]], i: [[320, 65], [2250, 130], [3000, 200], [3700, 280]] };
/** From one vowel to another, in a mouth k times as small as a man's. */
const say = (a, b, k) => MOUTH[a].map(([f, w], i) => [f * k, w * (.6 + .4 * k), MOUTH[b][i][0] * k]);
/** One throat, for sec seconds from at on. f0(t): pitch; v(t), b(t): how loud the voice and the breath are; F: resonances [Hz, width, Hz at the end]; rough: how hoarse. */
function utter(d, r, at, sec, { f0, v, b, F, rough = 0, k = 1 }) {
  const i0 = Math.round(at * HZ), n = Math.min(Math.ceil(sec * HZ), d.length - i0), Q = F.map(() => [0, 0, 0, 0, 0]); let ph = r(), g1 = 0, amp = 1, per = 1, odd = 0, wob = 0, f = 100, V = 0, B = 0;
  for (let i = 0; i < n; i++) {
    if (i % 32 === 0) { const t = i / HZ, u = i / n; wob += (r() - .5) * .007 - wob * .05; f = f0(t) * (1 + wob); V = v(t); B = b(t); F.forEach(([a, w, e], j) => { const R = Math.exp(-PI * w / HZ), q = Q[j]; q[2] = -R * R; q[1] = 2 * R * Math.cos(TAU * lerp(a, e, u) / HZ); q[0] = 1 - q[1] - q[2]; }); }
    ph += f / HZ * per; if (ph >= 1) { ph -= 1; odd ^= 1; amp = 1 - r() * .10 - rough * odd * .45; per = 1 + (r() - .5) * (.014 + .06 * rough); }
    const g = ph < .42 ? .5 - .5 * Math.cos(PI * ph / .42) : ph < .60 ? Math.cos(PI / 2 * (ph - .42) / .18) : 0; let x = V * amp * (g - g1) * HZ / f * .16 + B * (r() - .5) * (.35 + .65 * g); g1 = g; for (const q of Q) { const y = q[0] * x + q[1] * q[3] + q[2] * q[4]; q[4] = q[3]; q[3] = y; x = y; } d[i0 + i] += k * x;
  }
}
const buf = (s) => new Float32Array(Math.ceil(s * HZ));
/** Loudest point to v; the ends are silent. */
const level = (d, v = .9) => { let m = 0; for (const x of d) m = Math.max(m, Math.abs(x)); const e = .03 * HZ; for (let i = 0; i < d.length; i++) d[i] *= v / m * Math.min(1, i / (.004 * HZ), (d.length - i) / e); return d; };
/** Whoever shouts sounds sharper than whoever talks. */
const sharp = (d, a) => { for (let i = d.length - 1; i > 0; i--) d[i] -= a * d[i - 1]; return d; };
/** Many people don't stand in one spot: what they shout comes a little blurred. */
const among = (d, r, wet = .5) => { const s = d.slice(), T = Array.from({ length: 9 }, (_, i) => [Math.round((.004 + .011 * i + .006 * r()) * HZ), (i % 2 ? -1 : 1) * .55 * Math.exp(-i * .30)]); let y = 0; for (let i = 0; i < d.length; i++) { let x = 0; for (const [n, g] of T) if (i >= n) x += g * s[i - n]; y += (x - y) * .45; d[i] += wet * y; } return d; };
/** Who: a man, a woman or a child: [pitch of a quiet voice, size of the mouth]. */
const who = (r, men, kids = 0) => { const u = r(); return u < kids ? [300 + 90 * r(), 1.34 + .1 * r()] : u < kids + men ? [112 + 46 * r(), .97 + .07 * r()] : [205 + 50 * r(), 1.14 + .07 * r()]; };
const hump = (t, a, d, c) => smooth(0, a, t) * (1 - smooth(d - c, d, t));

/** Laughing: short bursts of a hoarse vowel, four or five a second, each lower and weaker than the one before, with breath between them. */
function laughing(d, r, at, [p, m], k = 1, most = 9) { const n = 4 + Math.floor(r() * (most - 4)), top = p * (1.55 + .7 * r()), every = .175 + .055 * r(), open = r() < .6 ? 'uh' : 'a'; let t = at; for (let j = 0; j < n && t < d.length / HZ - .3; j++) { const u = j / n, P = every * (1 + .035 * j), s = P * (.50 + .12 * r()), f = top * (1.12 - .34 * u) * (.96 + .08 * r()); utter(d, r, t, P * .98, { f0: q => f * (1.06 - .22 * q / s), v: q => hump(q, .022, s, s * .55), b: q => .34 * hump(q, .02, P * .95, P * .4), F: say(open, 'uh', m), rough: .22, k: k * (.55 + .45 * Math.min(1, (j + 1) / 2)) * (1 - .62 * u) }); t += P; } }
/** One long call: from pitch a over b to c. */
const call = (d, r, at, sec, [a, b, c], F, { air = .16, rough = .1, k = 1, shake = 0, rise = .12, fall = .35 } = {}) => { const w = 5 + 2.5 * r(), z = r() * 6; utter(d, r, at, sec, { f0: t => { const u = t / sec; return (u < .25 ? lerp(a, b, smooth(0, .25, u)) : lerp(b, c, smooth(.35, 1, u))) * (1 + shake * Math.sin(TAU * w * t + z)); }, v: t => hump(t, rise, sec, sec * fall), b: t => air * hump(t, rise * .5, sec, sec * fall), F, rough, k }); };
export const CROWD = {
  /** A hall full of people who have seen something funny. */
  *laugh(r) { const d = buf(3.0); for (let i = 0; i < 24; i++) { laughing(d, r, .02 + .55 * r() ** 1.6, who(r, .42, .16), .5 + .6 * r()); if (r() < .35) laughing(d, r, 1.3 + .7 * r(), who(r, .4, .16), .35 + .3 * r(), 6); if (i % 4 === 3) yield; } return level(among(sharp(d, .5), r, .6), .85); },
  /** Only some of them. */
  *titter(r) { const d = buf(1.9); for (let i = 0; i < 9; i++) laughing(d, r, .45 * r(), who(r, .3, .2), .5 + .5 * r(), 6); yield; return level(among(sharp(d, .5), r, .6), .6); },
  /** They hold their breath. */
  *gasp(r) { const d = buf(1.7); for (let i = 0; i < 16; i++) { const [p, m] = who(r, .35, .12), t = .03 + .30 * r(); utter(d, r, t, .22, { f0: () => p * 1.5, v: () => 0, b: q => .8 * hump(q, .10, .22, .06), F: say('uh', 'a', m), k: .5 }); call(d, r, t + .24, .55 + .45 * r(), [p * 1.35, p * 1.65, p * 1.02], say(r() < .7 ? 'o' : 'u', 'u', m), { air: .28, k: .4 + .5 * r() }); if (i % 5 === 4) yield; } return level(among(d, r, .6), .7); },
  /** At something beautiful: fireworks, a balloon. */
  *ooh(r) { const d = buf(2.6), high = r() < .5; for (let i = 0; i < 22; i++) { const [p, m] = who(r, .4, .2), s = 1.0 + .8 * r(); call(d, r, .02 + .45 * r(), s, [p * 1.25, p * (1.55 + .25 * r()), p * .98], high ? say('a', 'uh', m) : say('u', 'o', m), { air: .2, k: .4 + .5 * r(), shake: .008, rise: .16 }); if (i % 5 === 4) yield; } return level(among(d, r, .6), .75); },
  /** Hurrah, all at once and yet nobody together. */
  *cheer(r) { const d = buf(3.4); for (let i = 0; i < 26; i++) { const [p, m] = who(r, .5, .2), t = .02 + .7 * r(), s = .7 + 1.1 * r(); call(d, r, t, s, [p * 1.5, p * (1.95 + .5 * r()), p * (1.3 + .3 * r())], say(r() < .5 ? 'e' : 'uh', 'a', m), { air: .16, rough: .3, k: .4 + .6 * r(), rise: .06 }); if (r() < .45) call(d, r, t + s + .1, .5 + .4 * r(), [p * 1.5, p * 1.8, p * 1.3], say('e', 'a', m), { rough: .3, k: .4, rise: .05 }); if (i % 5 === 4) yield; } return level(among(sharp(d, .6), r, .6), .9); },
  /** A car goes over the top: two or three shriek, the men shout. */
  *shriek(r) { const d = buf(2.6); for (let i = 0; i < 6; i++) { const man = i > 3, p = man ? 210 + 90 * r() : 640 + 420 * r(), m = man ? 1 : 1.16 + .12 * r(), s = (man ? .7 : 1.0) + 1.0 * r(); call(d, r, .02 + .4 * r(), s, [p * .72, p * 1.12, p * .66], man ? say('o', 'a', m) : r() < .5 ? say('a', 'e', m) : say('e', 'i', m), { air: .14, rough: man ? .25 : .42, k: (man ? .7 : 1) * (.5 + .5 * r()), shake: .022, rise: .07, fall: .45 }); yield; } return level(among(sharp(d, .8), r, .35), .9); },
  *shriek2(r) { const d = buf(2.2); for (let i = 0; i < 4; i++) { const p = 760 + 480 * r(), m = 1.2 + .14 * r(), s = .6 + .9 * r(); call(d, r, .02 + .5 * r(), s, [p * .8, p * 1.1, p * .7], say(r() < .6 ? 'a' : 'e', 'i', m), { air: .14, rough: .4, k: .5 + .5 * r(), shake: .026, rise: .05, fall: .5 }); } laughing(d, r, 1.0, [230, 1.16], .7, 7); yield; return level(among(sharp(d, .8), r, .35), .85); },
  /** A playground, to go round and round. */
  *kids(r) { const n = 7.5, d = buf(n + 1.5), one = () => [310 + 120 * r(), 1.32 + .14 * r()]; for (let i = 0; i < 26; i++) { const [p, m] = one(), t = n * (i + r()) / 26, u = r(); if (u < .30) laughing(d, r, t, [p, m], .5 + .4 * r(), 7); else if (u < .66) call(d, r, t, .22 + .3 * r(), [p * 1.3, p * 1.75, p * 1.2], say(r() < .5 ? 'e' : 'a', r() < .5 ? 'i' : 'a', m), { rough: .2, k: .4 + .5 * r(), rise: .03 }); else if (u < .86) { call(d, r, t, .16 + .1 * r(), [p * 1.5, p * 1.6, p * 1.4], say('uh', 'o', m), { k: .45, rise: .03 }); call(d, r, t + .22, .30 + .2 * r(), [p * 1.2, p * 1.35, p * 1.05], say('a', 'i', m), { k: .5, rise: .03 }); } else call(d, r, t, .5 + .5 * r(), [p * 1.7, p * 2.7, p * 2.0], say('i', 'e', m), { rough: .35, k: .4 + .3 * r(), shake: .02, rise: .05 }); if (i % 5 === 4) yield; } among(sharp(d, .6), r, .4); const k = Math.round(n * HZ), o = d.slice(0, k); for (let i = k; i < d.length; i++) o[i - k] += d[i]; let m = 0; for (const x of o) m = Math.max(m, Math.abs(x)); return o.map(x => x * .8 / m); },
};
