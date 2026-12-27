// Static server for local viewing:  node idora-park/tools/serve.mjs [port]   ->  http://localhost:8123/
// Serves public/idora-park/ and, for what isn't there, the workbench (dev.html).
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const roots = ['../../public/idora-park', '../workbench'].map(p => fileURLToPath(new URL(p, import.meta.url))), port = +(process.argv[2] || 8123);
const type = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.json':'application/json', '.css':'text/css', '.jpg':'image/jpeg', '.png':'image/png', '.svg':'image/svg+xml', '.m4a':'audio/mp4' };
http.createServer((q, r) => {
  let p = path.normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (p.endsWith('/')) p += 'index.html';
  const f = roots.map(root => path.join(root, p)).find((f, i) => f.startsWith(roots[i] + path.sep) && fs.existsSync(f)); if (!f) { r.writeHead(404).end('not found'); return; }
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404).end('not found'); return; } r.writeHead(200, { 'content-type': type[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }); r.end(d); });
}).listen(port, '127.0.0.1', () => console.log(`Idora Park at http://localhost:${port}/`));
