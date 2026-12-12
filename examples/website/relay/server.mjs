// Optional single-site inbox for an extracted Relay website. No npm modules required.
import { createServer } from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { mkdirSync, readFileSync, realpathSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { plans, routes } from './catalogue.mjs';

const root = dirname(fileURLToPath(import.meta.url));
const folder = resolve(process.env.RELAY_DATA || join(homedir(), '.relay-requests'));
const choices = {
  plan: ['Not sure yet', ...plans.map((p) => p.name), 'Custom'],
  route: ['other', ...routes.map((r) => r.id)],
  billing: ['Undecided', 'Monthly', 'Yearly'],
  topic: ['Product walkthrough', 'Plan estimate', 'Integration', 'Support']
};
const formats = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml',
  '.png': 'image/png'
};
function openStore(directory) {
  mkdirSync(directory, { recursive: true, mode: 0o700 });
  const db = new DatabaseSync(join(directory, 'inbox.sqlite'));
  db.exec(`PRAGMA busy_timeout=5000;
 CREATE TABLE IF NOT EXISTS requests (
 id INTEGER PRIMARY KEY AUTOINCREMENT, token TEXT UNIQUE NOT NULL, created TEXT NOT NULL, brief TEXT NOT NULL, closed INTEGER NOT NULL DEFAULT 0
 )`);
  return db;
}
function validate(data) {
  if (!data || typeof data !== 'object') return;
  if (typeof data.key !== 'string' || !/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/.test(data.key)) return;
  const record = {};
  for (const [key, values] of Object.entries(choices)) {
    if (!values.includes(data[key])) return;
    record[key] = data[key];
  }
  for (const [name, max] of Object.entries({
    name: 80,
    email: 180,
    company: 110,
    capacity: 150,
    availability: 100,
    details: 1200
  })) {
    const value = data[name] ?? '';
    if (typeof value !== 'string' || value.length > max || (name !== 'details' && /[\n\r]/.test(value))) return;
    record[name] = value.trim();
  }
  if (record.name && record.company && record.details && /^[^\s@]+@[^\s@]+$/.test(record.email))
    return JSON.stringify(record);
}
async function receive(req, res, db) {
  const send = (code) => {
    res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify({ received: code === 200 }));
  };
  if (req.method !== 'POST') return send(405);
  if (req.headers['content-type']?.split(';')[0] !== 'application/json') return send(415);
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 8192) return send(413);
    chunks.push(chunk);
  }
  let data;
  try {
    data = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    return send(400);
  }
  const brief = validate(data);
  if (!brief) return send(422);
  // Retrying an interrupted request with the same key must not create a duplicate.
  db.prepare('INSERT INTO requests(token,created,brief) VALUES(?,?,?) ON CONFLICT(token) DO NOTHING').run(
    data.key,
    new Date().toISOString(),
    brief
  );
  return send(db.prepare('SELECT brief FROM requests WHERE token=?').get(data.key).brief === brief ? 200 : 409);
}
export function createRelay(directory = folder) {
  const db = openStore(directory);
  const base = realpathSync(root);
  let remaining = 30,
    until = 0;
  const server = createServer(async (req, res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    try {
      const path = new URL(req.url, 'http://localhost').pathname;
      if (path === '/requests') {
        if (Date.now() >= until) {
          remaining = 30;
          until = Date.now() + 60000;
        }
        if (--remaining < 0) {
          res.writeHead(429, { 'Retry-After': '60' });
          return res.end();
        }
        return await receive(req, res, db);
      }
      const file = path.endsWith('/') ? path + 'index.html' : path;
      const mime = formats[extname(file)];
      if (mime && ['GET', 'HEAD'].includes(req.method) && /^\/(?:[\w-]+\/)*[\w.-]+$/.test(file)) {
        const target = realpathSync(join(base, file.slice(1)));
        if (target.startsWith(base + sep)) {
          let content = readFileSync(target);
          if (file === '/demo/index.html') {
            content = content.toString('utf8').replace('data-email=', 'data-online="true" data-email=');
            res.setHeader('Cache-Control', 'no-store');
          }
          res.writeHead(200, { 'Content-Type': mime });
          return res.end(content);
        }
      }
      res.writeHead(404);
      res.end();
    } catch (error) {
      if (!res.headersSent) res.writeHead(error.code === 'ENOENT' ? 404 : 500);
      res.end();
    }
  });
  server.on('close', () => db.close());
  return server;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [command = 'serve', id] = process.argv.slice(2);
  if (command === 'serve') {
    const port = Number(process.env.PORT || 8080);
    createRelay().listen(port, '127.0.0.1', () => console.log('Relay listening at http://127.0.0.1:' + port + '/'));
  } else {
    const db = openStore(folder);
    if (command === 'list') {
      const rows = db.prepare('SELECT id,created,brief,closed FROM requests ORDER BY closed,id DESC').all();
      console.log(
        JSON.stringify(
          rows.map(({ id, created, brief, closed }) => ({
            id,
            created,
            status: closed ? 'closed' : 'open',
            ...JSON.parse(brief)
          })),
          null,
          2
        )
      );
    } else if (command === 'close' && /^\d+$/.test(id)) {
      console.log(
        'Closed ' +
          db.prepare('UPDATE requests SET closed=1 WHERE id=? AND closed=0').run(Number(id)).changes +
          ' request(s).'
      );
    } else if (command === 'remove' && /^\d+$/.test(id)) {
      console.log('Removed ' + db.prepare('DELETE FROM requests WHERE id=?').run(Number(id)).changes + ' request.');
    } else {
      console.error('Usage: node server.mjs [serve | list | close ID | remove ID]');
      process.exitCode = 1;
    }
    db.close();
  }
}
