import assert from 'node:assert/strict';
import { mkdir, mkdtempDisposable, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import { routes } from '../examples/website/site.mjs';
import pkg from '../packages/strapcn/package.json' with { type: 'json' };

const require = createRequire(new URL('../apps/docs/package.json', import.meta.url));
const JSZip = require('jszip');
const dist = path.resolve(process.argv[2] || 'apps/docs/dist');
const zip = await JSZip.loadAsync(await readFile(path.join(dist, 'downloads/strapcn-website.zip')), {
  checkCRC32: true
});
const files = new Map();
for (const [file, entry] of Object.entries(zip.files)) {
  assert.match(file, /^(?:[\w-]+\/)*[\w.-]+$/);
  const contents = await entry.async('nodebuffer');
  files.set(file, contents);
  if (!file.endsWith('.html') && !['LICENSE', 'THIRD_PARTY_NOTICES.md', 'README.md'].includes(file)) {
    assert.ok(contents.equals(await readFile(path.join(dist, 'website', file))), file + ' matches the deployed asset');
  }
}
assert.equal(routes.length, 15);
assert.equal([...files.keys()].filter((name) => name.endsWith('.html')).length, routes.length);
const bundle = ['strapcn.lite.min.css', 'strapcn.lite.min.js'];
assert.deepEqual(
  [...files.keys()].filter((name) => name.startsWith('assets/strapcn.')).sort(),
  bundle.map((name) => 'assets/' + name)
);
for (const name of bundle) {
  const lite = await readFile(path.join(dist, 'cdn', pkg.version, name));
  assert.ok(files.get('assets/' + name).equals(lite), name + ' matches the published Lite build');
}
for (const file of ['LICENSE', 'THIRD_PARTY_NOTICES.md', 'assets/inter-LICENSE.txt', 'assets/remixicon-LICENSE.txt'])
  assert.ok(files.has(file));
for (const route of routes) {
  const file = path.posix.join(route, 'index.html');
  const html = files.get(file).toString();
  for (const [, src] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (src.startsWith('mailto:') || src.startsWith('#')) continue;
    assert.ok(
      !src.startsWith('/') && files.has(path.posix.join(path.posix.dirname(file), src.split('?')[0])),
      file + ' has a relative local target for ' + src
    );
  }
}

const channel = process.env.STRAPCN_BROWSER_CHANNEL;
const folder = await mkdtempDisposable(path.join(tmpdir(), 'strapcn-website-'));
const browser = await chromium.launch(channel ? { channel } : {});
try {
  // Opening real files catches origin and font errors that a local HTTP server masks.
  for (const [name, bytes] of files) {
    const file = path.resolve(folder.path, name);
    assert.ok(file.startsWith(folder.path + path.sep));
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, bytes);
  }
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    colorScheme: 'light',
    reducedMotion: 'reduce',
    hasTouch: true
  });
  page.setDefaultTimeout(10000);
  const origin = 'http://localhost';
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('response', (response) => {
    if (response.status() >= 400) errors.push(response.url());
  });
  page.on('requestfailed', (request) => {
    if (!request.failure()?.errorText.includes('ABORTED')) errors.push(request.url());
  });
  await page.route(/^https?:/, async (r) => {
    const url = new URL(r.request().url());
    if (url.origin !== origin) return r.abort();
    const file = url.pathname.slice(1) + (url.pathname.endsWith('/') ? 'index.html' : '');
    if (!file.startsWith('website/')) return r.fulfill({ status: 404 });
    return r.fulfill({ path: path.join(dist, file) });
  });
  const loc = (selector) => page.locator(selector);
  const click = (selector) => loc(selector).click();
  const press = (key) => page.keyboard.press(key);
  const fits = async (label) =>
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), label);
  for (const hosted of [false, true]) {
    const address = (slug) =>
      hosted
        ? origin + '/website/' + (slug ? slug + '/' : '')
        : pathToFileURL(path.join(folder.path, slug, 'index.html')).href;
    const go = (slug) => page.goto(address(slug));
    const onPage = (slug) => page.waitForURL((url) => url.href.split('?')[0] === address(slug));
    await page.setViewportSize({ width: 1440, height: 900 });
    await go('');
    assert.equal(await loc('.carousel-item.active').getAttribute('data-name'), 'Fir Ridge House');
    await click('[data-bs-slide=next]');
    await loc('.featured-project:has-text("Tide Inn")').waitFor();
    await click('.featured-project');
    await page.waitForURL(address('projects/tide-inn'));
    await click('.enlarge');
    await loc('#photo[open]').waitFor();
    await press('Escape');
    await loc('.enlarge:focus').waitFor();
    await click('.back');
    await click('[data-filter=Hospitality]');
    assert.equal(await loc('.project-card:visible').count(), 2);
    await click('[data-filter=Community]');
    assert.equal(await loc('[data-count]').textContent(), '1 project');
    await click('[data-filter=All]');
    assert.equal(await loc('.project-card:visible').count(), 6);
    await go('');
    await loc('summary').nth(1).click();
    assert.equal(await loc('details[open]').count(), 1);
    assert.ok((await loc('details[open] summary').innerText()).includes('Interior design'));
    await click('#mode');
    await loc('.mast nav').getByText('Services', { exact: true }).click();
    await onPage('services');
    assert.equal(await loc('html').getAttribute('data-bs-theme'), 'dark');
    await click('#mode');
    await loc('.service .more').nth(1).click();
    await onPage('contact');
    assert.equal(await loc('#service').inputValue(), 'Interior design');
    await click('[type=submit]');
    assert.equal(await loc('#draft').isVisible(), false);
    await loc('#full-name').fill('Sam Grey');
    await loc('#email').fill('sam@example.org');
    await loc('#message').fill('Light & shade? A new room.');
    await click('[type=submit]');
    const draft = loc('#draft[open]');
    await draft.waitFor();
    const mail = new URL(await loc('[data-mail]').getAttribute('href'));
    assert.equal(mail.protocol, 'mailto:');
    assert.ok(mail.searchParams.get('body').includes('Light & shade? A new room.'));
    assert.ok(mail.searchParams.get('subject').includes('Interior design'));
    await press('Escape');
    await draft.waitFor({ state: 'hidden' });
    await page.setViewportSize({ width: 390, height: 844 });
    await loc('#menu').tap();
    await loc('#navigation[open]').waitFor();
    await press('Escape');
    await loc('#menu:focus').waitFor();
    await loc('#menu').tap();
    await loc('#navigation nav a').getByText('Journal', { exact: true }).tap();
    await onPage('journal');
    await loc('.notes a').first().tap();
    await loc('article .prose').waitFor();
    await click('article .more');
    await onPage('journal/materials-in-daylight');
    for (const slug of routes) {
      await go(slug);
      assert.equal(await loc('h1').count(), 1);
      const assets = await loc('link[rel="stylesheet"][href*="strapcn."], script[src*="strapcn."]').evaluateAll(
        (nodes) => nodes.map((node) => new URL(node.href || node.src).pathname.split('/').pop())
      );
      assert.deepEqual(assets, bundle, address(slug) + ' loads only the Lite pair');
      await page.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all(
          [...document.images].map((img) => {
            img.loading = 'eager';
            return img.decode();
          })
        );
      });
      await fits(slug);
    }
    for (const width of [320, 768, 880, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      await go('');
      await fits('Home at ' + width);
      assert.ok(
        await loc('.feature-copy').evaluate(
          (node) => node.offsetTop > 0 && node.offsetWidth < node.closest('.feature').clientWidth
        )
      );
    }
  }
  assert.deepEqual(errors, []);
  console.log(
    'Website template passed for ' +
      routes.length +
      ' pages, gallery, filters, mobile menu, themes, journal and email drafts.'
  );
} finally {
  await browser.close();
  await folder.remove();
}
