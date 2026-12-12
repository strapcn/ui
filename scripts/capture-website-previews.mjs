// Run after bun run generate to refresh the guide and homepage screenshots.
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { renderSite } from '../examples/website/site.mjs';

const docs = new URL('../apps/docs/', import.meta.url);
const sharp = createRequire(new URL('package.json', docs))('sharp');
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ reducedMotion: 'reduce', colorScheme: 'light' });
  await page.route('**/*', (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== 'http://localhost' || !url.pathname.startsWith('/website/')) return route.abort();
    if (url.pathname.endsWith('/'))
      return route.fulfill({
        contentType: 'text/html',
        body: renderSite(url.pathname.slice(9, -1), { base: '/website/' })
      });
    return route.fulfill({ path: fileURLToPath(new URL('public' + url.pathname, docs)) });
  });
  for (const [device, width, height, path] of [
    ['desktop', 1280, 735, ''],
    ['phone', 390, 780, 'projects/']
  ]) {
    await page.setViewportSize({ width, height });
    await page.goto('http://localhost/website/' + path);
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all(
        Array.from(document.images)
          .filter((el) => el.getBoundingClientRect().top < innerHeight)
          .map((el) => el.decode())
      );
    });
    for (const mode of ['light', 'dark']) {
      if ((await page.locator('html').getAttribute('data-bs-theme')) !== mode) await page.locator('#mode').click();
      const image = await page.screenshot({ animations: 'disabled' });
      await sharp(image)
        .webp({ quality: 90 })
        .toFile(fileURLToPath(new URL(`src/assets/website-${device}-${mode}.webp`, docs)));
    }
  }
} finally {
  await browser.close();
}
