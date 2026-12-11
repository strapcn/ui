import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { verifyShowcaseBrowser } from './check-showcase-browser.mjs';

const html = readFileSync('apps/docs/dist/showcase/index.html', 'utf8');
const css = readFileSync('apps/docs/dist/showcase/showcase.css', 'utf8');

const failures = [];
const expect = (condition, message) => {
  if (!condition) failures.push(message);
};

const cards = html.match(/<article class="sc-card\b/g)?.length ?? 0;
const columns = html.match(/class="showcase-col"/g)?.length ?? 0;
const navigation = html.match(/data-nav-group="/g)?.length ?? 0;

expect(cards === 19, `expected 19 showcase cards, found ${cards}`);
expect(columns === 5, `expected 5 showcase columns, found ${columns}`);
expect(navigation === 4, `expected 4 navigation cards, found ${navigation}`);

for (const label of [
  'Savings Targets',
  'Contribution History',
  'Claimable Balance',
  'Q2 Dividend Income',
  'Set a new milestone',
  'Payout Threshold',
  'Account Access',
  'Scan to connect your mobile device',
  'New Chat',
  'Change transfer limit',
  'Distribute Track',
  'Analytics',
  'Notifications',
  'Power Usage'
]) {
  expect(html.includes(`>${label}<`) || html.includes(`>${label}`), `missing card copy: ${label}`);
}

expect(css.includes('grid-template-columns: repeat(4, minmax(0, 1fr))'), 'missing the four-column desktop grid');
expect(css.includes('@media (max-width: 767.98px)'), 'missing the mobile breakpoint');
expect(css.includes('.showcase-fade'), 'missing the bottom fade overlay');

if (failures.length) {
  console.error(failures.map((failure) => `- ${failure}`).join('\n'));
  process.exit(1);
}

console.log(`showcase: ${cards} cards, ${columns} columns, ${navigation} navigation cards`);

// The production build can copy a public index.html even when the dev route returns 404.
const root = new URL('../apps/docs/', import.meta.url);
const require = createRequire(new URL('package.json', root));
const { dev } = await import(pathToFileURL(require.resolve('astro')).href);
const server = await dev({
  root,
  logLevel: 'error',
  // This one-shot route check doesn't edit files or need a project-wide watcher.
  vite: { server: { watch: null }, optimizeDeps: { entries: ['src/pages/**/*.astro'] } },
  server: { host: '127.0.0.1', port: 0 }
});
try {
  const origin = 'http://127.0.0.1:' + server.address.port;
  const homepage = await fetch(origin, { signal: AbortSignal.timeout(15000) });
  assert.equal(homepage.status, 200);
  const frames = (await homepage.text()).match(/<iframe\b[^>]*>/g) ?? [];
  const iframe = frames.find((tag) => tag.includes('data-preview-id="home-showcase"'));
  const src = iframe?.match(/\bsrc="([^"]+)"/)?.[1];
  assert.ok(src, 'Homepage is missing the showcase iframe source');
  const url = new URL(src, origin);
  assert.equal(url.searchParams.get('embed'), '1');
  const embedded = await fetch(url, { signal: AbortSignal.timeout(15000) });
  assert.equal(embedded.status, 200, url.pathname + ' must serve the iframe in dev');
  assert.equal((await embedded.text()).match(/<article class="sc-card\b/g)?.length, cards);
  await verifyShowcaseBrowser(origin);
  console.log('Homepage showcase iframe loads in the development server.');
} finally {
  await server.stop();
}
