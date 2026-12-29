import assert from 'node:assert/strict';
import { componentConsumer } from './component-consumer.mjs';
const { browser, page, check, origin, reset, failures } = await componentConsumer();
try {
  for (const [id, selector] of [
    ['tooltip/basic', '.tooltip'],
    ['hover-card/sides', '.hover-card']
  ]) {
    try {
      await page.goto(origin + '/components/' + id.split('/')[0] + '/');
      const frame = page.frameLocator('[data-example-id="components/' + id + '"] iframe');
      const trigger = frame.locator('main button').first();
      const surface = frame.locator(selector + ':visible').first();
      await trigger.hover();
      await surface.waitFor();
      assert.ok(await page.evaluate(() => document.activeElement.tagName !== 'IFRAME'));
      await page.keyboard.press('Escape');
      await surface.waitFor({ state: 'hidden' });
      assert.ok(await trigger.evaluate((el) => el.matches(':hover')));
    } catch (error) {
      failures.push(id + ' embedded hover ' + error.message);
    }
  }
  await check(
    'combobox/multiple',
    async () => {
      const input = page.locator('#combo-frameworks');
      await input.fill('Sve');
      await input.press('Enter');
      const chips = page.locator('.chip');
      assert.equal(await chips.count(), 2);
      await reset();
      assert.equal(await chips.count(), 1);
      assert.deepEqual(await page.locator('form').evaluate((f) => new FormData(f).getAll('frameworks')), ['next']);
      assert.doesNotMatch(await page.locator('body').innerText(), /2 selected/);
    },
    { form: true }
  );
  await check('combobox/rtl', async () => {
    const language = page.locator('select');
    const status = page.locator('#combobox-rtl-menu + [role=status]');
    await page.locator('.chip-dismiss').click();
    assert.match(await status.textContent(), /المحددة.*0/);
    await language.selectOption('he');
    assert.match(await status.textContent(), /נבחרו.*0/);
    await page.locator('#combo-rtl').fill('עיצ');
    await page.getByRole('option', { name: 'עיצוב' }).click();
    assert.match(await status.textContent(), /נבחרו.*1/);
    await language.selectOption('en');
    assert.equal(await status.textContent(), '1 selected');
  });
  for (const name of ['toggle-group', 'calendar', 'combobox']) {
    await check(name + '/rtl', async () => {
      for (const [lang, view, next, remove] of [
        ['ar', 'طريقة العرض', 'الشهر التالي', 'إزالة'],
        ['he', 'תצוגה', 'החודש הבא', 'הסרת'],
        ['en', 'View', 'Next month', 'Remove']
      ]) {
        await page.locator('select').first().selectOption(lang);
        if (name === 'toggle-group') {
          const group = page.getByRole('group', { name: view, exact: true });
          assert.equal(await group.getByRole('button').count(), 3);
          await group.getByRole('button').nth(1).press('Space');
        } else if (name === 'combobox') {
          await page.waitForFunction(
            (remove) => document.querySelector('.chip-dismiss')?.ariaLabel?.startsWith(remove),
            remove
          );
        } else {
          const nextButton = page.getByRole('button', { name: next, exact: true });
          const grid = page.locator('[data-vc="dates"]');
          const before = await grid.innerText();
          await nextButton.press('Enter');
          assert.notEqual(await grid.innerText(), before);
        }
      }
    });
  }
  for (const id of ['basic', 'multiple-citations', 'dialog-for-long-details']) {
    await check(
      'inline-citation/' + id,
      async () => {
        const buttons = page.locator('button[aria-haspopup=dialog]');
        assert.ok(await buttons.count());
        for (const button of await buttons.all()) {
          const box = await button.boundingBox();
          assert.ok(box.width >= 24 && box.height >= 24);
          await button.press('Enter');
          const panel = page.getByRole('dialog');
          await panel.waitFor();
          const host = new URL(await panel.locator('a').getAttribute('href')).hostname;
          assert.equal(await button.innerText(), host);
          await page.keyboard.press('Escape');
          await panel.waitFor({ state: 'hidden' });
          // Native dialog close and focus restoration are separate tasks.
          await button.and(page.locator(':focus')).waitFor();
        }
      },
      { width: 320 }
    );
  }
  await check(
    'range/rtl',
    async () => {
      const min = page.getByRole('slider').first();
      const max = page.getByRole('slider').last();
      const value = page.locator('[data-rtl-text="value"]');
      await min.press('ArrowLeft');
      assert.equal(await min.inputValue(), '30');
      assert.equal(await value.innerText(), '30 - 50');
      for (const [lang, lower, upper] of [
        ['he', 'מינימום', 'מקסימום'],
        ['en', 'Minimum price', 'Maximum price'],
        ['ar', 'الحد الأدنى', 'الحد الأقصى']
      ]) {
        await page.locator('#range-rtl-language').selectOption(lang);
        assert.equal(await min.getAttribute('aria-label'), lower);
        assert.equal(await max.getAttribute('aria-label'), upper);
        assert.equal(await value.innerText(), '30 - 50');
      }
      await max.press('ArrowRight');
      assert.equal(await value.innerText(), '30 - 45');
      await reset();
      assert.equal(await value.innerText(), '25 - 50');
    },
    { form: true }
  );

  await check('questionnaire/conditional-items', async () => {
    const date = page.locator('[name=date]');
    await page.locator('[name=source][value=notes]').check();
    await date.fill('2026-06-03');
    await reset(true);
    assert.equal(await date.inputValue(), '2026-06-03');
    await reset();
    assert.ok((await date.isHidden()) && (await date.isDisabled()));
    assert.deepEqual(await page.locator('form').evaluate((f) => [...new FormData(f)]), []);
    await page.locator('[name=source][value=design]').check();
    await page.getByRole('button', { name: 'Review answers' }).click();
    assert.match(await page.locator('output').innerText(), /design/);
  });

  await check('questionnaire/custom-validation', async () => {
    const field = page.locator('[data-strapcn-questionnaire-input]');
    await field.fill('bad');
    assert.ok(await field.evaluate((el) => el.validity.customError));
    await reset();
    assert.ok(await field.evaluate((el) => !el.validity.customError));
    await field.fill('UI-123');
    assert.ok(await field.evaluate((el) => el.validity.valid));
  });

  await check('toggle-group/single-selection', async () => {
    await page.getByText('Roomy').click();
    await page.getByText('Sealed').click();
    const status = page.locator('#toggle-status');
    assert.match(await status.innerText(), /roomy.*ready, sealed/);
    await reset();
    assert.equal(await status.innerText(), 'Density: compact. Statuses: ready.');
  });

  await check(
    'input-group/textarea',
    async () => {
      await page.locator('textarea').fill('Note');
      const count = page.locator('[aria-live]');
      assert.equal(await count.innerText(), '4/180 characters');
      await reset();
      assert.equal(await count.innerText(), '0/180 characters');
    },
    { form: true }
  );

  await check(
    'otp-input/controlled',
    async () => {
      await page.locator('[data-otp-set]').click();
      const label = page.locator('#otp-controlled-value');
      assert.equal(await label.innerText(), 'Value: 246810');
      await reset();
      assert.equal(await page.locator('#otp-controlled input').inputValue(), '');
      assert.equal(await label.innerText(), 'Value: empty');
    },
    { form: true }
  );

  await check(
    'password-strength/basic',
    async () => {
      await page.locator('#strength-phrase').fill('Example only 1234?!');
      assert.equal(await page.locator('#strength-help').innerText(), 'Strong');
      await reset();
      assert.equal(await page.locator('.strength-segment.active').count(), 0);
      assert.equal(await page.locator('#strength-help').innerText(), 'Type a made-up phrase.');
    },
    { form: true }
  );

  await check(
    'datepicker/natural-language-picker',
    async () => {
      await page.locator('#resolve-date').click();
      const status = page.locator('#relative-result');
      assert.match(await status.innerText(), /^Selected \d{4}-/);
      await reset();
      assert.equal(await status.innerText(), '');
      assert.equal(await page.locator('form').evaluate((f) => new FormData(f).get('resolved')), '');
    },
    { form: true }
  );

  await check(
    'checkbox/table',
    async () => {
      const all = page.locator('[data-check-all]');
      assert.ok((await page.locator('.table-responsive').boundingBox()).width > 200);
      await all.click();
      assert.equal(await page.locator('[data-check-row]:checked').count(), 4);
      assert.match(await page.locator('#checkbox-table-status').innerText(), /^4 contacts/);
    },
    { width: 320, layout: 'display:flex; align-items:center; justify-content:center' }
  );

  await check(
    'label/label-in-field',
    async () => {
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 271);
      await page.getByText('Username', { exact: true }).click();
      assert.equal(await page.locator(':focus').getAttribute('id'), 'label-demo-username');
    },
    { width: 271 }
  );

  await check(
    'sidebar/brand-groups-and-a-compact-drawer',
    async () => {
      const summary = page.locator('.app-sidebar summary').first();
      await summary.press('Enter');
      await page.setViewportSize({ width: 390, height: 800 });
      await page.locator('[aria-controls=compact-sidebar]').press('Enter');
      await page.locator('#compact-sidebar .nav-link').first().focus();
      await page.setViewportSize({ width: 1440, height: 800 });
      await page.locator('#compact-sidebar').waitFor({ state: 'hidden' });
      await page.waitForFunction(() => document.activeElement.matches('.app-sidebar summary'));
      await page.keyboard.press('Enter');
      await page.keyboard.press('Tab');
      assert.equal(await page.locator(':focus').innerText(), 'Overview');
    },
    { width: 1440 }
  );

  await check('dialog/custom-close-button', async () => {
    const opener = page.locator('[data-bs-toggle=dialog]');
    for (const method of ['keyboard', 'pointer']) {
      if (method === 'keyboard') await opener.press('Enter');
      else await opener.click();
      const link = page.locator('#collection-url:focus');
      await link.waitFor();
      await page.keyboard.press('ControlOrMeta+a');
      await page.evaluate(() => navigator.clipboard.writeText('before'));
      await page.keyboard.press('ControlOrMeta+c');
      assert.equal(await page.evaluate(() => navigator.clipboard.readText()), await link.inputValue());
      await page.keyboard.press('Escape');
      await opener.and(page.locator(':focus')).waitFor();
    }
  });

  for (const id of [
    'chat/empty-thread',
    'suggestion/with-prompt-input',
    'prompt-input/attachments',
    'prompt-input/model-and-effort',
    'model-selector/in-a-prompt-input'
  ]) {
    await check(id, async () => {
      const message = page.locator('textarea[name=message]');
      const form = page.locator('form');
      await form.evaluate((f) =>
        f.addEventListener('submit', (event) => {
          event.preventDefault();
          f.dataset.submitted = new FormData(f).get('message');
        })
      );
      const send = form.locator('button[type=submit]');
      await send.click();
      assert.equal(await form.getAttribute('data-submitted'), null);
      assert.ok(await message.evaluate((el) => el.validity.valueMissing && el.matches(':focus')));
      if (id === 'prompt-input/attachments') {
        await page
          .locator('input[type=file]')
          .setInputFiles({ name: 'note.txt', mimeType: 'text/plain', buffer: Buffer.from('ok') });
        await send.click();
        assert.equal(await form.getAttribute('data-submitted'), '');
        await page.getByRole('button', { name: 'Remove note.txt' }).click();
        assert.ok(await message.evaluate((el) => el.validity.valueMissing));
      }
      await message.fill('Test');
      await send.click();
      assert.equal(await form.getAttribute('data-submitted'), 'Test');
    });
  }
  for (const id of ['prompt-input/model-and-effort', 'model-selector/in-a-prompt-input']) {
    await check(
      id,
      async () => {
        const model = page.getByRole('combobox').first();
        await model.click();
        await page.getByRole('option', { name: 'Claude Sonnet 4.5' }).click();
        const text = model.getByText('Claude Sonnet 4.5', { exact: true });
        assert.ok(await text.evaluate((el) => el.clientWidth >= el.scrollWidth));
        assert.equal(await page.locator('form').evaluate((f) => new FormData(f).get('model')), 'claude-sonnet-4-5');
      },
      { width: 320 }
    );
  }
  await check('attachment/trigger', async () => {
    await page.getByRole('button', { name: 'Copy example link' }).click();
    const link = new URL(await page.evaluate(() => navigator.clipboard.readText()));
    assert.equal(link.origin, origin);
    assert.equal(link.hash, '#attachment-trigger-example');
    assert.ok(await page.locator(link.hash + ' [data-copy-link]').isVisible());
  });
  await check('popover/with-form', async () => {
    await page.locator('[data-bs-toggle="interactive-popover"]').press('Enter');
    const width = page.locator('#panel-width:focus');
    await width.waitFor();
    await page.keyboard.type('x');
    assert.equal(await width.inputValue(), '100%x');
  });
  await check(
    'trace/rtl',
    async () => {
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      try {
        const overflow = await page.locator('.ri-loader-4-line').evaluate(async (el) => {
          const spin = el.getAnimations({ subtree: true }).find((a) => a.animationName === 'strapcn-trace-spin');
          spin.pause();
          spin.currentTime = 125;
          await new Promise(requestAnimationFrame);
          window.scrollTo(100, 0);
          return window.scrollX;
        });
        assert.equal(overflow, 0);
      } finally {
        await page.emulateMedia({ reducedMotion: 'reduce' });
      }
    },
    { width: 320, layout: 'display:flex; justify-content:center' }
  );
  await check(
    'otp-input/separator',
    async () => {
      await page.locator('input').fill('123456');
      assert.deepEqual(await page.locator('.otp-slot-group').allTextContents(), ['12', '34', '56']);
      assert.equal(await page.locator('input').inputValue(), '123456');
      assert.equal(await page.locator('.otp-separator:visible').count(), 2);
      const dash = await page
        .locator('.otp-separator')
        .first()
        .evaluate((el) => {
          const style = getComputedStyle(el, '::before');
          return {
            width: parseFloat(style.width),
            fill: style.backgroundColor,
            text: getComputedStyle(document.body).color
          };
        });
      assert.ok(dash.width > 10 && dash.width <= 11, 'OTP dash width ' + dash.width);
      assert.equal(dash.fill, dash.text);
    },
    { width: 320 }
  );
  for (const id of ['button/default', 'button/outline', 'button/destructive', 'alert-dialog/destructive'])
    await check(id, async () => {
      const dialog = id.startsWith('alert-dialog/');
      const button = dialog ? page.getByRole('button', { name: 'Delete', exact: true }) : page.getByRole('button');
      for (const theme of ['light', 'dark']) {
        await page.evaluate((theme) => (document.documentElement.dataset.bsTheme = theme), theme);
        if (dialog) await page.getByRole('button', { name: 'Delete Chat' }).click();
        await page.mouse.move(4, 4);
        for (const state of ['rest', 'hover', 'held']) {
          if (state === 'hover') await button.hover();
          if (state === 'held') await page.mouse.down();
          const png = await button.screenshot({ animations: 'disabled' });
          if (state === 'held') await page.mouse.up();
          const ratio = await page.evaluate(async (encoded) => {
            const image = await createImageBitmap(new Blob([Uint8Array.from(atob(encoded), (c) => c.charCodeAt(0))]));
            const ctx = new OffscreenCanvas(image.width, image.height).getContext('2d');
            ctx.drawImage(image, 0, 0);
            // Only sample the opaque center. The extreme luminances are the solid glyph and its backdrop.
            const pixels = ctx.getImageData(8, 6, image.width - 16, image.height - 12).data;
            const linear = (n) => (n < 11 ? n / 3294.6 : ((n / 255 + 0.055) / 1.055) ** 2.4);
            let min = 1,
              max = 0;
            for (let i = 0; i < pixels.length; i += 4) {
              const l = 0.2126 * linear(pixels[i]) + 0.7152 * linear(pixels[i + 1]) + 0.0722 * linear(pixels[i + 2]);
              min = Math.min(min, l);
              max = Math.max(max, l);
            }
            return (max + 0.05) / (min + 0.05);
          }, png.toString('base64'));
          assert.ok(ratio >= 4.5, theme + ' ' + state + ' text contrast ' + ratio);
        }
      }
    });
  await check('otp-input/controlled', async () => {
    await page.locator('input').fill('123456');
    const slot = page.locator('.otp-slot-active');
    assert.equal(await slot.innerText(), '6');
    const border = await slot.evaluate((el) => {
      const s = getComputedStyle(el);
      return { outline: s.outlineStyle, ring: s.boxShadow };
    });
    assert.equal(border.outline, 'none');
    assert.notEqual(border.ring, 'none');
    await page.emulateMedia({ forcedColors: 'active' });
    try {
      assert.notEqual(await slot.evaluate((el) => getComputedStyle(el).outlineStyle), 'none');
    } finally {
      await page.emulateMedia({ forcedColors: 'none' });
    }
  });
  await check('input/rtl', async () => {
    const lang = page.locator('#form-control-rtl-language');
    const field = page.locator('textarea');
    const select = page.locator('[name=status]');
    await field.fill('Review');
    await select.selectOption('done');
    for (const [value, label] of [
      ['he', 'הושלם'],
      ['en', 'Done'],
      ['ar', 'منجز']
    ]) {
      await lang.selectOption(value);
      assert.equal(await select.locator(':checked').innerText(), label);
      assert.equal(await field.inputValue(), 'Review');
      assert.equal(await field.evaluate((e) => getComputedStyle(e).direction), value === 'en' ? 'ltr' : 'rtl');
    }
  });
  await check('file-tree/selected-file', async () => {
    const files = page.locator('li button');
    await files.first().press('Enter');
    assert.equal(await page.locator('button[aria-current=true]').count(), 1);
    assert.match(await page.locator('button[aria-current=true]').innerText(), /badge.tsx/);
    await files.last().click();
    assert.match(await page.locator('button[aria-current=true]').innerText(), /button.tsx/);
  });
  for (const id of ['chat/thread', 'message/actions']) {
    await check(id, async () => {
      const good = page.getByRole('button', { name: 'Good response' });
      const bad = page.getByRole('button', { name: 'Bad response' });
      await good.press('Space');
      assert.equal(await good.getAttribute('aria-pressed'), 'true');
      await bad.click();
      assert.equal(await good.getAttribute('aria-pressed'), 'false');
      assert.equal(await bad.getAttribute('aria-pressed'), 'true');
      await bad.press('Enter');
      assert.equal(await bad.getAttribute('aria-pressed'), 'false');
      await page.getByRole('button', { name: 'Copy', exact: true }).click();
      const copied = await page.evaluate(() => navigator.clipboard.readText());
      assert.equal(copied.replaceAll('\r\n', '\n'), await page.locator('.chat-bubble-content').last().innerText());
      if (id === 'message/actions') {
        const prompt = page.locator('.chat-bubble-content').first();
        const original = await prompt.innerText();
        await page.getByRole('button', { name: 'Edit' }).click();
        await page.getByRole('textbox').fill('Draft');
        await page.keyboard.press('Escape');
        assert.equal(await prompt.innerText(), original);
        await page.getByRole('button', { name: 'Edit' }).click();
        await page.getByRole('textbox').fill('New question');
        await page.getByRole('button', { name: 'Save' }).click();
        assert.equal(await prompt.innerText(), 'New question');
      }
    });
  }
  for (const id of ['approval-request', 'multiple-requests']) {
    await check('confirmation/' + id, async () => {
      await page.getByRole('button', { name: /^Deny/ }).first().press('Enter');
      assert.match(await page.locator('article').first().innerText(), /Denied/);
      if (id === 'multiple-requests') {
        await page.getByRole('button', { name: /^Approve/ }).click();
        assert.match(await page.locator('article').last().innerText(), /Approved/);
      }
      await page.getByRole('button', { name: 'Change decision' }).first().click();
      assert.ok(
        await page
          .getByRole('button', { name: /^Deny/ })
          .first()
          .evaluate((el) => el.matches(':focus'))
      );
    });
  }
  await check('reasoning/usage', async () => {
    const replay = page.getByRole('button', { name: 'Replay' });
    await replay.press('Enter');
    const summary = page.locator('summary');
    assert.match(await summary.innerText(), /Thinking/);
    assert.ok(await page.locator('details').evaluate((el) => el.open));
    await page.locator('details:not([open])').waitFor({ timeout: 6500 });
    assert.match(await summary.innerText(), /Thought/);
    await summary.press('Space');
    assert.match(await page.locator('.strapcn-trace-text').innerText(), /commit hash/);
  });
  await check(
    'chart/daily-traffic',
    async () => {
      const series = page.getByRole('button', { name: /^Mobile/ });
      const bars = page.locator('.chart-point');
      assert.equal(await bars.count(), 7);
      await series.press('Enter');
      assert.equal(await series.getAttribute('aria-pressed'), 'true');
      const total = await page
        .locator('tbody tr')
        .evaluateAll((rows) => rows.reduce((sum, row) => sum + Number(row.cells[2].textContent), 0));
      assert.ok((await series.textContent()).includes(String(total)));
      await bars.first().focus();
      const tooltip = page.getByRole('tooltip');
      const firstDay = tooltip.filter({ hasText: /Jun 1.*Mobile.*165/ });
      await firstDay.waitFor();
      await page.keyboard.press('ArrowRight');
      await bars.nth(1).and(page.locator(':focus')).waitFor();
      await firstDay.waitFor({ state: 'hidden' });
      await tooltip.filter({ hasText: /Jun 2.*Mobile.*175/ }).waitFor();
      assert.match(await tooltip.innerText(), /Jun 2.*Mobile.*175/);
      const tip = await tooltip.boundingBox();
      for (const total of await page.locator('.chart-series strong').all()) {
        const box = await total.boundingBox();
        assert.ok(tip.y >= box.y + box.height, 'The tooltip covers a series total');
      }
      await page.keyboard.press('Escape');
      await tooltip.waitFor({ state: 'hidden' });
      const stage = page.getByLabel('Chart layers');
      await stage.selectOption('bars');
      assert.ok(await bars.first().isDisabled());
      assert.ok(await page.locator('.chart-bar-label').first().isHidden());
      await stage.selectOption('axis');
      assert.ok(await page.locator('.chart-bar-label').first().isVisible());
      await stage.selectOption('legend');
      assert.ok(await bars.first().isEnabled());
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320);
    },
    { width: 320 }
  );
  await check(
    'calendar/persian',
    async () => {
      const title = page.locator('#persian-title');
      assert.equal(await title.innerText(), 'خرداد ۱۴۰۴');
      const previous = page.getByRole('button', { name: 'ماه قبل' });
      const next = page.getByRole('button', { name: 'ماه بعد' });
      assert.ok((await previous.boundingBox()).x > (await next.boundingBox()).x);
      for (const [arrow, direction] of [
        [previous, 1],
        [next, -1]
      ]) {
        const icon = arrow.locator('svg');
        assert.equal(await icon.count(), 1);
        assert.equal((await icon.boundingBox()).width, 16);
        const offset = await icon.locator('path').evaluate((path) => {
          const x = (fraction) =>
            path.getPointAtLength(path.getTotalLength() * fraction).matrixTransform(path.getScreenCTM()).x;
          return x(0.5) - x(0);
        });
        assert.ok(offset * direction >= 3);
      }
      const selected = () => page.locator('form').evaluate((form) => new FormData(form).get('day'));
      const day = page.locator('#persian-days button[tabindex="0"]');
      const dates = page.locator('#persian-days button');
      assert.equal((await dates.nth(7).boundingBox()).y - (await dates.first().boundingBox()).y, 40);
      assert.equal(await selected(), '2025-06-12');
      assert.equal(await day.innerText(), '۲۲');
      await day.press('Home');
      await day.press('ArrowUp');
      await day.press('ArrowUp');
      await day.press('ArrowRight');
      await day.press('ArrowRight');
      assert.equal(await day.innerText(), '۱');
      await day.press('ArrowRight');
      assert.match(await title.innerText(), /اردیبهشت/);
      assert.ok(await day.evaluate((el) => el === document.activeElement));
      await day.press('Enter');
      assert.equal(await selected(), '2025-05-21');
      await day.press('PageDown');
      assert.equal(await day.innerText(), '۳۱');
      await day.press('ArrowUp');
      await day.press('End');
      await day.press('Space');
      assert.equal(await selected(), '2025-06-20');
      await page.getByRole('button', { name: 'ماه بعد' }).click();
      assert.match(await title.innerText(), /تیر/);
      assert.equal(await selected(), '2025-06-20');
      await reset();
      assert.equal(await selected(), '2025-06-12');
      assert.equal(await page.locator('#persian-days [aria-pressed=true]').innerText(), '۲۲');
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320);
    },
    { width: 320 }
  );
  await check('otp-input/prefilled', async () => {
    const field = page.getByRole('textbox');
    assert.equal(await field.inputValue(), '123456');
    await field.focus();
    await page.evaluate(() => navigator.clipboard.writeText('219345'));
    await field.press('ControlOrMeta+v');
    assert.equal(await field.inputValue(), '219345');
    assert.equal((await page.locator('.otp-slot').allTextContents()).join(''), '219345');
  });
  await check('spinner/empty', async () => {
    const cancel = page.getByRole('button', { name: 'Cancel' });
    await cancel.press('Enter');
    assert.ok(await page.locator('.spinner-border').isHidden());
    assert.match(await page.getByRole('status').innerText(), /cancelled/);
    await page.getByRole('button', { name: 'Retry' }).press('Space');
    assert.ok(await page.locator('.spinner-border').isVisible());
    assert.ok(await cancel.evaluate((el) => el === document.activeElement));
  });
  await check('spinner/customization', async () => {
    const icon = page.locator('svg.spinner-border');
    assert.ok((await icon.boundingBox()).width >= 16);
    assert.match(await page.getByRole('status').textContent(), /Loading/);
  });
  await check('marker/with-icon', async () => {
    const icons = page.locator('.chat-marker-icon[aria-hidden="true"]');
    assert.equal(await icons.count(), 3);
    for (const icon of await icons.all()) assert.equal((await icon.boundingBox()).width, 16);
  });
  await check('resizable/rtl', async () => {
    const [outer, inner] = await page.getByRole('separator').all();
    const readout = page.getByRole('status');
    const checkPercent = async () => {
      const label = await readout.innerText();
      assert.match(label, /\d+(?:\.\d+)?%/);
      const gap = await readout.evaluate((node) => {
        const range = new Range();
        const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
        let text;
        while ((text = walker.nextNode())) {
          const i = text.data.indexOf('%');
          if (i < 1) continue;
          range.setStart(text, i - 1);
          range.setEnd(text, i);
          const right = range.getBoundingClientRect().right;
          range.setStart(text, i);
          range.setEnd(text, i + 1);
          return Math.abs(range.getBoundingClientRect().left - right);
        }
        return Infinity;
      });
      assert.ok(gap < 1.1, 'Percentage sign gap ' + gap);
    };
    await checkPercent();
    await outer.press('ArrowLeft');
    await checkPercent();
    await inner.press('End');
    assert.equal(await outer.getAttribute('aria-valuenow'), '55');
    assert.equal(await inner.getAttribute('aria-valuenow'), '100');
    assert.match(await page.getByRole('status').innerText(), /55/);
    await page.locator('select').selectOption('he');
    await checkPercent();
    await page.locator('select').selectOption('en');
    await checkPercent();
    assert.equal(await inner.getAttribute('aria-label'), 'Resize upper and lower panes');
    await outer.press('ArrowLeft');
    assert.equal(await outer.getAttribute('aria-valuenow'), '50');
  });
  await check('popover/basic', async () => {
    await page.getByRole('button').press('Space');
    assert.equal((await page.getByRole('dialog').boundingBox()).width, 288);
    await page.keyboard.press('Escape');
  });
  await check('popover/compact-form', async () => {
    const trigger = page.locator('button');
    await trigger.press('Enter');
    const panel = page.getByRole('dialog');
    await panel.waitFor();
    assert.equal((await panel.boundingBox()).width, 256);
    assert.ok(await panel.getByText('Set the dimensions for the layer.').isVisible());
    await page.keyboard.type('x');
    assert.equal(await page.getByLabel('Width').inputValue(), '100%x');
    await page.getByLabel('Width').fill('200px');
    await page.keyboard.press('Tab');
    assert.ok(await page.getByLabel('Height').evaluate((el) => el.matches(':focus')));
    await page.keyboard.press('Escape');
    await trigger.press('Enter');
    assert.equal(await page.getByLabel('Width').inputValue(), '200px');
  });
  await check('scroll-area/tags', async () => {
    const list = page.getByRole('region');
    assert.equal(await list.evaluate((el) => getComputedStyle(el).direction), 'rtl');
    await list.press('End');
    await page.waitForFunction(() => document.querySelector('[role=region]').scrollTop > 0);
    assert.ok(await list.evaluate((el) => el.scrollWidth === el.clientWidth));
  });
  for (const id of [
    'nav-overflow/reference',
    'navbar/reference',
    'navigation-menu/grouped-links',
    'navigation-menu/responsive-site-navigation'
  ]) {
    await check(
      id,
      async () => {
        const nav = page.locator('.contains-inline, .nav-overflow').first();
        assert.ok((await nav.boundingBox()).width >= (id.startsWith('nav-overflow/') ? 250 : 760));
        assert.ok((await nav.locator('a:visible, button:visible').count()) >= 3);
      },
      { width: 800, layout: 'display:flex; justify-content:center; align-items:center' }
    );
  }
  await check(
    'data-table/payments',
    async () => {
      const rows = page.locator('tbody tr:visible:not([data-table-empty])');
      const selectPage = page.getByRole('checkbox', { name: 'Select page' });
      const status = page.locator('[data-payment-status]');
      const next = page.getByRole('button', { name: 'Next', exact: true });
      assert.equal(await rows.count(), 5);
      await page.setViewportSize({ width: 245, height: 844 });
      assert.equal(
        (await next.boundingBox()).y,
        (await page.getByRole('button', { name: 'Previous' }).boundingBox()).y
      );
      await page.setViewportSize({ width: 320, height: 844 });
      const scroller = page.locator('.table-responsive');
      assert.ok(await scroller.evaluate((el) => el.scrollWidth > el.clientWidth));
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320);
      const action = rows.first().getByRole('button');
      await action.scrollIntoViewIfNeeded();
      await action.click();
      await page.getByRole('menuitem', { name: 'Payment details' }).waitFor();
      await page.keyboard.press('Escape');
      assert.equal(await page.evaluate(() => window.scrollX), 0);
      await rows.first().getByRole('checkbox').check();
      assert.ok(await selectPage.evaluate((el) => el.indeterminate));
      await selectPage.press('Space');
      assert.match(await status.innerText(), /5 of 7 selected/);
      await next.click();
      assert.equal(await rows.count(), 2);
      assert.ok(await next.isDisabled());
      assert.equal(await selectPage.isChecked(), false);
      await page.getByRole('button', { name: 'Previous' }).click();
      assert.ok(await selectPage.isChecked());
      await page.getByRole('button', { name: 'Email', exact: true }).click();
      assert.ok(await page.locator('th[aria-sort=ascending]').isVisible());
      await page.getByRole('button', { name: 'Columns' }).press('Enter');
      const amount = page.getByRole('menuitemcheckbox', { name: 'Amount' });
      await amount.press('Space');
      assert.equal(await amount.getAttribute('aria-checked'), 'false');
      assert.ok(await page.getByRole('columnheader', { name: 'Amount' }).isHidden());
      await page.keyboard.press('Escape');
      const filter = page.getByRole('searchbox');
      await filter.fill('missing');
      assert.equal(await rows.count(), 0);
      assert.ok(await page.getByText('No results.').isVisible());
      assert.ok(await selectPage.isDisabled());
      await filter.fill('ken99');
      assert.equal(await rows.count(), 1);
      assert.ok(await rows.first().getByRole('checkbox').isChecked());
      const menu = rows.first().getByRole('button');
      await menu.press('Enter');
      await page.getByRole('menuitem', { name: 'Copy payment ID' }).click();
      assert.equal(await page.evaluate(() => navigator.clipboard.readText()), 'pay_104');
      await menu.press('Enter');
      await page.getByRole('menuitem', { name: 'Payment details' }).click();
      const panel = page.getByRole('dialog');
      assert.match(await panel.innerText(), /ken99@example.com/);
      await page.keyboard.press('Escape');
      await menu.and(page.locator(':focus')).waitFor();
      await filter.fill('');
      assert.match(await status.innerText(), /5 of 7 selected/);
    },
    { width: 320 }
  );
  await check(
    'drawer/delivery-time',
    async () => {
      const trigger = page.getByRole('button', { name: 'Open Drawer' });
      const choices = page.getByRole('radio');
      await trigger.press('Enter');
      assert.equal(await choices.count(), 5);
      await choices.nth(1).check();
      await page.keyboard.press('Escape');
      await trigger.and(page.locator(':focus')).waitFor();
      await trigger.click();
      assert.ok(await choices.first().isChecked());
      await choices.nth(2).check();
      await page.getByRole('button', { name: 'Confirm delivery time' }).click();
      await trigger.and(page.locator(':focus')).waitFor();
      assert.match(await page.locator('output').innerText(), /5:30 PM/);
      await trigger.click();
      assert.ok(await choices.nth(2).isChecked());
    },
    { width: 320 }
  );
  await check('drawer/snap-points', async () => {
    const trigger = page.getByRole('button', { name: 'Open Snap Drawer' });
    const panel = page.getByRole('dialog');
    await trigger.press('Enter');
    await panel.waitFor();
    const height = async () => Math.round((await panel.boundingBox()).height);
    const peek = await height();
    const handle = page.getByRole('button', { name: 'Expand drawer' });
    await handle.press('Enter');
    const tall = await height();
    assert.ok(tall > peek + 160);
    await page.getByRole('button', { name: 'Collapse drawer' }).press('Space');
    assert.equal(await height(), peek);
    const swipe = async (delta, cancel = false) => {
      const box = await handle.boundingBox();
      const x = box.x + box.width / 2,
        y = box.y + box.height / 2;
      const session = await page.context().newCDPSession(page);
      const touch = (type, dy) =>
        session.send('Input.dispatchTouchEvent', { type, touchPoints: dy === undefined ? [] : [{ x, y: y + dy }] });
      await touch('touchStart', 0);
      await touch('touchMove', delta / 2);
      const held = await height();
      assert.ok(Math.abs(held - peek) > 15);
      await touch('touchMove', delta);
      await touch(cancel ? 'touchCancel' : 'touchEnd');
      await session.detach();
    };
    await swipe(-220, true);
    assert.equal(await height(), peek);
    await swipe(-220);
    assert.equal(await height(), tall);
    await page.keyboard.press('Escape');
    await trigger.and(page.locator(':focus')).waitFor();
    await trigger.click();
    assert.equal(await height(), peek);
    await swipe(310);
    await trigger.and(page.locator(':focus')).waitFor();
  });
  await check('resizable/nested', async () => {
    const [outer, inner] = await page.getByRole('separator').all();
    assert.equal((await page.locator('.resizable').first().boundingBox()).width, 384);
    assert.equal(await inner.getAttribute('aria-valuenow'), '25');
    const pane = page.locator('.resizable-pane').first();
    const width = (await pane.boundingBox()).width;
    await inner.press('End');
    assert.equal(await inner.getAttribute('aria-valuenow'), '100');
    assert.equal((await pane.boundingBox()).width, width);
    await outer.press('ArrowLeft');
    assert.ok((await pane.boundingBox()).width < width);
    assert.equal(await outer.getAttribute('aria-valuenow'), '45');
    await inner.dblclick();
    assert.equal(await inner.getAttribute('aria-valuenow'), '50');
    assert.equal(await outer.getAttribute('aria-valuenow'), '45');
    const box = await inner.boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2, box.y + 55, { steps: 4 });
    await page.mouse.up();
    assert.ok(Number(await inner.getAttribute('aria-valuenow')) > 50);
    assert.equal(await outer.getAttribute('aria-valuenow'), '45');
  });
} finally {
  await browser.close();
}
assert.deepEqual(failures, []);
console.log('Copied component states, form recovery, clipboard and keyboard focus passed.');
