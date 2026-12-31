// Record what is said in the park with Kokoro, an open speech model that runs on this computer. eleven.mjs records with ElevenLabs instead, which sounds more like people talking.
//   node record.mjs <kit> [name ...]     these recordings: a conversation, call-fig8, stops ...; without names, all that ElevenLabs has not made
//   node crowd.mjs                       afterwards: the murmur of the crowd, mixed from all the recordings
// The kit is a folder with three things in it, none of them in this repository:
//   model/   config.json, tokenizer.json, tokenizer_config.json and onnx/model.onnx of onnx-community/Kokoro-82M-v1.0-ONNX (Hugging Face)
//   kokoro/  the npm package kokoro-js 1.2.1, unpacked
//   engine/  ort-wasm-simd-threaded.jsep.wasm of the onnxruntime-web that kokoro-js was built with
// Raw takes are kept in <kit>/takes. Needs Google Chrome, and macOS for afconvert.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import { VOICES } from './cast.js'; import { list, stamp } from './list.mjs'; import { read, pass, raise, finish, lay, save, kept, keep } from './sound.mjs';
const HERE = path.dirname(fileURLToPath(import.meta.url)), [, , KIT, ...only] = process.argv, SR = 24000, TAKES = path.join(KIT || '', 'takes'); if (!KIT || !fs.existsSync(path.join(KIT, 'model/onnx/model.onnx'))) { console.error('node record.mjs <kit> [name ...]'); process.exit(1); }

// ---- sound ------------------------------------------------------------------------------------------
/** Play faster: higher, and from a shorter throat. The pace was slowed beforehand to make up for it. */
const higher = (d, k) => { const n = Math.floor(d.length / k), o = new Float32Array(n), W = 24, c = Math.min(1, 1 / k); for (let i = 0; i < n; i++) { const p = i * k; let s = 0; for (let j = Math.max(0, Math.ceil(p - W)); j <= p + W && j < d.length; j++) { const x = p - j; s += d[j] * (Math.abs(x) < 1e-6 ? c : Math.sin(Math.PI * x * c) / (Math.PI * x)) * (.5 + .5 * Math.cos(Math.PI * x / W)); } o[i] = s; } return o; };
const done = (d, call) => finish(call ? raise(d, SR) : pass(d, SR, 70, true), SR, call ? .17 : .13);

// ---- the session --------------------------------------------------------------------------------------
const all = list(), S = await kept(), names = only.length ? only : Object.keys(all).filter(k => !/^eleven /.test(S.made[k])), jobs = []; for (const k of names) { if (!all[k]) throw new Error('no such recording: ' + k); all[k].forEach((l, i) => jobs.push({ n: k + '-' + i, ...l })); } fs.mkdirSync(TAKES, { recursive: true });
if (jobs.length && !process.env.MIX) { // MIX=1: the raw takes are there already
  const roots = { model: path.join(KIT, 'model'), kokoro: path.join(KIT, 'kokoro'), engine: path.join(KIT, 'engine') }, type = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.wasm': 'application/wasm' };
  const server = http.createServer((q, a) => { const u = decodeURIComponent(new URL(q.url, 'http://x').pathname), [, k, ...rest] = u.split('/'), root = roots[k] || (rest.length ? null : HERE), f = root && path.join(root, ...(roots[k] ? rest : [k || 'studio.html'])); if (q.method === 'POST' && k === 'out') { q.pipe(fs.createWriteStream(path.join(TAKES, path.basename(u)))).on('finish', () => a.end('ok')); return; } if (u === '/jobs.json') { a.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify(jobs)); return; } if (!f || !f.startsWith(root) || !fs.existsSync(f)) { a.writeHead(404).end(); return; } a.writeHead(200, { 'content-type': type[path.extname(f)] || 'application/octet-stream', 'cross-origin-opener-policy': 'same-origin', 'cross-origin-embedder-policy': 'require-corp' }); fs.createReadStream(f).pipe(a); }); await new Promise(r => server.listen(0, '127.0.0.1', r));
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'studio-')), sh = spawn('node', [path.join(HERE, '../shot.mjs'), prof, `http://127.0.0.1:${server.address().port}/`, TAKES, '-', '600', '400'], { stdio: ['pipe', 'pipe', 'inherit'] }); let log = ''; sh.stdout.on('data', b => log += b); sh.stdin.end(JSON.stringify([{ eval: "(async()=>record(await(await fetch('/jobs.json')).json()))()", wait: 200 }])); await new Promise(r => sh.on('close', r)); server.close(); fs.rmSync(prof, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); const sec = log.match(/^= ([\d.]+)$/m); if (!sec) throw new Error('nothing recorded\n' + log); console.log(`${jobs.length} lines, ${Math.round(sec[1])} s`);
}
let bytes = 0; for (const k of names) { const r = lay(all[k].map((l, i) => { const up = (VOICES[l.who].up || 1) * (l.cry || 1), d = read(path.join(TAKES, `${k}-${i}.f32`)); return done(up !== 1 ? higher(d, up) : d, l.call); }), SR); bytes += save(k, r.o, SR, 36000); S.said[k] = r.at; S.made[k] = stamp(all[k]); }
keep(S, all); console.log(`${names.length} recordings, ${(bytes / 1024).toFixed(0)} KB`);
