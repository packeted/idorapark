// What hangs low over people's heads: awnings, eaves, the roofs of porches, strings of lamps. Nobody needs it on foot, but whoever jumps has a head up there.
// Taken from the finished shapes themselves, so nothing has to be entered by hand. Read bit by bit as the visitor comes near.
const CELL = .5, N = 32, T = CELL * N, LOW = 1.7, HIGH = 3.6, STEP = .35, NEAR = 14;
export class Overhead {
  /** floor(x, z): the highest floor there; W: the survey, for the level of the ground. */
  constructor(floor, W) { this.floor = floor; this.W = W; this.tiles = new Map(); this.temp = new Map(); this.todo = []; }
  add(mesh) { if (mesh?.geometry?.index) this.todo.push({ g: mesh.geometry, i: 0 }); }
  box(m) { if (!m.b) { m.g.boundingBox || m.g.computeBoundingBox(); const b = m.g.boundingBox; m.b = [b.min.x, b.min.z, b.max.x, b.max.z]; } return m.b; }
  /** Read on for a millisecond or so in whatever stands near here. True when there is nothing left to read. */
  read(x, z, ms = 1) {
    const end = performance.now() + ms; for (;;) { let best = null, bd = NEAR; for (const m of this.todo) { const b = this.box(m), d = Math.max(b[0] - x, x - b[2], b[1] - z, z - b[3], 0); if (d < bd) { bd = d; best = m; } } if (!best) { this.temp.clear(); return true; } if (!this.some(best, end)) return false; this.todo.splice(this.todo.indexOf(best), 1); }
  }
  /** One kilobyte for sixteen metres square, and while we read, the ground and the floors there as well. */
  tile(i, j) { const k = i * 4096 + j; let t = this.temp.get(k); if (!t) { let v = this.tiles.get(k); if (!v) this.tiles.set(k, v = new Uint8Array(N * N)); t = { v, g: new Float32Array(N * N), f: new Float32Array(N * N) }; for (let b = 0; b < N; b++) for (let a = 0; a < N; a++) { const x = i * T + (a + .5) * CELL, z = j * T + (b + .5) * CELL, n = b * N + a; t.g[n] = this.W.terr(x, z); t.f[n] = this.floor(x, z); } this.temp.set(k, t); } return t; }
  /** The next triangles of a mesh, until the time is up. True when that was the last of them. */
  some(m, end) {
    const a = m.g.attributes.position.array, ix = m.g.index.array; let n = 0;
    for (let i = m.i; i < ix.length; i += 3) {
      if (++n > 40) { if (performance.now() > end) { m.i = i; return false; } n = 0; }
      const A = ix[i] * 3, B = ix[i + 1] * 3, C = ix[i + 2] * 3, y0 = Math.min(a[A + 1], a[B + 1], a[C + 1]), y1 = Math.max(a[A + 1], a[B + 1], a[C + 1]), x = (a[A] + a[B] + a[C]) / 3, z = (a[A + 2] + a[B + 2] + a[C + 2]) / 3; const f = this.under(x, z); if (y1 < f + LOW - .6 || y0 > f + HIGH + .6) continue;
      const l = Math.max(Math.hypot(a[A] - a[B], a[A + 2] - a[B + 2]), Math.hypot(a[B] - a[C], a[B + 2] - a[C + 2]), Math.hypot(a[C] - a[A], a[C + 2] - a[A + 2])), h = y1 - y0, k = Math.max(1, Math.min(160, Math.ceil(Math.max(l, h) / STEP))); n += k * k >> 3; // a large one is a lot of work
      for (let p = 0; p <= k; p++) for (let q = 0; q <= k - p; q++) { const u = p / k, v = q / k, w = 1 - u - v; this.put(a[A] * u + a[B] * v + a[C] * w, a[A + 1] * u + a[B + 1] * v + a[C + 1] * w, a[A + 2] * u + a[B + 2] * v + a[C + 2] * w); }
    }
    return true;
  }
  under(x, z) { const i = Math.floor(x / T), j = Math.floor(z / T), t = this.tile(i, j); return t.f[Math.floor((z - j * T) / CELL) * N + Math.floor((x - i * T) / CELL)]; }
  put(x, y, z) { const i = Math.floor(x / T), j = Math.floor(z / T), t = this.tile(i, j), n = Math.floor((z - j * T) / CELL) * N + Math.floor((x - i * T) / CELL), h = y - t.f[n]; if (h < LOW || h > HIGH) return; const v = Math.max(1, Math.min(255, Math.round((y - t.g[n]) * 40))); if (!t.v[n] || v < t.v[n]) t.v[n] = v; }
  /** The level of the lowest thing overhead here, or nothing. */
  at(x, z) { const i = Math.floor(x / T), j = Math.floor(z / T), t = this.tiles.get(i * 4096 + j); if (!t) return undefined; const a = Math.floor((x - i * T) / CELL), b = Math.floor((z - j * T) / CELL), v = t[b * N + a]; return v ? this.W.terr(i * T + (a + .5) * CELL, j * T + (b + .5) * CELL) + v / 40 : undefined; }
}
