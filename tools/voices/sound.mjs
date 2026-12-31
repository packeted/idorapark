// Cutting, levelling and saving what was recorded: the part that record.mjs (Kokoro) and eleven.mjs (ElevenLabs) share. Needs macOS for afconvert.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { spawnSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), PARK = path.join(HERE, '../../site'), SAID = path.join(PARK, 'js/spoken.js'), MADE = path.join(HERE, 'takes.json');
export const VOICE = path.join(PARK, 'voices');
export const read = (f) => { const b = fs.readFileSync(f); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const run = (...a) => { const r = spawnSync('afconvert', a); if (r.status) throw new Error(`${a.at(-2)}: ${r.stderr}`); };
/** A folder for one job, gone afterwards. */
const within = (fn) => { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'voices-')); try { return fn(d); } finally { fs.rmSync(d, { recursive: true, force: true }); } };
/** Any sound file, as one channel of numbers. */
export const open = (f, SR) => within((d) => { const w = path.join(d, 'o.wav'); run('-f', 'WAVE', '-d', `LEF32@${SR}`, '-c', '1', '--mix', f, w); const b = fs.readFileSync(w); let i = 12; while (b.toString('latin1', i, i + 4) !== 'data') i += 8 + b.readUInt32LE(i + 4) + (b.readUInt32LE(i + 4) & 1); const n = b.readUInt32LE(i + 4); return new Float32Array(b.buffer.slice(b.byteOffset + i + 8, b.byteOffset + i + 8 + n)); });
const wav = (f, d, SR) => { const b = Buffer.alloc(44 + d.length * 2); b.write('RIFF', 0); b.writeUInt32LE(36 + d.length * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(d.length * 2, 40); for (let i = 0; i < d.length; i++) b.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(d[i] * 32767))), 44 + i * 2); fs.writeFileSync(f, b); };
/** Into the site, at so many bits a second. Gives its size. */
export const save = (name, d, SR, rate) => within((t) => { const w = path.join(t, name + '.wav'), f = path.join(VOICE, name + '.m4a'); fs.mkdirSync(VOICE, { recursive: true }); wav(w, d, SR); run('-f', 'm4af', '-d', 'aac', '-b', String(rate), '-q', '127', w, f); return fs.statSync(f).size; });

const biquad = (d, b0, b1, b2, a0, a1, a2) => { const o = new Float32Array(d.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < d.length; i++) { const x = d[i], y = (b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0; o[i] = y; x2 = x1; x1 = x; y2 = y1; y1 = y; } return o; };
export const pass = (d, SR, f, high, q = .707) => { const w = 2 * Math.PI * f / SR, c = Math.cos(w), a = Math.sin(w) / (2 * q); return high ? biquad(d, (1 + c) / 2, -1 - c, (1 + c) / 2, 1 + a, -2 * c, 1 - a) : biquad(d, (1 - c) / 2, 1 - c, (1 - c) / 2, 1 + a, -2 * c, 1 - a); };
const boost = (d, SR, f, db, q) => { const w = 2 * Math.PI * f / SR, c = Math.cos(w), a = Math.sin(w) / (2 * q), A = 10 ** (db / 40); return biquad(d, 1 + a * A, -2 * c, 1 - a * A, 1 + a / A, -2 * c, 1 - a / A); };
/** How much of a voice lies in each of these bands, the middle first. */
const BANDS = [[400, 2200], [90, 250], [2600, 4200], [4200, 6800], [6800, 11000]], steep = (d, SR, f, high) => pass(pass(d, SR, f, high, .541), SR, f, high, 1.307);
export const tone = (d, SR) => BANDS.map(([a, b]) => steep(steep(d, SR, a, true), SR, b, false).reduce((e, v) => e + v * v, 0));
/** A band louder or softer by so many decibels, for each but the middle. */
export const match = (d, SR, db) => db.reduce((d, g, i) => { const [a, b] = BANDS[i + 1], f = Math.sqrt(a * b); return Math.abs(g) < .5 ? d : boost(d, SR, f, g, f / (b - a)); }, d);
/** A voice raised to carry, for a model that can't call out: less chest, more edge, and evenly loud. */
export const raise = (d, SR) => { d = boost(boost(pass(d, SR, 170, true), SR, 1900, 4, .8), SR, 3300, 3, 1); let e = 0; for (let i = 0; i < d.length; i++) { const a = Math.abs(d[i]); e += (a - e) * (a > e ? .02 : .0006); d[i] *= Math.min(6, (.12 / Math.max(.02, e)) ** .55); } return d; };
/** Cut to the words, with a breath left on either side, and bring to the same loudness as everybody else. from, to: where in what was given it begins and ends. */
export const finish = (d, SR, loud = .13) => { const F = [], ms = (t) => Math.round(t * SR / 1000), w = ms(20), h = ms(10); for (let i = 0; i + w <= d.length; i += h) { let e = 0; for (let k = 0; k < w; k++) e += d[i + k] ** 2; F.push(Math.sqrt(e / w)); } const top = [...F].sort((a, b) => a - b)[Math.floor(F.length * .95)], th = Math.max(.002, top * .03); let a = F.findIndex(v => v > th), b = F.length - 1; while (b > a && F[b] <= th) b--; let e = 0, n = 0; for (const v of F) if (v > top * .18) { e += v * v; n++; } const g = loud / Math.sqrt(e / n); a = Math.max(a, F.findIndex(v => v * g > .012) - 14); const from = Math.max(0, a * h - ms(30)), to = Math.min(d.length, b * h + w + ms(90)), o = d.slice(from, to); for (let i = 0; i < o.length; i++) { const v = o[i] * g * Math.min(1, i / ms(10), (o.length - i) / ms(40)), m = Math.abs(v); o[i] = m < .5 ? v : Math.sign(v) * (.5 + .32 * Math.tanh((m - .5) / .32)); } return Object.assign(o, { from, to }); };
/** Where one line ends and the next begins in a take of several. The times that come with it are good to a few hundredths of a second, now and then to a fifth: so each moves into the silence it must have meant, the longest near it. */
export const limits = (d, SR, L) => {
  const S = Math.round(SR / 200), E = []; for (let i = 0; i + S * 4 <= d.length; i += S) { let e = 0; for (let k = 0; k < S * 4; k++) e += d[i + k] ** 2; E.push(Math.sqrt(e / S / 4)); }
  const cut = (t) => {
    const c = Math.round(t * 200), loud = Math.max(...E.slice(Math.max(0, c - 240), c + 240)), th = Math.max(.0015, loud * .035); let best = null, top = -1; for (let i = Math.max(0, c - 40); i <= Math.min(E.length - 1, c + 40); i++) { if (E[i] > th) continue; let a = i, b = i; while (a > 0 && E[a - 1] <= th) a--; while (b < E.length - 1 && E[b + 1] <= th) b++; const s = Math.min(40, b - a + 1) - .7 * Math.max(0, a - c, c - b); if (s > top) { top = s; best = (a + b) / 2; } i = b; }
    if (best === null) { best = c; for (let i = Math.max(0, c - 20); i <= Math.min(E.length - 1, c + 20); i++) if (E[i] < (E[Math.round(best)] ?? 9)) best = i; } return Math.round((best + 2) * S);
  };
  return [0, ...L.slice(1).map(l => cut(l[0])), Math.min(d.length, Math.round((L.at(-1)[1] + .25) * SR))];
};
/** One recording: a breath, the lines with silence between them, a breath. Gives where each line begins and how long it lasts. */
export const lay = (parts, SR) => { const gap = Math.round(.34 * SR), at = []; let n = Math.round(.12 * SR); for (const p of parts) { at.push(n); n += p.length + gap; } const o = new Float32Array(n); parts.forEach((p, i) => o.set(p, at[i])); return { o, at: parts.map((p, i) => [+(at[i] / SR).toFixed(2), +(p.length / SR).toFixed(2)]) }; };

/** spoken.js and takes.json as they are, and as they should be. all: everything there is to say, so that what nobody says any more goes. */
export const kept = async () => ({ said: fs.existsSync(SAID) ? { ...(await import(SAID + '?' + Date.now())).SPOKEN } : {}, made: fs.existsSync(MADE) ? JSON.parse(fs.readFileSync(MADE)) : {} });
export const keep = ({ said, made }, all) => {
  for (const k of Object.keys(said)) if (!all[k]) { delete said[k]; delete made[k]; fs.rmSync(path.join(VOICE, k + '.m4a'), { force: true }); } const keys = Object.keys(all).filter(k => said[k]);
  fs.writeFileSync(SAID, `// Written by tools/voices: where each line begins in its recording and how long it lasts, in seconds, and how long the speaker who answers waited.\nexport const SPOKEN = {\n${keys.map(k => `  '${k}': ${JSON.stringify(said[k])},`).join('\n')}\n};\n`); fs.writeFileSync(MADE, JSON.stringify(Object.fromEntries(keys.map(k => [k, made[k]])), null, 1) + '\n');
};
