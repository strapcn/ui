import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const catalog = JSON.parse(readFileSync('apps/docs/src/data/catalog.json', 'utf8'));
const marketingAssets = JSON.parse(readFileSync('apps/docs/src/data/marketing.json', 'utf8'));
for (const kind of ['components', 'blocks']) {
  for (const item of catalog[kind])
    item.examples = JSON.parse(readFileSync('apps/docs/src/data/items/' + kind + '/' + item.name + '.json', 'utf8'));
}
const dist = path.resolve('packages/strapcn/dist');
const assets = path.resolve('apps/docs/public/assets');
const origin = 'http://127.0.0.1:4387';
const browser = await chromium.launch(
  process.env.STRAPCN_BROWSER_CHANNEL ? { channel: process.env.STRAPCN_BROWSER_CHANNEL } : {}
);
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
page.setDefaultTimeout(6000);
const errors = [];
page.on('pageerror', (err) => errors.push(err.message));
let markup = '',
  edition = 'lite',
  direction = 'ltr',
  mode = 'light',
  copiedCss = '',
  copiedJs = '',
  posted = '';
const requests = new Set();
await page.route('**/*', async (route) => {
  const { pathname, origin: requestOrigin } = new URL(route.request().url());
  // Portraits are replaceable consumer content. Exercise the UI offline with a local photo.
  if (requestOrigin !== origin && route.request().resourceType() === 'image')
    return route.fulfill({ path: path.join(assets, 'images/avatars/avatar1.png') });
  assert.equal(requestOrigin, origin, 'Unexpected external dependency ' + route.request().url());
  if (pathname === '/form-test') {
    posted = route.request().postData() ?? '';
    return route.fulfill({ contentType: 'text/html', body: 'Submitted' });
  }
  if (pathname.startsWith('/dist/')) {
    const file = pathname.slice(6);
    assert.ok(!file.includes('..'));
    requests.add(file);
    return route.fulfill({
      path: path.join(dist, file),
      contentType: file.endsWith('.js') ? 'application/javascript' : 'text/css'
    });
  }
  if (pathname.startsWith('/assets/')) {
    const file = path.resolve(assets, decodeURIComponent(pathname.slice(8)));
    assert.ok(file.startsWith(assets + path.sep));
    return route.fulfill({ path: file });
  }
  if (pathname === '/fixture') {
    const { stem } = catalog.editions[edition];
    return route.fulfill({
      contentType: 'text/html',
      body:
        '<!doctype html><html lang="en" dir="' +
        direction +
        '" data-bs-theme="' +
        mode +
        '"><head><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/dist/' +
        stem +
        (direction === 'rtl' ? '.rtl' : '') +
        '.min.css">' +
        (copiedCss ? '<style>' + copiedCss + '</style>' : '') +
        '<script defer src="/dist/' +
        stem +
        '.min.js"></script></head><body>' +
        markup +
        (copiedJs ? '<script>' + copiedJs + '</script>' : '') +
        '</body></html>'
    });
  }
  return route.fulfill({ status: 404, body: '' });
});

async function load(html, name = 'lite', options = {}) {
  markup = html;
  edition = name;
  direction = options.direction ?? 'ltr';
  mode = options.mode ?? 'light';
  copiedCss = options.css ?? '';
  copiedJs = options.js ?? '';
  errors.length = 0;
  requests.clear();
  await page.goto(origin + '/fixture', { waitUntil: 'load' });
  const state = await page.evaluate(() => ({
    init: typeof window.strapcn?.init,
    color: getComputedStyle(document.documentElement).getPropertyValue('--bs-fg-body').trim()
  }));
  assert.equal(state.init, 'function');
  assert.ok(state.color, 'Missing theme tokens');
  assert.deepEqual(errors, []);
  assert.equal(requests.size, options.expectedRequests ?? 2, 'Unexpected number of loaded assets');
}
const item = (kind, slug) => catalog[kind].find((i) => i.name === slug);
function example(kind, slug, test) {
  return item(kind, slug).examples.find(test)?.html;
}
function loadMarketing(slug, variant, options = {}) {
  const id = 'blocks/' + slug + '/' + variant.id;
  return load(variant.html, 'lite', {
    ...options,
    css: marketingAssets.css,
    js: marketingAssets.scripts[id]
  });
}
function marketingExample(slug, test = () => true) {
  return item('blocks', slug).examples.find(test);
}

async function assertMenubarAlignment(id) {
  const popup = page.locator(`#${id}[data-bs-placement="bottom-start"]`);
  await popup.waitFor();
  const offsets = await popup.evaluate((menu) => {
    const panel = menu.getBoundingClientRect();
    const trigger = menu.previousElementSibling.getBoundingClientRect();
    const rail = menu.closest('.menubar').getBoundingClientRect();
    const inlineOffset =
      getComputedStyle(menu).direction === 'rtl' ? trigger.right - panel.right : panel.left - trigger.left;
    return { inlineOffset: Math.round(inlineOffset), railGap: Math.round(panel.top - rail.bottom) };
  });
  assert.deepEqual(offsets, { inlineOffset: -4, railGap: 4 }, `${id} aligns with its trigger and clears the rail`);
}

async function verifyThemeTokens() {
  const controls = `
    <button class="btn-solid theme-primary" type="button">Primary</button>
    <button class="btn-solid theme-secondary" type="button">Secondary</button>
    <span class="bg-primary">Primary surface</span>
    <input class="check" type="checkbox" checked aria-label="Example checkbox">
  `;
  const css = `
    .brand-scope {
      --bs-primary-base: light-dark(#0f766e, #5eead4);
      --bs-primary-bg: var(--bs-primary-base);
      --bs-primary-contrast: light-dark(#fff, #042f2e);
      --bs-secondary-base: light-dark(#fef3c7, #312e81);
      --bs-secondary-bg: var(--bs-secondary-base);
      --bs-secondary-contrast: light-dark(#1c1917, #fafafa);
    }
  `;
  const modes = [
    ['light', 'ltr', 'rgb(15, 118, 110)', 'rgb(255, 255, 255)', 'rgb(254, 243, 199)', 'rgb(28, 25, 23)'],
    ['dark', 'rtl', 'rgb(94, 234, 212)', 'rgb(4, 47, 46)', 'rgb(49, 46, 129)', 'rgb(250, 250, 250)']
  ];
  for (const name of ['lite', 'components', 'full']) {
    for (const [mode, direction, primary, primaryText, secondary, secondaryText] of modes) {
      await load('<div class="brand-scope">' + controls + '</div>', name, { css, mode, direction });
      const colors = await page.locator('.brand-scope > *').evaluateAll((elements) =>
        elements.map((element) => {
          const style = getComputedStyle(element);
          return { background: style.backgroundColor, text: style.color };
        })
      );
      const description = name + ' ' + mode + ' ' + direction;
      assert.deepEqual(
        colors.map(({ background }) => background),
        [primary, secondary, primary, primary],
        description + ' respects scoped Bootstrap background tokens'
      );
      assert.deepEqual(
        colors.slice(0, 2).map(({ text }) => text),
        [primaryText, secondaryText],
        description + ' respects scoped Bootstrap contrast tokens'
      );
    }
  }
}

async function verify() {
  await verifyThemeTokens();
  let fixtures = 0,
    marketing = 0;
  for (const [kind, items] of Object.entries({ components: catalog.components, blocks: catalog.blocks })) {
    for (const entry of items) {
      const copyable = marketingAssets.items.includes(kind + '/' + entry.name);
      for (const variant of entry.examples) {
        try {
          await load(variant.html, variant.edition);
          if (/<a\s/i.test(variant.html)) {
            // Scrollspy fragments and the footer's mail and phone links have real actions.
            const navigation =
              /^(navbar|nav|nav-overflow|navigation-menu|breadcrumb|sidebar(-\d+)?|footer|list-group|separator|button-group)$/.test(
                entry.name
              );
            const links = page.locator(
              navigation ? 'a[href]' : '.menu a[href], a.menu-item[href], [role=menu] a[href]'
            );
            const destinations = await links.evaluateAll((anchors) =>
              anchors.map((a) => a.getAttribute('href')).filter((href) => href !== '#' && !/^(mailto|tel):/.test(href))
            );
            assert.deepEqual(destinations, [], 'Sample menu links must stay in the example');
          }
          if (copyable) {
            await loadMarketing(entry.name, variant);
            const missingIcons = await page.locator('[class*="ri-"]').evaluateAll((elements) =>
              elements
                .filter((el) => [...el.classList].some((name) => /^ri-.*-(?:line|fill)$/.test(name)))
                .filter((el) => getComputedStyle(el, '::before').maskImage === 'none')
                .map((el) => el.className)
            );
            assert.deepEqual(missingIcons, [], 'Icons missing with copied Lite assets');
            marketing++;
          }
        } catch (e) {
          throw new Error(kind + '/' + entry.name + '/' + variant.id + ': ' + e.message, { cause: e });
        }
        fixtures++;
      }
    }
  }
  console.log(fixtures + ' bundled fixtures and ' + marketing + ' copied marketing examples with Lite passed.');
  const navbar = marketingExample('navbar', (x) => x.html.includes('data-bs-toggle="menu"'));
  for (const name of ['lite', 'components', 'full']) {
    const options = { direction: 'rtl', mode: 'dark' };
    if (name === 'lite') await loadMarketing('navbar', navbar, options);
    else await load(navbar.html, name, options);
    const toggle = page.locator('[data-bs-toggle="drawer"]:visible').first();
    await toggle.click();
    await page.waitForSelector('dialog[open]');
    const menu = page.locator('[data-bs-toggle="menu"]:visible').first();
    await menu.click();
    await page.waitForFunction(() => !!document.querySelector('[data-bs-toggle="menu"][aria-expanded="true"]'));
    await page.keyboard.press('Escape');
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => !document.querySelector('dialog[open]'));
    assert.equal(await toggle.evaluate((el) => document.activeElement === el), true);
    const available = await page.evaluate(() => ({
      calendar: !!window.bootstrap.Datepicker,
      table: !!window.strapcn.DataTable,
      chat: !!window.strapcn.MessageScroller
    }));
    assert.deepEqual(available, { calendar: name !== 'lite', table: name !== 'lite', chat: name === 'full' });
  }
  for (const name of ['lite', 'components', 'full']) {
    await load(
      example('components', 'menu', (entry) => entry.id === 'checkboxes'),
      name
    );
    await page.locator('[data-strapcn-menu][data-bs-toggle="menu"]').click();
    const checked = page.getByRole('menuitemcheckbox', { name: 'Status bar' });
    assert.equal(await checked.getAttribute('aria-checked'), 'true');
    await checked.click();
    assert.equal(await checked.getAttribute('aria-checked'), 'false');
  }
  for (const name of ['lite', 'components', 'full']) {
    await load(
      example('components', 'menu', (entry) => entry.id === 'in-dialog'),
      name
    );
    await page.locator('[data-bs-toggle="dialog"]').click();
    const dialog = page.locator('#menu-dialog-host');
    const trigger = dialog.locator('[data-bs-toggle="menu"]');
    await trigger.focus();
    await page.keyboard.press('Enter');
    for (let index = 0; index < 3; index++) await page.keyboard.press('ArrowDown');
    await page.evaluate(() => {
      window.menuRegressionFrames = { original: window.requestAnimationFrame, callbacks: [] };
      window.requestAnimationFrame = (callback) => window.menuRegressionFrames.callbacks.push(callback);
    });
    await page.keyboard.press('ArrowRight');
    const submenu = dialog.locator('.submenu > .menu.show');
    const subtrigger = dialog.locator('.submenu > button');
    assert.equal(await submenu.count(), 1);
    // The direction-aware handler focuses synchronously. Keep any deferred
    // work frozen until after dismissal to catch focus stealing on replay.
    assert.equal(await subtrigger.getAttribute('aria-expanded'), 'true');
    // Narrow menus insert a Back action above the first command.
    const firstAction = submenu.locator('.menu-item:visible:not(:disabled)').first();
    assert.ok(await firstAction.evaluate((item) => item === document.activeElement));
    await page.keyboard.press('Escape');
    assert.equal(await trigger.getAttribute('aria-expanded'), 'true');
    assert.equal(await subtrigger.getAttribute('aria-expanded'), 'false');
    assert.equal(await subtrigger.evaluate((el) => el === document.activeElement), true);
    await page.evaluate(() => {
      const { original, callbacks } = window.menuRegressionFrames;
      window.requestAnimationFrame = original;
      for (const callback of callbacks) callback(performance.now());
    });
    await page.evaluate(() => new Promise(requestAnimationFrame));
    assert.equal(await trigger.getAttribute('aria-expanded'), 'true');
    assert.equal(await subtrigger.getAttribute('aria-expanded'), 'false');
    assert.equal(await subtrigger.evaluate((el) => el === document.activeElement), true);
    assert.equal(await dialog.evaluate((el) => el.matches(':modal')), true);
    await page.keyboard.press('Escape');
    assert.equal(await trigger.getAttribute('aria-expanded'), 'false');
    assert.equal(await dialog.evaluate((el) => el.matches(':modal')), true);
  }
  for (const name of ['components', 'full']) {
    for (const [variant, role, label] of [
      ['checkboxes', 'menuitemcheckbox', 'Show Bookmarks Bar'],
      ['radio', 'menuitemradio', 'Light']
    ]) {
      await load(
        example('components', 'context-menu', (entry) => entry.id === variant),
        name
      );
      await page.locator('[data-bs-toggle="context-menu"]').click({ button: 'right' });
      assert.equal(await page.locator('.menu.show').first().getAttribute('role'), 'menu');
      assert.equal(await page.getByRole(role, { name: label }).getAttribute('aria-checked'), 'true');
    }
    await load(
      example('components', 'context-menu', (entry) => entry.id === 'submenu'),
      name
    );
    const area = page.locator('#ctx-submenu-area');
    await area.click({ button: 'right' });
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await page.evaluate(() => {
      window.menuRegressionFrames = { original: window.requestAnimationFrame, callbacks: [] };
      window.requestAnimationFrame = (callback) => window.menuRegressionFrames.callbacks.push(callback);
    });
    await page.keyboard.press('ArrowRight');
    const submenu = page.locator('.submenu > .menu.show');
    const subtrigger = page.locator('.submenu > button');
    assert.equal(await submenu.count(), 1);
    assert.equal(await subtrigger.getAttribute('aria-expanded'), 'true');
    const firstAction = submenu.locator('.menu-item:visible:not(:disabled)').first();
    assert.ok(await firstAction.evaluate((item) => item === document.activeElement));
    await page.keyboard.press('Escape');
    assert.equal(await area.getAttribute('aria-expanded'), 'true');
    assert.equal(await subtrigger.getAttribute('aria-expanded'), 'false');
    assert.equal(await subtrigger.evaluate((el) => el === document.activeElement), true);
    await page.evaluate(() => {
      const { original, callbacks } = window.menuRegressionFrames;
      window.requestAnimationFrame = original;
      for (const callback of callbacks) callback(performance.now());
    });
    await page.evaluate(() => new Promise(requestAnimationFrame));
    assert.equal(await area.getAttribute('aria-expanded'), 'true');
    assert.equal(await subtrigger.getAttribute('aria-expanded'), 'false');
    assert.equal(await subtrigger.evaluate((el) => el === document.activeElement), true);
    await page.keyboard.press('Escape');
    assert.equal(await area.getAttribute('aria-expanded'), 'false');

    const menubar = example('components', 'menubar', (entry) => entry.id === 'basic');
    for (const direction of ['ltr', 'rtl']) {
      await load(menubar, name, { direction });
      const triggers = page.locator('.menubar > .btn-group > button');
      await triggers.nth(0).click();
      await assertMenubarAlignment('menubar-file');
      await triggers.nth(1).hover();
      assert.equal(await triggers.nth(0).getAttribute('aria-expanded'), 'false');
      assert.equal(await triggers.nth(1).getAttribute('aria-expanded'), 'true');
      await assertMenubarAlignment('menubar-edit');
      await page.keyboard.press('ArrowDown');
      assert.equal(await page.locator('#menubar-edit').evaluate((el) => el.contains(document.activeElement)), true);
      await page.keyboard.press('Escape');
    }
  }
  for (const name of ['components', 'full']) {
    await load(
      example('components', 'range', (entry) => entry.id === 'range'),
      name
    );
    const range = page.locator('.form-range');
    assert.equal(await range.getAttribute('data-range-thumbs'), '2');
    assert.equal(await range.evaluate((el) => typeof window.strapcn.Range.getInstance(el).getValues), 'function');
    assert.ok(await range.evaluate((el) => parseFloat(getComputedStyle(el, '::after').width) > 0));
    await range.locator('input').first().focus();
    await page.keyboard.press('End');
    assert.deepEqual(await range.locator('input').evaluateAll((inputs) => inputs.map((input) => input.value)), [
      '50',
      '50'
    ]);

    await load('<div id="range-host"></div>', name);
    await page.evaluate(() => {
      const host = document.querySelector('#range-host');
      host.innerHTML =
        '<div class="form-range"><input class="form-range-input" type="range" value="20"><input class="form-range-input" type="range" value="70"></div>';
      new window.bootstrap.Range(host.firstElementChild, { bubble: true, formatter: (value) => `Reading ${value}` });
      window.strapcn.init(host);
    });
    const bubble = page.locator('.form-range-bubble');
    assert.equal(await bubble.locator('.tooltip-inner').textContent(), 'Reading 20');
    const bubbleLeft = await bubble.evaluate((el) => getComputedStyle(el).left);
    await page.locator('.form-range-input').first().focus();
    await page.keyboard.press('ArrowRight');
    assert.equal(await bubble.locator('.tooltip-inner').textContent(), 'Reading 21');
    assert.notEqual(await bubble.evaluate((el) => getComputedStyle(el).left), bubbleLeft);

    await load(
      example('components', 'range', (entry) => entry.id === 'controlled'),
      name
    );
    const controlled = page.locator('.form-range');
    const fill = await controlled.evaluate((el) => parseFloat(getComputedStyle(el, '::after').width));
    assert.ok(fill > 0);
    await controlled.locator('input').first().focus();
    await page.keyboard.press('ArrowRight');
    const nextFill = await controlled.evaluate((el) => parseFloat(getComputedStyle(el, '::after').width));
    assert.ok(nextFill > 0 && nextFill < fill);

    await load(
      example('components', 'combobox', (entry) => entry.id === 'groups'),
      name
    );
    const query = page.locator('#combo-timezone');
    await query.fill('tokyo');
    assert.deepEqual(await page.locator('.menu-header:visible').allTextContents(), ['Asia/Pacific']);
    assert.equal(await page.locator('[role="group"]:visible').count(), 1);
    assert.equal(await page.locator('.menu-separator:visible').count(), 0);
    await query.fill('zzzz');
    assert.equal(await page.locator('.menu-header:visible').count(), 0);
    assert.equal(await page.locator('.combobox-no-results:visible').count(), 1);
    await query.fill('');
    assert.deepEqual(await page.locator('.menu-header:visible').allTextContents(), [
      'Americas',
      'Europe',
      'Asia/Pacific'
    ]);
    assert.equal(await page.locator('.menu-separator:visible').count(), 2);

    const clearExample = example('components', 'combobox', (entry) => entry.id === 'clear-button').replace(
      'id="combo-clear"',
      'id="combo-clear" disabled'
    );
    await load(clearExample, name);
    const editor = page.locator('#combo-clear');
    const clear = page.locator('[data-combobox-clear]');
    assert.equal(await clear.isDisabled(), true);
    await editor.evaluate((el) => (el.disabled = false));
    await page.waitForFunction(() => !document.querySelector('[data-combobox-clear]').disabled);
    await clear.click();
    assert.equal(await editor.inputValue(), '');
    assert.equal(await clear.isHidden(), true);
  }
  for (const name of ['lite', 'components', 'full']) {
    const selectExample = example('components', 'select', (entry) => entry.id === 'groups').replace(
      '<optgroup label="Vegetables">',
      '<optgroup label="Vegetables" hidden>'
    );
    await load(selectExample, name);
    await page.locator('.strapcn-select-trigger').click();
    assert.equal(await page.getByRole('option', { name: 'Carrot' }).count(), 0);
    await page.locator('optgroup[label="Vegetables"]').evaluate((el) => (el.hidden = false));
    await page.getByRole('option', { name: 'Carrot' }).waitFor();
    await page.locator('optgroup[label="Vegetables"]').evaluate((el) => (el.hidden = true));
    await page.waitForFunction(
      () => ![...document.querySelectorAll('[role="option"]')].some((el) => el.textContent.trim() === 'Carrot')
    );
  }
  await loadMarketing('hero', marketingExample('hero'));
  assert.ok(await page.locator('.mk-section').evaluate((el) => parseFloat(getComputedStyle(el).paddingBlockStart) > 0));
  await loadMarketing('faq', marketingExample('faq'));
  await page.locator('details:not([open]) > summary').first().click();
  assert.ok(await page.locator('details[open]').count());
  await loadMarketing(
    'pricing',
    marketingExample('pricing', (e) => e.html.includes('table-responsive'))
  );
  assert.equal(await page.locator('.table-responsive').evaluate((e) => getComputedStyle(e).overflowX), 'auto');
  const carousel = marketingExample('team', (e) => e.id.startsWith('carousel'));
  for (const name of ['lite', 'components', 'full']) {
    if (name === 'lite') await loadMarketing('team', carousel, { direction: 'rtl' });
    else await load(carousel.html, name);
    await page.locator('[data-team-next]').click();
    await page.waitForFunction(() => Math.abs(document.querySelector('.team-carousel-track').scrollLeft) > 0);
  }
  await loadMarketing(
    'contact',
    marketingExample('contact', (e) => e.html.includes('textarea'))
  );
  const form = page.locator('form').first();
  assert.equal(await form.evaluate((f) => f.checkValidity()), false);
  await form.locator('[name="name"]').fill('Sample Person');
  await form.locator('[name="email"]').fill('sample@example.test');
  await form.locator('[name="message"]').fill('Contact request');
  await form.evaluate((f) => (f.action = '/form-test'));
  await form.locator('[type="submit"]').click();
  await page.waitForURL('**/form-test');
  assert.match(posted, /message=Contact\+request/);
  const table = item('components', 'data-table').examples[0].html;
  for (const name of ['components', 'full']) {
    await load(table, name);
    await page.evaluate((html) => {
      const host = document.createElement('section');
      host.innerHTML = html;
      document.body.append(host);
      window.strapcn.init(host);
      window.strapcn.init(host);
    }, table);
    const second = page.locator('[data-strapcn-data-table]').nth(1);
    await second.locator('thead button').first().click();
    assert.equal(await second.locator('th[aria-sort]').first().getAttribute('aria-sort'), 'ascending');
    await second.locator('[data-table-filter]').fill('library');
    assert.match(await second.locator('[data-table-status]').textContent(), /2 rows/);
    assert.match(await page.locator('[data-table-status]').first().textContent(), /5 rows/);
  }
  for (const name of ['components', 'full']) {
    await load(item('components', 'sonner').examples[0].html, name);
    const toast = page.locator('#toast-saved');
    await page.locator('[data-show-toast="#toast-saved"]').click();
    await page.waitForFunction(() => document.querySelector('#toast-saved').classList.contains('show'));
    await toast.getByRole('button', { name: 'Dismiss saved message' }).click();
    await page.waitForFunction(() => !document.querySelector('#toast-saved').classList.contains('show'));
  }
  await load(
    example('components', 'attachment', (e) => e.id === 'group'),
    'full'
  );
  const files = page.locator('.chat-attachment');
  const fileCount = await files.count();
  await page.locator('[data-remove-attachment]').first().click();
  assert.equal(await files.count(), fileCount - 1);
  for (const name of ['components', 'full']) {
    await load(
      example('components', 'chart', (e) => e.id === 'a-chart-card-with-a-summary-table'),
      name
    );
    await page.locator('[data-chart-series="fragile"]').click();
    assert.equal(await page.locator('[data-parcel-chart]').getAttribute('data-chart-selected'), 'fragile');
    const point = page.locator('.chart-point').first();
    await point.focus();
    assert.equal(await page.locator('[data-chart-tooltip]').isVisible(), true);
    assert.match(await point.getAttribute('aria-label'), /fragile/i);
  }
  await load(item('blocks', 'signup-01').examples[0].html, 'full');
  await page.locator('[name="password"]').fill('example-password');
  const confirm = page.locator('[name="password_confirmation"]');
  await confirm.fill('different-password');
  assert.equal(await confirm.evaluate((el) => el.validity.customError), true);
  await confirm.fill('example-password');
  assert.equal(await confirm.evaluate((el) => el.validity.customError), false);
  await load(item('blocks', 'sidebar-13').examples[0].html, 'full');
  assert.equal(await page.locator('dialog[open]').count(), 0);
  await page.locator('[data-settings-open]').click();
  await page.waitForSelector('[data-settings-dialog][open]');
  await page.setViewportSize({ width: 1024, height: 844 });
  await page.locator('[data-sidebar-query="section=notifications"]').click();
  await page.setViewportSize({ width: 390, height: 844 });
  assert.equal(await page.locator('[data-settings-select]').inputValue(), 'notifications');
  await page.locator('[data-settings-select]').selectOption('appearance');
  assert.equal(await page.locator('[data-settings-current]').textContent(), 'Appearance');
  await page.goBack();
  assert.equal(await page.locator('[data-settings-current]').textContent(), 'Notifications');
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => !document.querySelector('dialog[open]'));
  await page.setViewportSize({ width: 1440, height: 844 });
  for (const [block, first, second] of [
    ['sidebar-06', 'topic=installation', 'topic=project-structure'],
    ['sidebar-07', 'topic=history', 'topic=starred'],
    ['sidebar-15', 'page=search', 'page=inbox']
  ]) {
    await load(item('blocks', block).examples[0].html, 'full');
    const link = (query) => page.locator('[data-sidebar-query="' + query + '"]');
    for (const query of [first, second]) {
      if (block === 'sidebar-06') await page.locator('[data-bs-toggle=menu]').first().click();
      await link(query).click();
      assert.equal(page.url(), origin + '/fixture?' + query);
      assert.equal(await link(query).getAttribute('aria-current'), 'page');
    }
    await page.goBack();
    assert.equal(await link(first).getAttribute('aria-current'), 'page', block);
    await page.goForward();
    assert.equal(await link(second).getAttribute('aria-current'), 'page', block);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  // Scoped rules must reach both the block root and its descendants.
  const blockRoots = [
    ['sidebar-01', '[data-sidebar-block]', '--sb-bg'],
    ['sidebar-07', '[data-workspace-block]', '--ws-bg'],
    ['sidebar-09', '[data-special-block]', '--sp-bg'],
    ['sidebar-13', '[data-settings-preview]', '--set-bg'],
    ['login-01', '.login-block', '--login-bg'],
    ['signup-01', '.signup-block', '--login-bg']
  ];
  for (const [block, selector, token] of blockRoots) {
    await load(item('blocks', block).examples[0].html, 'full', { mode: 'dark' });
    assert.ok(
      await page
        .locator(selector)
        .first()
        .evaluate((el, key) => getComputedStyle(el).getPropertyValue(key).trim(), token),
      block + ' root styles'
    );
  }

  const workspaceSidebar = item('blocks', 'sidebar-07').examples[0].html;
  const toolsSidebar = item('blocks', 'sidebar-09').examples[0].html;
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    for (const { legacy, first } of [
      { legacy: ['sidebar-07', 'sidebar-08', 'sidebar-09'], first: false },
      { legacy: ['sidebar-09', 'sidebar-08', 'sidebar-07'], first: false },
      { legacy: ['sidebar-08', 'sidebar-09', 'sidebar-07'], first: true }
    ]) {
      const scripts = legacy.map((name) => '<script src="/dist/blocks/' + name + '.js"></script>').join('');
      await load(first ? scripts + workspaceSidebar : workspaceSidebar, 'full', { expectedRequests: first ? 5 : 2 });
      if (!first) {
        for (const name of legacy) await page.addScriptTag({ url: origin + '/dist/blocks/' + name + '.js' });
      }
      await page.evaluate(() => window.strapcn.init(document));
      const toggle = page.locator('[data-workspace-toggle]');
      const initial = await toggle.getAttribute('aria-expanded');
      await toggle.click();
      assert.notEqual(await toggle.getAttribute('aria-expanded'), initial, 'Sidebar scripts must not toggle twice');
      assert.deepEqual(errors, []);
    }
  }

  await page.setViewportSize({ width: 1440, height: 844 });
  await load(workspaceSidebar + toolsSidebar, 'full');
  await page.addScriptTag({ url: origin + '/dist/blocks/sidebar-08.js' });
  await page.addScriptTag({ url: origin + '/dist/blocks/sidebar-09.js' });
  await page.locator('[data-workspace-toggle]').click();
  assert.equal(await page.locator('[data-workspace-toggle]').getAttribute('aria-expanded'), 'false');
  assert.equal(await page.locator('[data-special-toggle]').getAttribute('aria-expanded'), 'true');
  await page.locator('[data-special-toggle]').click();
  assert.equal(await page.locator('[data-special-toggle]').getAttribute('aria-expanded'), 'false');
  assert.deepEqual(errors, []);

  for (const { html, name, menuSelector, toggleSelector } of [
    {
      html: workspaceSidebar,
      name: 'Select workspace',
      menuSelector: '.workspace-menu.show',
      toggleSelector: '[data-workspace-toggle]'
    },
    {
      html: toolsSidebar,
      name: 'User menu',
      menuSelector: '.special-menu.show',
      toggleSelector: '[data-special-toggle]'
    }
  ]) {
    for (const focusItem of [false, true]) {
      await load(html, 'full');
      await page.getByRole('button', { name }).click();
      const menu = page.locator(menuSelector);
      await menu.waitFor({ state: 'visible' });
      if (focusItem) await page.keyboard.press('ArrowDown');
      await page.evaluate(() => (window.sidebarFocusBeforeShortcut = document.activeElement));
      await page.keyboard.press('Control+b');
      assert.equal(await page.locator(toggleSelector).getAttribute('aria-expanded'), 'false');
      assert.equal(await menu.isVisible(), true);
      assert.equal(
        await page.evaluate(() => document.activeElement === window.sidebarFocusBeforeShortcut),
        true,
        name + ' focus must survive the sidebar shortcut'
      );
      await page.keyboard.press('ArrowDown');
      assert.equal(await menu.evaluate((element) => element.contains(document.activeElement)), true);
    }
  }

  await page.setViewportSize({ width: 390, height: 844 });
  const sidebar = item('blocks', 'app-sidebar').examples[0].html;
  await load(sidebar, 'full', { direction: 'rtl' });
  await page.locator('[data-sidebar-toggle]').click();
  await page.waitForSelector('.app-sidebar-dialog:modal .app-sidebar');
  assert.equal(await page.locator('.app-sidebar-dialog').evaluate((el) => getComputedStyle(el).direction), 'rtl');
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => !document.querySelector('dialog[open]'));
  assert.equal(await page.locator('[data-sidebar-toggle]').evaluate((el) => el === document.activeElement), true);
  await load(sidebar + sidebar + '<div id="unrelated-shell" class="app-shell"></div>', 'full');
  assert.equal(await page.locator('#unrelated-shell').evaluate((el) => getComputedStyle(el).display), 'block');
  await page.addScriptTag({ url: origin + '/dist/blocks/app-sidebar.js' });
  await page.evaluate(() => window.strapcn.init(document));
  const shells = page.locator('[data-app-sidebar]');
  assert.equal(await shells.first().evaluate((e) => getComputedStyle(e).display), 'flex');
  await shells.nth(1).locator('[data-sidebar-toggle]').click();
  assert.ok(await shells.nth(1).evaluate((e) => !!e.querySelector('.app-sidebar-dialog:modal')));
  assert.ok(!(await shells.first().evaluate((e) => !!e.querySelector('.app-sidebar-dialog:modal'))));
  assert.deepEqual(errors, []);
  console.log(
    'Edition upgrade, drawer/menu keyboard and focus, RTL, dark mode, FAQ, pricing, Team carousel, form POST, Data Table, toasts, attachment removal, signup validation, settings dialog and legacy block tests passed.'
  );
}
try {
  await verify();
} finally {
  await browser.close();
}
