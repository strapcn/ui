import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { chromium } from 'playwright';

const dist = 'apps/docs/dist';
const catalog = JSON.parse(readFileSync('apps/docs/src/data/catalog.json'));
const failures = [];
function check(ok, message) {
  if (!ok) failures.push(message);
}

const url = catalog.nightly
  ? catalog.siteUrl + '/cdn/' + catalog.version
  : `https://cdn.jsdelivr.net/npm/strapcn@${catalog.version}/dist`;
check(catalog.baseUrl === url, `Installation URL does not point to the built assets: ${catalog.baseUrl}`);
const cdn = readFileSync(join(dist, 'guide/cdn/index.html'), 'utf8');
const install = readFileSync(join(dist, 'guide/installation/index.html'), 'utf8');
const home = readFileSync(join(dist, 'index.html'), 'utf8');
const robots = readFileSync(join(dist, 'robots.txt'), 'utf8');
if (process.env.STRAPCN_BUILD_CHANNEL)
  check(catalog.nightly === (process.env.STRAPCN_BUILD_CHANNEL === 'nightly'), 'Unexpected build channel');
check(catalog.bundle === '/downloads/strapcn-' + catalog.version + '.zip', 'Unexpected bundle name');
check(install.includes(catalog.bundle) && cdn.includes(catalog.bundle), 'Missing matching download link');
if (catalog.nightly) {
  check(/^nightly-[\da-f]{7,10}$/i.test(catalog.version), 'Invalid nightly version');
  check(robots.includes('Disallow: /') && home.includes('noindex, nofollow'), 'Nightly must be noindex');
  check(![home, cdn, install].some((page) => page.includes('strapcn@')), 'Nightly must not advertise npm pins');
  check(
    readFileSync(join(dist, 'llms.txt'), 'utf8').includes(catalog.siteUrl + catalog.bundle),
    'Stale nightly reference'
  );
} else {
  check(robots.includes('Allow: /') && home.includes('index, follow'), 'Release must remain indexable');
  check(install.includes('strapcn@' + catalog.version), 'Missing npm install version');
}
for (const { stem } of Object.values(catalog.editions)) {
  for (const suffix of ['.min.css', '.min.js', '.rtl.min.css']) {
    const file = stem + suffix;
    const bytes = readFileSync(join(dist, 'cdn', catalog.version, file));
    const sri = 'sha384-' + createHash('sha384').update(bytes).digest('base64');
    check(sri === catalog.integrity[file], `Integrity mismatch for ${file}`);
    if (suffix !== '.rtl.min.css') {
      check(cdn.includes(url + '/' + file) && cdn.includes(sri), `Missing install code for ${file}`);
    }
  }
}

let count = 0;
for (const { id, examples } of catalog.components) {
  const page = readFileSync(join(dist, id, 'index.html'), 'utf8');
  const readme = readFileSync(join('packages/catalog', id, 'README.md'), 'utf8');
  const index = readme.split('## Examples')[1]?.split('##')[0] || '';
  const listed = [...index.matchAll(/^(?:-|\|) \x60([^\x60]+)\x60/gm)].map((m) => m[1]);
  const ids = examples.map(({ id }) => id);
  check(ids.sort().join() === listed.sort().join(), `Stale README example list for ${id}`);
  for (const example of examples) {
    const key = id + '/' + example.id;
    const html = readFileSync(join(dist, example.preview), 'utf8');
    const markup = html.split('<main')[1]?.split('</main>')[0] || '';
    for (const [, target] of markup.matchAll(/\bhref="#([^"]+)"/g)) {
      check(markup.includes(` id="${target}"`), `Missing #${target} in ${key}`);
    }
    check(page.split(`data-example-id="${key}"`).length === 2, `Expected one example for ${key}`);
    check(page.includes(`data-copy-guide="${key}"`), `Missing copy instructions for ${key}`);
    for (const [form] of html.matchAll(/<form\b[^>]*>[\s\S]*?<\/form>/gi)) {
      if (!form.includes('name="message"')) continue;
      check(/^<form\b[^>]*method="post"/i.test(form), `Message sent by GET in ${key}`);
      if (form.includes('type="file"')) {
        check(form.includes('enctype="multipart/form-data"'), `Missing file encoding in ${key}`);
      }
      check(html.includes('Demo only. No message was sent.'), `Unsafe form preview in ${key}`);
    }
    count++;
  }
}
// Exercise the documented cross-origin install with the files from this build.
// An ordinary inline example runs before a deferred bundle unless it waits.
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 800 }, locale: 'en-US' });
  const consumer = 'http://127.0.0.1:4388/consumer';
  const assets = new Map();
  let fixture;
  let label;
  page.on('pageerror', (error) => failures.push(label + ' — ' + error.message));
  await page.route('**/*', async (route) => {
    const address = route.request().url();
    if (address === consumer) return route.fulfill({ body: fixture, contentType: 'text/html' });
    if (!assets.has(address)) return route.abort();
    return route.fulfill({ path: assets.get(address), headers: { 'Access-Control-Allow-Origin': '*' } });
  });
  for (const [edition, name, example] of [
    ['lite', 'input', 'inline'],
    ['components', 'datepicker', 'range-picker'],
    ['full', 'message-scroller', 'reference']
  ]) {
    label = name + '/' + example;
    const rows = JSON.parse(readFileSync(join('apps/docs/src/data/items/components', name + '.json')));
    const { html, js, css } = rows.find((row) => row.id === example);
    const stem = catalog.editions[edition].stem;
    const file = (type) => {
      const filename = stem + '.min.' + type;
      const asset = url + '/' + filename;
      assets.set(asset, join(dist, 'cdn', catalog.version, filename));
      return { asset, integrity: catalog.integrity[filename] };
    };
    const style = file('css'),
      script = file('js');
    fixture =
      '<!doctype html><html><head><link rel="stylesheet" crossorigin="anonymous" href="' +
      style.asset +
      '" integrity="' +
      style.integrity +
      '">' +
      '<style>' +
      css +
      '</style><script defer crossorigin="anonymous" src="' +
      script.asset +
      '" integrity="' +
      script.integrity +
      '"></script></head>' +
      '<body>' +
      html +
      '<script>' +
      js +
      '</script></body></html>';
    await page.goto(consumer);
    check(
      await page.evaluate(() => Boolean(window.strapcn && document.querySelector('link').sheet)),
      'Blocked install for ' + edition
    );
    if (name === 'datepicker') {
      const range = page.locator('#date-range-value');
      check(
        (await range.isVisible()) && (await range.innerText()) === 'Jan 20, 2026 - Feb 09, 2026',
        'Incorrect range display after deferred install'
      );
      const dates = await page.locator('#form-date-range').evaluate((form) => Object.fromEntries(new FormData(form)));
      check(dates.start_date === '2026-01-20' && dates.end_date === '2026-02-09', 'Incorrect range submission');
    }
    if (name === 'message-scroller') {
      await page.locator('#chat-demo-add').click();
      check(
        await page.locator('#chat-demo-status').evaluate((el) => !!el.textContent),
        'Missing scroller action after deferred install'
      );
    }
  }
  await page.route('**/previews/components/code-block/basic.html', (route) =>
    route.fulfill({ path: join(dist, 'previews/components/code-block/basic.html') })
  );
  await page.goto('http://127.0.0.1:4388/previews/components/code-block/basic.html');
  const text = await page.locator('pre code').textContent();
  check(text.includes('$ bun install\n$ bun run build'), 'Preview changed the literal text of the code block');
} finally {
  await browser.close();
}

if (failures.length) {
  console.error(failures.filter((line) => !line.startsWith('Missing copy')).join('\n'));
  throw new Error(`${failures.length} guide problems. First: ${failures[0]}`);
}
console.log(`Checked ${catalog.components.length} component guides, ${count} examples and all install bundles.`);
