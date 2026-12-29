import assert from 'node:assert/strict';
import { assertContentWidth, componentConsumer } from './component-consumer.mjs';
const engine = process.argv[2] || 'chromium';
const { browser, page, check, failures } = await componentConsumer(engine);

try {
  for (const id of ['nested', 'vertical', 'rtl', 'handle']) {
    await check(
      'resizable/' + id,
      async () => {
        const group = page.locator('.resizable').first();
        const handle = group.locator(':scope > .resizable-handle');
        const vertical = id === 'vertical';
        const span = vertical ? 'height' : 'width';
        const initial = ['nested', 'rtl'].includes(id) ? 50 : 25;
        const pane = group.locator(':scope > .resizable-pane').first();
        const available = (await group.boundingBox())[span] - 3;
        const split = await handle.boundingBox();
        assert.equal(split[span], 1);
        assert.ok(Math.abs((await pane.boundingBox())[span] - (available * initial) / 100) < 0.1);
        const x = split.x + split.width / 2 + (vertical ? 0 : 4),
          y = split.y + split.height / 2 + (vertical ? 4 : 0);
        await page.mouse.move(x, y);
        await page.mouse.down();
        await page.mouse.move(x + (vertical ? 0 : 26), y + (vertical ? 26 : 0), { steps: 4 });
        await page.mouse.up();
        assert.notEqual(Number(await handle.getAttribute('aria-valuenow')), initial);
        for (const [key, value] of [
          ['End', 100],
          ['Home', 0]
        ]) {
          await handle.press(key);
          assert.equal(Number(await handle.getAttribute('aria-valuenow')), value);
          assert.ok(Math.abs((await pane.boundingBox())[span] - (available * value) / 100) < 0.2);
        }
        await handle.press(vertical ? 'ArrowDown' : id === 'rtl' ? 'ArrowLeft' : 'ArrowRight');
        assert.equal(await handle.getAttribute('aria-valuenow'), '5');
      },
      { width: 768 }
    );
  }
  for (const id of ['nested', 'rtl']) {
    await check(
      'resizable/' + id,
      async () => {
        if (id === 'rtl') await page.locator('select').selectOption('en');
        const outer = page.getByRole('separator').first();
        const inner = page.getByRole('separator').last();
        await outer.press('ArrowLeft');
        await inner.press('End');
        await inner.dblclick();
        assert.equal(await inner.getAttribute('aria-valuenow'), '50');
        // The inner bar intersects the center of the outer line at fractional positions.
        const box = await outer.boundingBox();
        const x = box.x + box.width / 2,
          y = box.y + box.height / 2;
        for (const offset of [0, -4, 4]) {
          assert.ok(
            await outer.evaluate((el, [px, py]) => el.contains(document.elementFromPoint(px, py)), [x + offset, y])
          );
        }
        await page.mouse.dblclick(x, y);
        assert.equal(await outer.getAttribute('aria-valuenow'), '50');
      },
      { width: 384 }
    );
  }
  await check('resizable/a-route-manifest-beside-its-preview', async () => {
    const handle = page.getByRole('separator');
    for (const [key, value] of [
      ['End', '75'],
      ['Home', '25']
    ]) {
      await handle.press(key);
      assert.equal(await handle.getAttribute('aria-valuenow'), value);
    }
  });
  for (const id of ['delivery-time', 'swipe-handle', 'position', 'nested', 'non-modal', 'snap-points']) {
    await check(
      'drawer/' + id,
      async () => {
        const trigger = page.locator('[data-bs-toggle=drawer]').first();
        await trigger.press('Enter');
        const panel = page.locator('dialog[open]').first();
        await panel.waitFor();
        const b = await panel.boundingBox();
        assert.equal(await panel.evaluate((e) => getComputedStyle(e).borderRadius), '24px');
        assert.ok(b.x >= 7.9 && b.x + b.width <= 1016.1);
        if (id === 'swipe-handle') assert.deepEqual([b.width, b.height], [1008, 422]);
        if (id === 'delivery-time') assert.deepEqual([b.width, b.height], [384, 828]);
        await page.keyboard.press('Escape');
        await panel.waitFor({ state: 'hidden' });
        await page.locator('[data-bs-toggle=drawer]:focus').first().waitFor();
        assert.ok(await trigger.evaluate((e) => e === document.activeElement));
      },
      { width: 1024 }
    );
  }
  await check(
    'drawer/non-modal',
    async () => {
      const trigger = page.locator('[data-bs-toggle=drawer]');
      const outside = page.getByRole('checkbox');
      await trigger.press('Enter');
      const panel = page.locator('dialog[open]');
      await panel.waitFor();
      await outside.press('Space');
      assert.ok(await outside.isChecked());
      assert.ok(await panel.isVisible());
      await outside.press('Escape');
      await panel.waitFor({ state: 'detached' });
      assert.ok(await outside.isChecked());
    },
    { width: 1024 }
  );
  for (const id of ['action', 'basic', 'types', 'rtl']) {
    await check(
      'toasts/' + id,
      async () => {
        const trigger = page.locator('[data-show-toast]').first();
        await trigger.click();
        const toast = page.locator('.toast.show');
        const b = await toast.boundingBox();
        assert.equal(Math.round(b.y + b.height), 828);
        assert.equal(b.width, 384);
        assert.equal(Math.round(b.x), id === 'rtl' ? 16 : 624);
        assert.equal((await toast.locator('.btn-close').boundingBox()).width, 28);
        if (id === 'types' || id === 'action') assert.equal(b.height, id === 'types' ? 62 : 78);
        const close = toast.locator('.btn-close');
        const stack = await page.locator('.toast-stack').boundingBox();
        const shadow = await toast.evaluate((el) => getComputedStyle(el).boxShadow);
        assert.match(shadow, /0px 10px 15px -3px/);
        assert.match(shadow, /0px 4px 6px -4px/);
        assert.ok(
          b.x - stack.x >= 15 && b.y - stack.y >= 15 && stack.y + stack.height >= b.y + b.height + 15,
          'Keep the toast shadow inside its scrollport'
        );
        await close.focus();
        await close.press('Shift+Tab');
        await page.keyboard.press('Tab');
        assert.ok(
          await close.evaluate((el) => {
            const style = getComputedStyle(el),
              icon = getComputedStyle(el, '::before');
            return (
              el === document.activeElement &&
              style.maskImage === 'none' &&
              icon.maskImage !== 'none' &&
              icon.width === '16px' &&
              parseFloat(style.outlineWidth) > 0
            );
          }),
          'The keyboard ring surrounds a visible close icon'
        );
        await close.press('Enter');
        await toast.waitFor({ state: 'hidden' });
      },
      { width: 1024 }
    );
  }
  for (const id of ['horizontal', 'rtl'])
    await check(
      'scroll-area/' + id,
      async () => {
        const images = page.getByRole('region').locator('figure img');
        assert.equal(await images.count(), 3);
        for (const img of await images.all()) {
          const rect = await img.boundingBox();
          assert.deepEqual([rect.width, rect.height], [300, 400]);
          assert.ok(await img.evaluate((el) => el.complete && el.naturalWidth > 0));
        }
      },
      { width: 768 }
    );
  for (const id of ['form-submission', 'field-group'])
    await check(
      'input/' + id,
      async () => {
        const form = page.locator('form');
        assert.equal((await form.boundingBox()).width, id === 'field-group' ? 320 : 384);
        assert.equal(await form.locator('button').first().getAttribute('type'), 'reset');
        if (id === 'form-submission') {
          const phone = await form.locator('[type=tel]').boundingBox();
          const choice = form.getByRole('combobox');
          assert.equal((await choice.boundingBox()).y, phone.y);
          assert.equal(phone.width, 184);
          assert.equal(await form.locator('input[name=address]').count(), 1);
          await choice.selectOption('Canada');
          await form.locator('[type=reset]').click();
          assert.equal(await choice.inputValue(), 'United States');
        }
      },
      { width: 768 }
    );
  await check('radio/disabled', async () => {
    const items = page.getByRole('radio');
    assert.equal(await items.nth(1).isDisabled(), false);
    assert.ok(await items.first().isDisabled());
    await items.nth(1).press('ArrowDown');
    assert.ok(await items.last().isChecked());
    await items.last().press('ArrowDown');
    assert.ok(await items.nth(1).isChecked());
  });
  await check('radio/basic', async () => {
    const choice = page.getByRole('radio', { name: 'Comfortable' });
    assert.ok(await choice.isChecked());
    await choice.press('ArrowDown');
    assert.ok(await page.getByRole('radio', { name: 'Compact' }).isChecked());
  });
  for (const [id, count] of [
    ['invalid', 2],
    ['disabled', 1]
  ])
    await check('otp-input/' + id, async () => {
      assert.equal(await page.locator('.otp-separator:visible').count(), count);
    });
  await check('range/basic', async () => {
    assert.equal(await page.getByRole('slider').inputValue(), '75');
  });
  // Sample the rendered track. The shared fill must stay behind both native thumbs.
  await check('range/range', async () => {
    const bytes = await page.locator('.form-range').screenshot();
    const colors = await page.evaluate(async (src) => {
      const image = new Image();
      image.src = 'data:image/png;base64,' + src;
      await image.decode();
      const c = document.createElement('canvas');
      c.width = image.width;
      c.height = image.height;
      const ctx = c.getContext('2d');
      ctx.drawImage(image, 0, 0);
      return [0.25, 0.375, 0.5].map((v) => ctx.getImageData(Math.round(6 + (image.width - 12) * v), 6, 1, 1).data[0]);
    }, bytes.toString('base64'));
    assert.ok(colors[0] > 220 && colors[2] > 220 && colors[1] < 90, JSON.stringify(colors));
  });

  for (const id of ['invalid', 'disabled'])
    await check('otp-input/' + id, async () => {
      const dash = page.locator('.otp-separator').first();
      assert.ok(await dash.evaluate((el) => getComputedStyle(el, '::before').display !== 'none'));
    });
  await check('otp-input/rtl', async () => assert.equal((await page.locator('.otp-slots').boundingBox()).width, 192));
  await check('label/rtl', async () => {
    for (const code of ['ar', 'he', 'en']) {
      await page.locator('select').selectOption(code);
      const box = page.getByRole('checkbox');
      assert.equal(await box.count(), 1);
      const checked = await box.isChecked();
      await page.locator('label[for=label-rtl-terms]').click();
      assert.notEqual(await box.isChecked(), checked);
    }
  });
  await check('checkbox/checked-state', async () => {
    const card = page.locator('label:has(input[type=checkbox])');
    assert.equal(await card.count(), 1);
    assert.equal(await page.getByRole('checkbox').count(), 4);
    const current = await card.locator('input').isChecked();
    assert.equal(current, false);
    await card.click();
    assert.notEqual(await card.locator('input').isChecked(), current);
  });
  for (const id of ['native-select', 'native-select-states'])
    await check('input/' + id, async () => {
      for (const choice of await page.locator('select').all()) {
        const b = await choice.boundingBox();
        assert.ok(b.width <= 190 && b.width >= 100 && b.height === 32);
      }
    });
  await check('input/disabled', async () =>
    assert.ok(await page.getByRole('textbox').getAttribute('aria-describedby'))
  );

  for (const [id, count] of [
    ['terminal/usage', 3],
    ['subagent/usage', 4],
    ['stack-trace/usage', 3],
    ['test-results/usage', 4],
    ['trace/reference', 5]
  ]) {
    await check(id, async () => {
      const root = page.locator('[data-replay]');
      assert.equal(await root.locator('details').count(), count);
      for (const row of await root.locator('details').all()) {
        const button = row.locator(':scope > summary');
        if (!(await button.isVisible())) continue;
        const expanded = await row.evaluate((el) => el.open);
        await button.press('Enter');
        assert.notEqual(await row.evaluate((el) => el.open), expanded);
        await button.press('Space');
        assert.equal(await row.evaluate((el) => el.open), expanded);
      }
      if (id === 'stack-trace/usage') assert.equal(await root.getByRole('link').count(), 2);
      if (id === 'test-results/usage') assert.equal(await root.locator('details[open]').count(), 3);
    });
  }
  await check('code-block/markdown', async () => assert.ok(await page.locator('section + p').count()));
  await check('sources/basic', async () => {
    const links = page.getByRole('link');
    for (const link of await links.all()) {
      const address = await link.getAttribute('href');
      assert.ok((await link.textContent()).includes(new URL(address).hostname.replace(/^www\./, '')));
    }
  });
  await page.clock.install({ time: new Date('2026-04-12T10:00:00Z') });
  await page.clock.pauseAt(new Date('2026-04-12T10:01:00Z'));
  for (const id of ['sources/basic', 'terminal/usage', 'plan/usage', 'code-block/streaming', 'code-block/markdown']) {
    await check(id, async () => {
      const button = page.locator('[data-replay-button]');
      const box = await button.boundingBox();
      assert.equal(box.height, 28);
      assert.ok(box.width <= (id === 'code-block/streaming' ? 102 : 79));
      await button.press('Enter');
      await page.clock.runFor(100);
      assert.equal(await button.isVisible(), id === 'code-block/streaming');
      await page.clock.runFor(id === 'sources/basic' ? 550 : 6700);
      assert.ok((await button.isVisible()) && (await button.isEnabled()));
      assert.ok(await button.evaluate((e) => document.activeElement === e));
    });
  }
  await page.clock.resume();

  await check(
    'sidebar/brand-groups-and-a-compact-drawer',
    async () => {
      const aside = page.locator('.app-sidebar');
      const toggle = page.locator('button[aria-controls="workspace-sidebar"]');
      assert.equal(await toggle.count(), 1);
      assert.equal((await aside.boundingBox()).width, 256);
      await toggle.press('Enter');
      assert.equal((await aside.boundingBox()).width, 48);
      assert.equal(await toggle.getAttribute('aria-expanded'), 'false');
      await page.keyboard.press('Control+b');
      assert.equal((await aside.boundingBox()).width, 256);
      const pick = aside.locator('[data-bs-toggle="menu"]');
      assert.equal(await pick.count(), 2);
      for (const btn of await pick.all()) {
        await btn.press('Enter');
        await page.locator('.menu.show').first().waitFor();
        await page.keyboard.press('Escape');
        await btn.and(page.locator(':focus')).waitFor();
      }
      await pick.first().click();
      await page.locator('.menu.show .menu-item').nth(1).click();
      assert.match(await pick.first().textContent(), /Studio/);
      await page.setViewportSize({ width: 390, height: 844 });
      await page.locator('button[aria-controls=compact-sidebar]').waitFor();
      await page.keyboard.press('Control+b');
      const compact = page.locator('#compact-sidebar');
      await page.locator('#compact-sidebar[open]').waitFor();
      // Wait for Bootstrap to finish closing before opening the same instance again.
      const closed = await compact.evaluateHandle((el) => ({
        finished: new Promise((resolve) => el.addEventListener('hidden.bs.drawer', () => resolve(true), { once: true }))
      }));
      await page.keyboard.press('Escape');
      await page.waitForFunction((value) => value.finished, closed);
      await closed.dispose();
      await compact.waitFor({ state: 'hidden' });
      await page.locator('button[aria-controls=compact-sidebar]').press('Enter');
      await page.locator('#compact-sidebar[open]').waitFor();
      await page.getByRole('link', { name: 'About this guide' }).click();
      await page.locator('#workspace-view:focus').waitFor();
      assert.equal(await page.locator('#workspace-view').innerText(), 'About this guide');
      assert.equal(await page.locator('#compact-sidebar-title').innerText(), 'Studio');
      assert.ok(!page.url().includes('#'));
    },
    { width: 1024 }
  );
  for (const [id, width] of [
    ['shortcuts', 128],
    ['icons', 128],
    ['checkboxes', 160],
    ['radio-group', 128],
    ['avatar', 128],
    ['rtl', 144],
    ['destructive', 128],
    ['submenu', 128]
  ]) {
    await check(
      'menu/' + id,
      async () => {
        const btn = page.locator('[data-bs-toggle=menu]');
        await btn.press('Enter');
        const menu = page.locator('.menu.show').first();
        if (id === 'submenu') await assertContentWidth(menu, width);
        else assert.equal(Math.round((await menu.boundingBox()).width), width);
        if (id === 'rtl') assert.equal(await menu.getByRole('menuitemcheckbox').count(), 3);
        if (id === 'shortcuts' || id === 'destructive')
          assert.equal(await menu.locator(':scope > button').count(), id === 'shortcuts' ? 4 : 3);
        if (id === 'submenu') assert.equal(await menu.locator(':scope > button').count(), 2);
        await page.keyboard.press('Escape');
      },
      { width: 900 }
    );
  }
  for (const id of ['icons', 'groups', 'destructive', 'radio', 'submenu', 'simple']) {
    await check(
      'context-menu/' + id,
      async () => {
        const btn = page.locator('[data-bs-toggle=context-menu]').first();
        await btn.press('Shift+F10');
        const menu = page.locator('.menu.show').first();
        assert.equal(Math.round((await menu.boundingBox()).width), 144);
        if (id === 'radio') {
          const a = menu.getByRole('menuitemradio', { name: 'Dark' });
          const b = menu.getByRole('menuitemradio', { name: 'Colm Tuite' });
          await a.press('Space');
          if (!(await menu.isVisible())) await btn.press('Shift+F10');
          await b.press('Space');
          if (!(await menu.isVisible())) await btn.press('Shift+F10');
          assert.equal(await a.getAttribute('aria-checked'), 'true');
          assert.equal(await b.getAttribute('aria-checked'), 'true');
        }
        if (id === 'simple' || id === 'destructive') assert.equal(await menu.locator('button').count(), 3);
      },
      { width: 900 }
    );
  }
  for (const [example, expected] of [
    ['menu/reference', 339],
    ['menu/shortcuts', 153],
    ['menu/checkboxes', 116],
    ['menu/icons', 129],
    ['menu/submenu', 92],
    ['menu/checkboxes-icons', 116],
    ['menu/radio-icons', 116],
    ['menu/destructive', 101],
    ['menu/rtl', 452],
    ['context-menu/simple', 92],
    ['context-menu/basic', 274],
    ['context-menu/groups', 335],
    ['context-menu/rtl', 218]
  ]) {
    await check(
      example,
      async () => {
        const context = example.startsWith('context-menu/');
        const trigger = page.locator('[data-bs-toggle]').first();
        await trigger.press(context ? 'Shift+F10' : 'Enter');
        const panel = page.locator('.menu.show').first();
        assert.equal(Math.round((await panel.boundingBox()).height), expected);
        if (example === 'menu/rtl') assert.equal(await panel.getByRole('menuitemradio').count(), 4);
        if (example === 'context-menu/rtl') {
          assert.equal(await panel.getByRole('menuitemcheckbox').count(), 2);
          assert.equal(await panel.getByRole('menuitemradio').count(), 2);
          await panel.locator('.submenu > button').first().press('ArrowLeft');
          await panel.locator('.submenu > .menu.show').waitFor();
          await page.keyboard.press('Escape');
          await page.keyboard.press('Escape');
          await page.locator('select').selectOption('en');
          await trigger.press('Shift+F10');
          const item = panel.getByRole('menuitemcheckbox', { name: 'Show bookmarks' });
          await item.press('Space');
          assert.equal(await item.getAttribute('aria-checked'), 'false');
        }
      },
      { width: 900 }
    );
  }
  for (const [id, counts] of [
    ['submenu', [2, 6]],
    ['icons', [3, 3]],
    ['checkboxes-and-radio', [4, 5, 3, 3]]
  ]) {
    await check(
      'menubar/' + id,
      async () => {
        const triggers = page.locator('[data-bs-toggle=menu]');
        assert.equal(await triggers.count(), counts.length);
        for (const [i, count] of counts.entries()) {
          await triggers.nth(i).click();
          const panel = page.locator('.menu.show').first();
          assert.equal(await panel.locator(':scope > .menu-item, :scope > .submenu > .menu-item').count(), count);
          if (id === 'icons') assert.equal(await panel.locator('.menu-item-icon').count(), count);
          await page.keyboard.press('Escape');
        }
      },
      { width: 900 }
    );
  }
  for (const id of ['basic', 'rtl'])
    await check(
      'menubar/' + id,
      async () => {
        const triggers = page.locator('.menubar > .btn-group > [data-bs-toggle=menu]');
        for (const [i, trigger] of (await triggers.all()).entries()) {
          await trigger.click();
          const menu = page.locator('.menu.show').first();
          assert.equal(Math.round((await menu.boundingBox()).width), [144, 144, 176, 144][i]);
          assert.equal(await menu.locator(':scope > button.menu-item,:scope > .submenu').count(), [5, 6, 6, 5][i]);
          if (i === 2) assert.equal(await menu.getByRole('menuitemcheckbox').count(), 2);
          if (i === 3) assert.equal(await menu.getByRole('menuitemradio').count(), 3);
          await page.keyboard.press('Escape');
        }
      },
      { width: 1024 }
    );

  for (const id of ['prompt-input/model-and-effort', 'model-selector/in-a-prompt-input'])
    await check(
      id,
      async () => {
        const toolbar = page.locator('.input-group-text').first();
        const attach = toolbar.getByRole('button', { name: 'Attach file' });
        assert.equal(await attach.count(), 1);
        const box = await attach.boundingBox();
        const send = await toolbar.locator('[type=submit]').boundingBox();
        assert.deepEqual([box.width, box.height], [32, 32]);
        assert.equal(box.y, send.y);
        const model = toolbar.locator('[data-strapcn-select]').first();
        const m = await model.boundingBox();
        assert.ok(box.x + 32 <= m.x && m.x + m.width < send.x);
        assert.equal(m.width, 91);
        await model.getByRole('combobox').click();
        await page.getByRole('option', { name: 'Claude Sonnet 4.5' }).click();
        const selected = model.getByRole('combobox').getByText('Claude Sonnet 4.5', { exact: true });
        assert.ok(await selected.evaluate((el) => el.scrollWidth <= el.clientWidth));
        assert.equal(
          await page.locator('form').evaluate((form) => new FormData(form).get('model')),
          'claude-sonnet-4-5'
        );
        await page.setViewportSize({ width: 271, height: 740 });
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      },
      { width: 780 }
    );
  await check('message-scroller/opening-saved-threads', async () => {
    const select = page.locator('select');
    await select.selectOption('end');
    assert.match(await page.locator('output').last().innerText(), /end/i);
    await select.selectOption('start');
    assert.equal(await page.locator('[data-message-scroller-viewport]').evaluate((el) => el.scrollTop), 0);
  });
  await check('file-tree/basic', async () => {
    const target = page.getByRole('button', { name: 'button.tsx' });
    assert.equal(await target.count(), 1);
    await target.press('Enter');
    assert.match(await page.getByRole('status').innerText(), /ui\/button.tsx/);
  });
  await check('inline-citation/basic', async () =>
    assert.equal(await page.locator('[data-bs-toggle=interactive-popover]').count(), 5)
  );
  await check('chat/empty-thread', async () => {
    const context = page.getByRole('button', { name: 'Add context' });
    assert.equal(await context.count(), 1);
    await page
      .locator('input[type=file]')
      .setInputFiles({ name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('Sample') });
    await page.locator('textarea').fill('Example');
    await page.getByRole('button', { name: 'Reset conversation' }).click();
    assert.equal(await page.locator('textarea').inputValue(), '');
    assert.equal(await page.locator('input[type=file]').inputValue(), '');
  });
  await check('tool/output-in-a-drawer', async () => {
    const start = page.getByRole('button', { name: 'Send' });
    assert.equal(await start.count(), 1);
    await start.press('Enter');
    await page.locator('[data-bs-toggle=drawer]').waitFor();
    await page.locator('[data-bs-toggle=drawer]').press('Enter');
    await page.locator('dialog[open]').waitFor();
    await page.keyboard.press('Escape');
    await page.locator('dialog[open]').waitFor({ state: 'detached' });
    await page.getByRole('button', { name: 'Reset' }).click();
    assert.ok(await start.isVisible());
    assert.ok(!(await page.locator('[data-bs-toggle=drawer]').isVisible()));
  });
  await check('message/markdown', async () => {
    const list = page.locator('.chat-bubble-content ul').first();
    const markerSpace = await list.evaluate(
      (el) =>
        el.querySelector('li').getBoundingClientRect().left -
        el.closest('.chat-bubble-content').getBoundingClientRect().left
    );
    assert.ok(markerSpace >= 20, 'List bullets must fit inside the clipped message');
    const edit = page.getByRole('button', { name: 'Edit message' });
    assert.equal(await edit.count(), 1);
    await edit.press('Enter');
    await page.locator('textarea').fill('Updated text');
    await page.getByRole('button', { name: 'Save message' }).click();
    assert.ok(await page.getByText('Updated text').isVisible());
    const up = page.getByRole('button', { name: 'Helpful', exact: true });
    await up.press('Enter');
    assert.equal(await up.getAttribute('aria-pressed'), 'true');
    await page.getByRole('button', { name: 'Not helpful', exact: true }).press('Enter');
    assert.equal(await up.getAttribute('aria-pressed'), 'false');
  });
  await check('chart/quarter', async () => {
    assert.equal(await page.locator('[data-day]').count(), 30);
    await page.locator('select').selectOption('91');
    assert.equal(await page.locator('tbody tr').count(), 91);
  });

  for (const id of ['horizontal', 'rtl', 'tags', 'vertical']) {
    await check(
      'scroll-area/' + id,
      async () => {
        const view = page.getByRole('region');
        const horizontal = ['horizontal', 'rtl'].includes(id);
        const thumb = page.locator('.scroll-thumb');
        assert.equal(await thumb.count(), 1);
        await view.hover();
        const start = await thumb.boundingBox();
        assert.ok(start.width > 0 && start.height > 0);
        assert.equal(await view.evaluate((el) => el.offsetWidth - el.clientWidth), 2);
        await page.mouse.move(start.x + start.width / 2, start.y + start.height / 2);
        await page.mouse.down();
        await page.mouse.move(
          start.x + start.width / 2 + (horizontal ? (id === 'rtl' ? -42 : 42) : 0),
          start.y + start.height / 2 + (horizontal ? 0 : 35),
          { steps: 6 }
        );
        await page.mouse.up();
        assert.ok(await view.evaluate((el, h) => Math.abs(h ? el.scrollLeft : el.scrollTop) > 10, horizontal));
        const after = await thumb.boundingBox();
        assert.ok(Math.abs(horizontal ? after.x - start.x : after.y - start.y) > 10);
        if (id === 'tags') {
          await page.locator('select').selectOption('en');
          assert.ok((await thumb.boundingBox()).x > start.x);
        }
      },
      { width: 800 }
    );
  }
  for (const [id, selected, first] of [
    ['range', '90', '10'],
    ['multiple-thumbs', '90', '10'],
    ['controlled', '0.9', '0.1'],
    ['rtl', '90', '10']
  ]) {
    await check('range/' + id, async () => {
      const wrapper = page.locator('.form-range').first();
      const last = wrapper.getByRole('slider').last();
      const firstInput = wrapper.getByRole('slider').first();
      const rect = await wrapper.boundingBox();
      const y = rect.y + rect.height / 2;
      const position = (fraction) => rect.x + rect.width * (id === 'rtl' ? 1 - fraction : fraction);
      await page.mouse.click(position(0.9), y);
      assert.equal(await last.inputValue(), selected);
      assert.ok(await last.evaluate((el) => el === document.activeElement));
      if (id === 'controlled') assert.equal(await page.locator('#range-temperature-value').innerText(), '0.3, 0.9');
      await page.touchscreen.tap(position(0.1), y);
      assert.equal(await firstInput.inputValue(), first);
      // Switch input methods without explicitly focusing a thumb through the locator.
      await page.keyboard.press('ArrowUp');
      assert.ok(Number(await firstInput.inputValue()) > Number(first));
      assert.equal(await last.inputValue(), selected);
      await page.keyboard.press('ArrowDown');
      assert.equal(await firstInput.inputValue(), first);
      if (id === 'multiple-thumbs') {
        await page.mouse.click(position(0.4), y);
        assert.equal(await wrapper.getByRole('slider').nth(1).inputValue(), '40');
      }
    });
  }
  await check('range/rtl', async () => {
    const min = page.getByRole('slider').first();
    await min.press('ArrowLeft');
    assert.equal(await min.inputValue(), '30');
    assert.equal(await page.locator('[data-rtl-text=value]').innerText(), '30 - 50');
    await min.press('ArrowRight');
    assert.equal(await min.inputValue(), '25');
    await page.locator('select').selectOption('en');
    await min.press('ArrowLeft');
    assert.equal(await min.inputValue(), '20');
  });
  await check('range/single-rtl', async () => {
    const slider = page.getByRole('slider');
    assert.equal(await slider.count(), 1);
    assert.equal(await slider.inputValue(), '75');
    await slider.press('ArrowLeft');
    assert.equal(await slider.inputValue(), '76');
    await page.locator('select').selectOption('en');
    await slider.press('ArrowLeft');
    assert.equal(await slider.inputValue(), '75');
  });
  await check(
    'navigation-menu/rtl',
    async () => {
      const trigger = page.locator('[data-bs-toggle=menu]').first();
      for (const lang of ['ar', 'he', 'en']) {
        await page.locator('select').selectOption(lang);
        await trigger.press('Enter');
        const menu = page.locator('#nav-rtl-start');
        assert.equal(await menu.locator('.menu-item-description').count(), 3);
        assert.equal(Math.round((await menu.boundingBox()).width), 392);
        await page.keyboard.press('Escape');
      }
    },
    { width: 900 }
  );
  await check('hover-card/profile', async () => {
    const btn = page.locator('[data-bs-toggle=hover-card]');
    await btn.focus();
    const panel = page.locator('.hover-card');
    await panel.waitFor();
    assert.ok(Math.abs((await panel.boundingBox()).width - 256) < 0.01);
    assert.equal(await panel.locator('.avatar').count(), 1);
    await page.keyboard.press('Escape');
    await panel.waitFor({ state: 'hidden' });
  });
  for (const [id, selector, width] of [
    ['native-select', '#control-status', 129],
    ['select-groups', '#control-department', 188],
    ['rtl', '#control-rtl-status', 104]
  ]) {
    await check(
      'input/' + id,
      async () => {
        const field = page.locator(selector);
        await assertContentWidth(field, width);
        await field.selectOption({ index: 1 });
        assert.equal(await field.evaluate((e) => e.selectedIndex), 1);
        if (id === 'rtl') {
          await page.setViewportSize({ width: 320, height: 720 });
          for (const language of ['en', 'he', 'ar']) {
            await page.locator('#form-control-rtl-language').selectOption(language);
            assert.ok(
              await field.evaluate((el) => {
                const style = getComputedStyle(el);
                const ctx = document.createElement('canvas').getContext('2d');
                ctx.font = style.fontSize + ' ' + style.fontFamily;
                const inner = el.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
                return [...el.options].every((item) => ctx.measureText(item.label).width <= inner + 1);
              }),
              'Clipped ' + language + ' status'
            );
          }
        }
      },
      { width: 780 }
    );
  }
} finally {
  await browser.close();
}
assert.deepEqual(failures, []);
console.log('Reference layout, keyboard, pointer and rendering checks passed in ' + engine + '.');
