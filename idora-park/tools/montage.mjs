// node montage.mjs out.png cols w in1.jpg in2.jpg ...   (contact sheet for looking at several shots at once)
import { execFileSync } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { readBMP, writePNG } from './img.mjs';
const [,, out, cols, w, ...files] = process.argv; const C = +cols, W = +w, t = fs.mkdtempSync(path.join(process.env.TMPDIR || os.tmpdir(), 'mont'));
const ims = files.map((f, i) => { const b = `${t}/${i}.bmp`; execFileSync('sips', ['--resampleWidth', W, '-s', 'format', 'bmp', f, '--out', b], { stdio: 'ignore' }); return readBMP(b); });
const H = Math.max(...ims.map(i => i.h)), R = Math.ceil(ims.length / C), o = Buffer.alloc(C * W * R * H * 3, 20);
ims.forEach((m, i) => { const X = (i % C) * W, Y = Math.floor(i / C) * H; for (let y = 0; y < m.h; y++) for (let x = 0; x < W && x < m.w; x++) { const s = (y * m.w + x) * 3, k = ((Y + y) * C * W + X + x) * 3; o[k] = m.rgb[s]; o[k + 1] = m.rgb[s + 1]; o[k + 2] = m.rgb[s + 2]; } });
writePNG(out, { w: C * W, h: R * H, rgb: o }); fs.rmSync(t, { recursive: true });
