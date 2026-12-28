// What stands inside the five booths of the midway. The names over them are from the survey of 1911 and a newspaper drawing of 1910;
// how each was fitted up is imagined, after what such booths had elsewhere. Whatever moves, and the people who play, are in games.js.
import { L } from './mat.js';
import { sign } from './park1.js';
import { lerp } from './util.js';
const PI = Math.PI, TAU = PI * 2, COLS = [0xb03a2a, 0xe8c25a, 0x3f7a86, 0xf0e8d6, 0x5f8a50, 0xd8848a, 0x7a4a86];
/** The measures the moving parts have to know, in metres, in the booth's own frame: x along the front, y up from its floor, z out toward the midway. */
export const GALLERY = { stands: [.80, 2.15, 3.45], rows: [1.52, 2.06], pipes: .98, eyes: [[.27, 2.72], [.5, 2.72], [.73, 2.72]], hood: .85, gap: .5, line: .95 };
export const ALLEY = { x: [.19, .495, .80], w: .40, y: .62, front: -1.5, length: 10.7, pins: [-.28, -.14, 0, .14, .28], hinge: 1.04, ball: .075, tray: .36 };
export const MOON = { z: -6.0, y: 1.74, R: 1.15, r: .90, dx: .30, dy: .20 };
/** Where a guest of the lunch room sits: x, z and the direction from the table to the chair. */
export const chairs = (l, D) => Array.from({ length: 16 }, (_, i) => { const t = i >> 2, x = lerp(1, l - 1, (t + .5) / 4), z = lerp(-3, D + 1.4, t % 2 ? .7 : .25), a = (i % 4) * 1.57 + .4; return [x + Math.cos(a) * .72, z + Math.sin(a) * .72, a, t]; });

/** A lamp under a cone of tin, on its cord from the roof. */
const drop = (P, g, x, y, z, top, power = 4) => {
  g.mat(L.PAINT, 0x2a2622).rod([x, y + .1, z], [x, top, z], .008, .008, 5); g.mat(L.PAINT, 0x2f4a3a, 200).push().move(x, y, z).lathe([[.2, -.03], [.17, 0], [.05, .1], [.02, .13]], 14).pop(); g.mat(L.PAINT, 0xf0e8d0).push().move(x, y - .004, z).lathe([[.05, .1], [.17, -.005], [.195, -.03]], 14).pop();
  P.fit.bulbs.add(...g.world([x, y - .03, z]), [1, .72, .4], 1.1, 0); P.fit.bulbs.lamps.push([...g.world([x, y - .35, z]), 1, .72, .4, power]);
};
/** A flat star with five points. */
const star = (g, x, y, z, R) => { for (let k = 0; k < 5; k++) { const u = k / 5 * TAU + PI / 2, q = (t, m) => [x + Math.cos(t) * m, y + Math.sin(t) * m, z]; g.quad([x, y, z], q(u - TAU / 10, R * .4), q(u, R), q(u + TAU / 10, R * .4)); } };
/** The counter that closes a booth to the midway, from x0 to x1. */
export const counter = (g, x0, x1) => { g.mat(L.VGROOVE, 0x8c3a2c).box(x0 + .1, 0, -1.55, x1 - .1, .95, -1.35, 'b'); g.mat(L.PLANK, 0xc8a884).box(x0, .95, -1.75, x1, 1.02, -1.15); };
const shelf = (g, l, y, z, n, fn) => { g.mat(L.PLANK, 0xb89468).box(.5, y, z - .26, l - .5, y + .04, z + .12); for (let i = 0; i < n; i++) fn(lerp(.75, l - .75, (i + .5) / n), y + .04, z - .07, i); };

/** Everything in booth k: l metres wide, its back wall at z = D. */
export function interior(P, g, k, l, D) { [crazy, boxball, photos, lunch, gallery][k](P, g, l, D); }

/** The crazy house shows a closed front (the survey draws it closed) where nothing stands straight: boards that fan, a door that leans one way and a window that leans the other. All of it is imagined. */
function crazy(P, g, l, D) {
  const r = P.r, z = -1.42, H = 3.46, n = 17; for (let i = 4 * Math.round(l * 3.6); i; i--) { r.pick(COLS); r.int(0, 3); } /* as many draws as its shelves once took, or everything built after it would move */
  const foot = (i) => lerp(.1, l - .1, i / n), head = (i) => i === 0 || i === n ? foot(i) : foot(i) + .30 * Math.sin(i * 1.15) - .06, tilt = (x, y, a, fn) => { g.push().move(x, y, z).rotZ(a); fn(); g.pop(); };
  for (let i = 0; i < n; i++) g.mat(L.PAINT, i % 2 ? 0xe9dcc0 : 0x9c3526, 120).quad([foot(i), 0, z], [foot(i + 1), 0, z], [head(i + 1), H, z], [head(i), H, z]); g.mat(L.PAINT, 0x24483e).box(.1, 0, z, l - .1, .14, z + .05, 'k');
  const frame = (w, h, c, t = .11) => { g.mat(L.PAINT, c); g.box(-w / 2 - t, 0, 0, -w / 2, h + t, .07, 'k').box(w / 2, 0, 0, w / 2 + t, h + t, .07, 'k').box(-w / 2, h, 0, w / 2, h + t, .07, 'k'); };
  // in: the door stands ajar in a leaning frame
  tilt(l * .385, .02, .13, () => { frame(.92, 1.98, 0xf0e6cc); g.mat(L.PAINT, 0x161412).quad([-.46, 0, .01], [.46, 0, .01], [.46, 1.98, .01], [-.46, 1.98, .01]); g.push().move(-.46, 0, .02).rotY(-.75); g.mat(L.VGROOVE, 0x24483e).box(0, .03, 0, .88, 1.94, .04); g.mat(L.PAINT, 0xe8c25a).push().move(.80, .95, .06).sphere(0, 0, 0, .035, 8, 6).pop(); g.pop(); });
  tilt(l * .385 - .30, 2.24, .02, () => sign(P, g, 'IN', -.26, 0, .52, .24, .03, { bg: '#f0e6cc', fg: '#9c3526', border: '#9c3526', px: 40 }));
  // a window the other way, with a cross that has slipped, and a clock on its head
  tilt(l * .60, .92, -.19, () => { frame(.78, .86, 0x24483e); g.box(-.50, -.10, 0, .50, 0, .10, 'k'); g.mat(L.PAINT, 0x1c2226, 220).quad([-.39, 0, .01], [.39, 0, .01], [.39, .86, .01], [-.39, .86, .01]); g.mat(L.PAINT, 0xf0e6cc); g.beam([-.08, 0, .025], [.14, .86, .025], .04, .03, [0, 0, 1], false); g.beam([-.39, .52, .025], [.39, .38, .025], .04, .03, [0, 0, 1], false); });
  tilt(l * .60 + .25, 2.16, PI + .3, () => { g.mat(L.PAINT, 0x24483e).push().rotX(PI / 2).lathe([[.27, 0], [.27, .05], [.22, .06]], 20).pop(); g.mat(L.PAINT, 0xf6efda).push().move(0, 0, .055).rotX(PI / 2).lathe([[.225, 0], [0, .001]], 20).pop(); g.mat(L.PAINT, 0x1c1a18); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.beam([Math.cos(a) * .165, Math.sin(a) * .165, .062], [Math.cos(a) * .205, Math.sin(a) * .205, .062], .018, .008, [0, 0, 1], false); } g.beam([0, 0, .066], [.05, .15, .066], .02, .008, [0, 0, 1], false); g.beam([0, 0, .07], [-.11, .04, .07], .026, .008, [0, 0, 1], false); });
  // out, and never the way one went in
  tilt(l * .835, .02, -.10, () => { frame(.82, 1.86, 0xe8c25a); g.mat(L.VGROOVE, 0x7a2820).quad([-.41, 0, .015], [.41, 0, .015], [.41, 1.86, .015], [-.41, 1.86, .015]); g.mat(L.PAINT, 0xe8c25a).push().move(-.30, .92, .05).sphere(0, 0, 0, .035, 8, 6).pop(); });
  tilt(l * .835 + .20, 2.12, -.16, () => sign(P, g, 'OUT', -.30, 0, .60, .24, .03, { bg: '#f0e6cc', fg: '#9c3526', border: '#9c3526', px: 40 }));
  // the man who takes the money stands behind a desk with one short leg
  g.push().move(l * .17, .1, -.36).rotZ(-.05); g.mat(L.VGROOVE, 0x24483e).box(-.34, -.03, -.17, .34, .96, .13, 'b'); g.mat(L.PLANK, 0xc8a884).box(-.40, .96, -.23, .40, 1.00, .19); g.pop(); P.solid([[-.36, -.2], [.36, -.2], [.36, .16], [-.36, .16]].map(q => P.wxz(g, l * .17 + q[0], -.36 + q[1])));
  sign(P, g, 'NOTHING STRAIGHT\nBUT THE PRICE', l * .17 - .32, .30, .64, .52, -.215, { bg: '#24483e', fg: '#f0e6cc', lines: 2, px: 30 });
}

/** Three American Box Ball alleys, after an advertisement of 1907 and a photograph of 1910: a raised bed, five pins in a row, a rack where the balls come back. */
function boxball(P, g, l, D) {
  const { x: X, w: W, y: Y, front: F, length: N, pins, hinge, tray } = ALLEY, B = F - N, WOOD = 0x6e3c20, r = P.r; for (let i = 3 * Math.round(l * 2.3); i; i--) r.pick(COLS); for (let i = 28; i; i--) r.gauss();
  X.forEach((u, n) => {
    const x = l * u; g.push().move(x, 0, 0);
    g.mat(L.PLANK, 0xd0b080, 190).quad([-W, Y, F], [W, Y, F], [W, Y, B], [-W, Y, B]);
    g.mat(L.TIMBER, WOOD, 210); for (const s of [-1, 1]) { g.box(s < 0 ? -W - .07 : W, Y - .17, B, s < 0 ? -W : W + .07, Y + .10, F); g.beam([s * (W + .035), Y + .115, F], [s * (W + .035), Y + .115, B], .10, .03); } g.box(-W - .07, Y - .17, F, W + .07, Y - .008, F + .03);
    for (let i = 0; i <= 6; i++) for (const s of [-1, 1]) g.push().move(s * (W - .02), 0, lerp(F - .1, B + .1, i / 6)).lathe([[.045, 0], [.045, .05], [.026, .09], [.036, .2], [.030, .3], [.045, Y - .17]], 9).pop();
    // the way back for the balls, sloping down along the right side, and the rack at its end
    g.mat(L.PLANK, 0x8a5a34); const q = (a, b, y0, y1, z0, z1) => g.quad([a, y0, z0], [b, y0, z0], [b, y1, z1], [a, y1, z1]); q(W + .09, W + .27, tray, tray + .17, F - .1, B + .3); g.mat(L.TIMBER, WOOD, 200); g.beam([W + .28, tray + .05, F - .1], [W + .28, tray + .22, B + .3], .02, .10); g.beam([W + .08, tray + .05, F - .1], [W + .08, tray + .22, B + .3], .02, .10); for (let i = 1; i < 6; i++) g.box(W + .10, 0, lerp(F, B, i / 6) - .02, W + .26, tray + .15 * i / 6, lerp(F, B, i / 6) + .02);
    g.mat(L.PLANK, 0x8a5a34).box(W + .07, tray - .04, F - .12, W + .29, tray, F + .52); g.mat(L.TIMBER, WOOD, 200).box(W + .06, tray - .05, F + .50, W + .30, tray + .09, F + .53).box(W + .27, tray - .05, F - .12, W + .30, tray + .09, F + .5).box(W + .05, tray - .05, F + .05, W + .08, tray + .09, F + .5); for (const z of [F - .05, F + .46]) for (const e of [.09, .27]) g.rod([W + e, 0, z], [W + e, tray - .04, z], .02, .02, 6);
    // the post with a ball on its head, and the lever that sets the pins up again
    g.mat(L.TIMBER, 0x4a2614, 220).box(W + .055, 0, F - .13, W + .19, .98, F - .01); g.push().move(W + .13, .98, F - .07).lathe([[.075, 0], [.08, .03], [.045, .05], [.04, .07], [.085, .11], [.095, .16], [.07, .22], [0, .25]], 14).pop();
    // the hood over the pins, open in front, with their values over them; behind it a leather curtain and the pit
    const z0 = B + .02, z1 = B - .55; g.mat(L.TIMBER, WOOD, 210).box(-W - .09, Y - .17, z1, -W, hinge + .24, z0 + .1).box(W, Y - .17, z1, W + .09, hinge + .24, z0 + .1).box(-W, hinge + .02, z0 - .02, W, hinge + .24, z0 + .06).box(-W - .11, hinge + .24, z1, W + .11, hinge + .27, z0 + .12); g.mat(L.CLOTH, 0x2a1c14).quad([-W, Y - .15, z1 + .03], [W, Y - .15, z1 + .03], [W, hinge + .24, z1 + .03], [-W, hinge + .24, z1 + .03]); g.mat(L.PAINT, 0x14100c).quad([-W, Y - .13, z0], [W, Y - .13, z0], [W, Y - .13, z1], [-W, Y - .13, z1]);
    [5, 4, 3, 4, 5].forEach((v, i) => sign(P, g, String(v), pins[i] - .06, hinge + .055, .12, .16, z0 + .066, { bg: '#f2ead4', fg: '#1c1814', key: 'pin' }));
    g.pop(); sign(P, g, String(n + 1), x - .22, 2.02, .44, .44, D + .13, { bg: '#f4eedc', fg: '#1c1814', border: '#1c1814', key: 'alley' }); for (const z of [-3.4, -7.4, B + .9]) drop(P, g, x, 2.3, z, 3.45, z < -10 ? 5 : 3);
  });
  sign(P, g, 'HIGH SCORE OF THE WEEK\nWINS A BOX OF CIGARS', l / 2 - 2.1, 2.52, 4.2, .56, D + .13, { bg: '#f4eedc', fg: '#6c2418', border: '#6c2418', lines: 2, px: 40 });
  // slates for the scores on the left wall, a bench along the right
  g.push().move(.12, 0, 0).rotY(PI / 2); for (const z of [2.6, 3.6, 4.6]) { g.mat(L.TIMBER, 0x5a3c28).box(z - .36, 1.25, 0, z + .36, 2.05, .03); g.mat(L.PAINT, 0x23262a).box(z - .31, 1.3, .03, z + .31, 2.0, .035); g.mat(L.PAINT, 0xe8e4d8); for (let i = 0; i < 5; i++) g.box(z - .26, 1.86 - i * .12, .036, z - .26 + .1 + .1 * ((i * 7 + z * 10) % 4), 1.875 - i * .12, .037); } g.pop();
}

/** The photographer's: a night sky, a wooden moon to sit in, a camera on its legs, and pictures of other people. */
function photos(P, g, l, D) {
  const { z: Z, y: Y, R, r: Q, dx, dy } = MOON, r = P.r, cx = l * .5, x1 = l * .36; for (let i = 0; i < 24; i++) r();
  counter(g, .5, x1); for (const [x, w, h] of [[.8, .2, .26], [1.12, .16, .22], [1.5, .26, .2], [1.98, .18, .24]]) g.at(x, 1.02, -1.42, .2 - x * .15, g => { g.push().rotX(-.24); g.mat(L.GOLD, 0xc8a050).box(-w / 2, 0, 0, w / 2, h, .015); g.mat(L.PAINT, 0xd8cdb4).box(-w / 2 + .02, .02, .015, w / 2 - .02, h - .02, .017); g.mat(L.PAINT, 0x6a5a48).push().move(0, h * .5, .017).scale(.8, 1.15, 1).rotX(PI / 2).lathe([[h * .26, 0], [0, .002]], 14).pop(); g.pop(); });
  g.mat(L.CLOTH, 0x2c3d66, 60).quad([.3, .02, Z - .9], [l - .3, .02, Z - .9], [l - .3, 3.05, Z - .9], [.3, 3.05, Z - .9]); g.mat(L.TIMBER, 0x5a3c28).box(.2, 3.05, Z - .95, l - .2, 3.13, Z - .87); g.mat(L.CLOTH, 0x9aa8c4, 60); for (const [x, y, w] of [[.18, .5, 1.2], [.42, .32, 1.6], [.68, .55, 1.4], [.86, .36, 1.1]]) for (const [a, b, s] of [[0, 0, 1], [-.5, .06, .7], [.5, .04, .75], [-.2, .2, .7], [.25, .22, .6]]) g.push().move(l * x + a * w * .8, y + b, Z - .89 + s * .008).scale(w * .5 * s, .26 * s, .01).sphere(0, 0, 0, 1, 14, 8).pop();
  g.mat(L.PAINT, 0xf0dca0, 200); for (let i = 0; i < 22; i++) { const x = .5 + (i * .618 % 1) * (l - 1), y = 1.35 + (i * .381 % 1) * 1.55, s = .03 + .03 * (i * .27 % 1), z = Z - .87; star(g, x, y, z, s); }
  // the crescent: what the smaller circle leaves of the larger
  const d = Math.hypot(dx, dy), u = Math.atan2(dy, dx), a = (d * d + R * R - Q * Q) / (2 * d), t0 = Math.acos(a / R), t1 = Math.acos((a - d) / Q), K = 40, T = .05, out = (i) => { const w = u + lerp(t0, TAU - t0, i / K); return [cx + Math.cos(w) * R, Y + Math.sin(w) * R]; }, inn = (i) => { const w = u + lerp(t1, TAU - t1, i / K); return [cx + dx + Math.cos(w) * Q, Y + dy + Math.sin(w) * Q]; };
  for (let i = 0; i < K; i++) { const A = out(i), B = out(i + 1), C = inn(i + 1), E = inn(i); g.mat(L.PAINT, 0xf4e8bc, 190).quad([...A, Z], [...B, Z], [...C, Z], [...E, Z]); g.mat(L.PAINT, 0xc8a860).quad([...B, Z - T], [...A, Z - T], [...E, Z - T], [...C, Z - T]); g.quad([...B, Z], [...A, Z], [...A, Z - T], [...B, Z - T]); g.quad([...E, Z], [...C, Z], [...C, Z - T], [...E, Z - T]); }
  { const e = cx - .60, y = Y + .10; g.mat(L.PAINT, 0x3a2c20); g.push().move(e, y + .12, Z + .004).scale(.085, .035, .004).sphere(0, 0, 0, 1, 12, 6).pop(); g.beam([e - .13, y + .20, Z + .006], [e + .12, y + .24, Z + .006], .006, .024, [0, 1, 0], false); g.beam([e - .02, y - .36, Z + .006], [e + .12, y - .43, Z + .006], .006, .02, [0, 1, 0], false); g.beam([e + .12, y - .43, Z + .006], [e + .20, y - .38, Z + .006], .006, .02, [0, 1, 0], false); g.mat(L.PAINT, 0xe8a890).push().move(e - .08, y - .14, Z + .004).scale(.10, .08, .004).sphere(0, 0, 0, 1, 12, 6).pop(); g.mat(L.PAINT, 0xffffff).push().move(e + .02, y + .125, Z + .007).scale(.018, .014, .004).sphere(0, 0, 0, 1, 8, 5).pop(); }
  g.mat(L.PLANK, 0x6a5a48).box(cx + dx - .5, .96, Z - .42, cx + dx + .5, Y + dy - Q, Z - T).box(cx + dx - .46, 0, Z - .38, cx + dx - .40, .96, Z - .1).box(cx + dx + .40, 0, Z - .38, cx + dx + .46, .96, Z - .1); g.box(cx - .9, 0, Z - .3, cx - .84, 1.0, Z - T); g.mat(L.PLANK, 0x8a6a4a).box(cx + dx + .62, .0, Z + .2, cx + dx + 1.02, .24, Z + .55).box(cx + dx + .62, .24, Z - .1, cx + dx + 1.02, .48, Z + .22);
  g.mat(L.CLOTH, 0x7a3030).quad([.4, .015, Z - .8], [.4, .015, Z + 1.3], [l - .4, .015, Z + 1.3], [l - .4, .015, Z - .8]);
  // the camera, with its cloth thrown back
  const c = -3.15, w = cx + .05; g.mat(L.TIMBER, 0x5a3c28); for (const q of [.5, 2.6, 4.7]) g.beam([w, 1.24, c], [w + Math.cos(q) * .42, 0, c + Math.sin(q) * .42], .035); g.mat(L.PLANK, 0x7a4a2c, 210).box(w - .19, 1.24, c - .03, w + .19, 1.62, c + .06).box(w - .15, 1.27, c - .36, w + .15, 1.58, c - .30).box(w - .17, 1.21, c - .38, w + .17, 1.24, c + .1); g.mat(L.CLOTH, 0x2a1c18, 60).box(w - .13, 1.29, c - .30, w + .13, 1.56, c - .03); g.mat(L.STEEL, 0xc8a860, 230).push().move(w, 1.42, c - .36).rotX(-PI / 2).lathe([[.075, 0], [.075, .09], [.06, .09], [.05, .03]], 16).pop(); g.mat(L.CLOTH, 0x1c1a1e).box(w - .22, 1.60, c - .22, w + .22, 1.645, c + .10).box(w - .22, 1.18, c + .062, w + .22, 1.63, c + .10).box(w - .225, 1.12, c - .16, w - .195, 1.63, c + .10).box(w + .195, 1.16, c - .16, w + .225, 1.63, c + .10);
  // samples along the walls
  for (const [m, s] of [[.12, 1], [l - .12, -1]]) { g.push().move(m, 0, 0).rotY(s * PI / 2); for (let i = 0; i < 9; i++) { const x = s * (1.75 + (i % 5) * .62) , y = 1.3 + Math.floor(i / 5) * .52, W = .34 + .06 * (i % 3), H = .30 + .05 * (i % 2); g.mat(i % 2 ? L.GOLD : L.TIMBER, i % 2 ? 0xc8a050 : 0x4a3020).box(x - W / 2, y, 0, x + W / 2, y + H, .03); g.mat(L.PAINT, 0xe0d6bc).box(x - W / 2 + .03, y + .03, .03, x + W / 2 - .03, y + H - .03, .032); g.mat(L.PAINT, 0x7a6a54).push().move(x, y + H * .46, .032).scale(.9, 1.15, 1).rotX(PI / 2).lathe([[H * .24, 0], [0, .002]], 14).pop(); } g.pop(); }
  drop(P, g, cx - 1.5, 2.7, -4.6, 3.5, 6); drop(P, g, cx + 1.5, 2.7, -4.6, 3.5, 6);
}

function lunch(P, g, l, D) {
  const r = P.r; counter(g, .5, l - .5); const S = chairs(l, D);
  for (let i = 0; i < 4; i++) { const x = lerp(1, l - 1, (i + .5) / 4), z = lerp(-3, D + 1.4, i % 2 ? .7 : .25); g.mat(L.CLOTH, 0xf4f0e6).push().move(x, .74, z).lathe([[.52, -.22], [.5, 0], [0, .005]], 16).pop(); g.mat(L.TIMBER, 0x6a4a34).rod([x, 0, z], [x, .72, z], .05, .05, 7); for (const [u, v] of [[.28, .1], [-.1, .3], [-.3, -.12], [.12, -.28]]) { g.mat(L.PAINT, 0xf6f2ea, 220).push().move(x + u, .745, z + v).lathe([[.06, 0], [.105, .016], [.10, .018], [.055, .006], [0, .006]], 14).pop(); g.mat(L.CLOTH, 0xc08a4a).push().move(x + u, .752, z + v).scale(1.3, .55, .8).sphere(0, .02, 0, .045, 8, 6).pop(); } g.mat(L.PAINT, 0x3a5a3a, 240).push().move(x, .745, z).lathe([[.032, 0], [.032, .13], [.012, .18], [.013, .22]], 9).pop(); }
  for (const [X, Z, a] of S) { g.mat(L.RATTAN, 0xc89a60).cbox(X, .42, Z, .36, .04, .36); g.mat(L.TIMBER, 0x8a5a34); for (const u of [-.15, .15]) for (const v of [-.15, .15]) g.rod([X + u, 0, Z + v], [X + u, .42, Z + v], .016, .016, 5); g.push().move(X, .45, Z).rotY(-a + PI / 2); g.beam([-.16, 0, .17], [-.16, .45, .2], .03); g.beam([.16, 0, .17], [.16, .45, .2], .03); g.beam([-.16, .42, .2], [.16, .42, .2], .03, .08); g.pop(); }
  shelf(g, l, 1.5, D + .4, Math.round(l * 5), (x, y, z) => { g.mat(L.PAINT, r.pick([0x3a5a3a, 0x6a3a20, 0xd8c8a0]), 240).push().move(x, y, z).lathe([[.04, 0], [.04, .16], [.015, .22], [.017, .28]], 8).pop(); });
}

/** The shooting gallery: a steel wall, two endless chains of ducks, clay pipes on a shelf, and three bull's-eyes with bells behind them. */
function gallery(P, g, l, D) {
  const { rows, pipes, eyes, hood, line } = GALLERY, z = D + line, x0 = hood, x1 = l - hood; counter(g, .5, l - .5);
  g.mat(L.STEEL, 0x5a5852).quad([.3, 0, D + .4], [l - .3, 0, D + .4], [l - .3, 3.05, D + .4], [.3, 3.05, D + .4]); g.mat(L.STEEL, 0x3c3a36); for (let i = 0; i <= 5; i++) g.box(lerp(.3, l - .3, i / 5) - .03, 0, D + .4, lerp(.3, l - .3, i / 5) + .03, 3.05, D + .42);
  // painted waves hide the chains, and whatever has just been hit
  const wave = (y, c, dz) => { const n = 56; for (let i = 0; i < n; i++) { const a = lerp(x0, x1, i / n), b = lerp(x0, x1, (i + 1) / n), h = (k) => y - .035 + .055 * Math.abs(Math.sin(k / n * PI * 9)); g.mat(L.PAINT, c).quad([a, y - .24, z + dz], [b, y - .24, z + dz], [b, h(i + 1), z + dz], [a, h(i), z + dz]); } };
  for (const y of rows) { wave(y, 0x2f6a86, .11); wave(y - .07, 0x5a9ab0, .13); g.mat(L.STEEL, 0x2f2c28).box(x0, y - .06, z - .02, x1, y - .035, z + .02); }
  g.mat(L.PLANK, 0x8c3a2c).box(x0, pipes - .30, z - .10, x1, pipes, z + .10);
  for (const s of [0, 1]) { const a = s ? x1 : .3, b = s ? l - .3 : x0; g.mat(L.VGROOVE, 0x24483e).box(a, .5, z - .45, b, 2.5, z + .22, 'k'); [[.24, 0xe8c25a], [.19, 0x24483e], [.13, 0xf0e8d4], [.06, 0xa8322a]].forEach(([r, c], i) => g.mat(L.PAINT, c).push().move((a + b) / 2, 1.75, z + .232 + i * .012).rotX(PI / 2).lathe([[r, -.012], [r, 0], [0, .001]], 24).pop()); }
  g.mat(L.VGROOVE, 0x7a2820).box(.3, 2.42 - .06, z - .02, l - .3, 2.42, z + .02); for (const [u, y] of eyes) { g.mat(L.STEEL, 0x2f2c28).rod([l * u, y + .30, z - .1], [l * u, y + .42, z - .1], .014, .014, 6); g.mat(L.STEEL, 0xb89a50, 230).push().move(l * u, y + .02, z - .24).rotX(PI / 2).lathe([[.14, 0], [.12, .05], [.04, .08], [0, .085]], 14).pop(); } g.mat(L.TIMBER, 0x5a3a26).box(.3, 3.12, z - .13, l - .3, 3.18, z - .07);
  // lamps behind a board, so that they light the targets and not the eyes of the marksmen
  g.mat(L.VGROOVE, 0x7a2820).box(.3, 3.0, z + 1.35, l - .3, 3.32, z + 1.38); for (let i = 0, m = Math.max(3, Math.round(l / 2.2)); i < m; i++) { const x = lerp(1.1, l - 1.1, i / (m - 1)); P.fit.bulbs.add(...g.world([x, 3.06, z + 1.25]), [1, .74, .42], 1.1, 0); P.fit.bulbs.lamps.push([...g.world([x, 2.55, z + .95]), 1, .76, .46, 4.5]); }
  // a spare rifle on the counter, more in the rack, and boxes of cartridges
  for (const [x, y, a] of [[l * .40, 1.045, 0]]) { g.mat(L.TIMBER, 0x6a3c22).beam([x, y, -1.05], [x + .03, y - .005, -1.36], .035, .06); g.mat(L.STEEL, 0x2f3136, 220).beam([x + .03, y, -1.36], [x + .05, y, -1.56], .035, .05); g.rod([x + .05, y, -1.56], [x + .1, y, -2.1], .010, .010, 8); }
  g.mat(L.PAINT, 0xb03a2a); for (let i = 0; i < 5; i++) g.mat(L.PAINT, i % 2 ? 0xe8d8a0 : 0xb03a2a).box(l * .475 + (i % 3) * .085, 1.02 + Math.floor(i / 3) * .035, -1.66, l * .475 + (i % 3) * .085 + .075, 1.052 + Math.floor(i / 3) * .035, -1.60);
  g.push().move(.12, 0, 0).rotY(PI / 2); g.mat(L.TIMBER, 0x4a3020).box(1.9, 1.1, 0, 3.4, 1.16, .1).box(1.9, 1.75, 0, 3.4, 1.81, .08); for (let i = 0; i < 6; i++) { const x = 2.02 + i * .25; g.mat(L.TIMBER, 0x6a3c22).beam([x, .92, .07], [x, 1.22, .07], .035, .07, [0, 0, 1]); g.mat(L.STEEL, 0x2f3136, 220).rod([x, 1.22, .07], [x, 1.94, .06], .012, .010, 7); } g.pop();
  sign(P, g, 'TEST YOUR AIM', l * .5 - 1.3, 3.36, 2.6, .36, z + 1.40, { bg: '#f2e6c8', fg: '#7a2018', border: '#7a2018', px: 48 });
}
