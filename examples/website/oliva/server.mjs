// Run inside the extracted Oliva site. No third-party packages are needed.
import { createServer } from 'node:http';
import { createHash } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { mkdirSync, readFileSync, realpathSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

import { venue } from './restaurant.mjs';
import olivaService from './booking.js';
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
  const db = new DatabaseSync(join(folder, 'tables.sqlite'));
  db.exec(`PRAGMA busy_timeout=5000;
 CREATE TABLE IF NOT EXISTS bookings(
 id INTEGER PRIMARY KEY AUTOINCREMENT, secret TEXT UNIQUE NOT NULL, signature TEXT NOT NULL,
 created TEXT NOT NULL,status TEXT NOT NULL DEFAULT 'pending',
 room TEXT NOT NULL, guests INTEGER NOT NULL,date TEXT NOT NULL,time TEXT NOT NULL,service TEXT NOT NULL,
 feast TEXT,drinks TEXT,total INTEGER,name TEXT NOT NULL,email TEXT NOT NULL,phone TEXT,note TEXT);
 CREATE UNIQUE INDEX IF NOT EXISTS one_active_request ON bookings (email,date,service) WHERE status IN ('pending','confirmed');
 CREATE INDEX IF NOT EXISTS occupancy ON bookings (date,service,room,status);`);
  return db;
}
function roomFor(db, record) {
  const { date, room, service, guests } = record;
  const used = db
    .prepare(
      "SELECT COALESCE(SUM(guests),0) AS places FROM bookings WHERE status='confirmed' AND date=? AND room=? AND service=?"
    )
    .get(date, room, service).places;
  return room === 'Private' ? used === 0 : used + guests <= venue.rooms[room].capacity;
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
const future = (record, now) => {
  const { today } = olivaService(venue, new Date(now));
  const localTime = new Date(now).toLocaleTimeString('en-GB', {
    timeZone: venue.zone,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23'
  });
  return record.date > today || (record.date === today && record.time > localTime);
};
function receipt(row, now) {
  const { id, status, date, time, room, guests, feast, drinks, total } = row;
  return {
    id,
    status,
    date,
    time,
    room,
    guests,
    feast,
    drinks,
    total,
    cancellable: ['pending', 'confirmed'].includes(status) && future(row, now)
  };
}
function contact(data) {
  const record = {};
  for (const [name, limit] of Object.entries({ name: 90, email: 180, phone: 36, note: 800 })) {
    const value = data[name] ?? '';
    if (typeof value !== 'string' || value.length > limit || (name !== 'note' && /[\r\n]/.test(value))) return;
    record[name] = value.trim();
  }
  record.email = record.email.toLowerCase();
  if (record.name && /^[^\s@]+@[^\s@]+$/.test(record.email)) return record;
}
async function requestApi(req, res, db, now) {
  const send = (status, data) => {
    res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify(data));
  };
  const token = req.headers.authorization?.match(/^Bearer ([a-f0-9]{64})$/)?.[1];
  if (!token) return send(401, { error: 'Use your private booking link.' });
  const secret = digest(token);
  const read = () => db.prepare('SELECT * FROM bookings WHERE secret=?').get(secret);
  if (['GET', 'DELETE'].includes(req.method)) {
    const record = read();
    if (!record) return send(404, { error: 'We couldn’t find that request. Contact the restaurant.' });
    if (req.method === 'DELETE' && record.status !== 'cancelled') {
      if (!receipt(record, now).cancellable) return send(409, { error: 'Please contact us to discuss this visit.' });
      db.prepare("UPDATE bookings SET status='cancelled' WHERE id=? AND status IN ('pending','confirmed')").run(
        record.id
      );
    }
    const current = read();
    return current ? send(200, receipt(current, now)) : send(404, { error: 'Request no longer available.' });
  }
  if (req.method !== 'POST') return send(405, { error: 'Unsupported method.' });
  if (req.headers['content-type']?.split(';')[0] !== 'application/json')
    return send(415, { error: 'Use the booking form.' });
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 8192) return send(413, { error: 'Try a shorter note.' });
    chunks.push(chunk);
  }
  let data;
  try {
    data = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    return send(400, { error: 'Check the request details.' });
  }
  if (
    !data ||
    typeof data !== 'object' ||
    Array.isArray(data) ||
    typeof data.room !== 'string' ||
    typeof data.date !== 'string' ||
    typeof data.time !== 'string'
  )
    return send(422, { error: 'Check the table details.' });
  const details = contact(data);
  if (!details) return send(422, { error: 'Check your name, email and contact details.' });
  const signature = digest(JSON.stringify(data));
  const cal = olivaService(venue, new Date(now));
  try {
    const [status, result] = transaction(db, () => {
      // Keep retries of the same request safe, including across a booking cut-off.
      const existing = read();
      if (existing)
        return existing.signature === signature
          ? [200, receipt(existing, now)]
          : [409, { error: 'This link already belongs to a different request.' }];
      const error = cal.validate(data);
      if (error) return [422, { error }];
      const { date, time, room, guests } = data;
      const service = venue.services.find((s) => s.times.includes(time)).name;
      if (!roomFor(db, { date, service, room, guests }))
        return [409, { error: 'This service is full. Choose another service or date.' }];
      const group = room === 'Private';
      db.prepare(
        `INSERT INTO bookings(secret,signature,created,room,guests,date,time,service,feast,drinks,total,name,email,phone,note)
    VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`
      ).run(
        secret,
        signature,
        new Date(now).toISOString(),
        room,
        guests,
        date,
        time,
        service,
        group ? data.feast : null,
        group ? data.drinks : null,
        group ? cal.price(guests, data.feast, data.drinks).total : null,
        details.name,
        details.email,
        details.phone,
        details.note
      );
      return [201, receipt(read(), now)];
    });
    return send(status, result);
  } catch (error) {
    if (error.errcode === 2067)
      return send(409, { error: 'Check your existing request for this service or email us to make changes.' });
    throw error;
  }
}

export function createRestaurant({ root = here, folder = join(homedir(), '.oliva'), clock = Date.now } = {}) {
  const base = realpathSync(root);
  const db = openStore(folder);
  const attempts = new Map();
  const server = createServer(async (req, res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    try {
      const path = new URL(req.url, 'http://localhost').pathname;
      if (path === '/bookings') {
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
      if (file === '/reserve/index.html') {
        content = content.toString('utf8').replace('id="reservation"', 'data-online="true" id="reservation"');
        res.setHeader('Cache-Control', 'no-cache');
      }
      res.writeHead(200, { 'Content-Type': type });
      res.end(content);
    } catch (error) {
      if (error.code === 'ENOENT') {
        res.writeHead(404);
        return res.end();
      }
      console.error('Oliva request failed', error.code || error.name);
      if (!res.headersSent) res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'The request could not be processed. Please retry.' }));
    }
  });
  server.on('close', () => db.close());
  return server;
}

function operate(db, command, id) {
  if (command === 'list') {
    const rows = db
      .prepare(
        'SELECT id,status,created,date,time,room,guests,service,feast,drinks,total,name,email,phone,note FROM bookings ORDER BY date,time,id'
      )
      .all();
    return JSON.stringify(id ? rows.filter((row) => row.date === id) : rows, null, 2);
  }
  if (!['confirm', 'decline', 'cancel', 'remove'].includes(command) || !/^\d+$/.test(id))
    throw new Error('Use list [YYYY-MM-DD], confirm ID, decline ID, cancel ID or remove ID.');
  return transaction(db, () => {
    const row = db.prepare('SELECT * FROM bookings WHERE id=?').get(Number(id));
    if (!row) throw new Error('Unknown request.');
    if (command === 'remove') {
      if (['pending', 'confirmed'].includes(row.status) && future(row, Date.now()))
        throw new Error('Cancel this active visit before removing it.');
      db.prepare('DELETE FROM bookings WHERE id=?').run(row.id);
      return 'Removed request ' + id;
    }
    if (command === 'confirm' || command === 'decline') {
      if (row.status !== 'pending') throw new Error('This request is no longer pending.');
      if (command === 'confirm') {
        if (!future(row, Date.now()) || olivaService(venue).closed(row.date))
          throw new Error('This service has passed or is closed.');
        if (!roomFor(db, row)) throw new Error('No capacity left for this service.');
      }
    } else if (!['pending', 'confirmed'].includes(row.status)) throw new Error('Already closed.');
    const status = { confirm: 'confirmed', decline: 'declined', cancel: 'cancelled' }[command];
    db.prepare('UPDATE bookings SET status=? WHERE id=?').run(status, row.id);
    return 'Request ' + id + ' ' + status + '. Please notify the guest separately.';
  });
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const folder = resolve(process.env.OLIVA_DATA || join(homedir(), '.oliva'));
  const [command = 'serve', id] = process.argv.slice(2);
  if (command === 'serve') {
    const port = Number(process.env.PORT ?? 8080);
    createRestaurant({ folder }).listen(port, '127.0.0.1', () =>
      console.log('Oliva listening at http://127.0.0.1:' + port + '/')
    );
  } else {
    const db = openStore(folder);
    try {
      console.log(operate(db, command, id));
    } catch (error) {
      console.error(error.message);
      process.exitCode = 1;
    } finally {
      db.close();
    }
  }
}
