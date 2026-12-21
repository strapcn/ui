import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import { routeCdn } from './route-cdn.mjs';
import { fileName, routes } from '../examples/admin/default/navigation.mjs';
import { fromPreset } from '../apps/docs/src/components/theme-designer/theme.mjs';
import { themeCss } from '../apps/docs/src/components/theme-designer/stylesheet.mjs';

const docs = new URL('../apps/docs/', import.meta.url);
const require = createRequire(new URL('package.json', docs));
const JSZip = require('jszip');
const { preview } = await import(pathToFileURL(require.resolve('astro')).href);
const dist = path.resolve(process.argv[2] || 'apps/docs/dist');
const zip = await JSZip.loadAsync(await readFile(path.join(dist, 'downloads/strapcn-admin-default.zip')), {
  checkCRC32: true
});
const temp = await mkdtemp(path.join(tmpdir(), 'strapcn-admin-'));
let browser, server, zipServer;
try {
  assert.equal(routes.length, 26);
  assert.deepEqual(
    Object.keys(zip.files)
      .filter((name) => name.endsWith('.html'))
      .sort(),
    routes.map(fileName).sort()
  );
  for (const name of [
    'index.html',
    'theme.css',
    'LICENSE-shadcn-admin.txt',
    'LICENSE',
    'assets/inter-LICENSE.txt',
    'assets/lucide-LICENSE.txt',
    'assets/remixicon-LICENSE.txt'
  ])
    assert.ok(zip.file(name), name);
  // Exercise the exact offline download and compare its runtime files to the site.
  for (const [name, entry] of Object.entries(zip.files)) {
    assert.match(name, /^(assets\/)?[\w.-]+$/);
    const target = path.join(temp, name);
    assert.ok(target.startsWith(temp + path.sep));
    await mkdir(path.dirname(target), { recursive: true });
    const content = await entry.async('nodebuffer');
    if (/\.(css|js|svg|woff2)$/.test(name))
      assert.ok(content.equals(await readFile(path.join(dist, 'admin/default', name))), name);
    await writeFile(target, content);
  }
  const channel = process.env.STRAPCN_BROWSER_CHANNEL;
  browser = await chromium.launch(channel ? { channel } : {});
  server = await preview({
    root: fileURLToPath(docs),
    outDir: dist,
    logLevel: 'error',
    server: { host: '127.0.0.1', port: 0 }
  });
  const origin = new URL(server.urls?.local[0] ?? 'http://127.0.0.1:' + server.port).origin;
  const download = pathToFileURL(path.join(temp, 'index.html')).href;
  const hosted = origin + '/admin/default/';
  zipServer = await preview({
    root: fileURLToPath(docs),
    outDir: temp,
    logLevel: 'error',
    server: { host: '127.0.0.1', port: 0 }
  });
  const servedZip = new URL('/index.html', zipServer.urls?.local[0] ?? 'http://127.0.0.1:' + zipServer.port).href;
  const offline = await checkDocuments(download);
  assert.deepEqual(
    await checkDocuments(hosted),
    offline,
    'Hosted pages and ZIP have identical content without JavaScript'
  );
  await checkNavigation(hosted);
  await checkNavigation(servedZip);
  await checkInteractions(download);
  await checkInteractions(hosted);
  console.log(
    'All 26 admin pages passed with in-place navigation in the demo and served ZIP, plus offline, no-script, interaction and responsive checks.'
  );
} finally {
  await browser?.close();
  await zipServer?.stop();
  await server?.stop();
  await rm(temp, { recursive: true, force: true });
}

function address(root, route) {
  return root.endsWith('.html') ? new URL(fileName(route), root).href : root + (route ? route + '/' : '');
}

async function watch(page, root) {
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('requestfailed', (request) => {
    const from = request.frame().url();
    const { errorText } = request.failure();
    // Chromium can speculatively preload dashboard assets before the legacy bookmark redirects.
    if (from === root + '#settings/appearance' && errorText === 'net::ERR_ABORTED' && !request.isNavigationRequest())
      return;
    errors.push(`${errorText} for ${request.url()} on ${from}`);
  });
  page.on('response', (response) => {
    if (response.status() >= 400) errors.push(response.url());
  });
  await page.route(/^https?:/, (route) =>
    new URL(route.request().url()).origin === new URL(root).origin ? route.continue() : route.abort()
  );
  if (!root.startsWith('file:')) await routeCdn(page);
  return errors;
}

async function checkDocuments(root) {
  const page = await browser.newPage({ javaScriptEnabled: false });
  const errors = await watch(page, root);
  const pages = new Set(routes.map((route) => address(root, route)));
  const linked = new Set();
  const content = {};
  for (const route of routes) {
    const url = address(root, route);
    await page.goto(url);
    assert.equal(page.url(), url);
    assert.ok(await page.locator('main h1').isVisible(), url);
    assert.equal(await page.locator('body').getAttribute('data-page'), route || 'dashboard');
    if (['tasks', 'users', 'customers', 'products'].includes(route))
      assert.equal(await page.locator('tbody tr').count(), 10);
    if (route === 'apps') assert.equal(await page.locator('[data-app]').count(), 9);
    if (route === 'chats') assert.equal(await page.locator('[data-thread]').count(), 10);
    if (route.startsWith('settings')) assert.ok(await page.locator('#preferences [name]').count());
    if (!route) assert.equal(await page.locator('.bar').count(), 12);
    const links = await page.locator('a[href]').evaluateAll((items) => items.map((el) => el.getAttribute('href')));
    for (const href of links) {
      if (href === '#main' || href.startsWith('https://')) continue;
      const target = new URL(href, url).href;
      assert.ok(pages.has(target), url + ' links to ' + target);
      linked.add(target);
    }
    content[route] = (await page.locator('main').innerText()).replace(/\s+/g, ' ').trim();
  }
  assert.deepEqual(linked, pages, 'Every page is linked without scripts');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(root);
  await page.locator('.page-menu summary').click();
  await page.locator('.page-menu').getByRole('link', { name: 'Tasks', exact: true }).click();
  await page.waitForLoadState();
  assert.equal(page.url(), address(root, 'tasks'));
  if (!root.startsWith('file:')) {
    // The surrounding viewer uses a separate web font. The admin itself must use the included Inter font.
    await page.route('https://fonts.googleapis.com/**', (r) => r.fulfill({ contentType: 'text/css', body: '' }));
    await page.goto(new URL('/preview/admin/default/users/', root).href);
    assert.equal(await page.frameLocator('iframe').locator('tbody tr').count(), 10);
  }
  assert.deepEqual(errors, []);
  await page.close();
  return content;
}

async function checkNavigation(root) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 600 } });
  const errors = await watch(page, root);
  const ready = (id) => page.waitForFunction((id) => window.Admin?.route === id, id);
  const link = (label) => page.locator('.rail a[title="' + label + '"]');
  await page.goto(root);
  await ready('dashboard');
  await page.evaluate(async () => {
    await document.fonts.ready;
    const nav = document.querySelector('.rail > nav');
    nav.scrollTop = 36;
    const elements = ['.rail', '.topbar', '.search-btn', '.tools'].map((s) => document.querySelector(s));
    const bounds = () =>
      elements.map((node) => {
        const { x, y, width, height } = node.getBoundingClientRect();
        return [x, y, width, height];
      });
    const original = JSON.stringify(bounds());
    window.shifts = [];
    function sample() {
      if (!document.querySelector('#main h1')) window.shifts.push('missing content');
      if (document.querySelector('.surface')) {
        if (elements.some((el) => !el.isConnected)) window.shifts.push('replaced workspace');
        if (original !== JSON.stringify(bounds())) window.shifts.push('header moved');
        if (nav.scrollTop !== 36) window.shifts.push('sidebar scrolled');
      }
      requestAnimationFrame(sample);
    }
    sample();
  });
  const y = await page.evaluate(() => {
    scrollTo({ top: 100, behavior: 'instant' });
    return scrollY;
  });
  assert.ok(y > 0);
  await link('Tasks').click();
  await ready('tasks');
  assert.equal(await page.evaluate(() => scrollY), 0);
  await page.locator('#filter').fill('Design');
  await page.goBack();
  await ready('dashboard');
  assert.equal(await page.evaluate(() => scrollY), y);
  await page.goForward();
  await ready('tasks');
  assert.equal(await page.locator('#filter').inputValue(), 'Design');
  await page.locator('#clear-filter').click();

  // Hold an earlier response until after a second click. The old page stays usable while waiting.
  const users = address(root, 'users');
  let resume;
  const pending = new Promise((done) => (resume = done));
  await page.route(users, async (route) => {
    await pending;
    await route.continue();
  });
  const requested = page.waitForRequest(users);
  await link('Users').click();
  await requested;
  assert.ok(await page.locator('#filter').isVisible());
  await link('Apps').click();
  await ready('apps');
  const finished = page.waitForEvent('requestfinished', (request) => request.url() === users);
  resume();
  await finished;
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  assert.equal(page.url(), address(root, 'apps'));

  for (const route of routes) {
    if (!route) continue;
    // The command palette includes every route. Standalone pages have a real link back home.
    if (!(await page.locator('.surface').count())) {
      await page.locator('main a').filter({ hasText: 'Back to dashboard' }).click();
      await ready('dashboard');
    }
    await page.keyboard.press('Control+k');
    const href = new URL(address(root, route)).pathname;
    const target = root.endsWith('.html') ? fileName(route) : href;
    await page.locator('#results a[href="' + target + '"]').click();
    await ready(route);
    assert.equal(page.url(), address(root, route));
    assert.equal(await page.locator('main h1').count(), 1);
    assert.equal(await page.locator('main:focus').count(), 1);
    assert.equal(await page.locator('dialog[open]').count(), 0);
    if (await page.locator('.surface').count()) {
      const current = ['analytics', 'reports', 'notifications'].includes(route) ? '' : route;
      const menu = ['customers', 'products'].includes(route) ? '.topbar' : '.rail';
      assert.equal(await page.locator(menu + ' [aria-current]').evaluate((a) => a.href), address(root, current));
    }
  }
  assert.deepEqual(await page.evaluate(() => window.shifts), [], 'Workspace stayed mounted and stable on every frame');
  // If a host returns a fallback document for a fetch, let the browser follow the actual link.
  await page.reload();
  await ready('notifications');
  await page.route(address(root, 'tasks'), (route) =>
    route.request().isNavigationRequest()
      ? route.continue()
      : route.fulfill({ contentType: 'text/html', body: '<main id="main">Unavailable</main>' })
  );
  await page.evaluate(() => (window.previousDocument = true));
  await link('Tasks').click();
  await ready('tasks');
  assert.equal(await page.evaluate(() => window.previousDocument), undefined);
  assert.equal(await page.locator('tbody tr').count(), 10);
  assert.deepEqual(errors, []);
  await page.close();
}

async function checkInteractions(root) {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    colorScheme: 'light',
    reducedMotion: 'reduce',
    hasTouch: true
  });
  const errors = await watch(page, root);
  const loc = (selector) => page.locator(selector);
  const click = (selector) => loc(selector).click();
  const action = (name) => click('[data-action="' + name + '"]:visible');
  const press = (key) => page.keyboard.press(key);
  const prefs = () =>
    page.evaluate(() => [
      document.documentElement.dataset.bsTheme,
      document.documentElement.dataset.sidebar,
      document.documentElement.dataset.layout,
      document.dir
    ]);
  const choose = (value) => loc('#modal input[value="' + value + '"]').check();
  // The initial HTML is already visible when the downloaded scripts start restoring local edits.
  const ready = (id) => page.waitForFunction((id) => window.Admin?.route === id, id);
  const go = async (id) => {
    await page.goto(address(root, id === 'dashboard' ? '' : id));
    await ready(id);
  };
  const noOverflow = async (label) =>
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), label);
  await page.goto(root + '#settings/appearance');
  await page.waitForURL(address(root, 'settings/appearance'));
  await ready('settings/appearance');
  assert.ok(await loc('#preferences [name=font]').isVisible());
  await go('dashboard');
  // Reopen a workspace saved before the brand changed, including a custom team and active selection.
  for (const active of ['Northwind', 'Strapcn Admin']) {
    await page.evaluate((active) => {
      const previous = 'Strap' + 'CN Admin';
      localStorage.setItem(
        'strapcn-admin-v1',
        JSON.stringify({
          team: active === 'Northwind' ? active : previous,
          teams: [previous, 'Acme Inc.', 'Northwind', 'Studio']
        })
      );
    }, active);
    await page.reload();
    await ready('dashboard');
    await action('team');
    assert.equal(await loc('[data-choice="0"]').innerText(), 'Strapcn Admin');
    assert.equal(await loc('.team .identity strong').innerText(), active);
    await press('Escape');
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('strapcn-admin-v1')));
    assert.equal(saved.team, active);
    assert.deepEqual(saved.teams, ['Strapcn Admin', 'Acme Inc.', 'Northwind', 'Studio']);
  }
  await loc('.metric').first().waitFor();
  await page.evaluate(() => document.fonts.ready);
  assert.equal(await loc('.metric').count(), 4);
  assert.equal(await loc('.bar').count(), 12);
  const csv = page.waitForEvent('download');
  await click('[data-report]');
  assert.equal((await csv).suggestedFilename(), 'monthly-performance.csv');
  await action('appearance');
  assert.equal((await loc('#modal').boundingBox()).width, 384);
  assert.equal(await loc('#modal input:visible').count(), 11);
  assert.ok(await loc('#modal [value=system]').evaluate((el) => el.matches(':focus')));
  await press('Shift+Tab');
  await press('Shift+Tab');
  assert.equal(await page.evaluate(() => document.activeElement.dataset.action), 'reset-all');
  for (const value of ['light', 'dark', 'sidebar', 'floating', 'full', 'compact', 'rtl']) await choose(value);
  // Enabling the RTL stylesheet starts a request that the upcoming reload can cancel.
  await page.waitForFunction(() => Boolean(document.getElementById('rtl').sheet));
  assert.deepEqual(await prefs(), ['dark', 'floating', 'compact', 'rtl']);
  assert.equal((await loc('#modal').boundingBox()).x, 0);
  await press('Escape');
  assert.ok(await loc('[data-action=appearance]').evaluate((el) => el.matches(':focus')));
  // Inspect the layout as soon as parsing finishes, before the deferred app script runs.
  await page.addInitScript(() => {
    document.addEventListener('readystatechange', () => {
      if (document.readyState !== 'interactive') return;
      const root = document.documentElement;
      window.parsedAppearance = [root.dataset.bsTheme, root.dataset.sidebar, root.dataset.layout, root.dir];
    });
  });
  await page.reload();
  await ready('dashboard');
  assert.deepEqual(await page.evaluate(() => window.parsedAppearance), ['dark', 'floating', 'compact', 'rtl']);
  assert.deepEqual(await prefs(), ['dark', 'floating', 'compact', 'rtl']);
  await click('.rail a[title="Apps"]');
  await ready('apps');
  assert.deepEqual(await page.evaluate(() => window.parsedAppearance), ['dark', 'floating', 'compact', 'rtl']);
  assert.deepEqual(await prefs(), ['dark', 'floating', 'compact', 'rtl']);
  await action('appearance');
  await action('reset-sidebar');
  assert.deepEqual(await prefs(), ['dark', 'inset', 'compact', 'rtl']);
  await action('reset-all');
  assert.deepEqual(await prefs(), ['light', 'inset', 'default', 'ltr']);
  await press('Escape');
  await page.emulateMedia({ colorScheme: 'dark' });
  await loc('html[data-bs-theme=dark]').waitFor({ state: 'attached' });
  await page.emulateMedia({ colorScheme: 'light' });
  await press('Control+b');
  assert.equal((await prefs())[2], 'compact');
  await press('Control+b');
  await press('Control+k');
  await loc('.palette input').fill('tasks');
  await press('Enter');
  await loc('#records').waitFor();
  await ready('tasks');
  assert.equal(page.url(), address(root, 'tasks'));

  await click('#create');
  await loc('[name=title]').fill('Review <example> & approve');
  await click('#modal [type=submit]');
  await loc('#filter').fill('Review <example>');
  assert.equal(await loc('tbody tr').count(), 1);
  assert.equal(await loc('.task-name span:last-child').innerText(), 'Review <example> & approve');
  await loc('[data-pick]').check();
  await click('#delete');
  await click('#modal [type=submit]');
  assert.equal(await loc('tbody .empty').count(), 1);
  await click('#clear-filter');
  await click('[data-sort=title]');
  assert.equal(await loc('[aria-sort=ascending]').count(), 1);
  await click('[aria-label="Next page"]');
  assert.equal(await loc('#pagination [aria-current]').innerText(), '2');
  await click('[data-filter=status]');
  await click('[data-choice=Done]');
  await press('Escape');
  assert.ok((await loc('.symbol').first().innerText()) === 'Done');
  await go('users');
  await click('#invite');
  await loc('#modal [name=name]').fill('New Member');
  await loc('#modal [name=email]').fill('new@example.com');
  await click('#modal [type=submit]');
  await page.reload();
  await ready('users');
  assert.match(await loc('tbody tr').first().innerText(), /New Member.*Invited/);
  await click('.rail a[title="Tasks"]');
  await ready('tasks');
  assert.match(await loc('[data-filter=status]').innerText(), /Status \(1\)/);
  assert.equal(await loc('[aria-sort=ascending]').count(), 1);
  assert.equal(await loc('.symbol').first().innerText(), 'Done');
  await click('#clear-filter');
  await go('apps');
  await click('[data-app=Figma]');
  assert.equal(await loc('[data-app=Figma]').getAttribute('aria-pressed'), 'true');
  await go('notifications');
  await loc('[data-read]').first().click();
  assert.equal(await loc('[data-read]').count(), 2);
  await click('.notice-list a');
  await ready('settings/notifications');
  await loc('[value="Product releases"]').check();
  await click('#preferences [type=submit]');
  await go('notifications');
  assert.equal(await loc('[data-read]').count(), 3);
  await click('[data-restore]');
  assert.equal(await loc('[data-read]').count(), 4);
  await go('apps');
  assert.equal(await loc('[data-app=Figma]').getAttribute('aria-pressed'), 'true');
  await go('settings');
  await loc('input[name=username]').fill('Morgan');
  await click('#preferences [type=submit]');
  assert.equal(await loc('.account strong').innerText(), 'Morgan');

  await page.setViewportSize({ width: 390, height: 844 });
  await action('appearance');
  assert.equal(await loc('#modal input:visible').count(), 5);
  await press('Escape');
  await action('sidebar');
  await click('#modal [title="Chats"]');
  await ready('chats');
  await click('[data-thread="0"]');
  await loc('[name=message]').fill('Tomorrow at 9?');
  await press('Enter');
  await page.reload();
  await ready('chats');
  await click('[data-thread="0"]');
  assert.equal(await loc('.sent').innerText(), 'Tomorrow at 9?');
  await click('.return');
  await go('sign-in');
  await loc('[name=email]').fill('sample@example.com');
  await loc('[name=password]').fill('Demo-only-value');
  await click('form [type=submit]');
  await loc('.metric').first().waitFor();
  await ready('dashboard');
  assert.doesNotMatch(await page.evaluate(() => JSON.stringify(localStorage)), /Demo-only-value/);
  assert.equal(await loc('.account strong').innerText(), 'Morgan');
  assert.equal(await loc('.rail .count').innerText(), '2');
  await go('settings/display');
  await page.evaluate(() => document.fonts.ready);
  assert.ok(
    await loc('.settings-body nav [aria-current]').evaluate((tab) => {
      const bounds = tab.getBoundingClientRect();
      const nav = tab.parentElement.getBoundingClientRect();
      return bounds.left >= nav.left - 1 && bounds.right <= nav.right + 1;
    }),
    'Active settings tab fits after the font loads'
  );
  await go('forgot-password');
  await loc('[name=email]').fill('sample@example.com');
  await click('form [type=submit]');
  await ready('otp');
  await loc('[name=otp]').fill('123456');
  await click('form [type=submit]');
  await ready('dashboard');
  for (const width of [320, 390, 640, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    await go('dashboard');
    assert.equal(
      await loc('.metric').evaluateAll((items) => new Set(items.map((el) => el.offsetLeft)).size),
      width >= 1024 ? 4 : width >= 640 ? 2 : 1
    );
    for (const id of [
      'dashboard',
      'tasks',
      'users',
      'customers',
      'products',
      'apps',
      'chats',
      'settings/appearance',
      'sign-in-2',
      '404'
    ]) {
      await go(id);
      await noOverflow(id + ' at ' + width + 'px');
    }
  }
  assert.deepEqual(errors, []);
  if (!root.startsWith('file:')) return page.close();
  // Opening a ZIP from disk uses native file links. The layout must still survive each new document.
  await page.setViewportSize({ width: 1440, height: 600 });
  await go('dashboard');
  await loc('.rail > nav').evaluate((nav) => (nav.scrollTop = 36));
  const search = await loc('.search-btn').boundingBox();
  await click('.rail a[title="Tasks"]');
  await ready('tasks');
  assert.equal(page.url(), address(root, 'tasks'));
  assert.equal(await loc('.rail > nav').evaluate((nav) => nav.scrollTop), 36);
  assert.deepEqual(await loc('.search-btn').boundingBox(), search);
  // A Theme Designer export should work with the same files over file://.
  await go('dashboard');
  const catalog = JSON.parse(await readFile(path.join(dist, 'theme-designer/tokens.json'), 'utf8'));
  catalog.index = new Map(catalog.tokens.map((token) => [token.name, token]));
  const custom = themeCss(fromPreset('iris'), catalog, 'strapcn');
  await writeFile(path.join(temp, 'custom.css'), custom);
  await page.addStyleTag({ url: './theme.css' });
  await page.addStyleTag({ url: './custom.css' });
  const barColor = () =>
    loc('.bar > div')
      .first()
      .evaluate((el) => getComputedStyle(el).backgroundColor);
  assert.equal(await barColor(), 'rgb(85, 67, 187)');
  await page.emulateMedia({ colorScheme: 'dark' });
  await loc('html[data-bs-theme=dark]').waitFor({ state: 'attached' });
  assert.equal(await barColor(), 'rgb(184, 170, 255)');
  assert.deepEqual(errors, []);
  await page.close();
}
