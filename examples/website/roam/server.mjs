// Run inside the extracted Roam site. No third-party packages are needed.
import { createServer } from 'node:http';
import { createHash } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { mkdirSync, readFileSync, realpathSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

import { store, products } from './catalogue.mjs';
import roamBasket from './basket.js';
const { variants, quote } = roamBasket({ store, products });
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
  const db = new DatabaseSync(join(folder, 'orders.sqlite'));

  db.exec(`PRAGMA busy_timeout=5000;
 CREATE TABLE IF NOT EXISTS orders(
 id INTEGER PRIMARY KEY AUTOINCREMENT, secret TEXT UNIQUE NOT NULL, signature TEXT NOT NULL,
 created INTEGER NOT NULL, status TEXT NOT NULL DEFAULT 'pending', customer TEXT NOT NULL, summary TEXT NOT NULL);
 CREATE INDEX IF NOT EXISTS queue ON orders(status,created);
 CREATE TABLE IF NOT EXISTS inventory(sku TEXT PRIMARY KEY, available INTEGER NOT NULL CHECK(available >= 0));`);
  const insert = db.prepare('INSERT OR IGNORE INTO inventory VALUES(?,?)');
  for (const [sku, item] of variants) insert.run(sku, item.stock);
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

function inventory(db) {
  return Object.fromEntries(
    db
      .prepare('SELECT * FROM inventory')
      .all()
      .map((r) => [r.sku, r.available])
  );
}
function release(db, row, status) {
  const restore = db.prepare('UPDATE inventory SET available=available+? WHERE sku=?');
  for (const line of JSON.parse(row.summary).lines) restore.run(line.n, line.sku);
  db.prepare('UPDATE orders SET status=? WHERE id=?').run(status, row.id);
}
// Unconfirmed requests hold stock for three days. Confirmed orders stay allocated.
function expire(db, now) {
  const pending = db.prepare("SELECT * FROM orders WHERE status='pending' AND created<=?");
  transaction(db, () => {
    for (const row of pending.all(now - 72 * 3600000)) release(db, row, 'expired');
  });
}
function receipt(row) {
  return { id: row.id, status: row.status, created: new Date(row.created).toISOString(), ...JSON.parse(row.summary) };
}
function contact(data) {
  const result = {};
  for (const [key, limit] of Object.entries({ name: 80, email: 140, street: 110, extra: 90, town: 70, postcode: 8 })) {
    const value = data?.[key] ?? '';
    if (
      typeof value !== 'string' ||
      value.length > limit ||
      /[\x00-\x1f\x7f]/.test(value) ||
      (!value.trim() && key !== 'extra')
    )
      return;
    result[key] = value.trim();
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(result.email)) return;
  result.postcode = result.postcode.toUpperCase();
  if (!/^([A-Z]{1,2}\d[A-Z\d]? ?\d[A-Z]{2}|GIR ?0AA)$/.test(result.postcode)) return;
  return result;
}
async function requestApi(req, res, db, now) {
  const send = (status, data) => {
    res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify(data));
  };
  const token = req.headers.authorization?.match(/^Bearer ([a-f0-9]{64})$/)?.[1];
  if (!token) return send(401, { error: 'Use your private order link.' });
  const secret = digest(token);

  expire(db, now);
  const read = () => db.prepare('SELECT * FROM orders WHERE secret=?').get(secret);
  if (['GET', 'DELETE'].includes(req.method)) {
    return transaction(db, () => {
      const row = read();
      if (!row) return send(404, { error: 'Order not found. Check the link or contact the shop.' });
      if (req.method === 'DELETE' && row.status !== 'cancelled') {
        if (row.status !== 'pending')
          return send(409, { error: 'This order can no longer be cancelled here. Contact the shop.' });
        release(db, row, 'cancelled');
      }
      send(200, receipt(read()));
    });
  }
  if (req.method !== 'POST') return send(405, { error: 'Unsupported method.' });
  if (req.headers['content-type']?.split(';')[0] !== 'application/json')
    return send(415, { error: 'Use the order form.' });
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

  const customer = contact(data?.customer);
  if (!customer) return send(422, { error: 'Check your contact details, email and UK postcode.' });
  const signature = digest(JSON.stringify({ customer, items: data.items, delivery: data.delivery, total: data.total }));
  const [status, body] = transaction(db, () => {
    const previous = read();
    if (previous)
      return previous.signature === signature
        ? [200, receipt(previous)]
        : [
            409,
            { error: 'These details have changed. Check your existing order before trying again.', existing: true }
          ];
    const summary = quote(data.items, data.delivery);
    if (!summary?.lines.length) return [422, { error: 'Check the items, quantities and delivery method in your bag.' }];
    if (summary.total !== data.total)
      return [409, { error: 'The price changed. Reload your bag and review the new total.' }];
    const stock = inventory(db);
    const short = summary.lines.find((l) => stock[l.sku] < l.n);
    if (short)
      return [409, { error: short.label + ' has only ' + stock[short.sku] + ' available. Please edit your bag.' }];
    const take = db.prepare('UPDATE inventory SET available=available-? WHERE sku=?');
    for (const line of summary.lines) take.run(line.n, line.sku);
    db.prepare('INSERT INTO orders (secret,signature,created,customer,summary) VALUES (?,?,?,?,?)').run(
      secret,
      signature,
      now,
      JSON.stringify(customer),
      JSON.stringify(summary)
    );
    return [201, receipt(read())];
  });
  send(status, body);
}
export function createShop({ root = here, folder = join(homedir(), '.roam'), clock = Date.now } = {}) {
  const base = realpathSync(root);
  const db = openStore(folder);
  const attempts = new Map();
  const server = createServer(async (req, res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    try {
      const path = new URL(req.url, 'http://localhost').pathname;
      if (path === '/api/orders') {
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
        expire(db, clock());
        const stock = JSON.stringify(inventory(db)).replaceAll("'", '\\u0027').replaceAll('<', '\\u003c');
        content = content.toString('utf8').replace('id="catalog"', () => `id="catalog" data-inventory='${stock}'`);
        res.setHeader('Cache-Control', 'no-store');
      }
      res.writeHead(200, { 'Content-Type': type });
      res.end(content);
    } catch (error) {
      if (error.code === 'ENOENT') {
        res.writeHead(404);
        return res.end();
      }
      console.error('Roam request failed', error.code || error.name);
      if (!res.headersSent) res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'The request could not be processed. Please retry.' }));
    }
  });
  server.on('close', () => db.close());
  return server;
}

function operate(db, command, id) {
  expire(db, Date.now());
  if (command === 'list')
    return db.prepare("SELECT id,datetime(created/1000,'unixepoch') AS utc,status FROM orders ORDER BY id DESC").all();
  if (command === 'stock')
    return [...variants].map(([sku, item]) => ({
      sku,
      item: item.label,
      available: db.prepare('SELECT available FROM inventory WHERE sku=?').get(sku).available
    }));
  if (command === 'restock') {
    const n = Number(process.argv[4]);
    if (!variants.has(id) || !Number.isSafeInteger(n) || n < 1) throw new Error('Use restock SKU POSITIVE_COUNT');
    db.prepare('UPDATE inventory SET available=available+? WHERE sku=?').run(n, id);
    return 'Restocked ' + id;
  }
  return transaction(db, () => {
    const row = db.prepare('SELECT * FROM orders WHERE id=?').get(id || '');
    if (!row)
      throw new Error(
        'Use list, stock, restock SKU COUNT or show, confirm, dispatch, cancel, remove with an order ID.'
      );
    if (command === 'show') return { ...receipt(row), customer: JSON.parse(row.customer) };
    const states = {
      pending: { confirm: 'confirmed', cancel: 'cancelled' },
      confirmed: { dispatch: 'dispatched', cancel: 'cancelled' }
    };
    const next = states[row.status]?.[command];
    if (command === 'remove' && !states[row.status]) {
      db.prepare('DELETE FROM orders WHERE id=?').run(row.id);
      return 'Removed order ' + row.id;
    }
    if (typeof next !== 'string') throw new Error('Action unavailable for a ' + row.status + ' order.');
    if (command === 'cancel') release(db, row, next);
    else db.prepare('UPDATE orders SET status=? WHERE id=?').run(next, row.id);
    return 'Order ' + row.id + ' ' + next + '. Please notify the customer.';
  });
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const folder = resolve(process.env.ROAM_DATA || join(homedir(), '.roam'));
  const [command = 'serve', id] = process.argv.slice(2);
  if (command === 'serve') {
    const port = Number(process.env.PORT ?? 8080);
    createShop({ folder }).listen(port, '127.0.0.1', () =>
      console.log('Roam listening at http://127.0.0.1:' + port + '/')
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
