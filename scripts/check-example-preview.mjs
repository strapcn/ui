import assert from 'node:assert/strict';

async function checkPreviewHeights(page, origin) {
  const iframe = (id) => page.locator(`[data-example-id="components/${id}"] iframe`);
  async function expand(id, trigger, opened) {
    const frame = iframe(id);
    await frame.scrollIntoViewIfNeeded();
    const contents = frame.contentFrame();
    const button = contents.locator(trigger).first();
    await button.waitFor();
    const before = await frame.evaluate((el) => el.clientHeight);
    await button.click();
    await contents.locator(opened).first().waitFor();
    const { height, content } = await frame.evaluate(async (el) => {
      const doc = el.contentDocument;
      await Promise.all(doc.getAnimations().map((animation) => animation.finished));
      return { height: el.clientHeight, content: doc.documentElement.scrollHeight };
    });
    assert.equal(height, before, id + ' keeps the code panel in place');
    assert.ok(content <= height, id + ' fits without a scrollbar');
  }

  for (const width of [320, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(origin + '/components/collapsible/');
    await expand('collapsible/basic', 'summary', 'details[open] .product-description');
    await expand('collapsible/packing-note', '[data-bs-toggle="collapse"]', '#packing-note.show');
    await expand('collapsible/settings-panel', '[data-bs-toggle="collapse"]', '#extra-radii.show');

    // Deep trees should still resize beyond the space reserved for one folder.
    const tree = iframe('collapsible/file-tree');
    await tree.scrollIntoViewIfNeeded();
    const folders = tree.contentFrame().locator('details');
    await folders.first().waitFor();
    const initial = await tree.evaluate((el) => el.clientHeight);
    for (const open of [true, false]) {
      await folders.evaluateAll((items, state) => items.forEach((item) => (item.open = state)), open);
      await page.waitForFunction(
        ({ initial, open }) => {
          const frame = document.querySelector('[data-example-id="components/collapsible/file-tree"] iframe');
          const fits = frame.contentDocument.documentElement.scrollHeight <= frame.clientHeight;
          return fits && (open ? frame.clientHeight > initial : frame.clientHeight === initial);
        },
        { initial, open }
      );
    }

    await page.goto(origin + '/components/accordion/');
    await expand('accordion/disabled', 'summary', 'details[open] .accordion-body');
    await page.goto(origin + '/components/toasts/');
    await expand('toasts/basic', '[data-show-toast]', '.toast.show');
  }
}

export async function checkExamplePreview(page, origin) {
  const frame = page.frameLocator('iframe');
  const open = page.getByRole('link', { name: 'Open in new tab' });
  const address = page.getByLabel('Current address');
  const switcher = page.getByRole('button', { name: /Switch example/ });
  const search = page.getByRole('searchbox', { name: 'Find an example' });
  const size = (name) => page.getByRole('radio', { name, exact: true });

  async function checkWidth(name, width) {
    assert.ok(await size(name).isChecked());
    assert.equal(await frame.locator('html').evaluate(() => innerWidth), width);
    const box = await page.locator('iframe').boundingBox();
    const viewport = page.viewportSize();
    assert.ok(Math.abs(box.width - Math.min(width, viewport.width)) < 1, name + ' fits the screen');
    assert.ok(Math.abs(box.x * 2 + box.width - viewport.width) < 1, name + ' is centered');
    assert.ok(Math.abs(box.y + box.height - viewport.height) < 1, name + ' uses the available height');
  }

  async function checkLocation(path) {
    await page.waitForURL(origin + '/preview' + path);
    assert.equal(await open.getAttribute('href'), origin + path);
    assert.equal(new URL(await address.inputValue(), origin).href, origin + path);
    assert.equal(await frame.locator('html').evaluate(() => location.href), origin + path);
  }

  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto(origin + '/guide/admin/default/');
  await page.locator('main a[href="/preview/admin/default/tasks/"]').click();
  await frame.getByRole('heading', { name: 'Tasks', exact: true }).waitFor();
  await checkLocation('/admin/default/tasks/');
  assert.equal((await page.locator('.tool-brand').textContent()).trim(), 'strapcn');
  assert.equal((await switcher.innerText()).trim(), 'Default admin');
  assert.equal(await page.locator('.tool-bar').evaluate((el) => el.offsetHeight), 68);
  await frame.locator('a[href="/admin/default/users/"]').first().click();
  await checkLocation('/admin/default/users/');
  await page.reload();
  await frame.getByRole('heading', { name: 'User List', exact: true }).waitFor();
  await checkLocation('/admin/default/users/');
  await page.goBack();
  await checkLocation('/admin/default/tasks/');

  const [tab] = await Promise.all([page.waitForEvent('popup'), open.click()]);
  await tab.getByRole('heading', { name: 'Tasks', exact: true }).waitFor();
  assert.equal(tab.url(), origin + '/admin/default/tasks/');
  assert.equal(await tab.locator('iframe').count(), 0);
  await tab.close();

  await checkWidth('Full', 1366);
  await size('Mobile').click();
  await checkWidth('Mobile', 390);
  await checkLocation('/admin/default/tasks/');
  await size('Mobile').press('ArrowRight');
  await checkWidth('Tablet', 768);
  await switcher.click();
  await search.fill('Forma');
  await page.keyboard.press('Escape');
  await search.waitFor({ state: 'hidden' });
  assert.ok(await switcher.evaluate((button) => document.activeElement === button));
  // Enter a query in the opening task, before the browser dispatches toggle.
  const query = await switcher.evaluate(async (button) => {
    const chooser = button.popoverTargetElement;
    const opened = new Promise((resolve) => chooser.addEventListener('toggle', resolve, { once: true }));
    button.click();
    const input = chooser.querySelector('input');
    input.value = 'website';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await opened;
    return input.value;
  });
  assert.equal(query, 'website', 'The example picker preserves early input');
  assert.ok(await search.evaluate((input) => input === document.activeElement));
  await search.press('Enter');
  await frame.locator('#menu').waitFor();
  await checkWidth('Tablet', 768);
  await size('Full').click();
  await frame.locator('.mast a[href="/website/forma/services/"]').click();
  await checkLocation('/website/forma/services/');
  await frame.locator('.service .more').nth(1).click();
  const contact = '/website/forma/contact/?service=1';
  await checkLocation(contact);
  await page.reload();
  assert.equal(await frame.locator('#service').inputValue(), 'Interior design');
  await checkLocation(contact);
  await page.goBack();
  await checkLocation('/website/forma/services/');
  await page.goForward();
  await checkLocation(contact);
  await frame.locator('#full-name').fill('Example');
  await size('Mobile').click();
  await frame.locator('#menu').waitFor();
  await size('Full').click();
  await checkWidth('Full', 1366);
  assert.equal(await frame.locator('#full-name').inputValue(), 'Example');
  await checkLocation(contact);
  await Promise.all([
    page.waitForEvent('framenavigated', (child) => child !== page.mainFrame()),
    page.getByRole('button', { name: 'Reload preview' }).click()
  ]);
  assert.equal(await frame.locator('#full-name').inputValue(), '');
  await checkLocation(contact);

  for (const width of [1200, 1025, 1024, 801, 800, 688, 416, 390, 320]) {
    await page.setViewportSize({ width, height: 844 });
    const { fits, toolbarWidth } = await page.evaluate(() => {
      const bar = document.querySelector('header');
      const frame = document.querySelector('iframe').getBoundingClientRect();
      const fits = bar.scrollWidth <= innerWidth && frame.top === bar.offsetHeight && frame.bottom === innerHeight;
      // Simulate the larger intrinsic input width of wider system fonts.
      const url = document.querySelector('#url');
      url.size = 40;
      const toolbarWidth = bar.scrollWidth;
      url.removeAttribute('size');
      return { fits, toolbarWidth };
    });
    assert.ok(fits, 'Preview toolbar and frame fit at ' + width);
    assert.ok(toolbarWidth <= width, 'A wider address field fits at ' + width);
  }
  await size('Tablet').tap();
  await checkWidth('Tablet', 768);
  await size('Mobile').tap();
  await checkWidth('Mobile', 390);
  await size('Full').tap();
  await checkWidth('Full', 320);
  // Check the URL sent to the clipboard without replacing the user's clipboard.
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: async (value) => (window.copied = value) }
    });
  });
  await page.getByRole('button', { name: 'Copy address' }).tap();
  assert.equal(await page.evaluate(() => window.copied), origin + contact);
  await address.tap();
  assert.equal(await address.inputValue(), origin + contact);
  await switcher.tap();
  await search.waitFor();
  await page.locator('main').tap({ position: { x: 16, y: 650 } });
  await search.waitFor({ state: 'hidden' });
  await checkLocation(contact);
  await page.getByRole('link', { name: 'Docs', exact: true }).tap();
  await page.waitForURL('**/guide/website/forma/');

  await page.goto(origin + '/preview/website/pip-and-play/timetable/');
  await frame.locator('[data-day="6"]').click();
  await frame.locator('a[href*="session=building"]:visible').click();
  await checkLocation('/website/pip-and-play/visit/?session=building&day=6');
  await page.reload();
  assert.equal(await frame.locator('[name=session]').inputValue(), 'building');
  await page.getByRole('link', { name: 'Docs', exact: true }).tap();
  await page.waitForURL('**/guide/website/pip-and-play/');

  await page.goto(origin + '/preview/admin/default/#settings/appearance');
  await frame.getByRole('heading', { name: 'Appearance', exact: true }).waitFor();
  await checkLocation('/admin/default/settings/appearance/');
  await page.goto(origin + '/preview/admin/default/');
  await frame.getByRole('heading', { name: 'Dashboard', exact: true }).waitFor();
  assert.equal(await address.inputValue(), '/admin/default/');
  assert.ok(await address.evaluate((input) => input.scrollWidth <= input.clientWidth), 'Admin path fits at 320px');

  // Catalog links must never replace the example with a nested docs page.
  await page.goto(origin + '/components/nav/');
  const start = frame.getByRole('link', { name: 'Start a page' });
  const navUrl = origin + '/previews/components/nav/reference.html';
  assert.equal(await start.getAttribute('href'), '#');
  const openedPages = page.context().pages().length;
  await start.tap();
  await start.press('Enter');
  await start.click({ modifiers: ['Control'] });
  await start.click({ button: 'middle' });
  assert.equal(await frame.locator('html').evaluate(() => location.href), navUrl);
  assert.equal(page.url(), origin + '/components/nav/');
  await page.getByRole('button', { name: 'View Code' }).click();
  assert.match(await page.locator('[data-raw-code]').first().textContent(), /href="#"/);
  await page.goto(origin + '/components/chips/');
  const chips = page.frameLocator('iframe[src$="/chips/active-and-interactive.html"]');
  const external = chips.getByRole('link', { name: 'Link chip' });
  assert.equal(await external.getAttribute('target'), '_blank');
  await external.click();
  await page.goto(origin + '/components/card/');
  const card = page.frameLocator('iframe[src$="/card/basic.html"]');
  await card.getByRole('link', { name: 'Forgot your password?' }).tap();
  await card.getByRole('status').waitFor();
  assert.equal(page.context().pages().length, openedPages, 'Example links do not open tabs');

  await page.goto(origin + '/blocks/login-01/');
  const example = page.locator('.docs-preview-open').first();
  assert.equal(await example.getAttribute('href'), '/preview/blocks/login-01/');
  await page.goto(origin + '/preview/blocks/login-01/');
  await frame.locator('form').first().waitFor();
  assert.equal(await open.getAttribute('href'), origin + '/previews/blocks/login-01.html');
  await switcher.tap();
  await search.fill('split hero');
  await page.getByRole('link', { name: /Split hero with supporting points/ }).waitFor();
  await search.fill('showcase');
  await search.press('ArrowDown');
  await page.keyboard.press('Enter');
  await frame.locator('.showcase-grid').waitFor();
  await page.getByRole('link', { name: 'Home', exact: true }).tap();
  await page.waitForURL(origin + '/');
  await checkPreviewHeights(page, origin);
  console.log(
    'Example preview routes, history, viewport sizing, auto height, copy, search and standalone tabs passed.'
  );
}
