// Where a spot of the world falls in the entrance photograph of 1912, and the way back. This is how the shops across Telegraph Avenue were measured
// (`drugstore.js`, REDO in sheets2/hand.mjs). Columns and rows count on the picture at 1746 x 1446 points; heights are metres above the walk at the gate.
//   node gatecam.mjs at 31.06,1.2,-225.38 ...    x, height, z  ->  column, row
//   node gatecam.mjs front 1400,800 ...          column, row   ->  metres south of the middle of the drugstore's front, height, taken to lie on that front
// The camera was solved together with that of the tinted postcard of the gate, on the survey's outline of the hall and on what both pictures show of it.
// With it the survey's outline of the flats fits the picture to a third of a point when the front stands on the street line.
import { pathToFileURL } from 'url';
/** frame of the gate: A = south-east corner of the hall, u runs north along its front, w out toward the street */
const A = [-8.331, -169.266], U = [.21244, -.97717], N = [.97717, .21244];
export const toWorld = (u, w) => [A[0] + U[0] * u + N[0] * w, A[1] + U[1] * u + N[1] * w], toGate = (x, z) => [(x - A[0]) * U[0] + (z - A[1]) * U[1], (x - A[0]) * N[0] + (z - A[1]) * N[1]];
/** the camera: place, height, how far it is turned toward the street, focal length, the horizon's row and the middle column. It was held level; the back was raised. */
const C = { u: -14.6897, w: -4.2184, h: 1.6135, yaw: 0.17748, f: 2174.2, row: 910.1, col: 873 };
export const at = (x, h, z) => { const [u, w] = toGate(x, z), a = u - C.u, b = w - C.w, c = Math.cos(C.yaw), s = Math.sin(C.yaw), d = a * c + b * s; return [C.col + C.f * (b * c - a * s) / d, C.row - C.f * (h - C.h) / d]; };
/** a point of the picture on the upright plane through p (u, w) that runs along the street, t = its slope against the gate's front */
export const onPlane = (col, row, p, t = 0) => { const c = Math.cos(C.yaw), s = Math.sin(C.yaw), r = (col - C.col) / C.f, du = c - r * s, dw = s + r * c, k = (p[1] - C.w - t * (p[0] - C.u)) / (dw - t * du); return { u: C.u + du * k, w: C.w + dw * k, h: C.h + k * (C.row - row) / C.f }; };
/** the drugstore's front: its middle, on the street line, which leaves the gate's front at .01553 */
export const SHOP = toGate(29.525, -218.805), SLOPE = .01553;
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [what, ...a] = process.argv.slice(2), f = (v) => v.map(q => q.toFixed(2)).join(', ');
  for (const q of a) { const v = q.split(',').map(Number); if (what === 'at') console.log(q, '->', f(at(...v))); else { const o = onPlane(...v, SHOP, SLOPE); console.log(q, '->', f([(SHOP[0] - o.u) * Math.hypot(1, SLOPE), o.h])); } }
}
