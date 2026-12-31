// Geometry builder. Everything built goes through here: quads, beams, turned and swept shapes,
// all carrying a surface layer, a tint and metre-true texture coordinates.
import * as THREE from './three.js';
import { L, SIZE } from './tex.js';
const hex = (h) => [(h >> 16) & 255, (h >> 8) & 255, h & 255];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len = (a) => Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]) /* several times as fast as Math.hypot, and called by the million */, norm = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const vec = { sub, add, cross, len, norm, dot };
export class Geo {
  constructor(cap = 2048) { this.n = 0; this.ni = 0; this._alloc(cap); this.idx = new Uint32Array(cap * 2); this.M = [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0]; this.stack = []; this.lay = 0; this.col = [255, 255, 255]; this.ao = 1; this.glow = 0; this.seed = 0; this.gloss = 128; this.uo = 0; this.vo = 0; }
  _alloc(c) { const g = (T, k, o) => { const a = new T(c * k); if (o) a.set(o); return a; }; this.P = g(Float32Array, 3, this.P); this.N = g(Int8Array, 4, this.N); this.U = g(Float32Array, 2, this.U); this.C = g(Uint8Array, 4, this.C); this.A = g(Uint8Array, 4, this.A); this.cap = c; }
  // ---- state ----
  mat(layer, color, gloss = 128) { this.lay = layer; if (color !== undefined) this.col = typeof color === 'number' ? hex(color) : color; this.gloss = gloss; this.glow = 0; return this; }
  tint(c) { this.col = typeof c === 'number' ? hex(c) : c; return this; }
  push() { this.stack.push(this.M); this.M = this.M.slice(); return this; }
  pop() { this.M = this.stack.pop(); return this; }
  move(x, y, z) { const m = this.M; m[9] += m[0] * x + m[3] * y + m[6] * z; m[10] += m[1] * x + m[4] * y + m[7] * z; m[11] += m[2] * x + m[5] * y + m[8] * z; return this; }
  _mul(r) { const m = this.M, o = m.slice(); for (let c = 0; c < 3; c++) for (let k = 0; k < 3; k++) o[c * 3 + k] = m[k] * r[c * 3] + m[3 + k] * r[c * 3 + 1] + m[6 + k] * r[c * 3 + 2]; this.M = o; return this; }
  rotY(a) { const c = Math.cos(a), s = Math.sin(a); return this._mul([c, 0, -s, 0, 1, 0, s, 0, c]); }
  rotX(a) { const c = Math.cos(a), s = Math.sin(a); return this._mul([1, 0, 0, 0, c, s, 0, -s, c]); }
  rotZ(a) { const c = Math.cos(a), s = Math.sin(a); return this._mul([c, s, 0, -s, c, 0, 0, 0, 1]); }
  scale(x, y = x, z = x) { return this._mul([x, 0, 0, 0, y, 0, 0, 0, z]); }
  at(x, y, z, ry, fn) { this.push().move(x, y, z); if (ry) this.rotY(ry); fn(this); this.pop(); return this; }
  world(p) { const m = this.M; return [m[0] * p[0] + m[3] * p[1] + m[6] * p[2] + m[9], m[1] * p[0] + m[4] * p[1] + m[7] * p[2] + m[10], m[2] * p[0] + m[5] * p[1] + m[8] * p[2] + m[11]]; }
  // ---- raw ----
  vert(x, y, z, nx, ny, nz, u, v, ao = this.ao) {
    if (this.n >= this.cap) this._alloc(this.cap * 2); const i = this.n++, m = this.M, P = this.P, N = this.N; let k = i * 3;
    P[k] = m[0] * x + m[3] * y + m[6] * z + m[9]; P[k + 1] = m[1] * x + m[4] * y + m[7] * z + m[10]; P[k + 2] = m[2] * x + m[5] * y + m[8] * z + m[11];
    const a = m[0] * nx + m[3] * ny + m[6] * nz, b = m[1] * nx + m[4] * ny + m[7] * nz, c = m[2] * nx + m[5] * ny + m[8] * nz, l = 127 / (Math.sqrt(a * a + b * b + c * c) || 1); k = i * 4; N[k] = a * l; N[k + 1] = b * l; N[k + 2] = c * l;
    this.U[i * 2] = u; this.U[i * 2 + 1] = v; const C = this.C, A = this.A, q = this.col; C[k] = q[0]; C[k + 1] = q[1]; C[k + 2] = q[2]; C[k + 3] = ao * 255; A[k] = this.lay; A[k + 1] = this.glow; A[k + 2] = this.seed; A[k + 3] = this.gloss; return i;
  }
  face(a, b, c) { if (this.ni + 3 > this.idx.length) { const o = this.idx; this.idx = new Uint32Array(o.length * 2); this.idx.set(o); } this.idx[this.ni++] = a; this.idx[this.ni++] = b; this.idx[this.ni++] = c; }
  /** Four corners, anticlockwise seen from the front. uv: [u0,v0,u1,v1] to override metre mapping. */
  quad(a, b, c, d, uv, ao) {
    const px = c[0] - a[0], py = c[1] - a[1], pz = c[2] - a[2], qx = d[0] - b[0], qy = d[1] - b[1], qz = d[2] - b[2], i = this.n, A = this.ao; let nx = py * qz - pz * qy, ny = pz * qx - px * qz, nz = px * qy - py * qx; const l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1; nx /= l; ny /= l; nz /= l;
    if (uv) { this.vert(a[0], a[1], a[2], nx, ny, nz, uv[0], uv[1], ao ? ao[0] : A); this.vert(b[0], b[1], b[2], nx, ny, nz, uv[2], uv[1], ao ? ao[1] : A); this.vert(c[0], c[1], c[2], nx, ny, nz, uv[2], uv[3], ao ? ao[2] : A); this.vert(d[0], d[1], d[2], nx, ny, nz, uv[0], uv[3], ao ? ao[3] : A); }
    else { // metres along the first edge and across it, written out because this runs a million times while the page loads
      let tx = b[0] - a[0], ty = b[1] - a[1], tz = b[2] - a[2]; const m = Math.sqrt(tx * tx + ty * ty + tz * tz) || 1, s = 1 / SIZE[this.lay], u = this.uo, v = this.vo; tx /= m; ty /= m; tz /= m; const bx = ny * tz - nz * ty, by = nz * tx - nx * tz, bz = nx * ty - ny * tx;
      for (let k = 0; k < 4; k++) { const p = k === 0 ? a : k === 1 ? b : k === 2 ? c : d, x = p[0] - a[0], y = p[1] - a[1], z = p[2] - a[2]; this.vert(p[0], p[1], p[2], nx, ny, nz, (x * tx + y * ty + z * tz) * s + u, (x * bx + y * by + z * bz) * s + v, ao ? ao[k] : A); }
    }
    this.face(i, i + 1, i + 2); this.face(i, i + 2, i + 3); return this;
  }
  tri(a, b, c) { const n = norm(cross(sub(b, a), sub(c, a))), t = norm(sub(b, a)), bt = cross(n, t), s = 1 / SIZE[this.lay], i = this.n; for (const p of [a, b, c]) { const q = sub(p, a); this.vert(p[0], p[1], p[2], n[0], n[1], n[2], dot(q, t) * s + this.uo, dot(q, bt) * s + this.vo); } this.face(i, i + 1, i + 2); return this; }
  /** Both sides. */
  quad2(a, b, c, d, uv) { this.quad(a, b, c, d, uv); return this.quad(b, a, d, c, uv && [uv[2], uv[1], uv[0], uv[3]]); }
  /** Box from corner to corner. skip: string of faces left out (l r b t f k = -x +x -y +y +z -z). */
  /** Wooden boxes that are clearly taller than wide are posts: their grain runs upwards. */
  box(x0, y0, z0, x1, y1, z1, skip = '') {
    const post = (this.lay === L.TIMBER || this.lay === L.PLANK) && y1 - y0 > 1.5 * Math.max(x1 - x0, z1 - z0), side = (a, b, c, d) => { this.quad(a, b, c, d); if (post) for (let i = 0, e = (this.n - 4) * 2, U = this.U; i < 8; i += 2) [U[e + i], U[e + i + 1]] = [U[e + i + 1], U[e + i]]; };
    if (!skip.includes('f')) side([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]); if (!skip.includes('k')) side([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]);
    if (!skip.includes('r')) side([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]); if (!skip.includes('l')) side([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]);
    if (!skip.includes('t')) this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]); if (!skip.includes('b')) this.quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]); return this;
  }
  cbox(x, y, z, w, h, d, skip) { return this.box(x - w / 2, y, z - d / 2, x + w / 2, y + h, z + d / 2, skip); }
  /** Squared timber between two points; grain runs along it. */
  beam(a, b, w, h = w, up = [0, 1, 0], caps = true) {
    const t = norm(sub(b, a)); let s = cross(t, up); if (len(s) < 1e-3) s = cross(t, [1, 0, 0]); s = norm(s); const u = cross(s, t), o = (p, i, j) => add(add(p, s, i * w / 2), u, j * h / 2), l = len(sub(b, a)), k = 1 / SIZE[this.lay], r = (this.n % 17) * .13;
    const Q = [[1, -1, -1, -1], [-1, -1, -1, 1], [-1, 1, 1, 1], [1, 1, 1, -1]]; let v = r; for (const [i, j, p, q] of Q) { const d = (i === p ? h : w) * k; this.quad(o(a, i, j), o(a, p, q), o(b, p, q), o(b, i, j)); const e = (this.n - 4) * 2, U = this.U; U[e] = r; U[e + 1] = v; U[e + 2] = r; U[e + 3] = v + d; U[e + 4] = r + l * k; U[e + 5] = v + d; U[e + 6] = r + l * k; U[e + 7] = v; v += d; }
    if (caps) { this.quad(o(b, 1, -1), o(b, -1, -1), o(b, -1, 1), o(b, 1, 1)); this.quad(o(a, -1, -1), o(a, 1, -1), o(a, 1, 1), o(a, -1, 1)); } return this;
  }
  /** Round member between two points, tapering r0 to r1. In wood the grain runs along it. */
  rod(a, b, r0, r1 = r0, seg = 8, caps = true) {
    const t = norm(sub(b, a)); let s = cross(t, [0, 1, 0]); if (len(s) < 1e-3) s = cross(t, [1, 0, 0]); s = norm(s); const u = cross(s, t), l = len(sub(b, a)), k = 1 / SIZE[this.lay], per = Math.max(1, Math.round(2 * Math.PI * Math.max(r0, r1) * k)) || 1, i0 = this.n, sl = (r0 - r1) / l, wood = this.lay === L.TIMBER || this.lay === L.PLANK, uv = (a, b) => wood ? [b + this.uo, a + this.vo] : [a + this.uo, b + this.vo];
    for (let i = 0; i <= seg; i++) { const g = i / seg * Math.PI * 2, c = Math.cos(g), d = Math.sin(g), n = add([s[0] * c, s[1] * c, s[2] * c], u, d), nn = norm(add(n, t, sl)); const p = add(a, n, r0), q = add(b, n, r1); this.vert(p[0], p[1], p[2], nn[0], nn[1], nn[2], ...uv(i / seg * per, 0)); this.vert(q[0], q[1], q[2], nn[0], nn[1], nn[2], ...uv(i / seg * per, l * k)); }
    for (let i = 0; i < seg; i++) { const e = i0 + i * 2; this.face(e, e + 1, e + 2); this.face(e + 2, e + 1, e + 3); }
    if (caps) for (const [p, r, w] of [[b, r1, 1], [a, r0, -1]]) { if (r < 1e-3) continue; const c = this.vert(p[0], p[1], p[2], t[0] * w, t[1] * w, t[2] * w, 0, 0), j = this.n; for (let i = 0; i <= seg; i++) { const g = i / seg * Math.PI * 2, q = add(add(p, s, Math.cos(g) * r), u, Math.sin(g) * r); this.vert(q[0], q[1], q[2], t[0] * w, t[1] * w, t[2] * w, Math.cos(g) * r * k, Math.sin(g) * r * k); } for (let i = 0; i < seg; i++) w > 0 ? this.face(c, j + i + 1, j + i) : this.face(c, j + i, j + i + 1); }
    return this;
  }
  /** Turned shape about +y. profile: [r,y] from bottom to top; sharp: break normals at each point. */
  lathe(prof, seg = 16, sharp = false, a0 = 0, a1 = Math.PI * 2) {
    const k = 1 / SIZE[this.lay], full = a1 - a0, R = Math.max(...prof.map(p => p[0])), per = Math.max(1, Math.round(full * R * k)); let run = 0;
    const seq = []; for (let i = 0; i < prof.length; i++) { const p = prof[i], a = prof[i - 1], b = prof[i + 1]; const n1 = a && norm([p[1] - a[1], -(p[0] - a[0]), 0]), n2 = b && norm([b[1] - p[1], -(b[0] - p[0]), 0]); if (i) run += Math.hypot(p[0] - a[0], p[1] - a[1]); if (a && b && !sharp && dot(n1, n2) > .55) seq.push([p, norm(add(n1, n2)), run, 0]); else { if (a) seq.push([p, n1, run, b ? 1 : 0]); if (b) seq.push([p, n2, run, 0]); } }
    const i0 = this.n; for (const [p, n, v] of seq) for (let i = 0; i <= seg; i++) { const g = a0 + full * i / seg, c = Math.cos(g), s = Math.sin(g); this.vert(p[0] * c, p[1], p[0] * s, n[0] * c, n[1], n[0] * s, i / seg * per, v * k); }
    const w = seg + 1; for (let j = 0; j < seq.length - 1; j++) { if (seq[j][3]) continue; for (let i = 0; i < seg; i++) { const e = i0 + j * w + i; this.face(e, e + w, e + 1); this.face(e + 1, e + w, e + w + 1); } } return this;
  }
  /** Upright prism over a 2D outline [[x,z],...]. */
  prism(poly, y0, y1, o = {}) {
    const n = poly.length; let area = 0; for (let i = 0; i < n; i++) { const a = poly[i], b = poly[(i + 1) % n]; area += a[0] * b[1] - b[0] * a[1]; } const p = area < 0 ? poly : poly.slice().reverse(); let run = 0; const k = (o.fine || 1) / SIZE[this.lay]; /* fine: that many times as fine a grain */
    if (o.sides !== false) for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]); this.quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], [run * k, y0 * k, (run + l) * k, y1 * k]); run += l; }
    const cap = (y, up) => { const c = p.map(q => new THREE.Vector2(q[0], -q[1])), f = THREE.ShapeUtils.triangulateShape(c, []), i = this.n; for (const q of p) this.vert(q[0], y, q[1], 0, up, 0, q[0] * k, -q[1] * k); for (const t of f) up > 0 ? this.face(i + t[0], i + t[1], i + t[2]) : this.face(i + t[0], i + t[2], i + t[1]); };
    if (o.top !== false) cap(y1, 1); if (o.bottom) cap(y0, -1); return this;
  }
  /** Sweep a 2D section [[right,up],...] along a 3D path. List the section clockwise as seen looking along the path;
   *  with open:true it is a ribbon, left to right for a face that looks up. */
  sweep(sec, path, o = {}) {
    const n = path.length, k = 1 / SIZE[this.lay], m = sec.length, segs = o.open ? m - 1 : m; let run = 0; const fr = path.map((p, i) => { const a = path[Math.max(0, i - 1)], b = path[Math.min(n - 1, i + 1)], t = norm(sub(b, a)), up = o.ups ? o.ups[i] : [0, 1, 0]; let s = norm(cross(t, up)); return [s, o.level ? up : cross(s, t)]; });
    const P = (i, j) => { const q = sec[j % m]; return add(add(path[i], fr[i][0], q[0]), fr[i][1], q[1]); }; const L0 = [0]; for (let j = 0; j < segs; j++) L0.push(L0[j] + Math.hypot(sec[(j + 1) % m][0] - sec[j][0], sec[(j + 1) % m][1] - sec[j][1]));
    for (let i = 0; i < n - 1; i++) { const l = len(sub(path[i + 1], path[i])); for (let j = 0; j < segs; j++) this.quad(P(i, j), P(i, j + 1), P(i + 1, j + 1), P(i + 1, j), null); for (let j = 0; j < segs; j++) { const e = (this.n - 4 * (segs - j)) * 2, U = this.U; U[e] = run * k; U[e + 1] = L0[j] * k; U[e + 2] = run * k; U[e + 3] = L0[j + 1] * k; U[e + 4] = (run + l) * k; U[e + 5] = L0[j + 1] * k; U[e + 6] = (run + l) * k; U[e + 7] = L0[j] * k; } run += l; }
    if (o.caps && !o.open) { const cap = (i, f) => { const c = sec.map(q => new THREE.Vector2(q[0], q[1])), T = THREE.ShapeUtils.triangulateShape(c, []), nn = norm(sub(path[f ? n - 1 : 1], path[f ? n - 2 : 0])), s = f ? 1 : -1, e = this.n; for (let j = 0; j < m; j++) { const p = P(i, j); this.vert(p[0], p[1], p[2], nn[0] * s, nn[1] * s, nn[2] * s, sec[j][0] * k, sec[j][1] * k); } for (const t of T) f ? this.face(e + t[0], e + t[2], e + t[1]) : this.face(e + t[0], e + t[1], e + t[2]); }; cap(0, 0); cap(n - 1, 1); } return this;
  }
  sphere(x, y, z, r, seg = 12, rings = 8, ry = r) { this.push().move(x, y, z); const p = []; for (let i = 0; i <= rings; i++) { const a = -Math.PI / 2 + Math.PI * i / rings; p.push([Math.max(0, Math.cos(a) * r), Math.sin(a) * ry]); } this.lathe(p, seg); return this.pop(); }
  /** Copy another Geo in, under the current transform. */
  merge(g) { const b = this.n; for (let i = 0; i < g.n; i++) { const p = i * 3, q = i * 4, s = [this.lay, this.glow, this.seed, this.gloss, this.col]; this.lay = g.A[q]; this.glow = g.A[q + 1]; this.seed = g.A[q + 2]; this.gloss = g.A[q + 3]; this.col = [g.C[q], g.C[q + 1], g.C[q + 2]]; this.vert(g.P[p], g.P[p + 1], g.P[p + 2], g.N[q], g.N[q + 1], g.N[q + 2], g.U[i * 2], g.U[i * 2 + 1], g.C[q + 3] / 255); [this.lay, this.glow, this.seed, this.gloss, this.col] = s; } for (let i = 0; i < g.ni; i += 3) this.face(b + g.idx[i], b + g.idx[i + 1], b + g.idx[i + 2]); return this; }
  /** Put what shows from far off first: walls and roofs, then windows, then all the small stuff. Returns how many indices make up the first group, and the first two. */
  sift() {
    const { P, A, idx, ni } = this, a = [], b = [], c = []; for (let i = 0; i < ni; i += 3) {
      const p = idx[i] * 3, q = idx[i + 1] * 3, r = idx[i + 2] * 3, ax = P[q] - P[p], ay = P[q + 1] - P[p + 1], az = P[q + 2] - P[p + 2], bx = P[r] - P[p], by = P[r + 1] - P[p + 1], bz = P[r + 2] - P[p + 2], nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx, s = Math.sqrt(nx * nx + ny * ny + nz * nz), l = Math.sqrt(Math.max(ax * ax + ay * ay + az * az, bx * bx + by * by + bz * bz, (bx - ax) ** 2 + (by - ay) ** 2 + (bz - az) ** 2)), k = A[idx[i] * 4];
      const o = s < .42 * l || k === L.LATTICE || ny < -.6 * s ? c : k === L.WINDOW || (k === L.PAINT && s < 4.4 && Math.abs(ny) < .2 * s) ? b : a; o.push(idx[i], idx[i + 1], idx[i + 2]);
    }
    idx.set(a, 0); idx.set(b, a.length); idx.set(c, a.length + b.length); return [a.length, a.length + b.length];
  }
  build() {
    const g = new THREE.BufferGeometry(), n = this.n; g.setAttribute('position', new THREE.BufferAttribute(this.P.slice(0, n * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(this.N.slice(0, n * 4), 4, true)); g.setAttribute('aU', new THREE.BufferAttribute(this.U.slice(0, n * 2), 2)); g.setAttribute('aC', new THREE.BufferAttribute(this.C.slice(0, n * 4), 4, true)); g.setAttribute('aL', new THREE.BufferAttribute(this.A.slice(0, n * 4), 4, false));
    g.setIndex(new THREE.BufferAttribute(n > 65535 ? this.idx.slice(0, this.ni) : Uint16Array.from(this.idx.subarray(0, this.ni)), 1)); g.computeBoundingSphere(); g.computeBoundingBox(); return g;
  }
}
export { L };
/** Cut a wide, flat geometry into squares that can be left out one by one when they are out of view. The squares share their points. */
export function squares(g, size) {
  const P = g.attributes.position.array, I = g.index.array, by = new Map(); for (let i = 0; i < I.length; i += 3) { const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3, k = Math.floor((P[a] + P[b] + P[c]) / 3 / size) * 4096 + Math.floor((P[a + 2] + P[b + 2] + P[c + 2]) / 3 / size); let l = by.get(k); if (!l) by.set(k, l = []); l.push(I[i], I[i + 1], I[i + 2]); }
  const lo = new THREE.Vector3(), hi = new THREE.Vector3(), v = new THREE.Vector3(); return [...by.values()].map(l => { const o = new THREE.BufferGeometry(); for (const n in g.attributes) o.setAttribute(n, g.attributes[n]); o.setIndex(new THREE.BufferAttribute(I.constructor.from(l), 1)); lo.setScalar(1e9); hi.setScalar(-1e9); for (const i of l) { v.set(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]); lo.min(v); hi.max(v); } o.boundingBox = new THREE.Box3(lo.clone(), hi.clone()); o.boundingSphere = o.boundingBox.getBoundingSphere(new THREE.Sphere()); return o; });
}
