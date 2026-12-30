// The jump, tried out with the real walking physics: what one gets over, what nobody may get into, and what comes within reach.
// Used by tools/check.mjs jump, and from the workbench: const J = await import('./dev/jump.js'), L = new J.Leaper(app, player); L.low(app.park.solids.filter(s => s.top))
import { TUCK, HEAD } from '../js/nav.js';
import { HIGH, PULL, RUN, EDGE } from '../js/player.js';
import { inPoly, polyDist } from '../js/util.js';
const r1 = (v) => Math.round(v * 10) / 10, DIR = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1], [2, 1], [1, 2], [-1, 2], [-2, 1], [-2, -1], [-1, -2], [1, -2], [2, -1]];

export class Leaper {
  /** From here on nobody sits anywhere and no wagon is in the way, and all that hangs overhead has been read. */
  constructor(app, P) { Object.assign(this, { app, P, N: app.nav, W: app.W }); P.release(); P.then = null; P.black = 0; P.leapt = true; P.cars = (x, z) => [x, z]; this.N.taken = () => false; for (let x = -290; x < 60; x += 24) for (let z = -350; z < -20; z += 24) while (!this.N.over.read(x, z, 300)); }
  near(x, z) { const [d, id] = this.app.park.places.map(p => [Math.hypot(p.x - x, p.z - z), p.id]).sort((a, b) => a[0] - b[0])[0]; return `${id} (${d.toFixed(0)} m)`; }
  put(x, z, yaw, y) { const { P, N } = this; P.stand(x, z, yaw, y); for (let i = 0; i < 3; i++) [P.x, P.z] = N.push(P.x, P.z, .34, P.y); P.y = N.floor(P.x, P.z, y ?? 1e9, y === undefined ? .56 : .9); P.settle(); P.first = true; P.vx = P.vz = 0; return Math.hypot(P.x - x, P.z - z); }
  go(f, run, dt = 1 / 60) { this.P.walk(dt, f, 0, run ? 1 : 0); }
  /** A wall as seen from both of its long sides: its middle, the direction across, half its thickness and its length. */
  sides(s) {
    if (s.r) { const q = s.r, u = (q[0] + q[2]) / 2, v = (q[1] + q[3]) / 2; return { s, x: s.x + u * s.c - v * s.s, z: s.z + u * s.s + v * s.c, nx: -s.s, nz: s.c, t: (q[3] - q[1]) / 2, l: q[2] - q[0] }; }
    const p = s.p, n = p.length; let l = 0, a = p[0], b = p[1]; for (let i = 0; i < n; i++) { const c = p[i], e = p[(i + 1) % n], d = Math.hypot(c[0] - e[0], c[1] - e[1]); if (d > l) { l = d; a = c; b = e; } } const x = p.reduce((q, v) => q + v[0], 0) / n, z = p.reduce((q, v) => q + v[1], 0) / n, nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l; return { s, x, z, nx, nz, t: Math.abs((a[0] - x) * nx + (a[1] - z) * nz), l };
  }
  /** Walk at it from side e, a share k of its length off the middle: [does walking get across, does a jump, does one stand on it]. Null when there is no room to begin. */
  cross(o, e, k = 0) {
    const { P } = this, x = o.x - o.nz * o.l * k, z = o.z + o.nx * o.l * k, X = x + o.nx * (o.t + 1.25) * e, Z = z + o.nz * (o.t + 1.25) * e, yaw = Math.atan2(o.nx * e, o.nz * e), side = () => ((P.x - x) * o.nx + (P.z - z) * o.nz) * e, out = [0, 0, 0];
    for (const j of [0, 1]) { if (this.put(X, Z, yaw) > .3) return null; for (let i = 0; i < 120 && !out[j]; i++) { if (j && i === 24) P.leap(); this.go(1); if (side() < -o.t - .25) out[j] = 1; if (j && !P.up && P.perch) out[2] = 1; } }
    if (!out[2]) { this.put(X, Z, yaw); for (let i = 0; i < 160 && !out[2]; i++) { if (i === 20) P.leap(); this.go(i < 24 || (P.up ? side() > 0 : !P.perch) ? 1 : 0); if (!P.up && P.perch) out[2] = 1; } } return out;
  }
  /** Nothing else in the way of a jump on to it from there: no other wall, and no roof over the whole path. */
  way(o, e, k) { const { N } = this, x = o.x - o.nz * o.l * k, z = o.z + o.nx * o.l * k, h = N.crest(o.s, x, z), y = N.floor(x + o.nx * (o.t + 1.25) * e, z + o.nz * (o.t + 1.25) * e); if (h > y + HIGH) return false; for (let i = 0; i <= 8; i++) { const d = (o.t + 1.25) * e * i / 8, a = x + o.nx * d, b = z + o.nz * d, p = N.push(a, b, .34, y, h); if (Math.hypot(p[0] - a, p[1] - b) > .02 || N.ceil(a, b, Math.min(y, h)) < h + HEAD + .05) return false; } return true; }
  /** Everything low: does it stop whoever walks, and does a jump take one over it or on to it wherever nothing else is in the way? */
  low(list) {
    const R = { n: 0, over: 0, on: 0, free: 0, bad: [] }; for (const s of list) {
      const o = this.sides(s); let any = 0, foot = 0, over = 0, on = 0, free = 0, no = 0; for (const e of [1, -1]) { let tries = 0, wins = 0; for (const k of o.l > 1.5 ? [0, .2, -.2, .36, -.36] : [0]) { const c = this.cross(o, e, k); if (!c) continue; any = 1; foot |= c[0]; over |= c[1]; on |= c[2]; if (this.way(o, e, k)) { tries++; wins += c[1] || c[2]; } } if (tries) { free = 1; if (!wins) no = 1; } }
      if (!any) continue; R.n++; R.over += over; R.on += on; R.free += free; if (foot) R.bad.push(`one walks through ${r1(o.x)},${r1(o.z)} by ${this.near(o.x, o.z)}`); if (no) R.bad.push(`no getting over ${r1(o.x)},${r1(o.z)} by ${this.near(o.x, o.z)}`);
    } return R;
  }
  /** Does the height in the plan agree with the shape? A rail or a pot on top does not count, as long as there is room beside it. Boards have no thickness and are not seen from above, so a thin fence is looked at from the side as well. S is the audit's Solid. */
  heights(list, S) { const bad = []; let n = 0; for (const s of list) { const o = this.sides(s), D = []; for (const k of [0, .07, -.07, .15, -.15, .26, -.26, .37, -.37, .45, -.45]) for (const q of o.t < .12 ? [0] : [0, .5, -.5]) { const x = o.x - o.nz * o.l * k + o.nx * o.t * q, z = o.z + o.nx * o.l * k + o.nz * o.t * q, h = this.N.crest(s, x, z), y = S.floor(x, h + .9, z, 2.4); let v = y === null ? -9 : y - h; if (o.t < .12 && Math.abs(v) >= .13) for (let u = .9; u > -1.2; u -= .06) if (S.ray([x + o.nx * .3, h + u, z + o.nz * .3], [-o.nx, 0, -o.nz], .6)) { v = u; break; } D.push(v); } D.sort((a, b) => b - a); const d = D[D.length >> 1]; n++; if (D.filter(v => Math.abs(v) < .13).length < D.length * .4) bad.push(`${r1(o.x)},${r1(o.z)} by ${this.near(o.x, o.z)} is ${d < -1 ? 'not there' : (d * 100).toFixed(0) + ' cm off'}`); } return { n, bad }; }
  /** In what is the visitor stuck, at the height of the feet? */
  inside(m = .12) {
    const { P, N, W } = this, y = P.up ? P.feet : P.y; for (const s of N.at(N.sb, P.x, P.z)) if (!(s.top <= y + TUCK) && (s.lo === undefined || (y > s.lo && y < s.hi)) && inPoly(P.x, P.z, s.p) && polyDist(P.x, P.z, s.p) > m) return `a wall at ${r1(P.x)},${r1(P.z)} by ${this.near(P.x, P.z)}`;
    for (const c of N.cb.get(Math.floor(P.x / 24) * 4096 + Math.floor(P.z / 24)) || []) { if (c.h && N.crest(c, P.x, P.z) <= y + TUCK) continue; const dx = P.x - c.x, dz = P.z - c.z, u = dx * c.c + dz * c.s, v = -dx * c.s + dz * c.c, q = c.r; if (u > q[0] + m && u < q[2] - m && v > q[1] + m && v < q[3] - m) return `a house at ${r1(P.x)},${r1(P.z)}`; } return '';
  }
  /** Run at whatever is tall from four sides, jumping again and again. Nobody may end up inside. */
  tall(list) {
    const R = { n: 0, bad: [] }; for (const s of list) { const o = this.sides(s); for (let e = 0; e < 4; e++) { const a = e < 2, g = e % 2 ? -1 : 1, dx = (a ? o.nx : -o.nz) * g, dz = (a ? o.nz : o.nx) * g, d = (a ? o.t : o.l / 2) + 1.3; if (this.put(o.x + dx * d, o.z + dz * d, Math.atan2(dx, dz)) > .6 || this.inside()) continue; R.n++; let bad = ''; for (let i = 0; i < 90 && !bad; i++) { if (i % 14 === 6) this.P.leap(); this.go(1, 1); bad = this.inside(); } if (bad) R.bad.push(bad); } } return R;
  }
  /** The same with streetcars, wagons and autos, wherever they happen to be, except where the survey ends. */
  vehicles() {
    const { P, app } = this, R = { n: 0, kinds: 0, bad: [] }, L = [...app.transit.cars.map(c => ({ e: c.m.elements, b: [c.sp.hw, -c.sp.L / 2, c.sp.L / 2], what: 'a streetcar', on: () => { const d = c.d; c.d = 0; return () => { c.d = d; }; } })), ...app.traffic.list.map(v => ({ e: v.m.elements, b: v.K.box, what: 'a wagon or an auto', on: () => { const o = v.vis; v.vis = true; return () => { v.vis = o; }; } }))], own = P.cars; delete P.cars;
    for (const { e, b, what, on } of L) { const off = on(), m = (b[1] + b[2]) / 2, h = (b[2] - b[1]) / 2, x = e[12] + e[8] * m, z = e[14] + e[10] * m; if (x < EDGE[0] + 20 || x > EDGE[2] - 20 || z < EDGE[1] + 20 || z > EDGE[3] - 20) { off(); continue; } let ran = 0; for (let k = 0; k < 4; k++) { const a = k < 2, g = k % 2 ? -1 : 1, dx = (a ? e[0] : e[8]) * g, dz = (a ? e[2] : e[10]) * g, d = (a ? b[0] : h) + 1.6; if (this.put(x + dx * d, z + dz * d, Math.atan2(dx, dz)) > .5) continue; R.n++; ran = 1; for (let i = 0; i < 90; i++) { if (i % 14 === 6) P.leap(); this.go(1, 1); const X = P.x - x, Z = P.z - z; if (Math.abs(X * e[0] + Z * e[2]) < b[0] - .05 && Math.abs(X * e[8] + Z * e[10]) < h - .05) { R.bad.push(`inside ${what} at ${P.x.toFixed(1)},${P.z.toFixed(1)}`); break; } } } R.kinds += ran; off(); }
    P.cars = own; return R;
  }
  /** Walk straight at every drawn wall that stands at eye level, from wherever a visitor can get to (see flood), and list those the eyes go through. */
  drawn(S, reach, part = 0, of = 1) {
    const { P, N } = this, V = S.T, seen = new Set(), H = new Map(), C = this.app.cam.position; let n = 0; for (let i = 0; i < S.n; i++) {
      const k = i * 9, p = [0, 3, 6].map(q => [V[k + q], V[k + q + 1], V[k + q + 2]]), [a, b, c] = p, x0 = (a[0] + b[0] + c[0]) / 3, z0 = (a[2] + b[2] + c[2]) / 3, lo = Math.min(a[1], b[1], c[1]), hi = Math.max(a[1], b[1], c[1]); if (hi - lo < .35 || Math.floor((x0 + 400) / 12) % of !== part) continue; const u = b.map((v, q) => v - a[q]), v = c.map((v, q) => v - a[q]); let nx = u[1] * v[2] - u[2] * v[1], ny = u[0] * v[2] - u[2] * v[0], nz = u[0] * v[1] - u[1] * v[0], l = Math.hypot(nx, nz); if (l < .02 || Math.abs(ny) > l * .37) continue; nx /= l; nz /= l;
      for (const e of [1, -1]) {
        const dx = nx * e, dz = nz * e, y = N.floor(x0 + dx * .9, z0 + dz * .9, hi + .2), h = y + 1.62; if (h < lo || h > hi) continue; const cut = []; for (let q = 0; q < 3; q++) { const A = p[q], B = p[(q + 1) % 3]; if ((A[1] > h) !== (B[1] > h)) { const t = (h - A[1]) / (B[1] - A[1]); cut.push([A[0] + (B[0] - A[0]) * t, A[2] + (B[2] - A[2]) * t]); } } if (cut.length < 2) continue; const [A, B] = cut, w = Math.hypot(A[0] - B[0], A[1] - B[1]), m = Math.max(1, Math.round(w / .7)); if (w < .4) continue;
        for (let j = 0; j < m; j++) {
          const t = (j + .5) / m, x = A[0] + (B[0] - A[0]) * t, z = A[1] + (B[1] - A[1]) * t, X = x + dx, Z = z + dz, id = [x * 2, z * 2, h / 2, Math.atan2(dx, dz) * 4].map(Math.round).join(); if (seen.has(id) || !reach(X, Z, y)) continue; seen.add(id); if (this.put(X, Z, Math.atan2(dx, dz), y) > .12 || Math.abs(P.y - y) > .1 || S.ray([X, y + 1.62, Z], [-dx, 0, -dz], .93)) continue; n++; let o = null, d = -1, hit = false;
          for (let s = 0; s < 70 && d < .4; s++) { this.go(1); const q = [C.x, C.y, C.z], D = o && [q[0] - o[0], q[1] - o[1], q[2] - o[2]], L = o && Math.hypot(...D); if (L > 1e-4 && S.ray(o, D, L)?.t < L) hit = true; d = -((P.x - x) * dx + (P.z - z) * dz); o = q; } if (!hit || d < .15) continue;
          const key = S.names[S.M[i]] + S.color(i) + Math.round(x / 3) + ',' + Math.round(z / 3), f = H.get(key) || H.set(key, { n: 0, d: 0 }).get(key); f.n++; if (d > f.d) Object.assign(f, { d, text: `${r1(x)},${r1(z)} by ${this.near(x, z)}: ${S.names[S.M[i]]} ${S.color(i)}, ${r1(w)} m wide, going ${r1(-dx)},${r1(-dz)}` }); } } }
    return { n, bad: [...H.values()].sort((a, b) => b.n - a.n).map(f => `${f.text}, in by ${f.d.toFixed(2)}, ${f.n} times`) };
  }
  /** Wander about, jumping. Everybody has to end up on a floor, outside the walls and able to move on, and no eye may go through anything on the way. */
  wander(n, S, seed = 7, dt = 1 / 60) {
    let s = seed; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, { P, N, W } = this, C = this.app.cam.position, R = { n, jumps: 0, eyes: 0, where: [], bad: [] }, len = Math.round(4 / dt), turn = Math.round(.66 / dt);
    for (let k = 0; k < n; k++) {
      let x, z; do { x = -290 + r() * 330; z = -350 + r() * 330; } while (!inPoly(x, z, W.park.lot) || !N.open(x, z)); this.put(x, z, r() * 6.283); let far = 0, run = 0, f = 1, e = null;
      for (let i = 0; i < len; i++) { if (i % turn === 0) { P.yaw += (r() - .5) * 2.4; run = r() < .5; f = r() < .12 ? 0 : 1; } if (r() < dt * 1.8) { P.leap(); R.jumps++; } this.go(f, run, dt); far = Math.max(far, Math.hypot(P.x - x, P.z - z)); if (!isFinite(P.x + P.y + P.z + C.x + C.y + C.z)) { R.bad.push(`lost at ${r1(x)},${r1(z)}`); break; } const q = [C.x, C.y, C.z]; if (e && (P.up || P.perch)) { const d = [q[0] - e[0], q[1] - e[1], q[2] - e[2]], l = Math.hypot(...d), h = l > 1e-4 && S.ray(e, d, l); if (h && h.t < l) { R.eyes++; R.where.push(`${r1(q[0])},${r1(q[1])},${r1(q[2])} ${S.names[S.M[h.i]]} ${S.color(h.i)}`); } } e = q; }
      for (let i = 0; i < 90; i++) this.go(0, 0); const g = Math.max(N.floor(P.x, P.z, P.y), N.top(P.x, P.z, P.y + TUCK)), q = this.inside(); if (P.up || Math.abs(g - P.y) > .1) R.bad.push(`in the air at ${r1(P.x)},${r1(P.z)}`); if (q) R.bad.push(q); if (far < .5) R.bad.push(`held fast at ${r1(x)},${r1(z)} by ${this.near(x, z)}`);
    } return R;
  }
  /** The plan says that there is no way back from here. Go there from the nearest low thing with the real physics, and try to get away in every direction: true if that works. */
  leaves(q, low) {
    const { P, N } = this; let best = [9]; for (const s of low) { const o = this.sides(s); for (let k = -.45; k < .5; k += .1) { const x = o.x - o.nz * o.l * k, z = o.z + o.nx * o.l * k, d = Math.hypot(x - q.x, z - q.z); if (d < best[0]) best = [d, x, z, N.crest(s, x, z)]; } } if (best[0] > 2) return false; const [, x, z, y] = best, from = (a, b, c, up) => { P.stand(a, b, 0, c); Object.assign(P, { x: a, z: b, y: c, feet: c, perch: up, first: true, vx: 0, vz: 0 }); };
    from(x, z, y, true); P.yaw = Math.atan2(x - q.x, z - q.z); for (let i = 0; i < 90; i++) this.go(Math.hypot(P.x - q.x, P.z - q.z) > .08 ? 1 : 0); const [a, b, c, up] = [P.x, P.z, P.y, P.perch]; return [...Array(16)].every((_, d) => { from(a, b, c, up); P.yaw = d * Math.PI / 8; let far = 0; for (let i = 0; i < 150; i++) { if (i % 40 === 10) P.leap(); this.go(1); } far = Math.hypot(P.x - a, P.z - b); return far < 1; }) === false;
  }
  /** Everything a visitor can get to in the park: first on foot, then with every jump from every edge, in sixteen directions and at a run, but as high at once as it will ever be. Returns what only the jumps reach, what of it has no way back, and a test for whether a spot is within reach at all. */
  flood() {
    const { N, W, app } = this, park = app.park, s = .4, X = i => -300 + i * s, Z = j => -360 + j * s, NX = 800, L = new Map(), Q = [], edge = [], lot = W.park.lot, inn = new Map(), T0 = performance.now(), list = [];
    const add = (i, j, y, J) => { const k = j * NX + i; let ok = inn.get(k); if (ok === undefined) inn.set(k, ok = inPoly(X(i), Z(j), lot)); if (!ok) return null; let l = L.get(k); if (!l) L.set(k, l = []); for (const q of l) if (Math.abs(q.y - y) < .22) return q; const q = { i, j, y, J, to: J ? [] : null, ok: !J }; l.push(q); Q.push(q); if (J) list.push(q); return q; };
    const fits = (x, z, y, f) => { const p = N.push(x, z, .34, y, f); return Math.hypot(p[0] - x, p[1] - z) < .15; }, W8 = DIR.map(([a, b]) => Math.hypot(a, b) * s);
    const walk = () => { while (Q.length) { const q = Q.pop(), x = X(q.i), z = Z(q.j), under = N.low(x, z, q.y), no = []; DIR.forEach(([a, b], d) => { const sub = Math.ceil(W8[d] / .2); let y = q.y, un = under, ok = true; for (let c = 1; c <= sub && ok; c++) { const x1 = x + a * s * c / sub, z1 = z + b * s * c / sub, lo = N.low(x1, z1, y); if (!fits(x1, z1, y, y) || (lo && !un)) ok = false; else { un = lo; y = Math.max(N.floor(x1, z1, y), N.top(x1, z1, y + TUCK)); } } if (!ok) no.push(d); else { const t = add(q.i + a, q.j + b, y, q.J); if (t && q.to) q.to.push(t); } }); if (no.length) edge.push([q, no]); } };
    const g = park.places.find(p => p.id === 'gate'); add(Math.round((g.x - 6 + 300) / s), Math.round((g.z + 360) / s), N.floor(g.x - 6, g.z), false); walk(); const walked = [...L.values()].reduce((n, l) => n + l.length, 0);
    while (edge.length) {
      const [q, no] = edge.pop(), x = X(q.i), z = Z(q.j), H = Math.max(.1, Math.min(HIGH, N.ceil(x, z, q.y) - q.y - HEAD)), v0 = Math.sqrt(2 * PULL * H), ta = v0 / PULL;
      for (const d of no) { const [a, b] = DIR[d], sub = Math.ceil(W8[d] / .2); let y = q.y, was = y + H; for (let c = 1; ; c++) { const m = c * W8[d] / sub, x1 = x + a * s * c / sub, z1 = z + b * s * c / sub, t = m / RUN, f = q.y + (t <= ta ? H : v0 * t - PULL / 2 * t * t), at = Math.max(was, f); if (f < q.y - 3) break; was = f; if (!fits(x1, z1, y, at) || N.low(x1, z1, at, TUCK, HEAD) || N.ceil(x1, z1, at) < at + HEAD) break; y = Math.max(N.floor(x1, z1, at, TUCK), N.top(x1, z1, at + TUCK)); if (c % sub === 0) { const t = add(q.i + a * c / sub, q.j + b * c / sub, y, true); if (t && q.to) q.to.push(t); } if (y > f) break; } } walk();
    }
    for (let more = true; more;) { more = false; for (const q of list) if (!q.ok && q.to.some(t => t.ok)) q.ok = more = true; }
    const tracks = Object.entries(app.rides).flatMap(([id, r]) => [r?.tk, ...(r?.tks || [])].filter(t => t?.p).flatMap(t => t.p.map(p => [p[0], p[1], p[2], id]))), T = new Map(); for (const p of tracks) { const k = Math.floor(p[0] / 4) * 4096 + Math.floor(p[2] / 4); T.has(k) || T.set(k, []); T.get(k).push(p); }
    const rail = (x, y, z) => { for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (const p of T.get((Math.floor(x / 4) + a) * 4096 + Math.floor(z / 4) + b) || []) if (Math.abs(p[1] - y) < 1.7 && Math.hypot(p[0] - x, p[2] - z) < 1.6) return p[3]; return ''; };
    const spots = list.map(q => { const x = X(q.i), z = Z(q.j); return { x, z, y: q.y, ok: q.ok, top: N.top(x, z, q.y + .02, .3) > q.y - .05, rail: rail(x, q.y, z), open: [[0, 0], [.5, 0], [-.5, 0], [0, .5], [0, -.5]].some(o => N.open(x + o[0], z + o[1])) }; }); const near = (x, z, y) => { const i = Math.round((x + 300) / s), j = Math.round((z + 360) / s); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (const q of L.get((j + b) * NX + i + a) || []) if (Math.abs(q.y - y) < .3) return true; return false; }; return { walked, spots, reach: near, ms: Math.round(performance.now() - T0) };
  }
}
