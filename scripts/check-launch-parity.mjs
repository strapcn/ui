import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const dist = path.resolve(process.argv[2] || 'apps/docs/dist');
const origin = 'http://127.0.0.1:4388';
const channel = process.env.STRAPCN_BROWSER_CHANNEL;
const browser = await chromium.launch(channel ? { channel } : {});
const page = await browser.newPage({ reducedMotion: 'reduce', viewport: { width: 1440, height: 960 } });
page.setDefaultTimeout(8000);
const failures = [];
await page.route('**/*', (route) => {
  const url = new URL(route.request().url());
  if (url.origin !== origin) return route.abort();
  const file = path.join(dist, url.pathname, url.pathname.endsWith('/') ? 'index.html' : '');
  if (!file.startsWith(dist + path.sep) || !existsSync(file)) return route.abort();
  return route.fulfill({ path: file });
});

function check(name, actual, expected) {
  if (actual !== expected) failures.push(`${name} expected ${expected}, got ${actual}`);
}

async function checkMenuContrast(focused, label) {
  await focused.waitFor();
  const contrast = await focused.evaluate(async (item) => {
    await Promise.allSettled(item.getAnimations().map((anim) => anim.finished));
    // Composite translucent focus fills over the menu, then sample in sRGB.
    const ctx = document.createElement('canvas').getContext('2d');
    function paint(color) {
      ctx.fillStyle = color;
      ctx.fillRect(0, 0, 1, 1);
    }
    function luminance() {
      const channels = Array.from(ctx.getImageData(0, 0, 1, 1).data.slice(0, 3), (n) => n / 255).map((c) =>
        c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
      );
      return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
    }
    paint(getComputedStyle(item.closest('.menu')).backgroundColor);
    paint(getComputedStyle(item).backgroundColor);
    const bg = luminance();
    paint(getComputedStyle(item).color);
    const fg = luminance();
    return (Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05);
  });
  check(label + ' keyboard focus contrast ' + contrast.toFixed(2), contrast >= 4.5, true);
}

async function open(example, index = 0) {
  await page.goto(`${origin}/previews/components/${example}.html`);
  const trigger = page.locator('[data-bs-toggle="dialog"], [data-bs-toggle="drawer"]').nth(index);
  await trigger.click();
  const panel = page.locator('dialog[open]');
  await panel.waitFor();
  await panel.evaluate(async (el) => Promise.allSettled(el.getAnimations().map((a) => a.finished)));
  return panel;
}

// A selected range can still be painted with the browser's native blue.
async function checkProfileSelection(input, theme) {
  await input.evaluate((el, mode) => {
    el.ownerDocument.documentElement.dataset.bsTheme = mode;
  }, theme);
  const png = await input.screenshot({ caret: 'initial' });
  const result = await input.evaluate(async (el, encoded) => {
    const data = Uint8Array.from(atob(encoded), (c) => c.charCodeAt(0));
    const image = await createImageBitmap(new Blob([data], { type: 'image/png' }));
    const canvas = document.createElement('canvas');
    canvas.width = image.width;
    canvas.height = image.height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(image, 0, 0);
    image.close();
    // Exclude the border and ring. The selected run occupies a broad solid patch,
    // while the unselected text and its antialiased edges cover very few pixels.
    const pixels = ctx.getImageData(6, 5, canvas.width - 12, canvas.height - 10).data;
    const colors = new Map();
    for (let i = 0; i < pixels.length; i += 4) {
      const rgb = (pixels[i] << 16) | (pixels[i + 1] << 8) | pixels[i + 2];
      colors.set(rgb, (colors.get(rgb) ?? 0) + 1);
    }
    const fills = [...colors].sort((a, b) => b[1] - a[1]);
    const [highlight, count] = fills[1] ?? [0, 0];
    return {
      selected: el.matches(':focus') && el.selectionStart === 0 && el.selectionEnd === el.value.length,
      highlight: count > (pixels.length / 4) * 0.04 ? highlight.toString(16).padStart(6, '0') : 'missing',
      text: getComputedStyle(el, '::selection').color
    };
  }, png.toString('base64'));
  check(theme + ' selected profile name', result.selected, true);
  check(theme + ' selection paint', result.highlight, theme === 'dark' ? 'e5e5e5' : '000000');
  check(theme + ' selected text', result.text, theme === 'dark' ? 'rgb(23, 23, 23)' : 'rgb(255, 255, 255)');
}

try {
  for (const [example, width] of [
    ['dialog/basic', 384],
    ['dialog/custom-close-button', 448],
    ['dialog/rtl', 384],
    ['alert-dialog/basic', 384],
    ['alert-dialog/small', 320],
    ['alert-dialog/destructive', 320],
    ['sheet/basic', 384]
  ]) {
    const panel = await open(example);
    const box = await panel.boundingBox();
    check(example + ' width', box.width, width);
    if (example.startsWith('alert-dialog')) {
      check(
        example + ' initial focus',
        await panel
          .locator('.dialog-footer button')
          .first()
          .evaluate((el) => el.matches(':focus')),
        true
      );
    } else {
      const close = panel.locator('.btn-close');
      const rect = (await close.count()) > 0 ? await close.boundingBox() : null;
      if (!rect) {
        failures.push(example + ' missing close control');
        continue;
      }
      check(example + ' close size', rect.width, 28);
      const offset = example.startsWith('sheet') ? 12 : 8;
      check(example + ' close top', rect.y - box.y, offset);
      check(
        example + ' close inline end',
        example.endsWith('rtl') ? rect.x - box.x : box.x + box.width - rect.x - rect.width,
        offset
      );
      check(example + ' first field', await panel.locator('input:focus,select:focus').count(), 1);
      if (example === 'dialog/custom-close-button')
        check('share link', await panel.locator('input[readonly]:focus').count(), 1);
      if (example === 'dialog/basic') {
        check('panel radius', await panel.evaluate((e) => getComputedStyle(e).borderRadius), '14px');
        const name = panel.locator('input[autofocus]');
        check('initial name caret', await name.evaluate((e) => e.selectionStart === e.value.length), true);
        await name.press('ControlOrMeta+a');
        for (const mode of ['light', 'dark']) await checkProfileSelection(name, mode);
        await panel.locator('.dialog-footer button').last().focus();
        await page.keyboard.press('Tab');
        check('Save → Close', await close.evaluate((el) => el.matches(':focus')), true);
        await page.keyboard.press('Tab');
        check('Close → first field', await panel.locator('input:focus').count(), 1);
      }
    }
    await page.keyboard.press('Escape');
    await panel.waitFor({ state: 'hidden' });
    await page
      .waitForFunction(() => document.activeElement?.hasAttribute('data-bs-toggle'), null, { timeout: 1200 })
      .catch(() => {});
    check(example + ' restore focus', await page.locator('[data-bs-toggle]:focus').count(), 1);
  }

  for (const [width, expectedDialog, expectedSheet] of [
    [320, 288, 240],
    [390, 358, 292.5],
    [639, 607, 479.25],
    [640, 384, 384]
  ]) {
    await page.setViewportSize({ width, height: 800 });
    for (const [example, expected] of [
      ['dialog/basic', expectedDialog],
      ['sheet/basic', expectedSheet]
    ]) {
      const panel = await open(example);
      check(example + ' at ' + width, (await panel.boundingBox()).width, expected);
    }
  }
  await page.setViewportSize({ width: 798, height: 600 });
  for (const i of [0, 2]) {
    const drawer = await open('drawer/position', i);
    check('drawer height ' + i, (await drawer.boundingBox()).height, 300);
    check('drawer content ' + i, (await drawer.locator('.drawer-body').boundingBox()).height > 0, true);
    check(
      'drawer cancel ' + i,
      await drawer
        .locator('.drawer-footer button')
        .last()
        .evaluate((el) => {
          const b = el.getBoundingClientRect();
          return el.contains(document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2));
        }),
      true
    );
  }
  await page.setViewportSize({ width: 2048, height: 1100 });
  await page.goto(origin + '/showcase/?embed=1');
  check('wide showcase', await page.locator('article.sc-card:visible').count(), 19);
  const controls = page.locator('.sc-controls');
  check('wide badges', await controls.locator('.sc-badge:visible').count(), 3);
  check('wide checkboxes', await controls.locator('.check:visible').count(), 2);
  check('wide controls height', Math.round((await controls.boundingBox()).height), 316);
  await controls.getByRole('button', { name: 'Alert Dialog' }).click();
  const alert = page.locator('#showcase-alert');
  const allow = alert.getByRole('button', { name: 'Allow', exact: true });
  check('showcase alert width', (await alert.boundingBox()).width, 320);
  check('showcase action width', (await allow.boundingBox()).width, 132);
  check(
    'legible action',
    await allow.evaluate((el) => {
      const style = getComputedStyle(el);
      return style.color !== style.backgroundColor && el.getBoundingClientRect().height >= 32;
    }),
    true
  );
  await allow.click();
  await alert.waitFor({ state: 'hidden' });
  await page.setViewportSize({ width: 1440, height: 960 });
  // The showcase updates its column count in the window resize handler.
  await page.locator('html[data-columns="4"]').waitFor({ state: 'attached' });
  for (const [selector, height] of [
    ['.sc-nav', 224],
    ['.sc-stat', 98],
    ['.sc-goal', 148],
    ['.sc-qr', 348],
    ['.sc-controls .sc-input-group', 32],
    ['.sc-controls .sc-input-group-area', 64],
    ['.sc-message', 102]
  ]) {
    check(selector + ' height', Math.round((await page.locator(selector).first().boundingBox()).height), height);
  }
  check('named holding charts', await page.locator('.sc-holding [role=img][aria-label]').count(), 4);
  check('unique dismiss actions', await page.locator('button[aria-label^="Dismiss "]').count(), 2);
  const composer = page.locator('.sc-chat textarea');
  check('editable chat', await composer.count(), 1);
  if (await composer.count()) {
    const sent = page.locator('.sc-thread').getByText('A local message', { exact: true });
    await composer.fill('A local message');
    await page.getByRole('button', { name: 'Send', exact: true }).click();
    await sent.waitFor({ state: 'visible' });
    await page.getByRole('button', { name: 'Start a new chat' }).click();
    await sent.waitFor({ state: 'detached' });
  }
  await page.goto(origin + '/theme-designer/preview/strapcn/');
  check('designer cards', await page.locator('article.sc-card:visible').count(), 19);
  const gap = await page
    .locator('.sc-card')
    .first()
    .evaluate((el) => parseFloat(getComputedStyle(el).marginBottom));
  check('designer gap', gap > 0, true);
  await page.setViewportSize({ width: 1080, height: 800 });
  for (const [example, selector, width, height] of [
    ['button/with-icon', 'button', 0, 32],
    ['otp-input/invalid', '.otp', 224, 32],
    ['otp-input/form', '.otp', 304, 48],
    ['otp-input/disabled', '.otp', 208, 32],
    ['menu/avatar', '[data-bs-toggle="menu"]', 32, 32],
    ['tooltip/with-keyboard-shortcut', 'button', 28, 28],
    ['toggle/basic', 'button', 0, 28],
    ['hover-card/preview-a-route-from-its-name', 'button', 0, 32]
  ]) {
    await page.goto(origin + '/previews/components/' + example + '.html');
    const control = page.locator(selector).first();
    const box = await control.boundingBox();
    if (width) check(example + ' width', box.width, width);
    check(example + ' height', box.height, height);
    if (example === 'button/with-icon') {
      const buttons = page.locator('button');
      check('Both labeled icon buttons', await buttons.count(), 2);
      for (const [i, label] of ['New Branch', 'Fork'].entries()) {
        const button = buttons.nth(i);
        const rect = await button.boundingBox();
        const svg = await button.locator('svg').boundingBox();
        check(label + ' height', rect.height, 32);
        check(label + ' icon width', svg.width, 16);
        check(label + ' icon height', svg.height, 16);
        check(label + ' icon inset including border', i ? rect.x + rect.width - svg.x - svg.width : svg.x - rect.x, 9);
        check(label + ' gap', await button.evaluate((el) => getComputedStyle(el).gap), '6px');
      }
    }
    if (example === 'toggle/basic') {
      await control.press('Space');
      check('toggle pressed', await control.getAttribute('aria-pressed'), 'true');
    }
    if (example === 'menu/avatar') {
      await control.press('ArrowDown');
      const menu = page.getByRole('menu');
      await menu.waitFor();
      await page.keyboard.press('Escape');
      await menu.waitFor({ state: 'hidden' });
      check('menu focus return', await control.evaluate((el) => el.matches(':focus')), true);
    }
    if (example === 'otp-input/form') {
      check('OTP preview ready', await page.getByRole('button', { name: 'Verify', exact: true }).isEnabled(), true);
      await page.locator('.otp input').fill('123456');
      check('OTP form submission', await page.locator('form').evaluate((el) => new FormData(el).get('code')), '123456');
      check(
        'OTP required',
        await page.locator('form').evaluate((el) => {
          el.reset();
          return !el.checkValidity();
        }),
        true
      );
    }
  }
  for (const example of ['basic', 'multiple', 'spacing', 'events', 'autoplay', 'rtl']) {
    await page.goto(origin + '/previews/components/carousel/' + example + '.html');
    const track = page.locator('.carousel-inner');
    const next = page.locator('[data-bs-slide="next"]');
    check(example + ' slide arrow', (await next.boundingBox()).width, 28);
    check(
      example + ' circular arrow',
      await next.evaluate((el) => parseFloat(getComputedStyle(el).borderRadius) >= 14),
      true
    );
    if (example === 'multiple') {
      const count = await track.evaluate(
        (el) =>
          [...el.children].filter(
            (e) =>
              e.getBoundingClientRect().right <= el.getBoundingClientRect().right + 1 &&
              e.getBoundingClientRect().left >= el.getBoundingClientRect().left - 1
          ).length
      );
      check('multiple visible slides', count, 3);
    }
    if (example === 'basic') {
      await next.press('Enter');
      await page.waitForFunction(() => document.querySelector('.carousel-inner').scrollLeft > 0);
    }
  }
  const profile = await open('dialog/basic');
  await profile.locator('input').first().press('ControlOrMeta+a');
  check(
    'profile text selected',
    await profile
      .locator('input')
      .first()
      .evaluate((el) => el.selectionEnd - el.selectionStart === el.value.length),
    true
  );
  const compact = await open('alert-dialog/destructive');
  check(
    'visible settings link',
    await compact.locator('a').evaluate((el) => getComputedStyle(el).textDecorationLine),
    'underline'
  );
  await page.setViewportSize({ width: 1900, height: 1100 });
  await page.goto(origin + '/showcase/?embed=1');
  const first = page.locator('.sc-controls');
  check('wide switch placement', Math.round((await first.boundingBox()).height), 316);
  const nav = page.locator('.sc-nav-item').filter({ hasText: 'Budget' }).first();
  await nav.press('Enter');
  check('navigation selection', await nav.getAttribute('aria-pressed'), 'true');
  const checkbox = page.locator('.sc-notifications input').first();
  if (await checkbox.count()) {
    await checkbox.press('Space');
    check('notification toggle', await checkbox.isChecked(), false);
  }
  const focus = page.getByRole('button', { name: 'Dismiss payout threshold' });
  if (await focus.count()) {
    await page.keyboard.press('Tab');
    await focus.focus();
    check('visible focus ring', await focus.evaluate((el) => getComputedStyle(el).boxShadow.includes('3px')), true);
  }
  for (const id of ['basic', 'rtl']) {
    const goal = await open('drawer/' + id);
    const output = goal.locator('output');
    check(id + ' activity stepper', await output.count(), 1);
    if (await output.count()) {
      const more = goal.locator('[data-step="10"]');
      await more.press('Enter');
      check(id + ' increment', await output.textContent(), '360');
      await goal.locator('[data-step="-10"]').click();
      check(id + ' decrement', await output.textContent(), '350');
      for (let i = 0; i < 5; i++) await more.press('Space');
      check(id + ' upper limit', await more.isDisabled(), true);
      await page.keyboard.press('Escape');
      await goal.waitFor({ state: 'hidden' });
      await page.locator('[data-bs-toggle=drawer]').click();
      check(id + ' cancel', await output.textContent(), '350');
    }
    const sheet = await open('sheet/' + id);
    check(id + ' sheet profile', await sheet.locator('input:focus').count(), 1);
  }
  if (existsSync(path.join(dist, 'previews/components/drawer/responsive-dialog.html'))) {
    for (const width of [390, 1080]) {
      await page.setViewportSize({ width, height: 800 });
      const panel = await open('drawer/responsive-dialog');
      const rect = await panel.boundingBox();
      check('responsive editor at ' + width, rect.width, width === 390 ? width : 425);
      if (width === 390) check('drawer aligned at bottom', rect.y + rect.height, 800);
      await page.keyboard.press('Escape');
      await panel.waitFor({ state: 'hidden' });
    }
  } else failures.push('Missing responsive drawer example');
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.goto(origin + '/showcase/?embed=1');
  const quick = page.getByRole('button', { name: 'Open quick actions' });
  await quick.click();
  const popup = page.getByRole('menu', { name: 'Open quick actions' });
  await popup.waitFor();
  const buttonBox = await quick.boundingBox();
  const popupBox = await popup.boundingBox();
  check('quick action spacing', Math.round(buttonBox.y - popupBox.y - popupBox.height), 4);
  check('quick action right alignment', Math.round(buttonBox.x + buttonBox.width - popupBox.x - popupBox.width), 0);
  check('quick action header', await popup.locator('.menu-header').count(), 1);
  await page.keyboard.press('Escape');
  const option = page.getByRole('radio', { name: 'First option' });
  check(
    'visible radio indicator',
    await option.evaluate(
      (el) => getComputedStyle(el, '::before').backgroundColor !== getComputedStyle(el).backgroundColor
    ),
    true
  );
  check('no prefilled credential', await page.locator('#sc-password').inputValue(), '');
  for (const [index, top, end] of [
    [0, 12, 12],
    [1, 12, 12],
    [2, 13, 12],
    [3, 12, 13]
  ]) {
    const panel = await open('sheet/side', index);
    const box = await panel.boundingBox();
    const close = await panel.locator('.btn-close').boundingBox();
    check('side ' + index + ' top', close.y - box.y, top);
    check('side ' + index + ' end', box.x + box.width - close.x - close.width, end);
  }
  const rtl = await open('sheet/rtl');
  check('RTL close offset', (await rtl.locator('.btn-close').boundingBox()).x - (await rtl.boundingBox()).x, 13);
  await page.setViewportSize({ width: 1440, height: 960 });
  for (const [id, expected] of [
    ['sticky-footer', 657],
    ['scrollable-content', 572]
  ]) {
    const panel = await open('dialog/' + id);
    const content = panel.locator('.dialog-body');
    check(id + ' panel height', (await panel.boundingBox()).height, expected);
    check(
      id + ' actual scroll',
      await content.evaluate((el) => {
        el.scrollTop = 90;
        return el.scrollTop > 0;
      }),
      true
    );
  }
  await page.goto(origin + '/showcase/?embed=1');
  for (const [name, height] of [
    ['Open quick actions', 169],
    ['Account options', 104]
  ]) {
    await page.getByRole('button', { name }).click();
    check(name + ' popup height', (await page.getByRole('menu', { name }).boundingBox()).height, height);
    await page.keyboard.press('Escape');
  }
  for (const [width, count] of [
    [768, 9],
    [1023, 9],
    [1024, 12],
    [1399, 12],
    [1400, 15],
    [1899, 15],
    [1900, 19]
  ]) {
    await page.setViewportSize({ width, height: 960 });
    await page.goto(origin + '/');
    const frame = page.locator('[data-preview-id=home-showcase]');
    await frame.scrollIntoViewIfNeeded();
    const cards = frame.contentFrame().locator('.sc-card:visible');
    await cards.first().waitFor();
    check('columns at ' + width, await cards.count(), count);
    check('full controls at ' + width, (await cards.first().boundingBox()).height, 316);
  }
  const frame = page.locator('[data-preview-id=home-showcase]');
  const pane = page.locator('.main-frame');
  const preview = frame.contentFrame();
  const trigger = preview.getByRole('button', { name: 'Alert Dialog', exact: true });
  const popupDialog = preview.getByRole('alertdialog');
  const overflow = () => pane.evaluate((el) => getComputedStyle(el).overflowY);
  const scroll = () => pane.evaluate((el) => el.scrollTop);
  const originalOverflow = await overflow();
  await trigger.press('Enter');
  await popupDialog.waitFor();
  await popupDialog.hover();
  const top = await scroll();
  await page.mouse.wheel(0, 400);
  await page.waitForTimeout(160);
  check('embedded modal scroll lock', await scroll(), top);
  check('homepage modal overflow', await overflow(), 'hidden');
  await page.keyboard.press('Escape');
  await popupDialog.waitFor({ state: 'hidden' });
  await frame.and(page.locator('[data-showcase-modal]')).waitFor({ state: 'detached' });
  check('homepage scroll restored', await overflow(), originalOverflow);
  for (const [example, height, padding] of [
    ['checkpoint/basic', 24, 10],
    ['bubble/reactions', 24, 10],
    ['bubble/popover', 24, 0],
    ['bubble/read-on-jan-5-2026-at-4-32-pm', 24, 0],
    ['context/basic', 28, 12],
    ['code-block/header', 24, 0],
    ['code-block/actions', 24, 0],
    ['code-block/floating-actions', 24, 0],
    ['item/dropdown', 32, 10]
  ]) {
    await page.goto(origin + '/previews/components/' + example + '.html');
    const buttons = page.locator('main button:not(.menu-item)');
    await buttons.first().waitFor({ state: 'attached' });
    for (const button of await buttons.all()) {
      const data = await button.evaluate((el) => {
        const rect = el.getBoundingClientRect(),
          style = getComputedStyle(el);
        return [rect.height, parseFloat(style.paddingInlineStart), parseFloat(style.borderTopLeftRadius), rect.width];
      });
      check(example + ' action height', data[0], height);
      check(example + ' action inset', data[1], padding);
      check(example + ' rounded action', data[2] >= height / 2, example !== 'item/dropdown');
      if (!padding) check(example + ' square action', data[3], height);
    }
    if (example === 'item/dropdown') {
      await buttons.first().press('ArrowDown');
      const menu = page.getByRole('menu');
      await menu.waitFor();
      await page.keyboard.press('Escape');
      await menu.waitFor({ state: 'hidden' });
      check(example + ' return focus', await buttons.first().evaluate((el) => el.matches(':focus')), true);
    }
  }
  await page.goto(origin + '/previews/components/pagination/reference.html');
  const pages = page.locator('.pagination');
  const step = pages.getByRole('button', { name: 'Go to next page' });
  check('pagination size', (await pages.locator('.page-link').first().boundingBox()).height, 32);
  check('pagination item gap', await pages.evaluate((el) => getComputedStyle(el).columnGap), '2px');
  for (const width of [320, 638, 1080]) {
    await page.setViewportSize({ width, height: 800 });
    for (const label of ['Previous', 'Next']) {
      const text = pages.getByText(label, { exact: true });
      check(label + ' text at ' + width, await text.isVisible(), width >= 576);
      const button = pages.getByRole('button', { name: 'Go to ' + label.toLowerCase() + ' page' });
      check(label + ' button width at ' + width, (await button.boundingBox()).width > 32, width >= 576);
    }
  }
  check('next page can be activated', await step.isEnabled(), true);
  if (await step.isEnabled()) {
    await step.press('Enter');
    check('pagination change', await pages.locator('[aria-current="page"]').textContent(), '3');
    check('pagination window', await pages.locator('[data-page]:visible').count(), 3);
    await step.press('Space');
    await step.press('Enter');
    check('last page boundary', await step.isDisabled(), true);
    check('focus at last page', await pages.locator('[aria-current="page"]:focus').count(), 1);
    check(
      'visible current page focus',
      await pages.locator('[aria-current="page"]').evaluate((el) => {
        const style = getComputedStyle(el);
        return el.matches(':focus-visible') && style.boxShadow.includes('3px');
      }),
      true
    );
    const back = pages.getByRole('button', { name: 'Go to previous page' });
    await back.press('Enter');
    await back.press('Enter');
    await pages.getByRole('button', { name: 'Go to previous page' }).press('Space');
    check('pagination backward', await pages.locator('[aria-current="page"]').textContent(), '2');
    await pages.getByRole('button', { name: '1', exact: true }).click();
    check('first page boundary', await pages.getByRole('button', { name: 'Go to previous page' }).isDisabled(), true);
  }
  // The account card is in the fourth-column layout.
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.goto(origin + '/showcase/?embed=1');
  for (const [card, n] of [
    ['.sc-access', 2],
    ['.sc-payments', 4]
  ]) {
    const links = page.locator(card).getByRole('link');
    check(card + ' example links', await links.count(), n);
    for (const link of await links.all()) {
      const url = new URL(await link.getAttribute('href'), origin);
      check('destination ' + url.pathname, existsSync(path.join(dist, url.pathname, 'index.html')), true);
      await link.focus();
      check('link keyboard focus', await link.evaluate((el) => el === document.activeElement), true);
    }
  }
  await page.keyboard.press('Tab');
  for (const selector of ['.sc-danger', '.sc-list-item:last-child']) {
    const link = page.locator(selector);
    await link.focus();
    const unobscured = await link.evaluate((el) => {
      const box = el.getBoundingClientRect();
      const fade = document.querySelector('.showcase-fade');
      return (
        el.matches(':focus-visible') &&
        (box.bottom <= fade.getBoundingClientRect().top || getComputedStyle(fade).opacity === '0')
      );
    });
    check('focus clear of bottom fade ' + selector, unobscured, true);
  }
  // A menu can fit inside the iframe but extend outside its visible area.
  await page.setViewportSize({ width: 2048, height: 980 });
  await page.goto(origin + '/');
  const homeFrame = page.locator('[data-preview-id=home-showcase]');
  await homeFrame.scrollIntoViewIfNeeded();
  const ctx = homeFrame.contentFrame();
  for (const [name, edge] of [
    ['Account options', 'bottom'],
    ['Open quick actions', 'top']
  ]) {
    const opener = ctx.getByRole('button', { name });
    await opener.waitFor();
    await opener.evaluate((el, edge) => {
      const iframe = window.frameElement,
        pane = iframe.closest('.main-frame');
      const rect = el.getBoundingClientRect(),
        host = pane.getBoundingClientRect();
      const target = edge === 'bottom' ? host.bottom - 80 : host.top + 45;
      pane.scrollBy({ top: iframe.getBoundingClientRect().top + rect.top - target, behavior: 'instant' });
    }, edge);
    await opener.click();
    const menu = ctx.getByRole('menu', { name });
    await menu.waitFor();
    await menu.evaluate((el) => Promise.allSettled(el.getAnimations().map((a) => a.finished)));
    await page.waitForTimeout(120);
    const bounds = await menu.boundingBox();
    const host = await page.locator('.main-frame').boundingBox();
    check(
      name + ' visible within scrolling page',
      bounds.y >= host.y - 1 && bounds.y + bounds.height <= host.y + host.height + 1,
      true
    );
    await page.keyboard.press('Escape');
    await menu.waitFor({ state: 'hidden' });
  }
  const currency = ctx.locator('.sc-currency .strapcn-select-trigger');
  await currency.evaluate((el) => {
    const frame = window.frameElement;
    const pane = frame.closest('.main-frame');
    const top = frame.getBoundingClientRect().top + el.getBoundingClientRect().top;
    pane.scrollBy({ top: top - pane.getBoundingClientRect().bottom + 42, behavior: 'instant' });
  });
  await currency.press('ArrowDown');
  const choices = ctx.getByRole('listbox');
  await choices.waitFor();
  await page.keyboard.press('End');
  await page.waitForTimeout(80);
  const optionBox = await choices.getByRole('option').last().boundingBox();
  check('last currency option stays in view', optionBox.y + optionBox.height <= 980, true);
  await page.keyboard.press('Escape');
  await choices.waitFor({ state: 'hidden' });
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.goto(origin + '/previews/blocks/sidebar-13.html');
  const settingsClose = page.getByRole('button', { name: 'Close', exact: true });
  await settingsClose.waitFor();
  const glyph = settingsClose.locator('svg');
  check('settings close vector', await glyph.count(), 1);
  if (await glyph.count()) {
    const box = await glyph.boundingBox();
    const panel = await page.locator('[data-settings-dialog]').boundingBox();
    check('settings close glyph size', box.width, 16);
    check('settings close top', Math.round(box.y - panel.y), 17);
    check('settings close end', Math.round(panel.x + panel.width - box.x - box.width), 17);
  }
  await settingsClose.press('Enter');
  await settingsClose.waitFor({ state: 'hidden' });
  await page.getByRole('button', { name: 'Open Dialog' }).press('Space');
  await settingsClose.waitFor();
  await page.keyboard.press('Escape');
  await settingsClose.waitFor({ state: 'hidden' });
  await page.goto(origin + '/previews/components/otp-input/form.html');
  const verifyCard = page.locator('#form-otp-input');
  check('verification card height', Math.round((await verifyCard.boundingBox()).height), 316);
  const help = verifyCard.locator('[popovertarget]');
  check('recovery and delivery options', await help.count(), 2);
  for (const action of await help.all()) {
    await action.press('Enter');
    const note = page.locator('#' + (await action.getAttribute('popovertarget')));
    await note.waitFor();
    await page.keyboard.press('Escape');
    await note.waitFor({ state: 'hidden' });
    check('help focus returns', await action.evaluate((el) => el.matches(':focus')), true);
  }

  await page.setViewportSize({ width: 1900, height: 960 });
  await page.goto(origin + '/showcase/?embed=1');
  for (const mode of ['light', 'dark']) {
    await page.evaluate((mode) => document.documentElement.setAttribute('data-bs-theme', mode), mode);
    for (const name of ['Open quick actions', 'Account options']) {
      const trigger = page.getByRole('button', { name });
      await trigger.press('Enter');
      const focused = page.getByRole('menu', { name }).locator('.menu-item:focus-visible');
      await checkMenuContrast(focused, name + ' ' + mode);
      await page.keyboard.press('Escape');
    }
  }

  await page.goto(origin + '/previews/components/menu/destructive.html');
  for (const mode of ['light', 'dark']) {
    await page.evaluate((mode) => document.documentElement.setAttribute('data-bs-theme', mode), mode);
    await page.getByRole('button', { name: 'Actions' }).press('Enter');
    await page.locator('.menu-item:focus-visible').waitFor();
    for (let step = 0; step < 3; step++) await page.keyboard.press('ArrowDown');
    await checkMenuContrast(page.locator('.menu-item.danger:focus-visible'), 'Delete ' + mode);
    await page.keyboard.press('Escape');
  }

  // Copy these examples onto one consumer page, in both inclusion orders.
  const samples = [
    'dialog/basic',
    'dialog/custom-close-button',
    'dialog/rtl',
    'sheet/basic',
    'sheet/rtl',
    'drawer/basic',
    'drawer/rtl',
    'drawer/responsive-dialog',
    'pagination/reference',
    'otp-input/form'
  ].map((key) => {
    const [name, id] = key.split('/');
    return JSON.parse(readFileSync('apps/docs/src/data/items/components/' + name + '.json', 'utf8')).find(
      (example) => example.id === id
    );
  });
  const catalog = JSON.parse(readFileSync('apps/docs/src/data/catalog.json', 'utf8'));
  const bundle = '/cdn/' + catalog.version + '/' + catalog.editions.full.stem + '.min';
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const html = samples.map((sample) => sample.html).join('');
  const css = samples.map((sample) => sample.css || '').join('\n');
  await page.route(origin + '/consumer.html', (route) =>
    route.fulfill({ contentType: 'text/html', body: '<!doctype html><html lang="en"></html>' })
  );
  for (const order of [samples, [...samples].reverse()]) {
    await page.goto(origin + '/consumer.html');
    const scripts = order.map((sample) => '<script>' + sample.js + '</script>').join('');
    await page.setContent(
      '<!doctype html><html lang="en"><head><link rel="stylesheet" href="' +
        bundle +
        '.css"><style>' +
        css +
        '</style></head><body class="strapcn">' +
        html +
        '<script src="' +
        bundle +
        '.js"></script>' +
        scripts +
        '</body></html>'
    );
    check('copied scripts execute without errors: ' + errors.join(', '), errors.length, 0);
    for (const id of ['goal-drawer', 'rtl-drawer']) {
      const updated = await page.locator('#' + id).evaluate((el) => {
        el.querySelector('[data-step="10"]').click();
        return el.querySelector('output').value;
      });
      check(id + ' independent state', updated, '360');
    }
    for (const id of ['collection-dialog', 'custom-close-dialog', 'profile-sheet', 'responsive-editor']) {
      const panel = page.locator('#' + id);
      await page
        .locator('[data-bs-target="#' + id + '"]')
        .first()
        .click();
      await panel.waitFor();
      const input = panel.locator('input[autofocus]');
      await input.and(page.locator(':focus')).waitFor({ state: 'attached' });
      if (id !== 'responsive-editor') {
        check(id + ' initial caret', await input.evaluate((e) => e.selectionStart === e.value.length), true);
        await input.press('ControlOrMeta+a');
      }
      if (await input.evaluate((el) => el.readOnly)) {
        check(
          id + ' read-only selection',
          await input.evaluate((el) => el.selectionEnd - el.selectionStart === el.value.length),
          true
        );
      } else {
        await page.keyboard.type('x');
        check('copied field selected ' + id, await input.inputValue(), 'x');
      }
      await page.keyboard.press('Escape');
      await panel.waitFor({ state: 'hidden' });
    }
  }
  const otp = samples.at(-1);
  await page.goto(origin + '/consumer.html');
  await page.setContent(otp.html);
  const rawForm = page.locator('#form-otp-input');
  check('HTML-only verification disables submission', await rawForm.locator('[type=submit]').isDisabled(), true);
  check('HTML-only verification avoids GET', await rawForm.evaluate((form) => form.method !== 'get'), true);
  assert.deepEqual(failures, []);
  console.log('Dialog, sheet, drawer, wide showcase and designer geometry and interactions passed.');
} finally {
  await browser.close();
}
