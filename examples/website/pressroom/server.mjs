// Run inside the extracted Pressroom site. No third-party packages are needed.
import { createServer } from 'node:http';
import { createHash } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { mkdirSync, readFileSync, realpathSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { courses, groupId, seats } from './catalogue.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const groups = new Map(
  courses.flatMap((course) => course.starts.map((start) => [groupId(course, start), { course, start }]))
);
const formats = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp'
};
const digest = (key) => createHash('sha256').update(key).digest('hex');

function openStore(folder) {
  mkdirSync(folder, { recursive: true, mode: 0o700 });
  const db = new DatabaseSync(join(folder, 'requests.sqlite'));
  db.exec(`PRAGMA busy_timeout=5000;
 CREATE TABLE IF NOT EXISTS requests (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 secret TEXT NOT NULL UNIQUE, cohort TEXT NOT NULL, name TEXT NOT NULL, email TEXT NOT NULL COLLATE NOCASE,
 note TEXT NOT NULL, created TEXT NOT NULL, confirmed INTEGER NOT NULL DEFAULT 0,
 UNIQUE(cohort, email)
 );`);
  return db;
}

function contact(input) {
  if (!input || typeof input !== 'object') return;
  const { name, email, note } = input;
  if (![name, email, note].every((v) => typeof v === 'string')) return;
  if (
    !name.trim() ||
    name.length > 90 ||
    /[\r\n]/.test(name) ||
    note.length > 600 ||
    email.length > 180 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  )
    return;
  return [name.trim(), email.trim().toLowerCase(), note.trim()];
}

async function requestApi(req, res, db, now) {
  function send(status, data) {
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify(data));
  }
  const key = req.headers.authorization?.match(/^Bearer ([0-9a-f]{64})$/)?.[1];
  if (!key) return send(401, { error: 'Open your private receipt link to continue.' });
  const secret = digest(key);
  const read = () =>
    db.prepare('SELECT id, cohort AS "group", name, email, note, confirmed FROM requests WHERE secret=?').get(secret);
  const entry = read();
  if (!entry && req.method !== 'POST') return send(404, { error: 'No active request was found for that link.' });
  if (req.method === 'GET') return send(200, entry);
  if (req.method === 'DELETE') {
    db.prepare('DELETE FROM requests WHERE secret=?').run(secret);
    return send(200, { withdrawn: true });
  }
  if (!['POST', 'PATCH'].includes(req.method)) return send(405, { error: 'Unsupported method.' });
  if (!req.headers['content-type']?.startsWith('application/json'))
    return send(415, { error: 'Use the class request form.' });
  const parts = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 8192) return send(413, { error: 'Shorten the note and try again.' });
    parts.push(chunk);
  }
  let input;
  try {
    input = JSON.parse(Buffer.concat(parts).toString('utf8'));
  } catch {
    return send(400, { error: 'Please check the request details.' });
  }
  const fields = contact(input);
  if (!fields) return send(422, { error: 'Check your name, email address and note.' });
  const [name, email, note] = fields;
  if (req.method === 'POST' && (!groups.has(input.group) || Date.parse(groups.get(input.group).start) <= now))
    return send(422, { error: 'Choose a group that has not yet started.' });
  db.exec('BEGIN IMMEDIATE');
  try {
    if (req.method === 'POST') {
      // An interrupted submission can be retried with the same private key.
      if (!read()) {
        if (
          db.prepare('SELECT count(*) AS n FROM requests WHERE cohort=? AND confirmed=1').get(input.group).n >= seats
        ) {
          db.exec('ROLLBACK');
          return send(409, { error: 'This group is full. Please choose a different date.' });
        }
        db.prepare('INSERT INTO requests(secret,cohort,name,email,note,created) VALUES (?,?,?,?,?,?)').run(
          secret,
          input.group,
          name,
          email,
          note,
          new Date(now).toISOString()
        );
      }
    } else {
      db.prepare('UPDATE requests SET name=?,email=?,note=? WHERE secret=?').run(name, email, note, secret);
    }
    const result = read();
    db.exec('COMMIT');
    return send(200, result);
  } catch (error) {
    db.exec('ROLLBACK');
    if (error.errcode === 2067)
      return send(409, {
        error: 'This email already has a request for that group. Use the original receipt or choose another date.'
      });
    throw error;
  }
}

export function createSchool({ root = here, folder = join(homedir(), '.pressroom'), clock = Date.now } = {}) {
  const base = realpathSync(root);
  const db = openStore(folder);
  const attempts = new Map();
  const server = createServer(async (req, res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    try {
      const path = new URL(req.url, 'http://localhost').pathname;
      if (path === '/enrolments') {
        const now = clock();
        for (const [key, value] of attempts) if (value.until <= now) attempts.delete(key);
        const ip = req.socket.remoteAddress;
        const window = attempts.get(ip) ?? { count: 0, until: now + 60000 };
        attempts.set(ip, window);
        if (++window.count > 60) {
          res.writeHead(429, { 'Retry-After': '60', 'Content-Type': 'application/json' });
          return res.end(JSON.stringify({ error: 'Please wait one minute, then try again.' }));
        }
        await requestApi(req, res, db, now);
        return;
      }
      // Serve only the site assets. Never expose the operator tools or database.
      if (!['GET', 'HEAD'].includes(req.method) || !/^\/(?:[\w-]+\/)*(?:[\w.-]+)?$/.test(path)) {
        res.writeHead(404);
        return res.end();
      }
      const file = path.endsWith('/') ? path + 'index.html' : path;
      const type = formats[extname(file)];
      if (!type) {
        res.writeHead(404);
        return res.end();
      }
      const target = realpathSync(join(base, file.slice(1)));
      if (!target.startsWith(base + sep)) {
        res.writeHead(404);
        return res.end();
      }
      let content = readFileSync(target);
      if (file.endsWith('.html')) {
        content = content.toString('utf8').replace('data-api=', 'data-online="true" data-api=');
        res.setHeader('Cache-Control', 'no-cache');
      }
      res.writeHead(200, { 'Content-Type': type });
      res.end(content);
    } catch (error) {
      if (error.code === 'ENOENT') {
        res.writeHead(404);
        return res.end();
      }
      console.error('Pressroom request failed', error.code || error.name);
      if (!res.headersSent) res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'The request could not be processed. Please retry.' }));
    }
  });
  server.on('close', () => db.close());
  return server;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const folder = resolve(process.env.PRESSROOM_DATA || join(homedir(), '.pressroom'));
  const [command = 'serve', id] = process.argv.slice(2);
  if (command === 'serve') {
    const port = Number(process.env.PORT ?? 8080);
    createSchool({ folder }).listen(port, '127.0.0.1', () =>
      console.log('Pressroom listening at http://127.0.0.1:' + port + '/')
    );
  } else {
    const db = openStore(folder);
    if (command === 'list') {
      console.log(
        JSON.stringify(
          db.prepare('SELECT id, cohort, name, email, note, created, confirmed FROM requests ORDER BY id').all(),
          null,
          2
        )
      );
    } else if (command === 'confirm' && /^\d+$/.test(id)) {
      const result = db
        .prepare(
          `UPDATE requests SET confirmed=1 WHERE id=? AND confirmed=0 AND
    (SELECT count(*) FROM requests r WHERE r.cohort=requests.cohort AND r.confirmed=1)<?`
        )
        .run(Number(id), seats);
      if (!result.changes) throw new Error('Check the request number, current status and group capacity.');
      console.log('Confirmed request ' + id + '. Contact the student separately.');
    } else if (command === 'remove' && /^\d+$/.test(id)) {
      console.log('Removed ' + db.prepare('DELETE FROM requests WHERE id=?').run(Number(id)).changes + ' request(s).');
    } else {
      console.error('Usage: node server.mjs [serve | list | confirm ID | remove ID]');
      process.exitCode = 1;
    }
    db.close();
  }
}
