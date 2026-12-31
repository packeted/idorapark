// What the piano in the Penny Arcade plays by itself: the first strain of "The Entertainer", a ragtime two-step by Scott Joplin printed in 1902,
// set for a machine: the tune with its octave above, bass and chord by turns below.
const PC = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 }, midi = (n) => PC[n.slice(0, -1)] + 12 * (+n.slice(-1) + 1);
const S = .1875, A = 'E5 C6:2 E5 C6:2 E5 C6:6 C6 D6 D#6', B = 'E6 C6 D6 E6:2 B5 D6:2 C6:6', UP = 'D5 D#5', END = 'E6 C6 D6 E6:2 C6 D6 C6';
/** The tune in sixteenths: sixteen bars, with the two notes that lead in at the very end. */
const TUNE = [A, B, UP, 'E5 C6:2 E5 C6:2 E5 C6:7 A5 G5', 'F#5 A5 C6 E6:2 D6 C6 A5 D6:6', UP, A, B, 'C6 D6', END, END, B, UP].join(' ');
/** Bass and harmony, one of each to the beat. */
const LEFT = 'C3 C|G2 C|E2 C7|F2 F|G2 C|G2 G7|C3 C|G2 C|C3 C|G2 C|C3 C|E2 C|D3 D7|A2 D7|G2 G7|B2 G7|C3 C|G2 C|E2 C7|F2 F|G2 C|G2 G7|C3 C|G2 C|C3 C|A#2 C7|A2 F|G#2 Fm|G2 C|G2 G7|C3 C|G2 C';
const CH = { C: ['G3', 'C4', 'E4'], C7: ['G3', 'A#3', 'E4'], F: ['A3', 'C4', 'F4'], Fm: ['G#3', 'C4', 'F4'], G7: ['G3', 'B3', 'F4'], D7: ['F#3', 'A3', 'C4'] };
/** [start, seconds, key, strength], in the order of time. */
const notes = []; { let t = 0; for (const w of TUNE.split(' ')) { const [n, d = 1] = w.split(':'), m = midi(n); notes.push([t * S, d * S * .92, m, d > 1 ? 1 : .82], [t * S, d * S * .92, m + 12, .42]); t += +d; } LEFT.split('|').forEach((w, i) => { const [b, c] = w.split(' '), a = i * 4 * S, m = midi(b); notes.push([a, S * 1.8, m, .85], [a, S * 1.8, m - 12, .5]); for (const n of CH[c]) notes.push([a + 2 * S, S * 1.2, midi(n), .42]); }); notes.sort((a, b) => a[0] - b[0]); }
const WHITE = [0, , 1, , 2, 3, , 4, , 5, , 6];
export const RAG = {
  length: 128 * S, notes,
  /** The white keys that are down at second t, counted from the lowest A. */
  at(t) { const o = []; for (const [a, d, m] of notes) { if (a > t) break; if (t < a + d) { const w = WHITE[m % 12]; if (w !== undefined) o.push((Math.floor(m / 12) - 1) * 7 + w - 5); } } return o; },
};
/** The strings: two to a note and not quite in tune, felt hammers, a wooden case. */
export function nickelodeon(c, list = notes) {
  const out = c.createGain(), lp = c.createBiquadFilter(), box = c.createDelay(.1), bg = c.createGain(); lp.type = 'lowpass'; lp.frequency.value = 4300; lp.Q.value = .5; out.gain.value = .5; box.delayTime.value = .017; bg.gain.value = .25; lp.connect(out); out.connect(c.destination); out.connect(box).connect(bg).connect(c.destination);
  const wave = c.createPeriodicWave(new Float32Array(12), Float32Array.from([0, 1, .62, .42, .30, .17, .13, .05, .07, .05, .03, .02])), nz = c.createBuffer(1, 2400, c.sampleRate), d = nz.getChannelData(0); let q = 7; for (let i = 0; i < d.length; i++) { q = (q * 16807) % 2147483647; d[i] = (q / 1073741823 - 1) * Math.exp(-i / 160); }
  for (const [t, l, m, v] of list) { const f = 440 * 2 ** ((m - 69) / 12), a = t + .02, fade = 1.5 * 2 ** (-(m - 48) / 18), g = c.createGain(); g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(.16 * v, a + .003); g.gain.setTargetAtTime(0, a + .003, fade); g.gain.setTargetAtTime(0, a + l, .045); g.connect(lp); for (const s of [-1, 1]) { const o = c.createOscillator(); o.setPeriodicWave(wave); o.frequency.value = f; o.detune.value = s * (2.5 + (m * 7) % 5) + ((m * 13) % 7 - 3); o.connect(g); o.start(a); o.stop(a + l + .35); } const n = c.createBufferSource(), b = c.createBiquadFilter(), h = c.createGain(); n.buffer = nz; b.type = 'bandpass'; b.frequency.value = Math.min(3200, 500 + f); b.Q.value = .8; h.gain.value = .05 * v; n.connect(b).connect(h).connect(lp); n.start(a); }
}
