// Run inside the extracted Fern site. No third-party packages are needed.
import { createServer } from 'node:http';
import { createHash } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { mkdirSync, readFileSync, realpathSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

import { studio, choices } from './studio.mjs';
import { projects } from './gardens.mjs';
import fernBrief from './brief.js';
const { validate } = fernBrief({ studio, choices, projects });
const here = dirname(fileURLToPath(import.meta.url));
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
  const db = new DatabaseSync(join(folder, 'enquiries.sqlite'));

  db.exec(`PRAGMA busy_timeout=5000;
 CREATE TABLE IF NOT EXISTS enquiries(
 id INTEGER PRIMARY KEY AUTOINCREMENT, secret TEXT UNIQUE NOT NULL, created INTEGER NOT NULL, brief TEXT NOT NULL,
 status TEXT NOT NULL DEFAULT 'received', date TEXT, slot TEXT, version INTEGER NOT NULL DEFAULT 0);
 CREATE UNIQUE INDEX IF NOT EXISTS one_visit ON enquiries(date,slot) WHERE status IN ('proposed','confirmed');`);
  return db;
}
function transaction(db, fn) {
  db.exec('BEGIN IMMEDIATE');
  try {
    const value = fn();
    db.exec('COMMIT');
    return value;
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

const london = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Europe/London',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit'
});
const today = (ms) => london.format(ms);
function validDate(date, now) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date <= today(now)) return false;
  const visit = new Date(date + 'T12:00:00Z');
  return (
    Number.isFinite(visit.getTime()) &&
    visit.toISOString().slice(0, 10) === date &&
    visit.getUTCDay() >= 2 &&
    visit.getUTCDay() <= 6
  );
}
function expire(db, now) {
  db.prepare(
    "UPDATE enquiries SET status='received',date=NULL,slot=NULL,version=version+1 WHERE status='proposed' AND date<=?"
  ).run(today(now));
}
function receipt({ id, version, status, date, slot }, now) {
  return {
    id,
    version,
    status,
    date,
    slot,
    editable: status === 'received' || status === 'proposed' || (status === 'confirmed' && date > today(now))
  };
}
async function requestApi(req, res, db, now) {
  const send = (status, data) => {
    res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify(data));
  };
  const token = req.headers.authorization?.match(/^Bearer ([a-f0-9]{64})$/)?.[1];
  if (!token) return send(401, { error: 'Use your private enquiry link.' });
  const secret = digest(token);

  const read = () => db.prepare('SELECT * FROM enquiries WHERE secret=?').get(secret);
  expire(db, now);
  if (req.method === 'GET') {
    const record = read();
    return record
      ? send(200, receipt(record, now))
      : send(404, { error: 'Check the link or contact the studio for help.' });
  }
  if (!['POST', 'PATCH'].includes(req.method)) return send(405, { error: 'Unsupported method.' });
  if (req.headers['content-type']?.split(';')[0] !== 'application/json')
    return send(415, { error: 'Use the enquiry form.' });
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 8192) return send(413, { error: 'Request too large.' });
    chunks.push(chunk);
  }
  let data;
  try {
    data = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    return send(400, { error: 'Check the request details.' });
  }

  const [status, body] = transaction(db, () => {
    const row = read();
    if (req.method === 'POST') {
      const record = validate(data);
      if (!record) return [422, { error: 'Check the details and postcode in your brief.' }];
      const brief = JSON.stringify(record);
      if (row)
        return row.brief === brief
          ? [200, receipt(row, now)]
          : [409, { error: 'You already sent a brief using this link. Contact us about any changes.', existing: true }];
      db.prepare('INSERT INTO enquiries(secret,created,brief) VALUES(?,?,?)').run(secret, now, brief);
      return [201, receipt(read(), now)];
    }
    if (!row) return [404, { error: 'Check your link or contact the studio.' }];
    if (!data || row.version !== data.version || !receipt(row, now).editable)
      return [409, { error: 'The request has changed. Refresh the page before continuing.' }];
    if (data.action === 'accept' && row.status === 'proposed') {
      db.prepare("UPDATE enquiries SET status='confirmed',version=version+1 WHERE id=?").run(row.id);
    } else if (data.action === 'withdraw' || (data.action === 'change' && row.date)) {
      db.prepare('UPDATE enquiries SET status=?,date=NULL,slot=NULL,version=version+1 WHERE id=?').run(
        data.action === 'change' ? 'received' : 'withdrawn',
        row.id
      );
    } else return [409, { error: 'That action is unavailable for this request.' }];
    return [200, receipt(read(), now)];
  });
  send(status, body);
}
export function createStudio({ root = here, folder = join(homedir(), '.fern'), clock = Date.now } = {}) {
  const base = realpathSync(root);
  const db = openStore(folder);
  const attempts = new Map();
  const server = createServer(async (req, res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    try {
      const path = new URL(req.url, 'http://localhost').pathname;
      if (path === '/api/enquiries') {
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

      if (extname(file) === '.html') {
        content = content.toString('utf8').replace('id="fern-info"', 'id="fern-info" data-online="true"');
        res.setHeader('Cache-Control', 'no-store');
      }
      res.writeHead(200, { 'Content-Type': type });
      res.end(content);
    } catch (error) {
      if (error.code === 'ENOENT') {
        res.writeHead(404);
        return res.end();
      }
      console.error('Fern request failed', error.code || error.name);
      if (!res.headersSent) res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'The request could not be processed. Please retry.' }));
    }
  });
  server.on('close', () => db.close());
  return server;
}

function operate(db, command, id, date, slot) {
  const now = Date.now();
  expire(db, now);
  if (command === 'list')
    return db
      .prepare("SELECT id,datetime(created/1000,'unixepoch') AS utc,status,date,slot FROM enquiries ORDER BY id DESC")
      .all();
  return transaction(db, () => {
    const row = db.prepare('SELECT * FROM enquiries WHERE id=?').get(id || '');
    if (!row) throw new Error('Use list, show ID, propose ID YYYY-MM-DD am|pm, confirm ID, close ID or remove ID.');
    if (command === 'show')
      return { ...receipt(row, now), created: new Date(row.created).toISOString(), brief: JSON.parse(row.brief) };
    if (command === 'remove' && ['withdrawn', 'closed'].includes(row.status)) {
      db.prepare('DELETE FROM enquiries WHERE id=?').run(row.id);
      return 'Removed enquiry ' + row.id;
    }
    if (command === 'propose' && ['received', 'proposed'].includes(row.status)) {
      if (!validDate(date, now) || !['am', 'pm'].includes(slot))
        throw new Error('Use a future Tuesday–Saturday in YYYY-MM-DD format and am or pm.');
      if (
        db
          .prepare("SELECT id FROM enquiries WHERE date=? AND slot=? AND id<>? AND status IN ('proposed','confirmed')")
          .get(date, slot, row.id)
      )
        throw new Error('This visit time is already held.');
      db.prepare("UPDATE enquiries SET status='proposed',date=?,slot=?,version=version+1 WHERE id=?").run(
        date,
        slot,
        row.id
      );
    } else if (command === 'confirm' && row.status === 'proposed') {
      db.prepare("UPDATE enquiries SET status='confirmed',version=version+1 WHERE id=?").run(row.id);
    } else if (command === 'close' && !['closed', 'withdrawn'].includes(row.status)) {
      db.prepare("UPDATE enquiries SET status='closed',version=version+1 WHERE id=?").run(row.id);
    } else throw new Error('Action unavailable for a ' + row.status + ' enquiry.');
    return 'Updated enquiry ' + row.id + '. Please notify the client.';
  });
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const folder = resolve(process.env.FERN_DATA || join(homedir(), '.fern'));
  const [command = 'serve', id, date, slot] = process.argv.slice(2);
  if (command === 'serve') {
    const port = Number(process.env.PORT ?? 8080);
    createStudio({ folder }).listen(port, '127.0.0.1', () =>
      console.log('Fern listening at http://127.0.0.1:' + port + '/')
    );
  } else {
    const db = openStore(folder);
    try {
      const result = operate(db, command, id, date, slot);
      console.log(typeof result === 'string' ? result : JSON.stringify(result, null, 2));
    } catch (error) {
      console.error(error.message);
      process.exitCode = 1;
    } finally {
      db.close();
    }
  }
}
