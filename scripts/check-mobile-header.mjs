import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright';

const docs = new URL('../apps/docs/', import.meta.url);
const require = createRequire(new URL('package.json', docs));
const { preview } = await import(pathToFileURL(require.resolve('astro')).href);
const server = await preview({
  root: fileURLToPath(docs),
  outDir: process.argv[2] ?? 'dist',
  logLevel: 'error',
  server: { host: '127.0.0.1', port: 0 }
});
const origin = new URL(server.urls?.local[0] ?? 'http://127.0.0.1:' + server.port).origin;
let browser;

try {
  const channel = process.env.STRAPCN_BROWSER_CHANNEL;
  browser = await chromium.launch(channel ? { channel } : {});
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, colorScheme: 'light' });
  page.setDefaultTimeout(8000);
  await page.route('**/*', (route) =>
    new URL(route.request().url()).origin === origin ? route.continue() : route.abort()
  );

  const header = page.locator('header.header');
  const menu = header.locator('.docs-menu-toggle');
  const search = header.getByRole('button', { name: 'Search', exact: true });
  const theme = header.locator('.docs-theme-toggle');
  const pane = page.locator('#starlight__sidebar');
  const opened = pane.and(page.locator(':popover-open'));
  const primaryLinks = pane.getByRole('navigation', { name: 'Main navigation' });
  const desktopLinks = header.getByRole('navigation', { name: 'Main navigation' });
  const expectedLinks = ['Home', 'Docs', 'Components', 'Blocks', 'Admin template', 'Website template', 'Designer'];
  const main = page.locator('.main-frame');

  for (const width of [320, 390, 768, 799]) {
    await page.setViewportSize({ width, height: 844 });
    for (const route of ['/', '/guide/introduction/']) {
      await page.goto(origin + route);
      await menu.waitFor({ state: 'visible' });
      const boxes = await Promise.all([search, theme, menu].map((control) => control.boundingBox()));
      assert.ok(
        boxes.every((box) => box?.width === 44 && box.height === 44),
        width + 'px control hit areas'
      );
      for (let i = 1; i < boxes.length; i++) {
        assert.equal(boxes[i].y, boxes[0].y, 'The controls share a baseline');
        assert.equal(boxes[i].x - boxes[i - 1].x - boxes[i - 1].width, 4, 'The controls form one group');
      }
      assert.ok(boxes.at(-1).x + boxes.at(-1).width <= width - 12, 'The group fits at the right edge');
      assert.ok(
        (await header.locator('.docs-topbar-brand').boundingBox()).x < boxes[0].x,
        'Brand precedes the controls'
      );

      await menu.tap();
      await opened.waitFor({ state: 'visible' });
      await menu.and(page.locator('[aria-expanded=true]')).waitFor();
      assert.deepEqual(await primaryLinks.getByRole('link').allTextContents(), expectedLinks);
      assert.equal(await primaryLinks.getByRole('link', { name: 'Admin template' }).getAttribute('href'), '/admin/');
      assert.equal(
        await primaryLinks.getByRole('link', { name: 'Website template' }).getAttribute('href'),
        '/website/'
      );
      assert.equal(await primaryLinks.getByRole('link', { name: 'Designer' }).getAttribute('href'), '/theme-designer/');
      await pane.getByRole('link', { name: 'Components', exact: true }).waitFor();
      assert.equal((await pane.getByRole('link', { name: 'Introduction', exact: true }).count()) > 0, route !== '/');
      await main.and(page.locator('[inert]')).waitFor();
      await primaryLinks.getByRole('link', { name: 'Components', exact: true }).focus();
      await page.keyboard.press('Escape');
      await opened.waitFor({ state: 'hidden' });
      await menu.and(page.locator(':focus')).waitFor({ state: 'attached' });
      await main.and(page.locator('[inert]')).waitFor({ state: 'detached' });
    }
  }

  await menu.press('Enter');
  await opened.waitFor({ state: 'visible' });
  await page.setViewportSize({ width: 800, height: 844 });
  await menu.waitFor({ state: 'hidden' });
  await main.and(page.locator('[inert]')).waitFor({ state: 'detached' });
  await desktopLinks.getByRole('link', { name: 'Blocks' }).waitFor();
  assert.deepEqual(await desktopLinks.getByRole('link').allTextContents(), expectedLinks);
  assert.equal(await desktopLinks.getByRole('link', { name: 'Designer' }).getAttribute('href'), '/theme-designer/');
  assert.equal(
    await page.locator('.docs-footer').getByRole('link', { name: 'Theme designer' }).getAttribute('href'),
    '/theme-designer/'
  );
  await pane.getByRole('link', { name: 'Introduction', exact: true }).waitFor();

  assert.equal(
    await page.locator('.docs-footer').getByRole('link', { name: 'Admin template' }).getAttribute('href'),
    '/admin/'
  );
  assert.equal(
    await page.locator('.docs-footer').getByRole('link', { name: 'Website template' }).getAttribute('href'),
    '/website/'
  );
  for (const width of [800, 880, 960, 992, 1024, 1101, 1280, 1440, 1920]) {
    await page.setViewportSize({ width, height: 844 });
    const brand = header.locator('.docs-topbar-brand .site-title span');
    assert.ok(await brand.evaluate((el) => el.scrollWidth <= el.clientWidth), width + 'px brand fits');
    const navBox = await desktopLinks.boundingBox();
    const searchBox = await search.boundingBox();
    const actions = await header.locator('.docs-topbar-actions').boundingBox();
    const gap = actions.x - searchBox.x - searchBox.width;
    assert.ok(navBox.x + navBox.width < searchBox.x, width + 'px navigation clears search');
    assert.ok(gap > 0 && gap <= 16, width + 'px search stays beside the action buttons');
    assert.ok(actions.x + actions.width <= width, width + 'px actions fit');
  }
  await desktopLinks.getByRole('link', { name: 'Website template' }).click();
  await page.waitForURL('**/website/');
  await page.locator('#featured .carousel-item.active img').waitFor();
  await page.goto(origin + '/');
  await desktopLinks.getByRole('link', { name: 'Admin template' }).click();
  await page.waitForURL('**/admin/');
  await page.getByRole('heading', { name: 'Dashboard', exact: true }).waitFor();
  assert.equal(await page.locator('.metric').count(), 4);

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(origin + '/');
  const website = page.locator('#website-template');
  assert.equal(await website.locator('a[download]').getAttribute('href'), '/downloads/strapcn-website.zip');
  assert.equal(await website.getByRole('link', { name: 'Open demo' }).getAttribute('href'), '/website/');
  await website.getByRole('link', { name: 'Guide' }).tap();
  await page.waitForURL('**/guide/website-template/');
  await page.getByRole('heading', { name: 'Website template', exact: true }).waitFor();
  await page.goto(origin + '/');
  const feature = page.locator('#admin-template');
  assert.ok(await feature.evaluate((el) => el.getBoundingClientRect().top < innerHeight));
  await feature.getByRole('radio', { name: 'Tide' }).tap();
  await feature.locator('img[src*="tide-light"]').waitFor();
  await feature.getByRole('button', { name: 'Dark preview' }).tap();
  await feature.locator('img[src*="tide-dark"]').waitFor();
  assert.equal(await feature.locator('a[download]').getAttribute('href'), '/downloads/strapcn-admin.zip');
  assert.equal(await feature.getByRole('link', { name: 'Open demo' }).getAttribute('href'), '/admin/');
  await feature.getByRole('link', { name: 'Guide' }).tap();
  await page.waitForURL('**/guide/admin-template/');
  await page.getByRole('heading', { name: 'Admin template', exact: true }).waitFor();
  await search.tap();
  const searchDialog = page.locator('site-search dialog[open]');
  await searchDialog.waitFor();
  await searchDialog.locator('.pagefind-ui__search-input').fill('Button');
  await searchDialog.locator('.pagefind-ui__result-link').first().waitFor();
  await searchDialog.locator('.pagefind-ui__search-input').fill('Admin template');
  await searchDialog.locator('.pagefind-ui__result-link[href*="/guide/admin-template/"]').first().waitFor();
  await searchDialog.locator('.pagefind-ui__search-input').fill('Website template');
  await searchDialog.locator('.pagefind-ui__result-link[href*="/guide/website-template/"]').first().waitFor();
  await page.keyboard.press('Escape');
  await searchDialog.waitFor({ state: 'hidden' });

  const preview = page.locator('main .admin-preview');
  assert.ok(await preview.locator('img.light').isVisible());
  assert.ok(await preview.locator('img.dark').isHidden());
  await theme.tap();
  await header.getByRole('menuitemradio', { name: 'Dark' }).tap();
  await page.locator('html[data-theme=dark]').waitFor({ state: 'attached' });
  assert.ok(await preview.locator('img.dark').isVisible());
  assert.ok(await preview.locator('img.light').isHidden());
  await menu.tap();
  await opened.waitFor();
  await primaryLinks.getByRole('link', { name: 'Components', exact: true }).tap();
  await page.waitForURL('**/components/');
  assert.equal(await menu.isVisible(), true);

  console.log('Mobile header: menu, alignment, focus, tablet resize, search results and theme switching passed.');
} finally {
  await browser?.close();
  await server.stop();
}
