// The recording page. Kokoro runs in the browser; everything it would fetch from the network is answered by record.mjs from this computer, anything else is refused.
import { VOICES, SAY, sounds } from './cast.js';
const get = globalThis.fetch.bind(globalThis), blends = new Map(), raw = new Map();
globalThis.fetch = async (u, o) => { const s = String(u?.url || u), m = s.match(/Kokoro-82M-v1\.0-ONNX\/resolve\/[^/]+\/(.*)$/); if (m) { const v = m[1].match(/^voices\/(.*)\.bin$/); if (v && blends.has(v[1])) return new Response(blends.get(v[1]).buffer.slice(0)); return get(v ? '/kokoro/voices/' + v[1] + '.bin' : '/model/' + m[1]); } if (/^https?:/.test(s) && !s.startsWith(location.origin)) throw new Error('refused: ' + s); return get(u, o); };
const { KokoroTTS, env } = await import('/kokoro/dist/kokoro.web.js'); env.wasmPaths = { wasm: '/engine/ort-wasm-simd-threaded.jsep.wasm' };
const tts = await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', { dtype: 'fp32', device: 'webgpu' }), tok = tts.tokenizer, gen = tts.generate_from_ids.bind(tts);
/** A voice of the cast: the name of the file Kokoro will ask for. */
const voice = async (k) => { const e = Object.entries(VOICES[k].v); if (e.length === 1) return e[0][0]; const id = 'ax_' + k; if (!blends.has(id)) { let o = null; for (const [n, w] of e) { if (!raw.has(n)) raw.set(n, new Float32Array(await (await get('/kokoro/voices/' + n + '.bin')).arrayBuffer())); const r = raw.get(n); o ||= new Float32Array(r.length); for (let i = 0; i < o.length; i++) o[i] += r[i] * w; } blends.set(id, o); } return id; };
/** What a line sounds like, letter for letter. Kokoro's own speller does the work; it is stopped before it speaks. */
const spell = async (text) => { if (SAY[text]) return SAY[text]; let s = ''; tts.tokenizer = (p, o) => { s = p; return tok(p, o); }; tts.generate_from_ids = async () => null; try { await tts.generate(text.replace(/[‘’]/g, "'").replace(/[“”]/g, ''), { voice: 'af_heart' }); } finally { tts.tokenizer = tok; tts.generate_from_ids = gen; } return sounds(s); };
/** Seconds from the first sound to the last. */
const spoken = (d) => { let a = -1, b = 0; const w = 480; for (let i = 0; i + w < d.length; i += w) { let e = 0; for (let k = 0; k < w; k++) e += d[i + k] ** 2; if (e / w > 1.6e-5) { if (a < 0) a = i; b = i + w; } } return Math.max(.05, (b - Math.max(0, a)) / 24000); };
/** Letters a second. Left alone, short sentences come out hurried: nearly 20 and up to 29. Out of doors, with a band playing, 16.5 is easier to follow. */
const EASY = 16.5;
/** jobs: { n: file name, text, who, pace, cry }. A cry is raised by that much and may be hurried. Each comes back as raw samples at 24 kHz. */
globalThis.record = async (jobs) => {
  let sec = 0; const said = {}; for (const j of jobs) {
    const p = await spell(j.text), V = VOICES[j.who], up = (V.up || 1) * (j.cry || 1), v = await voice(j.who), ids = tok(p, { truncation: true }).input_ids, say = async (pace) => (await gen(ids, { voice: v, speed: pace / up })).audio; let pace = (j.pace || 1) * (V.pace || 1), a = await say(pace);
    const fast = j.text.length / (spoken(a) / up) / EASY; if (fast > 1.04 && !j.cry) a = await say(pace *= Math.max(.74, fast ** -.9)); said[j.n] = [p, +pace.toFixed(2)]; sec += a.length / 24000 / up; await get('/out/' + j.n + '.f32', { method: 'POST', body: a.buffer });
  } await get('/out/said.json', { method: 'POST', body: JSON.stringify(said) }); return sec;
};
globalThis.__ready = true;
