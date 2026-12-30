import { routeCdn, cdn } from './route-cdn.mjs';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import { chromium } from 'playwright';

const dist = path.resolve(process.argv[2] || 'apps/docs/dist');
const origin = 'http://127.0.0.1:4388';
const channel = process.env.STRAPCN_BROWSER_CHANNEL;
const browser = await chromium.launch(channel ? { channel } : {});
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, reducedMotion: 'reduce' });
page.setDefaultTimeout(3400);
const failures = [];
const errors = [];
page.on('pageerror', (error) => errors.push(error.message));
await page.route('**/*', (route) => {
  const url = new URL(route.request().url());
  const file = path.join(dist, url.pathname, url.pathname.endsWith('/') ? 'index.html' : '');
  if (url.origin !== origin || !file.startsWith(dist + path.sep) || !existsSync(file)) return route.abort();
  return route.fulfill({ path: file });
});
await routeCdn(page);
const preview = (id) => page.goto(origin + '/previews/components/' + id + '.html');
async function test(name, run) {
  errors.length = 0;
  try {
    await run();
    assert.deepEqual(errors, [], 'unexpected script errors');
  } catch (error) {
    failures.push(name + ' — ' + [error.message, ...errors].join(' '));
  }
}

async function copied(ids, edition, wrap = (html) => html) {
  const sources = ids.map((id) => readFileSync(path.join(dist, 'previews/components/' + id + '.html'), 'utf8'));
  const stem = cdn + 'strapcn' + (edition === 'full' ? '' : '.' + edition) + '.min';
  const contents = sources.map((html) => html.match(/<main[^>]*>([\s\S]*?)<\/main>/)[1]);
  const scripts = sources.flatMap((html) =>
    [...html.split('</main>')[1].matchAll(/<script>([\s\S]*?)<\/script>/g)]
      .filter(([, js]) => !js.includes('strapcn:preview-height'))
      .map(([tag]) => tag)
  );
  await page.goto('about:blank');
  await page.setContent(`<!doctype html><base href="${origin}/"><link rel="stylesheet" href="${stem}.css">
    <body class="strapcn">${wrap(contents.join('\n'))}<script src="${stem}.js"></script>${scripts.join('\n')}</body>`);
}

try {
  await test('Nested drawers keep parents open and return focus one level at a time', async () => {
    assert.ok(existsSync(path.join(dist, 'previews/components/drawer/nested.html')));
    await preview('drawer/nested');
    const dialogs = page.locator('dialog.drawer');
    assert.equal(await dialogs.count(), 4);
    const openers = page.getByRole('button', { name: /^Open .*Drawer$/, includeHidden: true });
    for (let i = 0; i < 4; i++) {
      await openers.nth(i).press('Enter');
      await dialogs.nth(i).waitFor();
      assert.equal(await page.locator('dialog:modal').count(), i + 1);
      assert.ok(await dialogs.nth(i).evaluate((dialog) => dialog.contains(document.activeElement)));
    }
    const first = await dialogs.first().boundingBox();
    const front = await dialogs.last().boundingBox();
    assert.ok(first.y < front.y && first.width < front.width, 'Parent should peek out above the child');
    for (let i = 3; i >= 0; i--) {
      if (i === 1) await dialogs.nth(i).getByRole('button', { name: 'Close' }).click();
      else await page.keyboard.press('Escape');
      await dialogs.nth(i).waitFor({ state: 'hidden' });
      await page.waitForFunction((depth) => document.querySelectorAll('dialog:modal').length === depth, i);
      assert.equal(await page.locator('dialog:modal').count(), i);
      assert.ok(await openers.nth(i).evaluate((button) => button === document.activeElement));
    }
  });

  await test('An appointment submits its date and both editable times with seconds', async () => {
    await preview('calendar/date-and-time-picker');
    const start = page.getByLabel('Start Time');
    const end = page.getByLabel('End Time');
    assert.equal(await page.locator('input[type=time]:visible').count(), 2);
    assert.equal(await start.inputValue(), '10:30:00');
    assert.equal(await end.inputValue(), '12:30:00');
    for (const dir of ['rtl', 'ltr']) {
      await page.locator('form').evaluate((form, dir) => (form.dir = dir), dir);
      for (const field of [start, end]) {
        const padding = await field.evaluate((input) => parseFloat(getComputedStyle(input).paddingLeft));
        assert.ok(padding >= 24, 'Leave space on the left for the native clock in ' + dir);
      }
    }
    const day = page.locator('[data-vc-date-month=current]').nth(10);
    await day.locator('button').click();
    await start.fill('09:15:22');
    await end.fill('11:30:12');
    assert.deepEqual(await page.locator('form').evaluate((form) => Object.fromEntries(new FormData(form))), {
      appointment: await day.getAttribute('data-vc-date'),
      start_time: '09:15:22',
      end_time: '11:30:12'
    });
  });

  await test('Calendar week numbers follow Sunday weeks across year boundaries', async () => {
    await preview('calendar/week-numbers');
    const rows = page.locator('[data-week-number]:visible');
    const weeks = () =>
      rows.evaluateAll((all) => all.map((el) => getComputedStyle(el, '::before').content.replaceAll('"', '')));
    assert.deepEqual(await weeks(), ['01', '02', '03', '04', '05']);
    const date = page.locator('[name=week_day]');
    assert.equal(await date.inputValue(), '2026-01-12');
    const arrows = page.locator('[data-vc-arrow]');
    await arrows.first().click();
    assert.deepEqual(await weeks(), ['49', '50', '51', '52', '01']);
    await arrows.last().click();
    await arrows.last().click();
    assert.deepEqual(await weeks(), ['06', '07', '08', '09']);
    assert.equal(await date.inputValue(), '2026-01-12');
  });

  await test('Vertical carousel advances one card, keeps two visible and stops at either end', async () => {
    assert.ok(existsSync(path.join(dist, 'previews/components/carousel/orientation.html')));
    await preview('carousel/orientation');
    const track = page.locator('[data-vertical-track]');
    const previous = page.getByRole('button', { name: /Previous/ });
    const next = page.getByRole('button', { name: /Next/ });
    assert.equal(await track.count(), 1);
    const pair = () =>
      track.evaluate((el) => {
        const box = el.getBoundingClientRect();
        return [...el.children]
          .filter((card) => {
            const rect = card.getBoundingClientRect();
            return rect.top >= box.top - 1 && rect.bottom <= box.bottom + 1;
          })
          .map((card) => card.innerText.trim())
          .join('');
      });
    assert.equal(await pair(), '12');
    assert.ok(await previous.isDisabled());
    for (const visible of ['23', '34', '45']) {
      await next.click();
      assert.equal(await pair(), visible);
    }
    assert.ok(await next.isDisabled());
    await track.press('ArrowUp');
    assert.equal(await pair(), '34');
    await previous.click();
    assert.equal(await pair(), '23');
    await track.press('Home');
    assert.equal(await pair(), '12');
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    try {
      await track.focus();
      for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowDown');
      await page.waitForFunction(() => {
        const el = document.querySelector('[data-vertical-track]');
        return el.scrollTop + el.clientHeight >= el.scrollHeight - 1;
      });
      assert.equal(await pair(), '45');
    } finally {
      await page.emulateMedia({ reducedMotion: 'reduce' });
    }
  });

  await test('Chart tooltip examples show each label, series and value without hover', async () => {
    assert.ok(existsSync(path.join(dist, 'previews/components/chart/tooltip.html')));
    await preview('chart/tooltip');
    const samples = page.locator('figure:visible');
    assert.equal(await samples.count(), 4);
    const text = await page.locator('main').innerText();
    for (const label of [
      'Label',
      'Name',
      'Indicator',
      'Page Views',
      'Desktop',
      '186',
      'Mobile',
      '80',
      'Chrome',
      '1,286',
      'Firefox',
      '1,000',
      '12,486'
    ])
      assert.ok(text.includes(label), label);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.locator('main').evaluate((main) => {
      main.style.padding = '0';
      main.dir = 'rtl';
    });
    const viewport = page.viewportSize();
    try {
      for (const width of [271, 432, 448, 512, 768]) {
        await page.setViewportSize({ ...viewport, width });
        const clipped = await page
          .locator('figure .chart-tooltip, figure figcaption:not(.visually-hidden)')
          .evaluateAll((items) =>
            items
              .filter((item) => {
                const rect = item.getBoundingClientRect();
                const bounds = item.closest('.tooltip-examples').getBoundingClientRect();
                return rect.left < bounds.left - 1 || rect.right > bounds.right + 1;
              })
              .map((item) => item.textContent.trim())
          );
        assert.deepEqual(clipped, [], 'Clipped tooltip samples at ' + width + 'px');
      }
      const swatch = await page.locator('.tooltip-indicator .chart-swatch').boundingBox();
      const arrow = await page.locator('.tooltip-indicator svg').boundingBox();
      assert.ok(
        arrow.x < swatch.x + swatch.width && arrow.x + arrow.width > swatch.x,
        'Arrow points to the series indicator'
      );
    } finally {
      await page.setViewportSize(viewport);
    }
  });

  await test('Collapsible is the single guide and retains the Bootstrap example', async () => {
    await page.goto(origin + '/components/collapsible/');
    assert.equal(await page.locator('a[href="/components/collapse/"]').count(), 0);
    assert.ok(
      readFileSync('docker/nginx.conf', 'utf8').includes(
        'rewrite ^/components/collapse/?$ /components/collapsible/ permanent;'
      )
    );
    const frame = page.frameLocator('iframe[src$="/collapsible/packing-note.html"]');
    const button = frame.getByRole('button', { name: 'Packing instructions' });
    await button.press('Space');
    await frame.getByText(/Seal the parcel/).waitFor();
    assert.equal(await button.getAttribute('aria-expanded'), 'true');
    await button.press('Enter');
    await frame.getByText(/Seal the parcel/).waitFor({ state: 'hidden' });
  });

  await test('Context triggers ignore primary clicks and simple taps but respond to right-click', async () => {
    const examples = readdirSync(path.join(dist, 'previews/components/context-menu')).filter((file) =>
      file.endsWith('.html')
    );
    assert.ok(examples.length);
    for (const id of examples) {
      await preview('context-menu/' + id.slice(0, -5));
      const triggers = page.locator('[data-bs-toggle=context-menu]');
      assert.ok(await triggers.count(), id);
      for (const trigger of await triggers.all()) {
        await trigger.click();
        assert.equal(await page.locator('.menu.show').count(), 0, id);
        await trigger.tap();
        assert.equal(await trigger.getAttribute('aria-expanded'), 'false', id);
        await trigger.click({ button: 'right' });
        await page.locator('.menu.show').first().waitFor();
        assert.equal(await trigger.getAttribute('aria-expanded'), 'true', id);
        await page.keyboard.press('Escape');
        assert.equal(await trigger.getAttribute('aria-expanded'), 'false', id);
      }
    }
  });

  await test('Example menu links keep the preview open', async () => {
    await preview('navigation-menu/grouped-links');
    const url = page.url();
    const trigger = page.locator('[data-bs-toggle=menu]').first();
    await trigger.press('Enter');
    const link = page.locator('.menu.show a').first();
    assert.equal(await link.getAttribute('href'), '#');
    await link.click();
    assert.equal(page.url().split('#')[0], url);
    assert.equal(await page.locator('.menu.show').count(), 0);
  });

  const colors = (locator) =>
    locator.evaluate((el) => [
      ...new Set(
        [...el.querySelectorAll('span')]
          .filter((span) => !span.children.length && span.textContent.trim() && span.getBoundingClientRect().width)
          .map((span) => getComputedStyle(span).color)
      )
    ]);
  const copyCode = async (block, expected) => {
    const button = block.locator('[data-strapcn-copy-code]');
    await button.press('Enter');
    await block.locator('[data-copied]').waitFor();
    const clipboard = await page.evaluate(() => navigator.clipboard.readText());
    assert.equal(clipboard.replaceAll('\r\n', '\n'), expected);
    assert.ok(await button.evaluate((el) => el.matches(':focus')));
  };
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write'], { origin });
  await test('Code Block shows a wrap icon, wraps long output and restores scrolling', async () => {
    await preview('code-block/actions');
    const wrap = page.locator('[data-strapcn-wrap-code]');
    const pre = page.locator('pre');
    assert.ok(await wrap.evaluate((el) => el.querySelector('svg path')?.getBoundingClientRect().width >= 10));
    const before = await pre.boundingBox();
    await wrap.press('Space');
    assert.equal(await wrap.getAttribute('aria-pressed'), 'true');
    assert.ok((await pre.boundingBox()).height > before.height);
    assert.ok(await pre.evaluate((el) => el.scrollWidth <= el.clientWidth));
    await wrap.press('Space');
    assert.ok(await pre.evaluate((el) => el.scrollWidth > el.clientWidth));
  });
  await test('Numbered continuations wrap beside the gutter without hiding text', async () => {
    await preview('code-block/demo');
    await page.locator('[data-strapcn-wrap-code]').press('Space');
    const pre = page.locator('pre');
    const [start, continuation] = await pre.evaluate((el) => {
      const range = document.createRange();
      range.selectNodeContents(el.querySelector('[data-line="3"]'));
      const rows = new Map();
      for (const rect of range.getClientRects()) {
        if (rect.width > 0 && !rows.has(rect.top)) rows.set(rect.top, rect.left);
      }
      return [...rows.values()];
    });
    assert.ok(continuation >= start, `Wrapped text at ${continuation}px enters the gutter before ${start}px`);
    assert.ok(await pre.evaluate((el) => el.scrollWidth <= el.clientWidth));
  });
  await test('Code Block highlights keys and values in both themes without changing JSON', async () => {
    await preview('code-block/syntax-highlighting');
    const code = page.locator('pre code');
    const source = await code.textContent();
    assert.equal(JSON.parse(source).temperature, 18);
    const light = await colors(code);
    assert.ok(light.length >= 3, 'Expected distinct punctuation, keys and strings');
    await page.evaluate(() => (document.documentElement.dataset.bsTheme = 'dark'));
    assert.notDeepEqual(await colors(code), light);
    await copyCode(page.locator('.strapcn-code-block'), source);
  });
  await test('Terminal counts are legible in the dark theme', async () => {
    await preview('code-block/syntax-highlighting-3');
    await page.evaluate(() => (document.documentElement.dataset.bsTheme = 'dark'));
    const block = page.locator('[data-strapcn-code-block]');
    const count = block.locator('code span').filter({ hasText: '(4 tests)' }).last();
    assert.ok(await count.isVisible());
    const ratio = await count.evaluate((el) => {
      const luminance = (color) => {
        const [r, g, b] = color.match(/[\d.]+/g).map((value) => {
          const n = Number(value) / 255;
          return n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4;
        });
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      };
      const fg = luminance(getComputedStyle(el).color);
      const bg = luminance(getComputedStyle(el.closest('[data-strapcn-code-block]')).backgroundColor);
      return (fg + 0.05) / (bg + 0.05);
    });
    assert.ok(ratio >= 4.5, `Terminal contrast is ${ratio}`);
  });
  await test('Code Block accepts native Shiki output and preserves selection and blank lines', async () => {
    const docs = createRequire(new URL('../apps/docs/package.json', import.meta.url));
    const { codeToHtml } = await import(pathToFileURL(docs.resolve('shiki')));
    const source = '<p>One &amp; two</p>\n\n<script>console.log("example")</script>';
    const html = await codeToHtml(source, {
      lang: 'html',
      themes: { light: 'github-light-default', dark: 'github-dark-default' },
      defaultColor: false
    });
    await preview('code-block/basic');
    const block = page.locator('[data-strapcn-code-block]');
    await block.evaluate((el, markup) => {
      window.strapcn.CodeBlock.getInstance(el).dispose();
      el.querySelector('pre').outerHTML = markup;
      el.querySelector('pre').setAttribute('data-line-numbers', '');
      window.strapcn.init(el);
    }, html);
    assert.ok((await colors(block.locator('code'))).length >= 3);
    assert.equal(await block.locator('code script').count(), 0);
    assert.equal(await block.locator('code [data-line]').count(), 3);
    await block.locator('code').evaluate((el) => window.getSelection().selectAllChildren(el));
    await page.keyboard.press('ControlOrMeta+c');
    const selection = await page.evaluate(() => navigator.clipboard.readText());
    assert.equal(selection.replaceAll('\r\n', '\n'), source);
    await copyCode(block, source);
  });
  await test('Code Block keeps syntax, blank lines and start line in the numbered consumer', async () => {
    await copied(['code-block/start-line'], 'full');
    const block = page.locator('[data-strapcn-code-block]');
    const code = block.locator('code');
    assert.ok((await colors(code)).length >= 3, 'Numbering lost token colors');
    const lines = code.locator('[data-line]');
    assert.equal(await lines.first().getAttribute('data-line'), '40');
    assert.equal((await lines.nth(4).boundingBox()).y - (await lines.first().boundingBox()).y, 4 * 22.75);
    assert.match(await code.textContent(), /}\n\nconst projects/);
    assert.equal(
      await block.evaluate((el) => window.strapcn.CodeBlock.getInstance(el).getText()),
      await code.textContent()
    );
  });
  await test('Code Block keeps the code LTR under the RTL stylesheet and the header target focusable', async () => {
    await preview('code-block/header');
    const pre = page.locator('pre');
    assert.equal(await pre.evaluate((el) => el.tabIndex), 0);
    await page.evaluate(
      async (rtlIntegrity) => {
        document.documentElement.dir = 'rtl';
        const link = document.querySelector('link[href$="/strapcn.min.css"]');
        await new Promise((resolve, reject) => {
          link.onload = resolve;
          link.onerror = reject;
          link.integrity = rtlIntegrity;
          link.href = link.href.replace('strapcn.min.css', 'strapcn.rtl.min.css');
        });
      },
      JSON.parse(readFileSync('apps/docs/src/data/catalog.json')).integrity['strapcn.rtl.min.css']
    );
    await pre.press('Home');
    assert.equal(await pre.evaluate((el) => getComputedStyle(el).direction), 'ltr');
    await pre.press('ArrowRight');
    await page.waitForFunction(() => document.querySelector('pre').scrollLeft > 0);
  });
  await test('Installation uses Code Block for highlighted HTML and preserves plain-text columns', async () => {
    await page.goto(origin + '/guide/installation/');
    const blocks = page.locator('main [data-strapcn-code-block]');
    assert.equal(await blocks.count(), 2);
    const html = blocks.first().locator('pre');
    assert.ok((await colors(html)).length >= 3);
    const selector = 'main [data-strapcn-code-block] pre code .line span';
    const glyph = page.locator(selector).first();
    const font = await glyph.evaluate(async (el) => {
      await document.fonts.ready;
      const style = getComputedStyle(el);
      return { family: style.fontFamily, size: style.fontSize };
    });
    assert.match(font.family, /Geist Mono/);
    assert.equal(font.size, '14px');
    // Chromium may round individual glyph advances on Linux. Verify the font used to paint the text.
    const session = await page.context().newCDPSession(page);
    try {
      await session.send('DOM.enable');
      await session.send('CSS.enable');
      const { root } = await session.send('DOM.getDocument');
      const { nodeId } = await session.send('DOM.querySelector', { nodeId: root.nodeId, selector });
      const { fonts } = await session.send('CSS.getPlatformFontsForNode', { nodeId });
      assert.ok(
        fonts.some((f) => f.isCustomFont && f.glyphCount > 0 && /Geist Mono/i.test(f.familyName)),
        JSON.stringify(fonts)
      );
    } finally {
      await session.detach();
    }
    assert.ok(await html.evaluate((el) => el.scrollWidth > el.clientWidth));
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    assert.match(await html.textContent(), /^<!-- Strapcn Full CSS -->\n<link rel="stylesheet"[\s\S]+<\/script>/);
    await copyCode(blocks.first(), await html.textContent());
    const tree = await blocks.last().locator('pre').textContent();
    const lines = tree.split('\n');
    const column = lines[0].indexOf('compiled CSS');
    const folders = [
      ['dist/', 'compiled CSS'],
      ['assets/images/', 'images used by the examples'],
      ['components/<name>/', 'fragments, runnable pages'],
      ['blocks/<name>/', 'fragments, runnable pages']
    ];
    for (const [index, [folder, description]] of folders.entries()) {
      assert.ok(column > folder.length && lines[index]?.startsWith(folder.padEnd(column) + description), tree);
    }
    await copyCode(blocks.last(), tree);
  });
  await test('CDN snippets copy labelled CSS and JavaScript with one blank line between them', async () => {
    for (const [guide, names] of [
      ['cdn', ['Full', 'Components', 'Lite']],
      ['rtl', ['Full']]
    ]) {
      await page.goto(origin + '/guide/' + guide + '/');
      const blocks = page.locator('main [data-strapcn-code-block]');
      for (const [index, name] of names.entries()) {
        const block = blocks.nth(index);
        const snippet = await block.locator('pre').textContent();
        const parts = snippet.split('\n\n');
        assert.equal(parts.length, 2);
        const direction = guide === 'rtl' ? ' (RTL)' : '';
        assert.ok(parts[0].startsWith(`<!-- Strapcn ${name} CSS${direction} -->\n<link rel="stylesheet"`));
        assert.ok(parts[1].startsWith(`<!-- Strapcn ${name} JavaScript -->\n<script defer`));
        await copyCode(block, snippet);
      }
    }
  });
  await test('View Code copies only the active highlighted panel, including indentation', async () => {
    await page.goto(origin + '/components/code-block/');
    const example = page.locator('[data-example-id="components/code-block/streaming"]');
    await example.locator('[data-code-toggle]').press('Enter');
    const block = example.locator('[data-code-full] [data-strapcn-code-block]');
    const row = JSON.parse(readFileSync('apps/docs/src/data/items/components/code-block.json')).find(
      (item) => item.id === 'streaming'
    );
    const html = block.locator('[data-code-panel=html]');
    const endInset = () =>
      html.evaluate(async (pre) => {
        await document.fonts.ready;
        pre.scrollLeft = pre.scrollWidth;
        const range = document.createRange();
        range.selectNodeContents(pre.querySelector('code'));
        const inset = pre.getBoundingClientRect().right - range.getBoundingClientRect().right;
        pre.scrollLeft = 0;
        return inset;
      });
    const before = await endInset();
    assert.ok(before >= 15);
    await block.locator('[data-strapcn-wrap-code]').press('Space');
    for (const tab of ['html', 'js', 'html']) {
      await example.locator('[data-code-tab=' + tab + ']').click();
      const panel = block.locator('[data-code-panel=' + tab + ']');
      assert.equal(await panel.count(), 1);
      assert.ok((await colors(panel)).length >= 3);
      assert.ok(await panel.evaluate((el) => el.scrollWidth <= el.clientWidth));
      assert.equal(await panel.locator('code').textContent(), row[tab].replaceAll('\r\n', '\n'));
      await copyCode(block, row[tab].replaceAll('\r\n', '\n'));
    }
    await block.locator('[data-strapcn-wrap-code]').press('Space');
    assert.ok(await html.evaluate((el) => el.scrollWidth > el.clientWidth));
    assert.equal(await endInset(), before, 'Wrap lost the inset at the end of the longest line');
  });
  await test('Lite CSS loads on demand and copies the matching stylesheet', async () => {
    await page.goto(origin + '/blocks/team/');
    const example = page
      .locator('[data-example]')
      .filter({ has: page.locator('[data-code-tab=lite-css]') })
      .first();
    await example.locator('[data-code-toggle]').press('Enter');
    await example.locator('[data-code-tab=lite-css]').click();
    const css = example.locator('[data-code-panel=lite-css] [data-raw-code]');
    assert.ok((await colors(css)).length >= 3);
    const file = await example.locator('a[download]').getAttribute('href');
    assert.equal(file, cdn + 'blocks/marketing.css');
    await copyCode(
      example,
      readFileSync('packages/strapcn/dist/blocks/marketing.css', 'utf8').replaceAll('\r\n', '\n')
    );
  });

  await test('Code disclosure keeps focus and tabs have one keyboard stop', async () => {
    await page.goto(origin + '/components/suggestion/');
    const example = page.locator('[data-example-id="components/suggestion/scrolling"]');
    const toggle = example.locator('[data-code-toggle]');
    await toggle.press('Enter');
    const current = () =>
      example.locator('[data-code-tab]:focus[aria-selected=true]').getAttribute('data-code-tab', { timeout: 700 });
    assert.equal(await current(), 'html');
    await page.keyboard.press('ArrowRight');
    assert.equal(await current(), 'js');
    await page.keyboard.press('Home');
    assert.equal(await current(), 'html');
    assert.equal(await example.locator('[data-code-tab][tabindex="0"]').count(), 1);
    await example.locator('[data-code-close]').press('Space');
    assert.ok(await toggle.evaluate((el) => el.matches(':focus')));
  });

  await test('Date errors sit below the field and clear when the date is corrected', async () => {
    for (const edition of ['preview', 'components', 'full']) {
      if (edition === 'preview') await preview('datepicker/input');
      else await copied(['datepicker/input'], edition);
      const field = page.locator('#date-collection');
      const button = page.locator('#date-collection-trigger');
      const original = await field.boundingBox();
      await field.fill('February 29, 2025');
      await field.press('Tab');
      const error = page.locator('[role=status]').filter({ hasText: 'valid date' });
      await error.waitFor();
      const group = await page.locator('.input-group').boundingBox();
      assert.ok((await error.boundingBox()).y >= group.y + group.height, edition);
      assert.equal((await field.boundingBox()).width, original.width, edition);
      assert.ok((await field.getAttribute('aria-describedby')).split(' ').includes(await error.getAttribute('id')));
      await field.fill('February 29, 2028');
      await field.press('Tab');
      await error.waitFor({ state: 'hidden' });
      assert.equal(await field.getAttribute('aria-describedby'), 'date-help');
      assert.equal(await page.locator('form').evaluate((form) => new FormData(form).get('day')), '2028-02-29');
      await button.click();
      await page.locator('#date-collection-trigger[aria-expanded=true]').waitFor();
      await page.keyboard.press('Escape');
    }
  });

  await test('The date range and calendar constraints survive automatic setup', async () => {
    await preview('datepicker/range-picker');
    assert.deepEqual(await page.locator('form').evaluate((form) => Array.from(new FormData(form).values())), [
      '2026-01-20',
      '2026-02-09'
    ]);
    for (const id of ['basic', 'booked-dates', 'rtl', 'week-numbers']) {
      await preview('calendar/' + id);
      const days = page.locator('[data-vc-date-btn]:visible');
      assert.ok((await days.count()) >= 28, 'Missing inline days in ' + id);
    }
    await preview('datepicker/date-of-birth');
    const birth = page.locator('#picker-birth');
    await birth.fill('2200-01-01');
    await birth.press('Tab');
    assert.equal(await birth.evaluate((field) => field.validity.valid), false);
    await birth.fill('2000-02-29');
    await birth.press('Tab');
    assert.equal(await birth.evaluate((field) => field.validity.valid), true);
  });

  await test('A follow-up question preserves the selected radio and omits inactive values', async () => {
    await preview('questionnaire/conditional-items');
    const form = page.locator('form');
    const answers = () => form.evaluate((el) => Object.fromEntries(new FormData(el)));
    await page.getByRole('radio', { name: 'Meeting notes' }).check();
    await page.locator('input[type=date]').fill('2026-08-12');
    await page.locator('button[type=submit]').click();
    assert.deepEqual(await answers(), { source: 'notes', date: '2026-08-12' });
    await page.getByRole('radio', { name: 'Design files' }).check();
    assert.deepEqual(await answers(), { source: 'design' });
  });

  await test('Menubars expose clickable rows when the trigger rail wraps', async () => {
    for (const width of [286, 900]) {
      await page.setViewportSize({ width, height: 800 });
      for (const id of ['basic', 'checkboxes-and-radio', 'submenu', 'icons', 'rtl']) {
        await preview('menubar/' + id);
        for (const trigger of await page.locator('.menubar > .btn-group > [data-bs-toggle=menu]').all()) {
          await trigger.click();
          const item = page.locator('.menu.show > .menu-item').first();
          await item.click({ trial: true, timeout: 1600 });
          await page.keyboard.press('Escape');
        }
      }
    }
    await page.setViewportSize({ width: 390, height: 844 });
  });

  await test('The RTL table filters and sorts while the chart follows the visual direction', async () => {
    await preview('data-table/rtl');
    await page.locator('[data-sort=code]').click();
    assert.equal((await page.locator('tbody th').first().innerText()).trim(), 'P-203');
    await page.locator('input').fill('P-204');
    assert.equal(await page.locator('tbody tr:visible').count(), 1);
    await preview('chart/rtl');
    const buttons = page.locator('.chart-point');
    await buttons.first().press('ArrowLeft');
    assert.ok(await buttons.nth(1).evaluate((el) => el.matches(':focus')));
    assert.ok(await page.locator('[data-chart-tooltip]').isVisible());
  });

  await test('Chart and data table cards give every column room on desktop', async () => {
    await page.setViewportSize({ width: 900, height: 800 });
    for (const id of ['chart/rtl', 'chart/a-chart-card-with-a-summary-table', 'data-table/rtl']) {
      await preview(id);
      const summary = page.locator('.card .table-responsive');
      assert.ok(await summary.evaluate((el) => el.scrollWidth === el.clientWidth), id);
      if (id.startsWith('chart/')) assert.equal(await summary.locator('thead th').count(), 5);
    }
    await page.setViewportSize({ width: 390, height: 844 });
  });

  await test('RTL live announcements and rotating icons stay inside a flush mobile host', async () => {
    await page.setViewportSize({ width: 320, height: 640 });
    await copied(['combobox/rtl', 'marker/rtl'], 'full');
    await page.locator('#combobox-rtl-example .visually-hidden[role="status"]').waitFor({ state: 'attached' });
    const overflow = await page.evaluate(() => {
      const icon = document.querySelector('#marker-rtl .spinner-border');
      icon.style.animation = 'none';
      icon.style.transform = 'rotate(45deg)';
      return ['combobox-rtl-example', 'marker-rtl-example'].map((id) => {
        const example = document.getElementById(id);
        return example.scrollWidth - example.clientWidth;
      });
    });
    assert.deepEqual(overflow, [0, 0]);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320);
    await page.setViewportSize({ width: 390, height: 844 });
  });

  await test('Mobile message fields fit two full lines inside the default height', async () => {
    await preview('input/textarea');
    const field = page.locator('textarea').first();
    await field.fill('First line\nSecond line');
    const size = await field.evaluate((el) => [el.offsetHeight, el.scrollHeight - el.clientHeight]);
    assert.deepEqual(size, [64, 0]);
  });

  await test('Drawer triggers and compact code actions have fully rounded ends', async () => {
    for (const id of [
      'drawer/basic',
      'drawer/non-modal',
      'drawer/responsive-dialog',
      'code-block/markdown',
      'code-block/streaming'
    ]) {
      await preview(id);
      const control = page.locator('button').first();
      const shape = await control.evaluate((el) => {
        const style = getComputedStyle(el);
        return [parseFloat(style.borderTopLeftRadius) >= el.offsetHeight / 2, style.paddingInlineStart];
      });
      assert.deepEqual(shape, [true, id.startsWith('drawer/') ? '12px' : '0px'], id);
    }
  });

  await test('Chips serialize committed values and exclude drafts', async () => {
    await preview('chips/multiple-value-input');
    const editor = page.locator('#chips-route-input');
    const tags = () => page.locator('form').evaluate((form) => new FormData(form).getAll('tags'));
    for (const tag of ['alpha', 'beta']) {
      await editor.fill(tag);
      await editor.press('Enter');
    }
    await editor.fill('pending');
    assert.deepEqual(await tags(), ['alpha', 'beta']);
    await editor.clear();
    await editor.press('Backspace');
    assert.deepEqual(await tags(), ['alpha']);
    await page.locator('form').evaluate((form) => form.reset());
    await page.waitForFunction(() => !document.querySelector('.chip'));
    assert.deepEqual(await tags(), []);
  });

  await test('Prompt attachment controls reflect the actual files and submission stays local', async () => {
    await preview('prompt-input/attachments');
    const files = page.locator('#prompt-files');
    await files.setInputFiles(
      ['one.txt', 'two.txt'].map((name) => ({ name, mimeType: 'text/plain', buffer: Buffer.from('file') }))
    );
    await page.getByRole('button', { name: 'Remove one.txt' }).click();
    const uploaded = await page
      .locator('form')
      .evaluate((form) => new FormData(form).getAll('files').map((file) => [file.name, file.size]));
    assert.deepEqual(uploaded, [['two.txt', 4]]);
    await page.locator('textarea').fill('sample prompt');
    const url = page.url();
    await page.locator('button[type=submit]').click();
    await page.getByText('Demo only. No message was sent.').waitFor();
    assert.equal(page.url(), url);
  });

  await test('Sides fit inside narrow docs frames', async () => {
    await page.setViewportSize({ width: 286, height: 680 });
    await preview('menu/sides');
    for (const button of await page.locator('[data-bs-toggle=menu]').all()) {
      await button.click();
      const panel = page.locator('.menu.show');
      await panel.waitFor();
      await page.waitForFunction(() => document.querySelector('.menu.show')?.style.position);
      const box = await panel.boundingBox();
      assert.ok(box.x >= -0.5 && box.x + box.width <= 286.5, 'Menu clips in the 320px guide');
      await page.keyboard.press('Escape');
      await panel.waitFor({ state: 'hidden' });
    }
    await page.setViewportSize({ width: 390, height: 844 });
  });

  await test('Breadcrumb menu links stay named when switching languages', async () => {
    await preview('breadcrumb/rtl');
    for (const lang of ['en', 'he', 'ar']) {
      await page.locator('#breadcrumb-rtl-language').selectOption(lang);
      const nav = page.locator('[data-rtl-nav]');
      assert.equal(await nav.getAttribute('dir'), lang === 'en' ? 'ltr' : 'rtl');
      await nav.getByRole('button').click();
      const link = page.locator('[data-rtl-menu] a[data-rtl-label="strapcn"]');
      assert.equal(await link.getAttribute('href'), '#');
      await link.waitFor({ state: 'visible' });
      assert.match(await link.innerText(), /\p{L}/u);
      await page.keyboard.press('Escape');
      await link.waitFor({ state: 'hidden' });
    }
  });
  await test('The account menu fits in the guide without hiding its final actions', async () => {
    await page.goto(origin + '/components/menu/');
    const frame = page.locator('iframe[src*="/menu/reference.html"]');
    await frame.scrollIntoViewIfNeeded();
    const contents = frame.contentFrame();
    await contents.locator('[data-bs-toggle=menu]').press('Enter');
    const panel = contents.locator('.menu.show').first();
    await panel.waitFor();
    assert.ok(await panel.evaluate((el) => el.scrollHeight <= el.clientHeight + 1));
    const last = contents.getByRole('menuitem', { name: 'Log out' });
    assert.ok(
      await last.evaluate((el) => {
        const box = el.getBoundingClientRect();
        return box.bottom <= innerHeight && box.top >= 0;
      })
    );
    await page.keyboard.press('Escape');
  });
  await test('Right-click menus close on a pointer press in the parent guide', async () => {
    await page.goto(origin + '/components/context-menu/');
    const frame = page.locator('iframe[src*="/context-menu/basic.html"]');
    await frame.scrollIntoViewIfNeeded();
    const trigger = frame.contentFrame().locator('[data-bs-toggle=context-menu]');
    await trigger.press('Shift+F10');
    assert.equal(await trigger.getAttribute('aria-expanded'), 'true');
    await page.mouse.click(4, 110);
    assert.equal(await trigger.getAttribute('aria-expanded'), 'false');
  });
  await test('Independently pasted chip controls remove their own chip', async () => {
    const id = 'chips/standalone-chips';
    await copied([id, id], 'full');
    const actions = page.locator('[data-remove-chip]');
    assert.equal(await actions.count(), 2);
    await actions.last().click();
    assert.equal(await actions.count(), 1);
    await actions.first().press('Space');
    assert.equal(await actions.count(), 0);
  });
  await test('Form hit areas stay inside an unpadded copy', async () => {
    await page.setViewportSize({ width: 320, height: 812 });
    await copied(['checkbox/rtl', 'switch/description', 'radio/description', 'select/align-item-with-trigger'], 'full');
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320);
    const toggle = page.locator('#switch-focus-mode');
    await toggle.tap();
    assert.ok(await toggle.isChecked());
    await page.locator('#radio-plan-default').click();
    assert.ok(await page.locator('#radio-plan-default').isChecked());
  });
  for (const [width, expected] of [
    [1440, 214],
    [768, 214],
    [767, 241],
    [620, 241],
    [390, 241]
  ]) {
    await test('Search width at ' + width, async () => {
      await page.setViewportSize({ width, height: 812 });
      await preview('button-group/input');
      assert.equal((await page.getByRole('textbox').boundingBox()).width, expected);
      if (width === 390) {
        await page.locator('.button-group-search').evaluate((el) => {
          const host = document.createElement('div');
          host.style.width = '260px';
          el.replaceWith(host);
          host.append(el);
        });
        assert.equal((await page.getByRole('textbox').boundingBox()).width, 223);
      }
    });
  }
  for (const id of ['dialog', 'sheet', 'commit']) {
    await test('Trace action fits the same line as other activity ' + id, async () => {
      await preview('trace/' + id);
      const trigger = page.locator('button.strapcn-trace-trigger[aria-haspopup=dialog]').first();
      assert.equal((await trigger.boundingBox()).height, 20);
      assert.equal(await trigger.locator('.strapcn-trace-title').evaluate((e) => getComputedStyle(e).fontSize), '14px');
      await trigger.press('Enter');
      await page.locator('dialog[open], .drawer.show').first().waitFor({ state: 'visible' });
      await page.keyboard.press('Escape');
      await page.locator('dialog[open], .drawer.show').first().waitFor({ state: 'hidden' });
    });
  }
  await test('Narrow embedded toolbars fit and clicking the guide dismisses open layers', async () => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto(origin + '/components/button-group/');
    for (const name of ['reference', 'rtl', 'select']) {
      const frame = page.locator('iframe[src*="/button-group/' + name + '.html"]');
      await frame.scrollIntoViewIfNeeded();
      const previewFrame = frame.contentFrame();
      const row = previewFrame.locator('.btn-toolbar > .btn-group:visible');
      await row.first().waitFor();
      const tops = await row.evaluateAll((groups) => groups.map((group) => group.getBoundingClientRect().top));
      assert.ok(tops.length >= 2 && Math.max(...tops) - Math.min(...tops) < 1, name + ' groups wrap');
      const trigger = previewFrame.locator(name === 'select' ? '[role=combobox]' : '[data-bs-toggle=menu]').first();
      await trigger.click();
      assert.equal(await trigger.getAttribute('aria-expanded'), 'true');
      await page.mouse.click(4, 110);
      assert.equal(await trigger.getAttribute('aria-expanded'), 'false');
    }
  });
  await page.setViewportSize({ width: 390, height: 844 });
  for (const name of ['outline', 'with-text', 'size', 'disabled', 'rtl']) {
    await test('Toggle ' + name, async () => {
      await preview('toggle/' + name);
      const buttons = page.locator('button[aria-pressed]');
      if (name === 'outline' || name === 'with-text') {
        const box = await buttons.first().evaluate((button) => {
          const range = document.createRange();
          range.selectNodeContents(button.lastChild);
          return range.getBoundingClientRect().left - button.querySelector('svg').getBoundingClientRect().right;
        });
        assert.ok(Math.abs(box - 4) < 1, 'icon to text gap was ' + box);
      }
      assert.equal(await buttons.count(), { outline: 2, 'with-text': 1, size: 3, disabled: 2, rtl: 1 }[name]);
      if (name === 'size')
        assert.deepEqual(await buttons.evaluateAll((nodes) => nodes.map((b) => b.offsetHeight)), [28, 32, 36]);
      for (const button of await buttons.all()) {
        if (name === 'disabled') {
          assert.ok(await button.isDisabled());
          continue;
        }
        await button.press('Space');
        if (name === 'rtl') {
          await page.locator('select').selectOption('en');
          assert.equal(await button.innerText(), 'Bookmark');
        }
        assert.equal(await button.getAttribute('aria-pressed'), 'true');
        await button.press('Enter');
        assert.equal(await button.getAttribute('aria-pressed'), 'false');
      }
    });
  }
  for (const name of ['reference', 'outline', 'size', 'spacing', 'vertical', 'disabled', 'custom', 'rtl']) {
    await test('Toggle group ' + name, async () => {
      await preview('toggle-group/' + name);
      const groups = page.locator('[data-toggle-group]');
      assert.equal(await groups.count(), name === 'size' ? 2 : 1);
      for (const group of await groups.all()) {
        const buttons = group.locator('button');
        if (name === 'disabled') {
          assert.equal(await group.locator('button:disabled').count(), 3);
          continue;
        }
        const current = buttons.first();
        const second = buttons.nth(1);
        const active = await second.getAttribute('aria-pressed');
        await current.press(name === 'vertical' ? 'ArrowDown' : name === 'rtl' ? 'ArrowLeft' : 'ArrowRight');
        assert.ok(await second.evaluate((b) => b.matches(':focus')));
        assert.equal(await second.getAttribute('aria-pressed'), active);
        await page.keyboard.press('Space');
        assert.equal(await second.getAttribute('aria-pressed'), String(active !== 'true'));
        await current.press('Enter');
        assert.equal(await current.getAttribute('aria-pressed'), String(name !== 'vertical'));
        if (name === 'reference') assert.equal(await second.getAttribute('aria-pressed'), 'true');
        if (name === 'custom') assert.match(await page.getByRole('status').innerText(), /Light.*300/);
        if (name === 'rtl') {
          await page.locator('select').selectOption('en');
          await current.press('ArrowRight');
          assert.equal(await page.locator('button:focus').innerText(), 'Grid');
        }
        if ((await group.getAttribute('data-toggle-group')) === 'single')
          assert.equal(await group.locator('[aria-pressed=true]').count(), 1);
      }
    });
  }
  await test('Copilot task popover keeps the full textarea and returns focus', async () => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await preview('button-group/popover');
    const open = page.getByRole('button', { name: /open popover/i });
    await open.press('Enter');
    const popup = page.locator('#button-group-popover');
    await popup.waitFor();
    await popup.evaluate(async (el) => Promise.allSettled(el.getAnimations().map((a) => a.finished)));
    // CI uses a wider fallback font. Each extra line must grow the panel by its own line height.
    for (const spacing of ['normal', '1px']) {
      const size = await popup.evaluate((el, spacing) => {
        const paragraphs = [...el.querySelectorAll('p')];
        for (const p of paragraphs) p.style.letterSpacing = spacing;
        return {
          width: el.offsetWidth,
          height: el.offsetHeight,
          text: paragraphs.map((p) => p.offsetHeight),
          textarea: el.querySelector('textarea').offsetHeight,
          fits: el.scrollHeight <= el.clientHeight && el.scrollWidth <= el.clientWidth
        };
      }, spacing);
      const [intro, note] = size.text;
      assert.ok([20, 40].includes(intro) && [21, 42].includes(note));
      assert.deepEqual(
        [size.width, size.height, size.textarea, size.fits],
        [288, 165 + (intro - 20) + (note - 21), 64, true]
      );
    }
    await page.keyboard.press('Escape');
    await popup.waitFor({ state: 'hidden' });
    assert.ok(await open.evaluate((el) => el.matches(':focus')));
  });
  for (const name of ['line', 'icons', 'rtl']) {
    await test('Tabs ' + name, async () => {
      await preview('tab/' + name);
      const tabs = page.getByRole('tab');
      if (name === 'line') {
        const list = page.getByRole('tablist');
        const edge = await list.evaluate((el) => {
          const first = el.querySelector('[role=tab]');
          const line = getComputedStyle(first, '::after');
          return {
            radius: getComputedStyle(el).borderBottomLeftRadius,
            lineBottom:
              first.getBoundingClientRect().bottom -
              parseFloat(getComputedStyle(first).borderBottomWidth) -
              parseFloat(line.bottom),
            listBottom: el.getBoundingClientRect().bottom
          };
        });
        assert.equal(edge.radius, '0px', 'a rounded scrollport clips the first active underline');
        assert.ok(edge.lineBottom <= edge.listBottom + 0.5);
      }
      await tabs.first().press(name === 'rtl' ? 'ArrowLeft' : 'ArrowRight');
      assert.equal(await tabs.first().getAttribute('aria-selected'), 'true');
      assert.ok(await tabs.nth(1).evaluate((tab) => tab.matches(':focus')));
      await page.keyboard.press('Enter');
      if (name === 'rtl') await page.locator('select').selectOption('he');
      assert.equal(await tabs.nth(1).getAttribute('aria-selected'), 'true');
      if (name === 'line') {
        const paint = await tabs.nth(1).evaluate((el) => {
          const line = getComputedStyle(el, '::after');
          return [
            line.bottom,
            line.height,
            line.borderRadius,
            el.matches(':focus-visible'),
            getComputedStyle(el).boxShadow
          ];
        });
        assert.deepEqual(paint.slice(0, 4), ['-5px', '2px', '0px', true]);
        assert.match(paint[4], /0px 0px 0px 3px/);
        assert.doesNotMatch(paint[4], /0px 1px 3px/);
      }
      assert.equal(
        await page.getByRole('tabpanel').getAttribute('id'),
        await tabs.nth(1).getAttribute('aria-controls')
      );
    });
  }
  await test('Pagination updates the range, page size and localized current page', async () => {
    await preview('pagination/simple');
    await page.locator('[data-page="5"]').press('Enter');
    assert.equal(await page.locator('[aria-current=page]').innerText(), '5');
    assert.match(await page.getByRole('status').innerText(), /41–50/);
    await preview('pagination/icons-only');
    await page.locator('select').selectOption('50');
    assert.ok(await page.locator('[data-previous]').isDisabled());
    await page.locator('[data-next]').click();
    await page.locator('[data-next]').click();
    assert.equal(await page.getByRole('status').innerText(), 'Rows 101–128 of 128');
    assert.ok(await page.locator('[data-next]').isDisabled());
    await preview('pagination/rtl');
    await page.locator('[data-next]').press('Enter');
    assert.equal(await page.locator('[aria-current=page]').innerText(), '٣');
    await page.locator('select').selectOption('en');
    assert.equal(await page.locator('[aria-current=page]').innerText(), '3');
    assert.equal(await page.getByRole('status').innerText(), 'Page 3');
  });
  for (const name of ['checkboxes-icons', 'radio-icons', 'complex']) {
    await test('Menu ' + name, async () => {
      await preview('menu/' + name);
      const trigger = page.locator('[data-bs-toggle=menu]');
      await trigger.press('Enter');
      const options = page.getByRole(name === 'radio-icons' ? 'menuitemradio' : 'menuitemcheckbox');
      const second = options.nth(1);
      await second.press('Space');
      if (name === 'complex') {
        assert.equal(await trigger.getAttribute('aria-expanded'), 'false');
        await trigger.press('Enter');
      }
      assert.equal(await second.getAttribute('aria-checked'), 'true');
      assert.equal(await options.first().getAttribute('aria-checked'), String(name !== 'radio-icons'));
      await page.keyboard.press('Escape');
      assert.ok(await trigger.evaluate((el) => el.matches(':focus')));
    });
  }
  await test('Context menus honor pointer side and keyboard dismissal', async () => {
    await page.setViewportSize({ width: 1200, height: 800 });
    for (const id of ['basic', 'shortcuts', 'sides']) {
      await preview('context-menu/' + id);
      const triggers = page.locator('[data-bs-toggle=context-menu]');
      assert.equal(await triggers.count(), id === 'sides' ? 4 : 1);
      for (const trigger of await triggers.all()) {
        await trigger.focus();
        const side = await trigger.getAttribute('data-strapcn-side');
        const rect = await trigger.boundingBox();
        const x = rect.x + rect.width / 2,
          y = rect.y + rect.height / 2;
        if (side) await page.mouse.click(x, y, { button: 'right' });
        else await page.keyboard.press('Shift+F10');
        const menu = page.locator('.menu.show');
        await menu.waitFor();
        const popup = await menu.boundingBox();
        if (side)
          assert.ok(
            Math.abs(
              {
                top: popup.y + popup.height - y,
                bottom: popup.y - y,
                left: popup.x + popup.width - x,
                right: popup.x - x
              }[side]
            ) < 2,
            side
          );
        assert.equal(
          await menu
            .locator('.menu-item:focus')
            .innerText()
            .then((s) => s.split(/\s/)[0]),
          'Back'
        );
        await page.keyboard.press('ArrowDown');
        assert.match(await menu.locator('.menu-item:focus').innerText(), /^Reload/);
        await page.keyboard.press('Escape');
        assert.ok(await trigger.evaluate((el) => el.matches(':focus')));
      }
    }
    await page.setViewportSize({ width: 390, height: 844 });
  });
  await test('Nested menus use the widget direction and dismiss one level at a time', async () => {
    await page.setViewportSize({ width: 1200, height: 800 });
    await preview('menu/rtl');
    for (const lang of ['ar', 'he', 'en']) {
      await page.locator('select').selectOption(lang);
      const trigger = page.locator('[data-bs-toggle=menu]');
      await trigger.press('Enter');
      const forward = lang === 'en' ? 'ArrowRight' : 'ArrowLeft';
      const back = lang === 'en' ? 'ArrowLeft' : 'ArrowRight';
      assert.equal(await page.locator(':focus').getAttribute('data-rtl-text'), 'header');
      await page.keyboard.press(forward);
      assert.equal(await page.locator(':focus').getAttribute('data-rtl-text'), 'profile');
      await page.keyboard.press(back);
      for (let index = 0; index < 2; index++) await page.keyboard.press('ArrowDown');
      assert.equal(await page.locator(':focus').getAttribute('data-rtl-text'), 'invite');
      await page.keyboard.press(back);
      assert.equal(await page.locator('.menu.show').count(), 1);
      await page.keyboard.press(forward);
      assert.equal(await page.locator('.submenu > .menu.show .menu-item:focus').count(), 1);
      await page.keyboard.press(back);
      assert.equal(await page.locator('.menu.show').count(), 1);
      assert.equal(await page.locator(':focus').getAttribute('data-rtl-text'), 'invite');
      await page.keyboard.press('Escape');
      await page.locator('.menu.show').first().waitFor({ state: 'hidden' });
      assert.ok(await trigger.evaluate((el) => el.matches(':focus')));
    }
  });
  for (const [id, height] of [
    ['button-group/reference', 222],
    ['button/button-group', 222],
    ['button-group/rtl', 222],
    ['button-group/dropdown-menu', 213]
  ]) {
    await test(id + ' full menu and hovered submenu dismissal', async () => {
      await page.setViewportSize({ width: 1200, height: 800 });
      await preview(id);
      const trigger = page.locator('[data-bs-toggle=menu]');
      await trigger.click();
      const menu = trigger.locator('+ .menu');
      await menu.waitFor();
      const box = await menu.boundingBox();
      const button = await trigger.boundingBox();
      assert.ok(Math.abs(box.y - button.y - button.height - 4) < 1);
      assert.equal(box.height, height);
      assert.ok(await menu.evaluate((el) => el.scrollHeight <= el.clientHeight));
      if (id === 'button-group/dropdown-menu') {
        await page.addStyleTag({ content: '#button-group-follow .menu-item { letter-spacing: 1px }' });
        assert.equal((await menu.boundingBox()).height, height);
        assert.ok(
          await menu.evaluate((el) => [...el.querySelectorAll('button')].every((b) => b.scrollWidth <= b.clientWidth))
        );
      }
      const more = menu.locator('.submenu > .menu-item');
      if (await more.count()) {
        await more.hover();
        await menu.locator('.submenu .menu.show').waitFor();
        await page.keyboard.press('Escape');
        assert.equal(await page.locator('.menu.show').count(), 1);
        assert.ok(await more.evaluate((el) => el.matches(':focus')));
      }
      await page.keyboard.press('Escape');
      await menu.waitFor({ state: 'hidden' });
    });
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await test('A standalone chip removes only itself', async () => {
    await preview('chips/standalone-chips');
    const count = await page.locator('.chip').count();
    await page.getByRole('button', { name: 'Remove Dismissible' }).press('Enter');
    assert.equal(await page.locator('.chip').count(), count - 1);
    assert.equal(await page.getByText('Dismissible', { exact: true }).count(), 0);
  });
  await test('Multiple Combobox enters the editor and preserves submitted chips', async () => {
    await preview('combobox/multiple');
    await page.keyboard.press('Tab');
    assert.equal(await page.locator(':focus').getAttribute('id'), 'combo-frameworks');
    await page.keyboard.type('sv');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    const chips = page.locator('.chip > span');
    assert.deepEqual(await chips.allTextContents(), ['Next.js', 'SvelteKit']);
    const value = page.locator('input[name="frameworks"]');
    assert.deepEqual(await value.evaluateAll((inputs) => inputs.map((e) => e.value)), ['next', 'svelte']);
    await page.keyboard.press('Escape');
    await page.keyboard.press('ArrowLeft');
    assert.equal(await page.locator('.chip:focus').innerText(), 'SvelteKit');
    await page.keyboard.press('Delete');
    assert.deepEqual(await chips.allTextContents(), ['Next.js']);
    await page.locator('.chip-dismiss').click();
    assert.equal(await value.inputValue(), '');
    assert.equal(await page.locator('input:focus').getAttribute('id'), 'combo-frameworks');
  });
  await test('Re-added chips and their submitted values stay in selection order', async () => {
    await copied(['combobox/multiple'], 'components', (contents) => `<form>${contents}</form>`);
    const control = page.locator('.combobox-control');
    await control.evaluate((el) => {
      const picker = window.strapcn.Combobox.getInstance(el);
      picker.add('svelte');
      picker.remove('next');
      picker.add('next');
    });
    assert.deepEqual(await control.locator('.chip > span').allTextContents(), ['SvelteKit', 'Next.js']);
    assert.deepEqual(await page.locator('input[name=frameworks]').evaluateAll((inputs) => inputs.map((e) => e.value)), [
      'svelte',
      'next'
    ]);
    await page.locator('#combo-frameworks').press('ArrowLeft');
    assert.equal(await page.locator('.chip:focus').innerText(), 'Next.js');
    const values = () => page.locator('form').evaluate((el) => new FormData(el).getAll('frameworks'));
    assert.deepEqual(await values(), ['svelte', 'next']);
    await page.locator('form').evaluate((el) => el.reset());
    await page.waitForFunction(() => document.querySelectorAll('.chip').length === 1);
    assert.deepEqual(await values(), ['next']);
    await control.evaluate((el) => {
      const { Combobox, ComboboxEmpty } = window.strapcn;
      const picker = Combobox.getInstance(el);
      ComboboxEmpty.getInstance(el).dispose();
      if (picker._getSelectedItems !== Combobox.prototype._getSelectedItems)
        throw Error('Chip ordering handler was retained');
      ComboboxEmpty.getOrCreateInstance(el);
      picker.add('svelte');
    });
    assert.deepEqual(await values(), ['next', 'svelte']);
  });
  await test('Closed combobox clears on Escape, open combobox dismisses first', async () => {
    await preview('combobox/basic');
    const field = page.locator('.combobox-input');
    await field.fill('sv');
    await field.press('ArrowDown');
    await field.press('Enter');
    assert.equal(await field.inputValue(), 'SvelteKit');
    assert.equal(await field.getAttribute('aria-expanded'), 'false');
    await field.click();
    assert.equal(await field.getAttribute('aria-expanded'), 'true');
    await field.press('Escape');
    assert.equal(await field.getAttribute('aria-expanded'), 'false');
    assert.equal(await field.inputValue(), 'SvelteKit');
    await field.press('Escape');
    assert.equal(await field.inputValue(), '');
    assert.equal(await page.locator('input[name=framework]').inputValue(), '');
  });
  await test('RTL chip changes language without stealing Tab', async () => {
    await preview('combobox/rtl');
    const language = page.locator('select');
    for (const lang of ['ar', 'he', 'en']) {
      await language.selectOption(lang);
      await language.focus();
      await page.keyboard.press('Tab');
      assert.equal(await page.locator(':focus').getAttribute('id'), 'combo-rtl');
      await page.keyboard.press(lang === 'en' ? 'ArrowLeft' : 'ArrowRight');
      const chip = page.locator('.chip:focus');
      assert.equal(await chip.getAttribute('aria-label'), await chip.innerText());
      await page.keyboard.press(lang === 'en' ? 'ArrowLeft' : 'ArrowRight');
      assert.equal(await page.locator('#combo-rtl:focus').count(), 1);
      await page.keyboard.press(lang === 'en' ? 'ArrowLeft' : 'ArrowRight');
      assert.equal(await chip.count(), 1);
      await page.keyboard.press('Escape');
      assert.equal(await page.locator('#combo-rtl:focus').count(), 1);
    }
  });
  for (const id of ['basic', 'invalid', 'align-item-with-trigger']) {
    await test('Select keyboard entry ' + id, async () => {
      await preview('select/' + id);
      await page.getByRole('combobox').press('Enter');
      await page.getByRole('option').first().waitFor();
      assert.equal(await page.getByRole('option').first().innerText(), 'Select a fruit');
      if (id === 'align-item-with-trigger') {
        assert.equal(await page.locator('[role=option]:focus').innerText(), 'Banana');
        await page.keyboard.press('Home');
      }
      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('Enter');
      assert.equal(await page.locator('select').inputValue(), 'apple');
      assert.equal(await page.locator('[role=combobox]:focus').innerText(), 'Apple');
    });
  }
  await test('Range label activates the first thumb', async () => {
    await preview('range/controlled');
    await page.getByText('Temperature', { exact: true }).click();
    assert.equal(await page.locator(':focus').getAttribute('id'), 'range-temperature-min');
    await page.keyboard.press('ArrowRight');
    assert.equal(await page.locator('#range-temperature-value').innerText(), '0.4, 0.7');
  });
  await test('Date picker demo and labeled Basic retain distinct controls', async () => {
    await page.setViewportSize({ width: 704, height: 800 });
    await preview('datepicker/reference');
    const demo = page.locator('#date-preview-button');
    assert.equal((await demo.boundingBox()).width, 212);
    assert.equal(await demo.locator('svg').count(), 1);
    await preview('datepicker/basic');
    const labeled = page.getByRole('button', { name: 'Date Pick a date' });
    assert.equal((await labeled.boundingBox()).width, 176);
    assert.equal(await labeled.locator('svg').count(), 0);
    await labeled.press('Enter');
    await page.locator('[data-vc=calendar]').waitFor();
    await page.keyboard.press('Escape');
    await page.locator('[data-vc=calendar]').waitFor({ state: 'hidden' });
  });
  await test('Editable date accepts typing and separate calendar selection', async () => {
    await preview('datepicker/input');
    const editor = page.getByRole('textbox', { name: 'Subscription Date' });
    const button = page.getByRole('button', { name: 'Select date' });
    const form = page.locator('form');
    const value = () => form.evaluate((el) => new FormData(el).get('day'));
    assert.equal((await page.locator('.input-group').boundingBox()).width, 192);
    assert.equal((await button.boundingBox()).width, 24);
    assert.equal((await button.locator('svg').boundingBox()).width, 16);
    await editor.focus();
    assert.equal(await editor.getAttribute('aria-expanded'), 'false');
    assert.equal(await value(), '2025-06-01');
    await button.press('Enter');
    await page.locator('[data-vc-date="2025-06-16"] button').click();
    assert.equal(await value(), '2025-06-16');
    await editor.fill('2025-08-13');
    await editor.press('Tab');
    assert.equal(await value(), '2025-08-13');
    await editor.fill('February 29, 2028');
    await editor.press('Tab');
    assert.equal(await value(), '2028-02-29');
    await editor.fill('February 29, 2027');
    await editor.press('Tab');
    assert.equal(await editor.evaluate((input) => input.validity.valid), false);
    await form.evaluate((el) => el.reset());
    await page.waitForFunction(() => new FormData(document.querySelector('form')).get('day') === '2025-06-01');
  });
  await test('Tab brings partially visible suggestions fully into view', async () => {
    await page.setViewportSize({ width: 320, height: 820 });
    await preview('suggestion/scrolling');
    const row = page.getByRole('group', { name: 'Suggested prompts' });
    await row.focus();
    for (const button of await row.locator('button').all()) {
      await page.keyboard.press('Tab');
      assert.ok(
        await button.evaluate((el) => {
          const area = el.parentElement.getBoundingClientRect();
          const box = el.getBoundingClientRect();
          return (
            el === document.activeElement &&
            box.left >= area.left - 1 &&
            box.right <= area.right + 1 &&
            el.contains(document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2))
          );
        })
      );
    }
  });
  for (const width of [271, 341, 704, 960]) {
    await test('Range picker trigger stays reachable at ' + width, async () => {
      await page.setViewportSize({ width, height: 620 });
      await preview('datepicker/range-picker');
      const trigger = page.locator('#date-range-trigger');
      const rect = await trigger.boundingBox();
      for (const state of ['true', 'false', 'true']) {
        await page.touchscreen.tap(rect.x + rect.width / 2, rect.y + rect.height / 2);
        assert.equal(await trigger.getAttribute('aria-expanded'), state);
        if (state === 'false') continue;
        const panel = page.locator('[data-vc=calendar]');
        await panel.waitFor();
        await panel.evaluate(async (e) => Promise.allSettled(e.getAnimations().map((a) => a.finished)));
        const box = await panel.boundingBox();
        const gap = Math.max(rect.y - box.y - box.height, box.y - rect.y - rect.height);
        assert.ok(gap >= 3.9, 'trigger gap ' + gap);
        const columns = await panel
          .locator('[data-vc=column]')
          .evaluateAll((nodes) => nodes.map((node) => node.getBoundingClientRect().toJSON()));
        assert.equal(columns.length, 2);
        const [first, second] = columns;
        if (width < 768) {
          assert.ok(
            second.top >= first.bottom && Math.abs(first.left - second.left) < 1,
            'months must stack before scrolling'
          );
          const grid = panel.locator('[data-vc=grid]');
          assert.ok(
            await grid.evaluate((node) => node.scrollWidth <= node.clientWidth + 1),
            'calendar scrolls sideways'
          );
          const blocked = await panel.evaluate((calendar) => {
            const grid = calendar.querySelector('[data-vc=grid]');
            const scroll = grid.scrollHeight > grid.clientHeight ? grid : calendar;
            const view = scroll.getBoundingClientRect();
            const days = [...calendar.querySelectorAll('[data-vc-date-btn]:enabled')];
            const missed = new Set();
            for (let offset = 0; offset < scroll.scrollHeight; offset += 18) {
              scroll.scrollTop = offset;
              for (const day of days) {
                const r = day.getBoundingClientRect();
                if (r.top < view.top || r.bottom > view.bottom || !r.width) continue;
                const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
                if (!day.contains(hit)) missed.add(day.getAttribute('aria-label'));
              }
            }
            scroll.scrollTop = 0;
            return [...missed];
          });
          assert.deepEqual(blocked, [], 'calendar arrows cover visible dates');
        } else assert.ok(second.left >= first.right);
      }
      await page.keyboard.press('Escape');
    });
  }
  for (const width of [271, 341, 768]) {
    await test('All dismiss buttons fit at ' + width, async () => {
      await page.setViewportSize({ width, height: 840 });
      await preview('toasts/types');
      for (const trigger of await page.locator('[data-show-toast]').all()) await trigger.click();
      const buttons = page.locator('.toast.show .btn-close');
      assert.equal(await buttons.count(), 5);
      for (const button of (await buttons.all()).reverse()) {
        const reachable = await button.evaluate((e) => {
          const r = e.getBoundingClientRect();
          return (
            r.left >= 0 &&
            r.right <= innerWidth &&
            e.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))
          );
        });
        assert.ok(reachable, await button.getAttribute('aria-label'));
        await button.click();
      }
      assert.equal(await buttons.count(), 0);
    });
  }
  await page.setViewportSize({ width: 1024, height: 900 });
  await test('Escape dismisses a hover-opened navigation menu', async () => {
    await preview('navigation-menu/grouped-links');
    const dimensions = await page.locator('[data-bs-toggle=menu]').evaluateAll((buttons) =>
      buttons.map((button) => {
        const text = document.createRange();
        text.selectNodeContents(button.firstChild);
        const box = button.getBoundingClientRect();
        return [box.height, Math.round(box.width - text.getBoundingClientRect().width)];
      })
    );
    assert.deepEqual(dimensions, [
      [36, 36],
      [36, 36],
      [36, 36]
    ]);
    const trigger = page.locator('[data-bs-toggle=menu]').first();
    const menu = trigger.locator('+ .menu');
    await trigger.hover();
    await menu.waitFor();
    await page.keyboard.press('Escape');
    await menu.waitFor({ state: 'hidden' });
    assert.equal(await trigger.evaluate((e) => e.matches(':focus')), true);
  });
  for (const id of [
    'button/toggle-state',
    'toggle/basic',
    'toggle/icon',
    'toggle-group/an-independent-pressed-button'
  ]) {
    await test('Persistent selection and focus in ' + id, async () => {
      await preview(id);
      const control = page.locator('button[aria-pressed]');
      await page.mouse.move(0, 0);
      await page.keyboard.press('Tab');
      const off = await control.evaluate((e) => getComputedStyle(e).backgroundColor);
      for (const key of ['Space', 'Enter', 'Space']) {
        const pressed = key === 'Space';
        await page.keyboard.press(key);
        await control.evaluate(async (e) => Promise.allSettled(e.getAnimations().map((a) => a.finished)));
        const state = await control.evaluate((e) => ({
          pressed: e.ariaPressed,
          focus: e.matches(':focus-visible'),
          shadow: getComputedStyle(e).boxShadow,
          bg: getComputedStyle(e).backgroundColor,
          fill: e.querySelector('svg') && getComputedStyle(e.querySelector('svg')).fill
        }));
        assert.equal(state.pressed, String(pressed));
        assert.equal(state.focus, true);
        assert.equal(state.bg !== off, pressed);
        assert.match(state.shadow, /0px 0px 0px 3px/);
        if (id === 'toggle/basic') assert.equal(state.fill !== 'none', pressed);
      }
    });
  }
  for (const id of ['dialog/basic', 'dialog/custom-close-button', 'sheet/basic', 'dialog/rtl', 'sheet/rtl']) {
    await test('Autofocus without overwriting text in ' + id, async () => {
      await preview(id);
      const trigger = page.locator('[data-bs-toggle="dialog"],[data-bs-toggle="drawer"]').first();
      for (const action of ['keyboard', 'click']) {
        if (action === 'click') await trigger.click();
        else await trigger.press('Enter');
        const input = page.locator('dialog[open] input[autofocus]:focus');
        await input.waitFor();
        await input.evaluate(async (e) =>
          Promise.allSettled(
            e
              .closest('dialog')
              .getAnimations()
              .map((a) => a.finished)
          )
        );
        const initial = await input.inputValue();
        assert.deepEqual(await input.evaluate((e) => [e.selectionStart, e.selectionEnd]), [
          initial.length,
          initial.length
        ]);
        await page.keyboard.type('x');
        assert.equal(await input.inputValue(), (await input.evaluate((e) => e.readOnly)) ? initial : initial + 'x');
        await page.keyboard.press('Escape');
        await input.waitFor({ state: 'hidden' });
      }
    });
  }
  for (const id of ['button-group/voice-mode', 'button-group/voice-mode-2']) {
    await test('Voice glyph and hit target ' + id, async () => {
      await preview(id);
      const target = page.getByRole('button', { name: 'Voice Mode' });
      assert.equal((await target.boundingBox()).width, 24);
      assert.equal((await target.boundingBox()).height, id.endsWith('voice-mode') ? 28 : 24);
      assert.equal((await page.getByRole('textbox').boundingBox()).height, 32);
      assert.equal((await target.locator('svg').boundingBox()).width, 16);
    });
  }
  await test('Badge sizing and weight', async () => {
    await preview('badge/reference');
    const badges = await page.locator('.badge').evaluateAll((badges) =>
      badges.map((e) => {
        const range = document.createRange();
        range.selectNodeContents(e);
        return [
          e.offsetHeight,
          range.getBoundingClientRect().left - e.getBoundingClientRect().left,
          getComputedStyle(e).fontWeight
        ];
      })
    );
    assert.deepEqual(badges, Array(4).fill([20, 9, '500']));
  });
  await test('Inline copy action', async () => {
    await preview('input-group/button');
    const button = page.getByRole('button', { name: 'Copy' });
    assert.equal((await button.boundingBox()).width, 24);
    await page.evaluate(() =>
      Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (v) => (window.copied = v) } })
    );
    await button.press('Enter');
    assert.equal(await page.evaluate(() => window.copied), await page.locator('#group-button').inputValue());
    assert.match(await page.locator('#group-button-status').innerText(), /copied/);
  });
  await test('Spinner insets and row gaps', async () => {
    await preview('spinner/button');
    const buttons = await page
      .locator('button')
      .evaluateAll((items) =>
        items.map((e, i) => [
          e.offsetHeight,
          e.firstElementChild.getBoundingClientRect().width,
          getComputedStyle(e).paddingInlineStart,
          i ? e.offsetTop - items[i - 1].offsetTop : 0
        ])
      );
    assert.deepEqual(buttons, [
      [28, 16, '6px', 0],
      [28, 16, '6px', 44],
      [28, 16, '6px', 44]
    ]);
  });
  await test('Suggested prompt can be edited before sending', async () => {
    await preview('suggestion/with-prompt-input');
    const choice = page.locator('button').first();
    const prompt = page.locator('textarea');
    await choice.press('Space');
    assert.equal(await prompt.inputValue(), await choice.innerText());
    assert.equal(await prompt.evaluate((e) => e.matches(':focus')), true);
    assert.equal((await choice.boundingBox()).height, 28);
    assert.equal(await choice.evaluate((e) => getComputedStyle(e).borderRadius), '18px');
  });
  for (const id of ['prompt-input/basic', 'model-selector/in-a-prompt-input', 'suggestion/with-prompt-input']) {
    await test('Composer layout ' + id, async () => {
      await preview(id);
      const input = page.locator('textarea');
      const group = page.locator('.input-group').first();
      assert.equal((await input.boundingBox()).height, 64);
      assert.equal((await group.boundingBox()).height, 112);
      assert.equal(await group.evaluate((e) => getComputedStyle(e).borderRadius), '18px');
    });
  }
  await test('Folder and file icons line up with nesting', async () => {
    await preview('file-tree/basic');
    for (const selector of ['summary', 'button']) {
      const row = page.locator(selector).first();
      const offset = await row.evaluate(
        (e) => e.querySelector('i').getBoundingClientRect().left - e.getBoundingClientRect().left
      );
      assert.equal(offset, 13);
    }
    await page.locator('summary').first().press('Space');
    assert.equal(await page.locator('button').first().isVisible(), false);
  });
  for (const id of [
    'breadcrumb/reference',
    'breadcrumb/dropdown',
    'breadcrumb/rtl',
    'navigation-menu/grouped-links',
    'navigation-menu/rtl'
  ]) {
    await test('Keyboard entry and return in ' + id, async () => {
      await preview(id);
      for (const trigger of await page.locator('[data-bs-toggle=menu]:visible').all()) {
        for (const key of ['Enter', 'Space']) {
          await trigger.press(key);
          const item = trigger.locator('+ .menu .menu-item').first();
          await item.waitFor();
          assert.ok(await item.evaluate((e) => e.matches(':focus')));
          await page.keyboard.press('Escape');
          assert.ok(await trigger.evaluate((e) => e.matches(':focus')));
        }
      }
    });
  }
  for (const edition of ['components', 'full']) {
    for (const reverse of [false, true]) {
      await test(edition + ' copied scripts, reverse=' + reverse, async () => {
        const ids = ['range/controlled', 'progress/controlled', 'otp-input/controlled', 'combobox/rtl', 'select/rtl'];
        await copied(reverse ? ids.reverse() : ids, edition);
        await page.locator('#controlled-progress-range').press('ArrowRight');
        assert.equal(await page.locator('#controlled-progress-status').innerText(), '51% complete.');
        await page.locator('#range-temperature-min').press('ArrowRight');
        assert.equal(await page.locator('#range-temperature-value').innerText(), '0.4, 0.7');
        await page.locator('[data-otp-set]').click();
        assert.match(await page.locator('#otp-controlled-value').innerText(), /246810/);
        for (const name of ['combobox', 'select']) {
          const language = page.locator('#' + name + '-rtl-language');
          assert.ok(await language.isEnabled());
          await language.selectOption('en');
          assert.equal(await language.inputValue(), 'en');
        }
      });
      await test(edition + ' copied toast destinations, reverse=' + reverse, async () => {
        const ids = ['toasts/types', 'sonner/success-error-and-action'];
        await copied(reverse ? ids.reverse() : ids, edition);
        await page.locator('#toast-error-trigger').click();
        await page.locator('[data-toast-action=Retry]').waitFor();
        await page.locator('[data-toast-action=Retry]').click();
        assert.equal(await page.locator('[data-toast-action-status]').innerText(), 'Retry selected.');
        await page.getByText('Show error', { exact: true }).click();
        assert.equal(await page.locator('.toast.show strong').innerText(), 'Could not save');
        assert.equal(await page.locator('.toast.show [data-toast-action=Retry]').count(), 0);
      });
    }
  }
} finally {
  await browser.close();
}
assert.deepEqual(failures, []);
console.log('Component keyboard, touch, placement, dismissal and combined consumer checks passed.');
