// The popcorn wagon by the bears, the board that says what they eat, and the place of the man with the toy balloons. All three are guesses: every park had them, but no source says where they stood at Idora.
import { L } from './mat.js';
import { wheel } from './forms.js';
import { sign } from './park1.js';
import { along, AHEAD } from './grounds.js';
import { globe } from './kit.js';
import { RNG, lerp } from './util.js';
const PI = Math.PI;
/** The popcorn wagon: a glass case on four wheels, red and gold, with a little steam engine that turns the popper. */
export function vendors(P) {
  const g = P.g('north'), x = -43.0, z = -233.6, y = P.H(x, z), RED = 0x9a2a20, GOLD = 0xe0b050;
  g.at(x, y, z, -PI / 2, g => { // the front looks along +z, that is, to the west
    for (const s of [-1, 1]) for (const q of [-.78, .78]) { g.push().move(q, .42, s * .56).rotY(PI / 2); wheel(g, 0, 0, 0, q < 0 ? .42 : .34, { spokes: 12, col: GOLD, w: .04 }); g.pop(); }
    g.mat(L.TIMBER, 0x5a2a1c).box(-1.05, .52, -.46, 1.05, .60, .46).beam([-1.05, .56, 0], [-1.95, .30, 0], .06, .05); g.mat(L.PAINT, RED, 220).box(-1.12, .60, -.50, 1.12, 1.06, .50); g.mat(L.GOLD, GOLD, 230); for (const q of [.64, 1.00]) g.box(-1.125, q, -.505, 1.125, q + .025, .505); for (const X of [-.74, 0, .74]) g.push().move(X, .83, .505).rotX(PI / 2).lathe([[.15, 0], [.13, .014], [0, .02]], 16).pop();
    g.mat(L.PLANK, 0xd8c09a, 190).box(-1.18, 1.06, -.56, 1.18, 1.10, .74); g.mat(L.GOLD, GOLD, 230); for (const X of [-1.06, -.02, 1.06]) for (const s of [-1, 1]) g.rod([X, 1.10, s * .44], [X, 2.02, s * .44], .018, .018, 7);
    { const r = RNG(9); g.mat(L.PAINT, 0xf8efd0, 50); for (let i = 0; i < 90; i++) { const X = r.range(.10, .98), Z = r.range(-.36, .38), h = .10 + .22 * Math.sin((X - .06) / .96 * PI); g.sphere(X, 1.10 + h * r(), Z, .030 + .014 * r(), 5, 4); } } // popcorn behind the glass, peanuts in the other half
    { const r = RNG(10); g.mat(L.PAINT, 0xc89a60, 50); for (let i = 0; i < 60; i++) { const X = r.range(-.98, -.52), Z = r.range(-.36, .38); g.sphere(X, 1.12 + .10 * r(), Z, .026, 5, 4); } } g.mat(L.STEEL, 0xc89058, 236).push().move(-.26, 1.42, 0).lathe([[0, -.16], [.13, -.12], [.17, 0], [.15, .10], [.05, .14], [0, .14]], 16).pop(); g.mat(L.GOLD, GOLD, 236).rod([-.26, 1.56, 0], [-.26, 2.0, 0], .015, .015, 6);
    g.mat(L.PAINT, RED, 220).box(-1.14, 2.02, -.52, 1.14, 2.10, .52); const n = 14; for (let i = 0; i < n; i++) { const a = lerp(-1.3, 1.3, i / n), b = lerp(-1.3, 1.3, (i + 1) / n); g.mat(L.CANVAS, i % 2 ? 0xb03428 : 0xf4ecd8); g.quad2([a, 2.14, 1.02], [b, 2.14, 1.02], [b, 2.46, 0], [a, 2.46, 0]); g.quad2([b, 2.14, -.8], [a, 2.14, -.8], [a, 2.46, 0], [b, 2.46, 0]); g.quad2([a, 2.00, 1.03], [b, 2.00, 1.03], [b, 2.14, 1.02], [a, 2.14, 1.02]); }
    g.mat(L.STEEL, 0x3a3632).rod([-.92, 2.2, -.3], [-.92, 2.78, -.3], .035, .035, 8); g.push().move(-.92, 2.78, -.3).lathe([[.03, 0], [.07, .06], [0, .12]], 8).pop(); sign(P, g, 'POPCORN · PEANUTS', -.98, 1.76, 1.96, .22, .455, { bg: '#f2e6c8', fg: '#7a2018', border: '#7a2018' }); globe(g, P.fit, 0, 1.88, .1, .07, { power: 3, hang: .1 }); P.vent = g.world([-.92, 2.92, -.3]);
    P.solid([[-1.2, -.58], [1.2, -.58], [1.2, .62], [-1.2, .62]].map(q => P.wxz(g, ...q))); P.seller(g, 1.55, 0, .10, 'popcorn'); P.ringSolid(...P.wxz(g, 1.55, .10), .28, 6);
  });
  // where one stands to throw: at the white fence before the bars, with a board on it
  { const [X, Z, o, l] = along(1, 7.0 / 19.38, AHEAD), d = .33, p = [X + o[0] * d, Z + o[1] * d], r = Math.atan2(o[0], o[1]); P.peanuts = { x: p[0], y: P.H(...p), z: p[1], r, l };
    P.g('gate').at(X, P.H(X, Z), Z, r, g => { g.mat(L.PLANK, 0xf2e6c8).box(-.72, .46, .046, .72, .76, .070); sign(P, g, 'PEANUTS FOR THE BEARS', -.70, .475, 1.40, .27, .076, { bg: '#f2e6c8', fg: '#40523a', border: '#40523a' }); }); }
  { const X = -33.2, Z = -184.6; g.at(X, P.H(X, Z), Z, PI / 2, g => { P.seller(g, 0, 0, 0, 'toys'); }); P.ringSolid(X, Z, .3, 6); }
}
