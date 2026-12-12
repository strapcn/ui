// Run inside the extracted Hearth site. No third-party packages are needed.
import { createServer } from 'node:http';
import { createHash } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { mkdirSync, readFileSync, realpathSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

import { publicData } from './properties.mjs';
import hearthAppointments from './appointments.js';
const { validate, validDate, validSlot, today } = hearthAppointments(publicData);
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
 status TEXT NOT NULL DEFAULT 'pending', date TEXT, slot TEXT, version INTEGER NOT NULL DEFAULT 0);
 CREATE UNIQUE INDEX IF NOT EXISTS one_visit ON enquiries(date,slot) WHERE status IN ('pending','confirmed');`);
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

function receipt({ id, version, status, date, slot, brief }, now) {
  return {
    id,
    version,
    status,
    date,
    slot,
    kind: JSON.parse(brief).kind,
    editable: ['pending', 'confirmed'].includes(status) && (!date || date > today(now))
  };
}
function occupied(db, date) {
  return db
    .prepare("SELECT slot FROM enquiries WHERE date=? AND status IN ('pending','confirmed')")
    .all(date)
    .map((r) => r.slot);
}
async function requestApi(req, res, db, now) {
  const send = (status, data) => {
    res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify(data));
  };

  const date = new URL(req.url, 'http://localhost').searchParams.get('date');
  if (req.method === 'GET' && date !== null) {
    return validDate(date, now)
      ? send(200, { taken: occupied(db, date) })
      : send(422, { error: 'Please choose a visit date during office hours.' });
  }
  const token = req.headers.authorization?.match(/^Bearer ([a-f0-9]{64})$/)?.[1];
  if (!token) return send(401, { error: 'Use your private enquiry link.' });
  const secret = digest(token);

  const read = () => db.prepare('SELECT * FROM enquiries WHERE secret=?').get(secret);

  if (req.method === 'GET') {
    const record = read();
    return record
      ? send(200, receipt(record, now))
      : send(404, { error: 'Check the link or contact the office for help.' });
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
    const conflict = [409, { error: 'That time is already held. Please choose a different time.', busy: true }];
    if (req.method === 'POST') {
      const record = validate(data, now);
      if (!record) return [422, { error: 'Check the property, contact details and any visit time.' }];
      const brief = JSON.stringify(record);
      if (row)
        return row.brief === brief
          ? [200, receipt(row, now)]
          : [409, { error: 'You already sent this request. Check its status for any changes.', existing: true }];
      if (record.date && occupied(db, record.date).includes(record.time)) return conflict;
      db.prepare('INSERT INTO enquiries(secret,created,brief,date,slot) VALUES(?,?,?,?,?)').run(
        secret,
        now,
        brief,
        record.date ?? null,
        record.time ?? null
      );
      return [201, receipt(read(), now)];
    }
    if (!row) return [404, { error: 'Check your link or contact the office.' }];
    if (!data || row.version !== data.version || !receipt(row, now).editable)
      return [409, { error: 'The request has changed. Check its status before trying again.' }];
    if (data.action === 'cancel') {
      db.prepare("UPDATE enquiries SET status='cancelled', version=version+1 WHERE id=?").run(row.id);
    } else if (data.action === 'move' && row.date && validSlot(data.date, data.time, now)) {
      if (occupied(db, data.date).includes(data.time)) return conflict;
      db.prepare("UPDATE enquiries SET status='pending',date=?,slot=?,version=version+1 WHERE id=?").run(
        data.date,
        data.time,
        row.id
      );
    } else return [422, { error: 'Please choose a valid appointment date and time.' }];
    return [200, receipt(read(), now)];
  });
  send(status, body);
}
export function createAgency({ root = here, folder = join(homedir(), '.hearth'), clock = Date.now } = {}) {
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
        content = content.toString('utf8').replace('id="hearth-info"', 'id="hearth-info" data-online="true"');
        res.setHeader('Cache-Control', 'no-store');
      }
      res.writeHead(200, { 'Content-Type': type });
      res.end(content);
    } catch (error) {
      if (error.code === 'ENOENT') {
        res.writeHead(404);
        return res.end();
      }
      console.error('Hearth request failed', error.code || error.name);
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
        "SELECT id,datetime(created/1000,'unixepoch') AS utc,json_extract(brief,'$.kind') AS kind,status,date,slot FROM enquiries ORDER BY id DESC"
      )
      .all();
  return transaction(db, () => {
    const row = db.prepare('SELECT * FROM enquiries WHERE id=?').get(id || '');
    if (!row) throw new Error('Use list, show ID, confirm ID, cancel ID, close ID or remove ID.');
    if (command === 'show') {
      const details = JSON.parse(row.brief);
      if (row.date) Object.assign(details, { date: row.date, time: row.slot });
      return { ...receipt(row, now), created: new Date(row.created).toISOString(), details };
    }
    if (['cancelled', 'closed'].includes(row.status)) {
      if (command !== 'remove') throw new Error('This request is already closed.');
      db.prepare('DELETE FROM enquiries WHERE id=?').run(row.id);
      return 'Removed request ' + row.id;
    }
    const state =
      command === 'close'
        ? 'closed'
        : command === 'cancel'
          ? 'cancelled'
          : command === 'confirm' && row.status === 'pending' && row.date >= today(now)
            ? 'confirmed'
            : null;
    if (!state) throw new Error('Action unavailable for this request.');
    db.prepare('UPDATE enquiries SET status=?,version=version+1 WHERE id=?').run(state, row.id);
    return 'Updated request ' + row.id + '. Please notify the client.';
  });
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const folder = resolve(process.env.HEARTH_DATA || join(homedir(), '.hearth'));
  const [command = 'serve', id] = process.argv.slice(2);
  if (command === 'serve') {
    const port = Number(process.env.PORT ?? 8080);
    createAgency({ folder }).listen(port, '127.0.0.1', () =>
      console.log('Hearth listening at http://127.0.0.1:' + port + '/')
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
