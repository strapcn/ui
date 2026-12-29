import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium, firefox, webkit } from 'playwright';
import { catalog, cdn, routeCdn } from './route-cdn.mjs';

export async function componentConsumer(engine = 'chromium') {
  // Run the code a visitor copies, including the deferred script order from the installation guide.
  const origin = 'http://127.0.0.1:4391';
  const browser = await { chromium, firefox, webkit }[engine].launch(
    engine === 'chromium' ? { channel: process.env.STRAPCN_BROWSER_CHANNEL } : {}
  );
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    reducedMotion: 'reduce',
    hasTouch: true,
    permissions: engine === 'chromium' ? ['clipboard-read', 'clipboard-write'] : []
  });
  page.setDefaultTimeout(3000);
  const errors = [];
  const failures = [];
  page.on('pageerror', (error) => errors.push(error.message));
  let fixture;
  await page.route('**/*', (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== origin) return route.abort();
    if (url.pathname !== '/') {
      const path = join('apps/docs/dist', url.pathname, url.pathname.endsWith('/') ? 'index.html' : '');
      return existsSync(path) ? route.fulfill({ path }) : route.abort();
    }
    return route.fulfill({ contentType: 'text/html', body: fixture });
  });
  await routeCdn(page);

  async function check(id, run, { form = false, width = 390, layout = '', rtl = false, exampleScript = true } = {}) {
    const [name, slug] = id.split('/');
    const example = catalog.components
      .find((item) => item.id === 'components/' + name)
      .examples.find((e) => e.id === slug);
    if (!example) {
      failures.push('Missing example ' + id);
      return;
    }
    const html = readFileSync(join('apps/docs/dist/components', name, 'index.html'), 'utf8');
    const code = await page.evaluate(
      ({ html, id }) => {
        const doc = new DOMParser().parseFromString(html, 'text/html');
        const sample = doc.querySelector('[data-example-id="components/' + id + '"]');
        return Object.fromEntries(
          [...sample.querySelectorAll('[data-code-panel]')].map((panel) => [
            panel.dataset.codePanel,
            panel.querySelector('[data-raw-code]').textContent
          ])
        );
      },
      { html, id }
    );
    const editions = Object.keys(catalog.editions);
    const minimum = editions.indexOf(example.edition);
    assert.ok(minimum >= 0, id);
    for (const edition of editions.slice(minimum)) {
      try {
        errors.length = 0;
        const stem = cdn + catalog.editions[edition].stem + '.min';
        fixture = `<!doctype html><meta charset="utf-8">
        <link rel="stylesheet" href="${rtl ? stem.replace(/\.min$/, '.rtl.min') : stem}.css"><script defer src="${stem}.js"></script>
        <style>body { margin: 0; ${layout} } ${code.css || ''}</style>
        <body class="strapcn" dir="${rtl ? 'rtl' : 'ltr'}">${form ? '<form>' + code.html + '</form>' : code.html}
        <script>${exampleScript ? code.js || '' : ''}</script></body>`;
        await page.setViewportSize({ width, height: 844 });
        await page.goto(origin);
        assert.ok(await page.evaluate(() => !!window.strapcn), 'bundle did not load');
        await run(edition);
        assert.deepEqual(errors, []);
      } catch (error) {
        failures.push([id, edition, error.message, ...errors].join(' '));
      }
    }
  }

  async function reset(cancel = false) {
    await page.locator('form').evaluate(async (form, cancel) => {
      if (cancel) form.addEventListener('reset', (event) => event.preventDefault(), { once: true });
      form.reset();
      await new Promise((done) => setTimeout(done, 0));
    }, cancel);
  }

  return { browser, page, check, origin, reset, failures };
}

// A native control or a menu can outgrow its design minimum when the
// platform font, localized options or keyboard shortcuts need more room.
export async function assertContentWidth(locator, minimum) {
  const { actual, floor, natural } = await locator.evaluate(async (el) => {
    await document.fonts.ready;
    const actual = el.getBoundingClientRect().width;
    const probe = el.cloneNode(true);
    Object.assign(probe.style, { position: 'absolute', visibility: 'hidden', width: '0px' });
    // Preserve the trigger + menu selector that sets the border width.
    el.before(probe);
    const floor = probe.getBoundingClientRect().width;
    Object.assign(probe.style, { width: 'max-content', minWidth: '0', maxWidth: 'none' });
    const natural = probe.getBoundingClientRect().width;
    probe.remove();
    return { actual, floor, natural };
  });
  assert.equal(floor, minimum, 'Minimum width');
  assert.equal(actual, Math.max(minimum, natural), 'Width including the intrinsic content');
}
