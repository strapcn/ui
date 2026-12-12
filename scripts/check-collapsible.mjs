import { routeCdn } from './route-cdn.mjs';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { chromium } from 'playwright';

const sharp = createRequire(new URL('../apps/docs/package.json', import.meta.url))('sharp');
const read = (file) => readFileSync(file, 'utf8');
const examples = JSON.parse(read('apps/docs/src/data/items/components/collapsible.json'));
const { editions, version } = JSON.parse(read('packages/strapcn/dist/editions.json'));
const origin = 'http://localhost';
const browser = await chromium.launch(
  process.env.STRAPCN_BROWSER_CHANNEL ? { channel: process.env.STRAPCN_BROWSER_CHANNEL } : {}
);

// Check painted pixels, since logical borders and RTL transforms can cancel or double-flip.
// Compare opposite sides of the middle strips. The two arms balance out on
// one axis, leaving the tip on the other axis, even for a rotated CSS border.
async function arrow(icon, expected) {
  const { data, info } = await sharp(await icon.screenshot({ animations: 'disabled' }))
    .greyscale()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width, height } = info;
  const scores = { up: 0, down: 0, left: 0, right: 0 };
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const ink = Math.abs(data[y * width + x] - data[0]);
      const dx = (x + 0.5) / width - 0.5;
      const dy = (y + 0.5) / height - 0.5;
      if (Math.abs(dx) < 0.12) scores[dy < 0 ? 'up' : 'down'] += ink * Math.abs(dy);
      if (Math.abs(dy) < 0.12) scores[dx < 0 ? 'left' : 'right'] += ink * Math.abs(dx);
    }
  }
  const dx = scores.right - scores.left;
  const dy = scores.down - scores.up;
  const horizontal = Math.abs(dx) > Math.abs(dy);
  const tip = horizontal ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
  assert.ok(
    Math.max(Math.abs(dx), Math.abs(dy)) > 2 * Math.min(Math.abs(dx), Math.abs(dy)),
    'Missing or ambiguous arrow ' + JSON.stringify(scores)
  );
  assert.equal(tip, expected, 'Expected ' + expected + ', saw ' + tip + ' on ' + icon);
}

const page = await browser.newPage({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  reducedMotion: 'reduce'
});
page.setDefaultTimeout(3000);
const errors = [];
page.on('pageerror', (error) => errors.push(error));
await page.route('**/*', (route) => {
  const url = new URL(route.request().url());
  if (url.origin !== origin) return route.abort();
  return route.fulfill({ path: 'apps/docs/public' + url.pathname });
});
await routeCdn(page);

async function checkExamples() {
  const demo = async (id) => {
    const item = examples.find((entry) => entry.id === id);
    assert.ok(item, 'Missing example ' + id);
    assert.equal(item.edition, 'lite');
    assert.equal(item.preview, '/previews/components/collapsible/' + id + '.html');
    const res = await page.goto(origin + item.preview);
    assert.equal(res.status(), 200);
    return page.locator('main');
  };
  for (const id of ['reference', 'rtl']) {
    const root = await demo(id);
    const button = root.locator('[data-bs-toggle="collapse"]');
    const panel = root.locator('.collapse');
    assert.equal(await button.getAttribute('aria-expanded'), 'false');
    assert.equal(await panel.isVisible(), false);
    assert.ok(await root.getByText(id === 'rtl' ? 'تم الشحن' : 'Shipped').isVisible());
    await button.press('Enter');
    await panel.waitFor({ state: 'visible' });
    if (id === 'rtl') {
      for (const lang of ['he', 'ar', 'en']) {
        await root.getByRole('combobox', { name: 'Preview language' }).selectOption(lang);
        assert.ok(
          await root
            .locator('[lang="' + lang + '"][dir="' + (lang === 'en' ? 'ltr' : 'rtl') + '"] .collapse')
            .isVisible()
        );
      }
    }
    assert.match(await panel.innerText(), /Shipping address[\s\S]+Items/);
    await button.press('Space');
    await root.locator('.collapse:not(.show)').waitFor({ state: 'attached' });
    assert.equal(await panel.isVisible(), false);
    assert.equal(await button.getAttribute('aria-expanded'), 'false');
    if (id === 'rtl') {
      // At 320px the docs iframe leaves 271px for the preview and fits its content height.
      await page.setViewportSize({ width: 271, height: 844 });
      const height = await page.locator('body').evaluate((el) => el.scrollHeight);
      await page.setViewportSize({ width: 271, height });
      await root.getByRole('button', { name: 'About the translations' }).click();
      const note = root.locator('.popover');
      await note.waitFor();
      const box = await note.boundingBox();
      assert.ok(
        box.x >= 0 && box.y >= 0 && box.x + box.width <= 271 && box.y + box.height <= height,
        'Translation note clipped at phone size ' + JSON.stringify({ box, height })
      );
      await page.keyboard.press('Escape');
      await note.waitFor({ state: 'hidden' });
      await page.setViewportSize({ width: 390, height: 844 });
    }
  }
  const basic = await demo('basic');
  await basic.getByText('Product details').press('Enter');
  assert.ok(await basic.getByText('Learn More').isVisible());
  const settings = await demo('settings-panel');
  const inputs = settings.getByRole('textbox');
  assert.equal(await inputs.count(), 2);
  const toggle = settings.getByRole('button');
  await toggle.press('Space');
  await settings.locator('.collapse.show').waitFor();
  assert.equal(await inputs.count(), 4);
  await inputs.last().fill('19');
  await toggle.click();
  await settings.locator('.collapse:not(.show)').waitFor({ state: 'attached' });
  assert.equal(await inputs.count(), 2);
  await toggle.press('Enter');
  await settings.locator('.collapse.show').waitFor();
  assert.equal(await inputs.last().inputValue(), '19');
  const tree = await demo('file-tree');
  const tabs = tree.getByRole('tab');
  await tabs.first().press('ArrowRight');
  assert.equal(await tabs.last().getAttribute('aria-selected'), 'true');
  await tabs.first().click();
  await page.mouse.move(0, 0);
  // Sample the empty end of the row, away from the text, chevron and focus ring.
  const rowFill = async (summary) => {
    const { data, info } = await sharp(await summary.screenshot({ animations: 'disabled' }))
      .greyscale()
      .raw()
      .toBuffer({ resolveWithObject: true });
    return data[Math.floor(info.height / 2) * info.width + info.width - 32];
  };
  for (const folder of ['components', 'ui', 'lib', 'hooks', 'types', 'public', 'images']) {
    const summary = tree.locator('summary').filter({ hasText: new RegExp('^\\s*' + folder + '\\s*$') });
    assert.equal(await summary.evaluate((s) => s.parentElement.open), false);
    const closed = await rowFill(summary);
    await summary.press('Enter');
    assert.equal(await summary.evaluate((s) => s.parentElement.open), true);
    assert.notEqual(await rowFill(summary), closed, 'Expanded folder needs a visible fill on ' + folder);
  }
  const file = tree.getByRole('button', { name: 'table.tsx' });
  await file.press('Space');
  await tabs.last().click();
  assert.ok(await file.isVisible());
  assert.equal(await file.getAttribute('aria-pressed'), 'true');
  assert.equal(await tree.getByRole('tabpanel').getAttribute('aria-labelledby'), await tabs.last().getAttribute('id'));
}

async function checkArrows(stem, rtl) {
  const dir = rtl ? 'rtl' : 'ltr';
  const base = '/cdn/' + version + '/' + stem;
  const tree = examples.find((e) => e.id === 'file-tree');
  const order = examples.find((e) => e.id === 'rtl');
  // A consumer can have an RTL document with an LTR island, or the reverse.
  const body = `<!doctype html><html dir="${dir}"><head>
    <link rel="stylesheet" href="${base}${rtl ? '.rtl' : ''}.min.css"><style>${tree.css}${order.css}</style></head>
    <body class="strapcn"><details class="collapsible"><summary class="collapsible-trigger">
    Toggle<span class="collapsible-chevron"></span></summary>Content</details>
    <button class="btn-outline" data-bs-toggle="collapse" data-bs-target="#panel" aria-expanded="false">
    Details<span class="collapse-chevron"></span></button><div class="collapse" id="panel">Panel</div>
    ${tree.html}${order.html}<script src="${base}.min.js"></script><script>${order.js}</script></body></html>`;
  await page.route(origin + '/consumer', (route) => route.fulfill({ contentType: 'text/html', body }), { times: 1 });
  await page.goto(origin + '/consumer');
  await page.setViewportSize({ width: 320, height: 844 });
  const language = page.getByRole('combobox', { name: 'Preview language' });
  assert.ok(await language.isEnabled());
  await language.focus();
  assert.equal(await language.evaluate((el) => el === document.activeElement), true);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320, stem + ' ' + dir + ' overflow');
  await page.setViewportSize({ width: 390, height: 844 });
  for (const direction of [dir, rtl ? 'ltr' : 'rtl']) {
    await page.locator('body').evaluate((el, value) => (el.dir = value), direction);
    for (const selector of ['.collapsible-chevron', '.collapse-chevron', '.file-tree-chevron']) {
      const icon = page.locator(selector).first();
      const trigger = icon.locator('xpath=ancestor::*[self::summary or self::button][1]');
      const folder = selector === '.file-tree-chevron';
      await arrow(icon, folder ? (direction === 'rtl' ? 'left' : 'right') : 'down');
      await trigger.press('Enter');
      await arrow(icon, folder ? 'down' : 'up');
      await trigger.press('Space');
    }
  }
}

try {
  for (const { stem } of Object.values(editions)) {
    await checkArrows(stem, true);
    await checkArrows(stem, false);
  }
  await checkExamples();
  assert.deepEqual(errors, []);
  console.log('Collapsible examples and rendered arrows passed in both directions.');
} finally {
  await browser.close();
}
