// The REST API. Needs Node.js 22.13 or newer and no packages. Run: node server.js
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { check, stats } from './defects.js';

const FILES = {
  '/defect-tracker/': ['index.html', 'text/html'], '/defect-tracker/app.js': ['app.js', 'text/javascript'], '/defect-tracker/defects.js': ['defects.js', 'text/javascript'],
  '/shared/page.css': ['../shared/page.css', 'text/css'], '/shared/page.js': ['../shared/page.js', 'text/javascript'],
};

export function createApp(file = ':memory:') {
  const db = new DatabaseSync(file);
  db.exec(`CREATE TABLE IF NOT EXISTS defects (
    id INTEGER PRIMARY KEY, part TEXT NOT NULL, type TEXT NOT NULL, severity TEXT NOT NULL,
    quantity INTEGER NOT NULL, date TEXT NOT NULL, note TEXT NOT NULL)`);
  const all = () => db.prepare('SELECT * FROM defects ORDER BY date DESC, id DESC').all();

  async function body(req) {
    if (!req.headers['content-type']?.startsWith('application/json')) throw Object.assign(new Error('Send JSON.'), { status: 415 });
    let text = '';
    for await (const chunk of req) if ((text += chunk).length > 10000) throw Object.assign(new Error('Too long.'), { status: 413 });
    try { return JSON.parse(text); } catch { throw Object.assign(new Error('This is not valid JSON.'), { status: 400 }); }
  }

  async function answer(req, url) {
    const [, id] = url.pathname.match(/^\/api\/defects\/(\d+)$/) ?? [];
    if (id) {
      if (req.method !== 'DELETE') return [405, { error: 'Only DELETE works here.' }];
      return db.prepare('DELETE FROM defects WHERE id = ?').run(Number(id)).changes ? [204] : [404, { error: 'There is no such defect.' }];
    }
    if (url.pathname === '/api/stats') return [200, stats(all())];
    if (url.pathname !== '/api/defects') return [404, { error: 'There is nothing at this address.' }];
    if (req.method === 'GET') {
      const filters = ['part', 'type', 'severity'].filter(key => url.searchParams.has(key));
      return [200, all().filter(d => filters.every(key => d[key] === url.searchParams.get(key)))];
    }
    if (req.method !== 'POST') return [405, { error: 'Use GET or POST.' }];
    const { defect: d, error } = check(await body(req));
    if (error) return [400, { error }];
    const { lastInsertRowid } = db.prepare('INSERT INTO defects (part, type, severity, quantity, date, note) VALUES (?, ?, ?, ?, ?, ?)')
      .run(d.part, d.type, d.severity, d.quantity, d.date, d.note);
    return [201, { id: Number(lastInsertRowid), ...d }];
  }

  return createServer(async (req, res) => {
    const url = new URL(req.url, 'http://localhost');
    try {
      if (url.pathname === '/') return res.writeHead(302, { location: '/defect-tracker/' }).end();
      if (FILES[url.pathname]) {
        const [path, type] = FILES[url.pathname];
        let text = await readFile(new URL(path, import.meta.url), 'utf8');
        if (path === 'index.html') text = text.replace('name="store" content="browser"', 'name="store" content="server"');
        return res.writeHead(200, { 'content-type': `${type}; charset=utf-8` }).end(text);
      }
      const [status, data] = await answer(req, url);
      res.writeHead(status, { 'content-type': 'application/json' }).end(data && JSON.stringify(data));
    } catch (e) {
      if (!e.status) console.error(e);
      res.writeHead(e.status ?? 500, { 'content-type': 'application/json' }).end(JSON.stringify({ error: e.status ? e.message : 'Something went wrong on the server.' }));
    }
  }).on('close', () => db.close());
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number(process.env.PORT ?? 3000);
  createApp(fileURLToPath(new URL('./defects.db', import.meta.url))).listen(port, '127.0.0.1', () => console.log(`Open http://localhost:${port}`));
}
