// The park's own street lighting, from three photographs.
// Spiked star lamps: the picture of the crowds, about 1912, shows four beside the gateway of the concessions. The 1910 panorama shows none there,
// so they were new. White lantern and ball-topped post: at the foot of the panorama. Reflector lamps: beside the sideshow, in the midway picture.
// Every other star lamp here stands where the pictures do not look, and its place is a guess.
import { L } from './mat.js';
import { WARM } from './park1.js';
import { TAU } from './util.js';
const post = (P, x, z, r = .1) => P.solid([[x - r, z - r], [x + r, z - r], [x + r, z + r], [x - r, z + r]]);
/** Iron post with a ball of lamps, all spikes. y0: the level it stands on, if that is not the ground. */
export function starLamp(P, x, z, h = 5.15, y0) {
  const g = P.g('misc'), y = y0 ?? P.H(x, z); g.at(x, y, z, .4, g => {
    g.mat(L.STEEL, 0x3c4a44).rod([0, 0, 0], [0, h - .1, 0], .055, .035, 8); g.push().lathe([[.17, 0], [.17, .08], [.09, .22], [.07, .5]], 10).pop(); g.sphere(0, h, 0, .15, 10, 7);
    const r = [[0, 1, 0]]; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; r.push([Math.cos(a) * .94, .34, Math.sin(a) * .94], [Math.cos(a + .52) * .94, -.34, Math.sin(a + .52) * .94]); }
    for (const d of r) { g.mat(L.STEEL, 0x3c4a44).rod([d[0] * .12, h + d[1] * .12, d[2] * .12], [d[0] * .27, h + d[1] * .27, d[2] * .27], .035, .006, 5, false); P.fit.bulbs.add(...g.world([d[0] * .31, h + d[1] * .31, d[2] * .31]), WARM, 1.15, .35); }
    P.fit.bulbs.lamps.push([...g.world([0, h, 0]), 1, .72, .40, 4]);
  }); if (y0 === undefined) post(P, x, z);
}
/** A pale post with a tall white glass, head high and a half. */
function lantern(P, x, z, h = 2.45) {
  const g = P.g('misc'), y = P.H(x, z); g.at(x, y, z, .2, g => {
    g.mat(L.CAST, 0xd8d4c4).lathe([[.15, 0], [.15, .10], [.085, .20], [.062, .55], [.055, h - .16], [.10, h - .10], [.12, h - .03], [.09, h]], 12);
    g.mat(L.PAINT, 0xfaf4e4, 240); g.glow = 255; g.lathe([[.085, h], [.150, h + .13], [.155, h + .26], [.105, h + .43], [.035, h + .55], [0, h + .58]], 14); g.glow = 0;
    P.fit.bulbs.lamps.push([...g.world([0, h + .3, 0]), 1, .84, .62, 5]);
  }); post(P, x, z, .13);
}
/** A plain mast carrying wide shallow reflectors, each over a bare lamp. What hangs higher than the mast is on an iron pipe out of its top. d: [angle, height, half width, colour] */
function reflectors(P, x, z, top, d) {
  const g = P.g('misc'), y = P.H(x, z); g.at(x, y, z, 0, g => {
    g.mat(L.TIMBER, 0x6a5a48).rod([0, -.2, 0], [0, top, 0], .085, .06, 8); { const hi = Math.max(...d.map(q => q[1])) + .36; if (hi > top) g.mat(L.STEEL, 0x34362f).rod([0, top - .05, 0], [0, hi, 0], .028, .024, 7); }
    for (const [a, h, r, c, reach] of d) {
      const s = reach ?? r + .16; g.push().rotY(a); g.mat(L.STEEL, 0x34362f).rod([0, h + .06, 0], [s, h + .22, 0], .022, .022, 6, false); g.rod([0, h + .34, 0], [s * .8, h + .20, 0], .012, .012, 5, false);
      g.push().move(s, h, 0).rotZ(-.26); g.mat(L.STEEL, 0x34362f).lathe([[.05, .04], [.07, .10], [.06, .22], [0, .24]], 10); g.mat(L.PAINT, c, 200).lathe([[r, -.05], [r * .55, .035], [.06, .07]], 20); g.mat(L.PAINT, 0xf6f2e4, 200).lathe([[.06, .05], [r * .55, .015], [r, -.06]], 20);
      const b = g.world([0, -.03, 0]); P.fit.bulbs.add(...b, [1, .80, .52], 2.6, 0); P.fit.bulbs.lamps.push([b[0], b[1] - .25, b[2], 1, .80, .55, 6]); g.pop(); g.pop();
    }
  }); post(P, x, z, .12);
}
export function lamps(P) {
  lantern(P, -110.3, -228.1); starLamp(P, -111.7, -230.0, 5.5);
  reflectors(P, -146.02, -242.02, 5.1, [[-.54, 5.81, .40, 0x3e443c], [.39, 5.11, .355, 0x3e443c]]);
  // beside the theatre, round the bears, behind the benches of the amphitheatre, by the merry-go-round, out to Shattuck Avenue, and inside the race course
  for (const [x, z] of [[-97, -216.6], [-69, -216.3], [-41.9, -215.6], [-50.6, -230.2], [-33.2, -240.2], [-21.6, -212.2], [-55.5, -291], [-72.0, -273.6], [-52.0, -150.6], [-44.6, -128.4], [-26.6, -146.4], [-163.2, -199.7], [-190.8, -180.5], [-206.8, -192.6], [-206.4, -171.6], [-230, -208.5], [-251, -210], [-169.1, -254.5], [-181.4, -269.6], [-211, -254.5], [-228.4, -271.2], [-212, -293]]) starLamp(P, x, z);
}
