// Runs the world in headless Chrome and checks that it still holds together. About half a minute.
//   node idora-park/tools/check.mjs [name ...]      names: files start walls reach foot run town porch rides traffic crowd fares
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), PORT = 8190 + process.pid % 600, SIDE = 5;

/** Go everywhere a visitor's feet can go. Anywhere that is closed to the crowd is a wall you can walk through, or a floor you can fall through. */
function walls() {
  const A = idora.app, N = A.nav, P = A.park, R = A.rides, s = .4, X = i => -290 + i * s, Z = j => -350 + j * s, K = (i, j) => i * 4096 + j, gate = P.places.find(p => p.id === 'gate'), poly = A.W.park.p;
  const inPark = (x, z) => { let c = false; for (let a = 0, b = poly.length - 1; a < poly.length; b = a++) { const [p, q] = poly[a], [r, t] = poly[b]; if ((q > z) !== (t > z) && x < (r - p) * (z - q) / (t - q) + p) c = !c; } return c; };
  const meant = [[R.flying.x, R.flying.z, 14.4], [P.swing.x, P.swing.z, 14], [R.balloon.x, R.balloon.z, 5]]; // ride enclosures a visitor may enter and the crowd may not
  const i0 = Math.round((gate.x - 6 + 290) / s), j0 = Math.round((gate.z + 350) / s), Y = new Map([[K(i0, j0), N.floor(X(i0), Z(j0))]]), todo = [[i0, j0]];
  while (todo.length) { const [i, j] = todo.pop(), y = Y.get(K(i, j)), under = N.low(X(i), Z(j), y); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const I = i + a, J = j + b, k = K(I, J), x = X(I), z = Z(J); if (Y.has(k) || !inPark(x, z)) continue; const p = N.push(x, z, .34, y); if (Math.hypot(p[0] - x, p[1] - z) > .15 || (N.low(x, z, y) && !under)) continue; Y.set(k, N.floor(x, z, y)); todo.push([I, J]); } }
  const bad = new Set(); for (const [k, y] of Y) { const x = X(Math.floor(k / 4096)), z = Z(k % 4096); if ([[0, 0], [.5, 0], [-.5, 0], [0, .5], [0, -.5]].some(o => N.open(x + o[0], z + o[1])) || Math.abs(y - P.rinkY) < .1 || meant.some(m => Math.hypot(x - m[0], z - m[1]) < m[2])) continue; bad.add(k); }
  const found = []; for (const k of [...bad]) { if (!bad.delete(k)) continue; const st = [k]; let n = 0, x = 0, z = 0; while (st.length) { const m = st.pop(), i = Math.floor(m / 4096), j = m % 4096; n++; x += X(i); z += Z(j); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (bad.delete(K(i + a, j + b))) st.push(K(i + a, j + b)); } if (n > 250) found.push(`${(n * s * s).toFixed(0)} m2 at ${(x / n).toFixed(0)},${(z / n).toFixed(0)}`); }
  return [!found.length && Y.size > 200000, `${(Y.size * s * s).toFixed(0)} m2 within reach, ${found.join('; ') || 'nothing leaks'}`];
}
/** Every open spot, place, ride exit and bench joins up with the gate. */
function reach() {
  const A = idora.app, N = A.nav, P = A.park, g = P.places.find(p => p.id === 'gate'), f = N.field('check', g.x - 6, g.z), miss = []; let open = 0, got = 0; for (let k = 0; k < N.cost.length; k++) if (N.cost[k]) { open++; if (f.D[k] < 65535) got++; }
  const near = (id, x, z, r) => { const k = N.near(x, z, 16); if (k < 0 || f.D[k] === 65535 || Math.hypot(N.xz(k)[0] - x, N.xz(k)[1] - z) > r) miss.push(id); };
  for (const p of P.places) near(p.id, p.x, p.z, p.id === 'shattuckgate' ? 6 : 2.5); for (const r of A.rides.list) near(r.id + ' exit', ...r.exit, 2.5); for (const s of P.seats) if (s.kind === 'bench') near(`bench ${s.x.toFixed(0)},${s.z.toFixed(0)}`, s.x, s.z, 3);
  return [open === got && !miss.length, `${got} of ${open} open cells, ${miss.length ? 'not reached: ' + miss.join(', ') : 'every place, ride and bench'}`];
}
/** Steer the visitor from the gate to every place with the real walking physics. */
function foot(part, of) {
  const A = idora.app, P = idora.player, N = A.nav, D = [0, 0], fail = [], g = A.park.places.find(p => p.id === 'gate'), T = [...A.park.places.filter(p => p.id !== 'shattuckgate').map(p => [p.id, p.x, p.z]), ...A.rides.list.map(R => [R.id + ' exit', ...R.exit])].filter((_, i) => i % of === part);
  for (const [id, x, z] of T) { P.release(); P.stand(g.x - 6, g.z, 0); P.then = null; P.black = 0; P.keys.clear(); P.keys.add('KeyW'); P.keys.add('ShiftLeft'); const f = N.field('w:' + id, x, z); let d = 1e9, best = 1e9, t = 0; for (; t < 150 && best > 1.6; t += 1 / 40) { N.dir(f, P.x, P.z, D); P.yaw = Math.atan2(-D[0], -D[1]); P.update(1 / 40); d = Math.hypot(P.x - f.x, P.z - f.z); best = Math.min(best, d); if (P.y !== P.y) break; } if (!(best <= 1.6)) fail.push(`${id} (${best.toFixed(1)} m short at ${P.x.toFixed(0)},${P.z.toFixed(0)})`); }
  P.keys.clear(); return [!fail.length, `${T.length - fail.length} of ${T.length} places reached${fail.length ? '; not ' + fail.join(', ') : ''}`];
}
/** Running: the switch, the Q key and Shift, how fast it is, and that people get out of the way. */
function pace() {
  const A = idora.app, P = idora.player, N = A.nav, C = A.crowd, D = [0, 0], bad = [], b = document.querySelector('#pace'), key = (type, k, code) => dispatchEvent(new KeyboardEvent(type, { key: k, code })), g = A.park.places.find(p => p.id === 'gate');
  const go = () => { P.release(); P.stand(-275, -420, 0); P.then = null; P.black = 0; P.keys.add('KeyW'); for (let i = 0; i < 120; i++) P.update(1 / 60); const v = Math.hypot(P.vx, P.vz); P.keys.delete('KeyW'); return v; }, want = (what, on) => { const v = go(); if (b.hidden || b.getAttribute('aria-pressed') !== String(on) || Math.abs(v - (on ? 7.5 : 2.5)) > .1) bad.push(`${what}: ${v.toFixed(1)} m/s, switch ${b.getAttribute('aria-pressed')}${b.hidden ? ', hidden' : ''}`); return v; };
  if (P.runT) b.click(); want('at first', false); b.click(); const fast = want('after a tap', true); key('keydown', 'q', 'KeyQ'); key('keyup', 'q', 'KeyQ'); want('after Q', false); key('keydown', 'Shift', 'ShiftLeft'); if (Math.abs(go() - 7.5) > .1) bad.push('Shift does not run'); key('keyup', 'Shift', 'ShiftLeft'); want('after Shift', false);
  P.toggleFly(); if (!b.hidden) bad.push('the switch shows in the air'); P.release(); P.stand(g.x - 6, g.z, 0); P.then = null; P.black = 0; P.keys.clear(); const through = new Set(), by = new Set();
  for (const id of ['theatre', 'rink', 'mgr', 'bandstand', 'fig8']) { const p = A.park.places.find(q => q.id === id); if (!p) continue; P.stand(g.x - 6, g.z, 0); P.keys.add('KeyW'); P.keys.add('ShiftLeft'); const f = N.field('w:' + id, p.x, p.z); let best = 1e9; for (let t = 0; t < 60 && best > 2; t += 1 / 40) { N.dir(f, P.x, P.z, D); P.yaw = Math.atan2(-D[0], -D[1]); P.update(1 / 40); A.world(1 / 40); A.transit.events.length = 0; best = Math.min(best, Math.hypot(P.x - f.x, P.z - f.z)); for (const L of [C.strollers, C.watch]) for (const q of L) { if (!q.on) continue; const d = Math.hypot(q.x - P.x, q.z - P.z); if (d < 1.6) by.add(q); if (d < .3) through.add(q); } } }
  P.keys.clear(); if (through.size > 3) bad.push(`ran through ${through.size} people`); return [!bad.length, bad.join('; ') || `${(fast / 2.5).toFixed(0)} times walking pace with the switch, Q or Shift; passed ${by.size} people close by, ran into ${through.size}`];
}
/** Out in the neighborhood: walk straight at houses, wagons and automobiles, and lean on every pole and fence. None may let the visitor in. */
function town() {
  const A = idora.app, P = idora.player, N = A.nav, W = A.W, bad = [], go = (x, z, X, Z, run) => { P.release(); P.stand(x, z, 0); P.then = null; P.black = 0; P.keys.clear(); P.keys.add('KeyW'); if (run) P.keys.add('ShiftLeft'); P.yaw = Math.atan2(x - X, z - Z); }; let seed = 1912, n = 0, m = 0; const R = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const within = (x, z, r) => (N.cb.get(Math.floor(x / 24) * 4096 + Math.floor(z / 24)) || []).some(c => { const dx = x - c.x, dz = z - c.z, u = dx * c.c + dz * c.s, v = -dx * c.s + dz * c.c, q = c.r; return u > q[0] + r && u < q[2] - r && v > q[1] + r && v < q[3] - r; }), H = W.houses.filter(h => h.x > -950 && h.x < 525 && h.z > -980 && h.z < 495);
  for (let i = 0; i < 700; i++) { const h = H[Math.floor(R() * H.length)], a = R() * 6.283, d = 14 + R() * 18, x = h.x + Math.cos(a) * d, z = h.z + Math.sin(a) * d; if (within(x, z, -.4) || N.inSolid(x, z)) continue; n++; go(x, z, h.x, h.z, i % 2); for (let t = 0, k = 0; t < 12; t += 1 / 60) { P.update(1 / 60); if (within(P.x, P.z, .12) && ++k > 3) { bad.push(`house at ${P.x.toFixed(0)},${P.z.toFixed(0)}`); break; } } }
  for (const v of A.traffic.list) { const e = v.m.elements, [w, a, b] = v.K.box; if (e[12] < -900 || e[12] > 480 || e[14] < -900 || e[14] > 450) continue; A.cam.position.set(e[12] + 12, W.terr(e[12], e[14]) + 1.7, e[14]); A.world(.02); for (const s of [1, -1]) for (const o of [a * .6, 0, b * .6]) { m++; const x = e[12] + e[0] * s * 5 + e[8] * o, z = e[14] + e[2] * s * 5 + e[10] * o; go(x, z, x - e[0] * s, z - e[2] * s); for (let t = 0; t < 4; t += 1 / 60) { P.update(1 / 60); A.traffic.update(1 / 60, t, A.cam, 14.5, 1); const dx = P.x - e[12], dz = P.z - e[14], u = Math.abs(dx * e[0] + dz * e[2]), q = dx * e[8] + dz * e[10]; if (Math.min(w - u, q - a, b - q) > .1) { bad.push(`${v.kind} at ${e[12].toFixed(0)},${e[14].toFixed(0)}`); break; } } } }
  for (const [x, z] of A.town.posts) { const q = N.push(x + .05, z, .34); if (Math.hypot(q[0] - x, q[1] - z) < .4) bad.push(`pole at ${x.toFixed(0)},${z.toFixed(0)}`); } for (const f of A.town.fences) { const u = (f.r[0] + f.r[2]) / 2, v = (f.r[1] + f.r[3]) / 2, x = f.x + u * f.c - v * f.s, z = f.z + u * f.s + v * f.c, q = N.push(x, z, .34); if (Math.hypot(q[0] - x, q[1] - z) < .3) bad.push(`fence at ${x.toFixed(0)},${z.toFixed(0)}`); }
  P.keys.clear(); return [!bad.length && n > 500, `${n} walks at houses, ${m} at vehicles, ${A.town.posts.length} poles, ${A.town.fences.length} fences${bad.length ? '; went through ' + bad.slice(0, 5).join(', ') : ''}`];
}
/** 5965 Shattuck: up the walk and the steps to the front door, then lean on the door and on the rail. Places are in feet from the corner of the house, as in bungalow.js. */
function porch() {
  const A = idora.app, P = idora.player, F = .3048, a = -.043 - Math.PI / 2, c = Math.cos(a), s = Math.sin(a), at = (u, w) => { const x = -4.3 + u * F, z = 8.41 + w * F; return [-297.83 + x * c - z * s, -554.95 + x * s + z * c]; }, bad = [], up = () => P.y - A.W.terr(P.x, P.z);
  const walk = (u, w, sec = 12) => { const [x, z] = at(u, w); P.keys.add('KeyW'); let d = 9; for (let t = 0; t < sec && d > .35; t += 1 / 60) { d = Math.hypot(P.x - x, P.z - z); P.yaw = Math.atan2(P.x - x, P.z - z); P.update(1 / 60); } P.keys.clear(); return d; };
  P.release(); P.stand(...at(10, 24), 0); P.then = null; P.black = 0; P.update(1 / 60); if (P.where()[1] !== 'house') bad.push('no card at the gate'); for (const q of [[10.5, 12], [11, 4], [13, 1.8], [18.4, 1.8], [22, 0], [23.3, -5.6]]) if (walk(...q) > .4) bad.push(`stuck on the way to ${q}`);
  const top = up(); if (!(top > .55 && top < 1.1)) bad.push(`porch floor at ${top.toFixed(2)} m`); walk(23.3, -12, 3); const [dx, dz] = at(23.3, -7.24); if (Math.hypot(P.x - dx, P.z - dz) > .9) bad.push('went through the front door'); walk(23.3, 0); for (const q of [[23.3, 9], [32, 1]]) { walk(...q, 3); if (up() < .5) bad.push('went through the rail'); walk(23.3, 0); }
  return [!bad.length, bad.join('; ') || `up five steps to the front door, ${(top / F).toFixed(1)} feet above the ground; door and rail hold`];
}
/** Take each ride to its end: it must finish by itself and put the visitor back on their feet. */
async function rides(part, of) {
  const A = idora.app, P = idora.player, fail = [], L = A.rides.list.filter((_, i) => i % of === part), rest = ms => new Promise(r => setTimeout(r, ms)), c = A.cam.position;
  for (const R of L) { P.board(R.id); await rest(1500); const on = P.mode === 'ride' && P.ride?.id === R.id; let t = 0, ok = on; for (; t < 420 && P.mode === 'ride' && !P.then; t += .05) { if (R.id === 'race') P.keys.add('ArrowUp'); P.update(.05); A.world(.05); if (!isFinite(c.x + c.y + c.z)) { ok = false; break; } } P.keys.clear(); await rest(1500); if (!ok || t >= 420 || P.mode !== 'walk') fail.push(`${R.id} (${on ? P.mode + ' after ' + t.toFixed(0) + ' s' : 'would not board'})`); if (P.mode === 'ride') { P.getOff(); await rest(1300); } }
  return [!fail.length, `${L.length - fail.length} of ${L.length} rides${fail.length ? '; not ' + fail.join(', ') : ': ' + L.map(r => r.id).join(', ')}`];
}
/** Fifteen simulated minutes: streetcars, coasters and walkers keep moving, and nothing goes to infinity. */
function traffic(hour) {
  const A = idora.app, T = A.transit, bad = new Set(), at = new Map(); let hold = 0; A.hour = hour; for (let i = 0; i < 18000; i++) { A.hour = hour; A.world(.05); T.events.length = 0; if (i % 200) continue; for (const c of T.cars) { if (!isFinite(c.s + c.v + c.m.elements[12])) bad.add('car ' + c.num); if (c.v > 16) bad.add('speeding car ' + c.num); const p = at.get(c) || { s: c.s, t: 0 }; p.t = Math.abs(p.s - c.s) < .05 ? p.t + 10 : 0; p.s = c.s; at.set(c, p); hold = Math.max(hold, p.t); } for (const f of A.crowd.strollers) if (!isFinite(f.x + f.z)) bad.add('walker'); for (const id of ['fig8', 'scenic', 'rapids']) for (const t of A.rides[id].tr) if (!isFinite(t.s + t.v)) bad.add(id); }
  return [!bad.size && hold <= 40, `${T.cars.length} cars at ${hour} h, longest stop ${hold} s${bad.size ? '; broken: ' + [...bad].join(', ') : ''}`];
}
/** Five simulated minutes of the crowd: nobody in a wall, nobody stuck. */
function crowd() {
  const A = idora.app, N = A.nav, C = A.crowd.strollers, from = C.map(f => [f.x, f.z]), far = C.map(() => 0); let n = 0, all = 0, deep = 0; for (let i = 0; i < 6000; i++) { A.hour = 15; A.world(.05); A.transit.events.length = 0; if (i % 100 || i < 200) continue; C.forEach((f, j) => { far[j] = Math.max(far[j], Math.hypot(f.x - from[j][0], f.z - from[j][1])); if (!f.on) return; all++; if (N.inSolid(f.x, f.z)) { n++; const p = N.push(f.x, f.z, 0); deep = Math.max(deep, Math.hypot(p[0] - f.x, p[1] - f.z)); } }); }
  const still = C.filter((f, j) => f.on && far[j] < 3).length; return [n / all < .003 && deep < .4 && still < 4, `${n} of ${all} samples touch a wall, deepest ${deep.toFixed(2)} m, ${still} stuck`];
}
/** Seven simulated minutes at the stops: people wait, board, ride and get off again. */
function fares() {
  const A = idora.app, F = A.fares, T = A.transit; let bad = 0, on = 0, off = 0, hold = 0; const was = new Map(), held = new Map(); T.me = null; A.crowd.solidMe = false; A.cam.position.set(-286, A.W.terr(-286, -196) + 1.7, -196); for (let i = 0; i < 12600; i++) { A.hour = 14.5; A.world(1 / 30); T.events.length = 0; for (const f of F.list) { const m = was.get(f); if (m !== f.m) { if (m === 2) on++; if (m === 6) off++; was.set(f, f.m); } if (!isFinite(f.x + f.z)) bad++; } for (const c of T.cars) if (c.k === 's') { const t = c.v < .02 ? (held.get(c) || 0) + 1 / 30 : 0; held.set(c, t); hold = Math.max(hold, t); } }
  return [!bad && on > 5 && off > 5 && hold < 45, `${on} boarded, ${off} got off, longest wait at a stop ${hold.toFixed(0)} s`];
}

/** The first library host is blocked for this one, so the world has to come up with the second. */
function start() { return [!!globalThis.three170 && idora.app.ready, 'opens when the first library host does not answer']; }
/** Nothing is used from three.js that js/three.js does not pass on, and the page asks for every module up front. */
function files() {
  const js = path.join(here, '../../public/idora-park/js'), read = f => fs.readFileSync(path.join(js, f), 'utf8'), L = fs.readdirSync(js).filter(f => f.endsWith('.js')), given = new Set(read('three.js').match(/\{([^}]*)\}/)[1].match(/\w+/g)), page = read('../index.html'), bad = [];
  for (const f of L) { for (const m of read(f).matchAll(/\bTHREE\.(\w+)/g)) if (!given.has(m[1])) bad.push(`${f} uses THREE.${m[1]}`); if (!page.includes(`"js/${f}"`)) bad.push(`index.html does not preload ${f}`); }
  return [!bad.length, bad.length ? [...new Set(bad)].slice(0, 6).join('; ') : `${L.length} modules, ${given.size} library names`];
}

const JOBS = [['start', start], ['walls', walls], ['reach', reach], ...[0, 1, 2].map(i => ['foot', foot, i, 3]), ['run', pace], ['town', town], ['porch', porch], ...[0, 1, 2, 3].map(i => ['rides', rides, i, 4]), ['traffic', traffic, 14.5], ['traffic', traffic, 21.5], ['crowd', crowd], ['fares', fares]];
const want = process.argv.slice(2), todo = JOBS.filter(j => !want.length || want.includes(j[0])), server = spawn(process.execPath, [path.join(here, 'serve.mjs'), PORT], { stdio: 'ignore' }), t0 = Date.now(); let failed = 0;
const run = ([name, fn, ...args]) => new Promise(done => { const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'idora-')), js = `(async()=>JSON.stringify(await (${fn})(${args.map(a => JSON.stringify(a)).join(',')})))()`, p = spawn(process.execPath, [path.join(here, 'shot.mjs'), dir, `http://localhost:${PORT}/index.html?q=light`, dir, '-', '960', '600'], { env: name === 'start' ? { ...process.env, BLOCK: '*cdn.jsdelivr.net*' } : process.env }); let out = '';
  p.stdout.on('data', d => out += d); p.stderr.on('data', d => out += d); p.on('close', () => { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); const line = out.split('\n').filter(l => l.startsWith('= [')).pop(), [ok, text] = line ? JSON.parse(line.slice(2)) : [false, 'no answer: ' + out.split('\n').filter(l => /EVAL|EXCEPTION|rror|NOT READY/.test(l) && !/favicon/.test(l)).slice(0, 2).join(' ')]; if (!ok) failed++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${name.padEnd(8)}${text}`); done(); });
  p.stdin.end(JSON.stringify([{ eval: "document.querySelector('[data-go=gate]').click()", wait: 2000 }, { eval: js, wait: 10 }])); });
if (!want.length || want.includes('files')) { const [ok, text] = files(); if (!ok) failed++; console.log(`${ok ? 'ok  ' : 'FAIL'} files   ${text}`); }
await new Promise(r => setTimeout(r, 500)); await Promise.all(Array.from({ length: SIDE }, async () => { while (todo.length) await run(todo.shift()); })); server.kill();
console.log(`${failed ? failed + ' failed' : 'all good'} in ${((Date.now() - t0) / 1000).toFixed(0)} s`); process.exit(failed ? 1 : 0);
