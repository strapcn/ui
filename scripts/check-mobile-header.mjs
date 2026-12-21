import { routeCdn, catalog } from './route-cdn.mjs';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import { site } from '../apps/docs/src/site.mjs';
import { templates } from '../apps/docs/build/templates.mjs';
import { checkExamplePreview } from './check-example-preview.mjs';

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
  await routeCdn(page);

  const header = page.locator('header.header');
  const menu = header.locator('.docs-menu-toggle');
  const search = header.getByRole('button', { name: 'Search', exact: true });
  const theme = header.locator('.docs-theme-toggle');
  const pane = page.locator('#starlight__sidebar');
  const opened = pane.and(page.locator(':popover-open'));
  const primaryLinks = pane.getByRole('navigation', { name: 'Main navigation' });
  const desktopLinks = header.getByRole('navigation', { name: 'Main navigation' });
  const expectedLinks = ['Docs', 'Components', 'Blocks', 'Designer'];
  const main = page.locator('.main-frame');
  const footer = page.locator('.docs-footer');
  const brandLink = header.getByRole('link', { name: 'Strapcn', exact: true });
  const galleryLink = pane.getByRole('link', { name: 'Templates', exact: true });
  const desktopTemplates = desktopLinks.locator('summary');
  const version = header.locator('.docs-version summary');
  const download = footer.getByRole('link', { name: 'Download ZIP' });
  const switchLabel = catalog.nightly ? 'View latest release' : 'View nightly preview';

  async function checkVersionLinks(container) {
    const guide = container.getByRole('link', { name: 'Nightly guide' });
    const other = container.getByRole('link', { name: switchLabel });
    assert.ok((await guide.isVisible()) && (await other.isVisible()));
    assert.equal(await guide.getAttribute('href'), '/guide/nightly/');
    assert.equal(await other.getAttribute('href'), (catalog.nightly ? site.url : site.nightlyUrl) + '/');
  }

  async function checkNavigation(nav) {
    assert.equal(await brandLink.getAttribute('href'), '/');
    assert.equal(await nav.locator('a[href="/"]').count(), 0);
    const mobile = nav === primaryLinks;
    assert.deepEqual(
      (await nav.getByRole('link').allInnerTexts()).map((label) => label.trim()),
      mobile && new URL(page.url()).pathname === '/'
        ? ['Docs', 'Components', 'Blocks', 'Templates', 'Designer']
        : expectedLinks
    );
    if (!mobile) assert.equal((await nav.locator('summary').innerText()).trim(), 'Templates');
    assert.equal(await nav.getByRole('link', { name: 'Designer' }).getAttribute('href'), '/theme-designer/');
  }

  async function checkTemplates(nav) {
    const links = nav.locator('details').getByRole('link');
    assert.equal(await links.count(), 4);
    assert.equal(
      await nav.getByRole('link', { name: 'Browse all templates' }).getAttribute('href'),
      '/guide/templates/'
    );
    for (const [label, href] of [
      ['Default admin template', '/preview/admin/default/'],
      ['Forma website template', '/preview/website/forma/'],
      ['Pip & Play website template', '/preview/website/pip-and-play/']
    ]) {
      const link = nav.getByRole('link', { name: label, exact: true });
      assert.equal(await link.getAttribute('href'), href);
      assert.equal(
        await link.locator('.docs-template-title').innerText(),
        label.replace(/ (admin|website) template$/, '')
      );
      const image = link.locator('img:visible');
      await image.evaluate((img) => img.decode());
      assert.ok(await image.evaluate((img) => img.naturalWidth > 0 && img.naturalWidth <= 500));
      const box = await link.boundingBox();
      assert.ok(box.x >= 0 && box.x + box.width <= page.viewportSize().width);
      assert.ok(await link.evaluate((el) => el.scrollWidth <= el.clientWidth), 'Template names fit');
    }
  }

  async function checkActions(container) {
    const action = container.getByRole('link', { name: 'Star on GitHub', exact: true });
    assert.ok(await action.isVisible());
    assert.equal(await action.getAttribute('href'), site.repository);
    assert.equal(await container.locator('a[download]').count(), 0);
    assert.equal(await theme.locator('svg:visible').count(), 1, 'Theme icon works without an external font');
  }

  for (const width of [320, 390, 768, 799]) {
    await page.setViewportSize({ width, height: 844 });
    for (const route of ['/', '/guide/introduction/']) {
      await page.goto(origin + route);
      await menu.waitFor({ state: 'visible' });
      assert.equal(await brandLink.count(), 1, 'The home link announces the brand once');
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
      await checkNavigation(primaryLinks);
      await checkVersionLinks(pane.getByRole('navigation', { name: 'Versions' }));
      await checkActions(pane.locator('.docs-mobile-actions'));
      assert.equal(await galleryLink.count(), 1);
      assert.equal(await galleryLink.getAttribute('href'), '/guide/templates/');
      assert.equal(await pane.locator('a[href^="/guide/website/"],a[href^="/guide/admin/"]').count(), 0);
      await pane.getByRole('link', { name: 'Components', exact: true }).waitFor();
      assert.equal((await pane.getByRole('link', { name: 'Introduction', exact: true }).count()) > 0, route !== '/');
      await main.and(page.locator('[inert]')).waitFor();
      await primaryLinks.getByRole('link', { name: 'Components', exact: true }).focus();
      await page.keyboard.press('Escape');
      await opened.waitFor({ state: 'hidden' });
      await menu.and(page.locator(':focus')).waitFor({ state: 'attached' });
      await main.and(page.locator('[inert]')).waitFor({ state: 'detached' });
      await footer.getByRole('link', { name: 'Back to top' }).tap();
      await page.waitForFunction(() => document.querySelector('.main-frame').scrollTop === 0);
    }
  }

  await menu.press('Enter');
  await opened.waitFor({ state: 'visible' });
  await galleryLink.focus();
  await page.setViewportSize({ width: 800, height: 844 });
  await menu.waitFor({ state: 'hidden' });
  await main.and(page.locator('[inert]')).waitFor({ state: 'detached' });
  await desktopLinks.getByRole('link', { name: 'Blocks' }).waitFor();
  await checkNavigation(desktopLinks);
  await checkActions(header);
  assert.equal(await footer.getByRole('link', { name: 'Theme designer' }).getAttribute('href'), '/theme-designer/');
  await pane.getByRole('link', { name: 'Introduction', exact: true }).waitFor();

  await galleryLink.click();
  await page.waitForURL('**/guide/templates/');
  const gallery = page.locator('[data-gallery]');
  const cards = gallery.locator('article:visible');
  assert.equal(await cards.count(), templates.length);
  assert.equal(await galleryLink.getAttribute('aria-current'), 'page');
  for (const { label, docs, source, archive, blogIndex } of templates) {
    const card = gallery.getByRole('article', { name: label, exact: true });
    assert.equal(await card.locator('.preview').getAttribute('href'), '/preview' + source);
    assert.equal(await card.locator('h2 a').getAttribute('href'), docs);
    if (blogIndex) assert.equal(await card.locator('.blog').getAttribute('href'), `/preview${source}${blogIndex}/`);
    else assert.equal(await card.locator('.blog').count(), 0);
    assert.equal(await card.locator('[download]').getAttribute('href'), '/downloads/' + archive);
    await card.scrollIntoViewIfNeeded();
    await card.locator('img:visible').evaluate((image) => image.decode());
  }
  for (const type of ['Admin', 'Website', 'all']) {
    await gallery.locator(`[data-filter="${type}"]`).click();
    assert.equal(await cards.count(), templates.filter((t) => type === 'all' || t.type === type).length);
  }
  await page.goto(origin + '/guide/introduction/');

  assert.equal(
    await footer.getByRole('link', { name: 'Default · Admin' }).getAttribute('href'),
    '/preview/admin/default/'
  );
  assert.equal(
    await footer.getByRole('link', { name: 'Forma · Website' }).getAttribute('href'),
    '/preview/website/forma/'
  );
  assert.equal(
    await footer.getByRole('link', { name: 'Pip & Play · Website' }).getAttribute('href'),
    '/preview/website/pip-and-play/'
  );
  assert.equal(await footer.getByRole('link', { name: 'Get started' }).getAttribute('href'), '/guide/installation/');
  assert.equal(await page.locator('.home-contribute, .docs-footer section').count(), 0);
  const pageActions = page.locator('.docs-page-meta-links a');
  assert.deepEqual(
    (await pageActions.allInnerTexts()).map((text) => text.trim()),
    ['Report issue', 'View']
  );
  for (const action of await pageActions.all()) {
    const link = await action.boundingBox();
    const icon = await action.locator('svg').boundingBox();
    assert.ok(Math.abs(icon.y + icon.height / 2 - (link.y + link.height / 2)) < 1, 'Page action icon is centered');
  }
  const issue = new URL(await page.getByRole('link', { name: 'Report issue' }).getAttribute('href'));
  assert.equal(issue.origin + issue.pathname, site.repository + '/issues/new');
  assert.ok(issue.searchParams.get('body').includes(catalog.siteUrl + '/guide/introduction/'));
  assert.equal(
    await footer.getByRole('link', { name: 'Open a pull request' }).getAttribute('href'),
    site.repository + '/compare'
  );
  const [bundle] = await Promise.all([page.waitForEvent('download'), download.click()]);
  assert.equal(bundle.suggestedFilename(), 'strapcn-' + catalog.version + '.zip');
  assert.equal(await bundle.failure(), null);
  await footer.getByRole('link', { name: 'Back to top' }).press('Enter');
  await page.waitForFunction(() => document.querySelector('.main-frame').scrollTop === 0);
  for (const width of [800, 880, 912, 960, 992, 1024, 1072, 1101, 1216, 1280, 1440, 1920]) {
    await page.setViewportSize({ width, height: 844 });
    assert.equal(await brandLink.count(), 1, 'The desktop home link announces the brand once');
    const brand = header.locator('.docs-topbar-brand .site-title span');
    assert.ok(await brand.evaluate((el) => el.scrollWidth <= el.clientWidth), width + 'px brand fits');
    const navBox = await desktopLinks.boundingBox();
    const searchBox = await search.boundingBox();
    const actions = await header.locator('.docs-topbar-actions').boundingBox();
    const gap = actions.x - searchBox.x - searchBox.width;
    assert.ok(navBox.x + navBox.width < searchBox.x, width + 'px navigation clears search');
    assert.ok(gap > 0 && gap <= 16, width + 'px search stays beside the action buttons');
    assert.ok(actions.x + actions.width <= width, width + 'px actions fit');
    await desktopTemplates.click();
    await checkTemplates(desktopLinks);
    await desktopTemplates.click();
  }
  await version.press('ArrowDown');
  const setup = header.getByRole('link', { name: 'Installation guide' });
  assert.ok(await setup.evaluate((el) => el === document.activeElement));
  await checkVersionLinks(header);
  assert.equal(await header.getByRole('link', { name: 'Changelog' }).getAttribute('href'), '/resources/changelog/');
  await page.keyboard.press('End');
  assert.ok(await header.getByRole('link', { name: switchLabel }).evaluate((el) => el === document.activeElement));
  await page.keyboard.press('Escape');
  assert.ok(await version.evaluate((el) => el === document.activeElement));
  assert.ok(await setup.isHidden());
  await theme.press('ArrowUp');
  assert.ok(await header.getByRole('menuitemradio', { name: 'Auto' }).evaluate((el) => el === document.activeElement));
  await page.keyboard.press('ArrowDown');
  assert.ok(await header.getByRole('menuitemradio', { name: 'Light' }).evaluate((el) => el === document.activeElement));
  await page.keyboard.press('Escape');
  assert.ok(await theme.evaluate((el) => el === document.activeElement));
  const adminLink = desktopLinks.getByRole('link', { name: 'Default admin template' });
  const websiteLink = desktopLinks.getByRole('link', { name: 'Forma website template' });
  await desktopTemplates.press('ArrowDown');
  assert.ok(await adminLink.evaluate((el) => el === document.activeElement));
  await page.keyboard.press('ArrowDown');
  assert.ok(await websiteLink.evaluate((el) => el === document.activeElement));
  await page.keyboard.press('ArrowLeft');
  assert.ok(await adminLink.evaluate((el) => el === document.activeElement));
  await page.keyboard.press('ArrowRight');
  assert.ok(await websiteLink.evaluate((el) => el === document.activeElement));
  await page.keyboard.press('Escape');
  assert.ok(await desktopTemplates.evaluate((el) => el === document.activeElement));
  await checkNavigation(desktopLinks);
  await desktopTemplates.press('Enter');
  await page.keyboard.press('Tab');
  assert.ok(await adminLink.evaluate((el) => el === document.activeElement));
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  assert.ok(
    await desktopLinks
      .getByRole('link', { name: 'Pip & Play website template' })
      .evaluate((el) => el === document.activeElement)
  );
  await page.keyboard.press('Tab');
  assert.ok(
    await desktopLinks
      .getByRole('link', { name: 'Browse all templates' })
      .evaluate((el) => el === document.activeElement)
  );
  await page.keyboard.press('Tab');
  await checkNavigation(desktopLinks);
  await desktopTemplates.click();
  await page.locator('.docs-toc-title').click();
  await checkNavigation(desktopLinks);
  await desktopTemplates.click();
  await desktopLinks.getByRole('link', { name: 'Forma website template' }).click();
  await page.waitForURL('**/preview/website/forma/');
  await page.frameLocator('iframe').locator('#featured .carousel-item.active img').waitFor();
  await page.goto(origin + '/guide/introduction/');
  await brandLink.click();
  await page.waitForURL(origin + '/');
  await desktopTemplates.click();
  await desktopLinks.getByRole('link', { name: 'Default admin template' }).click();
  await page.waitForURL('**/preview/admin/default/');
  const dashboard = page.frameLocator('iframe');
  await dashboard.getByRole('heading', { name: 'Dashboard', exact: true }).waitFor();
  assert.equal(await dashboard.locator('.metric').count(), 4);

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(origin + '/');
  await menu.tap();
  await galleryLink.tap();
  await page.waitForURL('**/guide/templates/');
  await menu.tap();
  await primaryLinks.getByRole('link', { name: 'Designer' }).tap();
  await page.waitForURL('**/theme-designer/');
  await page.goto(origin + '/');
  const website = page.locator('#website-template');
  assert.equal(
    await website.getByRole('link', { name: 'View source' }).getAttribute('href'),
    site.repository + '/tree/main/examples/website/forma'
  );
  assert.equal(await website.getByRole('link', { name: 'Open demo' }).getAttribute('href'), '/preview/website/forma/');
  await website.getByRole('radio', { name: 'Pip & Play' }).tap();
  assert.equal(
    await website.getByRole('link', { name: 'Open demo' }).getAttribute('href'),
    '/preview/website/pip-and-play/'
  );
  assert.equal(await website.getByRole('link', { name: 'Guide' }).getAttribute('href'), '/guide/website/pip-and-play/');
  await website.locator('img.desktop:visible').evaluate((img) => img.decode());
  await website.getByRole('radio', { name: 'Forma' }).tap();
  await website.getByRole('link', { name: 'Guide' }).tap();
  await page.waitForURL('**/guide/website/forma/');
  await page.getByRole('heading', { name: 'Forma website template', exact: true }).waitFor();
  await page.goto(origin + '/');
  const feature = page.locator('#admin-template');
  assert.ok(await feature.evaluate((el) => el.getBoundingClientRect().top < innerHeight));
  await feature.getByRole('radio', { name: 'Tide' }).tap();
  await feature.locator('img[src*="tide-light"]').waitFor();
  await feature.getByRole('button', { name: 'Dark preview' }).tap();
  await feature.locator('img[src*="tide-dark"]').waitFor();
  assert.equal(
    await feature.getByRole('link', { name: 'View source' }).getAttribute('href'),
    site.repository + '/tree/main/examples/admin/default'
  );
  assert.equal(await feature.getByRole('link', { name: 'Open demo' }).getAttribute('href'), '/preview/admin/default/');
  await feature.getByRole('link', { name: 'Guide' }).tap();
  await page.waitForURL('**/guide/admin/default/');
  await page.getByRole('heading', { name: 'Default admin template', exact: true }).waitFor();
  await search.tap();
  const searchDialog = page.locator('site-search dialog[open]');
  await searchDialog.waitFor();
  await searchDialog.locator('.pagefind-ui__search-input').fill('Button');
  await searchDialog.locator('.pagefind-ui__result-link').first().waitFor();
  await searchDialog.locator('.pagefind-ui__search-input').fill('Admin template');
  await searchDialog.locator('.pagefind-ui__result-link[href*="/guide/admin/default/"]').first().waitFor();
  await searchDialog.locator('.pagefind-ui__search-input').fill('Website template');
  await searchDialog.locator('.pagefind-ui__result-link[href*="/guide/website/forma/"]').first().waitFor();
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
  await checkExamplePreview(page, origin);
} finally {
  await browser?.close();
  await server.stop();
}
