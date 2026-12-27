// The Mountain Slide's own frame and the camera of the 1912 photograph (js/views.js, "midway"): which place in the park a point of the picture shows, and the other way round.
// The picture is reckoned at 1914 x 1558 points. Frame [u, w, h]: u to the right, w toward the photographer, h up from the ground at CC.
import { readFileSync } from 'node:fs'; import { project, ray, ground } from '../../workbench/dev/solve.js'; import { World } from '../../../public/idora-park/js/world.js';
const JS = new URL('../../../public/idora-park/js/', import.meta.url); export const W = new World(JSON.parse(readFileSync(new URL('../data/town.json', JS))));
export const q = [-108.81, 5.93, -215.74, 1.1216, -.0675, -.0011, 2223.1], w = 1914, h = 1558, gr = (x, z) => W.terr(x, z) + .15;
/** Picture place of a world point given as x, height above ground, z. */
export const P = (x, y, z) => project(q, [x, gr(x, z) + y, z], w, h);
/** Where a picture point meets the ground. */
export const G = (u, v, up = 0) => ground(q, u, v, w, h, false, (x, z) => gr(x, z) + up);
const S = (x, y) => [(x - 1490) * .2032, (y - 1730) * .2032]; export const CC = S((1005 + 330) / 2, (1178 + 60) / 2), UP = [.259, -.966], WP = [.966, .259];
export const uw = (x, z) => { const a = x - CC[0], b = z - CC[1]; return [a * UP[0] + b * UP[1], a * WP[0] + b * WP[1]]; }, xz = (u, w) => [CC[0] + u * UP[0] + w * WP[0], CC[1] + u * UP[1] + w * WP[1]];
export const y0 = gr(...CC);
/** Ground point under a picture point, in the slide's frame. */
export const base = (px, py, up = 0) => { const g = G(px, py, up); return uw(g[0], g[1]); };
/** The traced points and sheets of slide.js, and how they are carried to their place. */
const src = readFileSync(new URL('slide.js', JS), 'utf8'), pick = (n) => { const i = src.indexOf('const ' + n + ' = ['), j = src.indexOf('];\n', i); return eval(src.slice(i + ('const ' + n + ' = ').length, j + 1)); };
export const PT = pick('PT'), NET = pick('NET'); export const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, fit = ([u, w, h]) => { const k = sm(-1.5, 8.5, w); return [.985 * u + .32 + .33 * k, w + 2.75 * k, (.978 * h - .377) * (1 - k) + (.962 * h + .02) * k]; };
export const px = (p, raw) => { const [u, w, h] = raw ? p : fit(p), [x, z] = xz(u, w); return P(x, y0 + h - gr(x, z), z).slice(0, 2); };
