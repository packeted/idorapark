// Measuring the finished world: every triangle in a grid, rays through it, and lists of what cannot be right.
// Used from the workbench: const A = await import('./dev/audit.js'); const s = new A.Solid(app, A.PARK); A.seats(app, s)
import * as THREE from '../js/three.js';
export const PARK = [-300, -372, 80, 5];
const KEYS = /^idora-(uber0|glass|signs|pan|ground)$/, r2 = (v) => Math.round(v * 100) / 100;

/** All solid triangles whose box touches the area. skip(mesh) leaves meshes out. */
export class Solid {
  constructor(app, box, { skip = () => false, cell = 1, far = 60, hidden = false } = {}) {
    this.box = box; this.cell = cell; const P = [], M = [], C = [], U = [], names = this.names = [], art = this.art = []; app.scene.updateMatrixWorld?.();
    app.scene.traverse((o) => {
      if (!hidden) for (let q = o; q; q = q.parent) if (!q.visible) return;
      if (!o.isMesh || o.geometry.isInstancedBufferGeometry || !KEYS.test(o.material.customProgramCacheKey?.() || '') || skip(o)) return; const g = o.geometry, p = g.attributes.position.array, c = g.attributes.aC?.array, l = g.attributes.aL?.array, u = (g.attributes.aU || g.attributes.uv)?.array, ix = g.index?.array, n = ix ? ix.length : p.length / 3, id = names.push(o.name || (o.parent?.name ? o.parent.name + '/' : '') + '?' + (n / 3)) - 1; art[id] = o.material.map?.image; o.updateMatrixWorld?.();
      for (let k = 0; k < (o.isInstancedMesh ? o.count : 1); k++) {
        const m = new THREE.Matrix4(); if (o.isInstancedMesh) { o.getMatrixAt(k, m); m.premultiply(o.matrixWorld); } else m.copy(o.matrixWorld); const e = m.elements, w = (i) => { const x = p[i * 3], y = p[i * 3 + 1], z = p[i * 3 + 2]; return [e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]]; };
        for (let i = 0; i < n; i += 3) { const a = ix ? ix[i] : i, A = w(a), B = w(ix ? ix[i + 1] : i + 1), D = w(ix ? ix[i + 2] : i + 2); if (Math.max(A[0], B[0], D[0]) < box[0] || Math.min(A[0], B[0], D[0]) > box[2] || Math.max(A[2], B[2], D[2]) < box[1] || Math.min(A[2], B[2], D[2]) > box[3]) continue; if (Math.max(Math.abs(A[0] - B[0]), Math.abs(A[2] - B[2])) > far && Math.abs(A[1] - B[1]) > far) continue; P.push(...A, ...B, ...D); M.push(id); C.push(c ? (c[a * 4] << 16 | c[a * 4 + 1] << 8 | c[a * 4 + 2]) : 0, l ? l[a * 4] : -1); for (const j of [a, ix ? ix[i + 1] : i + 1, ix ? ix[i + 2] : i + 2]) U.push(u ? u[j * 2] : 0, u ? u[j * 2 + 1] : 0, c ? c[j * 4 + 3] / 255 : 1); }
      }
    });
    const n = this.n = M.length, T = this.T = new Float32Array(P); this.M = M; this.C = C; this.U = new Float32Array(U); const W = this.W = Math.ceil((box[2] - box[0]) / cell), H = this.H = Math.ceil((box[3] - box[1]) / cell), cnt = new Uint32Array(W * H + 1), each = (i, f) => { const k = i * 9, x0 = Math.max(0, Math.floor((Math.min(T[k], T[k + 3], T[k + 6]) - box[0]) / cell)), x1 = Math.min(W - 1, Math.floor((Math.max(T[k], T[k + 3], T[k + 6]) - box[0]) / cell)), z0 = Math.max(0, Math.floor((Math.min(T[k + 2], T[k + 5], T[k + 8]) - box[1]) / cell)), z1 = Math.min(H - 1, Math.floor((Math.max(T[k + 2], T[k + 5], T[k + 8]) - box[1]) / cell)); for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) f(z * W + x); };
    for (let i = 0; i < n; i++) each(i, (c) => cnt[c + 1]++); for (let c = 0; c < W * H; c++) cnt[c + 1] += cnt[c]; const at = cnt.slice(), L = this.L = new Uint32Array(cnt[W * H]); for (let i = 0; i < n; i++) each(i, (c) => L[at[c]++] = i); this.S = cnt; this.stamp = new Uint32Array(n); this.now = 0;
  }
  color(i) { return '#' + this.C[i * 2].toString(16).padStart(6, '0'); }
  /** Nearest triangle along a ray: { t, i, n (towards the eye?), back }. */
  ray(o, d, max = 50, only, front) {
    const { box, cell, W, H, T, S, L, stamp } = this, now = ++this.now; let best = null, bt = max; const l = Math.hypot(d[0], d[1], d[2]), D = [d[0] / l, d[1] / l, d[2] / l]; let x = Math.floor((o[0] - box[0]) / cell), z = Math.floor((o[2] - box[1]) / cell); const sx = D[0] > 0 ? 1 : -1, sz = D[2] > 0 ? 1 : -1, ix = Math.abs(D[0]) < 1e-9 ? 1e9 : cell / Math.abs(D[0]), iz = Math.abs(D[2]) < 1e-9 ? 1e9 : cell / Math.abs(D[2]); let tx = Math.abs(D[0]) < 1e-9 ? 1e9 : ((sx > 0 ? x + 1 : x) * cell + box[0] - o[0]) / D[0], tz = Math.abs(D[2]) < 1e-9 ? 1e9 : ((sz > 0 ? z + 1 : z) * cell + box[1] - o[2]) / D[2], t0 = 0;
    while (t0 <= bt && x >= 0 && z >= 0 && x < W && z < H) {
      const c = z * W + x; for (let j = S[c]; j < S[c + 1]; j++) { const i = L[j]; if (stamp[i] === now) continue; stamp[i] = now; if (only && !only(i)) continue; const k = i * 9, ax = T[k], ay = T[k + 1], az = T[k + 2], e1x = T[k + 3] - ax, e1y = T[k + 4] - ay, e1z = T[k + 5] - az, e2x = T[k + 6] - ax, e2y = T[k + 7] - ay, e2z = T[k + 8] - az, px = D[1] * e2z - D[2] * e2y, py = D[2] * e2x - D[0] * e2z, pz = D[0] * e2y - D[1] * e2x, det = e1x * px + e1y * py + e1z * pz; if (Math.abs(det) < 1e-10 || (front && det < 0)) continue; const f = 1 / det, qx = o[0] - ax, qy = o[1] - ay, qz = o[2] - az, u = (qx * px + qy * py + qz * pz) * f; if (u < -1e-5 || u > 1.00001) continue; const rx = qy * e1z - qz * e1y, ry = qz * e1x - qx * e1z, rz = qx * e1y - qy * e1x, v = (D[0] * rx + D[1] * ry + D[2] * rz) * f; if (v < -1e-5 || u + v > 1.00001) continue; const t = (e2x * rx + e2y * ry + e2z * rz) * f; if (t > 1e-4 && t < bt) { bt = t; best = { t, i, back: det < 0 }; } }
      if (tx < tz) { t0 = tx; tx += ix; x += sx; } else { t0 = tz; tz += iz; z += sz; } if (ix > 1e8 && iz > 1e8) break;
    }
    return best;
  }
  /** Height of the first surface below a point. */
  floor(x, y, z, max = 30) { const h = this.ray([x, y, z], [1e-7, -1, 1e-7], max); return h ? y - h.t : null; }
}

/** Every seat of the park: is the backrest behind the sitter, is there a seat under them, and where is the floor for their feet? */
export function seats(app, S, list = app.park.seats) {
  const bad = [], n = { back: 0, front: 0, none: 0, low: 0 };
  list.forEach((s, k) => {
    const fx = Math.sin(s.ry), fz = Math.cos(s.ry), hit = (dir, y, o) => S.ray([s.x + fz * o, s.y + y, s.z - fx * o], [fx * dir, 0, fz * dir], .55)?.t ?? 9, H = [.58, .66, .74, .80].flatMap(y => [-.14, -.09, -.04, .01, .06, .11].map(o => [y, o])), front = Math.min(...H.map(h => hit(1, ...h))), back = Math.min(...H.map(h => hit(-1, ...h))), drop = (l, y, m) => { const v = l.map(u => S.floor(s.x + fx * u, s.y + y, s.z + fz * u, m)).filter(v => v !== null); return v.length ? Math.max(...v) : null; }, top = drop([-.06, .02, .08], 1.1, 1.6), foot = drop([.44, .50], .30, 1.6), what = front < .5 && front < back ? 'front' : back < .5 ? 'back' : 'none'; n[what]++; const seat = top === null ? null : r2(top - s.y), f = foot === null ? null : r2(foot - s.y);
    if (what === 'front' || (s.kind === 'bench' && what === 'none') || seat === null || Math.abs(seat - .47) > .06 || f === null || Math.abs(f) > .06) bad.push({ k, kind: s.kind, x: r2(s.x), z: r2(s.z), ry: r2(s.ry), what, front: r2(front), back: r2(back), seat, foot: f });
  }); return { of: list.length, n, bad };
}

/** People on their feet: is the ground where their soles are, and is anything solid inside them? */
export function standing(app, S, list) {
  const bad = []; for (const f of list) { if (!f.on) continue; const y = S.floor(f.x, f.y + .45, f.z, 2.5), d = y === null ? null : r2(f.y - y); let near = 9, what = ''; for (const h of [.35, .9, 1.3]) for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, q = S.ray([f.x, f.y + h * f.s, f.z], [Math.cos(a), 0, Math.sin(a)], .24); if (q && q.t < near) { near = q.t; what = S.names[S.M[q.i]] + ' ' + S.color(q.i) + ' h' + h; } } if (d === null || Math.abs(d) > .05 || near < .15) bad.push({ id: f.id, kind: f.kind.name, x: r2(f.x), y: r2(f.y), z: r2(f.z), lift: d, near: r2(near), what: near < .15 ? what : '' }); } return bad;
}

/** Can a spot on a surface be seen from a few metres away, by somebody who is not inside something? */
function visible(S, p, n, off = .02, reach = 3) { const o = [p[0] + n[0] * off, p[1] + n[1] * off, p[2] + n[2] * off], g = Math.PI * (3 - Math.sqrt(5)); for (let i = 0; i < 40; i++) { const v = 1 - 2 * (i + .5) / 40, h = Math.sqrt(1 - v * v), d = [Math.cos(i * g) * h, v, Math.sin(i * g) * h]; if (d[0] * n[0] + d[1] * n[1] + d[2] * n[2] < .15) continue; const q = S.ray(o, d, reach); if (!q) return true; } return false; }
const PATTERN = new Set([-1, 1, 2, 3, 4, 7, 8, 9, 11, 17, 24, 27, 31, 37, 38, 39]); // layers with lines in them, and signs: two of the same colour still differ where the lines do not meet
/** Do two faces of one colour and layer look the same at a spot? They do when the pattern and the shading fall together. */
function twins(S, i, j, x) {
  const at = (i) => { const k = i * 9, T = S.T, a = [0, 1, 2].map(q => T[k + 3 + q] - T[k + q]), b = [0, 1, 2].map(q => T[k + 6 + q] - T[k + q]), c = [0, 1, 2].map(q => x[q] - T[k + q]), d = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2], aa = d(a, a), ab = d(a, b), bb = d(b, b), ca = d(c, a), cb = d(c, b), n = aa * bb - ab * ab || 1e-12, v = (bb * ca - ab * cb) / n, w = (aa * cb - ab * ca) / n; return [0, 1, 2].map(q => S.U[k + q] * (1 - v - w) + S.U[k + 3 + q] * v + S.U[k + 6 + q] * w); };
  const p = at(i), q = at(j), off = (t) => Math.abs(t - Math.round(t)), ink = (i, p) => { const c = S.art[S.M[i]]; return !c?.getContext || c.getContext('2d').getImageData(Math.floor(p[0] * c.width), Math.floor((1 - p[1]) * c.height), 1, 1).data[3] > 90; };
  if (S.C[i * 2 + 1] === -1 && !(ink(i, p) && ink(j, q))) return true; // letters: where one of them is clear there is nothing to flicker
  return Math.abs(p[2] - q[2]) < .12 && (!PATTERN.has(S.C[i * 2 + 1]) || (off(p[0] - q[0]) < .03 && off(p[1] - q[1]) < .03));
}
/** Faces that lie in one plane, look the same way, overlap and do not look alike: these flicker. Counts only the part of the overlap where the two are closer than eps. */
export function coplanar(S, { eps = .0025, min = .002, box = S.box, cell = 2, alike = false, seen = true } = {}) {
  const { T, W, H, L, S: st, n } = S, C0 = [(S.box[0] + S.box[2]) / 2, 0, (S.box[1] + S.box[3]) / 2], N = new Float64Array(n * 4), out = new Map(), done = new Set(); // planes: normal, and distance from the middle of the box
  for (let i = 0; i < n; i++) { const k = i * 9, ax = T[k + 3] - T[k], ay = T[k + 4] - T[k + 1], az = T[k + 5] - T[k + 2], bx = T[k + 6] - T[k], by = T[k + 7] - T[k + 1], bz = T[k + 8] - T[k + 2], x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx, l = Math.hypot(x, y, z); if (l < 2e-4) { N[i * 4 + 3] = NaN; continue; } N[i * 4] = x / l; N[i * 4 + 1] = y / l; N[i * 4 + 2] = z / l; N[i * 4 + 3] = (x * (T[k] - C0[0]) + y * T[k + 1] + z * (T[k + 2] - C0[2])) / l; }
  const part = (p, f) => { const o = []; for (let j = 0; j < p.length; j++) { const q = p[j], r = p[(j + 1) % p.length], a = f(q), b = f(r); if (a >= 0) o.push(q); if ((a > 0 && b < 0) || (a < 0 && b > 0)) { const k = a / (a - b); o.push([q[0] + (r[0] - q[0]) * k, q[1] + (r[1] - q[1]) * k]); } } return o; }, area = (q) => { let s = 0; for (let i = 0; i < q.length; i++) { const A = q[i], B = q[(i + 1) % q.length]; s += A[0] * B[1] - B[0] * A[1]; } return s / 2; };
  const clip = (a, b, u, v, w) => { // where two triangles overlap, looking along w, as far as they are closer than eps: area, middle, distance there
    let p = [0, 3, 6].map(q => [T[a * 9 + q + u] - C0[u], T[a * 9 + q + v] - C0[v]]); const c = [0, 3, 6].map(q => [T[b * 9 + q + u] - C0[u], T[b * 9 + q + v] - C0[v]]), A = a * 4, B = b * 4, at = (Q, q) => (N[Q + 3] - N[Q + u] * q[0] - N[Q + v] * q[1]) / N[Q + w], gap = (q) => (at(A, q) - at(B, q)) * Math.abs(N[A + w]); if (area(c) < 0) c.reverse();
    for (let i = 0; i < 3 && p.length > 2; i++) { const D = c[i], E = c[(i + 1) % 3]; p = part(p, (q) => (E[0] - D[0]) * (q[1] - D[1]) - (E[1] - D[1]) * (q[0] - D[0])); } if (p.length > 2) p = part(p, (q) => eps - gap(q)); if (p.length > 2) p = part(p, (q) => eps + gap(q)); if (p.length < 3) return null;
    const m = [0, 1].map(k => p.reduce((s, q) => s + q[k], 0) / p.length), o = [0, 0, 0]; o[u] = m[0] + C0[u]; o[v] = m[1] + C0[v]; o[w] = at(A, m) + C0[w]; return [Math.abs(area(p)) / Math.max(.3, Math.abs(N[A + w])), o, Math.abs(gap(m))]; };
  for (let c = 0; c < W * H; c++) {
    const cx = c % W * S.cell + S.box[0], cz = Math.floor(c / W) * S.cell + S.box[1]; if (cx < box[0] || cz < box[1] || cx > box[2] || cz > box[3]) continue; const l = []; for (let j = st[c]; j < st[c + 1]; j++) if (N[L[j] * 4 + 3] === N[L[j] * 4 + 3]) l.push(L[j]); const g = new Map(); for (const i of l) { const q = i * 4, ax = Math.abs(N[q]) > .8 ? 0 : Math.abs(N[q + 1]) > .8 ? 1 : Math.abs(N[q + 2]) > .8 ? 2 : 3, k = ax * 2 + (N[q + (ax === 3 ? 0 : ax)] > 0 ? 1 : 0), a = g.get(k); a ? a.push(i) : g.set(k, [i]); }
    for (const [k, a] of g) {
      a.sort((p, q) => N[p * 4 + 3] - N[q * 4 + 3]); const u = k < 2 ? 1 : 0, v = k >= 4 && k < 6 ? 1 : 2, w = 3 - u - v;
      for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) {
        const p = a[i], q = a[j], P = p * 4, Q = q * 4; if (N[Q + 3] - N[P + 3] > .25) break; if (N[P] * N[Q] + N[P + 1] * N[Q + 1] + N[P + 2] * N[Q + 2] < .9995) continue; const same = !alike && S.C[p * 2] === S.C[q * 2] && S.C[p * 2 + 1] === S.C[q * 2 + 1];
        const o = q * 9; if (Math.abs(N[P] * (T[o] - C0[0]) + N[P + 1] * T[o + 1] + N[P + 2] * (T[o + 2] - C0[2]) - N[P + 3]) > eps + .06) continue; const key = p < q ? p * 4194304 + q : q * 4194304 + p; if (done.has(key)) continue; done.add(key);
        const r = clip(p, q, u, v, w); if (!r || r[0] < min) continue; const [A, at, d] = r; if (same && twins(S, p, q, at)) continue; if (seen && !visible(S, at, [N[P], N[P + 1], N[P + 2]], eps + .003)) continue; const kk = [Math.floor(cx / cell), Math.floor(cz / cell), S.color(p) + S.C[p * 2 + 1], S.color(q) + S.C[q * 2 + 1]].join(), e = out.get(kk);
        if (e) { e.a += A; e.n++; } else out.set(kk, { a: A, n: 1, x: r2(at[0]), z: r2(at[2]), y: r2(at[1]), nx: r2(N[P]), ny: r2(N[P + 1]), nz: r2(N[P + 2]), d: Math.round(d * 1e5) / 100, p: S.names[S.M[p]] + ' ' + S.color(p) + '/' + S.C[p * 2 + 1], q: S.names[S.M[q]] + ' ' + S.color(q) + '/' + S.C[q * 2 + 1] });
      }
    }
  }
  return [...out.values()].sort((a, b) => b.a - a.a).map(e => ({ ...e, a: Math.round(e.a * 1e4) / 1e4 }));
}

/** The meshes that move when the world runs for a while: leave them out when only what stands still counts. */
export function moving(app, sec = 24) {
  const sum = (o) => { const e = o.isInstancedMesh ? o.instanceMatrix.array : o.matrixWorld.elements; let s = o.visible ? 1 : 0; for (let i = 0; i < e.length; i++) s += e[i] * (1 + i % 97); return s; }, list = []; app.scene.traverse((o) => { if (o.isMesh) list.push([o, sum(o)]); });
  const out = new Set(); for (let k = 0; k < 6; k++) { for (let t = 0; t < sec / 6; t += .05) app.world(.05); app.scene.updateMatrixWorld?.(true); for (const q of list) if (sum(q[0]) !== q[1]) out.add(q[0]); } return out;
}
/** What comes nearer than r to the riders' heads on the way round. S: a Solid without anything that moves; eye(seat) -> [x, y, z] in the car. */
export function clearance(S, ride, eye, { r = .6, sec = 260, dt = .05 } = {}) {
  const out = new Map(), D = []; for (let i = 0; i < 40; i++) { const y = 1 - 2 * (i + .5) / 40, h = Math.sqrt(1 - y * y), a = i * 2.39996; if (y > -.75) D.push([Math.cos(a) * h, y, Math.sin(a) * h]); }
  const U = ride.units.filter((u) => u.seats?.length), last = U.map(() => null); let n = 0;
  for (let t = 0; t < sec; t += dt) { ride.update(dt, t); U.forEach((u, i) => { const e = u.m.elements, was = last[i]; if (was && Math.hypot(e[12] - was[0], e[13] - was[1], e[14] - was[2]) < .3) return; last[i] = [e[12], e[13], e[14]]; for (const s of u.seats) { const p = eye(s), q = [0, 1, 2].map((k) => e[k] * p[0] + e[4 + k] * p[1] + e[8 + k] * p[2] + e[12 + k]); n++; for (const d of D) { const h = S.ray(q, d, r); if (!h) continue; const k = `${Math.round(q[0] / 2)},${Math.round(q[2] / 2)},${Math.round(q[1] / 2)}`, o = out.get(k); if (!o || h.t < o.d) out.set(k, { d: r2(h.t), x: r2(q[0]), y: r2(q[1]), z: r2(q[2]), what: S.names[S.M[h.i]], col: S.color(h.i), way: d.map(r2).join() }); } } }); }
  return { n, near: [...out.values()].sort((a, b) => a.d - b.d) };
}

/** Look at one figure: a = angle from straight ahead (0 = face to face), r metres away, up = height of the eye above the feet. */
export function look(app, f, a = .9, r = 1.9, up = 1.1, at = .75) {
  const m = f.a, fx = -m[2], fz = -m[10], l = Math.hypot(fx, fz) || 1, X = fx / l, Z = fz / l, c = Math.cos(a), s = Math.sin(a), dx = X * c - Z * s, dz = X * s + Z * c, cam = app.cam; cam.near = .05; cam.fov = 50; cam.clearViewOffset(); cam.updateProjectionMatrix(); cam.up.set(0, 1, 0); cam.position.set(f.x + dx * r, f.y + up, f.z + dz * r); cam.lookAt(f.x, f.y + at, f.z); app.world(0, true); app.post.snap = 2; app.post.adapt = 1; app.draw(true); app.draw(true); return [f.x, f.y, f.z].map(r2).join();
}
/** For seats that move: how high the seat is above the floor in front of it, measured in the vehicle's own frame. m: matrix, list: [x, y, z, ry]. */
export function legroom(S, m, list) {
  const v = new THREE.Vector3(), at = (x, y, z) => v.set(x, y, z).applyMatrix4(m).toArray(), up = at(0, 1, 0).map((q, i) => q - at(0, 0, 0)[i]), l = Math.hypot(...up), dn = up.map(q => -q / l); return list.map(([x, y, z, ry = 0]) => { const fx = -Math.sin(ry), fz = -Math.cos(ry), drop = (k, h) => { const q = S.ray(at(x + fx * k, y + h, z + fz * k), dn, 3 * l); return q ? r2(q.t / l - h) : null; }; return { y, seat: [-.08, 0, .08].map(k => drop(k, .5)), floor: [.2, .3, .4, .5, .6].map(k => drop(k, .2)), fwd: S.ray(at(x, y + .06, z), [at(x + fx, y + .06, z + fz), at(x, y + .06, z)].reduce((a, b) => a.map((q, i) => q - b[i])), 1.6 * l)?.t.toFixed(2) }; });
}
/** What people would see from behind: rays from a list of eyes in all directions; every surface hit on its unseen side is a hole in the picture. */
export function holes(S, eyes, { n = 220, max = 60 } = {}) {
  const out = new Map(), g = Math.PI * (3 - Math.sqrt(5)); let rays = 0; for (const [x, y, z] of eyes) for (let i = 0; i < n; i++) { const v = 1 - 2 * (i + .5) / n, h = Math.sqrt(1 - v * v), a = i * g + x * 7.3 + z * 3.1; rays++; const d = [Math.cos(a) * h, v * .8, Math.sin(a) * h], q = S.ray([x, y, z], d, max); if (!q || !q.back) continue; const w = S.ray([x, y, z], d, q.t + .06, null, true); if (w) continue; const l = Math.hypot(...d), p = [x + d[0] / l * q.t, y + d[1] / l * q.t, z + d[2] / l * q.t], k = [S.names[S.M[q.i]], S.color(q.i), S.C[q.i * 2 + 1], Math.round(p[0] / 3), Math.round(p[2] / 3)].join(), e = out.get(k); if (e) { e.n++; if (q.t < e.t) { e.t = q.t; e.p = p; e.o = [x, y, z]; } } else out.set(k, { n: 1, t: q.t, p, o: [x, y, z], w: S.names[S.M[q.i]] + ' ' + S.color(q.i) + '/' + S.C[q.i * 2 + 1] }); }
  return { rays, list: [...out.values()].sort((a, b) => b.n - a.n).map(e => ({ n: e.n, t: r2(e.t), w: e.w, p: e.p.map(r2).join(), o: e.o.map(r2).join() })) };
}
/** Eyes of walkers on the open ground of the park, every so many cells, and of riders. */
export function eyes(app, every = 37, h = 1.6) { const N = app.nav, o = []; for (let k = 0; k < N.cost.length; k += every) if (N.cost[k] && N.cost[k] < 30) { const [x, z] = N.xz(k), y = N.h[k]; if (y === y) o.push([x, y + h, z]); } return o; }
/** Walkable places that lie inside something: looking round, most of what is near is the back of a wall. */
export function inside(app, S, { every = 1, dirs = 16, reach = 9 } = {}) {
  const N = app.nav, G = new Map(); let n = 0; for (let k = 0; k < N.cost.length; k += every) {
    if (!N.cost[k] || N.h[k] !== N.h[k]) continue; const [x, z] = N.xz(k), y = N.h[k]; if (x < S.box[0] || x > S.box[2] || z < S.box[1] || z > S.box[3]) continue; n++; let b = 0, f = 0, who = {}; for (const h of [.9]) for (let i = 0; i < dirs; i++) { const a = (i + .37) / dirs * Math.PI * 2, d = [Math.cos(a), 0, Math.sin(a)], q = S.ray([x, y + h, z], d, reach); if (!q) continue; if (q.back && !S.ray([x, y + h, z], d, q.t + .06, null, true)) { b++; const w = S.names[S.M[q.i]] + ' ' + S.color(q.i) + '/' + S.C[q.i * 2 + 1]; who[w] = (who[w] || 0) + 1; } else f++; }
    if (b < dirs * .55) continue; const key = Object.entries(who).sort((p, q) => q[1] - p[1])[0][0]; const g = G.get(key) || []; const c = g.find(c => Math.hypot(c.x / c.n - x, c.z / c.n - z) < 14); if (c) { c.x += x; c.z += z; c.n++; c.a = Math.min(c.a, x); c.b = Math.min(c.b, z); c.c = Math.max(c.c, x); c.d = Math.max(c.d, z); c.y = Math.min(c.y, y); } else g.push({ x, z, n: 1, a: x, b: z, c: x, d: z, y }); G.set(key, g);
  }
  const out = []; for (const [k, g] of G) for (const c of g) out.push({ w: k, n: c.n, x: r2(c.x / c.n), z: r2(c.z / c.n), y: r2(c.y), box: [c.a, c.b, c.c, c.d].map(r2).join(' ') }); return { cells: n, list: out.sort((p, q) => q.n - p.n) };
}
/** Walls that end above the ground, so that one can look under them. */
export function gaps(app, S, { lays = [1, 2, 5, 6, 7, 9, 10, 11, 17, 20, 38], min = .02, max = .9, box = S.box } = {}) {
  const { T, n } = S, out = new Map(), H = (x, z) => S.floorH ? S.floorH(x, z) : null; let tried = 0; for (let i = 0; i < n; i++) {
    if (!lays.includes(S.C[i * 2 + 1]) || S.names[S.M[i]] === 'ground') continue; const k = i * 9, V = [0, 3, 6].map(q => [T[k + q], T[k + q + 1], T[k + q + 2]]), ax = V[1][0] - V[0][0], ay = V[1][1] - V[0][1], az = V[1][2] - V[0][2], bx = V[2][0] - V[0][0], by = V[2][1] - V[0][1], bz = V[2][2] - V[0][2], nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx, l = Math.hypot(nx, ny, nz); if (l < .05 || Math.abs(ny) / l > .15) continue;
    V.sort((p, q) => p[1] - q[1]); const [p, q, t] = V; if (Math.abs(p[1] - q[1]) > .03 || t[1] - p[1] < .35) continue; const L = Math.hypot(p[0] - q[0], p[2] - q[2]); if (L < .5) continue; if (p[0] < box[0] || p[2] < box[1] || p[0] > box[2] || p[2] > box[3]) continue;
    const N = [nx / l, 0, nz / l]; for (const f of L > 3 ? [.08, .35, .65, .92] : [.12, .5, .88]) { tried++; const x = p[0] + (q[0] - p[0]) * f, z = p[2] + (q[2] - p[2]) * f, y = p[1], ox = x + N[0] * .04, oz = z + N[2] * .04, dn = S.ray([ox, y - .004, oz], [1e-7, -1, 1e-7], max); if (!dn || dn.t < min) continue; const h = y - .004 - dn.t / 2, r = S.ray([ox, h, oz], [-N[0], 0, -N[2]], 2.2); if (r && r.t < .75) continue; const e = S.ray([ox, h, oz], N, 1.4); if (e && e.t < 1.3) continue; const key = [S.names[S.M[i]], S.color(i), S.C[i * 2 + 1], Math.round(x / 4), Math.round(z / 4)].join(), o = out.get(key); if (o) { o.n++; if (dn.t > o.g) { o.g = dn.t; o.x = x; o.z = z; } } else out.set(key, { n: 1, g: dn.t, x, y, z, N, w: S.names[S.M[i]] + ' ' + S.color(i) + '/' + S.C[i * 2 + 1] }); break; }
  } return { tried, list: [...out.values()].sort((a, b) => b.g - a.g).map(o => ({ n: o.n, gap: r2(o.g), w: o.w, x: r2(o.x), y: r2(o.y), z: r2(o.z), nx: r2(o.N[0]), nz: r2(o.N[2]) })) };
}
/** Chinks: from under every roof, single specks of sky with something near on all sides of them. */
export function leaks(app, S, { every = 9, da = 2.5, lo = -30, hi = 80, reach = 26, eyes: E = null } = {}) {
  const N = app.nav, W = Math.round(360 / da), H = Math.round((hi - lo) / da), D = new Float32Array(W * H), seen = new Uint8Array(W * H), out = new Map(), dir = (i, j) => { const a = (i + .5) * da * Math.PI / 180, e = (lo + (j + .5) * da) * Math.PI / 180; return [Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)]; }; let eyes = 0, rays = 0; const at = [];
  if (E) at.push(...E); else for (let k = 0; k < N.cost.length; k += every) { if (!N.cost[k] || N.h[k] !== N.h[k]) continue; const [x, z] = N.xz(k), y = N.h[k] + 1.6; if (x < S.box[0] || x > S.box[2] || z < S.box[1] || z > S.box[3] || !S.ray([x, y, z], [1e-6, 1, 1e-6], 14, null, true)) continue; at.push([x, y, z]); }
  for (const o of at) { eyes++; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { rays++; D[j * W + i] = S.ray(o, dir(i, j), 300, null, true)?.t ?? 0; } seen.fill(0);
    for (let j = 1; j < H - 1; j++) for (let i = 0; i < W; i++) { const c = j * W + i; if (D[c] || seen[c]) continue; const q = [[i, j]], all = []; seen[c] = 1; let edge = false; while (q.length) { const [a, b] = q.pop(); all.push([a, b]); if (all.length > 5) { edge = true; } for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const A = (a + u + W) % W, B = b + v; if (B < 0 || B >= H) { edge = true; continue; } const k = B * W + A; if (!D[k] && !seen[k]) { seen[k] = 1; q.push([A, B]); } } } if (edge) continue;
      let mn = 1e9, mx = 0, s = 0, n = 0; for (const [a, b] of all) for (let u = -1; u < 2; u++) for (let v = -1; v < 2; v++) { const k = Math.min(H - 1, Math.max(0, b + v)) * W + (a + u + W) % W; if (!D[k]) continue; mn = Math.min(mn, D[k]); mx = Math.max(mx, D[k]); s += D[k]; n++; } if (mx > reach || mx > mn * 1.8) continue; const d = dir(...all[0]), t = s / n, p = [o[0] + d[0] * t, o[1] + d[1] * t, o[2] + d[2] * t], k = p.map(v => Math.round(v / 1.5)).join(), e = out.get(k); if (e) { e.n++; if (t < e.t) Object.assign(e, { t, p, o }); } else out.set(k, { n: 1, t, p, o }); } }
  return { eyes, rays, list: [...out.values()].sort((a, b) => b.n - a.n).map(e => ({ n: e.n, t: r2(e.t), p: e.p.map(r2).join(), o: e.o.map(r2).join() })) };
}
