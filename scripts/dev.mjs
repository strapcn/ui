import { spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { watch, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { publicAssets } from '../apps/docs/build/channel.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const docs = path.join(root, 'apps/docs');
const args = process.argv.slice(2);
// Serve the working tree even when the package version is already published.
process.env.STRAPCN_BUILD_CHANNEL = 'nightly';
process.env.STRAPCN_BUILD_ID ||= randomBytes(5).toString('hex');
const port =
  args.find((arg) => arg.startsWith('--port='))?.slice(7) ??
  (args.includes('--port') ? args[args.indexOf('--port') + 1] : '4321');
process.env.STRAPCN_NIGHTLY_URL ??= 'http://127.0.0.1:' + port;
const watchers = [];
let astro,
  building,
  timer,
  navigation,
  stopping = false;
let pendingAssets = true,
  pendingDocs = true,
  initial = true;

function runBun(args) {
  return new Promise((resolve, reject) => {
    const child = spawn('bun', args, { cwd: root, stdio: 'inherit' });
    building = child;
    child.once('error', reject);
    child.once('exit', (code) => {
      building = undefined;
      code === 0 ? resolve() : reject(new Error('bun ' + args.join(' ') + ' exited with ' + code));
    });
  });
}
function shutdown(code = 0) {
  stopping = true;
  clearTimeout(timer);
  for (const watcher of watchers) watcher.close();
  building?.kill();
  astro?.kill();
  process.exitCode = code;
}
function startAstro() {
  const child = spawn(process.execPath, [path.join(docs, 'node_modules/astro/bin/astro.mjs'), 'dev', ...args], {
    cwd: docs,
    stdio: 'inherit'
  });
  astro = child;
  child.once('error', (e) => {
    console.error(e);
    shutdown(1);
  });
  child.once('exit', (code) => {
    if (astro === child && !stopping) shutdown(code ?? 1);
  });
}
async function refreshServer() {
  const { components, blocks } = JSON.parse(readFileSync(path.join(docs, 'src/data/catalog.json'), 'utf8'));
  const menu = JSON.stringify([...components, ...blocks].map((i) => [i.id, i.title, i.categories, i.order]));
  if (astro && navigation !== menu) {
    const old = astro;
    astro = undefined;
    await new Promise((resolve) => {
      old.once('exit', resolve);
      old.kill();
    });
  }
  navigation = menu;
  if (!astro && !stopping) startAstro();
}
let draining = false;
async function drain() {
  if (draining || stopping) return;
  draining = true;
  try {
    while (pendingDocs && !stopping) {
      const assets = pendingAssets;
      pendingDocs = pendingAssets = false;
      try {
        if (assets) await runBun(['run', 'build:assets']);
        await runBun(['apps/docs/build/generate.mjs', ...(initial ? [] : ['--dev'])]);
        await refreshServer();
        initial = false;
      } catch (e) {
        if (stopping) break;
        console.error(e.message + '. Watching for the next source change.');
        pendingAssets ||= assets;
      }
    }
  } finally {
    draining = false;
  }
}
function changed(assets) {
  pendingDocs = true;
  pendingAssets ||= assets;
  clearTimeout(timer);
  timer = setTimeout(drain, 180);
}
// Watch author-owned trees. Build outputs and installed packages sit outside these roots.
const sources = [
  ['packages/catalog/components', true],
  ['packages/catalog/blocks', true],
  ['packages/catalog/shared', true],
  ['packages/catalog', false],
  ['packages/strapcn/src', true],
  ['packages/strapcn/build', true],
  ['packages/strapcn', false],
  ['apps/docs/build', true],
  ['apps/docs/public', true],
  ['examples/admin', true],
  ['examples/website', true],
  ['.', false]
];
for (const [base, recursive] of sources) {
  watchers.push(
    watch(path.join(root, base), { recursive }, (event, name) => {
      if (!name) return;
      const rel = String(name).split(path.sep).join('/');
      if (base === 'apps/docs/public') {
        if (publicAssets.includes(rel.split('/')[0])) changed(false);
        return;
      }
      if (!recursive && !['catalog.mjs', 'build.mjs', 'package.json', 'CHANGELOG.md'].includes(rel)) return;
      const featureFolder = /^packages\/catalog\/(components|blocks)$/.test(base) && /^[\w-]+$/.test(rel);
      if (!/\.(?:js|mjs|scss|css|mdx?|json|html|webp)$/.test(rel) && !(event === 'rename' && featureFolder)) return;
      const docsOnly =
        base === 'apps/docs/build' ||
        base === 'examples/admin' ||
        base === 'examples/website' ||
        base === '.' ||
        (base.startsWith('packages/catalog/') && (/\.mdx?$/.test(rel) || /\/examples\/.*\.css$/.test(rel)));
      changed(!docsOnly);
    })
  );
}
for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, () => shutdown());
await drain();
