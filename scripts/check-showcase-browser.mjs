import { catalog, cdn, routeCdn } from './route-cdn.mjs';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { templates, websites } from '../apps/docs/build/templates.mjs';
import { pageTitle, site } from '../apps/docs/src/site.mjs';

async function checkLaunchDashboard(page, origin) {
  await page.goto(origin + '/guide/introduction/#one-file-dashboard');
  await page.locator('#one-file-dashboard').waitFor();
  assert.equal(await page.locator('#bootstrap-websites').count(), 1);
  const card = page.getByRole('group', { name: 'AI prompt' });
  assert.equal(await card.locator('pre, code').count(), 0);
  const input = card.getByRole('textbox', { name: 'AI prompt' });
  const original = await input.inputValue();
  assert.match(original, /\n\nUse .*https:\/\/strapcn\.com\/llms\.txt/);
  await page.evaluate(() => {
    navigator.clipboard.writeText = async (text) => {
      window.copiedPrompt = text;
    };
  });
  await card.getByRole('button', { name: 'Edit' }).click();
  assert.ok(await input.evaluate((el) => el === document.activeElement));
  const edited = original + '\nAdd a due date to each task.';
  await input.fill(edited);
  const copy = card.getByRole('button', { name: 'Copy prompt' });
  await copy.press('Enter');
  await card.getByRole('button', { name: 'Copied' }).waitFor();
  assert.equal(await page.evaluate(() => window.copiedPrompt), edited);
  await input.fill('  ');
  assert.ok(await copy.isDisabled());
  await card.getByRole('button', { name: 'Reset' }).click();
  assert.equal(await input.inputValue(), original);
  assert.ok(await copy.isEnabled());
  const download = page.locator('main a[download="launch-dashboard.html"]');
  assert.equal(await download.getAttribute('href'), '/previews/launch-dashboard.html');
  await page.getByRole('link', { name: 'Try the launch dashboard' }).click();
  await page.waitForURL(origin + '/previews/launch-dashboard.html');
  assert.equal(await page.locator('link[rel="stylesheet"]').getAttribute('href'), cdn + 'strapcn.components.min.css');
  assert.equal(await page.locator('script[src]').getAttribute('src'), cdn + 'strapcn.components.min.js');
  await page.getByRole('button', { name: 'Add task' }).click();
  await page.getByLabel('Task name').fill('Test the download');
  await page.getByRole('button', { name: 'Add to checklist' }).click();
  await page.getByRole('checkbox', { name: 'Test the download' }).check();
  await page.getByLabel('Launch notes').fill('Check both phone and desktop');
  await page.reload();
  assert.ok(await page.getByRole('checkbox', { name: 'Test the download' }).isChecked());
  assert.equal(await page.getByRole('progressbar').getAttribute('aria-valuenow'), '50');
  assert.equal(await page.getByLabel('Launch notes').inputValue(), 'Check both phone and desktop');
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
}

async function checkHomeTemplates(page) {
  const gallery = page.locator('#website-template');
  const choices = gallery.getByRole('radio');
  const link = (name) => gallery.getByRole('link', { name, exact: true }).getAttribute('href');
  assert.equal(await link('All templates'), '/guide/templates/');
  assert.equal(await choices.count(), websites.length);
  const previous = gallery.getByRole('button', { name: 'Previous website' });
  const next = gallery.getByRole('button', { name: 'Next website' });
  await previous.click();
  assert.ok(await choices.last().isChecked());
  await next.click();

  for (const [index, website] of websites.entries()) {
    const { name, niche, source, docs, archive, blogIndex, pages } = website;
    const choice = choices.nth(index);
    assert.ok(await choice.isChecked(), name);
    assert.ok(
      await choice.evaluate((input) => {
        const row = input.closest('[role="radiogroup"]').getBoundingClientRect();
        const thumb = input.getBoundingClientRect();
        return thumb.left >= row.left && thumb.right <= row.right;
      }),
      name + ' is fully in view'
    );
    assert.ok((await gallery.locator('.website-meta:visible').innerText()).includes(niche));
    assert.ok((await gallery.locator('.website-meta:visible').innerText()).includes(pages + ' pages'));
    assert.equal(await link('Open demo'), '/preview' + source);
    assert.equal(await link('Open the ' + name + ' website demo'), '/preview' + source);
    assert.equal(await link('Guide'), docs);
    assert.equal(await link('Blog'), `/preview${source}${blogIndex}/`);
    assert.equal(await link('Download ZIP'), '/downloads/' + archive);
    assert.equal(await link('View source'), site.repository + '/tree/main/examples' + source.slice(0, -1));
    await choice.press('ArrowRight');
  }
  assert.ok(await choices.first().isChecked());
}

export async function verifyShowcaseBrowser(origin) {
  const channel = process.env.STRAPCN_BROWSER_CHANNEL;
  const browser = await chromium.launch(channel ? { channel } : {});
  try {
    const page = await browser.newPage({ viewport: { width: 2048, height: 960 }, reducedMotion: 'reduce' });
    page.setDefaultTimeout(6000);
    await page.route('**/*', (route) =>
      new URL(route.request().url()).origin === origin ? route.continue() : route.abort()
    );
    await routeCdn(page);
    await page.goto(origin + '/');
    assert.equal(await page.title(), pageTitle());
    assert.equal(await page.locator('iframe[src*="showcase"]').count(), 0);
    const hero = page.locator('.home-hero');
    const preview = hero.locator('.hero-screen img');
    await preview.evaluate((el) => el.decode());
    assert.equal((await hero.locator('h1').innerText()).replace(/\s+/g, ' '), 'Strapcn UI for Bootstrap 6.');
    const pitch = (await hero.locator('p').innerText()).replace(/\s+/g, ' ');
    assert.match(pitch, /dashboard in one HTML file/);
    assert.match(pitch, /\d+ components, \d+ blocks and \d+ templates\. Two CDN links\. No build step\./);
    assert.equal(await hero.locator('a[href="/components/"]').innerText(), catalog.components.length + ' components');
    assert.equal(await hero.locator('a[href="/blocks/"]').innerText(), catalog.blocks.length + ' blocks');
    assert.equal(
      await hero.getByRole('link', { name: 'AI agent' }).getAttribute('href'),
      '/guide/introduction/#one-file-dashboard'
    );
    assert.equal(await hero.locator('a[href="/guide/templates/"]').innerText(), templates.length + ' templates');
    assert.equal(await hero.evaluate((el) => el.getAnimations({ subtree: true }).length), 0);
    assert.equal(await page.locator('.home-section > .home-container').count(), 5);
    assert.deepEqual(
      await page
        .locator('.home-page > section')
        .evaluateAll((sections) => sections.map((s) => s.getAttribute('aria-labelledby'))),
      ['website-title', 'home-install-title', 'home-library-title', 'home-faq-title', 'contribute-title']
    );
    assert.equal(await page.locator('.home-page .theme-preview, .home-page a[href="/theme-designer/"]').count(), 0);
    const install = page.locator('#installation .install-preview');
    assert.deepEqual(
      await page.locator('#installation .home-actions a').evaluateAll((links) => links.map((a) => a.pathname)),
      ['/guide/installation/', '/guide/cdn/']
    );
    // Use the longest pair of CDN tags when checking the available space.
    await install.getByRole('radio', { name: 'Full' }).press('ArrowRight');
    assert.ok(await install.getByRole('radio', { name: 'Components' }).isChecked());
    const contribute = page.locator('main .home-contribute');
    assert.equal(await contribute.count(), 1);
    assert.equal(await page.locator('.docs-footer section').count(), 0);
    assert.equal(await hero.locator('.hero-actions a').first().getAttribute('href'), site.repository);
    for (const [name, path] of [
      ['Star on GitHub', ''],
      ['Open an issue', '/issues/new'],
      ['Open a pull request', '/compare']
    ]) {
      const link = contribute.getByRole('link', { name, exact: true });
      assert.equal(await link.getAttribute('href'), site.repository + path);
    }
    const shadow = (el) => getComputedStyle(el).boxShadow;
    assert.equal(await page.locator('.docs-topbar-brand img').evaluate(shadow), 'none');
    const result = hero.locator('.brand-keys .result');
    assert.notEqual(await result.evaluate(shadow), 'none');
    assert.equal(
      await result.evaluate((el) => getComputedStyle(el).backgroundImage),
      await hero.locator('.brand-keys .shadcn').evaluate((el) => getComputedStyle(el).backgroundImage)
    );
    for (const width of [2560, 2048, 1920, 1440, 1280, 1024, 961, 960, 850, 768, 561, 560, 390, 360, 320]) {
      await page.setViewportSize({ width, height: 844 });
      const layout = await hero.evaluate(async (root) => {
        await document.fonts.ready;
        const frame = root.closest('.main-frame');
        const heading = root.querySelector('h1');
        const screen = root.querySelector('.hero-screen').getBoundingClientRect();
        const hero = root.getBoundingClientRect();
        const brand = document.querySelector('.docs-topbar-brand').getBoundingClientRect();
        const actions = document.querySelector('.docs-topbar-actions').getBoundingClientRect();
        const sections = frame.querySelectorAll('.home-container, .docs-footer-inner');
        const setup = frame.querySelector('#installation');
        const panel = setup.querySelector('.install-preview').getBoundingClientRect();
        const code = setup.querySelector('.edition:has(:checked) pre');
        const style = getComputedStyle(code);
        const height = code.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
        return {
          fullWidth: Math.abs(panel.width - hero.width) <= 1,
          ordered:
            setup.querySelector('.home-label').getBoundingClientRect().bottom <= panel.top &&
            setup.querySelector('.home-actions').getBoundingClientRect().top >= panel.bottom,
          codeLines: Math.round(height / parseFloat(style.lineHeight)),
          codeFits: code.scrollWidth <= code.clientWidth + 1,
          scrollable: style.overflowX === 'auto',
          centerOffset: Math.abs(hero.left + hero.right - frame.clientWidth),
          headerOffset: Math.max(Math.abs(brand.left - hero.left), Math.abs(actions.right - hero.right)),
          misaligned: [...sections]
            .filter((section) => {
              const box = section.getBoundingClientRect();
              return Math.abs(box.left - hero.left) > 1 || Math.abs(box.right - hero.right) > 1;
            })
            .map((section) => section.parentElement.className),
          lines: Math.round(heading.clientHeight / parseFloat(getComputedStyle(heading).lineHeight)),
          previewVisible: screen.top < innerHeight && screen.right <= frame.clientWidth,
          overflow: [
            frame,
            ...frame.querySelectorAll(
              '.hero-copy,.hero-links,.hero-bar,.home-actions,.library-links,.install-preview,.snippet,.footer-directory,.footer-group,.footer-meta'
            )
          ]
            .filter((el) => el.scrollWidth > el.clientWidth + 1)
            .map((el) => el.className)
        };
      });
      assert.equal(layout.lines, 2, width + ' keeps the hero heading on two lines');
      assert.ok(layout.centerOffset <= 1, width + ' centers the homepage');
      if (width > 960) assert.ok(layout.headerOffset <= 1, width + ' aligns the header with the hero');
      assert.deepEqual(layout.misaligned, [], width + ' aligns the sections and footer with the hero');
      assert.deepEqual(layout.overflow, [], width + ' keeps homepage controls within their columns');
      assert.ok(layout.fullWidth && layout.ordered, width + ' puts the full-width code between the label and actions');
      assert.equal(layout.codeLines, 5, width + ' keeps each CDN tag on one line');
      if (width > 960) assert.ok(layout.codeFits, width + ' fits both tags without scrolling');
      if (!layout.codeFits) assert.ok(layout.scrollable, width + ' can scroll the code horizontally');
      assert.ok(layout.previewVisible, width + ' keeps the admin preview in the first screen');
    }
    await checkHomeTemplates(page);
    const pageColors = () =>
      page
        .locator('.docs-version summary, .home-hero h1 span, .hero-ribbons, .contribute-art, .footer-version small')
        .evaluateAll((els) => els.map((el) => getComputedStyle(el).color));
    const initialColors = await pageColors();
    assert.deepEqual(initialColors, Array(5).fill('rgb(24, 24, 27)'));
    assert.match(await preview.getAttribute('src'), /graphite-light/);
    await hero.getByRole('radio', { name: 'Graphite' }).press('ArrowRight');
    assert.match(await preview.getAttribute('src'), /iris-light/);
    await hero.getByRole('radio', { name: 'Iris' }).press('ArrowRight');
    assert.deepEqual(await pageColors(), initialColors);
    await hero.getByRole('button', { name: 'Dark preview' }).click();
    await preview.evaluate((el) => el.decode());
    assert.match(await preview.getAttribute('src'), /tide-dark/);
    assert.equal(await page.locator('html').getAttribute('data-theme'), 'light');
    assert.deepEqual(await pageColors(), initialColors);

    // Test the copy action without touching the system clipboard.
    await page.evaluate(() => {
      navigator.clipboard.writeText = async (text) => {
        window.copiedSnippet = text;
      };
    });
    for (const [name, stem] of [
      ['Full', 'strapcn'],
      ['Components', 'strapcn.components'],
      ['Lite', 'strapcn.lite']
    ]) {
      await install.getByText(name, { exact: true }).click();
      const snippet = await install.locator('code:visible').textContent();
      assert.equal(
        snippet,
        `<!-- Strapcn ${name} CSS -->\n<link rel="stylesheet" href="${cdn}${stem}.min.css" />\n\n` +
          `<!-- Strapcn ${name} JavaScript -->\n<script defer src="${cdn}${stem}.min.js"></script>`,
        name
      );
      await install.getByRole('button', { name: 'Copy', exact: true }).click();
      await install.getByRole('button', { name: 'Copied', exact: true }).waitFor();
      assert.equal(await page.evaluate(() => window.copiedSnippet), snippet.trim());
    }
    const questions = page.locator('.home-questions');
    await questions.locator('summary').nth(1).press('Enter');
    assert.equal(await questions.locator('details[open]').count(), 1);
    assert.ok(await questions.locator('details').nth(1).locator('p').isVisible());
    await checkLaunchDashboard(page, origin);

    for (const width of [2560, 2048, 1900, 1440, 1400, 1280, 1024, 768]) {
      await page.setViewportSize({ width, height: 960 });
      await page.goto(origin + '/showcase/?embed=1');
      const grid = page.locator('.showcase-grid');
      await grid.waitFor();
      await page.evaluate(() => document.fonts.ready);
      const measurement = await grid.evaluate((el) => {
        const cards = [...el.querySelectorAll('.sc-card')]
          .map((card) => card.getBoundingClientRect())
          .filter((card) => card.width && card.height);
        return {
          left: Math.min(...cards.map((card) => card.left)),
          right: document.documentElement.clientWidth - Math.max(...cards.map((card) => card.right)),
          count: cards.length
        };
      });
      assert.ok(measurement.left >= 0 && measurement.right >= 0, width + ' keeps both grid edges visible');
      assert.ok(Math.abs(measurement.left - measurement.right) <= 1, width + ' centers the cards');
      const expected = width >= 1900 ? 19 : width >= 1400 ? 15 : width >= 1024 ? 12 : 9;
      assert.equal(measurement.count, expected, width + ' displays the intended responsive columns');
      const buttonRows = await grid.locator('.sc-btn-row').evaluate((row) => {
        return new Set([...row.children].map((el) => el.getBoundingClientRect().top)).size;
      });
      assert.equal(buttonRows, 1, width + ' keeps the control buttons on one row after fonts load');
      const navigation = await grid.locator('[data-nav-group]').evaluateAll((items) =>
        items
          .map((el) => {
            const box = el.getBoundingClientRect();
            return { group: el.dataset.navGroup, top: box.top, left: box.left };
          })
          .sort((a, b) => a.top - b.top || a.left - b.left)
          .map((item) => item.group)
      );
      if (width >= 1440) assert.deepEqual(navigation, ['planning', 'support', 'overview', 'account']);
      if (width <= 1024) assert.deepEqual(navigation, ['overview', 'planning', 'support', 'account']);
      if (width === 1024) {
        const layout = await grid
          .locator('.sc-control-grid')
          .first()
          .evaluate((row) => {
            const checkbox = row.querySelector('.check').getBoundingClientRect();
            const toggle = row.querySelector('.switch').getBoundingClientRect();
            return {
              difference: Math.abs(checkbox.top + checkbox.height / 2 - toggle.top - toggle.height / 2),
              height: toggle.height
            };
          });
        assert.ok(layout.difference <= 1, 'The checkbox and switch fit on the same row at 1024px');
        assert.equal(layout.height, 20);
      }
    }

    await page.setViewportSize({ width: 1440, height: 960 });
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto(origin + '/showcase/');
    await verifyShowcaseCardInteractions(page);

    await page.evaluate(() => localStorage.setItem('starlight-theme', 'dark'));
    await page.reload({ waitUntil: 'domcontentloaded' });
    const card = page.locator('.sc-controls');
    await card.waitFor({ state: 'visible' });
    const dark = await card.evaluate((el) => ({
      stage: getComputedStyle(el.closest('.showcase-stage')).backgroundColor,
      card: getComputedStyle(el).backgroundColor,
      primary: getComputedStyle(el.querySelector('.sc-btn-dark')).backgroundColor,
      theme: document.documentElement.dataset.bsTheme
    }));
    assert.equal(dark.theme, 'dark');
    const red = (color) => Number(color.match(/\d+/)[0]);
    assert.ok(red(dark.card) > red(dark.stage), 'Dark cards are visible above the canvas');
    assert.ok(red(dark.primary) > red(dark.card) + 100, 'Dark primary controls have a visible fill');
    const touch = await browser.newPage({ viewport: { width: 1024, height: 768 }, hasTouch: true });
    touch.setDefaultTimeout(6000);
    await touch.route('**/*', (route) =>
      new URL(route.request().url()).origin === origin ? route.continue() : route.abort()
    );
    await routeCdn(touch);
    await touch.goto(origin + '/showcase/', { waitUntil: 'domcontentloaded' });
    await touch.getByRole('button', { name: 'Alert Dialog', exact: true }).tap();
    const touchDialog = touch.getByRole('alertdialog');
    await touchDialog.getByRole('button', { name: "Don't allow", exact: true }).tap();
    await touchDialog.waitFor({ state: 'hidden' });
    console.log(
      'Homepage admin themes, standalone showcase geometry, keyboard interactions and dark card surfaces passed in Chromium.'
    );
  } finally {
    await browser.close();
  }
}

export async function verifyShowcaseCardInteractions(scope) {
  const controls = scope.getByRole('article', { name: 'Controls' });
  const first = controls.getByRole('radio', { name: 'First option' });
  const second = controls.getByRole('radio', { name: 'Second option' });
  assert.equal(await first.isChecked(), true);
  await first.press('ArrowRight');
  assert.equal(await second.isChecked(), true);
  assert.equal(await first.isChecked(), false);
  await second.press('ArrowLeft');
  assert.equal(await first.isChecked(), true);

  for (const choice of [
    controls.getByRole('checkbox', { name: 'Example checkbox' }),
    controls.getByRole('switch', { name: 'Example switch' })
  ]) {
    assert.equal(await choice.isChecked(), true);
    await choice.press('Space');
    assert.equal(await choice.isChecked(), false);
    await choice.press('Space');
    assert.equal(await choice.isChecked(), true);
  }

  const alert = controls.getByRole('button', { name: 'Alert Dialog', exact: true });
  const modal = scope.getByRole('alertdialog');
  for (const dismiss of ['Escape', 'Allow']) {
    await alert.press('Enter');
    await modal.waitFor({ state: 'visible' });
    const cancel = modal.getByRole('button', { name: "Don't allow", exact: true });
    assert.equal(await modal.evaluate((el) => el.matches(':modal')), true);
    assert.equal(await cancel.evaluate((el) => el === document.activeElement), true);
    const allow = modal.getByRole('button', { name: 'Allow', exact: true });
    assert.ok(
      await modal.evaluate((el) => {
        const box = el.getBoundingClientRect();
        return box.top >= 0 && box.bottom <= innerHeight;
      }),
      'The modal fits in the viewport'
    );
    await cancel.press('Shift+Tab');
    await allow.and(scope.locator(':focus')).waitFor({ state: 'attached' });
    await allow.press('Tab');
    await cancel.and(scope.locator(':focus')).waitFor({ state: 'attached' });
    if (dismiss === 'Escape') await cancel.press('Escape');
    else await modal.getByRole('button', { name: 'Allow', exact: true }).click();
    await modal.waitFor({ state: 'hidden' });
    await alert.and(scope.locator(':focus')).waitFor({ state: 'attached' });
  }

  for (const [name, firstItem, secondItem] of [
    ['Open quick actions', 'Mute Conversation', 'Mark as Read'],
    ['Account options', 'Profile', 'Statements']
  ]) {
    const trigger = scope.getByRole('button', { name, exact: true });
    await trigger.press('ArrowDown');
    const menu = scope.getByRole('menu', { name, exact: true });
    await menu.waitFor({ state: 'visible' });
    const item = menu.getByRole('menuitem', { name: firstItem, exact: true });
    assert.equal(await item.evaluate((el) => el === document.activeElement), true);
    await item.press('ArrowDown');
    const next = menu.getByRole('menuitem', { name: secondItem, exact: true });
    assert.equal(await next.evaluate((el) => el === document.activeElement), true);
    await next.press('Escape');
    await menu.waitFor({ state: 'hidden' });
    await trigger.and(scope.locator(':focus')).waitFor({ state: 'attached' });
  }

  const currency = scope.getByRole('combobox', { name: /Preferred Currency/ });
  await currency.press('Enter');
  const options = scope.getByRole('listbox');
  await options.waitFor({ state: 'visible' });
  assert.equal(
    await options.getByRole('option', { name: /United States Dollar/ }).getAttribute('aria-selected'),
    'true'
  );
  await options.getByRole('option', { name: /Euro/ }).click();
  await options.waitFor({ state: 'hidden' });
  assert.equal(await scope.locator('select#sc-currency').inputValue(), 'eur');
  assert.equal(await currency.evaluate((el) => el === document.activeElement), true);
  await currency.press('Enter');
  await options.waitFor({ state: 'visible' });
  await currency.press('Escape');
  await options.waitFor({ state: 'hidden' });
  assert.equal(await scope.locator('select#sc-currency').inputValue(), 'eur');

  const thresholds = [
    ['Retirement savings', 65, 100],
    ['Real estate savings', 32, 100],
    ['Minimum Payout Amount', 2500, 10000]
  ];
  for (const [name, value, max] of thresholds) {
    const progress = scope.getByRole('progressbar', { name });
    assert.deepEqual(await progress.evaluate((el) => [el.value, el.max, el.tabIndex]), [value, max, -1]);
  }

  const plot = scope.getByRole('img', { name: 'Contribution activity from December to April' });
  const columns = await plot.locator('.sc-chart-column').evaluateAll((elements) => {
    const mid = (el) => {
      const box = el.getBoundingClientRect();
      return box.left + box.width / 2;
    };
    return elements.map((el) => Math.abs(mid(el.firstElementChild) - mid(el.lastElementChild)));
  });
  assert.equal(columns.length, 5);
  assert.ok(
    columns.every((offset) => offset <= 1),
    'Each month label centers under its bar'
  );
}
