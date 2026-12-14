// After bun run build:nightly, run node scripts/capture-admin-previews.mjs to refresh the guides and homepage.
import build from '../apps/docs/src/data/catalog.json' with { type: 'json' };
import { mkdir, readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { renderSite } from '../examples/admin/default/site.mjs';
import { fromPreset, presets } from '../apps/docs/src/components/theme-designer/theme.mjs';
import { themeCss } from '../apps/docs/src/components/theme-designer/stylesheet.mjs';

const docs = new URL('../apps/docs/', import.meta.url);
const sharp = createRequire(new URL('package.json', docs))('sharp');
const assets = new URL('src/assets/admin-hero/', docs);
const folder = build.nightly ? '.cache/nightly' : 'public';
const catalog = JSON.parse(await readFile(new URL(folder + '/theme-designer/tokens.json', docs), 'utf8'));
catalog.index = new Map(catalog.tokens.map((token) => [token.name, token]));
await mkdir(assets, { recursive: true });

const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 856 },
    colorScheme: 'light',
    reducedMotion: 'reduce'
  });
  // Use the same HTML and generated assets as the docs, without starting a server.
  const icons = JSON.parse(await readFile(new URL('src/data/admin-icons.json', docs), 'utf8'));
  await page.route('**/*', (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== 'http://localhost' || !url.pathname.startsWith('/admin/default/')) return route.abort();
    if (url.pathname === '/admin/default/')
      return route.fulfill({ contentType: 'text/html', body: renderSite('', { icons }) });
    const file = new URL(folder + url.pathname, docs);
    return route.fulfill({ path: fileURLToPath(file) });
  });
  await page.goto('http://localhost/admin/default/');
  await page.waitForFunction(() => !!window.Admin);
  await page.addStyleTag({ content: '*, *::before, *::after { transition: none !important; }' });
  async function capture(id) {
    for (const mode of ['light', 'dark']) {
      await page.evaluate(async (theme) => {
        Admin.change({ theme });
        await document.fonts.ready;
      }, mode);
      const image = await page.screenshot({ animations: 'disabled' });
      if (!id) {
        await sharp(image)
          .png()
          .toFile(fileURLToPath(new URL(`../admin-${mode}.png`, assets)));
        continue;
      }
      await sharp(image)
        .webp({ lossless: true, effort: 5 })
        .toFile(fileURLToPath(new URL(`${id}-${mode}.webp`, assets)));
    }
  }
  await capture();
  await page.addStyleTag({ url: './theme.css' });
  const style = await page.addStyleTag({ content: ' ' });
  for (const id of Object.keys(presets)) {
    await style.evaluate((el, css) => (el.textContent = css), themeCss(fromPreset(id), catalog, 'strapcn'));
    await capture(id);
  }
} finally {
  await browser.close();
}
