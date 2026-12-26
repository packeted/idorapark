// Crop the park block out of Sanborn sheet 293 and lift its tone, for the map panel.   node mapsheet.mjs in.bmp out.png scale
import { readBMP, writePNG } from './img.mjs';
const [,, inp, out, sc = '.7'] = process.argv, k = +sc, im = readBMP(inp), X0 = 340, Y0 = 88, w = Math.round(2905 * k), h = Math.round(3042 * k), rgb = Buffer.alloc(w * h * 3), hist = [0, 1, 2].map(() => new Uint32Array(256));
for (let i = 0; i < im.rgb.length; i += 3 * 7) for (let c = 0; c < 3; c++) hist[c][im.rgb[i + c]]++;
const med = hist.map(q => { let s = 0, t = q.reduce((a, b) => a + b, 0) * .62; for (let i = 0; i < 256; i++) if ((s += q[i]) > t) return i; }), to = [241, 236, 224]; console.log('paper', med);
const lut = [0, 1, 2].map(c => Uint8Array.from({ length: 256 }, (_, v) => { const t = Math.max(0, (v - 14) / (med[c] - 14)); return Math.min(255, Math.round(to[c] * (t < 1 ? Math.pow(t, 1.12) : 1 + (t - 1) * .5))); }));
const r = Math.ceil(.5 / k * 2), n = Math.max(1, Math.round(1 / k));
for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const fx = X0 + (x + .5) / k - .5, fy = Y0 + (y + .5) / k - .5, s = [0, 0, 0]; let W = 0; for (let j = Math.floor(fy - .4); j <= Math.floor(fy + 1.4); j++) for (let i = Math.floor(fx - .4); i <= Math.floor(fx + 1.4); i++) { const px = Math.min(im.w - 1, Math.max(0, i)), py = Math.min(im.h - 1, Math.max(0, j)), a = Math.max(0, 1.1 - Math.abs(i - fx)) * Math.max(0, 1.1 - Math.abs(j - fy)), o = (py * im.w + px) * 3; W += a; for (let c = 0; c < 3; c++) s[c] += im.rgb[o + c] * a; } for (let c = 0; c < 3; c++) rgb[(y * w + x) * 3 + c] = lut[c][Math.round(s[c] / W)]; }
writePNG(out, { w, h, rgb }); console.log(w + 'x' + h);
