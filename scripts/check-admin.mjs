import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import { fromPreset } from '../apps/docs/src/components/theme-designer/theme.mjs';
import { themeCss } from '../apps/docs/src/components/theme-designer/stylesheet.mjs';

const require = createRequire(new URL('../apps/docs/package.json', import.meta.url));
const JSZip = require('jszip');
const dist = path.resolve(process.argv[2] || 'apps/docs/dist');
const zip = await JSZip.loadAsync(await readFile(path.join(dist, 'downloads/strapcn-admin-default.zip')), {
  checkCRC32: true
});
const temp = await mkdtemp(path.join(tmpdir(), 'strapcn-admin-'));
let browser;
try {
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
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    colorScheme: 'light',
    reducedMotion: 'reduce',
    hasTouch: true
  });
  page.setDefaultTimeout(4500);
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('requestfailed', (request) => errors.push(request.url()));
  await page.route(/^https?:/, (route) => route.abort());
  const root = pathToFileURL(path.join(temp, 'index.html')).href;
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
  const go = async (hash) => {
    await page.goto(root + '#' + hash);
    await page.waitForFunction((id) => document.title.startsWith(Admin.pages[id].title + ' |'), hash);
  };
  const noOverflow = async (label) =>
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), label);
  await page.goto(root);
  // Reopen a workspace saved before the brand changed, including a custom team and active selection.
  for (const active of ['Northwind', 'strapcn Admin']) {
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
    await action('team');
    assert.equal(await loc('[data-choice="0"]').innerText(), 'strapcn Admin');
    assert.equal(await loc('.team .identity strong').innerText(), active);
    await press('Escape');
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('strapcn-admin-v1')));
    assert.equal(saved.team, active);
    assert.deepEqual(saved.teams, ['strapcn Admin', 'Acme Inc.', 'Northwind', 'Studio']);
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
  assert.deepEqual(await prefs(), ['dark', 'floating', 'compact', 'rtl']);
  assert.equal((await loc('#modal').boundingBox()).x, 0);
  await press('Escape');
  assert.ok(await loc('[data-action=appearance]').evaluate((el) => el.matches(':focus')));
  await page.reload();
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
  assert.match(await loc('tbody tr').first().innerText(), /New Member.*Invited/);
  await go('apps');
  await click('[data-app=Figma]');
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
  await click('#modal [href="#chats"]');
  await click('[data-thread="0"]');
  await loc('[name=message]').fill('Tomorrow at 9?');
  await press('Enter');
  await page.reload();
  await click('[data-thread="0"]');
  assert.equal(await loc('.sent').innerText(), 'Tomorrow at 9?');
  await click('.return');
  await go('sign-in');
  await loc('[name=email]').fill('sample@example.com');
  await loc('[name=password]').fill('Demo-only-value');
  await click('form [type=submit]');
  await loc('.metric').first().waitFor();
  assert.doesNotMatch(await page.evaluate(() => JSON.stringify(localStorage)), /Demo-only-value/);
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
  console.log('Admin ZIP, local demo data, navigation, settings, forms and responsive layouts passed.');
} finally {
  await browser?.close();
  await rm(temp, { recursive: true, force: true });
}
