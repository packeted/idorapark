// The letters over the gate. A sign maker built them, so they belong to no typeface. They are drawn after the tinted postcard of the front, which shows the sign
// twice, near from the front and far from behind. The camera of that card is known (gate.js), and so is their true shape: as wide as they are high, uprights a
// third of that, crossbars a quarter, O and D with straight sides and their corners taken off. The big title of the page is set in them too (tools/title.mjs).
// One unit is a hundredth of the height, y runs up. A third number takes the corner off, that far along both sides. `lamps`: where the bulbs run.
const V = 32, H = 23, R = 26, r = 9;
export const LETTERS = {
  I: { w: 33, out: [[[0, 0], [33, 0], [33, 100], [0, 100]]], lamps: [[[16.5, 9], [16.5, 91]]] },
  D: { w: 93, out: [[[0, 0], [93, 0, R], [93, 100, R], [0, 100]], [[V, H], [V, 100 - H], [93 - V, 100 - H, r], [93 - V, H, r]]], lamps: [[[16, 12], [16, 88], [68, 88], [77, 78], [77, 22], [68, 12], [16, 12]]] },
  O: { w: 94, out: [[[0, 0, R], [94, 0, R], [94, 100, R], [0, 100, R]], [[V, H, r], [V, 100 - H, r], [94 - V, 100 - H, r], [94 - V, H, r]]], lamps: [[[16, 22], [16, 78], [25, 88], [69, 88], [78, 78], [78, 22], [69, 12], [25, 12], [16, 22]]] },
  R: { w: 99, out: [[[0, 0], [V, 0], [V, 34], [49, 34], [64, 0], [99, 0], [82, 38], [94, 47, 5], [94, 100, R], [0, 100]], [[V, 56], [V, 77], [62, 77, r], [62, 56, r]]], lamps: [[[16, 9], [16, 88], [69, 88], [78, 79], [78, 54], [69, 45], [31, 45]], [[68, 31], [80.5, 8]]] },
  A: { w: 106, out: [[[0, 0], [31, 0], [36.5, 16], [69.5, 16], [75, 0], [106, 0], [72, 100], [34, 100]], [[43.8, 37], [53, 64], [62.2, 37]]], lamps: [[[17.5, 8], [46, 91]], [[60, 91], [88.5, 8]], [[35, 26.5], [71, 26.5]]] },
  P: { w: 97, out: [[[0, 0], [V, 0], [V, 32], [97, 32, R], [97, 100, R], [0, 100]], [[V, 55], [V, 77], [65, 77, r], [65, 55, r]]], lamps: [[[16, 9], [16, 88], [72, 88], [81, 79], [81, 53], [72, 43], [31, 43]]] },
  K: { w: 102, out: [[[0, 0], [V, 0], [V, 27], [42, 39], [65, 0], [102, 0], [65, 62], [100, 100], [61, 100], [V, 67], [V, 100], [0, 100]]], lamps: [[[16, 9], [16, 91]], [[29, 46], [77, 92]], [[51, 56], [82, 8]]] },
};
/** The outlines of a letter with its corners taken off: per outline a list of [x, y, x of the corner, y of the corner]; the last two are there where a round corner ends. */
export const outline = (c) => LETTERS[c].out.map(q => q.flatMap(([x, y, k], i) => {
  if (!k) return [[x, y]]; const to = ([a, b]) => { const l = Math.hypot(a - x, b - y); return [x + (a - x) / l * k, y + (b - y) / l * k]; };
  return [to(q.at(i - 1)), [...to(q[(i + 1) % q.length]), x, y]];
}));
/** The same as plain points, n to a round corner, for whoever needs polygons. */
export const polygon = (c, n = 4) => outline(c).map(q => q.flatMap(([x, y, a, b], i) => a === undefined ? [[x, y]] : Array.from({ length: n }, (_, j) => { const t = (j + 1) / n, s = 1 - t, [u, v] = q[i - 1]; return [s * s * u + 2 * s * t * a + t * t * x, s * s * v + 2 * s * t * b + t * t * y]; })));
/** Where the bulbs of a letter sit, about d apart along its strokes. */
export const bulbs = (c, d) => LETTERS[c].lamps.flatMap(q => {
  const s = [0]; q.forEach((p, i) => { if (i) s.push(s[i - 1] + Math.hypot(p[0] - q[i - 1][0], p[1] - q[i - 1][1])); }); const l = s.at(-1), n = Math.round(l / d), ring = q[0].join() === q.at(-1).join();
  return Array.from({ length: ring ? n : n + 1 }, (_, k) => { const i = Math.max(1, s.findIndex(v => v >= l * k / n - 1e-6)), t = (l * k / n - s[i - 1]) / (s[i] - s[i - 1]); return [0, 1].map(j => q[i - 1][j] + (q[i][j] - q[i - 1][j]) * t); });
});
/** Set a word: where the middle of each letter stands, and how long the whole is. An A leans away from its neighbors, so it stands closer to them. */
export function row(word, gap, close, space) {
  let x = 0, last = ''; const out = []; for (const c of word) { if (c === ' ') { x += space; last = ''; continue; } if (last) x += last === 'A' || c === 'A' ? close : gap; const { w } = LETTERS[c]; out.push([c, x + w / 2]); x += w; last = c; } return [out, x];
}
