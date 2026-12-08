// THE BENCH · a workbench for the line's real doors, on this Mac only (127.0.0.1). Not the app, and never shipped.
// It serves one plain page and the trade office's own handler (api/line.mjs). The office builds and rehearses;
// the wallet in the browser signs and sends. No key is read here but the RPC's, from .env, and it is never printed.
//   node test/line-bench/server.mjs      then open http://localhost:8787
import http from 'node:http';
import fs from 'node:fs';
for (const l of fs.readFileSync(new URL('../../.env', import.meta.url), 'utf8').split('\n')) { const i = l.indexOf('='); if (i > 0 && /^[A-Z0-9_]+$/.test(l.slice(0, i)) && !process.env[l.slice(0, i)]) process.env[l.slice(0, i)] = l.slice(i + 1).trim().replace(/^["']|["']$/g, ''); }
const { default: line } = await import('../../api/line.mjs');
const PORT = Number(process.env.BENCH_PORT) || 8787;
http.createServer((req, res) => {
  const u = new URL(req.url, 'http://bench');
  if (u.pathname === '/api/line') return Promise.resolve(line(req, res)).catch((e) => { res.statusCode = 500; res.end(JSON.stringify({ error: 'the office fell over', said: String(e && e.message).slice(0, 200) })); });
  if (u.pathname === '/' || u.pathname === '/index.html') { res.setHeader('content-type', 'text/html; charset=utf-8'); res.setHeader('cache-control', 'no-store'); return res.end(fs.readFileSync(new URL('./bench.html', import.meta.url))); }
  res.statusCode = 404; res.end('no such page');
}).listen(PORT, '127.0.0.1', () => console.log('the bench is at http://localhost:' + PORT));
