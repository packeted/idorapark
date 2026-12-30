// The effects man of the picture hall, with his drums, a sheet of iron for thunder, a slide whistle and everything else a silent picture needs to be heard.
// play(c, list) plays [[second, what, how loud, more…], …] into an audio graph, together with the piano's notes [second, length, key, strength].
import { noise, hit, thump, env } from './music.js';
import { nickelodeon } from './rag.js';
const tone = (c, out, type, t, d, f0, f1, v, a = .02) => { const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + d); env(g.gain, t, a, v, d, Math.min(.06, d * .4)); o.connect(g).connect(out); o.start(t); o.stop(t + d + .02); return o; };
/** Noise through a filter that wanders from f0 to f1. */
const air = (c, out, nz, t, d, type, f0, f1, q, v, a = .02, r = .1) => { const s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = nz; s.loop = true; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(f1, t + d); env(g.gain, t, a, v, d, r); s.connect(b).connect(g).connect(out); s.start(t, (t * 7.3) % 1); s.stop(t + d + .02); return g; };
const DO = {
  crash: (c, o, z, t, v = 1) => { hit(c, o, z, t, 3200, .4, .30 * v, 1.5, 'highpass'); hit(c, o, z, t, 6200, .8, .22 * v, .9); thump(c, o, t, .5 * v, 60); },
  drum: (c, o, z, t, v = 1) => { thump(c, o, t, .8 * v, 58); hit(c, o, z, t, 260, .8, .5 * v, .12); },
  snap: (c, o, z, t, v = 1) => { hit(c, o, z, t, 2100, .7, .5 * v, .12); hit(c, o, z, t, 420, 1, .3 * v, .07); },
  roll: (c, o, z, t, v = 1, d = 1) => { const n = Math.round(d * 24); for (let i = 0; i < n; i++) hit(c, o, z, t + i / 24, 2100, .7, v * (.05 + .22 * i / n), .07); },
  thunder: (c, o, z, t, v = 1, d = 2.6) => { for (let i = 0; i < 7; i++) { const u = t + d * (i / 7) ** 1.3, k = v * (1 - i / 8) * (.6 + .4 * Math.sin(i * 2.3)); air(c, o, z, u, d * .32, 'lowpass', 210 - i * 14, 90, .8, 1.1 * k, .02, d * .25); } hit(c, o, z, t, 160, .8, 1.3 * v, .5, 'lowpass'); hit(c, o, z, t, 900, .5, .22 * v, .18); },
  slide: (c, o, z, t, v = 1, d = .6, f0 = 600, f1 = 1500) => { const k = tone(c, o, 'sine', t, d, f0, f1, .20 * v, .03), l = c.createOscillator(), g = c.createGain(); l.frequency.value = 6.5; g.gain.value = 14; l.connect(g).connect(k.frequency); l.start(t); l.stop(t + d); air(c, o, z, t, d, 'bandpass', f0 * 1.5, f1 * 1.5, 3, .05 * v); },
  toot: (c, o, z, t, v = 1, d = .8) => { for (const f of [466, 554, 698]) tone(c, o, 'triangle', t, d, f * .97, f, .085 * v, .06); air(c, o, z, t, d, 'bandpass', 900, 1200, 1.2, .09 * v, .05); },
  chuff: (c, o, z, t, v = 1) => { hit(c, o, z, t, 620, .9, .42 * v, .11); hit(c, o, z, t, 190, .8, .40 * v, .09); },
  brake: (c, o, z, t, v = 1, d = 5) => { air(c, o, z, t, d, 'bandpass', 3300, 2300, 22, 1.3 * v, .25, .5); air(c, o, z, t, d, 'bandpass', 4700, 3500, 26, .8 * v, .4, .5); air(c, o, z, t, d, 'highpass', 5000, 4200, .5, .05 * v, .3, .6); },
  hiss: (c, o, z, t, v = 1, d = 1.6) => { air(c, o, z, t, d, 'highpass', 2600, 4600, .4, .16 * v, .04, d * .7); },
  splash: (c, o, z, t, v = 1) => { air(c, o, z, t, .95, 'lowpass', 6800, 420, .5, .55 * v, .006, .6); thump(c, o, t, .6 * v, 66); hit(c, o, z, t + .05, 4200, .5, .22 * v, .7, 'highpass'); },
  splat: (c, o, z, t, v = 1) => { hit(c, o, z, t, 700, .7, .7 * v, .10); hit(c, o, z, t + .012, 300, 1.2, .6 * v, .14); thump(c, o, t, .35 * v, 90); },
  quack: (c, o, z, t, v = 1) => { for (const [f, q, k] of [[1050, 7, 1], [1900, 8, .7], [2900, 8, .3]]) { const s = c.createOscillator(), b = c.createBiquadFilter(), g = c.createGain(); s.type = 'sawtooth'; s.frequency.setValueAtTime(245, t); s.frequency.linearRampToValueAtTime(285, t + .05); s.frequency.exponentialRampToValueAtTime(190, t + .20); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; env(g.gain, t, .012, 1.0 * k * v, .20, .08); s.connect(b).connect(g).connect(o); s.start(t); s.stop(t + .22); } },
  chain: (c, o, z, t, v = 1, d = 2, rate = 9) => { for (let i = 0; i < d * rate; i++) { hit(c, o, z, t + i / rate, 1750, 3, .28 * v, .035); hit(c, o, z, t + i / rate + .02, 640, 2, .16 * v, .04); } },
  shells: (c, o, z, t, v = 1, d = 1, rate = 7) => { for (let i = 0; i < d * rate; i++) { const f = i % 2 ? 980 : 760; hit(c, o, z, t + i / rate, f, 9, .85 * v, .05); } },
  wind: (c, o, z, t, v = 1, d = 2) => { air(c, o, z, t, d * .55, 'bandpass', 320, 980, 2.4, .42 * v, d * .3, .2); air(c, o, z, t + d * .4, d * .6, 'bandpass', 980, 300, 2.4, .42 * v, .2, d * .4); },
  creak: (c, o, z, t, v = 1, d = .5) => { const k = tone(c, o, 'sawtooth', t, d, 90, 140, .05 * v); void k; for (const f of [820, 1430]) air(c, o, z, t, d, 'bandpass', f, f * 1.3, 14, .20 * v); },
  bell: (c, o, z, t, v = 1) => { for (const [r, a, k] of [[1, .22, 1.6], [2.0, .10, 1], [2.76, .08, .7], [5.4, .04, .3]]) { const s = c.createOscillator(), g = c.createGain(); s.frequency.value = 880 * r; g.gain.setValueAtTime(a * v, t); g.gain.exponentialRampToValueAtTime(.0004, t + k); s.connect(g).connect(o); s.start(t); s.stop(t + k + .02); } },
};
/** Strokes that make him lift an arm: everything he hits. */
export const STRUCK = { crash: 1, drum: 1, snap: 1, splash: 1, splat: 1, thunder: 2, roll: 3, shells: 3, chain: 3 };
export function play(c, list) {
  const keys = [], more = []; for (const q of list) (typeof q[1] === 'string' ? more : keys).push(q); if (keys.length) nickelodeon(c, keys); if (!more.length) return; const out = c.createGain(), nz = noise(c, 1.5); out.gain.value = .55; out.connect(c.destination); for (const [t, k, ...o] of more) DO[k](c, out, nz, t + .02, ...o);
}
