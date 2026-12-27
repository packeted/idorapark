# Writes public/idora-park/js/crag.js from grid.json (see faces.mjs). The module's code stands below; change it here, not there.
import os
HERE=os.path.dirname(os.path.abspath(__file__))
import json
g=json.load(open('grid.json'))
def part(n,p):
    rows=p['rows']; out=[]
    for a,s in rows: out.append("  [%d, '%s']"%(a,s))
    return "const %s = { y: %d, rows: [\n%s,\n] };\n"%(n,p['y'],",\n".join(out))
head = """// The front of the Mountain Slide: painted canvas over frames, modelled like rock.
// The photograph of 1912 looks straight at it. What it shows as light and shade is read here as shape: the sun stood high on the left behind the rock, so a face that leans back
// is bright, an overhang is dark, and thin dark lines are creases. The rough depths come from the traced points in slide.js, the relief from the picture itself (tools/crag).
// Where people and the ticket box hide the foot, its relief is borrowed from the rock beside it. What is finer than the grid below is in img/crag.jpg: relief on the left, paint on
// the right; tex.js makes the layer CRAG of it.
import { L } from './mat.js';
import { clamp, lerp, smooth, vnoise } from './util.js';
/** The photographer's eye and his lines of sight in the slide's own frame [right, toward him, up]: D0 + column * DX + row * DY. */
const EYE = [5.4307, 58.9330, 7.6918], D0 = [-0.23229987, -1.08409897, 0.28252979], DX = [0.00044186, 0.00008399, -0.00000048], DY = [-0.00000618, 0.00002994, -0.00044868];
/** Every fifth column and row of the picture from here on. Six letters a point: how far inside the outline, how far toward the photographer (two), how far the relief stands out of that
 *  smooth surface (two), how open to the light. */
const X0 = %d, Y0 = %d, STEP = %d, AB = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
"""%(g['X0'],g['Y0'],g['STEP'])
body = r"""const COD = {}; [...AB].forEach((c, i) => { COD[c] = i; });
const read = (p) => { const nx = 1 + Math.max(...p.rows.map(([a, s]) => a + s.length / 6)), ny = p.rows.length, n = nx * ny, F = new Float32Array(n), D = new Float32Array(n), R = new Float32Array(n), T = new Float32Array(n).fill(1); p.rows.forEach(([a, s], j) => { for (let k = 0; k * 6 < s.length; k++) { const i = j * nx + a + k, c = (n) => COD[s[k * 6 + n]]; F[i] = c(0) / 63; D[i] = (c(1) * 64 + c(2)) / 4095 * 20 - 4; R[i] = (c(3) * 64 + c(4)) / 4095 * 1.6 - .8; T[i] = c(5) / 63; } }); return { nx, ny, y: p.y, F, D, R, T }; };
/** Build one of the two surfaces into g, whose frame is [right, up, toward the photographer]. paint(k, warm) mixes the colour, back(p) says how far an edge there is turned back into the rock (0: not at all);
 *  mouth is the middle of the cave's opening: edges round it spread behind the walls of the passage. */
export function crag(g, upper, { paint, back, mouth }) {
  const { nx, ny, y, F, D, R, T } = read(upper ? ABOVE : BELOW), V = [], N = [], C = [], A = [], U = [], ids = new Map(), tris = [], rimE = [], IN = .5, on = (i, j) => i >= 0 && j >= 0 && i < nx && j < ny && F[j * nx + i] > .008;
  /** Where a line of sight meets the smooth surface; then the relief stands out of it at right angles. */
  const Q = Array.from(F, (f, k) => { if (f <= .008) return null; const px = X0 + (k % nx) * STEP, py = Y0 + (y + Math.floor(k / nx)) * STEP, d = [0, 1, 2].map(m => D0[m] + px * DX[m] + py * DY[m]), t = (D[k] - EYE[1]) / d[1]; return [EYE[0] + d[0] * t, EYE[2] + d[2] * t, D[k]]; });
  const G = Q.map((p, k) => { if (!p) return null; const i = k % nx, j = (k - i) / nx, q = (a, b) => on(a, b) ? Q[b * nx + a] : p, a = q(i + 1, j), b = q(i - 1, j), c = q(i, j - 1), d = q(i, j + 1), e = [a[0] - b[0], a[1] - b[1], a[2] - b[2]], h = [c[0] - d[0], c[1] - d[1], c[2] - d[2]], n = [e[1] * h[2] - e[2] * h[1], e[2] * h[0] - e[0] * h[2], e[0] * h[1] - e[1] * h[0]], l = Math.hypot(...n) || 1; return n.map(v => v / l); }), E = Q.map((p, k) => p && p.map((v, m) => v + G[k][m] * R[k]));
  const add = (key, p, px, py, t) => { let v = ids.get(key); if (v !== undefined) return v; v = V.length; ids.set(key, v); const [u, h, w] = p; V.push(p); N.push([0, 0, 0]);
    const st = vnoise(u * 1.8 + w * 1.4 + 5, h * .30 + 3), s2 = vnoise(u * 4.7 + 9, h * 1.9 + w), pt = vnoise(u * .55 + w * .4 + 19, h * .5 + 7), warm = smooth(.45, .9, vnoise(u * .42 + 40, h * .3 + w * .3 + 20)) * .9 - .35 * st; C.push(paint(.70 + .14 * st + .06 * s2 + .16 * pt, warm)); A.push(clamp(.36 + .68 * t, .4, 1) * lerp(.62, 1, smooth(-.1, 1.1, h))); U.push([(px - X0) / 720, 1 - (py - Y0) / 800]); return v; };
  const node = (i, j) => { const k = j * nx + i; return add(k, E[k], X0 + i * STEP, Y0 + (y + j) * STEP, T[k]); }, cut = (i, j, a, b) => { const p = j * nx + i, q = b * nx + a, t = (IN - F[p]) / (F[q] - F[p]), k = p < q ? 'e' + p + ',' + q : 'e' + q + ',' + p, e = E[q] || E[p]; return add(k, E[p].map((v, m) => lerp(v, e[m], t)), X0 + lerp(i, a, t) * STEP, Y0 + (y + lerp(j, b, t)) * STEP, lerp(T[p], T[q], t)); };
  for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { const q = [[i, j], [i, j + 1], [i + 1, j + 1], [i + 1, j]], on = q.map(([a, b]) => F[b * nx + a] >= IN); if (!on.some(Boolean)) continue; const l = []; for (let k = 0; k < 4; k++) { const m = (k + 1) % 4; if (on[k]) l.push([node(...q[k]), 0]); if (on[k] !== on[m]) l.push([on[k] ? cut(...q[k], ...q[m]) : cut(...q[m], ...q[k]), on[k] ? 1 : 2]); }
    for (let k = 1; k + 1 < l.length; k++) tris.push([l[0][0], l[k][0], l[k + 1][0]]); for (let k = 0; k < l.length; k++) if (l[k][1] === 1 && l[(k + 1) % l.length][1] === 2) rimE.push([l[k][0], l[(k + 1) % l.length][0]]); }
  for (const [a, b, c] of tris) { const p = V[a], q = V[b], r = V[c], e = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], f = [r[0] - p[0], r[1] - p[1], r[2] - p[2]], n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]]; for (const v of [a, b, c]) for (let k = 0; k < 3; k++) N[v][k] += n[k]; }
  // (what runs away from the photographer would show the picture drawn out like rubber: the shader lets it fade into plain plaster there; the seed says which faces wear his picture)
  // how deep a point lies was read from his side too, so it counts for less there as well
  let S = N.map(n => { const l = Math.hypot(...n) || 1; return n.map(v => v / l); }); for (let k = 0; k < 4; k++) { const T = S.map(n => [...n]); for (const t of tris) for (let m = 0; m < 3; m++) { const a = T[t[m]], b = S[t[(m + 1) % 3]], c = S[t[(m + 2) % 3]]; for (let q = 0; q < 3; q++) a[q] += (b[q] + c[q]) * .25; } S = T.map(n => { const l = Math.hypot(...n) || 1; return n.map(v => v / l); }); }
  V.forEach((p, i) => { const d = [EYE[0] - p[0], EYE[2] - p[1], EYE[1] - p[2]], f = Math.abs(S[i][0] * d[0] + S[i][1] * d[1] + S[i][2] * d[2]) / Math.hypot(...d); A[i] = lerp(Math.max(A[i], .80 * lerp(.72, 1, smooth(-.1, 1.4, p[1]))), A[i], smooth(.32, .70, f)); });
  const seed = g.seed; g.mat(L.CRAG, 0xffffff, 60); g.seed = 255; const at = V.map((p, i) => { g.tint(C[i]); return g.vert(p[0], p[1], p[2], N[i][0], N[i][1], N[i][2], U[i][0], U[i][1], A[i]); }); for (const [a, b, c] of tris) g.face(at[a], at[b], at[c]); g.seed = seed;
  // every free edge is turned back into the rock, so that it has thickness from the side, from above and from below
  for (const [a, b] of rimE) { const p = V[a], q = V[b], dp = back(p, q), dq = dp; if (!dp) continue; const go = (v, d) => { const k = vnoise(v[0] * 1.7 + 3, v[1] * 1.7 + v[2]) - .5; const x = v[0] - mouth[0], y = v[1] - mouth[1], m = v[2] > 9 && Math.abs(x) < 2.4 && y < 2.2 ? .34 * d / (Math.hypot(x, y) || 1) : 0; return [v[0] + k * .12 * d + x * m, v[1] + k * .10 * d + y * m, v[2] - d]; }, p1 = go(p, dp * .4), q1 = go(q, dq * .4), p2 = go(p, dp), q2 = go(q, dq), c = C[a].map(v => v * .92); g.mat(L.STUCCO, 0xffffff, 60); g.tint(c); g.quad(p, p1, q1, q, undefined, [A[a] * .9, .62, .62, A[b] * .9]); g.tint(c.map(v => v * .85)); g.quad(p1, p2, q2, q1, undefined, [.62, .34, .34, .62]); }
  return { points: V.length, faces: tris.length };
}
"""
body = '''/** The picture with the finest relief and the paint; the park does without it if it cannot be had. */
export const face = () => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = 'img/crag.jpg'; });
''' + body
open(os.path.join(HERE,'../../../public/idora-park/js/crag.js'),'w').write(head+part('ABOVE',g['U'])+part('BELOW',g['L'])+body)
