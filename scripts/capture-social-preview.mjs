// Regenerate the shared link preview after changing the homepage metadata.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { chromium } from 'playwright';
import { site } from '../apps/docs/src/site.mjs';

const require = createRequire(new URL('../apps/docs/package.json', import.meta.url));
const font = require.resolve('@fontsource-variable/inter/files/inter-latin-wght-normal.woff2');
const logo = readFileSync('apps/docs/src/assets/logo.svg', 'utf8');
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.setContent(`<!doctype html>
    <style>
      @font-face { font-family: Inter; font-weight: 100 900; src: url(data:font/woff2;base64,${readFileSync(font, 'base64')}); }
      body { margin: 0; padding: 45px 54px; color: #18181b; font-family: Inter, sans-serif; }
      main { border: 1px solid #e4e4e7; border-radius: 28px; padding: 45px 54px;
        background: radial-gradient(circle at top right, #f4f4f5, white 55%); }
      header, footer { display: flex; align-items: center; gap: 14px; }
      header { font-weight: 720; font-size: 30px; letter-spacing: -1px; }
      svg { width: 54px; }
      h1 { font-size: 72px; line-height: 1.02; letter-spacing: -4px; margin: 38px 0 20px; text-wrap: balance; }
      p { font-size: 26px; line-height: 1.4; color: #52525b; margin: 0 0 39px; text-wrap: balance; }
      footer { height: 40px; font-size: 18px; font-weight: 550; }
      span { padding: 9px 18px; border-radius: 32px; background: #f4f4f5; }
      address { margin-left: auto; font-style: normal; color: #52525b; }
    </style>
    <main>
      <header>${logo}${site.name}</header>
      <h1>${site.homeTitle}</h1>
      <p>${site.homeDescription}</p>
      <footer><span>Plain HTML</span><span>MIT licensed</span><address>${new URL(site.url).host}</address></footer>
    </main>`);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: 'apps/docs/public' + site.ogImage });
} finally {
  await browser.close();
}
