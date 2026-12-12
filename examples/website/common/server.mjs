// Run inside the extracted Common Room site. No third-party packages are needed.
import { createServer } from 'node:http';
import { createHash } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { mkdirSync, readFileSync, realpathSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

import { library, programmeData } from './library.mjs';
import { stock } from './collection.mjs';
import commonRoom from './requests.js';
const { validate, allocation, today } = commonRoom({ library, programme: programmeData, books: stock });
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

 status TEXT NOT NULL DEFAULT 'pending', resource TEXT, units INTEGER NOT NULL DEFAULT 0, version INTEGER NOT NULL DEFAULT 0);
 CREATE INDEX IF NOT EXISTS active ON enquiries(resource,status);`);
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

function receipt({ id, version, status, brief }, now) {
  const { kind, date } = JSON.parse(brief);
  return {
    id,
    version,
    status,
    kind,
    date,
    editable: ['pending', 'confirmed', 'ready'].includes(status) && (!date || date > today(now))
  };
}
// Only the anonymous totals needed to calculate availability leave the desk.
function reserved(db) {
  return Object.fromEntries(
    db
      .prepare(
        "SELECT resource,SUM(units) AS used FROM enquiries WHERE resource IS NOT NULL AND status IN ('pending','confirmed','ready','loan') GROUP BY resource"
      )
      .all()
      .map((r) => [r.resource, r.used])
  );
}
async function requestApi(req, res, db, now) {
  const send = (status, data) => {
    res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify(data));
  };

  if (req.method === 'GET' && req.url === '/api/availability') return send(200, reserved(db));
  const token = req.headers.authorization?.match(/^Bearer ([a-f0-9]{64})$/)?.[1];
  if (!token) return send(401, { error: 'Use your private enquiry link.' });
  const secret = digest(token);

  const read = () => db.prepare('SELECT * FROM enquiries WHERE secret=?').get(secret);

  if (req.method === 'GET') {
    const record = read();
    return record
      ? send(200, receipt(record, now))
      : send(404, { error: 'Check the link or contact the desk for help.' });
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
      const record = validate(data, now);
      if (!record) return [422, { error: 'Check your details and any dates, amounts or places before sending.' }];
      const brief = JSON.stringify(record);
      if (row)
        return row.brief === brief
          ? [200, receipt(row, now)]
          : [409, { existing: true, error: 'The original request is already on file.' }];
      const { resource, limit, units } = allocation(record);
      if (resource && (reserved(db)[resource] ?? 0) + units > limit)
        return [
          409,
          {
            full: true,
            error: record.book
              ? 'All copies are now taken. Contact the desk for the next return.'
              : 'There is no longer enough room. Please edit your request and try another date.'
          }
        ];
      db.prepare('INSERT INTO enquiries(secret,created,brief,resource,units) VALUES(?,?,?,?,?)').run(
        secret,
        now,
        brief,
        resource,
        units
      );
      return [201, receipt(read(), now)];
    }
    if (!row) return [404, { error: 'Please check your private link.' }];
    if (data?.action !== 'cancel' || data.version !== row.version || !receipt(row, now).editable)
      return [409, { error: 'Check the latest status before trying again or contact the desk.' }];
    db.prepare("UPDATE enquiries SET status='cancelled',version=version+1 WHERE id=?").run(row.id);
    return [200, receipt(read(), now)];
  });
  send(status, body);
}
export function createLibrary({ root = here, folder = join(homedir(), '.common-room'), clock = Date.now } = {}) {
  const base = realpathSync(root);
  const db = openStore(folder);
  const attempts = new Map();
  const server = createServer(async (req, res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    try {
      const path = new URL(req.url, 'http://localhost').pathname;
      if (path === '/api/enquiries' || (req.url === '/api/availability' && req.method === 'GET')) {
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
        content = content.toString('utf8').replace('id="common-info"', 'id="common-info" data-online="true"');
        res.setHeader('Cache-Control', 'no-store');
      }
      res.writeHead(200, { 'Content-Type': type });
      res.end(content);
    } catch (error) {
      if (error.code === 'ENOENT') {
        res.writeHead(404);
        return res.end();
      }
      console.error('Common Room request failed', error.code || error.name);
      if (!res.headersSent) res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'The request could not be processed. Please retry.' }));
    }
  });
  server.on('close', () => db.close());
  return server;
}

function operate(db, command, id) {
  const now = Date.now();
  if (command === 'list')
    return db
      .prepare(
        "SELECT id,datetime(created/1000,'unixepoch') AS utc,status,json_extract(brief,'$.kind') AS kind,resource,units FROM enquiries ORDER BY id DESC"
      )
      .all();
  return transaction(db, () => {
    const row = db.prepare('SELECT * FROM enquiries WHERE id=?').get(id || '');
    if (!row) throw new Error('Use list or a command with a valid request number. See README.md.');
    const details = JSON.parse(row.brief);
    if (command === 'show') return { ...receipt(row, now), created: new Date(row.created).toISOString(), details };
    const { status } = row;
    if (['cancelled', 'closed', 'returned'].includes(status)) {
      if (command !== 'remove') throw new Error('That request has ended.');
      db.prepare('DELETE FROM enquiries WHERE id=?').run(row.id);
      return 'Removed request ' + row.id;
    }
    let next;
    if (status === 'loan') {
      if (command === 'return') next = 'returned';
    } else if (command === 'cancel') next = 'cancelled';
    else if (command === 'close' && details.kind !== 'hold') next = 'closed';
    else if (command === 'ready' && status === 'pending' && details.kind === 'hold') next = 'ready';
    else if (command === 'issue' && status === 'ready') next = 'loan';
    else if (
      command === 'confirm' &&
      status === 'pending' &&
      (!details.date || details.date >= today(now)) &&
      ['event', 'volunteer', 'donate', 'join'].includes(details.kind)
    )
      next = 'confirmed';
    if (!next) throw new Error('This action is unavailable. Check the request type and current status.');
    db.prepare('UPDATE enquiries SET status=?,version=version+1 WHERE id=?').run(next, row.id);
    return 'Updated request ' + row.id + '. Contact the reader directly.';
  });
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const folder = resolve(process.env.COMMON_DATA || join(homedir(), '.common-room'));
  const [command = 'serve', id] = process.argv.slice(2);
  if (command === 'serve') {
    const port = Number(process.env.PORT ?? 8080);
    createLibrary({ folder }).listen(port, '127.0.0.1', () =>
      console.log('Common Room listening at http://127.0.0.1:' + port + '/')
    );
  } else {
    const db = openStore(folder);
    try {
      const result = operate(db, command, id);
      console.log(typeof result === 'string' ? result : JSON.stringify(result, null, 2));
    } catch (error) {
      console.error(error.message);
      process.exitCode = 1;
    } finally {
      db.close();
    }
  }
}
