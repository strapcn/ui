// Optional single-site inbox for an extracted Mira portfolio. No npm modules required.
import { createServer } from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { mkdirSync, readFileSync, realpathSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { services } from './profile.mjs';

const root = dirname(fileURLToPath(import.meta.url));
const folder = resolve(process.env.MIRA_DATA || join(homedir(), '.mira-inbox'));
const roles = new Set([...services.map((service) => service.role), 'A full-time designer']);
const formats = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.pdf': 'application/pdf'
};
function openStore(directory) {
  mkdirSync(directory, { recursive: true, mode: 0o700 });
  const db = new DatabaseSync(join(directory, 'inbox.sqlite'));
  db.exec(`PRAGMA busy_timeout=5000;
 CREATE TABLE IF NOT EXISTS enquiries (
 id INTEGER PRIMARY KEY AUTOINCREMENT, token TEXT UNIQUE NOT NULL, created TEXT NOT NULL, brief TEXT NOT NULL
 )`);
  return db;
}
function validate(data) {
  if (!data || typeof data !== 'object' || !roles.has(data.role)) return;
  if (typeof data.key !== 'string' || !/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/.test(data.key)) return;
  const record = { role: data.role };
  for (const [name, max] of Object.entries({
    name: 80,
    email: 180,
    organisation: 110,
    timing: 60,
    range: 60,
    details: 1200
  })) {
    const value = data[name] ?? '';
    if (typeof value !== 'string' || value.length > max || (name !== 'details' && /[\n\r]/.test(value))) return;
    record[name] = value.trim();
  }
  if (record.name && record.details && /^[^\s@]+@[^\s@]+$/.test(record.email)) return JSON.stringify(record);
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
  db.prepare('INSERT INTO enquiries(token,created,brief) VALUES(?,?,?) ON CONFLICT(token) DO NOTHING').run(
    data.key,
    new Date().toISOString(),
    brief
  );
  return send(db.prepare('SELECT brief FROM enquiries WHERE token=?').get(data.key).brief === brief ? 200 : 409);
}
export function createPortfolio(directory = folder) {
  const db = openStore(directory);
  const base = realpathSync(root);
  let remaining = 30,
    until = 0;
  const server = createServer(async (req, res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    try {
      const path = new URL(req.url, 'http://localhost').pathname;
      if (path === '/enquiries') {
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
          if (file === '/hire/index.html') {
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
    createPortfolio().listen(port, '127.0.0.1', () =>
      console.log('Portfolio listening at http://127.0.0.1:' + port + '/')
    );
  } else {
    const db = openStore(folder);
    if (command === 'list') {
      const rows = db.prepare('SELECT id,created,brief FROM enquiries ORDER BY id DESC').all();
      console.log(
        JSON.stringify(
          rows.map(({ id, created, brief }) => ({ id, created, ...JSON.parse(brief) })),
          null,
          2
        )
      );
    } else if (command === 'remove' && /^\d+$/.test(id)) {
      console.log('Removed ' + db.prepare('DELETE FROM enquiries WHERE id=?').run(Number(id)).changes + ' enquiry.');
    } else {
      console.error('Usage: node server.mjs [serve | list | remove ID]');
      process.exitCode = 1;
    }
    db.close();
  }
}
