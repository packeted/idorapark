// The surveyed ground plan: terrain, blocks, streets, buildings. Metres; +x east, +z south (true north is 8 degrees east of -z).
import { clamp, lerp, smooth, inPoly, polyArea, polyCenter, polyDist, segDist, vnoise, offsetEdges, walkLine } from './util.js';
export const RAISE = .15, WALK = 3.66;            // sidewalks stand 6 inches up and run 12 feet deep
export const NEAR = [-1110, -1110, 700, 620];     // the ground modelled in detail
const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
/** Streets that carried rails, and the ones we send traffic down. Centre lines run midway between the surveyed block corners; Grove Street's west side was not surveyed north of 55th, so there it is 40 feet off the east side. */
export const STREETS = {
  shattuck: { name: 'Shattuck Avenue', w: 22, rail: 1, p: [[-262.5, -1400], [-268, -1110], [-269, -1002], [-270.3, -920], [-271.2, -830], [-272, -745], [-273, -590], [-275, -450], [-276.6, -340], [-277.8, -230], [-278, -80], [-279.5, 8], [-281, 130], [-282.5, 225], [-283.6, 303], [-287, 470], [-290, 640], [-296, 900]] },
  telegraph: { name: 'Telegraph Avenue', w: 30.5, rail: 1, p: [[285, -1400], [219, -1110], [199, -1024], [165, -880], [146.5, -799], [127.5, -717], [109.5, -637], [90, -548], [72, -466], [52.8, -385], [42.4, -341], [6, -188], [-29.6, -37], [-50, 57], [-78, 180], [-105, 296], [-125, 391], [-178, 640], [-230, 900]] },
  grove: { name: 'Grove Street', w: 24.4, rail: 1, p: [[-804, -1400], [-791, -1110], [-775.4, -740], [-771.6, -659], [-767.3, -586], [-760, -444], [-755, -338], [-745.5, -146], [-740.4, -57], [-735.8, 28], [-731.4, 129], [-726.5, 215.5], [-721.7, 238.8], [-710, 258], [-693.9, 287.4], [-676, 321], [-619.8, 464.5], [-586, 580], [-590, 640]] },
  s55: { name: '55th Street', w: 21, rail: 2, one: [-114, -84], p: [[-1500, 62], [-1132.4, 44.4], [-932.6, 36.8], [-740.7, 29.9], [-548.9, 20.6], [-500.9, 20.5], [-293.2, 9.7], [-269.3, 10.9], [-245.6, 14.9], [-222.5, 21.3], [-105.6, 48.6], [-74.4, 55.7], [-33.6, 68.4], [9.9, 78.4], [32.1, 81.4], [53, 81.7], [74.2, 80], [95.9, 76.5], [115.9, 71.3], [134.2, 64.5], [149.6, 56.6], [163.5, 46.3], [177.3, 31.7], [195.3, 13.5], [220.5, -15.4], [276.3, -83.5], [353.1, -178.3], [409.6, -245.8], [516.3, -375.6], [675.9, -565.4], [896.7, -832.6]] },
  s58: { name: '58th Street', w: 18.3, p: [[-1000, -300], [-744.6, -317.7], [-529.2, -333.9], [-409.3, -337.7], [-313.4, -342.8], [-297.5, -341.3], [-258.8, -331.6], [-242.8, -330.2], [-218.9, -332.6], [28.4, -351], [43.6, -355.4], [62.8, -380.9], [93.9, -385.9], [240.1, -392.3]] },
  s59: { name: '59th Street', w: 18.3, p: [[-758, -432], [-524.6, -437.6], [-292.8, -448], [18.3, -470.6], [74.1, -465.5], [233.9, -472.4], [350, -476.2]] },
  s56: { name: '56th Street', w: 18.3, p: [[-1000, -44.2], [-740, -59.7], [-496.7, -70.6], [-305, -80], [-273, -79], [-242.1, -71], [-54.7, -28.9], [-31.3, -31.5], [0.2, -26.2], [54.6, -13.2], [85.9, -6.7], [112.4, 11.3], [159.6, 49.6]] },
  s57: { name: '57th Street', w: 21, p: [[-740, -211.8], [-524.4, -225.7], [-404.6, -230.8], [-278, -236.8]] },
  s54: { name: '54th Street', w: 18.3, p: [[-1000, 139.9], [-312.7, 111.7], [-297.2, 115.4], [-265, 138.7], [-250.5, 145.8], [-210.3, 146.6], [-194.5, 149.6], [-87.4, 184]] },
  s60: { name: '60th Street', w: 18.3, p: [[-766, -586], [-564.2, -590.1], [-436.3, -595.1], [-372.4, -597.7], [-260.6, -603.5], [18.7, -624.5], [306.4, -636], [330.1, -633.7], [372.3, -610.8], [483.8, -611.8], [511, -612.3]] },
  claremont: { name: 'Claremont Avenue', w: 22.3, p: [[-60, 285.7], [19.5, 211.3], [72.3, 162.3], [98.6, 132.2], [157.8, 67.2], [198.6, 17.9], [223.8, -12.8], [279.6, -80.9], [296.3, -103.5]] },
};
/** Half the distance between a line's two tracks at x. The survey shows the Key Route's tracks joining just west of Telegraph Avenue, and one track from there to Claremont. */
export const gauge = (k, x) => { const S = STREETS[k], o = S.rail === 2 ? 1.75 : 1.68; return S.one ? o * (1 - smooth(S.one[0], S.one[1], x)) : o; };
export class World {
  static async load() { const r = await fetch('data/town.json'); if (!r.ok) throw new Error('survey data: HTTP ' + r.status); return new World(await r.json()); }
  constructor(D) {
    this.coef = D.find(d => d.kind === 'terrain').coef; this.blocks = D.filter(d => d.kind === 'block').map(b => ({ ...b, p: polyArea(b.p) > 0 ? b.p : b.p.slice().reverse() }));
    this.houses = D.filter(d => d.kind === 'b'); this.tanks = D.find(d => d.kind === 'tanks').p; this.key = D.find(d => d.id === 'keyroute').p; this.creeks = D.filter(d => d.kind === 'line' && d.id !== 'keyroute').map(d => d.p);
    for (const b of this.blocks) { let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9; for (const q of b.p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); z0 = Math.min(z0, q[1]); z1 = Math.max(z1, q[1]); } b.bb = [x0, z0, x1, z1]; b.c = polyCenter(b.p); }
    this.park = this.blocks.find(b => b.id === 'park');
  }
  poly(x, z) { const c = this.coef; x /= 500; z /= 500; return c[0] + c[1] * x + c[2] * z + c[3] * x * x + c[4] * x * z + c[5] * z * z + c[6] * x * x * x + c[7] * x * x * z + c[8] * x * z * z + c[9] * z * z * z; }
  /** Bare ground (roadway level). Beyond the survey the land falls to the bay and climbs to the hills. */
  terr(x, z) { const a = clamp(x, NEAR[0], NEAR[2]), b = clamp(z, NEAR[1], NEAR[3]); return a === x && b === z ? this.poly(x, z) + lot(x, z) : this.poly(a, b) + far(x, z) - far(a, b); }
  blockAt(x, z, pad = 0) { for (const b of this.blocks) { const q = b.bb; if (x < q[0] - pad || x > q[2] + pad || z < q[1] - pad || z > q[3] + pad) continue; if (inPoly(x, z, b.p)) return b; if (pad) { const n = b.p.length; for (let i = 0; i < n; i++) if (segDist(x, z, b.p[i], b.p[(i + 1) % n]) < pad) return b; } } return null; }
  /** The blocks so near to b that their sidewalks would run into each other. */
  near(b) { const o = b.bb, m = WALK * 2; return b.by ??= this.blocks.filter(q => q !== b && q.bb[0] < o[2] + m && q.bb[2] > o[0] - m && q.bb[1] < o[3] + m && q.bb[3] > o[1] - m && (b.p.some(v => polyDist(...v, q.p) < m) || q.p.some(v => polyDist(...v, b.p) < m))); }
  /** A lot other than b's own at (x, z), pad metres of sidewalk included: only where two blocks meet without a proper street between them. */
  beside(b, x, z, pad = 0) { return this.near(b).find(q => inPoly(x, z, q.p) || (pad && polyDist(x, z, q.p) < pad)); }
  /** The line d metres outside a block as points [x, z, dx, dz] every `step` metres. Blocks that share a boundary are gone round together; the lots are always on the same hand. */
  round(b, d, step) {
    const all = [b, ...this.near(b).filter(q => b.p.filter(v => polyDist(...v, q.p) < .5).length > 1)], out = []; for (const q of all) { let R = []; walkLine(offsetEdges(polyArea(q.p) > 0 ? q.p : q.p.slice().reverse(), d).flat(), step, (x, z, dx, dz) => R.push([x, z, dx, dz]), true); if (all.length > 1) { const n = R.length, cut = R.map(p => all.some(o => o !== q && (inPoly(p[0], p[1], o.p) || polyDist(p[0], p[1], o.p) < d - .05))), i = cut.findIndex((c, k) => c && !cut[(k + 1) % n]); if (i >= 0) R = R.map((_, k) => (i + 1 + k) % n).filter(k => !cut[k]).map(k => R[k]); } out.push(...R); }
    return out;
  }
  /** Where feet stand: sidewalks and blocks are a step up from the roadway. */
  h(x, z) { return this.terr(x, z) + (this.blockAt(x, z, WALK) ? RAISE : 0); }
  /** The Key Route's own level: it climbs the kerb where the survey shows it leaving 55th Street to cross block 5264 on its own right of way. */
  keyLevel(x, z) { let n = 0; if (x > 48 && x < 192) for (const [a, b] of [[0, 0], [3, 0], [-3, 0], [0, 3], [0, -3]]) if (this.blockAt(x + a, z + b, WALK)) n++; return this.terr(x, z) + (RAISE + .06) * n / 5; }
}
// ---- made ground ---------------------------------------------------------------------------------
/** The lots on the west side of Shattuck below 60th Street stand fourteen inches above the walk, as the photograph of No. 5965 shows, with the lawns falling
 *  away over the last few feet and that house's path dropping a step to the pavement. In the frame of the house: u metres north of its middle, d metres in
 *  from the lot line. LOTGL is the same shape for the shaders. */
export function lot(x, z) {
  const a = x + 297.83, b = z + 554.95; if (a < -26 || a > 16.5 || b < -38 || b > 34) return 0; const u = -.04299 * a - .99908 * b, d = 13.85 + .04825 * u - .99908 * a + .04299 * b; if (d <= 0) return 0;
  const cut = (1 - smooth(.8, 1.15, d)) * (1 - smooth(0, .2, Math.abs(u + 1.16) - .5 - .7 * clamp(1 - d / .66)));
  return (.19 * smooth(0, .85, d) + .235 * smooth(-.2, 5.2, d)) * smooth(-31, -19, u) * (1 - smooth(20, 33, u)) * (1 - smooth(25, 38, d)) * (1 - cut);
}
export const LOTGL = `float lot(vec2 p){float a=p.x+297.83,b=p.y+554.95;if(a<-26.||a>16.5||b<-38.||b>34.)return 0.;float u=-.04299*a-.99908*b,d=13.85+.04825*u-.99908*a+.04299*b;if(d<=0.)return 0.;
float cut=(1.-smoothstep(.8,1.15,d))*(1.-smoothstep(0.,.2,abs(u+1.16)-.5-.7*clamp(1.-d/.66,0.,1.)));
return (.19*smoothstep(0.,.85,d)+.235*smoothstep(-.2,5.2,d))*smoothstep(-31.,-19.,u)*(1.-smoothstep(20.,33.,u))*(1.-smoothstep(25.,38.,d))*(1.-cut);}
`;
/** How finely the ground must be drawn along an edge to follow it: metres. */
export function lotGrain(p, q, most) {
  if (Math.max(p[0], q[0]) < -324 || Math.min(p[0], q[0]) > -280 || Math.max(p[1], q[1]) < -593 || Math.min(p[1], q[1]) > -520) return most;
  const l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.ceil(l / 1.5)); let m = most;
  for (let i = 0; i <= n; i++) { const a = lerp(p[0], q[0], i / n) + 297.83, b = lerp(p[1], q[1], i / n) + 554.95; if (a < -26 || a > 17 || b < -38 || b > 34) continue; const u = -.04299 * a - .99908 * b, d = 13.85 + .04825 * u - .99908 * a + .04299 * b; m = Math.min(m, d < 1.6 && Math.abs(u + 1.16) < 2.2 ? .3 : d < 1.6 ? .8 : d < 7 ? 1.6 : 6); }
  return m;
}
// ---- the setting: bay to the west, hills to the east ------------------------------------------
const C8 = Math.cos(8 * Math.PI / 180), S8 = Math.sin(8 * Math.PI / 180);
export const toEN = (x, z) => [C8 * x + S8 * z, S8 * x - C8 * z], fromEN = (e, n) => [C8 * e + S8 * n, S8 * e - C8 * n];
export const SEA = -36.8;
const RIDGE = [[9.5, -8, 430], [7.86, -3.3, 500], [6.5, .67, 545], [4.87, 2.45, 505], [2.95, 4.2, 540], [1.2, 7.2, 410], [-1.2, 11, 300], [-3, 16, 240]];
const PEAKS = [[-8.85, -3.8, 108, .55, .9], [-12.4, -4.6, 92, 1.1, .9], [-13.6, -5.2, 105, 1.2, 1.2], [-15.2, -6.5, 130, 1.6, 1.8], [-16, -10.2, 285, 1.5, 1.7], [-14.2, -9.6, 120, 2, 2], [-13.4, -12.8, 400, 2.5, 1.5], [-14.7, 1.9, 242, 1.1, .95], [-16.9, 3.7, 215, 1.2, 1.6], [-20.6, -1.3, 290, 2.6, 1.3], [-22.5, 2.5, 330, 2.5, 2], [-29, 8.9, 800, 3.4, 1.9], [-25, 7.5, 420, 3, 2.2], [-24, 12, 240, 4, 3], [2.7, -1.7, 70, .9, .8], [2.5, 1.9, 120, .7, .6], [3.6, -3.2, 120, 1.2, 1]];
/** Metres above the park, from remembered topography: enough for the right skyline in every direction. */
export function far(x, z) {
  const [e0, n0] = toEN(x, z), e = e0 / 1000, n = n0 / 1000; let d = 1e9, top = 0;
  for (let i = 0; i < RIDGE.length - 1; i++) { const a = RIDGE[i], b = RIDGE[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], t = clamp(((e - a[0]) * dx + (n - a[1]) * dy) / (dx * dx + dy * dy)), q = Math.hypot(e - a[0] - dx * t, n - a[1] - dy * t); if (q < d) { d = q; top = lerp(a[2], b[2], t); } }
  const east = e + n * .22 > 0 ? 1 : 0; const ns = vnoise(e * 2.1 + 9, n * 2.1) * .55 + vnoise(e * 5.3, n * 5.3 + 4) * .28 + vnoise(e * 12, n * 12) * .17;
  let h = -36.8 * smooth(0, 1, clamp(-e / 2.9)) ** .8 + Math.max(0, e) * 16; h = Math.max(h, SEA - 6);
  const hill = top * Math.exp(-((d / 1.75) ** 2)) * (.56 + .56 * ns) + 90 * Math.exp(-((d / 3.0) ** 2)) * ns; h += hill * (east || d < 3 ? 1 : 0);
  if (e < -2.5) { const shore = -2.95 - .25 * Math.sin(n * 1.7) - .5 * smooth(1, 5, n) - (n < -3 ? .4 : 0); if (e < shore) h = SEA - 5; for (const p of PEAKS) { if (p[0] > -5) continue; const k = Math.exp(-(((e - p[0]) / p[3]) ** 2 + ((n - p[1]) / p[4]) ** 2)); if (k > .02) h = Math.max(h, SEA - 5 + (p[2] + 5) * k * (.8 + .4 * ns)); } }
  else for (const p of PEAKS) if (p[0] > 0) h += p[2] * Math.exp(-(((e - p[0]) / p[3]) ** 2 + ((n - p[1]) / p[4]) ** 2)) * (.7 + .6 * ns);
  return h;
}
