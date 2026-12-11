import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { chromium } from 'playwright';

const requireDocs = createRequire(path.resolve('apps/docs/package.json'));
const sharp = requireDocs('sharp');
const dist = path.resolve('packages/strapcn/dist');
const editions = JSON.parse(readFileSync('apps/docs/src/data/catalog.json', 'utf8')).editions;
const origin = 'http://127.0.0.1:4388';
const browser = await chromium.launch(
  process.env.STRAPCN_BROWSER_CHANNEL ? { channel: process.env.STRAPCN_BROWSER_CHANNEL } : {}
);
const context = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  reducedMotion: 'reduce'
});
const page = await context.newPage();
page.setDefaultTimeout(6000);
let current = {};
let theme = 'light';
let centered = false;
let edition = 'full';
let trailing = false;

function example(name, id) {
  const examples = JSON.parse(readFileSync(`apps/docs/src/data/items/components/${name}.json`, 'utf8'));
  const found = examples.find((entry) => entry.id === id);
  assert.ok(found, `Missing ${name}/${id} example`);
  return found;
}

function documentFor(entry) {
  const { stem } = editions[edition];
  const content = centered
    ? `<main style="min-height:100vh;display:flex;align-items:center;justify-content:center;padding:16px;box-sizing:border-box">${entry.html}</main>`
    : entry.html;
  return `<!doctype html><html data-bs-theme="${theme}"><head>
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <link rel="stylesheet" href="/dist/${stem}.min.css">
    <style>body { margin: 0 } ${entry.css ?? ''}</style></head><body>
    ${content}${trailing ? '<button id="after-example">After example</button>' : ''}
    <script src="/dist/${stem}.min.js"></script><script>${entry.js ?? ''}</script></body></html>`;
}

await page.route('**/*', (route) => {
  const url = new URL(route.request().url());
  if (url.origin !== origin) return route.abort();
  if (url.pathname.startsWith('/dist/')) {
    const name = url.pathname.slice('/dist/'.length);
    assert.ok(!name.includes('..'));
    return route.fulfill({
      path: path.join(dist, name),
      contentType: name.endsWith('.js') ? 'application/javascript' : 'text/css'
    });
  }
  if (url.pathname === '/fixture' || url.pathname === '/frame') {
    return route.fulfill({ contentType: 'text/html', body: documentFor(current) });
  }
  if (url.pathname === '/parent') {
    return route.fulfill({
      contentType: 'text/html',
      body: '<!doctype html><iframe title="Preview" src="/frame" style="width:100%;height:600px;border:0"></iframe><button id="after">After preview</button>'
    });
  }
  return route.fulfill({ status: 404, body: '' });
});

async function load(name, id, options = {}) {
  current = example(name, id);
  theme = options.theme ?? 'light';
  centered = options.centered ?? false;
  edition = options.edition ?? 'full';
  trailing = options.trailing ?? false;
  await page.goto(`${origin}/${options.frame ? 'parent' : 'fixture'}`, { waitUntil: 'load' });
  return options.frame ? page.frameLocator('iframe[title="Preview"]') : page;
}

function contrast(first, second) {
  const luminance = (color) =>
    color.reduce((sum, value, index) => {
      const channel = value / 255;
      return (
        sum +
        [0.2126, 0.7152, 0.0722][index] * (channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4)
      );
    }, 0);
  const [lighter, darker] = [luminance(first), luminance(second)].sort((a, b) => b - a);
  return (lighter + 0.05) / (darker + 0.05);
}

async function closeIconContrast(close) {
  const image = await sharp(await close.screenshot({ animations: 'disabled' }))
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const pixel = (x, y) => [
    ...image.data.subarray(
      (y * image.info.width + x) * image.info.channels,
      (y * image.info.width + x) * image.info.channels + 3
    )
  ];
  const background = pixel(8, 28);
  let foreground = background;
  let ratio = 1;
  for (let y = 12; y < image.info.height - 12; y++) {
    for (let x = 12; x < image.info.width - 12; x++) {
      const candidate = pixel(x, y);
      const candidateRatio = contrast(candidate, background);
      if (candidateRatio > ratio) {
        foreground = candidate;
        ratio = candidateRatio;
      }
    }
  }
  return { ratio, foreground, background };
}

try {
  await load('tooltip', 'side', { centered: true });
  const tooltipSides = ['Left', 'Top', 'Bottom', 'Right'];
  const visualOrder = await page.getByRole('button').evaluateAll((buttons) =>
    buttons
      .map((button) => ({ label: button.innerText, left: button.getBoundingClientRect().left }))
      .sort((first, second) => first.left - second.left)
      .map(({ label }) => label)
  );
  assert.deepEqual(visualOrder, tooltipSides, 'Tooltip sides should appear in the documented order');
  for (const side of tooltipSides) {
    await page.keyboard.press('Tab');
    assert.equal(await page.locator(':focus').innerText(), side, 'Tooltip sides should follow the same tab order');
  }

  for (const edition of ['lite', 'components', 'full']) {
    for (const width of [320, 341, 390]) {
      await page.setViewportSize({ width, height: 844 });
      for (const [label, id] of [
        ['Wide', 'drawer-size-wide'],
        ['Narrow', 'drawer-size-narrow']
      ]) {
        await load('drawer', 'custom-sizes', { edition });
        await page.getByRole('button', { name: label, exact: true }).click();
        const box = await page.locator(`#${id}`).evaluate((element) => {
          const rect = element.getBoundingClientRect();
          return { left: rect.left, right: rect.right, radius: getComputedStyle(element).borderRadius };
        });
        assert.ok(box.left >= 0 && box.right <= width, `${edition} ${label} drawer clips at ${width}px`);
        assert.equal(box.radius, '0px');
      }
      for (const centered of [false, true]) {
        await load('drawer', 'non-modal', { centered, edition, trailing: true });
        await page.getByRole('button', { name: 'Non modal' }).click();
        const label = await page.locator('label[for="drawer-page-check"]').boundingBox();
        const text = await page.locator('label[for="drawer-page-check"] .form-label').boundingBox();
        const panel = await page.locator('#drawer-nonmodal').boundingBox();
        assert.ok(label.x + label.width <= panel.x, `Non-modal drawer obscures its checkbox label at ${width}px`);
        assert.ok(text.x + text.width <= panel.x, `Non-modal drawer obscures its label text at ${width}px`);
        await page.locator('#drawer-page-check').check();
        assert.equal(await page.locator('#drawer-page-check').isChecked(), true);
        assert.equal(await page.locator('#drawer-nonmodal').isVisible(), true);
        await page.locator('#drawer-nonmodal .drawer-footer button').focus();
        await page.keyboard.press('Tab');
        assert.equal(
          await page.locator('#after-example').evaluate((element) => element === document.activeElement),
          true
        );
      }
    }
  }

  await page.setViewportSize({ width: 390, height: 844 });
  await load('drawer', 'custom-sizes');
  const customized = page.locator('#drawer-size-wide');
  await customized.evaluate((element) => {
    element.style.setProperty('--bs-drawer-inset', '12px');
    element.style.setProperty('--bs-drawer-border-radius', '8px');
  });
  await page.getByRole('button', { name: 'Wide', exact: true }).click();
  assert.equal(await customized.evaluate((element) => getComputedStyle(element).borderRadius), '8px');
  let customBox = await customized.boundingBox();
  assert.equal(Math.round(customBox.x + customBox.width), 378);
  await customized.evaluate((element) => {
    element.style.setProperty('--drawer-inset', '5px');
    element.style.setProperty('--drawer-border-radius', '4px');
  });
  assert.equal(await customized.evaluate((element) => getComputedStyle(element).borderRadius), '4px');
  customBox = await customized.boundingBox();
  assert.equal(Math.round(customBox.x + customBox.width), 385);

  await page.setViewportSize({ width: 1000, height: 700 });
  for (const edition of ['lite', 'components', 'full']) {
    for (const mode of ['light', 'dark']) {
      await load('dialog', 'basic', { edition, theme: mode });
      await page.getByRole('button', { name: 'Edit profile' }).click();
      const backdrop = await page.locator('#collection-dialog').evaluate((element) => {
        const style = getComputedStyle(element, '::backdrop');
        return {
          backgroundColor: style.backgroundColor,
          backdropFilter: style.backdropFilter || style.webkitBackdropFilter
        };
      });
      assert.equal(backdrop.backdropFilter, 'blur(4px)', `${edition} ${mode} dialog backdrop needs a blur`);
      assert.equal(
        backdrop.backgroundColor,
        mode === 'light' ? 'rgba(0, 0, 0, 0.1)' : 'rgba(0, 0, 0, 0.4)',
        `${edition} ${mode} dialog backdrop tint`
      );
      const close = page.getByRole('button', { name: 'Close profile editor' });
      assert.equal(await close.evaluate((element) => getComputedStyle(element).opacity), '1');
      const paint = await closeIconContrast(close);
      assert.ok(paint.ratio >= 3, `${edition} ${mode} dialog close icon lacks contrast: ${JSON.stringify(paint)}`);
      assert.deepEqual(paint.background, mode === 'light' ? [255, 255, 255] : [23, 23, 23]);
      await close.hover();
      const hoverPaint = await closeIconContrast(close);
      assert.deepEqual(hoverPaint.background, mode === 'light' ? [245, 245, 245] : [30, 30, 30]);
      const last = page.getByRole('button', { name: 'Save changes' });
      await close.focus();
      await page.keyboard.press('Shift+Tab');
      assert.equal(await last.evaluate((element) => element === document.activeElement), true);
      await page.keyboard.press('Tab');
      assert.equal(await close.evaluate((element) => element === document.activeElement), true);
      const focusStyle = await close.evaluate((element) => {
        const style = getComputedStyle(element);
        const { width, height } = element.getBoundingClientRect();
        return { outline: style.outlineStyle, border: style.borderWidth, shadow: style.boxShadow, width, height };
      });
      assert.equal(focusStyle.outline, 'none');
      assert.equal(focusStyle.border, '1px');
      assert.match(focusStyle.shadow, /0px 0px 0px 3px/);
      assert.deepEqual([focusStyle.width, focusStyle.height], [28, 28]);
    }
  }
  await page.mouse.move(0, 0);
  const customizableDialog = page.locator('#collection-dialog');
  await customizableDialog.evaluate((element) => {
    element.style.setProperty('--bs-dialog-backdrop-bg', 'rgb(12 34 56 / 80%)');
    element.style.setProperty('--bs-dialog-backdrop-blur', '12px');
  });
  await page.waitForTimeout(250);
  const customizedBackdrop = await customizableDialog.evaluate((element) => {
    const style = getComputedStyle(element, '::backdrop');
    return {
      backgroundColor: style.backgroundColor,
      backdropFilter: style.backdropFilter || style.webkitBackdropFilter
    };
  });
  assert.equal(customizedBackdrop.backgroundColor, 'rgba(12, 34, 56, 0.8)', 'bs- dialog backdrop tint token');
  assert.equal(customizedBackdrop.backdropFilter, 'blur(12px)', 'bs- dialog backdrop blur token');
  await customizableDialog.evaluate((element) => {
    element.style.removeProperty('--bs-dialog-backdrop-bg');
    element.style.removeProperty('--bs-dialog-backdrop-blur');
  });
  await customizableDialog.evaluate((element) => element.style.setProperty('--bs-dialog-bg', 'rgb(32, 44, 56)'));
  assert.deepEqual(
    (await closeIconContrast(page.getByRole('button', { name: 'Close profile editor' }))).background,
    [32, 44, 56]
  );
  await customizableDialog.evaluate((element) => element.style.setProperty('--dialog-bg', 'rgb(45, 55, 65)'));
  assert.deepEqual(
    (await closeIconContrast(page.getByRole('button', { name: 'Close profile editor' }))).background,
    [45, 55, 65]
  );

  await load('alert-dialog', 'basic');
  await page.getByRole('button', { name: 'Show Dialog' }).click();
  const alertBackdrop = await page.locator('#alert-dialog-basic').evaluate((element) => {
    const style = getComputedStyle(element, '::backdrop');
    return {
      backgroundColor: style.backgroundColor,
      backdropFilter: style.backdropFilter || style.webkitBackdropFilter
    };
  });
  assert.equal(alertBackdrop.backdropFilter, 'blur(4px)', 'Alert dialog backdrop needs a blur');
  assert.equal(alertBackdrop.backgroundColor, 'rgba(0, 0, 0, 0.1)', 'Alert dialog backdrop tint');
  for (const mode of ['light', 'dark']) {
    await load('attachment', 'trigger', { theme: mode });
    await page.getByRole('button', { name: 'Preview research-summary.pdf' }).click();
    const close = page.locator('#attachment-preview-dialog .btn-close');
    const paint = await closeIconContrast(close);
    assert.ok(paint.ratio >= 3, `${mode} close icon lacks contrast: ${JSON.stringify(paint)}`);
  }

  await page.emulateMedia({ forcedColors: 'active' });
  for (const mode of ['light', 'dark']) {
    await load('attachment', 'trigger', { theme: mode });
    await page.getByRole('button', { name: 'Preview research-summary.pdf' }).click();
    const forcedClose = page.locator('#attachment-preview-dialog .btn-close');
    assert.equal(await forcedClose.evaluate((element) => getComputedStyle(element).backgroundImage), 'none');
    assert.equal(await forcedClose.evaluate((element) => getComputedStyle(element, '::before').content), '"×"');
    const forcedPaint = await closeIconContrast(forcedClose);
    assert.ok(
      forcedPaint.ratio >= 3,
      `${mode} forced-colors close icon lacks contrast: ${JSON.stringify(forcedPaint)}`
    );
    await forcedClose.focus();
    await page.keyboard.press('Tab');
    const forcedFocus = await forcedClose.evaluate((element) => {
      const style = getComputedStyle(element);
      const sample = document.createElement('span');
      sample.style.color = 'Highlight';
      document.body.append(sample);
      const highlight = getComputedStyle(sample).color;
      sample.remove();
      return { color: style.borderColor, width: style.borderWidth, kind: style.borderStyle, highlight };
    });
    assert.equal(forcedFocus.color, forcedFocus.highlight);
    assert.equal(forcedFocus.width, '1px');
    assert.equal(forcedFocus.kind, 'solid');
  }
  await page.emulateMedia({ forcedColors: 'none' });

  await load('dialog', 'basic');
  await page.evaluate(() => {
    const modal = document.createElement('dialog');
    modal.id = 'dynamic-modal';
    modal.className = 'dialog';
    modal.innerHTML =
      '<button id="dynamic-first">First</button><input type="radio" name="choice"><input id="chosen-radio" type="radio" name="choice" checked><button id="dynamic-last">Last</button>';
    document.body.append(modal);
    window.StrapCN.init(modal);
    modal.showModal();
  });
  await page.locator('#dynamic-first').focus();
  await page.keyboard.press('Tab');
  assert.equal(await page.locator('#chosen-radio').evaluate((element) => element === document.activeElement), true);
  await page.keyboard.press('Tab');
  assert.equal(await page.locator('#dynamic-last').evaluate((element) => element === document.activeElement), true);
  await page.keyboard.press('Tab');
  assert.equal(await page.locator('#dynamic-first').evaluate((element) => element === document.activeElement), true);
  await page.keyboard.press('Shift+Tab');
  assert.equal(await page.locator('#dynamic-last').evaluate((element) => element === document.activeElement), true);

  let frame = await load('attachment', 'trigger', { frame: true });
  await frame.getByRole('button', { name: 'Preview research-summary.pdf' }).click();
  const dialog = frame.locator('#attachment-preview-dialog');
  const close = dialog.getByRole('button', { name: 'Close', exact: true });
  await close.focus();
  for (const key of ['Tab', 'Shift+Tab', 'Tab']) {
    await page.keyboard.press(key);
    assert.equal(await page.evaluate(() => document.activeElement?.tagName), 'IFRAME');
    assert.equal(await close.evaluate((element) => element === document.activeElement), true);
  }
  await page.keyboard.press('Escape');
  await dialog.waitFor({ state: 'hidden' });

  frame = await load('dialog', 'basic', { frame: true });
  await frame.getByRole('button', { name: 'Edit profile' }).click();
  const profile = frame.locator('#collection-dialog');
  const profileClose = profile.getByRole('button', { name: 'Close profile editor' });
  const save = profile.getByRole('button', { name: 'Save changes' });
  await save.focus();
  await page.keyboard.press('Tab');
  assert.equal(await profileClose.evaluate((element) => element === document.activeElement), true);
  await page.keyboard.press('Shift+Tab');
  assert.equal(await save.evaluate((element) => element === document.activeElement), true);
  assert.equal(await page.evaluate(() => document.activeElement?.tagName), 'IFRAME');
  await page.keyboard.press('Escape');
  await profile.waitFor({ state: 'hidden' });

  frame = await load('popover', 'with-form', { frame: true });
  await frame.getByRole('button', { name: 'Configure panel' }).click();
  await frame.locator('#panel-max-height').focus();
  await page.keyboard.press('Tab');
  await page.waitForFunction(() => document.activeElement?.id === 'after');
  assert.equal(await frame.locator('#panel-dimensions').evaluate((element) => element.matches(':popover-open')), false);

  console.log(
    'Tooltip order, drawer geometry, non-modal interaction, close-icon contrast, and embedded overlay focus checks passed.'
  );
} finally {
  await context.close();
  await browser.close();
}
