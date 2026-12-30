// Small shared helpers: random numbers, noise, 2D polygons.
export const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const TAU = Math.PI * 2, DEG = Math.PI / 180, FT = 0.3048;

/** Seeded generator: rng() in [0,1), plus a few shapes that come up all the time. */
export function RNG(seed) {
  let s = (typeof seed === 'string' ? [...seed].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261) : seed * 2654435761) >>> 0 || 1;
  const f = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  f.range = (a, b) => a + (b - a) * f(); f.int = (a, b) => Math.floor(a + (b - a + 1) * f()); f.pick = (a) => a[Math.floor(f() * a.length)];
  f.chance = (p) => f() < p; f.gauss = () => (f() + f() + f() + f() - 2) * 1.0; f.sign = () => f() < .5 ? -1 : 1;
  return f;
}
export const hash2 = (x, y) => { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export const vnoise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return lerp(lerp(hash2(i, j), hash2(i + 1, j), a), lerp(hash2(i, j + 1), hash2(i + 1, j + 1), a), b); };

/** A stretch of street [x0, z0, x1, z1] kept empty while the world is held up against a photograph taken across it. */
export const KEEP = { box: null, out(x, z) { const b = this.box; return !!b && x > b[0] && z > b[1] && x < b[2] && z < b[3]; } };
/** What the browser remembers from one visit to the next. */
export const store = { get(k) { try { return JSON.parse(localStorage.getItem('idora.' + k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem('idora.' + k, JSON.stringify(v)); } catch { /* private windows keep nothing */ } } };
/** Lamps outside the park that light what is round them after dark, metres: { x, y, z, top nothing above this is lit, r reach, c colour }. Only one near the visitor is lit at a time. */
export const LANTERNS = [];

/** A list of things on the ground, sorted into squares so that the few near a spot are found at once: near(x, z) gives them in the order of the list. `box` tells [x0, z0, x1, z1] of one; things added to the list later are taken in by themselves. */
export function squareIndex(list, box, size, pad) { const m = new Map(), none = []; let n = 0; return (x, z) => { for (; n < list.length; n++) { const q = box(list[n]); for (let i = Math.floor((q[0] - pad) / size); i <= Math.floor((q[2] + pad) / size); i++) for (let j = Math.floor((q[1] - pad) / size); j <= Math.floor((q[3] + pad) / size); j++) { const k = i * 65536 + j, c = m.get(k); if (c) c.push(list[n]); else m.set(k, [list[n]]); } } return m.get(Math.floor(x / size) * 65536 + Math.floor(z / size)) || none; }; }
// ---- polygons: arrays of [x, z] ----
export const polyArea = (p) => { let a = 0; for (let i = 0, n = p.length; i < n; i++) { const q = p[(i + 1) % n]; a += p[i][0] * q[1] - q[0] * p[i][1]; } return a / 2; };
export const polyCenter = (p) => { let x = 0, z = 0; for (const q of p) { x += q[0]; z += q[1]; } return [x / p.length, z / p.length]; };
export const inPoly = (x, z, p) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[i], b = p[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
export const segDist = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1)); const u = x - a[0] - dx * t, v = z - a[1] - dz * t; return Math.sqrt(u * u + v * v); };
export const polyDist = (x, z, p, closed = true) => { let d = 1e9; for (let i = 0; i < p.length - (closed ? 0 : 1); i++) d = Math.min(d, segDist(x, z, p[i], p[(i + 1) % p.length])); return d; };
/** Move every edge outward by d (inward if negative), mitred, mitres capped. */
export function offsetPoly(p, d) {
  const s = polyArea(p) > 0 ? 1 : -1, n = p.length, out = [];
  for (let i = 0; i < n; i++) {
    const a = p[(i + n - 1) % n], b = p[i], c = p[(i + 1) % n];
    let e1 = [b[0] - a[0], b[1] - a[1]], e2 = [c[0] - b[0], c[1] - b[1]]; const l1 = Math.hypot(...e1) || 1, l2 = Math.hypot(...e2) || 1;
    const n1 = [e1[1] / l1 * s, -e1[0] / l1 * s], n2 = [e2[1] / l2 * s, -e2[0] / l2 * s];
    let m = [n1[0] + n2[0], n1[1] + n2[1]]; const ml = Math.hypot(...m) || 1; m = [m[0] / ml, m[1] / ml]; const k = Math.min(2.2, 1 / Math.max(.3, m[0] * n1[0] + m[1] * n1[1]));
    out.push([b[0] + m[0] * d * k, b[1] + m[1] * d * k]);
  }
  return out;
}
/** Every edge moved outward by d and run on until it meets the next (no farther than 2 d beyond a sharp corner), one [start, end] per edge. Unlike offsetPoly each line keeps its distance all the way. */
export function offsetEdges(p, d) {
  const s = polyArea(p) > 0 ? 1 : -1, n = p.length, dir = p.map((a, i) => { const b = p[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; });
  const ext = dir.map((u, i) => { const v = dir[(i + n - 1) % n]; return d * clamp((v[0] * u[1] - v[1] * u[0]) * s / Math.max(1e-3, 1 + v[0] * u[0] + v[1] * u[1]), -2, 2); });
  return dir.map((u, i) => { const a = p[i], b = p[(i + 1) % n], x = u[1] * s * d, z = -u[0] * s * d, e = ext[i], f = ext[(i + 1) % n]; return [[a[0] + x - u[0] * e, a[1] + z - u[1] * e], [b[0] + x + u[0] * f, b[1] + z + u[1] * f]]; });
}
/** Points along a polyline at equal spacing, with direction. */
export function walkLine(pts, step, fn, closed = false) {
  const P = closed ? [...pts, pts[0]] : pts; let carry = 0, dist = 0;
  for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz); if (l < 1e-6) continue; let t = carry; while (t <= l) { fn(a[0] + dx * t / l, a[1] + dz * t / l, dx / l, dz / l, dist + t); t += step; } carry = t - l; dist += l; }
  return dist;
}
/** Smooth centripetal-free Catmull-Rom through points (any dimension). */
export function spline(P, per = 8, closed = false) {
  const n = P.length, out = [], g = (i) => closed ? P[(i + n) % n] : P[clamp(i, 0, n - 1)];
  for (let i = 0; i < (closed ? n : n - 1); i++) { const a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2); for (let k = 0; k < per; k++) { const t = k / per, t2 = t * t, t3 = t2 * t; out.push(b.map((_, q) => .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t3))); } }
  if (!closed) out.push(P[n - 1].slice()); return out;
}
