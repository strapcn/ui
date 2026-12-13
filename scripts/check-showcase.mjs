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

// Check that the dashboard is in the homepage hero in both production and development.
function checkHome(html) {
  assert.doesNotMatch(html, /<iframe[^>]*showcase/);
  assert.match(html, /id="admin-template"/);
  assert.match(html, /href="\/preview\/admin\/default\/"/);
  assert.match(html, /id="contribute-title"/);
}
checkHome(readFileSync('apps/docs/dist/index.html', 'utf8'));
for (const name of ['admin/default', 'website/forma', 'website/pip-and-play']) {
  const guide = readFileSync(`apps/docs/dist/guide/${name}/index.html`, 'utf8');
  assert.ok(guide.includes(`href="/downloads/strapcn-${name.replace('/', '-')}.zip"`));
  assert.doesNotMatch(guide, /id="contribute-title"/);
}

const root = new URL('../apps/docs/', import.meta.url);
const require = createRequire(new URL('package.json', root));
const { dev } = await import(pathToFileURL(require.resolve('astro')).href);
const server = await dev({
  root,
  logLevel: 'error',
  // Use Astro's build-time ignore pattern to avoid watching the whole project for a read-only test.
  vite: { server: { watch: { ignored: ['**'] } }, optimizeDeps: { entries: ['src/pages/**/*.astro'] } },
  server: { host: '127.0.0.1', port: 0 }
});
try {
  const origin = 'http://127.0.0.1:' + server.address.port;
  // The first request also compiles Starlight and its dependencies on a cold Vite cache.
  const homepage = await fetch(origin, { signal: AbortSignal.timeout(90000) });
  assert.equal(homepage.status, 200);
  checkHome(await homepage.text());
  const showcase = await fetch(origin + '/showcase/', { signal: AbortSignal.timeout(15000) });
  assert.equal(showcase.status, 200);
  assert.equal((await showcase.text()).match(/<article class="sc-card\b/g)?.length, cards);
  const admin = await fetch(origin + '/admin/default/', { signal: AbortSignal.timeout(15000) });
  assert.equal(admin.status, 200, 'Admin must load in the development server');
  assert.match(await admin.text(), /<h1>Dashboard<\/h1>/);
  const tasks = await fetch(origin + '/admin/default/tasks/');
  assert.equal(tasks.status, 200);
  assert.match(await tasks.text(), /TASK-9366/);
  await verifyShowcaseBrowser(origin);
  console.log('Homepage admin preview, standalone showcase and admin example load in the development server.');
} finally {
  await server.stop();
}
