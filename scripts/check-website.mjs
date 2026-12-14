import { routeCdn, cdn, catalog } from './route-cdn.mjs';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { once } from 'node:events';
import { mkdir, mkdtempDisposable, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import { websites } from '../apps/docs/build/templates.mjs';

const require = createRequire(new URL('../apps/docs/package.json', import.meta.url));
const JSZip = require('jszip');
const dist = path.resolve(process.argv[2] || 'apps/docs/dist');
const schoolDate = '2026-12-12T00:00:00Z';
for (const site of websites) await checkWebsite(site);

async function checkWebsite({ routes, slug, name, source, fonts, blogIndex, archiveModules = [] }) {
  const zip = await JSZip.loadAsync(await readFile(path.join(dist, 'downloads/strapcn-website-' + slug + '.zip')), {
    checkCRC32: true
  });
  const files = new Map();
  for (const [file, entry] of Object.entries(zip.files)) {
    assert.match(file, /^(?:[\w-]+\/)*[\w.-]+$/);
    const contents = await entry.async('nodebuffer');
    files.set(file, contents);
    if (file.endsWith('.mjs')) {
      assert.ok(
        archiveModules.includes(file) || (archiveModules.length && ['shared/site.mjs', 'shared/cdn.mjs'].includes(file))
      );
      await assert.rejects(readFile(path.join(dist, 'website', slug, file)), { code: 'ENOENT' });
    } else if (!file.endsWith('.html') && !['LICENSE', 'THIRD_PARTY_NOTICES.md', 'README.md'].includes(file)) {
      assert.ok(
        contents.equals(await readFile(path.join(dist, 'website', slug, file))),
        file + ' matches the deployed asset'
      );
    }
  }
  assert.equal(routes.length, { forma: 15, 'pip-and-play': 11 }[slug] ?? routes.length);
  for (const file of archiveModules) assert.ok(files.has(file));
  assert.ok(routes.includes(blogIndex), name + ' needs a blog index');
  const posts = routes.filter((route) => route.startsWith(blogIndex + '/'));
  assert.ok(posts.length, name + ' needs an individual blog post');
  for (const font of fonts ?? ['inter']) assert.ok(files.has('assets/' + font + '-LICENSE.txt'));
  assert.equal([...files.keys()].filter((name) => name.endsWith('.html')).length, routes.length);
  const bundle = ['strapcn.lite.min.css', 'strapcn.lite.min.js'];
  assert.deepEqual(
    [...files.keys()].filter((name) => name.startsWith('assets/strapcn.')).sort(),
    bundle.map((name) => 'assets/' + name)
  );
  for (const name of bundle) {
    const lite = await readFile(path.join(dist, 'cdn', catalog.version, name));
    assert.ok(files.get('assets/' + name).equals(lite), name + ' matches the published Lite build');
  }
  for (const file of ['LICENSE', 'THIRD_PARTY_NOTICES.md', 'assets/inter-LICENSE.txt', 'assets/remixicon-LICENSE.txt'])
    assert.ok(files.has(file));
  for (const route of routes) {
    const file = path.posix.join(route, 'index.html');
    const html = files.get(file).toString();
    for (const asset of bundle) {
      assert.ok(html.includes(cdn + asset), file + ' references ' + asset);
    }
    for (const [, src] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      if (bundle.some((name) => src === cdn + name)) continue;
      if (src.startsWith('mailto:') || src.startsWith('#') || /^tel:\+\d{7,15}$/.test(src)) continue;
      assert.ok(
        !src.startsWith('/') && files.has(path.posix.join(path.posix.dirname(file), src.split(/[?#]/)[0])),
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
      if (!url.pathname.startsWith(source) && !url.pathname.startsWith('/cdn/' + catalog.version + '/'))
        return r.fulfill({ status: 404 });
      return r.fulfill({ path: path.join(dist, file) });
    });
    await routeCdn(page);
    const loc = (selector) => page.locator(selector);
    const click = (selector) => loc(selector).click();
    const press = (key) => page.keyboard.press(key);
    const fits = async (label) =>
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), label);
    if (slug === 'pressroom') await page.clock.setFixedTime(new Date(schoolDate));
    for (const hosted of [false, true]) {
      const address = (slug) =>
        hosted
          ? origin + source + (slug ? slug + '/' : '')
          : pathToFileURL(path.join(folder.path, slug, 'index.html')).href;
      const go = (slug) => page.goto(address(slug));
      const onPage = (slug) => page.waitForURL((url) => url.href.split('?')[0] === address(slug));
      await page.setViewportSize({ width: 1440, height: 900 });
      await go('');
      const exercise = {
        forma: checkForma,
        'pip-and-play': checkPip,
        mira: checkMira,
        relay: checkRelay,
        oliva: checkOliva,
        roam: checkRoam,
        fern: checkFern,
        pressroom: checkPressroom,
        hearth: checkHearth,
        common: checkCommon
      }[slug];
      if (exercise) await exercise({ page, loc, click, press, go, onPage, address });
      for (const slug of routes) {
        await go(slug);
        assert.equal(await loc('h1').count(), 1);
        if (slug === blogIndex || posts.includes(slug)) {
          // Offline sites can carry their colour mode and other state in the query string.
          const links = await loc('main a[href]').evaluateAll((items) =>
            items.map((link) => link.href.split(/[?#]/)[0])
          );
          for (const target of slug === blogIndex ? posts : [blogIndex]) {
            assert.ok(links.includes(address(target)), address(slug) + ' must link to ' + target);
          }
        }
        const assets = await loc('link[rel="stylesheet"][href*="strapcn."], script[src*="strapcn."]').evaluateAll(
          (nodes) => nodes.map((node) => node.href || node.src)
        );
        const hostedAssets = new URL(catalog.previewUrl + '/', origin).href;
        for (const asset of assets) assert.ok(asset.startsWith(hosted ? hostedAssets : 'file:'), asset);
        assert.deepEqual(
          assets.map((asset) => new URL(asset).pathname.split('/').pop()),
          bundle,
          address(slug) + ' loads only the Lite pair'
        );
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
        if (width === 320 && (await loc('[data-site]').count())) {
          await click('#menu');
          await loc('#navigation[open]').waitFor();
          await press('Escape');
          await loc('#navigation').waitFor({ state: 'hidden' });
          const theme = await loc('html').getAttribute('data-bs-theme');
          await click('#mode');
          assert.notEqual(await loc('html').getAttribute('data-bs-theme'), theme);
          await click('#mode');
        }
        if (slug === 'forma' && width === 320) {
          await page.addStyleTag({ content: '.mast :is(.wordmark, .action) { letter-spacing: 0.04em }' });
          await fits('Forma with wider type at 320px');
        }
        if (slug === 'forma')
          assert.ok(
            await loc('.feature-copy').evaluate(
              (node) => node.offsetTop > 0 && node.offsetWidth < node.closest('.feature').clientWidth
            )
          );
        for (const route of [blogIndex, posts[0]]) {
          await go(route);
          await fits(route + ' at ' + width);
        }
      }
    }
    assert.deepEqual(errors, []);
    if (slug === 'mira') await checkMiraInbox(browser, folder.path);
    if (slug === 'relay') await checkRelayInbox(browser, folder.path);
    if (slug === 'oliva') await checkOlivaBookings(browser, folder.path);
    if (slug === 'roam') await checkRoamOrders(browser, folder.path);
    if (slug === 'fern') await checkFernEnquiries(browser, folder.path);
    if (slug === 'hearth') await checkHearthDiary(browser, folder.path);
    if (slug === 'common') await checkCommonDesk(browser, folder.path);
    if (slug === 'pressroom') await checkPressroomServer(browser, folder.path);
    console.log(name + ' passed for ' + routes.length + ' hosted and offline pages, layouts and interactions.');
  } finally {
    await browser.close();
    await folder.remove();
  }
}

async function checkDraft(page, expected) {
  const form = page.locator('form.request');
  await form.locator('[name=name]').fill('Alex Smith');
  await form.locator('[name=email]').fill('alex@example.com');
  await form.locator('[type=submit]').click();
  await form.locator('dialog[open]').waitFor();
  assert.match(await form.locator('dialog textarea').inputValue(), expected);
  const email = new URL(await form.locator('[data-mail]').getAttribute('href'));
  assert.equal(email.protocol, 'mailto:');
  assert.equal(email.searchParams.get('body'), await form.locator('dialog textarea').inputValue());
  await page.keyboard.press('Escape');
}

async function checkMira({ page, loc, click, go, onPage }) {
  await click('#services a[href*="workshop"]');
  await onPage('hire');
  assert.equal(await loc('[name=role]').inputValue(), 'A workshop facilitator');
  assert.match(await loc('#prompt').textContent(), /workshop/);
  await go('work');
  await click('[data-filter=systems]');
  assert.equal(await loc('.piece:visible').count(), 1);
  await click('.piece:visible');
  await onPage('work/cove');
  await click('#save');
  await loc('#outcome').filter({ hasText: 'Unable to save' }).waitFor();
  await loc('#response').selectOption('Success');
  await click('#save');
  await loc('#outcome').filter({ hasText: 'Saved.' }).waitFor();
  await go('work/folio');
  await click('[name=shipping][value="5"]');
  assert.equal(await loc('#total').textContent(), '£17');
  await go('work/stride');
  await click('#rest');
  assert.equal(await loc('#distance').textContent(), '18.8 km');
  await click('#rest');
  assert.equal(await loc('#distance').textContent(), '24.8 km');
  await go('work/airtime');
  await click('#play');
  await loc('#playing').filter({ hasText: 'Playing · Night Shift' }).waitFor();
  await click('[data-show="1"]');
  assert.match(await loc('#playing').textContent(), /Night Shift/);
  await click('#play');
  await loc('#playing').filter({ hasText: 'Playing · Soft Focus' }).waitFor();
  await click('#stop');
  assert.match(await loc('#playing').textContent(), /stopped/);
  await go('notes');
  await click('[data-filter=Code]');
  assert.equal(await loc('.entry:visible').count(), 2);
  await loc('#find').fill('live radio');
  assert.equal(await loc('.entry:visible').count(), 1);
  await loc('#find').fill('does not exist');
  assert.match(await loc('#matches').textContent(), /No matching/);
  await click('#clear');
  assert.equal(await loc('.entry:visible').count(), 6);
  await go('playground');
  await loc('#word').fill('Sample');
  assert.equal(await loc('#sample').textContent(), 'Sample');
  await loc('#weight').press('ArrowRight');
  assert.match(await loc('#font-code').textContent(), /font-weight: 660/);
  await click('#swap');
  assert.equal(await loc('#ink').inputValue(), '#bde8c6');
  await click('#original');
  assert.equal(await loc('#ink').inputValue(), '#251d1a');
  await page.setViewportSize({ width: 320, height: 800 });
  await loc('#word').fill('WWWWWWWWWWWWWWWWWWWWWWWW');
  await page.waitForFunction(
    () =>
      document.documentElement.scrollWidth <= innerWidth + 1 &&
      document.querySelector('#sample').scrollWidth <= document.querySelector('.specimen').clientWidth
  );
  await click('#reset');
  assert.equal(await loc('#sample').textContent(), 'Studio');
  await go('resume');
  assert.match(await loc('[download]').getAttribute('href'), /mira-sen\.pdf$/);
  assert.match(await downloaded(page, '#contact'), /FN:Mira Sen/);
  await go('hire');
  await loc('[name=role]').selectOption('A full-time designer');
  assert.equal(await loc('#range').textContent(), 'Salary range');
  await loc('[name=details]').fill('Join the product team.');
  await checkDraft(page, /A full-time designer/);
  await click('form.request [type=submit]');
  assert.match(await downloaded(page, '#download-brief'), /Join the product team/);
  await click('#edit');
  await page.setViewportSize({ width: 1440, height: 900 });
}

async function checkMiraInbox(browser, directory) {
  const config = path.join(directory, 'profile.mjs');
  const original = await readFile(config, 'utf8');
  await writeFile(
    config,
    original.replace('hello@mira.example', 'design@example.com').replace("pdf: 'mira-sen.pdf'", "pdf: ''")
  );
  execFileSync(process.execPath, [path.join(directory, 'build.mjs')], { cwd: directory });
  const resume = await readFile(path.join(directory, 'resume/index.html'), 'utf8');
  assert.doesNotMatch(resume, /mira-sen\.pdf/);
  assert.match(resume, /design@example.com/);
  const script = path.join(directory, 'server.mjs');
  const { createPortfolio } = await import(pathToFileURL(script).href);
  const folder = path.join(directory, 'private');
  const command = (...args) =>
    execFileSync(process.execPath, [script, ...args], {
      env: { ...process.env, MIRA_DATA: folder },
      encoding: 'utf8',
      stdio: 'pipe'
    });
  const server = createPortfolio(folder);
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const url = 'http://127.0.0.1:' + server.address().port;
  const page = await browser.newPage({ viewport: { width: 390, height: 840 } });
  page.setDefaultTimeout(8000);
  try {
    for (const file of ['server.mjs', 'profile.mjs', 'private/inbox.sqlite'])
      assert.equal((await fetch(url + '/' + file)).status, 404);
    assert.equal((await fetch(url + '/enquiries')).status, 405);
    assert.equal(
      (await fetch(url + '/enquiries', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' }))
        .status,
      422
    );
    await page.goto(url + '/hire/');
    await page.fill('[name=name]', 'Alex Smith');
    await page.fill('[name=email]', 'alex@example.com');
    await page.fill('[name=details]', 'Design an editorial site.');
    await page.click('form.request [type=submit]');
    const posted = page.waitForRequest(url + '/enquiries');
    await page.click('#submit-enquiry');
    await page.locator('#review-title').filter({ hasText: 'Enquiry received' }).waitFor();
    const body = (await posted).postData();
    assert.equal(
      (await fetch(url + '/enquiries', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body }))
        .status,
      200
    );
    const queue = JSON.parse(command('list'));
    assert.equal(queue.length, 1);
    assert.equal(queue[0].details, 'Design an editorial site.');
    command('remove', String(queue[0].id));
    assert.deepEqual(JSON.parse(command('list')), []);
  } finally {
    await page.close();
    await new Promise((resolve) => server.close(resolve));
  }
}

async function checkRelay({ page, loc, click, go, onPage }) {
  await click('#send');
  assert.equal(await loc('#count').textContent(), '5 events');
  await click('#events button:has-text("503 Retry")');
  const original = await loc('#event-json').textContent();
  await click('#retry');
  assert.equal(await loc('#history li').count(), 2);
  assert.equal(await loc('#event-json').textContent(), original);
  assert.equal(await loc('#retry').isVisible(), false);
  await click('#inspector [data-close]');
  assert.equal(await loc('#count').textContent(), '5 events');
  await click('[data-step="1"]');
  assert.equal(await loc('#trace-state').textContent(), 'Filtered');
  await click('.band a.action');
  await onPage('studio');
  assert.equal(await loc('#recipe').inputValue(), 'stock');
  assert.equal(await loc('#receiver').inputValue(), 'down');
  await click('#deliver');
  assert.equal(await loc('#state').textContent(), 'Failed');
  await loc('#receiver').selectOption('ready');
  await click('.record button.action');
  assert.equal(await loc('#state').textContent(), 'Delivered');
  assert.match(await loc('.record summary').textContent(), /2 attempts/);
  await click('#deliver');
  assert.equal(await loc('#state').textContent(), 'Duplicate');
  await click('#alternate');
  await click('#deliver');
  assert.equal(await loc('#state').textContent(), 'Stale');
  const log = JSON.parse(await downloaded(page, '#save-history'));
  assert.deepEqual(
    log.map((row) => row.state),
    ['Stale', 'Duplicate', 'Delivered']
  );
  assert.deepEqual(
    log[2].attempts.map((a) => a.status),
    [503, 200]
  );
  await click('[data-status=Skipped]');
  assert.equal(await loc('.record').count(), 2);
  await click('#clear-history');
  await click('#confirm-clear');
  assert.equal(await loc('.record').count(), 0);
  await loc('#recipe').selectOption('orders');
  const event = JSON.parse(await downloaded(page, '#save-json'));
  const source = await downloaded(page, '#mapper');
  const { mapEvent } = await import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'));
  assert.equal(mapEvent(event).payload.data.reference, 'B-438');
  event.data.quantity = 0;
  assert.equal(mapEvent(event).state, 'Invalid');
  await loc('#import').setInputFiles({
    name: 'order.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(event))
  });
  await page.waitForFunction(() => document.querySelector('#payload').value.includes('"quantity":0'));
  await click('#deliver');
  assert.equal(await loc('#state').textContent(), 'Invalid');
  assert.equal(await loc('.record').count(), 0);

  await go('pricing');
  await click('[data-term="12"]');
  assert.equal(await loc('[data-cost="30"]').textContent(), '$25');
  await click('.plan a[data-plan=Team]');
  await onPage('demo');
  assert.equal(await loc('[name=plan]').inputValue(), 'Team');
  assert.equal(await loc('[name=billing]').inputValue(), 'Yearly');
  await go('pricing');
  await loc('#period').selectOption('12');
  assert.equal(await loc('#amount').textContent(), '$300 per year');
  await loc('#volume').fill('0');
  assert.equal(await loc('#quote').isVisible(), false);
  await loc('#volume').fill('1000001');
  assert.equal(await loc('#suggestion').textContent(), 'Custom');
  await click('#quote');
  await onPage('demo');
  assert.equal(await loc('[name=plan]').inputValue(), 'Custom');
  assert.match(await loc('[name=capacity]').inputValue(), /1,000,001 events/);
  await loc('[name=company]').fill('Paper Books');
  await loc('[name=details]').fill('Walk through dispatch.');
  await checkDraft(page, /Billing: Yearly/);
  await click('form.request [type=submit]');
  assert.equal(await loc('#submit-request').isVisible(), false);
  assert.match(await downloaded(page, '#download-brief'), /Walk through dispatch/);
  await click('#edit');

  await go('guides');
  await loc('input[type=search]').fill('paid orders');
  assert.equal(await loc('.guide:visible').count(), 1);
  await click('.guide:visible');
  await onPage('guides/filter');
  await click('#run');
  assert.match(await loc('#reply').textContent(), /payment\.updated/);
  await click('#alternate');
  await click('#run');
  assert.match(await loc('#reply').textContent(), /Filtered/);
  await loc('#payload').fill('{');
  await click('#run');
  assert.match(await loc('#reply').textContent(), /valid JSON/);
  assert.equal(await loc('#mapping').isVisible(), false);
  await go('integrations');
  await loc('#search').fill('unknown transfer');
  assert.equal(await loc('.connector:visible').count(), 0);
  await click('#reset-search');
  assert.equal(await loc('.connector:visible').count(), 6);
  await go('support');
  await loc('#incident [name=event]').fill('evt_321');
  await loc('#incident [name=details]').fill('Check dispatch');
  assert.match(await downloaded(page, '#incident button'), /evt_321[\s\S]*Check dispatch/);
}

async function checkRelayInbox(browser, directory) {
  const config = path.join(directory, 'catalogue.mjs');
  const original = await readFile(config, 'utf8');
  await writeFile(
    config,
    original.replace('team@relay.example', 'sales@example.com').replace('price: 30,', 'price: 36,')
  );
  execFileSync(process.execPath, [path.join(directory, 'build.mjs')], { cwd: directory });
  const pricing = await readFile(path.join(directory, 'pricing/index.html'), 'utf8');
  assert.match(pricing, /sales@example.com/);
  assert.match(pricing, /data-cost="36"/);
  const script = path.join(directory, 'server.mjs');
  const { createRelay } = await import(pathToFileURL(script).href);
  const folder = path.join(directory, 'private');
  const command = (...args) =>
    execFileSync(process.execPath, [script, ...args], {
      env: { ...process.env, RELAY_DATA: folder },
      encoding: 'utf8',
      stdio: 'pipe'
    });
  const server = createRelay(folder);
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const url = 'http://127.0.0.1:' + server.address().port;
  const post = (body) =>
    fetch(url + '/requests', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body });
  const page = await browser.newPage({ viewport: { width: 390, height: 840 } });
  page.setDefaultTimeout(8000);
  try {
    for (const file of ['server.mjs', 'catalogue.mjs', 'private/inbox.sqlite'])
      assert.equal((await fetch(url + '/' + file)).status, 404);
    assert.equal((await fetch(url + '/requests')).status, 405);
    assert.equal((await post('{}')).status, 422);
    await page.goto(url + '/demo/?topic=Support&route=orders');
    await page.fill('[name=name]', 'Alex Smith');
    await page.fill('[name=email]', 'alex@example.com');
    await page.fill('[name=company]', 'Paper Books');
    await page.fill('[name=details]', 'Check dispatch.');
    await page.click('form.request [type=submit]');
    const posted = page.waitForRequest(url + '/requests');
    await page.click('#submit-request');
    await page.locator('#review-title').filter({ hasText: 'Request received' }).waitFor();
    const body = (await posted).postData();
    assert.equal((await post(body)).status, 200);
    assert.equal((await post(JSON.stringify({ ...JSON.parse(body), details: 'Changed' }))).status, 409);
    const queue = JSON.parse(command('list'));
    assert.equal(queue.length, 1);
    assert.equal(queue[0].topic, 'Support');
    assert.equal(queue[0].route, 'orders');
    assert.equal(queue[0].details, 'Check dispatch.');
    const id = String(queue[0].id);
    command('close', id);
    assert.equal(JSON.parse(command('list'))[0].status, 'closed');
    command('remove', id);
    assert.deepEqual(JSON.parse(command('list')), []);
  } finally {
    await page.close();
    await new Promise((resolve) => server.close(resolve));
  }
}

async function checkOliva({ page, loc, click, go, onPage }) {
  await go('menu');
  assert.equal(await loc('.dish:visible').count(), 22);
  await click('[data-filter=Vegan]');
  await click('[data-filter=Dinner]');
  await loc('#search').fill('linguine');
  assert.equal(await loc('.dish:visible').count(), 1);
  await click('.dish:visible .save');
  await click('#clear');
  await click('#saved');
  assert.equal(await loc('.dish:visible').count(), 1);
  assert.match(await downloaded(page, '#save-menu'), /Wild mushroom linguine · £17/);
  await click('#forget');
  await loc('#search').fill('ragu');
  assert.equal(await loc('.dish:visible').count(), 1);
  await go('drinks');
  await click('[data-filter="Alcohol-free"]');
  assert.equal(await loc('.glass:visible').count(), 4);
  await go('recipes');
  await click('#quick');
  assert.equal(await loc('#season a:visible').count(), 5);
  await click('[data-filter=Spring]');
  assert.equal(await loc('#season a:visible').count(), 1);
  await click('#season a:visible');
  await onPage('recipes/risotto');
  await click('#more');
  assert.equal(await loc('#serves').textContent(), 'Serves 4');
  assert.equal(await loc('[data-base="150"]').textContent(), '300');
  assert.match(await downloaded(page, '#shopping'), /300\s+g risotto rice/);
  await loc('.method-body li label').first().click();
  assert.equal(await loc('#progress').textContent(), '1 of 4 steps');
  await click('#reset-recipe');
  assert.equal(await loc('#progress').textContent(), '0 of 4 steps');
  await go('visit');
  assert.equal(await loc('#week > *').count(), 7);
  assert.match(await downloaded(page, '#contact-card'), /FN:Oliva/);
  await go('reserve');
  await loc('[name=room]').selectOption('Private');
  assert.equal(await loc('[name=guests]').inputValue(), '8');
  await go('dining');
  await click('[data-feast="2"]');
  await loc('[name=guests]').selectOption('10');
  await loc('[name=drinks]').selectOption({ index: 1 });
  assert.equal(await loc('#total').textContent(), '£650');
  await click('#enquire');
  await onPage('reserve');
  assert.equal(await loc('[name=room]').inputValue(), 'Private');
  assert.equal(await loc('[name=guests]').inputValue(), '10');
  assert.equal(await loc('#total').textContent(), '£650');
  assert.equal(await loc('[name=time] option[value="12:00"]').count(), 0);
  const date = loc('[name=date]');
  const allowed = await date.inputValue();
  const monday = await date.evaluate((el) => {
    const d = new Date(el.min);
    while (d.getUTCDay() !== 1) d.setUTCDate(d.getUTCDate() + 1);
    return d.toISOString().slice(0, 10);
  });
  await date.fill(monday);
  assert.equal(await loc('[name=time]').isDisabled(), true);
  assert.match(await loc('#date-note').textContent(), /closed/);
  await date.fill(allowed);
  await loc('[name=time]').selectOption('18:30');
  await fillOliva(page);
  assert.ok(await loc('#submit-booking').isHidden());
  const draft = await downloaded(page, '#download-request');
  assert.match(draft, /Celebration supper/);
  assert.match(draft, /£650/);
  const url = new URL(await loc('[data-mail]').getAttribute('href'));
  assert.equal(url.protocol, 'mailto:');
  assert.equal(url.searchParams.get('body'), draft);
  await click('#edit');
  assert.equal(await loc('[name=name]').inputValue(), 'Alex Smith');
}

async function fillOliva(page) {
  await page.fill('[name=name]', 'Alex Smith');
  await page.fill('[name=email]', 'alex@example.com');
  await page.fill('[name=note]', 'Anniversary dinner');
  await page.click('#reservation [type=submit]');
  await page.locator('#review[open]').waitFor();
}

async function checkOlivaBookings(browser, directory) {
  const config = path.join(directory, 'restaurant.mjs');
  const original = await readFile(config, 'utf8');
  await writeFile(
    config,
    original.replace('table@oliva.example', 'host@example.com').replace('price: 46,', 'price: 49,')
  );
  execFileSync(process.execPath, [path.join(directory, 'build.mjs')], { cwd: directory });
  const rebuilt = await readFile(path.join(directory, 'dining/index.html'), 'utf8');
  assert.match(rebuilt, /host@example.com/);
  assert.match(rebuilt, /£49/);
  const script = path.join(directory, 'server.mjs');
  const { createRestaurant } = await import(pathToFileURL(script).href);
  const folder = path.join(directory, 'private');
  const command = (...args) =>
    execFileSync(process.execPath, [script, ...args.map(String)], {
      env: { ...process.env, OLIVA_DATA: folder },
      encoding: 'utf8',
      stdio: 'pipe'
    });
  const server = createRestaurant({ folder });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const origin = 'http://127.0.0.1:' + server.address().port;
  const page = await browser.newPage({ viewport: { width: 390, height: 840 } });
  page.setDefaultTimeout(8000);
  try {
    for (const file of ['restaurant.mjs', 'server.mjs', 'private/tables.sqlite'])
      assert.equal((await fetch(origin + '/' + file)).status, 404);
    assert.equal((await fetch(origin + '/bookings')).status, 401);
    await page.goto(origin + '/reserve/?room=Private');
    await page.selectOption('[name=time]', '18:00');
    await fillOliva(page);
    const sent = page.waitForRequest(origin + '/bookings');
    await page.click('#submit-booking');
    await page.locator('#receipt-title').filter({ hasText: 'Request received' }).waitFor();
    const posted = await sent;
    const details = posted.postDataJSON();
    const submit = (record, auth) =>
      fetch(origin + '/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', authorization: auth },
        body: JSON.stringify(record)
      });
    assert.equal((await submit(details, posted.headers().authorization)).status, 200);
    const reserve = (fields) =>
      submit({ ...details, ...fields }, 'Bearer ' + crypto.randomUUID().replaceAll('-', '').repeat(2));
    assert.equal((await reserve({ guests: 17 })).status, 422);
    assert.equal((await reserve({ date: '2025-02-30' })).status, 422);
    assert.equal((await reserve({ time: '09:00' })).status, 422);
    assert.equal((await reserve({})).status, 409);
    assert.equal((await reserve({ email: 'second@example.com', time: '19:00' })).status, 201);
    const list = () => JSON.parse(command('list'));
    const rows = list();
    assert.equal(rows.length, 2);
    assert.equal(rows[0].total, 392);
    assert.equal(rows[0].status, 'pending');
    const receipt = await downloaded(page, '#save-link');
    assert.match(receipt, /#manage=[a-f0-9]{64}/);
    command('confirm', rows[0].id);
    assert.throws(() => command('confirm', rows[1].id), /No capacity/);
    assert.equal((await reserve({ email: 'third@example.com' })).status, 409);
    await page.reload();
    await page.locator('#receipt-title').filter({ hasText: 'Table confirmed' }).waitFor();
    await page.click('#cancel');
    await page.click('#confirm-cancel');
    await page.locator('#receipt-title').filter({ hasText: 'Visit cancelled' }).waitFor();
    command('confirm', rows[1].id);
    assert.deepEqual(
      list().map((row) => row.status),
      ['cancelled', 'confirmed']
    );
    command('cancel', rows[1].id);
    for (const row of rows) command('remove', row.id);
    assert.deepEqual(list(), []);
  } finally {
    await page.close();
    await new Promise((resolve) => server.close(resolve));
  }
}

async function reviewRoam(page) {
  for (const [key, value] of Object.entries({
    name: 'Alex Smith',
    email: 'alex@example.com',
    street: '24 High Street',
    town: 'Inverness',
    postcode: 'IV1 1AA'
  }))
    await page.locator('#order [name=' + key + ']').fill(value);
  await page.click('#review');
  await page.locator('#review-order[open]').waitFor();
}
async function checkRoam({ page, loc, click, go, onPage, press }) {
  await go('');
  await click('#kits [data-filter=hill]');
  await click('[data-kit=hill] [data-save-kit]');
  await click('.tools [aria-label="Saved gear"]');
  await onPage('saved');
  assert.equal(await loc('#shelf article:visible').count(), 4);
  await click('[data-compare][value=drift]');
  await click('[data-compare][value=glen]');
  await click('#compare');
  assert.match(await loc('#comparison table').textContent(), /245 g.*410 g/s);
  await press('Escape');
  await click('.mast nav a[href*="category=Packs"]');
  await onPage('shop');
  assert.equal(await loc('#shelf article:visible').count(), 3);
  await loc('#search').fill('canvas');
  assert.equal(await loc('#shelf article:visible').getAttribute('data-id'), 'moor');
  await loc('#budget').selectOption('40');
  assert.ok(await loc('#no-results').isVisible());
  await click('#show-all');
  await loc('#sizing').selectOption('XL');
  await loc('#sort').selectOption('low');
  assert.equal(await loc('#shelf article:visible').first().getAttribute('data-id'), 'glen');
  await go('size-guide');
  await loc('[name=chest]').fill('95');
  await loc('[name=hips]').fill('99');
  await click('#measure button');
  assert.match(await loc('#match').textContent(), /size L/);
  await go('journal');
  await click('[data-filter=Workshop]');
  await click('[data-story]:visible');
  await onPage('journal/care');
  await loc('#list input').first().check();
  assert.match(await downloaded(page, '#download-list'), /\[x\] Empty every pocket/);
  await go('care');
  await click('a[href*="topic=Repair"]');
  await page.waitForURL((url) => url.searchParams.get('topic') === 'Repair' && url.hash === '#contact');
  assert.equal(await loc('[name=topic]').inputValue(), 'Repair');
  await loc('[name=message]').fill('Please check a zip.');
  await checkDraft(page, /Topic: Repair/);
  await go('shop/drift');
  await loc('[name=colour]').selectOption('Black');
  await loc('[name=size]').selectOption('XL');
  assert.ok(await loc('[data-product] button').isDisabled());
  await loc('[name=size]').selectOption({ index: 1 });
  await click('[data-product] button');
  assert.equal(await loc('#items').textContent(), '1');
  await page.getByRole('link', { name: 'Review bag' }).click();
  await onPage('bag');
  await click('#bag [aria-label^=Increase]');
  assert.equal(await loc('#total').textContent(), '£250');
  await click('[name=delivery][value=express]');
  assert.equal(await loc('#total').textContent(), '£256');
  await click('.proceed');
  await onPage('checkout');
  await reviewRoam(page);
  const draft = await loc('#review-order textarea').inputValue();
  assert.match(draft, /Black.*× 2.*Express UK.*£256/s);
  assert.equal(new URL(await loc('#order [data-mail]').getAttribute('href')).searchParams.get('body'), draft);
  assert.equal(await downloaded(page, '#save-order'), draft);
  assert.doesNotMatch(page.url(), /alex|IV1/i);
  await press('Escape');
  await click('#purchase aside .textlink');
  await onPage('bag');
  await click('#bag [aria-label^=Remove]');
  assert.ok(await loc('#checkout').isHidden());
  await click('#undo button');
  assert.equal(await loc('#total').textContent(), '£256');
  await click('#bag [aria-label^="Save for later"]');
  assert.ok(await loc('#checkout').isHidden());
}

async function checkRoamOrders(browser, directory) {
  const config = path.join(directory, 'catalogue.mjs');
  const original = await readFile(config, 'utf8');
  await writeFile(
    config,
    original.replace('shop@roam.example', 'gear@example.com').replace('price: 125,', 'price: 129,')
  );
  execFileSync(process.execPath, [path.join(directory, 'build.mjs')], { cwd: directory });
  const rebuilt = await readFile(path.join(directory, 'shop/drift/index.html'), 'utf8');
  assert.match(rebuilt, /gear@example.com/);
  assert.match(rebuilt, /£129/);
  const script = path.join(directory, 'server.mjs');
  const { createShop } = await import(pathToFileURL(script).href);
  const folder = path.join(directory, 'private');
  const command = (...args) =>
    execFileSync(process.execPath, [script, ...args.map(String)], {
      env: { ...process.env, ROAM_DATA: folder },
      encoding: 'utf8',
      stdio: 'pipe'
    });
  let now = Date.now();
  const server = createShop({ folder, clock: () => now });
  const page = await browser.newPage({ viewport: { width: 390, height: 840 } });
  page.setDefaultTimeout(8000);
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const origin = 'http://127.0.0.1:' + server.address().port;
  const api = origin + '/api/orders';
  try {
    for (const file of ['catalogue.mjs', 'server.mjs', 'private/orders.sqlite'])
      assert.equal((await fetch(origin + '/' + file)).status, 404);
    assert.equal((await fetch(api)).status, 401);
    await page.goto(origin + '/shop/drift/');
    await page.click('[data-product] button');
    await page.click('#added a');
    await page.click('.proceed');
    await reviewRoam(page);
    const posted = page.waitForRequest((r) => r.url() === api && r.method() === 'POST');
    await page.click('#send');
    await page.locator('#progress').filter({ hasText: 'Pending' }).waitFor();
    const req = await posted,
      data = req.postDataJSON(),
      auth = req.headers().authorization;
    assert.match(page.url(), /\/orders\/index\.html#manage=[a-f0-9]{64}$/);
    assert.match(await downloaded(page, '#save-link'), /Order #1.*#manage=.*£129/s);
    const submit = (fields = {}, authorization = 'Bearer ' + crypto.randomUUID().replaceAll('-', '').repeat(2)) =>
      fetch(api, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', authorization },
        body: JSON.stringify({ ...data, ...fields })
      });
    const retry = await submit({}, auth);
    assert.equal(retry.status, 200);
    assert.doesNotMatch(await retry.text(), /alex|high street|IV1/i);
    assert.equal((await submit({ total: 1 })).status, 409);
    assert.equal((await submit({ items: [['drift00', -2]] })).status, 422);
    assert.equal(
      (
        await submit({
          items: [
            ['drift00', 1],
            ['drift00', 1]
          ]
        })
      ).status,
      422
    );
    assert.equal((await submit({ delivery: 'unknown' })).status, 422);
    assert.equal((await submit({ customer: { ...data.customer, postcode: '12' } })).status, 422);
    const count = () => JSON.parse(command('stock')).find((v) => v.sku === 'drift00').available;
    assert.equal(count(), 4);
    assert.equal(JSON.parse(command('list')).length, 1);
    assert.equal(JSON.parse(command('show', 1)).customer.email, 'alex@example.com');
    await page.click('#cancel');
    await page.click('#release');
    await page.locator('#progress').filter({ hasText: 'Cancelled' }).waitFor();
    assert.equal(count(), 5);
    const claim = () => submit({ items: [['drift00', 5]], total: 645 });
    const results = await Promise.all([claim(), claim()]);
    assert.deepEqual(results.map((r) => r.status).sort(), [201, 409]);
    assert.equal(count(), 0);
    await page.goto(origin + '/shop/drift/');
    assert.ok(await page.locator('[data-product] button').isDisabled());
    assert.throws(() => command('dispatch', 2));
    command('confirm', 2);
    command('dispatch', 2);
    command('remove', 2);
    assert.equal(count(), 0);
    command('restock', 'drift00', 1);
    assert.equal((await submit()).status, 201);
    now += 73 * 3600000;
    await page.reload();
    assert.equal(count(), 1);
    assert.equal(JSON.parse(command('show', 3)).status, 'expired');
  } finally {
    await page.close();
    server.close();
    await once(server, 'close');
  }
}

async function fillFern(page) {
  await page.fill('#brief [name=area]', 'bs6 1ab');
  await page.fill('#brief [name=name]', 'Alex Smith');
  await page.fill('#brief [name=email]', 'alex@example.com');
  await page.fill('#brief [name=message]', 'Keep the apple tree.');
  await page.selectOption('[name=access]', 'Side gate');
  await page.selectOption('[name=preference]', 'Saturday visit');
  await page.click('#brief [type=submit]');
  await page.locator('#review[open]').waitFor();
}
async function checkFern({ page, loc, click, go, onPage, press }) {
  await go('');
  await click('[data-view="100"]');
  assert.equal(await loc('.compare input').inputValue(), '100');
  await click('#calendar [data-pick=summer]');
  await click('[data-season=summer] a');
  await onPage('journal/summer');
  await loc('[data-list] input').first().check();
  assert.match(await downloaded(page, '[data-download]'), /\[x\] Choose one view/);
  await go('areas');
  await loc('[name=district]').fill('BA1');
  await click('.area-check button');
  assert.match(await loc('.area-check output').textContent(), /outside our regular routes/);
  await loc('[name=district]').fill('bs48 1aa');
  await click('.area-check button');
  assert.match(await loc('.area-check output').textContent(), /North Somerset/);
  await click('[data-enquire]');
  await onPage('quote');
  assert.equal(await loc('[name=area]').inputValue(), 'BS48');
  assert.ok(!page.url().toLowerCase().includes('1aa'));
  await go('services');
  await loc('#priority').selectOption('care');
  await click('[data-match=care] a');
  await onPage('services/care');
  assert.match(await downloaded(page, '[data-download]'), /Three jobs/);
  await go('gardens');
  await click('[data-pick=Shade]');
  await loc('#garden-size').selectOption('large');
  assert.ok(await loc('#empty-gardens').isVisible());
  await click('#reset-gardens');
  assert.equal(await loc('.story:visible').count(), 4);
  await loc('#garden-size').selectOption('small');
  await click('.story:visible');
  await onPage('gardens/courtyard');
  await loc('.compare input').press('ArrowRight');
  assert.match(await loc('.compare input').getAttribute('aria-valuetext'), /^39% before/);
  assert.match(await downloaded(page, '[data-plants]'), /Hart’s tongue fern/);
  await click('aside a.textlink');
  await onPage('quote');
  await loc('[name=budget]').selectOption('Under £1,000');
  assert.match(await loc('#budget-note').textContent(), /below/);
  await fillFern(page);
  const draft = await loc('#review textarea').inputValue();
  assert.match(
    draft,
    /Service: Landscaping.*Postcode district: BS6\n.*Side gate.*Saturday visit.*A courtyard in the shade.*Keep the apple tree/s
  );
  assert.equal(new URL(await loc('#review [data-mail]').getAttribute('href')).searchParams.get('body'), draft);
  assert.equal(await downloaded(page, '#download-brief'), draft);
  await press('Escape');
  assert.ok(await loc('#review').isHidden());
}

async function checkFernEnquiries(browser, directory) {
  const config = path.join(directory, 'studio.mjs');
  const original = await readFile(config, 'utf8');
  await writeFile(
    config,
    original.replace('studio@fern.example', 'hello@example.com').replace('from: 450,', 'from: 475,')
  );
  execFileSync(process.execPath, [path.join(directory, 'build.mjs')], { cwd: directory });
  const rebuilt = await readFile(path.join(directory, 'services/design/index.html'), 'utf8');
  assert.match(rebuilt, /hello@example.com/);
  assert.match(rebuilt, /£475/);
  const script = path.join(directory, 'server.mjs');
  const { createStudio } = await import(pathToFileURL(script).href);
  const folder = path.join(directory, 'private');
  const command = (...args) =>
    execFileSync(process.execPath, [script, ...args.map(String)], {
      env: { ...process.env, FERN_DATA: folder },
      encoding: 'utf8',
      stdio: 'pipe'
    });
  let now = Date.now();
  const server = createStudio({ folder, clock: () => now });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const origin = 'http://127.0.0.1:' + server.address().port;
  const api = origin + '/api/enquiries';
  const page = await browser.newPage({ viewport: { width: 390, height: 840 } });
  page.setDefaultTimeout(12000);
  try {
    for (const file of ['studio.mjs', 'server.mjs', 'private/enquiries.sqlite'])
      assert.equal((await fetch(origin + '/' + file)).status, 404);
    assert.equal((await fetch(api)).status, 401);
    await page.goto(origin + '/quote/?service=Planting');
    await fillFern(page);
    const posted = page.waitForRequest((r) => r.url() === api && r.method() === 'POST');
    await page.click('#send');
    const status = async (text) => page.locator('#status').filter({ hasText: text }).waitFor();
    await status('Brief received');
    const req = await posted,
      data = req.postDataJSON(),
      auth = req.headers().authorization;
    assert.match(page.url(), /\/request\/index\.html#manage=[a-f0-9]{64}$/);
    assert.match(await downloaded(page, '#save-link'), /Enquiry #1.*#manage=/s);
    assert.equal(data.area, 'BS6');
    const submit = (fields = {}, authorization = 'Bearer ' + crypto.randomUUID().replaceAll('-', '').repeat(2)) =>
      fetch(api, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', authorization },
        body: JSON.stringify({ ...data, ...fields })
      });
    const retry = await submit({}, auth);
    assert.equal(retry.status, 200);
    assert.doesNotMatch(await retry.text(), /alex|apple|BS6/i);
    assert.equal((await submit({ area: 'BS8' }, auth)).status, 409);
    assert.equal((await submit({ email: 'invalid' })).status, 422);
    assert.equal((await submit({ service: 'unknown' })).status, 422);
    assert.equal((await submit({ project: 'unknown' })).status, 422);
    assert.equal((await submit({ area: '1234' })).status, 422);
    assert.equal(JSON.parse(command('list')).length, 1);
    assert.equal(JSON.parse(command('show', 1)).brief.service, 'Planting');
    assert.equal((await submit({ email: 'test@example.com' })).status, 201);
    const day = new Date(now + 14 * 86400000);
    while (day.getUTCDay() !== 6) day.setUTCDate(day.getUTCDate() + 1);
    const date = day.toISOString().slice(0, 10);
    assert.throws(() => command('propose', 1, '2023-02-30', 'am'));
    assert.throws(() => command('remove', 1));
    command('propose', 1, date, 'am');
    assert.throws(() => command('propose', 2, date, 'am'));
    await page.reload();
    await status('suggested');
    await page.click('#accept');
    command('propose', 1, date, 'pm');
    await page.click('#proceed');
    await status('request has changed');
    await page.reload();
    await status('suggested');
    assert.match(await page.locator('#slot').textContent(), /2pm/);
    const act = async (action) => {
      await page.click('#' + action);
      await page.click('#proceed');
    };
    await act('accept');
    await status('Visit confirmed');
    assert.throws(() => command('propose', 2, date, 'pm'));
    await act('change');
    await status('Brief received');
    command('propose', 2, date, 'pm');
    await act('withdraw');
    await status('withdrawn');
    assert.throws(() => command('propose', 1, date, 'am'));
    command('remove', 1);
    now = day.getTime() + 86400000;
    assert.equal((await fetch(api, { headers: { authorization: auth } })).status, 404);
    assert.equal(JSON.parse(command('show', 2)).status, 'received');
    command('close', 2);
    command('remove', 2);
    assert.deepEqual(JSON.parse(command('list')), []);
  } finally {
    await page.close();
    server.close();
    await once(server, 'close');
  }
}

async function downloaded(page, button) {
  const [download] = await Promise.all([page.waitForEvent('download'), page.locator(button).click()]);
  return readFile(await download.path(), 'utf8');
}

async function reviewClass(page) {
  await page.fill('[name=name]', 'Alex Smith');
  await page.fill('[name=email]', 'alex@example.com');
  await page.click('#review-request');
  await page.waitForSelector('#review');
}

async function checkPressroom({ page, loc, click, go, onPage }) {
  await go('courses');
  await click('[data-more]');
  assert.equal(await loc('.session:visible').count(), 12);
  await click('[data-experience=Intermediate]');
  assert.equal(await loc('.course-card:visible').count(), 1);
  assert.equal(await loc('.session:visible').count(), 4);
  await loc('.session:visible').last().click();
  await onPage('join');
  assert.equal(await loc('[name=group]').inputValue(), 'layout-2027-09-15');
  await go('workbook');
  await click('[data-subject=type]');
  assert.equal(await loc('.sheet:visible').count(), 2);
  await loc('#find').fill('one breath');
  assert.equal(await loc('.sheet:visible').count(), 1);
  await click('#clear-search');
  assert.equal(await loc('.sheet:visible').count(), 6);
  await go('workbook/type');
  const check = loc('.checks input').first();
  await check.check();
  await page.reload();
  assert.ok(await check.isChecked());
  await go('lesson/type');
  await loc('#adjust').press('ArrowRight');
  assert.equal(await loc('output').textContent(), '45px');
  await click('.quiz [value=yes]');
  assert.match(await loc('#result').textContent(), /paper exercise/);
  await go('courses/colour');
  await loc('main a[href*="course="]').first().click();
  await onPage('join');
  assert.equal(await loc('[name=course]').inputValue(), 'Working in colour');
  assert.equal(await loc('#fee').textContent(), '£80');
  const calendar = await downloaded(page, '#calendar');
  assert.equal(calendar.match(/BEGIN:VEVENT/g).length, await loc('#meetings time').count());
  assert.match(calendar, /STATUS:TENTATIVE/);
  await reviewClass(page);
  const text = await downloaded(page, '#confirm');
  assert.match(text, /Working in colour/);
  assert.match(text, /alex@example.com/);
  assert.match(await loc('#confirmation').textContent(), /Nothing has been sent/);
}

// Run the server from the actual release archive against a disposable database.
async function checkPressroomServer(browser, directory) {
  const script = path.join(directory, 'server.mjs');
  // An operator should be able to change the timetable, price and email without this repository.
  const catalogue = path.join(directory, 'catalogue.mjs');
  const source = await readFile(catalogue, 'utf8');
  await writeFile(
    catalogue,
    source
      .replace("schoolEmail = ''", "schoolEmail = 'studio@example.com'")
      .replace('fee: 95', 'fee: 70')
      .replace('2027-01-13T18:00Z', '2027-01-13T17:00Z')
  );
  execFileSync(process.execPath, [path.join(directory, 'build.mjs')], { cwd: directory });
  assert.match(await readFile(path.join(directory, 'index.html'), 'utf8'), /mailto:studio@example.com/);
  const { createSchool } = await import(pathToFileURL(script).href);
  const folder = path.join(directory, 'private');
  const operator = (...args) =>
    execFileSync(process.execPath, [script, ...args], {
      env: { ...process.env, PRESSROOM_DATA: folder },
      encoding: 'utf8',
      stdio: 'pipe'
    });
  const server = createSchool({ folder, clock: () => Date.parse(schoolDate) });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const url = 'http://127.0.0.1:' + server.address().port;
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  try {
    await page.clock.setFixedTime(new Date(schoolDate));
    await page.goto(pathToFileURL(path.join(directory, 'join/index.html')).href);
    await reviewClass(page);
    await downloaded(page, '#confirm');
    const draft = new URL(await page.getAttribute('#send-file', 'href'));
    assert.equal(draft.pathname, 'studio@example.com');
    assert.match(draft.searchParams.get('body'), /alex@example.com/);
    await page.goto(url + '/join/');
    assert.equal(await page.textContent('#fee'), '£70');
    assert.match(await page.locator('#meetings time').first().getAttribute('datetime'), /T17:00/);
    await reviewClass(page);
    await page.click('#confirm');
    await page.waitForSelector('#confirmation');
    const receipt = await downloaded(page, '#save-link');
    const href = await page.locator('#receipt').evaluate((a) => a.href);
    assert.ok(receipt.includes(href));
    const token = new URL(href).hash.slice(1);
    assert.match(token, /^[0-9a-f]{64}$/);
    const request = (key, data) =>
      fetch(url + '/enrolments', {
        method: data ? 'POST' : 'GET',
        headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
        body: data ? JSON.stringify(data) : undefined
      });
    const entry = { name: 'Alex Smith', email: 'alex@example.com', note: '', group: 'type-2027-01-13' };
    assert.equal((await (await request(token, entry)).json()).id, 1);
    assert.equal((await request('a'.repeat(64), entry)).status, 409);
    assert.equal((await request('b'.repeat(64), { ...entry, group: 'unknown' })).status, 422);
    for (const file of ['server.mjs', 'catalogue.mjs', 'private/requests.sqlite'])
      assert.equal((await fetch(url + '/' + file)).status, 404);
    await page.click('#receipt');
    await page.waitForSelector('#record');
    await page.click('#revise');
    await page.fill('#update [name=note]', 'A poster about trees.');
    await page.click('#save');
    await page.waitForSelector('#record');
    assert.match(await page.textContent('#details'), /poster about trees/);
    assert.equal(JSON.parse(operator('list'))[0].note, 'A poster about trees.');
    operator('confirm', '1');
    await page.reload();
    await page.waitForSelector('#record');
    assert.match(await page.textContent('#lookup'), /Confirmed/);
    await page.click('#cancel');
    await page.click('#remove');
    await page.waitForSelector('#record', { state: 'hidden' });
    assert.match(await page.textContent('#lookup'), /withdrawn/);
    assert.equal((await request(token)).status, 404);
    assert.deepEqual(JSON.parse(operator('list')), []);
    // Pending requests can coexist, but an operator cannot overbook the last seat.
    const seats = 12;
    for (let i = 0; i <= seats; i++) {
      const data = { ...entry, email: 'student' + i + '@example.com' };
      assert.equal((await request(String(i + 1).padStart(64, '0'), data)).status, 200);
    }
    const queue = JSON.parse(operator('list'));
    for (const { id } of queue.slice(0, seats)) operator('confirm', String(id));
    const waiting = String(queue.at(-1).id);
    assert.throws(() => operator('confirm', waiting), /capacity/);
    assert.equal((await request('c'.repeat(64), entry)).status, 409);
    operator('remove', String(queue[0].id));
    operator('confirm', waiting);
    assert.equal(JSON.parse(operator('list')).filter((item) => item.confirmed).length, seats);
    assert.deepEqual(errors, []);
  } finally {
    await page.close();
    await new Promise((resolve) => server.close(resolve));
  }
}

function visitDay(weekday = 6) {
  const day = new Date(Date.now() + 14 * 86400000);
  while (day.getUTCDay() !== weekday) day.setUTCDate(day.getUTCDate() + 1);
  return day.toISOString().slice(0, 10);
}
async function requestHearth(page, visit = true) {
  await page.fill('[name=name]', 'Alex Smith');
  await page.fill('[name=email]', 'alex@example.com');
  await page.fill('[name=message]', 'Can we start by the garden?');
  if (visit) {
    await page.fill('[name=date]', visitDay(1));
    assert.equal(await page.isDisabled('[name=time]'), true);
    await page.fill('[name=date]', visitDay());
    await page.selectOption('[name=time]', '10am');
  }
  await page.click('#enquiry [type=submit]');
  await page.waitForSelector('#review');
}
async function checkHearth({ page, loc, click, go, onPage, press }) {
  await loc('[name=area]').selectOption('quay');
  await loc('[name=max]').selectOption('400000');
  await click('.search button');
  await onPage('homes');
  assert.equal(await loc('#listings article:visible').count(), 1);
  await click('[data-save=mill]');
  await click('.mast nav a:has-text("Saved homes")');
  await onPage('saved');
  assert.equal(await loc('#saved article:visible').count(), 1);
  await click('#saved article:visible a');
  await onPage('homes/mill');
  await click('[data-image="1"]');
  await press('ArrowRight');
  assert.equal(await loc('#frame-number').textContent(), '3 / 3');
  const photo = loc('.photo-stage img:visible');
  const touch = { pointerType: 'touch', pointerId: 1, isPrimary: true };
  await photo.dispatchEvent('pointerdown', { ...touch, clientX: 270 });
  await photo.dispatchEvent('pointerup', { ...touch, clientX: 90 });
  assert.equal(await loc('#frame-number').textContent(), '1 / 3');
  await press('Escape');
  assert.match(await downloaded(page, '#sheet'), /26 Mill Lane.*Association dues/s);
  await loc('main a[href*="property="]').first().click();
  await onPage('viewing');
  assert.equal(await loc('[name=property]').inputValue(), '26 Mill Lane, Apt 3');
  await loc('[name=format]').selectOption('Live video');
  await requestHearth(page);
  assert.match(await loc('#email-request').getAttribute('href'), /^mailto:tours@hearth.example/);
  assert.match(await downloaded(page, '#save-request'), /26 Mill Lane.*Live video.*10am.*garden/s);
  assert.equal(await loc('#send').isVisible(), false);
  await press('Escape');
  await click('.mast nav a:has-text("Homes for sale")');
  await onPage('homes');
  await loc('[name=sort]').selectOption('low');
  assert.equal(await loc('#listings article').first().getAttribute('data-id'), 'mill');
  await click('[data-layout=list]');
  await loc('[name=term]').fill('inlet');
  await loc('[name=feature][value="Workspace"]').check();
  await loc('[name=baths]').selectOption('2');
  assert.equal(await loc('.rows article:visible').count(), 1);
  await click('[data-save=inlet]');
  await loc('[name=type]').selectOption('Cottage');
  assert.ok(await loc('#no-homes').isVisible());
  await click('#show-all');
  assert.equal(await loc('#listings article:visible').count(), 6);
  await click('.view-tools a');
  await onPage('saved');
  assert.equal(await loc('#compare thead a').count(), 2);
  assert.match(await downloaded(page, '#export'), /Mill Lane.*Inlet Drive/s);
  await click('#remove-all');
  assert.ok(await loc('#empty').isVisible());
  await click('#restore .under');
  assert.ok(await loc('#compare').isVisible());
  await go('sell');
  await loc('.checklist input').first().check();
  assert.match(await downloaded(page, '[data-copy-list]'), /\[x\] Make a list/);
  await click('main .lead a');
  await onPage('valuation');
  await loc('[name=address]').fill('10 Cedar Road');
  await requestHearth(page);
  assert.match(await loc('#review textarea').inputValue(), /10 Cedar Road/);
  await go('homes/pine');
  await click('aside a[href*="contact"]');
  await onPage('contact');
  assert.equal(await loc('[name=property]').inputValue(), '18 Pine Loop');
  await requestHearth(page, false);
  assert.match(await loc('#review textarea').inputValue(), /18 Pine Loop/);
  await go('walks');
  await click('#walk-filters [data-area=wood]');
  assert.equal(await loc('[data-walk]:visible').count(), 1);
  await loc('.plan a:visible').first().click();
  await page.waitForURL((url) => url.hash === '#stop-0');
  assert.ok(await loc('#stop-0:target').isVisible());
  assert.match(await downloaded(page, '#route-download'), /Under the evergreens.*On a second visit/s);
  await click('.directions a.textlink');
  await onPage('neighbourhoods/wood');
  assert.equal(await loc('main .listings article').count(), 2);
}
async function checkHearthDiary(browser, directory) {
  const config = path.join(directory, 'properties.mjs');
  const original = await readFile(config, 'utf8');
  await writeFile(config, original.replace('tours@hearth.example', 'visits@example.com').replace('398000', '399000'));
  execFileSync(process.execPath, [path.join(directory, 'build.mjs')], { cwd: directory });
  const html = await readFile(path.join(directory, 'homes/mill/index.html'), 'utf8');
  assert.match(html, /visits@example.com/);
  assert.match(html, /\$399,000/);
  const script = path.join(directory, 'server.mjs');
  const { createAgency } = await import(pathToFileURL(script).href);
  const folder = path.join(directory, 'private');
  const command = (...args) =>
    execFileSync(process.execPath, [script, ...args.map(String)], {
      env: { ...process.env, HEARTH_DATA: folder },
      encoding: 'utf8',
      stdio: 'pipe'
    });
  let now = Date.now();
  const server = createAgency({ folder, clock: () => now });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const root = 'http://127.0.0.1:' + server.address().port;
  const api = root + '/api/enquiries';
  const page = await browser.newPage({ viewport: { width: 390, height: 840 } });
  page.setDefaultTimeout(12000);
  try {
    for (const file of ['properties.mjs', 'server.mjs', 'private/enquiries.sqlite'])
      assert.equal((await fetch(root + '/' + file)).status, 404);
    assert.equal((await fetch(api)).status, 401);
    await page.goto(root + '/viewing/');
    await page.selectOption('[name=property]', '18 Pine Loop');
    await requestHearth(page);
    const posted = page.waitForRequest((r) => r.url() === api && r.method() === 'POST');
    await page.click('#send');
    const wait = (text) => page.locator('#status').filter({ hasText: text }).waitFor();
    await wait('Request received');
    const req = await posted,
      data = req.postDataJSON(),
      auth = req.headers().authorization;
    assert.match(page.url(), /\/request\/index\.html#manage=[a-f0-9]{64}$/);
    assert.match(await downloaded(page, '#save-link'), /#1.*#manage=/s);
    const request = (
      fields = {},
      authorization = 'Bearer ' + crypto.randomUUID().replaceAll('-', '').repeat(2),
      method = 'POST'
    ) =>
      fetch(api, {
        method,
        headers: { 'Content-Type': 'application/json', authorization },
        body: JSON.stringify(method === 'POST' ? { ...data, ...fields } : fields)
      });
    const retry = await request({}, auth);
    assert.equal(retry.status, 200);
    assert.doesNotMatch(await retry.text(), /alex|pine|garden/i);
    assert.equal((await request({ date: visitDay(1) })).status, 422);
    assert.equal((await request({ date: '2099-01-01' })).status, 422);
    assert.equal((await request({ email: 'broken' })).status, 422);
    assert.equal((await request({ property: 'Unknown' })).status, 422);
    assert.equal((await request({ time: '5pm' })).status, 422);
    const sale = { kind: 'valuation', address: '7 East St', type: 'House', timeline: 'Just exploring' };
    assert.equal((await request(sale)).status, 409);
    const slots = async () => (await fetch(api + '?date=' + data.date)).json();
    assert.deepEqual(await slots(), { taken: ['10am'] });
    assert.equal((await request({ ...sale, time: '1pm' })).status, 201);
    assert.throws(() => command('remove', 1));
    command('confirm', 1);
    assert.equal((await request({ version: 0, action: 'cancel' }, auth, 'PATCH')).status, 409);
    await page.click('#refresh');
    await wait('Visit confirmed');
    await page.click('#change');
    await page.fill('#move [name=date]', data.date);
    await page.selectOption('#move [name=time]', '4pm');
    assert.ok(await page.locator('#move [value="1pm"]').isDisabled());
    await page.click('#move button');
    await wait('Request received');
    assert.match(await page.textContent('#booked'), /4pm/);
    assert.equal(JSON.parse(command('show', 1)).details.time, '4pm');
    await page.click('#withdraw');
    await page.click('#cancel');
    await wait('Request cancelled');
    assert.deepEqual(await slots(), { taken: ['1pm'] });
    command('remove', 1);
    assert.equal((await fetch(api, { headers: { authorization: auth } })).status, 404);
    assert.equal((await request({ kind: 'contact', message: ' ' })).status, 422);
    assert.equal((await request({ kind: 'contact' })).status, 201);
    assert.throws(() => command('confirm', 3));
    command('close', 3);
    command('remove', 3);
    assert.equal(JSON.parse(command('list')).length, 1);
    now = Date.parse(data.date + 'T12:00:00Z');
    assert.equal((await request()).status, 422);
  } finally {
    await page.close();
    server.close();
    await once(server, 'close');
  }
}

async function reviewLibrary(page) {
  await page.fill('#enquiry [name=name]', 'Alex Smith');
  await page.fill('#enquiry [name=email]', 'alex@example.com');
  await page.fill('#enquiry textarea', 'Please reply by email.');
  await page.click('#enquiry [type=submit]');
  await page.waitForSelector('#review[open]');
}
async function checkCommon({ page, loc, click, go, onPage, press }) {
  assert.equal(await loc('.agenda time[datetime]').count(), 5);
  await click('.essentials a[href*="books"]');
  await onPage('books');
  await loc('[name=q]').fill('Esther');
  await loc('[name=format]').selectOption('Large print');
  assert.equal(await loc('#catalogue article:visible').count(), 1);
  await click('[data-save=beacon]');
  await loc('[name=category]').selectOption('Making');
  assert.ok(await loc('#no-match').isVisible());
  await click('#reset');
  assert.equal(await loc('#catalogue article:visible').count(), 12);
  await click('[data-save=ink]');
  await click('main a[href*="shelf"]');
  await onPage('shelf');
  assert.equal(await loc('#saved article:visible').count(), 2);
  assert.match(await downloaded(page, '#save-list'), /Beacon.*A3.*Ink on the Table/s);
  await click('#remove');
  assert.ok(await loc('#empty').isVisible());
  await click('#restore button');
  await click('[data-book=beacon] a');
  await onPage('books/beacon');
  await reviewLibrary(page);
  assert.match(await downloaded(page, '#draft'), /The Last Beacon by Esther Vale/);
  assert.match(await loc('#email').getAttribute('href'), /^mailto:team@commonroom.example/);
  assert.ok(await loc('#send').isHidden());
  await press('Escape');
  await go('projects');
  assert.match(await downloaded(page, '#visit-notes'), /Orchard Yard.*Tuesday/s);
  await go('events');
  await click('[data-group=Families]');
  assert.equal(await loc('.session:visible').count(), 2);
  await click('[data-session=stories]');
  await onPage('events/stories');
  const day = await loc('.dates time').first().getAttribute('datetime');
  assert.equal(new Date(day + 'T12:00:00Z').getUTCDay(), 3);
  const calendar = await downloaded(page, '.dates div:first-child .under');
  assert.ok(calendar.includes('DTSTART:' + day.replaceAll('-', '') + 'T'));
  assert.match(calendar, /SUMMARY:Family stories/);
  await click('.dates div:nth-child(2) .textlink');
  assert.equal(await loc('[name=date]').inputValue(), await loc('.dates time').nth(1).getAttribute('datetime'));
  await loc('[name=places]').selectOption('3');
  await reviewLibrary(page);
  assert.match(await loc('#review textarea').inputValue(), /Family stories.*Places — 3/s);
  await go('news');
  assert.equal(await loc('#letters .letter').count(), 6);
  await click('[data-filter=club]');
  assert.equal(await loc('#letters a:visible').count(), 1);
  await click('#letters a:visible');
  await onPage('news/club');
  assert.match(await loc('.report aside').innerText(), /Tuesdays/);
  await click('.report .action');
  await onPage('volunteer');
  assert.match(await loc('#when span:visible').textContent(), /Tuesdays/);
  await click('[data-role=bike]');
  assert.match(await loc('#when span:visible').textContent(), /Saturdays/);
  assert.equal(new Date((await loc('[name=date]').inputValue()) + 'T12:00Z').getUTCDay(), 6);
  await reviewLibrary(page);
  assert.match(await loc('#review textarea').inputValue(), /Ride the book bike/);
  await go('pledge');
  await loc('[name=frequency]').selectOption('Monthly');
  assert.match(await loc('#impact').textContent(), /48 paperbacks/);
  await click('[data-sum="50"]');
  assert.match(await loc('#impact').textContent(), /120 paperbacks/);
  await loc('[name=amount]').fill('0');
  assert.match(await loc('#impact').textContent(), /whole amount/);
  await click('[data-sum="20"]');
  await reviewLibrary(page);
  assert.match(await loc('#review textarea').inputValue(), /Frequency — Monthly.*£20.*No payment/s);
  assert.match(await loc('#email').getAttribute('href'), /^mailto:friends@commonroom.example/);
  for (const route of ['contact', 'join', 'donate']) {
    await go(route);
    await reviewLibrary(page);
    assert.match(await loc('#review textarea').inputValue(), /Alex Smith/);
    assert.doesNotMatch(page.url(), /alex|example/i);
  }
}
async function checkCommonDesk(browser, directory) {
  const config = path.join(directory, 'library.mjs');
  const original = await readFile(config, 'utf8');
  await writeFile(
    config,
    original.replace('team@commonroom.example', 'desk@example.com').replace('12 Orchard Yard', '9 Hill Road')
  );
  execFileSync(process.execPath, [path.join(directory, 'build.mjs')], { cwd: directory });
  const rebuilt = await readFile(path.join(directory, 'projects/index.html'), 'utf8');
  assert.match(rebuilt, /9 Hill Road/);
  assert.match(rebuilt, /desk@example.com/);
  const script = path.join(directory, 'server.mjs');
  const { createLibrary } = await import(pathToFileURL(script).href);
  const folder = path.join(directory, 'private');
  const command = (...args) =>
    execFileSync(process.execPath, [script, ...args.map(String)], {
      env: { ...process.env, COMMON_DATA: folder },
      encoding: 'utf8',
      stdio: 'pipe'
    });
  const server = createLibrary({ folder });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const root = 'http://127.0.0.1:' + server.address().port,
    api = root + '/api/enquiries';
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  page.setDefaultTimeout(15000);
  const token = () => 'Bearer ' + crypto.randomUUID().replaceAll('-', '').repeat(2);
  const base = { name: 'Alex Smith', email: 'alex@example.com', kind: 'hold', book: 'paper' };
  const submit = (fields = {}, authorization = token(), method = 'POST') =>
    fetch(api, {
      method,
      headers: { 'Content-Type': 'application/json', authorization },
      body: JSON.stringify(method === 'POST' ? { ...base, ...fields } : fields)
    });
  const availability = async () => (await fetch(root + '/api/availability')).json();
  try {
    for (const file of ['server.mjs', 'library.mjs', 'private/enquiries.sqlite'])
      assert.equal((await fetch(root + '/' + file)).status, 404);
    assert.equal((await fetch(api)).status, 401);
    await page.goto(root + '/books/paper/');
    await reviewLibrary(page);
    const posted = page.waitForRequest((r) => r.method() === 'POST' && r.url() === api);
    await page.click('#send');
    const wait = (text) => page.locator('#status').filter({ hasText: text }).waitFor();
    await wait('Request received');
    const req = await posted,
      auth = req.headers().authorization;
    assert.match(page.url(), /\/request\/index\.html#manage=[a-f0-9]{64}$/);
    assert.match(await downloaded(page, '#save-link'), /#1.*#manage=/s);
    const retry = await submit(req.postDataJSON(), auth);
    assert.equal(retry.status, 200);
    assert.doesNotMatch(await retry.text(), /alex|paper|example|thread/i);
    assert.equal((await submit()).status, 409);
    assert.equal((await submit({ book: 'retired' })).status, 422);
    assert.equal((await submit({ email: 'invalid' })).status, 422);
    assert.equal(JSON.parse(command('show', 1)).details.book, 'paper');
    assert.throws(() => command('issue', 1));
    command('ready', 1);
    assert.equal((await submit({ action: 'cancel', version: 0 }, auth, 'PATCH')).status, 409);
    await page.click('#refresh');
    await wait('Ready to collect');
    command('issue', 1);
    await page.click('#refresh');
    await wait('On loan');
    assert.ok(await page.isHidden('#withdraw'));
    assert.throws(() => command('cancel', 1));
    assert.equal((await submit()).status, 409);
    command('return', 1);
    assert.deepEqual(await availability(), {});
    command('remove', 1);
    assert.equal((await fetch(api, { headers: { authorization: auth } })).status, 404);
    await page.goto(root + '/events/mending/');
    const date = await page.inputValue('[name=date]');
    const booking = { kind: 'event', event: 'mending', date, places: '4' };
    assert.equal((await submit({ ...booking, date: '2020-01-02' })).status, 422);
    assert.equal((await submit({ ...booking, places: '7' })).status, 422);
    assert.equal((await submit({ ...booking, event: 'bike' })).status, 422);
    await page.selectOption('[name=places]', '4');
    await reviewLibrary(page);
    await page.click('#send');
    await wait('Request received');
    const capacityKey = 'event/mending/' + date;
    assert.deepEqual(await availability(), { [capacityKey]: 4 });
    assert.equal((await submit(booking)).status, 409);
    command('confirm', 2);
    await page.click('#refresh');
    await wait('Confirmed');
    await page.click('#withdraw');
    await page.click('#cancel');
    await wait('Request cancelled');
    assert.deepEqual(await availability(), {});
    const attempts = await Promise.all([submit(booking), submit(booking)]);
    assert.deepEqual(attempts.map((r) => r.status).sort(), [201, 409]);
    const shift = { kind: 'volunteer', shift: 'Help at the repair desk', date, availability: 'Just once' };
    assert.equal((await submit(shift)).status, 201);
    assert.equal((await submit({ ...shift, shift: 'Unknown' })).status, 422);
    assert.equal((await submit({ kind: 'pledge', frequency: 'Monthly', amount: '0' })).status, 422);
    assert.equal((await submit({ kind: 'pledge', frequency: 'Monthly', amount: '20' })).status, 201);
    assert.equal(JSON.parse(command('show', 5)).details.amount, '20');
    command('close', 5);
    assert.equal((await submit({ kind: 'join' })).status, 201);
    assert.equal((await submit({ kind: 'contact', topic: 'General enquiry' })).status, 422);
    assert.equal((await submit({ kind: 'donate', quantity: 'Up to 5 books', message: 'Poetry' })).status, 201);
    assert.doesNotMatch(command('list'), /alex|example/i);
  } finally {
    await page.close();
    server.close();
    await once(server, 'close');
  }
}

async function checkForma({ page, loc, click, press, go, onPage, address }) {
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
}

async function checkPip({ page, loc, click, press, go, onPage, address }) {
  await click('#mode');
  await click('.lead .secondary');
  await onPage('classes');
  assert.equal(await loc('html').getAttribute('data-bs-theme'), 'dark');
  await click('#mode');
  await click('[data-age="2"]');
  assert.deepEqual(await loc('[data-ages]:visible').evaluateAll((items) => items.map((item) => item.id)), [
    'sensory',
    'paint',
    'story'
  ]);
  await click('[data-age="6"]');
  assert.equal(await loc('[data-ages]:visible').count(), 2);
  await click('#paint summary');
  await loc('#paint details[open]').waitFor();
  await click('#paint .text-link');
  await onPage('visit');
  assert.equal(await loc('[name=session]').inputValue(), 'paint');
  await page.setViewportSize({ width: 390, height: 844 });
  assert.ok(await loc('#menu svg').isVisible());
  await click('#menu');
  await press('Escape');
  await loc('#menu:focus').waitFor();
  await click('#menu');
  await loc('#navigation nav').getByText('Timetable', { exact: true }).tap();
  await onPage('timetable');
  await click('[data-day="6"]');
  await click('a[href*="session=building"]:visible');
  await onPage('visit');
  const field = (name) => loc('#enquiry [name=' + name + ']');
  assert.equal(await field('session').inputValue(), 'building');
  assert.equal(await field('time').inputValue(), '11 am');
  assert.equal(await field('date').evaluate((el) => el.valueAsDate.getUTCDay()), 6);
  assert.ok(await loc('form select').evaluateAll((nodes) => nodes.every((el) => el.clientHeight >= 42)));
  await field('children').selectOption('3');
  assert.equal(await field('total').textContent(), '£36');
  await click('[type=submit]');
  assert.ok(await loc('#draft').isHidden());
  await field('adult').fill('Alex Test');
  await field('email').fill('alex@example.org');
  const date = await field('date').inputValue();
  await field('date').evaluate((el) => {
    el.stepUp();
    el.dispatchEvent(new Event('input'));
  });
  assert.equal(await field('date').evaluate((el) => el.validity.customError), true);
  await field('date').fill(date);
  await click('[type=submit]');
  await loc('#draft[open]').waitFor();
  const mail = new URL(await loc('[data-mail]').getAttribute('href'));
  assert.equal(mail.protocol, 'mailto:');
  assert.match(mail.searchParams.get('body'), /Little builders[\s\S]*Children: 3[\s\S]*£36/);
  await press('Escape');
  await go('parties');
  await click('.feature .text-link');
  await onPage('visit');
  await field('children').selectOption('12');
  assert.equal(await field('total').textContent(), '£195');
  await field('session').selectOption('play');
  assert.equal(await field('children').inputValue(), '8');
  assert.equal(await field('time').locator('option').count(), 3);

  await click('#menu');
  await loc('#navigation nav').getByText('Play ideas', { exact: true }).tap();
  await onPage('blog');
  await click('[data-age="6"]');
  assert.deepEqual(await loc('.ideas a:visible').evaluateAll((items) => items.map((link) => link.href)), [
    address('blog/two-colour-garden'),
    address('blog/bridge-for-bear')
  ]);
  await page.getByRole('link', { name: 'Build a bridge for Bear' }).tap();
  await onPage('blog/bridge-for-bear');
  const supply = page.getByRole('checkbox', { name: 'A tea towel' });
  await supply.check();
  assert.ok(await supply.isChecked());
  await click('.idea-links a:last-child');
  await onPage('blog/tiny-cafe');
  await click('.play-idea .back');
  await onPage('blog');
  await click('[data-age="1"]');
  assert.equal(await loc('.ideas a:visible').count(), 2);
  await click('[data-age="0"]');
  assert.equal(await loc('.ideas a:visible').count(), 4);
  await click('.ideas a[href*="two-colour-garden"]');
  await onPage('blog/two-colour-garden');
  await click('.idea-links .text-link');
  await loc('#paint:target').waitFor();
}
