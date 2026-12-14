import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { templates } from '../../apps/docs/build/templates.mjs';
import { check, hash, json, production, read, response, retryRead } from './common.mjs';

const JSZip = createRequire(new URL('../../apps/docs/package.json', import.meta.url))('jszip');

export async function checkSite(origin, root, version) {
  const dist = path.join(root, 'apps/docs/dist');
  const base = `https://cdn.jsdelivr.net/npm/strapcn@${version}/dist/`;
  const archive = `strapcn-${version}.zip`;
  const tests = [];
  function verify(url, fn) {
    tests.push(async () => {
      const res = await response(origin + url);
      check(res.status === 200 && fn(Buffer.from(await res.arrayBuffer())), 'Unexpected content at ' + origin + url);
    });
  }
  function html(url, ...items) {
    verify(url, (buf) => items.every((item) => buf.includes(item)));
  }
  function equal(url) {
    verify(url, (buf) => buf.equals(readFileSync(path.join(dist, url))));
  }
  html('/', base, '/guide/templates/');
  html('/guide/installation/', base, archive);
  html('/guide/cdn/', base, archive);
  html('/resources/changelog/', '/releases/tag/v' + version);
  html('/guide/templates/', ...templates.map((t) => t.archive));
  html('/llms.txt', archive);
  html('/llms-full.txt', base);
  html('/showcase/', base);
  tests.push(async () => {
    const url = origin + '/sitemap.xml';
    const res = await fetch(url, { method: 'HEAD', redirect: 'manual', signal: AbortSignal.timeout(45000) });
    check(
      res.status === 301 && new URL(res.headers.get('location'), url).href === origin + '/sitemap-index.xml',
      'Expected a 301 redirect to /sitemap-index.xml from ' + url
    );
  });
  html('/sitemap-index.xml', '<sitemapindex', '/sitemap-0.xml</loc>');
  html('/sitemap-0.xml', '/guide/templates/');
  verify('/pagefind/pagefind-entry.json', (buf) => JSON.parse(buf).languages);
  for (const t of templates) {
    const stem = t.edition === 'strapcn' ? 'strapcn' : 'strapcn.' + t.edition;
    html(t.source, base + stem + '.min.css', base + stem + '.min.js', 'integrity=');
    html('/preview' + t.source, t.source);
    html(t.docs, t.archive);
    equal('/downloads/' + t.archive);
  }
  for (const entry of json(path.join(root, 'releases/history.json'))) {
    verify('/downloads/strapcn-' + entry.version + '.zip', (buf) => hash(buf) === entry.sha256);
    for (const stem of ['strapcn', 'strapcn.components', 'strapcn.lite'])
      for (const suffix of ['.min.css', '.rtl.min.css', '.min.js'])
        equal('/cdn/' + entry.version + '/' + stem + suffix);
  }
  for (let i = 0; i < tests.length; i += 4) await Promise.all(tests.slice(i, i + 4).map((t) => t()));
  console.log('Verified ' + tests.length + ' URLs at ' + origin);
}

export async function checkBrowser(root, version) {
  const origin = production;
  const browser = await chromium.launch(
    process.env.STRAPCN_BROWSER_CHANNEL ? { channel: process.env.STRAPCN_BROWSER_CHANNEL } : {}
  );
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true });
    page.setDefaultTimeout(25000);
    const base = `https://cdn.jsdelivr.net/npm/strapcn@${version}/dist/`;
    const hits = new Set();
    page.on('response', (r) => {
      if (r.status() === 200) hits.add(r.url());
    });
    await page.route('**/*', (r) => {
      const url = r.request().url();
      return url.startsWith(origin + '/') || url.startsWith(base) ? r.continue() : r.abort();
    });
    await page.goto(origin + '/guide/installation/');
    await page.locator('header.header').getByRole('button', { name: 'Search', exact: true }).tap();
    const dialog = page.locator('site-search dialog[open]');
    await dialog.locator('.pagefind-ui__search-input').fill('changelog');
    await dialog.locator('.pagefind-ui__result-link[href*="/resources/changelog/"]').first().tap();
    await page.waitForURL('**/resources/changelog/**');
    const selector = 'main .sl-markdown-content';
    const local = read(path.join(root, 'apps/docs/dist/resources/changelog/index.html'));
    const same = await page.locator(selector).evaluate((node, html) => {
      const doc = new DOMParser().parseFromString(html, 'text/html');
      const text = (el) => el.textContent.replace(/\s+/g, ' ').trim();
      return text(node) === text(doc.querySelector('main .sl-markdown-content'));
    }, local);
    check(same, 'The live changelog differs from the built changelog.');
    for (const t of templates) {
      hits.clear();
      await page.goto(origin + t.source);
      await page.waitForFunction(() => !!window.strapcn);
      const stem = t.edition === 'strapcn' ? 'strapcn' : 'strapcn.' + t.edition;
      for (const ext of ['.min.css', '.min.js'])
        check(hits.has(base + stem + ext), 'Missing jsDelivr response for ' + t.source);
    }
    const item = templates.find((t) => t.edition === 'lite');
    const res = await response(origin + '/downloads/' + item.archive);
    const zip = await JSZip.loadAsync(await res.arrayBuffer(), { checkCRC32: true });
    const offline = 'https://offline.test/';
    await page.unrouteAll({ behavior: 'wait' });
    await page.route('**/*', async (r) => {
      const url = r.request().url();
      const file = url.startsWith(offline) && zip.file(new URL(url).pathname.slice(1));
      if (!file) return r.abort();
      const types = {
        html: 'text/html',
        js: 'text/javascript',
        css: 'text/css',
        webp: 'image/webp',
        svg: 'image/svg+xml',
        woff2: 'font/woff2'
      };
      await r.fulfill({ body: await file.async('nodebuffer'), contentType: types[file.name.split('.').pop()] });
    });
    hits.clear();
    await page.goto(offline + 'index.html');
    await page.waitForFunction(() => !!window.strapcn);
    for (const ext of ['.min.css', '.min.js'])
      check(
        [...hits].some((url) => url.startsWith(offline) && url.endsWith('strapcn.lite' + ext)),
        'Missing offline fallback ' + ext
      );
    console.log('Verified search, changelog, template CDN requests and an offline ZIP.');
  } finally {
    await browser.close();
  }
}

export async function deployment(root, version) {
  try {
    await retryRead('Dokploy and the CDN cache', () => checkSite(production, root, version), 12);
    await checkBrowser(root, version);
  } catch (error) {
    for (const suffix of ['', '?release=' + version + '-' + Date.now()]) {
      const res = await response(production + '/' + suffix);
      console.log(
        res.url,
        res.headers.get('cdn-cache'),
        res.headers.get('last-modified'),
        (await res.text()).includes('strapcn@' + version + '/')
      );
    }
    console.error('Inspect Dokploy and Bunny before resuming. Never move the release tag.');
    throw error;
  }
}
