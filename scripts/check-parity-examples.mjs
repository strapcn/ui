import assert from 'node:assert/strict';
import { componentConsumer } from './component-consumer.mjs';

// The default CI run uses Chromium. Pass firefox or webkit for an additional engine.
const engine = process.argv[2] || 'chromium';
const { browser, page, check, reset, failures } = await componentConsumer(engine);
try {
  // A copied component can be mounted before its form exists. A cancelled reset
  // and a reset on a neighbouring form must both preserve the current feedback.
  for (const [id, change, selector, initial] of [
    ['otp-input/controlled', () => page.locator('[data-otp-set]').click(), '#otp-controlled-value', 'Value: empty'],
    ['input-group/textarea', () => page.locator('textarea').fill('Note'), '[aria-live]', '0/180 characters'],
    [
      'password-strength/basic',
      () => page.locator('#strength-phrase').fill('Example only 1234?!'),
      '#strength-help',
      'Type a made-up phrase.'
    ],
    ['range/rtl', () => page.getByRole('slider').first().press('ArrowLeft'), '[data-rtl-text=value]', '25 - 50'],
    ['datepicker/natural-language-picker', () => page.locator('#resolve-date').click(), '#relative-result', ''],
    ['checkbox/table', () => page.locator('[data-check-all]').click(), '#checkbox-table-status', '1 contact selected.'],
    [
      'combobox/multiple',
      async () => {
        const field = page.locator('#combo-frameworks');
        await field.fill('Sve');
        await field.press('Enter');
      },
      '.menu + [role=status]',
      ''
    ]
  ]) {
    await check(id, async () => {
      await page.evaluate(() => {
        const form = document.createElement('form');
        form.append(...document.body.children);
        document.body.append(form);
      });
      const status = page.locator(selector);
      await change();
      const edited = await status.textContent();
      assert.notEqual(edited, initial);
      await reset(true);
      assert.equal(await status.textContent(), edited);
      await page.evaluate(async () => {
        const other = document.createElement('form');
        document.body.append(other);
        other.reset();
        await new Promise((done) => setTimeout(done, 0));
        other.remove();
      });
      assert.equal(await status.textContent(), edited);
      await reset();
      assert.equal(await status.textContent(), initial);
      if (id === 'checkbox/table') assert.equal(await page.locator('tr.is-selected').count(), 1);
      if (id === 'combobox/multiple') assert.equal(await page.locator('.chip').count(), 1);
      // A form can keep reset events local without cancelling the native reset.
      await change();
      await page
        .locator('form')
        .evaluate((form) => form.addEventListener('reset', (e) => e.stopPropagation(), { once: true }));
      await reset();
      assert.equal(await status.textContent(), initial);
    });
  }
  await check(
    'combobox/clear-button',
    async () => {
      const clear = page.locator('[data-combobox-clear]');
      await clear.click();
      assert.ok(await clear.isHidden());
      await page
        .locator('form')
        .evaluate((form) => form.addEventListener('reset', (e) => e.stopPropagation(), { once: true }));
      await reset();
      assert.equal(await page.locator('#combo-clear').inputValue(), 'Next.js');
      assert.ok(await clear.isVisible());
    },
    { form: true }
  );
  for (const id of ['handle', 'vertical', 'rtl']) {
    await check(
      'resizable/' + id,
      async () => {
        const group = page.locator('.resizable').first();
        const { width, height } = await group.boundingBox();
        assert.deepEqual([width, height], [384, 208]);
        const separator = page.getByRole('separator').last();
        assert.equal(await separator.getAttribute('aria-valuenow'), '25');
        await separator.press(id === 'handle' ? 'ArrowRight' : 'ArrowDown');
        assert.equal(await separator.getAttribute('aria-valuenow'), '30');
      },
      { width: 768 }
    );
  }
  await check('otp-input/rtl', async () => {
    const code = page.getByLabel('رمز التحقق');
    assert.equal(await code.inputValue(), '123456');
    assert.equal((await page.locator('.otp-slots').boundingBox()).width, 192);
    assert.equal(await page.locator('.otp-separator').count(), 0);
    await code.press('Control+a');
    await code.pressSequentially('321');
    await page.locator('select').selectOption('he');
    assert.equal(await page.getByLabel('קוד אימות').inputValue(), '321');
  });
  await check('otp-input/separator', async () => {
    assert.equal(
      await page
        .locator('.otp-separator')
        .first()
        .evaluate((node) => getComputedStyle(node, '::before').width),
      '11px'
    );
  });
  await check('scroll-area/tags', async () => {
    const area = page.getByRole('region');
    assert.equal(await area.getByRole('listitem').count(), 50);
    assert.deepEqual(await area.evaluate((el) => [el.offsetWidth, el.offsetHeight, el.scrollHeight]), [192, 288, 1912]);
    await page.locator('select').selectOption('en');
    assert.equal(await area.getAttribute('dir'), 'ltr');
    assert.equal(await area.getByRole('heading').innerText(), 'Tags');
  });
  for (const id of ['horizontal', 'rtl']) {
    await check(
      'scroll-area/' + id,
      async () => {
        const region = page.getByRole('region');
        const { width, height } = await region.boundingBox();
        assert.deepEqual([width, height], [384, 458]);
        assert.equal(await region.locator('figure').count(), 3);
        await region.press(id === 'rtl' ? 'ArrowLeft' : 'ArrowRight');
        await page.waitForFunction(() => Math.abs(document.querySelector('[role=region]').scrollLeft) > 0);
      },
      { width: 768 }
    );
  }

  for (const id of ['block-start', 'block-end', 'textarea']) {
    await check('input-group/' + id, async () => {
      const input = page.locator('.input-group :is(input,textarea)').first();
      const width = (await page.locator('.input-group').first().boundingBox()).width;
      assert.ok((await input.boundingBox()).width >= width - 3, 'Control must fill the stacked group');
      await input.fill('1234.56');
      assert.equal(await input.inputValue(), '1234.56');
    });
  }
  await check('calendar/presets', async () => {
    for (const days of ['3', '14']) {
      await page.locator('[data-days="' + days + '"]').click();
      const date = await page.evaluate((n) => {
        const d = new Date();
        d.setDate(d.getDate() + Number(n));
        return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((v) => String(v).padStart(2, '0')).join('-');
      }, days);
      assert.equal(
        await page.evaluate(
          () => strapcn.Datepicker.getInstance(document.querySelector('#calendar-presets')).getSelectedDates()[0]
        ),
        date
      );
    }
  });
  await check('questionnaire/shortcuts', async () => {
    const radios = page.getByRole('radio');
    for (const [mode, key, value] of [
      ['numbers', '2', 'notes'],
      ['letters', 'a', 'design'],
      ['none', '2', 'design']
    ]) {
      await page.locator('select').selectOption(mode);
      await radios.first().press(key);
      assert.equal(await page.locator(':checked[type=radio]').inputValue(), value);
      assert.equal(
        await radios.first().getAttribute('aria-keyshortcuts'),
        { numbers: '1', letters: 'A', none: null }[mode]
      );
    }
  });
  await check('questionnaire/resume', async () => {
    const current = page.getByRole('progressbar');
    assert.equal(await current.getAttribute('aria-valuemax'), '3');
    assert.equal(await current.getAttribute('aria-valuenow'), '2');
    assert.equal(await page.locator('[name=source]:checked').inputValue(), 'notes');
    assert.equal(await page.getByRole('checkbox', { checked: true }).count(), 2);
    await page.getByRole('checkbox').last().press('Space');
    assert.equal(await page.getByRole('checkbox', { checked: true }).count(), 1);
    await page.getByRole('button', { name: 'Next' }).click();
    await page.getByRole('button', { name: 'Reset changes' }).click();
    await page.locator('[role=progressbar][aria-valuenow="2"]').waitFor();
    assert.equal(await current.getAttribute('aria-valuenow'), '2');
    assert.deepEqual(await page.locator('form').evaluate((form) => new FormData(form).getAll('delivery')), [
      'email',
      'meeting'
    ]);
  });

  // Step through each complete turn, then repeat it to catch stale timers, lost
  // syntax highlighting and duplicated list entries on subsequent runs.
  await page.clock.install({ time: new Date('2026-04-12T10:00:00Z') });
  await page.clock.pauseAt(new Date('2026-04-12T10:01:00Z'));
  for (const id of [
    'trace/reference',
    'chain-of-thought/usage',
    'plan/usage',
    'queue/usage',
    'sources/basic',
    'subagent/usage',
    'stack-trace/usage',
    'task/usage',
    'test-results/usage',
    'terminal/usage',
    'tool/usage',
    'reasoning/usage',
    'code-block/markdown',
    'code-block/streaming'
  ]) {
    await check(id, async () => {
      const replay = page.locator('[data-replay-button]');
      assert.equal(await page.getByRole('button', { name: 'Replay' }).count(), 1);
      assert.equal(await replay.count(), 1);
      const blocks = page.locator('[data-strapcn-code-block] pre code');
      const initial = await blocks.allTextContents();
      if (id === 'code-block/streaming') assert.equal(initial.length, 5);
      for (let run = 0; run < 2; run++) {
        await replay.press('Enter');
        const turn = page.locator('[data-replay]');
        assert.equal(await turn.getAttribute('aria-busy'), 'true');
        assert.ok(await replay.isDisabled());
        assert.equal(await replay.isVisible(), id === 'code-block/streaming');
        if (id === 'plan/usage') assert.match(await turn.innerText(), /0 of 4/);
        if (id === 'queue/usage') assert.match(await turn.innerText(), /4 to do/);
        await page.clock.runFor(id.startsWith('code-block/') ? 750 : 1200);
        if (id.startsWith('code-block/'))
          assert.ok(await turn.locator('[data-strapcn-copy-code]').first().isDisabled());
        if (id === 'task/usage') assert.equal(await turn.locator('details:visible').count(), 1);
        await page.clock.runFor(6700);
        assert.equal(await turn.getAttribute('aria-busy'), 'false');
        assert.ok(await replay.isEnabled());
        if (id === 'plan/usage') assert.match(await turn.innerText(), /4 of 4/);
        if (id === 'queue/usage') assert.match(await turn.innerText(), /4 completed/);
        if (id === 'task/usage') assert.equal(await turn.locator('details:visible').count(), 2);
        if (id === 'sources/basic') assert.equal(await turn.getByRole('link').count(), 3);
        if (id === 'tool/usage') assert.equal(await turn.locator('details').count(), 3);
        if (id === 'terminal/usage') assert.equal(await turn.locator('details[open]').count(), 0);
        if (id === 'test-results/usage') assert.match(await turn.innerText(), /5 tests, 1 failed/);
        if (!id.startsWith('code-block/')) assert.ok(await turn.locator('[data-answer]').isVisible());
        assert.deepEqual(await blocks.allTextContents(), initial);
        assert.equal(await turn.locator('[data-strapcn-copy-code]:disabled').count(), 0);
      }
    });
  }
  await page.clock.resume();

  // Subpixel item widths can leave the visibility observer on the previous item
  // during a smooth backwards scroll. Check the event paired with each transition.
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  for (const size of [384, 383]) {
    await check(
      'carousel/multiple',
      async () => {
        const root = page.locator('.carousel');
        await root.evaluate((el, size) => {
          el.style.width = size + 'px';
          el.addEventListener('slid.bs.carousel', (event) => {
            el.dataset.slid = (el.dataset.slid || '') + event.to;
          });
        }, size);
        await page.waitForFunction(() => document.querySelector('.carousel-item.active'));
        for (const [action, events] of [
          ['next', '1'],
          ['next', '12'],
          ['prev', '121']
        ]) {
          await root.locator('[data-bs-slide=' + action + ']').click();
          await page.waitForFunction((value) => {
            const root = document.querySelector('.carousel');
            return root.dataset.slid === value && !root.querySelector('.carousel-inner').style.scrollSnapType;
          }, events);
          assert.equal(
            await root
              .locator('.carousel-item')
              .evaluateAll((items) => items.findIndex((el) => el.classList.contains('active'))),
            Number(events.at(-1))
          );
        }
        const box = await root.locator('.carousel-inner').boundingBox();
        await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
        await page.mouse.down();
        await page.mouse.move(box.x + box.width / 2 - 52, box.y + box.height / 2, { steps: 6 });
        await page.mouse.up();
        await page.waitForFunction(() => {
          const track = document.querySelector('.carousel-inner');
          const active = track.querySelector('.active');
          return (
            !track.style.scrollSnapType &&
            active === track.children[2] &&
            Math.abs(active.getBoundingClientRect().left - track.getBoundingClientRect().left) < 1
          );
        });
        assert.equal(await root.getAttribute('data-slid'), '1212');
      },
      { width: 1024, layout: size === 383 ? 'font-size:18px;' : '' }
    );
  }
  await page.emulateMedia({ reducedMotion: 'reduce' });

  await check(
    'data-table/payments-rtl',
    async () => {
      const visible = page.locator('tr[data-payment]:visible');
      const all = page.locator('thead input');
      assert.equal(await visible.count(), 5);
      await all.press('Space');
      assert.equal(await page.locator('tbody input:checked').count(), 5);
      await page.locator('[data-sort]').click();
      assert.match(await visible.first().innerText(), /abe45/);
      await page.locator('[data-sort]').click();
      assert.match(await visible.first().innerText(), /silas22/);
      await page.getByRole('searchbox').fill('ken99');
      assert.equal(await visible.count(), 1);
      await page.locator('[aria-controls*=columns]').click();
      await page.locator('[data-column="1"]').press('Space');
      await page.keyboard.press('Escape');
      assert.ok(await visible.first().locator('td').nth(1).isHidden());
      for (const action of ['customer', 'payment-details']) {
        await visible.first().getByRole('button').click();
        await page.locator('[data-' + action + ']:visible').press('Enter');
        await page.getByRole('dialog').waitFor();
        assert.match(await page.getByRole('dialog').innerText(), /ken99/);
        await page.keyboard.press('Escape');
        await page.locator('dialog[open]').waitFor({ state: 'detached' });
      }
      await page.getByRole('searchbox').click();
      await page.getByRole('searchbox').fill('none');
      assert.ok(await page.locator('[data-table-empty]').isVisible());
      assert.ok(await all.isDisabled());
    },
    { rtl: true, width: 760 }
  );
  await check(
    'card/spacing',
    async () => {
      assert.equal(await page.locator('input').count(), 2);
      for (const [index, height] of [357, 377, 397, 437].entries()) {
        await page.locator('[data-card-spacing]').nth(index).click();
        const box = await page.locator('article').boundingBox();
        assert.equal(box.width, 384);
        assert.ok(Math.abs(box.height - height) < 2, box.height + 'px');
      }
    },
    { width: 800 }
  );
  await check(
    'card/login-rtl',
    async () => {
      await page.locator('[type=email]').fill('demo@example.com');
      await page.locator('[type=password]').fill('example');
      await page.locator('[type=submit]').click();
      assert.ok(await page.getByRole('status').isVisible());
    },
    { rtl: true }
  );
  await check('card/terms', async () => {
    const region = page.getByRole('region');
    assert.ok(await region.evaluate((el) => el.scrollHeight > el.clientHeight));
    await region.press('End');
    await page.getByRole('button', { name: 'Accept' }).click();
    assert.match(await page.getByRole('status').innerText(), /accepted/i);
  });
  await check(
    'chart/rtl',
    async () => {
      const buttons = page.locator('[data-chart-series]');
      await buttons.last().click();
      assert.match(await buttons.last().innerText(), /هش/);
      assert.match(await page.locator('.chart-point').first().getAttribute('aria-label'), /الاثنين/);
    },
    { rtl: true }
  );
  await check('chart/a-chart-card-with-a-summary-table', async () => {
    await page.locator('.chart-series').evaluate((el) => {
      const title = document.createElement('span');
      title.id = 'series-heading';
      title.textContent = 'Series';
      el.before(title);
      el.removeAttribute('aria-label');
      el.setAttribute('aria-labelledby', title.id);
    });
    await page.locator('[data-chart-series=fragile]').click();
    assert.equal(await page.locator('.chart-bars').getAttribute('aria-label'), 'Fragile');
  });
  await check(
    'chart/quarter',
    async () => {
      await page.locator('summary').click();
      const rows = page.locator('tbody tr');
      assert.equal(await rows.count(), 91);
      assert.deepEqual(await rows.first().locator('th,td').allTextContents(), ['Apr 1', '52', '41']);
      assert.ok(await page.locator('select').isHidden());
      assert.ok(await page.locator('[data-series]').first().isHidden());
    },
    { exampleScript: false }
  );
  await check(
    'chart/quarter',
    async () => {
      assert.equal(await page.locator('[data-day]').count(), 30);
      await page.locator('select').selectOption('91');
      assert.equal(await page.locator('[data-day]').count(), 91);
      await page.locator('[data-series]').last().press('Space');
      const bars = page.locator('[data-day]');
      await bars.first().press('End');
      assert.equal(await bars.last().evaluate((el) => el === document.activeElement), true);
      await page.locator('select').selectOption('30');
      assert.equal(await bars.count(), 30);
      await page.locator('select').selectOption('7');
      assert.equal(await bars.count(), 7);
      await reset(true);
      assert.equal(await bars.count(), 7);
      await reset();
      assert.equal(await bars.count(), 30);
      assert.equal(await page.locator('tbody tr').count(), 30);
      assert.equal(await page.locator('[data-series=desktop]').getAttribute('aria-pressed'), 'true');
    },
    { width: 320, form: true }
  );

  await check('datepicker/natural-language-picker', async () => {
    for (const [text, offset] of [
      ['in 3 days', 3],
      ['next week', 7],
      ['tomorrow', 1]
    ]) {
      await page.locator('#relative-date').fill(text);
      const expected = await page.evaluate((days) => {
        const d = new Date();
        d.setDate(d.getDate() + days);
        return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
      }, offset);
      assert.equal(await page.locator('#relative-result').innerText(), 'Selected ' + expected);
    }
    await page.locator('#relative-date').fill('in 3 days earlier');
    assert.equal(await page.locator('#picker-resolved').inputValue(), '');
    assert.equal(await page.locator('[data-open-calendar]').count(), 1);
    await page.locator('[data-open-calendar]').click();
    await page.locator('[data-vc-date-btn]:visible').first().waitFor();
  });
  for (const id of ['date-of-birth', 'time-picker']) {
    await check('datepicker/' + id, async () => {
      const trigger = page.locator('[data-open-calendar]');
      assert.equal(await trigger.count(), 1);
      await trigger.press('Enter');
      await page.locator('[data-vc-date-btn]:visible').first().waitFor();
      if (id === 'date-of-birth') assert.ok((await page.locator('select:visible').count()) >= 2);
      else assert.equal(await page.locator('[type=time]').getAttribute('step'), '1');
      await page.keyboard.press('Escape');
    });
  }
  for (const id of [
    'field/payment',
    'field/payment-rtl',
    'label/payment',
    'input/form-submission',
    'input/field-group',
    'field/responsive-layout'
  ]) {
    await check(
      id,
      async () => {
        const form = page.locator('form');
        assert.equal(await form.locator('[type=submit]').count(), 1);
        assert.equal(await form.locator('[type=reset]').count(), 1);
        if (id.includes('payment')) {
          assert.equal(await form.locator('select').count(), 2);
          assert.ok(await form.locator('[type=checkbox]').isChecked());
          assert.ok(
            await form
              .locator('input,textarea,select')
              .evaluateAll((nodes) => nodes.every((n) => n.labels.length && !n.name))
          );
          await form.locator('textarea').fill('demo');
          await form.locator('[type=reset]').click();
          assert.equal(await form.locator('textarea').inputValue(), '');
        } else if (id === 'input/form-submission') {
          assert.equal(await form.locator('select option:not([disabled])').count(), 3);
          assert.equal(await form.locator('[type=tel]').count(), 1);
        }
        await form.evaluate((el) => {
          el.noValidate = true;
          el.requestSubmit();
        });
        assert.ok(await form.locator('[role=status]').isVisible());
      },
      { rtl: id.endsWith('rtl') }
    );
  }
  await check('field/slider', async () => {
    const handles = page.getByRole('slider');
    assert.equal(await handles.count(), 2);
    await handles.first().press('ArrowRight');
    await handles.last().press('ArrowLeft');
    assert.match(await page.locator('output').innerText(), /210.*790/);
  });
  await check('field/notifications', async () => {
    const choices = page.getByRole('checkbox');
    assert.equal(await choices.count(), 3);
    assert.ok((await choices.first().isDisabled()) && (await choices.first().isChecked()));
    for (const index of [1, 2]) {
      const item = choices.nth(index);
      const before = await item.isChecked();
      await item.press('Space');
      assert.equal(await item.isChecked(), !before);
    }
  });
  await check('input-group/dropdown', async () => {
    const triggers = page.locator('[data-bs-toggle=menu]');
    assert.equal(await triggers.count(), 2);
    for (const trigger of await triggers.all()) {
      await trigger.press('Enter');
      await page.getByRole('menu').waitFor();
      await page.keyboard.press('Escape');
      await page.getByRole('menu').waitFor({ state: 'hidden' });
      assert.ok(await trigger.evaluate((el) => el === document.activeElement));
    }
    await triggers.last().click();
    await page.getByRole('menuitem', { name: 'Blog' }).click();
    assert.match(await triggers.last().innerText(), /Blog/);
  });
  await check('input-group/custom-input', async () => {
    const textarea = page.locator('textarea');
    assert.equal(await textarea.count(), 1);
    const height = (await textarea.boundingBox()).height;
    await textarea.fill('line\n'.repeat(6) + 'last');
    assert.ok((await textarea.boundingBox()).height >= 150);
    assert.ok((await textarea.boundingBox()).height > height);
    await page.getByRole('button', { name: 'Submit' }).click();
    assert.equal(await textarea.inputValue(), '');
    assert.equal((await textarea.boundingBox()).height, height);
  });
  await check('input-group/button', async () => {
    const star = page.getByRole('button', { name: 'Favorite' });
    assert.equal(await star.count(), 1);
    await star.press('Enter');
    assert.equal(await star.getAttribute('aria-pressed'), 'true');
    await page.getByRole('button', { name: 'Information' }).click();
    await page.getByRole('dialog').waitFor();
    await page.keyboard.press('Escape');
  });
  await check('input-group/editor', async () => {
    const field = page.locator('textarea');
    await field.fill('line 1\nline 2');
    assert.match(await page.locator('output').innerText(), /2.*7/);
    await page.getByRole('button', { name: 'Run' }).click();
    assert.match(await page.locator('[role=status]').innerText(), /preview/i);
  });
  for (const [id, action] of [
    ['block-start', 'Copy'],
    ['block-end', 'Post']
  ]) {
    await check('input-group/' + id, async () => {
      const button = page.getByRole('button', { name: action });
      assert.equal(await button.count(), 1);
      assert.equal(await page.locator('textarea').count(), 1);
      assert.equal(await page.locator('input').count(), 1);
      if (action === 'Post') {
        await page.locator('textarea').fill('A post');
        await button.click();
        assert.equal(await page.locator('textarea').inputValue(), '');
      }
    });
  }

  for (const id of [
    'basic',
    'sides',
    'radio',
    'destructive',
    'groups',
    'icons',
    'checkboxes',
    'shortcuts',
    'submenu',
    'rtl',
    'a-route-area-with-a-context-menu'
  ]) {
    await check(
      'context-menu/' + id,
      async () => {
        const trigger = page.locator('[data-bs-toggle=context-menu]').first();
        const { width, height } = await trigger.boundingBox();
        assert.equal(width, id === 'sides' ? 184 : 320);
        assert.ok(Math.abs((width * 9) / 16 - height) < 1);
        await trigger.press('Shift+F10');
        await page.locator('.menu.show').first().waitFor();
        if (id === 'basic') {
          assert.equal(await page.getByRole('menuitemcheckbox').count(), 2);
          assert.ok((await page.getByRole('menuitemradio').count()) >= 2);
        }
        await page.keyboard.press('Escape');
      },
      { width: 900 }
    );
  }
  for (const id of ['basic', 'icons', 'submenu', 'checkboxes-and-radio', 'rtl']) {
    await check(
      'menubar/' + id,
      async () => {
        const bar = page.locator('.menubar');
        assert.equal((await bar.boundingBox()).width, 288);
        if (id === 'checkboxes-and-radio') {
          await bar.locator('[data-bs-toggle=menu]').filter({ hasText: 'Format' }).click();
          const strike = page.getByRole('menuitemcheckbox', { name: 'Strikethrough' });
          assert.equal(await strike.getAttribute('aria-checked'), 'true');
          await strike.press('Space');
          assert.equal(await strike.getAttribute('aria-checked'), 'false');
          await page.keyboard.press('Escape');
        }
      },
      { width: 720 }
    );
  }
  await check('menu/reference', async () => {
    await page.locator('[data-bs-toggle=menu]').press('Enter');
    for (const name of ['Team', 'New Team', 'GitHub', 'Support', 'API', 'Log out'])
      assert.ok(await page.getByText(name, { exact: true }).isVisible(), name);
    assert.ok(await page.getByText('API', { exact: true }).isDisabled());
    for (const hint of ['⌘+T', '⇧⌘Q']) assert.ok(await page.getByText(hint, { exact: true }).isVisible());
  });
  await check(
    'carousel/numbered',
    async () => {
      const first = page.locator('.carousel-item').first();
      assert.equal(await page.locator('.carousel-item').count(), 5);
      const { width, height } = await first.boundingBox();
      assert.deepEqual([width, height], [320, 352]);
      await page.getByRole('button', { name: 'Next' }).click();
      await page.waitForFunction(() => document.querySelector('.carousel-item.active')?.textContent.trim() === '2');
    },
    { width: 780 }
  );
  await check('drawer/rounded', async () => {
    const trigger = page.locator('[data-bs-toggle=drawer]');
    await trigger.press('Enter');
    const drawer = page.locator('dialog[open]');
    await drawer.waitFor();
    assert.equal(await drawer.evaluate((el) => getComputedStyle(el).borderTopLeftRadius), '16px');
    await page.keyboard.press('Escape');
    await page.locator('dialog[open]').waitFor({ state: 'detached' });
  });
  await check('toasts/types', async () => {
    assert.equal(await page.locator('[data-show-toast]').count(), 5);
    for (const button of await page.locator('[data-show-toast]').all()) {
      await button.click();
      const toast = page.locator('.toast.show');
      await toast.waitFor();
      await toast.locator('.btn-close').click();
      await toast.waitFor({ state: 'hidden' });
    }
  });
  await check('questionnaire/branches', async () => {
    const progress = page.getByRole('progressbar');
    assert.equal(await progress.getAttribute('aria-valuemax'), '2');
    await page.getByRole('radio', { name: 'Cloud' }).check();
    assert.equal(await progress.getAttribute('aria-valuemax'), '3');
    await page.getByRole('button', { name: 'Next' }).click();
    await page.getByRole('radio').first().check();
    await page.getByRole('button', { name: 'Previous' }).click();
    await page.getByRole('radio', { name: 'Local' }).check();
    assert.equal(await progress.getAttribute('aria-valuemax'), '2');
    assert.equal(await page.locator('form').evaluate((form) => new FormData(form).has('region')), false);
  });
  for (const id of ['tool/approval', 'confirmation/interactive']) {
    await check(id, async () => {
      const send = page.getByRole('button', { name: 'Send message' });
      assert.equal(await send.count(), 1);
      for (const choice of ['Deny', 'Approve']) {
        await send.press('Enter');
        await page
          .getByRole('button', { name: new RegExp(choice) })
          .first()
          .press('Enter');
        const status = page.locator('[data-result]');
        await page.waitForFunction(() => document.querySelector('[data-result]').textContent.length > 0);
        assert.match(await status.innerText(), choice === 'Deny' ? /Denied/ : /Approved/);
        await page.getByRole('button', { name: 'Reset' }).click();
        assert.ok(await send.isVisible());
        assert.equal(await status.innerText(), '');
      }
    });
  }
  for (const [slug, value] of [
    ['animating-new-messages', 'slide'],
    ['jumping-to-messages', '3'],
    ['opening-saved-threads', 'start'],
    ['anchoring-turns', 'assistant']
  ]) {
    await check('message-scroller/' + slug, async () => {
      const choice = page.locator('select');
      assert.equal(await choice.count(), 1);
      await choice.selectOption(value);
      await page.locator('[data-action]').click();
      assert.ok((await page.locator('output').last().innerText()).length > 0);
      if (value === 'start')
        assert.equal(await page.locator('[data-message-scroller-viewport]').evaluate((el) => el.scrollTop), 0);
      if (value === 'assistant') assert.match(await page.locator('[data-message-id]').last().innerText(), /Reply/);
    });
  }
  await check('message-scroller/keeping-context-visible', async () => {
    const range = page.getByRole('slider');
    assert.equal(await range.count(), 1);
    assert.equal(await range.inputValue(), '64');
    await range.press('ArrowRight');
    await page.locator('[data-action]').click();
    assert.match(await page.locator('output').last().innerText(), /72 px/);
  });
  await check('message-scroller/tracking-the-readers-position', async () => {
    assert.equal(await page.locator('summary').count(), 1);
    await page.locator('summary').click();
    const links = page.locator('details button');
    assert.equal(await links.count(), 4);
    await links.first().click();
    assert.match(await page.locator('output').last().innerText(), /message 1/);
  });
  await check('spinner/input-group', async () => {
    assert.equal(await page.locator('textarea:disabled').count(), 1);
    assert.ok(await page.getByRole('button', { name: 'Send' }).isDisabled());
  });
  await check('prompt-input/model-and-effort', async () => {
    const file = page.locator('input[type=file]');
    assert.equal(await file.count(), 1);
    await file.setInputFiles({ name: 'sample.txt', mimeType: 'text/plain', buffer: Buffer.from('demo') });
    assert.match(await page.locator('[data-file-name]').innerText(), /sample.txt/);
  });

  await check('calendar/persian', async () => {
    assert.equal(await page.getByRole('gridcell').count(), 42);
    assert.equal(await page.getByRole('row').count(), 6);
    const focus = page.locator('#persian-days button[tabindex="0"]');
    await focus.press('ArrowLeft');
    await focus.press('Space');
    assert.equal(await focus.getAttribute('aria-pressed'), 'true');
    assert.equal(await page.locator('[role=gridcell][aria-selected=true]').count(), 1);
  });
  await check(
    'input-group/rtl',
    async () => {
      const post = page.locator('textarea');
      assert.equal(await post.count(), 1);
      await post.fill('اختبار');
      await page.locator('select').selectOption('en');
      assert.match(await page.locator('output').innerText(), /6.*280/);
      await page.getByRole('button', { name: 'Post' }).click();
      assert.equal(await post.inputValue(), '');
      await page.locator('select').selectOption('he');
      assert.equal(await page.locator('[data-input-group-rtl]').getAttribute('dir'), 'rtl');
    },
    { rtl: true }
  );
  await check('field/fieldset', async () => {
    assert.equal(await page.locator('input[autocomplete]').count(), 3);
    assert.equal(await page.getByRole('radio').count(), 3);
  });
  await check('field/checkbox-radio-and-switch', async () => {
    assert.equal(await page.locator('input[type=radio]').count(), 3);
    assert.equal(await page.getByRole('checkbox').count(), 5);
    assert.ok(await page.getByRole('checkbox', { name: 'Sync settings' }).isChecked());
  });
  for (const id of [
    'model-selector/in-a-prompt-input',
    'prompt-input/model-and-effort',
    'suggestion/with-prompt-input'
  ]) {
    await check(id, async () => {
      const file = page.locator('input[type=file]');
      assert.equal(await file.count(), 1);
      if (id.startsWith('suggestion')) assert.equal(await page.locator('.strapcn-suggestion').count(), 6);
      else assert.equal(await page.locator('select[name=model] optgroup').count(), 2);
      await file.setInputFiles({ name: 'demo.txt', mimeType: 'text/plain', buffer: Buffer.from('demo') });
      await page.getByRole('button', { name: 'Remove', exact: true }).click();
      assert.equal(await file.evaluate((el) => el.files.length), 0);
    });
  }
  await check('card/compact', async () => {
    assert.equal(await page.getByRole('listitem').count(), 3);
    assert.equal((await page.locator('article').boundingBox()).width, 320);
    await page.getByRole('button', { name: 'Set up scheduled reports' }).click();
    assert.match(await page.getByRole('status').innerText(), /scheduled/i);
  });
  await check('card/image', async () => {
    assert.equal(await page.getByText('Featured', { exact: true }).count(), 1);
    await page.getByRole('button', { name: 'View event' }).click();
    assert.ok(await page.getByRole('status').isVisible());
  });
  await check('item/media', async () => {
    assert.equal(await page.getByRole('button', { name: 'Review' }).count(), 1);
    await page.getByRole('button', { name: 'Invite' }).press('Enter');
    assert.match(await page.getByRole('status').innerText(), /invitation/i);
    assert.ok(await page.getByRole('link').first().isVisible());
  });
  await check('item/people', async () => {
    await page.getByRole('button', { name: 'Select' }).click();
    const choices = page.getByRole('menuitemradio');
    assert.equal(await choices.count(), 3);
    await choices.last().press('Enter');
    assert.match(await page.getByRole('status').innerText(), /Sam/);
  });

  await check(
    'code-block/wrap',
    async () => {
      const code = page.locator('pre code').first();
      const glyph = await code.evaluate((el) => {
        const probe = document.createElement('span');
        probe.textContent = '0'.repeat(20);
        probe.style.cssText = 'position:absolute;white-space:pre';
        el.append(probe);
        const width = probe.getBoundingClientRect().width / 20;
        probe.remove();
        return width;
      });
      // Firefox rounds the adjusted Consolas size to 15px on Windows (8.25px per digit).
      const tolerance = engine === 'firefox' ? 0.16 : 0.12;
      assert.ok(Math.abs(glyph - 8.4) < tolerance, '20 zeros averaged ' + glyph + 'px');
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320);
      await page.setViewportSize({ width: 520, height: 800 });
      assert.ok(Math.abs((await page.locator('pre').last().boundingBox()).height - 146) < 2);
    },
    { width: 320 }
  );
  await check(
    'field/payment-rtl',
    async () => {
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 271);
      const box = page.getByRole('checkbox');
      await box.click();
      assert.equal(await box.isChecked(), false);
    },
    { width: 271 }
  );
  await check(
    'datepicker/time-picker',
    async () => {
      const date = page.locator('[data-open-calendar]');
      const time = page.locator('input[type=time]');
      const dateBox = await date.boundingBox();
      const timeBox = await time.boundingBox();
      assert.ok(Math.abs(dateBox.y - timeBox.y) < 2, 'Time and date belong on the same line');
      assert.ok(Math.abs(dateBox.width - 210) < 1);
      await date.click();
      await page.locator('[data-vc-date-month=current] [data-vc-date-btn]:visible').first().click();
      assert.match(
        await page.evaluate(() => new FormData(document.querySelector('form')).get('meeting')),
        /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/
      );
      await reset();
      assert.equal(await page.evaluate(() => new FormData(document.querySelector('form')).get('meeting')), '');
    },
    { width: 900, form: true }
  );
  await page.clock.setFixedTime(new Date('2026-12-29T12:00:00Z'));
  await check('calendar/presets', async () => {
    for (const [key, iso] of [
      ['14', '2027-01-12'],
      ['0', '2026-12-29'],
      ['3', '2027-01-01']
    ]) {
      await page.locator('[data-days="' + key + '"]').click();
      assert.equal(
        await page.locator('[data-vc-date="' + iso + '"][data-vc-date-selected][data-vc-date-month=current]').count(),
        1,
        'Selected day must be in the displayed month ' + iso
      );
    }
  });
  await check('datepicker/natural-language-picker', async () => {
    const phrase = page.locator('#relative-date');
    for (const [weekday, iso] of [
      ['Friday', '2027-01-08'],
      ['Sunday', '2027-01-10'],
      ['Monday', '2027-01-04']
    ]) {
      await phrase.fill('next ' + weekday);
      assert.equal(await page.locator('#relative-result').innerText(), 'Selected ' + iso);
    }
    await page.locator('[data-open-calendar]').click();
    await page.locator('[data-vc-date="2027-01-04"][data-vc-date-selected][data-vc-date-month=current]').waitFor();
  });

  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await check(
    'stack-trace/usage',
    async () => {
      const summary = page.locator('summary').first();
      const width = await summary.evaluate(async (el) => {
        const icon = el.querySelector('.strapcn-trace-chevron');
        const baseline = document.documentElement.scrollWidth;
        getComputedStyle(icon).transform;
        el.click();
        getComputedStyle(icon).transform;
        for (const anim of icon.getAnimations()) {
          anim.pause();
          anim.currentTime = anim.effect.getComputedTiming().duration / 4;
        }
        await new Promise((resolve) => requestAnimationFrame(resolve));
        return [baseline, document.documentElement.scrollWidth];
      });
      assert.deepEqual(width, [320, 320]);
    },
    { width: 320 }
  );
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await check(
    'carousel/numbered',
    async () => {
      const track = await page.locator('.carousel-inner').boundingBox();
      for (const control of await page.locator('[data-bs-slide]').all()) {
        const box = await control.boundingBox();
        assert.ok(Math.abs(box.y + box.height / 2 - (track.y + track.height / 2)) < 1, 'Center controls on the track');
      }
    },
    { width: 780 }
  );
  for (const id of [
    'chart/quarter',
    'label/payment',
    'field/payment',
    'field/payment-rtl',
    'input/form-submission',
    'questionnaire/shortcuts',
    'message-scroller/jumping-to-messages',
    'message-scroller/opening-saved-threads',
    'message-scroller/animating-new-messages',
    'message-scroller/anchoring-turns'
  ]) {
    await check(
      id,
      async () => {
        const selects = page.locator('select');
        assert.ok(await selects.count());
        for (const select of await selects.all()) {
          const [height, radius] = await select.evaluate((el) => [
            el.offsetHeight,
            parseFloat(getComputedStyle(el).borderTopLeftRadius)
          ]);
          assert.equal(height, 32);
          assert.equal(radius, 10);
        }
      },
      { width: 320 }
    );
  }
  for (const rtl of [true, false]) {
    await check(
      'field/payment-rtl',
      async () => {
        const year = page.locator('#field-payment-rtl-year');
        await year.selectOption('2036');
        // A nested LTR control must revert to its own inline end even in an RTL form.
        for (const dir of ['rtl', 'ltr']) {
          const metrics = await year.evaluate((el, dir) => {
            if (dir === 'ltr') el.dir = dir;
            const style = getComputedStyle(el);
            const context = document.createElement('canvas').getContext('2d');
            context.font = style.fontSize + ' ' + style.fontFamily;
            const arrow = parseFloat(style.backgroundSize);
            const start = parseFloat(style.paddingInlineStart);
            const end = parseFloat(style.paddingInlineEnd);
            return {
              left: parseFloat(style.backgroundPositionX) === 12,
              reserved: end >= 12 + arrow,
              fits: el.clientWidth - start - end >= context.measureText(el.selectedOptions[0].text).width
            };
          }, dir);
          assert.deepEqual(metrics, { left: dir === 'rtl', reserved: true, fits: true });
        }
      },
      { rtl, width: 320 }
    );
    await check(
      'data-table/payments-rtl',
      async () => {
        const [heading, amount] = await page
          .locator('thead th:nth-child(4), tbody tr:first-child td:nth-child(4)')
          .evaluateAll((cells) =>
            cells.map((cell) => {
              const range = document.createRange();
              range.selectNodeContents(cell);
              return range.getBoundingClientRect().right;
            })
          );
        assert.ok(
          Math.abs(heading - amount) < 1,
          'Currency values should line up with their header. Got ' + heading + ' and ' + amount
        );
      },
      { rtl, width: 730 }
    );
  }
} finally {
  await browser.close();
}
assert.deepEqual(failures, []);
console.log('Parity example interactions passed in ' + engine + '.');
