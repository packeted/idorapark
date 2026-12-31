// The still that stands behind the title until the park is built: node tools/cover.mjs  ->  site/cover/*.webp
// It is the very first view of the title, taken from the page itself, so that the world can fade in over it without a jump.
// Take it again when the middle of the park, the sky or the title's camera changes. `check.mjs cover` tells when it no longer fits.
import { spawn } from 'node:child_process'; import net from 'node:net'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), out = path.join(here, '../site/cover'), port = await new Promise(r => { const s = net.createServer().listen(0, '127.0.0.1', () => { const { port } = s.address(); s.close(() => r(port)); }); });
/* Wide: wider than most screens, which then trim the sides. Tall: for a phone held upright, where the title's camera sees more. [width, height, dots to a pixel, how finely it is kept] */
const SHAPES = { wide: [2100, 900, 1, 64], tall: [672, 840, 1.5, 60] }, only = process.argv.slice(2);
/* Nothing but the picture, and nobody moves while it is taken. */
const still = "idora.player.calm = true; idora.app.world = () => {}; const s = document.createElement('style'); s.textContent = 'body > *:not(#world) { visibility: hidden !important } #world { opacity: 1 !important; transition: none !important }'; document.head.append(s); 1";
fs.mkdirSync(out, { recursive: true }); const server = spawn(process.execPath, [path.join(here, 'serve.mjs'), port], { stdio: 'ignore' }); await new Promise(r => setTimeout(r, 500));
try {
  for (const [name, [w, h, dots, fine]] of Object.entries(SHAPES)) {
    if (only.length && !only.includes(name)) continue; const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'idora-')), f = path.join(out, name + '.webp');
    try {
      const said = await new Promise(done => { let s = ''; const p = spawn(process.execPath, [path.join(here, 'shot.mjs'), dir, `http://localhost:${port}/index.html?q=best`, dir, '-', w, h].map(String), { env: { ...process.env, DOTS: dots } }); for (const o of [p.stdout, p.stderr]) o.on('data', d => s += d); p.on('close', () => done(s)); p.stdin.end(JSON.stringify([{ eval: still, wait: 900 }, { shot: name, webp: fine }])); });
      if (!/^ready/.test(said) || /EVAL|EXCEPTION/.test(said)) throw new Error('The park did not open, so the old still stays.\n' + said);
      fs.copyFileSync(path.join(dir, name + '.webp'), f);
    } finally { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); }
    console.log(`${name}: ${w * dots} by ${h * dots}, ${(fs.statSync(f).size / 1e3).toFixed(0)} KB`);
  }
} finally { server.kill(); }
