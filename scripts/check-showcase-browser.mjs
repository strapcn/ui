import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pageTitle, site } from '../apps/docs/src/site.mjs';

const frameSelector = 'iframe[data-preview-id="home-showcase"]';

export async function verifyShowcaseBrowser(origin) {
  const channel = process.env.STRAPCN_BROWSER_CHANNEL;
  const browser = await chromium.launch(channel ? { channel } : {});
  try {
    const page = await browser.newPage({ viewport: { width: 2048, height: 960 }, reducedMotion: 'reduce' });
    page.setDefaultTimeout(6000);
    await page.route('**/*', (route) =>
      new URL(route.request().url()).origin === origin ? route.continue() : route.abort()
    );
    for (const width of [2560, 2048, 1900, 1440, 1400, 1280, 1024, 768, 390, 320]) {
      await page.setViewportSize({ width, height: 960 });
      await page.goto(origin + '/', { waitUntil: 'domcontentloaded' });
      const merge = await page.locator('.home-hero .brand-merge-stage').evaluate((graphic) => {
        const heading = graphic.parentElement.querySelector('h1#_top');
        const description = graphic.parentElement.querySelector('.tagline');
        const bounds = graphic.getBoundingClientRect();
        const titleBounds = heading.getBoundingClientRect();
        const descriptionBounds = description.getBoundingClientRect();
        return {
          betweenTitleAndDescription: titleBounds.bottom <= bounds.top && bounds.bottom <= descriptionBounds.top,
          heading: heading.textContent.trim(),
          title: document.title,
          left: bounds.left,
          right: bounds.right,
          centerOffset: Math.abs((bounds.left + bounds.right - titleBounds.left - titleBounds.right) / 2),
          limits: document.documentElement.clientWidth,
          motion: graphic.getAnimations({ subtree: true }).length
        };
      });
      assert.ok(merge.betweenTitleAndDescription, width + ' places the animation just below the heading');
      assert.equal(merge.heading, site.tagline);
      assert.equal(merge.title, pageTitle());
      assert.ok(merge.left >= 0 && merge.right <= merge.limits, width + ' fits the brand graphic');
      assert.ok(merge.centerOffset <= 1, width + ' centers the brand graphic under the heading');
      assert.equal(merge.motion, 0, 'Reduced motion shows the static graphic');

      const frame = page.locator(frameSelector);
      if (width < 768) {
        assert.equal(await frame.isVisible(), false, width + ' uses the compact homepage');
        continue;
      }
      await frame.scrollIntoViewIfNeeded();
      const grid = frame.contentFrame().locator('.showcase-grid');
      await grid.waitFor({ state: 'visible' });
      // A lazy frame can expose its markup before the responsive stylesheet has loaded.
      await grid.evaluate(async () => {
        if (document.readyState !== 'complete') {
          await new Promise((resolve) => window.addEventListener('load', resolve, { once: true }));
        }
        await document.fonts.ready;
      });
      const measurement = await frame.evaluate((iframe) => {
        const section = iframe.closest('.home-showcase').getBoundingClientRect();
        const embed = iframe.getBoundingClientRect();
        const framePage = iframe.contentDocument;
        const cards = [...framePage.querySelectorAll('.sc-card')]
          .map((card) => card.getBoundingClientRect())
          .filter((card) => card.width && card.height);
        return {
          available: document.querySelector('.main-frame').clientWidth,
          section: section.width,
          iframe: embed.width,
          inset: [embed.left - section.left, section.right - embed.right],
          left: Math.min(...cards.map((card) => card.left)),
          right: embed.width - Math.max(...cards.map((card) => card.right)),
          topInset: Math.min(...cards.map((card) => card.top)),
          count: cards.length
        };
      });
      assert.ok(Math.abs(measurement.available - measurement.section) <= 1, width + ' uses the full main frame');
      assert.ok(
        measurement.inset.every((size) => Math.abs(size) <= 1),
        width + ' iframe fits its showcase section'
      );
      assert.ok(measurement.left >= 0 && measurement.right >= 0, width + ' keeps both grid edges visible');
      assert.ok(Math.abs(measurement.left - measurement.right) <= 1, width + ' centers the cards');
      assert.ok(measurement.topInset >= 1, width + ' leaves room for the top row outlines');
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
    await page.goto(origin + '/', { waitUntil: 'domcontentloaded' });
    assert.equal(await page.locator('.brand-merge-stage button').count(), 0);
    await page.waitForFunction(() => document.querySelector('.signal--bootstrap')?.getAnimations().length > 0);
    const flow = await page.locator('.brand-merge').evaluate((graphic) => {
      const animations = graphic.getAnimations({ subtree: true });
      const signals = [...graphic.querySelectorAll('.signal')];
      const timing = signals[0].getAnimations()[0].effect.getTiming();
      const visibleAt = (time) => {
        for (const animation of animations) {
          animation.pause();
          animation.currentTime = time;
        }
        return signals.map((signal) => Number(getComputedStyle(signal).opacity) > 0.5);
      };
      return {
        loops: timing.iterations === Infinity,
        phases: [visibleAt(800), visibleAt(1750), visibleAt(2900), visibleAt(timing.duration + 800)]
      };
    });
    assert.ok(flow.loops, 'The hero animation repeats');
    assert.deepEqual(
      flow.phases,
      [
        [true, true, false],
        [false, false, true],
        [false, false, false],
        [true, true, false]
      ],
      'Both signals reach StrapCN, settle, and start the next pass'
    );
    const frame = page.locator(frameSelector);
    await frame.scrollIntoViewIfNeeded();
    await verifyShowcaseCardInteractions(frame.contentFrame());

    await page.evaluate(() => localStorage.setItem('starlight-theme', 'dark'));
    await page.reload({ waitUntil: 'domcontentloaded' });
    await frame.scrollIntoViewIfNeeded();
    const card = frame.contentFrame().locator('.sc-controls');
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
    await touch.goto(origin + '/', { waitUntil: 'domcontentloaded' });
    const touchShowcase = touch.frameLocator(frameSelector);
    await touchShowcase.getByRole('button', { name: 'Alert Dialog', exact: true }).tap();
    const touchDialog = touchShowcase.getByRole('alertdialog');
    await touchDialog.getByRole('button', { name: "Don't allow", exact: true }).tap();
    await touchDialog.waitFor({ state: 'hidden' });
    console.log(
      'Hero motion and placement, showcase geometry, keyboard interactions and dark card surfaces passed in Chromium.'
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
    const isVisibleInParent = await modal.evaluate((el) => {
      const frame = window.frameElement;
      if (!frame) return true;
      const box = el.getBoundingClientRect();
      const frameBox = frame.getBoundingClientRect();
      const pane = frame.closest('.main-frame').getBoundingClientRect();
      return box.top + frameBox.top >= pane.top && box.bottom + frameBox.top <= window.parent.innerHeight;
    });
    assert.equal(isVisibleInParent, true, 'The modal fits inside the visible part of the homepage');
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
