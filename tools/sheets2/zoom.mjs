// node zoom.mjs out.png dir half page:row:col[:half] …  – enlarge cells of a contact page (several in one picture)
import fs from 'node:fs'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const [,, out, dir, half, ...cells] = process.argv, O = JSON.parse(fs.readFileSync(dir + '/order.json')), files = [];
cells.forEach((c, i) => { const [p, r, k, h] = c.split(':').map(Number), [s, x, y] = O[p * 121 + (r - 1) * 11 + k - 1], q = h || +half; const f = `${dir}/zz${i}.jpg`; execFileSync('sh', [fileURLToPath(new URL('crop1.sh', import.meta.url)), String(Math.round(x)), String(Math.round(y)), String(q), f, s.replace(/[NSIL]$/, '')]); files.push(f); console.log(c, s, x, y); });
execFileSync('node', [fileURLToPath(new URL('../montage.mjs', import.meta.url)), out, String(Math.min(4, cells.length)), '460', ...files]);
