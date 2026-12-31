// Record what is said in the park with ElevenLabs. A conversation is one request, so that the people in it answer each other. actors.js says who speaks, and how.
//   node eleven.mjs [name ...]                     what would be recorded, and how many characters that is. Sends nothing
//   node eleven.mjs --go --max 30000 [name ...]    records it, and stops before it would come to more characters than that
//   node eleven.mjs --again --go --max 900 ninth   another take of this one; the old take is kept
//   node eleven.mjs --cut [name ...]               from the takes into the site: each line by itself, all equally loud, and how long the next speaker waits
//   node crowd.mjs                                 afterwards: the murmur of the crowd
// It needs a paid plan, its key in the Mac's keychain under the name elevenlabs (or the one in ELEVENLABS_KEYCHAIN), and macOS for afconvert. The key is never shown.
// Takes are kept outside the repository, in ~/Movies/idorapark-voices or TAKES. ELEVENLABS_URL points to a stand-in, to try all this without the service; then no key is read.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
import { ask } from './actors.js'; import { list, stamp } from './list.mjs'; import { open, pass, finish, lay, save, kept, keep } from './sound.mjs';
const args = process.argv.slice(2), flag = (k, n = 1) => { const i = args.indexOf(k); return i < 0 ? null : args.splice(i, n).at(-1); }, go = flag('--go'), again = flag('--again'), cutting = flag('--cut'), cap = +flag('--max', 2) || 0, all = list(), names = args.length ? args : Object.keys(all);
const { ELEVENLABS_URL, ELEVENLABS_KEYCHAIN = 'elevenlabs', TAKES = path.join(os.homedir(), 'Movies/idorapark-voices') } = process.env, file = (take, x) => path.join(TAKES, take + x), had = (take) => fs.existsSync(file(take, '.json')) ? JSON.parse(fs.readFileSync(file(take, '.json'))) : null, letters = (b) => b.inputs.reduce((n, l) => n + l.text.length, 0);
const wrong = names.filter(k => !all[k]); if (wrong.length) { console.error('no such recording: ' + wrong.join(' ')); process.exit(1); }

// ---- the takes ------------------------------------------------------------------------------------------
if (!cutting) {
  const every = names.flatMap(k => ask(k, all[k])), jobs = every.filter(q => again || had(q.take)?.hash !== stamp(q.body)), n = jobs.reduce((s, q) => s + letters(q.body), 0), long = jobs.find(q => letters(q.body) > 2000); if (long) throw new Error(`${long.take} has more than 2,000 characters`);
  console.log(`${jobs.length} to record, ${n.toLocaleString('en-US')} characters. ${every.length > jobs.length ? `${every.length - jobs.length} are recorded already.` : ''}`); if (!go || !jobs.length) process.exit(); if (!cap) { console.log('Say how many characters may be used, with --max. Nothing was sent.'); process.exit(1); }
  const key = ELEVENLABS_URL ? 'none' : execFileSync('security', ['find-generic-password', '-s', ELEVENLABS_KEYCHAIN, '-w'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(), wait = (s) => new Promise(r => setTimeout(r, s * 1000)); fs.mkdirSync(TAKES, { recursive: true }); let used = 0, done = 0, stop = '';
  const one = async ({ take, body }) => {
    for (let k = 0; ; k++) {
      let r; try { r = await fetch(`${ELEVENLABS_URL || 'https://api.elevenlabs.io'}/v1/text-to-dialogue/with-timestamps?output_format=mp3_44100_128`, { method: 'POST', headers: { 'xi-api-key': key, 'content-type': 'application/json' }, body: JSON.stringify(body) }); } catch (e) { stop ||= `${take}: no answer (${e.cause?.code ?? e.message}). It may have been charged all the same: look before trying again.`; return; }
      if ((r.status === 429 || r.status === 409) && k < 6) { await wait((ELEVENLABS_URL ? .1 : 2) * 2 ** k); continue; } if (!r.ok) { used -= letters(body); stop ||= `${take}: ${r.status} ${(await r.text()).slice(0, 300)}`; return; }
      const a = await r.json(), lines = body.inputs.map((_, i) => { const S = a.voice_segments.filter(s => s.dialogue_input_index === i); return S.length ? [Math.min(...S.map(s => s.start_time_seconds)), Math.max(...S.map(s => s.end_time_seconds))] : null; });
      if (had(take)) { let v = 1; while (fs.existsSync(file(take, `.old${v}.json`))) v++; for (const x of ['.json', '.mp3']) if (fs.existsSync(file(take, x))) fs.renameSync(file(take, x), file(take, `.old${v}${x}`)); }
      fs.writeFileSync(file(take, '.mp3'), Buffer.from(a.audio_base64, 'base64')); fs.writeFileSync(file(take, '.json'), JSON.stringify({ hash: stamp(body), at: new Date().toISOString(), lines, body })); done++; return;
    }
  };
  await Promise.all([1, 2, 3, 4].map(async () => { while (jobs.length && !stop) { const c = letters(jobs[0].body); if (used + c > cap) { stop ||= `Stopped before ${jobs[0].take}: one more would be over ${cap.toLocaleString('en-US')}.`; break; } used += c; await one(jobs.shift()); } }));
  console.log(`${done} recorded, ${used.toLocaleString('en-US')} characters used.`); if (stop) { console.log(stop); process.exitCode = 1; } process.exit();
}

// ---- into the site ----------------------------------------------------------------------------------------
const SR = 32000, STEP = SR / 200, S = await kept(), odd = []; let bytes = 0, n = 0;
/** Some speak so low that finish() would take the ends of their words for silence. */
const up = (d) => { const m = d.reduce((m, v) => Math.max(m, Math.abs(v)), 1e-4); return d.map(v => v * .8 / m); };
/** Where one line ends and the next begins. The times that come with a take are good to a few hundredths of a second, now and then to a fifth: so each moves into the silence it must have meant, the longest near it. */
const limits = (d, L) => {
  const E = []; for (let i = 0; i + STEP * 4 <= d.length; i += STEP) { let e = 0; for (let k = 0; k < STEP * 4; k++) e += d[i + k] ** 2; E.push(Math.sqrt(e / STEP / 4)); }
  const cut = (t) => {
    const c = Math.round(t * 200), loud = Math.max(...E.slice(Math.max(0, c - 240), c + 240)), th = Math.max(.0015, loud * .035); let best = null, top = -1; for (let i = Math.max(0, c - 40); i <= Math.min(E.length - 1, c + 40); i++) { if (E[i] > th) continue; let a = i, b = i; while (a > 0 && E[a - 1] <= th) a--; while (b < E.length - 1 && E[b + 1] <= th) b++; const s = Math.min(40, b - a + 1) - .7 * Math.max(0, a - c, c - b); if (s > top) { top = s; best = (a + b) / 2; } i = b; }
    if (best === null) { best = c; for (let i = Math.max(0, c - 20); i <= Math.min(E.length - 1, c + 20); i++) if (E[i] < (E[Math.round(best)] ?? 9)) best = i; } return Math.round((best + 2) * STEP);
  };
  return [0, ...L.slice(1).map(l => cut(l[0])), Math.min(d.length, Math.round((L.at(-1)[1] + .25) * SR))];
};
for (const k of names) {
  const L = all[k], Q = ask(k, L), T = Q.map(q => had(q.take)), call = !!L[0].call; if (T.some((t, j) => t?.hash !== stamp(Q[j].body))) { if (args.length || T.some(Boolean)) odd.push(`${k}: ${T.every(Boolean) ? 'changed since it was recorded' : 'not recorded'}`); continue; } if (T.some(t => t.lines.some(l => !l))) { odd.push(`${k}: a line is missing`); continue; }
  const P = [], at = []; Q.forEach((q, j) => { const d = open(file(q.take, '.mp3'), SR), C = limits(d, T[j].lines); q.of.forEach((i, m) => { const how = q.body.inputs[m].text.match(/^\[([^\]]*)\]/)?.[1] || '', p = P[i] = finish(up(pass(d.slice(C[m], Math.max(C[m] + STEP * 8, C[m + 1])), SR, call ? 110 : 70, true)), SR, call ? .17 : /whisper|soft|quiet|hushed/.test(how) ? .09 : .13), v = L[i].text.length / (p.length / SR); at[i] = [C[m] + p.from, C[m] + p.to]; if (v > 30 || v < 4) odd.push(`${k}: line ${i + 1} goes at ${v.toFixed(0)} letters a second`); }); });
  const r = lay(P, SR); bytes += save(k, r.o, SR, 48000); n++; S.said[k] = r.at.map((a, i) => call || i + 1 === L.length ? a : [...a, +Math.min(1.2, Math.max(0, at[i + 1][0] - at[i][1]) / SR).toFixed(2)]); S.made[k] = 'eleven ' + stamp(Q.map(q => q.body));
}
keep(S, all); console.log(`${n} recordings, ${(bytes / 1048576).toFixed(1)} MB`); if (odd.length) { console.log(odd.join('\n')); process.exitCode = 1; }
