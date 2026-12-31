// Where feet can go: exact floors and walls for the visitor, and a walking map with a route to every attraction for the crowd.
import { inPoly, clamp, polyDist } from './util.js';
import { RAISE, WALK } from './world.js';
import { box } from './park.js';
import { TRUNK } from './trees.js';
import { Overhead } from './overhead.js';
const X0 = -280, Z0 = -352, CELL = .75, N = 440, BK = 8, NB = Math.ceil(N * CELL / BK), PK = 6;
/** How far the feet are drawn up on the way over something, and the room a head needs above the feet. */
export const TUCK = .3, HEAD = 1.8;
/** Some walls stand on one level only, such as the rail of a platform you can also walk beneath. Feet f in the air are held by the walls beside them and by those of the floor y they left, except the ones that carry it. */
const on = (s, y, f = y) => s.lo === undefined || y === undefined || (f > s.lo && f < s.hi) || (!s.under && y > s.lo && y < s.hi);
/** Where a point lies along and across a wall of the neighborhood. */
const inside = (c, x, z, r) => { const dx = x - c.x, dz = z - c.z, u = dx * c.c + dz * c.s, v = -dx * c.s + dz * c.c, q = c.r; return u > q[0] - r && u < q[2] + r && v > q[1] - r && v < q[3] + r; };
export class Nav {
  constructor(P, W, town) {
    Object.assign(this, { P, W, town }); for (const w of P.walks) w.b ||= box(w.p); this.wb = this.bucket(P.walks); this.sb = this.bucket(P.solids); this.fields = new Map(); this.cb = new Map(); this.pb = new Map();
    for (const c of [...town.colliders, ...town.fences]) { const q = c.r; let a = 1e9, b = 1e9, d = -1e9, e = -1e9; for (const [u, v] of [[q[0], q[1]], [q[2], q[1]], [q[2], q[3]], [q[0], q[3]]]) { const x = c.x + u * c.c - v * c.s, z = c.z + u * c.s + v * c.c; a = Math.min(a, x); d = Math.max(d, x); b = Math.min(b, z); e = Math.max(e, z); } for (let i = Math.floor((a - 1) / 24); i <= Math.floor((d + 1) / 24); i++) for (let j = Math.floor((b - 1) / 24); j <= Math.floor((e + 1) / 24); j++) { const k = i * 4096 + j; if (!this.cb.has(k)) this.cb.set(k, []); this.cb.get(k).push(c); } }
  }
  /** What hangs overhead, for those who jump. */
  look(meshes) { this.over = new Overhead((x, z) => this.floor(x, z, 1e9, .3), this.W); for (const m of meshes) this.over.add(m); }
  bucket(list) { const B = Array.from({ length: NB * NB }, () => []); for (const o of list) { const b = o.b; for (let i = Math.max(0, Math.floor((b[0] - X0 - 1) / BK)); i <= Math.min(NB - 1, Math.floor((b[2] - X0 + 1) / BK)); i++) for (let j = Math.max(0, Math.floor((b[1] - Z0 - 1) / BK)); j <= Math.min(NB - 1, Math.floor((b[3] - Z0 + 1) / BK)); j++) B[j * NB + i].push(o); } return B; }
  at(B, x, z) { const i = Math.floor((x - X0) / BK), j = Math.floor((z - Z0) / BK); return i < 0 || j < 0 || i >= NB || j >= NB ? none : B[j * NB + i]; }
  /** The floor under a point: the highest one no more than a step above y. */
  floor(x, z, y = 1e9, step = .56) { const g = this.W.terr(x, z), inP = x > -290 && x < 60 && z > -350 && z < -30; let h = inP && inPoly(x, z, this.W.park.p) ? g + RAISE : g + (this.W.blockAt(x, z, WALK) ? RAISE : 0); if (inP) for (const w of this.at(this.wb, x, z)) { const b = w.b; if (x < b[0] || x > b[2] || z < b[1] || z > b[3]) continue; const f = w.f ? w.f(x, z) : w.y; if (f > h && f <= y + step && inPoly(x, z, w.p)) h = f; } else for (const w of this.town.floors) { const b = w.b; if (x > b[0] && x < b[2] && z > b[1] && z < b[3] && w.y > h && w.y <= y + step && inPoly(x, z, w.p)) h = w.y; } return h; }
  /** Is there a floor overhead here, too high to step on to and too low to stand under? */
  low(x, z, y, step = .56, head = 1.9) { if (x < -290 || x > 60 || z < -350 || z > -30) return false; for (const w of this.at(this.wb, x, z)) { const b = w.b; if (x < b[0] || x > b[2] || z < b[1] || z > b[3]) continue; const f = w.f ? w.f(x, z) : w.y; if (f > y + step && f < y + head && inPoly(x, z, w.p)) return true; } return false; }
  /** How high something low is here, or Infinity: walls of the park know their top, fences in the streets their height above the ground. */
  crest(s, x, z) { return s.top ?? (s.h ? this.W.terr(x, z) + RAISE + s.h : Infinity); }
  /** Can feet at this height go over it, with the nearest part of it at (a, b)? Not where somebody sits, nor where a roof leaves no room to stand on it. */
  clears(s, x, z, hi, a = x, b = z) { const c = this.crest(s, x, z); return c <= hi && !(s.sit && this.taken?.(x, z)) && this.ceil(a, b, c) >= c + HEAD; }
  /** The top of the highest low thing under these feet, no higher than hi. */
  top(x, z, hi, r = .16) {
    let h = -1e9; for (const s of this.at(this.sb, x, z)) { const b = s.b; if (s.top > h && !s.rope && s.top <= hi && x > b[0] - r && x < b[2] + r && z > b[1] - r && z < b[3] + r && (inPoly(x, z, s.p) || polyDist(x, z, s.p) < r) && this.clears(s, x, z, hi)) h = s.top; }
    for (const c of this.cb.get(Math.floor(x / 24) * 4096 + Math.floor(z / 24)) || none) { if (!c.h || !inside(c, x, z, r) || !this.clears(c, x, z, hi)) continue; h = Math.max(h, this.crest(c, x, z)); } return h;
  }
  /** What a head meets first above feet at level y: the underside of a floor, or whatever else hangs there. */
  ceil(x, z, y) { let c = this.over?.at(x, z) ?? 1e9; if (c < y + .1) c = 1e9; if (x > -290 && x < 60 && z > -350 && z < -30) for (const w of this.at(this.wb, x, z)) { const b = w.b; if (x < b[0] || x > b[2] || z < b[1] || z > b[3]) continue; const f = (w.f ? w.f(x, z) : w.y) - .15; if (f > y + .7 && f < c && inPoly(x, z, w.p)) c = f; } return c; }
  /** Walk from one spot to the next in short paces, up and down whatever steps there are: the level reached, or NaN if there is no way. */
  pace(x, z, y, X, Z, n = 5) { for (let i = 1; i <= n; i++) { const a = x + (X - x) * i / n, b = z + (Z - z) * i / n, f = this.floor(a, b, y, .3); if (f < y - .5 || this.low(a, b, f, .3)) return NaN; y = f; } return y; }
  inSolid(x, z, y = this.W.terr(x, z) + RAISE) { for (const s of this.at(this.sb, x, z)) { const b = s.b; if (on(s, y) && x > b[0] && x < b[2] && z > b[1] && z < b[3] && inPoly(x, z, s.p)) return true; } return false; }
  /** Tree trunks and poles, as x, z, radius: far too many for the list of walls. */
  posts(list) { for (const p of list) { const k = Math.floor(p[0] / PK) * 4096 + Math.floor(p[1] / PK), l = this.pb.get(k); l ? l.push(p) : this.pb.set(k, [p]); } }
  /** Every trunk and pole within a pace or two of (x, z). */
  trunks(x, z, r, fn) { for (let i = Math.floor((x - r) / PK); i <= Math.floor((x + r) / PK); i++) for (let j = Math.floor((z - r) / PK); j <= Math.floor((z + r) / PK); j++) { const l = this.pb.get(i * 4096 + j); if (l) for (const p of l) fn(p); } }
  /** Move a round body standing at level y out of walls. Returns the corrected point. Given the height of the feet, they go over whatever is lower; the last low thing they did not clear is kept in met. */
  push(x, z, r = .32, y, feet) {
    const hi = feet === undefined ? -1e9 : feet + TUCK; this.met = null; for (let it = 0; it < 3; it++) { let moved = false;
      for (const s of this.at(this.sb, x, z)) { const b = s.b; if (x < b[0] - r || x > b[2] + r || z < b[1] - r || z > b[3] + r || !on(s, y, feet)) continue; const p = s.p, n = p.length, ins = inPoly(x, z, p); let bd = 1e9, bx = 0, bz = 0; for (let i = 0, j = n - 1; i < n; j = i++) { const ax = p[j][0], az = p[j][1], dx = p[i][0] - ax, dz = p[i][1] - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)), qx = ax + dx * t, qz = az + dz * t, d = Math.hypot(x - qx, z - qz); if (d < bd) { bd = d; bx = qx; bz = qz; } } if (s.top <= hi && (ins ? this.clears(s, x, z, hi) : this.clears(s, x, z, hi, bx, bz))) continue; if (ins) { const k = (bd + r) / (bd || 1e-6); x += (bx - x) * k; z += (bz - z) * k; moved = true; if (s.top) this.met = s; } else if (bd < r) { const k = (r - bd) / (bd || 1e-6); x += (x - bx) * k; z += (z - bz) * k; moved = true; if (s.top) this.met = s; } }
      const L = this.cb.get(Math.floor(x / 24) * 4096 + Math.floor(z / 24)); if (L) for (const c of L) { const dx = x - c.x, dz = z - c.z, u = dx * c.c + dz * c.s, v = -dx * c.s + dz * c.c, q = c.r; if (u < q[0] - r || u > q[2] + r || v < q[1] - r || v > q[3] + r || (c.h && hi > -1e9 && this.clears(c, x, z, hi))) continue; const e = [u - q[0] + r, q[2] + r - u, v - q[1] + r, q[3] + r - v]; const m = Math.min(...e), k = e.indexOf(m), U = k === 0 ? -m : k === 1 ? m : 0, V = k === 2 ? -m : k === 3 ? m : 0; x += U * c.c - V * c.s; z += U * c.s + V * c.c; moved = true; if (c.h) this.met = c; }
      for (let i = Math.floor((x - 1) / PK); i <= Math.floor((x + 1) / PK); i++) for (let j = Math.floor((z - 1) / PK); j <= Math.floor((z + 1) / PK); j++) { const l = this.pb.get(i * 4096 + j); if (l) for (const p of l) { const dx = x - p[0], dz = z - p[1], d = Math.hypot(dx, dz), m = p[2] + r; if (d >= m) continue; if (d < 1e-4) x += m; else { x += dx / d * (m - d); z += dz / d * (m - d); } moved = true; } }
      if (!moved) break; } return [x, z];
  }
  /** Rasterise the grounds: 0 closed, otherwise the cost of crossing a cell. */
  grid(mask, shut = [], tracks = []) {
    const low = [], n = N * N, cost = this.cost = new Uint8Array(n), h = this.h = new Float32Array(n), W = this.W, park = W.park.lot; const cv = document.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d', { willReadFrequently: true }); g.drawImage(mask.c, 0, 0, N, N); const px = g.getImageData(0, 0, N, N).data;
    // draw the solids into a second canvas: much quicker than testing every cell against every wall
    const c2 = document.createElement('canvas'); c2.width = c2.height = N; const q = c2.getContext('2d', { willReadFrequently: true }); const path = (p) => { q.beginPath(); p.forEach((v, i) => i ? q.lineTo((v[0] - X0) / CELL, (v[1] - Z0) / CELL) : q.moveTo((v[0] - X0) / CELL, (v[1] - Z0) / CELL)); q.closePath(); }; q.fillStyle = '#f00'; path(park); q.fill(); q.fillStyle = q.strokeStyle = '#000'; q.lineWidth = .7; for (const s of this.P.solids) { if (s.under || s.lo > this.P.H(...s.p[0]) + 1) continue; path(s.p); q.fill(); q.stroke(); } for (const [sp, x, z, s, y] of this.P.plants) if (TRUNK[sp] && !(y > this.P.H(x, z) + .8)) { q.beginPath(); q.arc((x - X0) / CELL, (z - Z0) / CELL, TRUNK[sp] * s / CELL, 0, 7); q.fill(); q.stroke(); } for (const s of this.P.seats) if (s.kind === 'bench') { q.beginPath(); q.arc((s.x - X0) / CELL, (s.z - Z0) / CELL, .8, 0, 7); q.fill(); } for (const s of shut) { if (s.length === 3) { q.beginPath(); q.arc((s[0] - X0) / CELL, (s[1] - Z0) / CELL, s[2] / CELL, 0, 7); } else path(s); q.fill(); } for (const t of tracks) for (const p of t.p) { const u = p[1] - this.W.terr(p[0], p[2]); if (u < (t.head || 3.4)) { q.beginPath(); q.arc((p[0] - X0) / CELL, (p[2] - Z0) / CELL, 2.1 / CELL, 0, 7); q.fill(); } else if (u < 9) low.push([p[0], p[2]]); } const sp = q.getImageData(0, 0, N, N).data;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = j * N + i; if (sp[k * 4] < 128) continue; const lawn = px[k * 4], bed = px[k * 4 + 2]; cost[k] = bed > 110 ? 9 : lawn > 110 ? 5 : 2; } // keep people a stride away from walls
    for (const p of low) for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { const k = this.cell(p[0] + a * CELL, p[1] + b * CELL); if (k >= 0 && cost[k] && cost[k] < 6) cost[k] = 7; }
    const wall = new Uint8Array(n); for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) { const k = j * N + i; if (cost[k] && (!cost[k - 1] || !cost[k + 1] || !cost[k - N] || !cost[k + N])) wall[k] = 1; } for (let k = 0; k < n; k++) if (wall[k]) cost[k] += 4;
    // flood from the gates so that floors, porches and steps join up, closed rooms stay shut and nobody goes under a low floor
    const near = new Uint8Array(n); for (const w of this.P.walks) for (let j = Math.max(0, Math.floor((w.b[1] - Z0) / CELL) - 1); j <= Math.min(N - 1, Math.floor((w.b[3] - Z0) / CELL) + 1); j++) for (let i = Math.max(0, Math.floor((w.b[0] - X0) / CELL) - 1); i <= Math.min(N - 1, Math.floor((w.b[2] - X0) / CELL) + 1); i++) near[j * N + i] = 1;
    h.fill(NaN); const st = []; for (const id of ['gate', 'shattuckgate']) { const p = this.P.places.find(p => p.id === id); const k = this.near(p.x + (id === 'gate' ? -6 : 6), p.z); if (k >= 0) { h[k] = this.floor(X0 + (k % N + .5) * CELL, Z0 + (Math.floor(k / N) + .5) * CELL, 1e9); st.push(k); } }
    while (st.length) { const k = st.pop(), i = k % N, j = (k - i) / N, y = h[k]; for (const [a, b] of N4) { const I = i + a, J = j + b; if (I < 0 || J < 0 || I >= N || J >= N) continue; const m = J * N + I; if (!cost[m] || h[m] === h[m]) continue; const x = X0 + (I + .5) * CELL, z = Z0 + (J + .5) * CELL, f = near[k] || near[m] ? this.pace(X0 + (i + .5) * CELL, Z0 + (j + .5) * CELL, y, x, z) : this.floor(x, z, y, .3); if (!(Math.abs(f - y) < .75)) continue; h[m] = f; st.push(m); } } for (let k = 0; k < n; k++) if (h[k] !== h[k]) cost[k] = 0;
  }
  cell(x, z) { const i = Math.floor((x - X0) / CELL), j = Math.floor((z - Z0) / CELL); return i < 1 || j < 1 || i >= N - 1 || j >= N - 1 ? -1 : j * N + i; }
  near(x, z, R = 12) { const c = this.cell(x, z); if (c < 0) return -1; if (this.cost[c]) return c; for (let r = 1; r < R; r++) { let best = -1, bd = 1e9; for (let a = -r; a <= r; a++) for (const [i, j] of [[a, -r], [a, r], [-r, a], [r, a]]) { const k = c + j * N + i; if (k > 0 && k < N * N && this.cost[k] && i * i + j * j < bd) { bd = i * i + j * j; best = k; } } if (best >= 0) return best; } return -1; }
  xz(k) { return [X0 + (k % N + .5) * CELL, Z0 + (Math.floor(k / N) + .5) * CELL]; }
  /** Walking distance from everywhere to one spot (bucket-queue Dijkstra). */
  field(id, x, z) {
    if (this.fields.has(id)) return this.fields.get(id); const D = new Uint16Array(N * N).fill(65535), s = this.near(x, z, 16), cost = this.cost, H = this.h, B = [[s]], f = { D, x, z }; this.fields.set(id, f); if (s < 0) return f; [f.x, f.z] = this.xz(s); D[s] = 0; const NQ = [[1, 2], [-1, 2], [N, 2], [-N, 2], [N + 1, 3], [N - 1, 3], [1 - N, 3], [-N - 1, 3]];
    for (let d = 0; d < B.length; d++) { const q = B[d]; if (!q) continue; for (const k of q) { if (D[k] !== d) continue; for (const [o, w] of NQ) { const m = k + o; if (m < 0 || m >= D.length || !cost[m] || Math.abs(H[m] - H[k]) > DROP) continue; if (w === 3 && (!cost[k + (o > 0 ? N : -N)] || !cost[m - (o > 0 ? N : -N)])) continue; const e = d + w * cost[m]; if (e < D[m] && e < 65000) { D[m] = e; (B[e] ||= []).push(m); } } } B[d] = null; } return f;
  }
  /** Which way to walk from here toward a field's goal: writes a unit vector, returns the remaining cost. */
  dir(f, x, z, out) { const c = this.cell(x, z); if (c < 0) { out[0] = f.x - x; out[1] = f.z - z; const l = Math.hypot(...out) || 1; out[0] /= l; out[1] /= l; return 9999; } const D = f.D; let k = c; if (D[k] === 65535) { const n = this.near(x, z, 8); if (n < 0) return -1; const p = this.xz(n); out[0] = p[0] - x; out[1] = p[1] - z; const l = Math.hypot(...out) || 1; out[0] /= l; out[1] /= l; return D[n]; } const d = D[k]; let gx = 0, gz = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { if (!i && !j) continue; const v = D[k + j * N + i]; if (v >= d || Math.abs(this.h[k + j * N + i] - this.h[k]) > DROP) continue; const w = (d - v) / Math.hypot(i, j), l = Math.hypot(i, j), W2 = w * w * w; gx += i / l * W2; gz += j / l * W2; } const l = Math.hypot(gx, gz) || 1; out[0] = gx / l; out[1] = gz / l; return d; }
  open(x, z) { const c = this.cell(x, z); return c >= 0 && this.cost[c] > 0; }
  /** May someone at a step across to b? Not into a wall, and not over an edge. Anyone already astray may go anywhere. */
  free(ax, az, bx, bz) { const a = this.cell(ax, az); if (a < 0 || !this.cost[a]) return true; const b = this.cell(bx, bz); return a === b || (b >= 0 && this.cost[b] > 0 && Math.abs(this.h[a] - this.h[b]) < DROP); }
  height(x, z) { const c = this.cell(x, z); return c < 0 ? NaN : this.h[c]; }
}
const DROP = .8, none = [], N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
