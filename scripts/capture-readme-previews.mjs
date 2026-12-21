// Run from the repository root after bun run build:assets.
import { mkdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { chromium } from 'playwright';
import { presets } from '../apps/docs/src/components/theme-designer/theme.mjs';

const require = createRequire(new URL('../apps/docs/package.json', import.meta.url));
const sharp = require('sharp');
const font = readFileSync(require.resolve('@fontsource-variable/inter/files/inter-latin-wght-normal.woff2'));
const example = (component, file) => readFileSync(`packages/catalog/components/${component}/examples/${file}`, 'utf8');
const colors = Object.entries(presets.iris.colors)
  .map(([key, value]) => `--bs-${key}: light-dark(${value.light}, ${value.dark});`)
  .join('\n');

mkdirSync('docs/images', { recursive: true });
const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: 770, height: 360 },
    deviceScaleFactor: 2,
    reducedMotion: 'reduce',
    locale: 'en-US',
    timezoneId: 'UTC'
  });
  await page.clock.setFixedTime(new Date('2026-06-08T12:00:00Z'));
  await page.setContent(`<!doctype html><html lang="en"><body>
    <section>${example('command', 'inline.html')}${example('prompt-input', 'model-and-effort.html')}</section>
    <section>${example('calendar', 'custom-cell-size.html')}${example('switch', 'choice-card.html')}</section>
  </body></html>`);
  await page.addStyleTag({ path: 'packages/strapcn/dist/strapcn.min.css' });
  await page.addStyleTag({
    content: `
      ${example('calendar', 'custom-cell-size.css')}
      @font-face { font-family: Inter; font-weight: 100 900; src: url(data:font/woff2;base64,${font.toString('base64')}); }
      :root { ${colors} }
      body {
        margin: 0; padding: 32px; font-family: Inter, sans-serif;
        display: grid; grid-template-columns: 1fr 298px; gap: 24px;
        background: radial-gradient(light-dark(#d7d5e6, #3c3852) .8px, transparent .9px) 0 0 / 16px 16px,
          light-dark(#f5f4fb, #1a1923);
      }
      section { display: grid; justify-items: center; align-content: space-between; gap: 24px; }
      section > .d-grid { width: 100%; }
      .form-text { display: none; }
      .form-field-card { padding: 1rem; }
      .form-field-card .form-label { margin: 0; }
      #calendar-large [data-vc='calendar'] :is([data-vc-date-btn], [data-vc-week-day]) { height: 35px; }
      .command, .strapcn-prompt, .strapcn-calendar-frame, .form-field-card {
        background-color: var(--bs-bg-body);
        box-shadow: 0 6px 20px -8px rgb(23 17 62 / 12%), 0 2px 4px rgb(23 17 62 / 4%);
      }
    `
  });
  await page.addScriptTag({ path: 'packages/strapcn/dist/strapcn.min.js' });
  await page.addScriptTag({ content: example('command', 'inline.js') });
  await page.evaluate(() => window.strapcn.init(document.body));
  await page.evaluate(() => document.fonts.ready);
  await page.locator('textarea').fill('Build a launch dashboard with Strapcn. Show open tasks and a progress bar.');
  await page.getByRole('button', { name: 'June 18, 2026' }).click();
  await page.mouse.move(0, 0);
  await page.evaluate(() => document.activeElement.blur());
  for (const mode of ['light', 'dark']) {
    await page.evaluate((theme) => (document.documentElement.dataset.bsTheme = theme), mode);
    const image = await page.screenshot({ animations: 'disabled', fullPage: true });
    await sharp(image).webp({ lossless: true }).toFile(`docs/images/components-${mode}.webp`);
  }
} finally {
  await browser.close();
}
