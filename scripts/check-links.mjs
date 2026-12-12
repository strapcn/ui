import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join, dirname, resolve, relative } from 'node:path';

const root = resolve('apps/docs/dist');
const htmlFiles = [];

function walk(dir) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const stat = statSync(full);
    if (stat.isDirectory()) walk(full);
    else if (entry.endsWith('.html')) htmlFiles.push(full);
  }
}

walk(root);

const missing = new Map();
for (const file of htmlFiles) {
  const html = readFileSync(file, 'utf8');
  for (const match of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    let url = match[1];
    if (
      !url ||
      url.startsWith('#') ||
      url.startsWith('data:') ||
      url.startsWith('mailto:') ||
      url.startsWith('tel:') ||
      url.startsWith('javascript:') ||
      /^[a-z]+:\/\//i.test(url) ||
      url.startsWith('//')
    ) {
      continue;
    }
    url = url.split('#')[0].split('?')[0];
    if (!url) continue;
    const target = url.startsWith('/') ? join(root, url) : resolve(dirname(file), url);
    const candidates = [target, join(target, 'index.html'), `${target}.html`];
    if (candidates.some((candidate) => existsSync(candidate) && statSync(candidate).isFile())) continue;
    const bucket = missing.get(url) ?? [];
    bucket.push(relative(root, file));
    missing.set(url, bucket);
  }
}

console.log(`html files: ${htmlFiles.length}`);
console.log(`missing targets: ${missing.size}`);
for (const [url, files] of missing.entries()) {
  console.error(`MISSING ${url} (${files.length} refs, e.g. ${files[0]})`);
}
if (missing.size) process.exitCode = 1;
