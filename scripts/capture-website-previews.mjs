// Run after bun run build:nightly to refresh the guide and homepage screenshots.
import catalog from '../apps/docs/src/data/catalog.json' with { type: 'json' };
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { websites } from '../apps/docs/build/templates.mjs';

const docs = new URL('../apps/docs/', import.meta.url);
const sharp = createRequire(new URL('package.json', docs))('sharp');
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ reducedMotion: 'reduce', colorScheme: 'light' });
  await page.route('**/*', (route) => {
    const url = new URL(route.request().url());
    const website = websites.find((site) => url.pathname.startsWith(site.source));
    if (url.origin !== 'http://localhost' || !website) return route.abort();
    if (url.pathname.endsWith('/'))
      return route.fulfill({
        contentType: 'text/html',
        body: website.renderSite(url.pathname.slice(website.source.length, -1), { base: website.source })
      });
    const folder = catalog.nightly ? '.cache/nightly' : 'public';
    return route.fulfill({ path: fileURLToPath(new URL(folder + url.pathname, docs)) });
  });
  for (const { slug, source, phonePage } of websites) {
    // Keep the restaurant's opening-hours indicator stable in the gallery.
    if (slug === 'oliva') await page.clock.setFixedTime(new Date('2026-12-12T12:30:00Z'));
    for (const [device, width, height, path] of [
      ['desktop', 1280, 735, ''],
      ['phone', 390, 780, phonePage]
    ]) {
      await page.setViewportSize({ width, height });
      await page.goto('http://localhost' + source + path);
      await page.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all(
          Array.from(document.images)
            .filter((el) => el.getClientRects().length && el.getBoundingClientRect().top < innerHeight)
            .map((el) => el.decode())
        );
      });
      for (const mode of ['light', 'dark']) {
        if ((await page.locator('html').getAttribute('data-bs-theme')) !== mode) await page.locator('#mode').click();
        await page.mouse.move(0, 0);
        const image = await page.screenshot({ animations: 'disabled' });
        await sharp(image)
          .webp({ quality: 90 })
          .toFile(fileURLToPath(new URL(`src/assets/${slug}-${device}-${mode}.webp`, docs)));
      }
    }
    if (slug === 'oliva') await page.clock.setFixedTime(new Date());
  }
} finally {
  await browser.close();
}
