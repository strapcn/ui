import { routeCdn } from './route-cdn.mjs';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import { checkShuffledStyles } from './check-theme-designer-styles.mjs';
import { templates } from '../apps/docs/build/templates.mjs';
import { pageTitle } from '../apps/docs/src/site.mjs';
import {
  baseValues,
  contrastRatio,
  fromPreset,
  fromSeed,
  modes
} from '../apps/docs/src/components/theme-designer/theme.mjs';
import { restoreTheme, themeCss } from '../apps/docs/src/components/theme-designer/stylesheet.mjs';

const docs = new URL('../apps/docs/', import.meta.url);
const require = createRequire(new URL('package.json', docs));
const library = createRequire(new URL('../packages/strapcn/package.json', import.meta.url));
const stock = readFileSync(library.resolve('bootstrap/dist/css/bootstrap.css'), 'utf8');
const known = new Set(stock.match(/--bs-[\w-]+/g));
const site = JSON.parse(readFileSync(new URL('src/data/catalog.json', docs), 'utf8'));
const { preview } = await import(pathToFileURL(require.resolve('astro')).href);
const server = await preview({
  root: fileURLToPath(docs),
  outDir: process.argv[2] ?? 'dist',
  logLevel: 'error',
  server: { host: '127.0.0.1', port: 0 }
});
const origin = new URL(server.urls?.local[0] ?? 'http://127.0.0.1:' + server.port).origin;
let browser;
try {
  const catalog = await (await fetch(origin + '/theme-designer/tokens.json')).json();
  catalog.index = new Map(catalog.tokens.map((t) => [t.name, t]));
  assert.deepEqual(new Set(catalog.index.keys()), known);
  const all = Object.fromEntries([...known].map((name) => [name, { both: 'initial' }]));
  const full = themeCss({ ...fromPreset(), edits: all }, catalog);
  const seen = new Set();
  library('postcss')
    .parse(full)
    .walkDecls((d) => seen.add(d.prop));
  assert.deepEqual(seen, known);
  assert.match(full, /@media/);
  const oldDraft = restoreTheme({ seed: 0, name: 'Olive Atelier' }, catalog.index);
  assert.equal(oldDraft.name, 'Olive Atelier');
  assert.equal(themeCss(oldDraft, catalog), themeCss(fromSeed(0, 1), catalog));
  assert.notEqual(themeCss(oldDraft, catalog), themeCss(fromSeed(0), catalog));
  const secondary = '--bs-secondary-base';
  const stale = fromSeed(17);
  stale.edits = { [secondary]: { both: baseValues(stale)[secondary], light: stale.colors['secondary-base'].light } };
  assert.deepEqual(restoreTheme(stale, catalog.index).edits, {}, 'Remove redundant edits from saved drafts');
  const signatures = new Set(),
    names = new Set(),
    fonts = new Set(),
    densities = new Set();
  for (let seed = 0; seed < 256; seed++) {
    const t = fromSeed(seed);
    assert.deepEqual(t, fromSeed(seed));
    const values = baseValues(t);
    for (const key of Object.keys(values)) assert.ok(known.has(key), key);
    for (const key of ['--bs-breakpoint-md', '--bs-z-dialog', '--bs-progress-bar-animation']) {
      assert.ok(known.has(key), key);
      assert.ok(!(key in values), key);
    }
    assert.deepEqual(restoreTheme(t, catalog.index), { ...t, edits: {} });
    for (const mode of modes)
      for (const [bg, fg] of [
        ['primary-base', 'primary-contrast'],
        ['secondary-base', 'secondary-contrast'],
        ...['accent', 'success', 'warning', 'danger', 'info'].map((role) => [role + '-base', role + '-contrast']),
        ['bg-body', 'fg-body'],
        ['bg-body', 'primary-base']
      ]) {
        assert.ok(parseFloat(contrastRatio(t.colors[bg][mode], t.colors[fg][mode])) >= 4.5, 'Contrast at seed ' + seed);
      }
    signatures.add(t.colors['primary-base'].light + t.colors['secondary-base'].dark);
    names.add(t.name);
    fonts.add(t.font[0]);
    densities.add(t.density);
  }
  assert.equal(signatures.size, 256);
  assert.ok(names.size >= 230, 'Expected at least 230 distinct names in the first 256 seeds');
  assert.ok(fonts.size >= 4 && densities.size >= 5);
  const channel = process.env.STRAPCN_BROWSER_CHANNEL;
  browser = await chromium.launch(channel ? { channel } : {});
  const context = await browser.newContext({
    viewport: { width: 1440, height: 960 },
    colorScheme: 'light',
    reducedMotion: 'reduce'
  });
  await context.route('**/*', (r) => (new URL(r.request().url()).origin === origin ? r.continue() : r.abort()));
  await routeCdn(context);
  await context.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async (text) => {
          window.copiedCss = text;
        }
      }
    });
    if (!localStorage.getItem('strapcn:theme-designer:v2')) {
      localStorage.setItem(
        'strapcn:theme-designer:v1',
        JSON.stringify({ preset: 'tide', radius: 13, mode: 'light', colors: { 'primary-base': { light: '#123456' } } })
      );
    }
  });
  await checkShuffledStyles(context, origin, site, catalog);
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(origin + '/guide/theming/');
  await page.getByRole('link', { name: 'Design a theme and export its CSS' }).click();
  const editor = page.locator('strapcn-theme-designer[aria-busy=false]');
  const navigation = editor.getByRole('navigation', { name: 'Main navigation' });
  const home = navigation.getByRole('link', { name: 'Home', exact: true });
  const docsLink = navigation.getByRole('link', { name: 'Docs', exact: true });
  const frame = editor.frameLocator('iframe');
  const text = editor.getByRole('textbox', { name: 'CSS value' });
  const search = editor.getByRole('searchbox', { name: 'Search tokens' });
  const preset = editor.getByLabel('Starting theme');
  const template = editor.getByLabel('Preview template');
  const libraryToggle = editor.getByRole('button', { name: 'Token library', exact: true });
  const inspectorToggle = editor.getByRole('button', { name: 'Inspector', exact: true });
  async function switchTemplate(path) {
    await template.selectOption(path);
    await page.waitForFunction((source) => {
      const doc = document.querySelector('[data-theme-frame]')?.contentDocument;
      return doc?.location.pathname === source && !!doc.getElementById('designer-theme');
    }, path);
    assert.equal(await editor.locator('iframe').getAttribute('src'), path);
  }
  const choose = async (name) => {
    await search.fill(name);
    await editor.getByRole('button', { name, exact: true }).click();
  };
  const edit = async (name, value, mode = 'both') => {
    await choose(name);
    await editor.getByLabel('Apply to').selectOption(mode);
    await text.fill(value);
    await editor.getByRole('button', { name: 'Apply value' }).click();
    assert.equal(await editor.locator('[data-feedback]').textContent(), 'Value applied.');
  };
  const mode = async (value) => editor.locator('.td-mode label').filter({ hasText: value }).click();
  const previewColor = async (selector, expected) =>
    page.waitForFunction(
      ({ selector, expected }) => {
        const doc = document.querySelector('[data-theme-frame]').contentDocument;
        const element = doc?.querySelector(selector);
        return element && doc.defaultView.getComputedStyle(element).backgroundColor === expected;
      },
      { selector, expected },
      { timeout: 8000 }
    );
  await editor.getByRole('button', { name: 'Shuffle theme' }).waitFor();
  assert.equal(await page.getByRole('main', { name: 'Theme designer', exact: true }).count(), 1);
  assert.equal(await page.locator('header, footer, h1, .main-frame, .docs-page-meta').count(), 0);
  assert.equal(await page.title(), pageTitle('Theme designer'));
  assert.equal(await home.getAttribute('href'), '/');
  assert.equal(await home.textContent().then((text) => text.trim()), 'strapcn');
  assert.equal(await docsLink.getAttribute('href'), '/guide/introduction/');

  async function checkDashboard() {
    await frame.locator('#designer-theme').waitFor({ state: 'attached' });
    await frame.getByRole('heading', { name: 'Dashboard', exact: true }).waitFor();
    assert.equal(await template.inputValue(), '/admin/default/');
    assert.equal(await frame.locator('[href*="/showcase/"], [src*="/showcase/"]').count(), 0);
    assert.equal(await frame.locator('.metric').count(), 4);
    assert.equal(await frame.locator('.bar[role=img]').count(), 12);
    assert.equal(await frame.locator('.recent li').count(), 5);
    const bounds = await frame.locator('html').evaluate((html) => {
      const width = html.clientWidth;
      const cards = Array.from(html.querySelectorAll('.metrics .card, .visuals .card'));
      return {
        width,
        scrollWidth: html.scrollWidth,
        gap: parseFloat(getComputedStyle(html.querySelector('.metrics')).columnGap),
        cardPadding: parseFloat(getComputedStyle(cards[0]).paddingLeft),
        buttonPadding: parseFloat(getComputedStyle(html.querySelector('[data-report]')).paddingLeft),
        visible: cards.filter((card) => {
          const rect = card.getBoundingClientRect();
          return rect.width > 0 && rect.height > 0 && rect.left >= -1 && rect.right <= width + 1;
        }).length
      };
    });
    assert.equal(bounds.visible, 6, JSON.stringify(bounds));
    assert.ok(bounds.scrollWidth <= bounds.width + 1, JSON.stringify(bounds));
    assert.ok(bounds.gap > 0 && bounds.cardPadding > 0 && bounds.buttonPadding > 0, JSON.stringify(bounds));
    await frame.locator('.recent li').last().scrollIntoViewIfNeeded();
  }

  async function checkControls() {
    await frame.locator('.segments a[href="/admin/default/analytics/"]').click();
    await frame.getByRole('heading', { name: 'Conversion' }).waitFor();
    await frame.locator('.segments a[href="/admin/default/"]').click();
    await frame.locator('.recent').waitFor();
    await frame.getByRole('button', { name: 'Open theme settings' }).click();
    const sheet = frame.locator('.theme-sheet[open]');
    assert.ok(await sheet.locator('[value=dark]').isChecked());
    await sheet.locator('[value=light]').check();
    assert.ok(await editor.getByRole('radio', { name: 'Light' }).isChecked());
    await mode('Dark');
    assert.ok(await sheet.locator('[value=dark]').isChecked());
    await sheet.locator('[value=rtl]').check();
    await frame.locator('html[dir=rtl][data-bs-theme=dark]').waitFor({ state: 'attached' });
    await sheet.locator('[value=ltr]').check();
    await sheet.getByRole('button', { name: 'Close' }).click();
    assert.equal(await page.evaluate(() => localStorage.getItem('strapcn-admin-v1')), null);
    assert.ok(await frame.locator('.team img').evaluate((img) => img.naturalWidth > 0));
  }

  async function checkWorkspaceBounds() {
    const sizes = await editor.evaluate((root) => {
      const box = (el) => {
        const { left, right, top, bottom, width, height } = el.getBoundingClientRect();
        return { left, right, top, bottom, width, height };
      };
      const page = document.documentElement;
      return {
        workspace: box(root),
        grid: box(root.querySelector('.td-grid')),
        panels: Array.from(root.querySelectorAll('.td-panel'))
          .filter((el) => el.getClientRects().length)
          .map(box),
        controls: Array.from(
          root.querySelectorAll(
            '.td-nav a, .td-toolbar > .td-theme-picker, .td-swatches, .td-views, .td-mode, .td-toolbar > .td-actions'
          ),
          box
        ),
        frame: box(root.querySelector('iframe')),
        width: page.clientWidth,
        height: window.innerHeight,
        scrollWidth: page.scrollWidth,
        scrollHeight: page.scrollHeight
      };
    });
    const { workspace, grid, width, height, panels } = sizes;
    const close = (actual, expected) => assert.ok(Math.abs(actual - expected) <= 1, actual + ' vs ' + expected);
    close(workspace.top, 0);
    close(workspace.height, height);
    close(grid.bottom, height);
    if (sizes.frame.height) close(sizes.frame.top, grid.top);
    close(panels[0].left, 0);
    close(panels.at(-1).right, width);
    for (const [i, panel] of panels.entries()) {
      close(panel.top, grid.top);
      close(panel.bottom, height);
      if (i > 0) close(panel.left, panels[i - 1].right);
    }
    for (const [index, control] of sizes.controls.entries()) {
      assert.ok(control.width > 0 && control.left >= 0 && control.right <= width + 1, JSON.stringify(control));
      for (const other of sizes.controls.slice(index + 1)) {
        const overlapWidth = Math.min(control.right, other.right) - Math.max(control.left, other.left);
        const overlapHeight = Math.min(control.bottom, other.bottom) - Math.max(control.top, other.top);
        assert.ok(overlapWidth <= 1 || overlapHeight <= 1, 'Toolbar controls overlap at ' + width + 'px');
      }
    }
    assert.ok(sizes.scrollWidth <= width + 1 && sizes.scrollHeight <= height + 1, JSON.stringify(sizes));
    return sizes;
  }

  for (const viewport of [
    { width: 2560, height: 1200 },
    { width: 1440, height: 960 }
  ]) {
    await page.setViewportSize(viewport);
    const { panels, frame } = await checkWorkspaceBounds();
    assert.equal(panels.length, 3);
    assert.ok(frame.width >= panels[1].width - 1);
    if (viewport.height === 1200) assert.ok(frame.height > 900);
    await checkDashboard();
  }
  assert.equal(await preset.inputValue(), 'tide');
  const expand = editor.getByRole('button', { name: 'Expand preview' });
  assert.deepEqual(
    await template.locator('option').evaluateAll((items) => items.map((item) => item.value).sort()),
    templates.map((item) => item.source).sort()
  );
  assert.equal(await editor.locator('.td-preview .td-head').count(), 0);
  assert.equal(await editor.locator('.td-toolbar select').count(), 2);
  const beforeExpand = await frame.locator('#designer-theme').textContent();
  await expand.click();
  assert.equal((await checkWorkspaceBounds()).panels.length, 1);
  assert.equal(await expand.getAttribute('aria-pressed'), 'true');
  await checkDashboard();
  await page.keyboard.press('Escape');
  assert.equal((await checkWorkspaceBounds()).panels.length, 3);
  assert.equal(await frame.locator('#designer-theme').textContent(), beforeExpand);
  assert.equal(await editor.locator('[data-color-code]').textContent(), '#123456');
  await previewColor('[data-report]', 'rgb(18, 52, 86)');
  await previewColor('.bar > div', 'rgb(18, 52, 86)');
  await libraryToggle.click();
  assert.equal((await checkWorkspaceBounds()).panels.length, 2);
  assert.equal(await libraryToggle.getAttribute('aria-expanded'), 'false');
  await expand.click();
  await expand.click();
  assert.equal((await checkWorkspaceBounds()).panels.length, 2);
  await inspectorToggle.click();
  assert.equal((await checkWorkspaceBounds()).panels.length, 1);
  await libraryToggle.click();
  assert.equal((await checkWorkspaceBounds()).panels.length, 2);
  await editor.locator('[data-swatch]').first().click();
  assert.equal(await inspectorToggle.getAttribute('aria-expanded'), 'true');
  await checkDashboard();
  await previewColor('[data-report]', 'rgb(18, 52, 86)');
  const secondaryRow = editor.getByRole('button', { name: secondary, exact: true });
  const applyValue = editor.getByRole('button', { name: 'Apply value' });
  const revert = editor.getByRole('button', { name: 'Revert edit' });
  const scope = editor.getByLabel('Apply to');
  async function checkSecondary(edited) {
    assert.equal(await secondaryRow.getAttribute('data-edited'), String(edited));
    assert.equal(await editor.locator('[data-edit-count]').textContent(), edited ? '1' : '0');
    assert.equal(!!(await editor.locator('[data-pin-state]').textContent()), edited);
    assert.equal(
      await page.evaluate(
        (key) => !!JSON.parse(localStorage.getItem('strapcn:theme-designer:v2')).edits[key],
        secondary
      ),
      edited
    );
  }
  await secondaryRow.click();
  const originalPair = await text.inputValue();
  await applyValue.click();
  await checkSecondary(false);
  assert.ok(await editor.locator('[data-undo]').isDisabled());
  await editor.getByRole('button', { name: 'Edit Secondary', exact: true }).click();
  const originalLight = await text.inputValue();
  await editor.locator('[data-picker]').fill('#ffffff');
  assert.equal(await editor.locator('[data-color-code]').textContent(), '#ffffff');
  await checkSecondary(true);
  await secondaryRow.click();
  assert.equal(await scope.inputValue(), 'light');
  assert.equal(await text.inputValue(), '#ffffff');
  await revert.click();
  await checkSecondary(false);
  await text.fill('#123abc');
  assert.equal(await editor.locator('[data-color-code]').textContent(), '#123abc');
  await checkSecondary(false);
  await applyValue.click();
  await text.fill(originalLight.toUpperCase());
  await applyValue.click();
  await checkSecondary(false);
  await editor.locator('[data-undo]').click();
  await checkSecondary(true);
  await editor.locator('[data-redo]').click();
  await checkSecondary(false);
  await secondaryRow.click();
  await text.fill('#aabbcc');
  await applyValue.click();
  await text.fill(originalPair);
  await applyValue.click();
  await checkSecondary(false);
  await edit(secondary, '#ffffff', 'light');
  await edit(secondary, '#222222', 'dark');
  await revert.click();
  await checkSecondary(true);
  assert.match(await editor.locator('[data-pin-state]').innerText(), /Light only/);
  await scope.selectOption('both');
  await editor.getByRole('button', { name: 'Reset token' }).click();
  await checkSecondary(false);
  await page.reload();
  await secondaryRow.click();
  assert.equal(await text.inputValue(), originalPair);
  await checkSecondary(false);
  await editor.getByLabel('Edited only').check();
  assert.equal(await editor.locator('[data-results] button').count(), 0);
  await editor.getByLabel('Edited only').uncheck();
  assert.equal(await editor.locator('[data-total]').innerText(), known.size.toLocaleString('en'));
  await editor.getByLabel('Token group').selectOption('Navigation');
  assert.match(await editor.locator('[data-results]').innerText(), /--bs-/);
  await editor.getByRole('button', { name: 'Next token page' }).click();
  await editor.getByLabel('Token group').selectOption('');
  await search.fill('background button');
  assert.ok(await editor.getByRole('button', { name: '--bs-btn-bg', exact: true }).isVisible());
  await choose('--bs-card-border-radius');
  await text.fill('red');
  await editor.getByRole('button', { name: 'Apply value' }).click();
  assert.equal(await text.getAttribute('aria-invalid'), 'true');
  await edit('--bs-card-border-radius', '21px');
  await edit('--bs-btn-bg', '#a13c59', 'dark');
  await edit('--bs-heading-font-family', 'Georgia, serif');
  await edit('--bs-ratio', '3 / 2');
  await edit('--bs-spacer-5', '23px');
  await mode('Dark');
  await search.fill('--bs-btn-bg');
  assert.equal(
    await editor
      .locator('[data-token="--bs-btn-bg"]')
      .evaluate((row) => getComputedStyle(row, '::before').backgroundColor),
    'rgb(161, 60, 89)'
  );
  await previewColor('[data-report]', 'rgb(161, 60, 89)');
  assert.equal(await frame.locator('.chart').evaluate((el) => getComputedStyle(el).borderTopLeftRadius), '21px');
  assert.match(
    await frame
      .locator('.chart h2')
      .first()
      .evaluate((el) => getComputedStyle(el).fontFamily),
    /Georgia/
  );
  await checkControls();
  await frame.locator('.rail a[href="/admin/default/tasks/"]').click();
  const filter = frame.locator('#filter');
  await filter.fill('Design team');
  await libraryToggle.click();
  await inspectorToggle.click();
  await expand.click();
  assert.equal(await filter.inputValue(), 'Design team');
  await editor.getByRole('button', { name: 'Shuffle theme' }).click();
  assert.equal(await filter.inputValue(), 'Design team');
  await frame.locator('.rail a[href="/admin/default/"]').click();
  await frame.locator('.chart').waitFor();
  const shuffled = await frame.locator('#designer-theme').textContent();
  const generated = await preset.locator('option:checked').innerText();
  assert.equal(await preset.inputValue(), 'generated');
  await editor.getByRole('button', { name: 'Shuffle theme' }).click();
  assert.notEqual(await preset.locator('option:checked').innerText(), generated);
  assert.notEqual(await frame.locator('#designer-theme').textContent(), shuffled);
  await editor.getByRole('button', { name: 'Undo change' }).click();
  assert.equal(await frame.locator('#designer-theme').textContent(), shuffled);
  await editor.getByRole('button', { name: 'Redo change' }).click();
  await editor.getByRole('button', { name: 'Undo change' }).click();
  await page.reload();
  await editor.waitFor();
  assert.equal(await preset.locator('option:checked').innerText(), generated);
  assert.equal(await frame.locator('#designer-theme').textContent(), shuffled);
  await search.fill('');
  await editor.getByLabel('Edited only').check();
  assert.equal(await editor.locator('[data-results] button').count(), 5);
  await editor.getByLabel('Edited only').uncheck();

  async function exported(target) {
    await editor.getByRole('button', { name: 'Export CSS' }).click();
    const dialog = page.getByRole('dialog', { name: 'Export theme' });
    const format = dialog.getByLabel('Export for');
    assert.equal(await format.inputValue(), 'strapcn');
    await format.selectOption(target);
    const css = await dialog.getByRole('textbox', { name: 'Theme CSS' }).inputValue();
    assert.equal(await frame.locator('#designer-theme').textContent(), shuffled);
    if (target === 'strapcn') assert.equal(css, shuffled);
    else assert.notEqual(css, shuffled);
    await dialog.getByRole('button', { name: 'Copy CSS' }).click();
    assert.equal(await page.evaluate(() => window.copiedCss), css);
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      dialog.getByRole('link', { name: 'Download CSS' }).click()
    ]);
    assert.equal(download.suggestedFilename(), generated.toLowerCase().replaceAll(' ', '-') + '-' + target + '.css');
    const bytes = [];
    for await (const chunk of await download.createReadStream()) bytes.push(chunk);
    assert.equal(Buffer.concat(bytes).toString(), css);
    await page.keyboard.press('Escape');
    return css;
  }
  const native = await exported('bootstrap');
  for (const name of native.match(/--[\w-]+/g)) assert.ok(known.has(name), name);
  const compatible = await exported('strapcn');
  await checkDashboard();
  await checkControls();
  await previewColor('[data-report]', 'rgb(161, 60, 89)');
  const website = frame.locator('#designer-theme');
  await switchTemplate('/website/forma/');
  await page.goBack();
  await checkDashboard();
  assert.equal(new URL(page.url()).searchParams.get('template'), 'admin/default');
  await page.goForward();
  await frame.locator('#featured').waitFor();
  await website.waitFor({ state: 'attached' });
  assert.equal(await template.inputValue(), '/website/forma/');
  assert.equal(new URL(page.url()).searchParams.get('template'), 'website/forma');
  const lite = site.previewUrl + '/' + site.editions.lite.stem + '.min';
  assert.equal(await frame.locator('link[href$=".min.css"]').getAttribute('href'), lite + '.css');
  assert.equal(await frame.locator('script[src$=".min.js"]').getAttribute('src'), lite + '.js');
  assert.equal(await frame.locator('[href*="/showcase/"], [src*="/showcase/"], [href*="marketing.css"]').count(), 0);
  assert.equal(await frame.locator('.mast .wordmark').innerText(), 'Forma');
  assert.match(await frame.locator('#featured h1').evaluate((el) => getComputedStyle(el).fontFamily), /Georgia/);
  assert.equal(await website.textContent(), compatible);
  await previewColor('.mast .action', 'rgb(161, 60, 89)');
  assert.equal(await frame.locator('#mode').getAttribute('aria-pressed'), 'true');
  await mode('Light');
  assert.equal(await frame.locator('#mode').getAttribute('aria-pressed'), 'false');
  await edit('--bs-primary-base', '#154682', 'light');
  await previewColor('.mast .action', 'rgb(21, 70, 130)');
  await editor.locator('[data-undo]').click();
  await frame.locator('.accordion-header').nth(1).click();
  await frame.getByRole('button', { name: 'Next project' }).click();
  const project = frame.locator('.featured-project').filter({ hasText: 'Tide Inn' });
  await project.waitFor();
  await editor.getByRole('button', { name: 'Shuffle theme' }).click();
  assert.ok(await project.isVisible());
  assert.match(await frame.locator('details[open] summary').innerText(), /Interior design/);
  const shuffledSite = await website.textContent();
  assert.notEqual(shuffledSite, compatible);
  await project.click();
  await frame.locator('.enlarge').waitFor();
  assert.equal(await website.textContent(), shuffledSite);
  await frame.locator('#mode').click();
  assert.ok(await editor.getByRole('radio', { name: 'Dark' }).isChecked());
  assert.equal(await page.evaluate(() => localStorage.getItem('forma-mode')), null);
  await editor.locator('[data-undo]').click();
  assert.equal(await website.textContent(), compatible);
  await frame.locator('.back').click();
  await frame.locator('[data-filter=Hospitality]').click();
  assert.equal(await frame.locator('.project-card:visible').count(), 2);
  await previewColor('.mast .action', 'rgb(161, 60, 89)');
  await frame.locator('.mast .action').click();
  const inquiry = frame.getByLabel('Project details');
  await inquiry.fill('Renovating a cabin');
  await mode('Light');
  assert.equal(await inquiry.inputValue(), 'Renovating a cabin');
  assert.equal(await website.textContent(), compatible);
  await frame.locator('.mast .wordmark').click();
  await frame.locator('#featured').waitFor();
  await editor.locator('[data-export]').click();
  assert.equal(await editor.locator('[data-css]').inputValue(), compatible);
  assert.match(await editor.locator('[data-download]').getAttribute('download'), /-strapcn-lite\.css$/);
  await page.keyboard.press('Escape');
  await page.reload();
  await website.waitFor({ state: 'attached' });
  assert.equal(await template.inputValue(), '/website/forma/');
  for (const width of [1920, 1400, 1024, 820, 390, 320]) {
    await page.setViewportSize({ width, height: 844 });
    await checkWorkspaceBounds();
    assert.ok(
      await frame.locator('html').evaluate((html) => html.scrollWidth <= html.clientWidth + 1),
      'Lite website overflow at ' + width
    );
  }
  await page.setViewportSize({ width: 1440, height: 960 });
  await switchTemplate('/website/pip-and-play/');
  assert.equal(await website.textContent(), compatible);
  assert.equal(await frame.locator('#mode').getAttribute('aria-pressed'), 'false');
  await frame.locator('#mode').click();
  assert.ok(await editor.getByRole('radio', { name: 'Dark' }).isChecked());
  assert.equal(await page.evaluate(() => localStorage.getItem('pip-and-play-mode')), null);
  await frame.locator('.lead .secondary').click();
  await frame.locator('[data-age="2"]').click();
  assert.equal(await frame.locator('[data-ages]:visible').count(), 3);
  await mode('Light');
  assert.equal(await frame.locator('#mode').getAttribute('aria-pressed'), 'false');
  assert.equal(await frame.locator('[data-ages]:visible').count(), 3);
  assert.equal(await website.textContent(), compatible);
  await editor.locator('[data-export]').click();
  assert.match(await editor.locator('[data-export-help]').textContent(), /Pip & Play/);
  assert.equal(await editor.locator('[data-css]').inputValue(), compatible);
  await page.keyboard.press('Escape');
  await page.goto(origin + '/theme-designer/');
  await frame.locator('.lead .secondary').waitFor();
  assert.equal(await template.inputValue(), '/website/pip-and-play/');
  await page.goto(origin + '/theme-designer/?template=website/forma');
  await frame.locator('#featured').waitFor();
  assert.equal(await template.inputValue(), '/website/forma/');
  await switchTemplate('/admin/default/');
  await checkDashboard();
  const fixture = await context.newPage();
  const bootstrap = '/theme-designer/bootstrap.css';
  for (const path of [
    bootstrap,
    ...Object.values(site.editions).map((e) => '/cdn/' + site.version + '/' + e.stem + '.min.css')
  ]) {
    const css = path === bootstrap ? native : compatible;
    const markup =
      '<button class="btn-solid theme-primary">Action</button><div class="card">Card</div><div class="ratio-16x9">Box</div>';
    await fixture.setContent(
      '<!doctype html><html data-bs-theme="light"><head><link rel="stylesheet" href="' +
        origin +
        path +
        '"><style>*{transition:none!important}</style><style>' +
        css +
        '</style></head><body>' +
        markup +
        '<section data-bs-theme="dark">' +
        markup +
        '</section></body></html>'
    );
    const actual = await fixture.evaluate(() => {
      const style = (sel) => getComputedStyle(document.querySelector(sel));
      return {
        card: style('.card').borderTopLeftRadius,
        light: style('button').backgroundColor,
        dark: style('section button').backgroundColor,
        spacing: style('body').getPropertyValue('--bs-spacer-5').trim(),
        ratio: style('.ratio-16x9').aspectRatio
      };
    });
    assert.equal(actual.card, '21px', path);
    assert.notEqual(actual.light, 'rgb(161, 60, 89)', path);
    assert.equal(actual.dark, 'rgb(161, 60, 89)', path);
    assert.equal(actual.spacing, '23px', path);
    assert.equal(actual.ratio, '3 / 2', path);
    await fixture.evaluate(() => document.documentElement.removeAttribute('data-bs-theme'));
    await fixture.emulateMedia({ colorScheme: 'dark' });
    assert.equal(
      await fixture
        .locator('button')
        .first()
        .evaluate((el) => getComputedStyle(el).backgroundColor),
      'rgb(161, 60, 89)',
      path + ' system mode'
    );
    await fixture.emulateMedia({ colorScheme: 'light' });
  }
  for (const width of [820, 450, 420, 390, 320]) {
    await page.setViewportSize({ width, height: 844 });
    await libraryToggle.click();
    assert.equal((await checkWorkspaceBounds()).panels.length, width >= 704 ? 2 : 1);
    await choose('--bs-spacer-5');
    assert.equal(await text.inputValue(), '23px');
    assert.equal(await inspectorToggle.getAttribute('aria-expanded'), 'true');
    assert.equal(await libraryToggle.getAttribute('aria-expanded'), 'false');
    await inspectorToggle.click();
    await checkDashboard();
    assert.equal((await checkWorkspaceBounds()).panels.length, 1);
  }
  await inspectorToggle.click();
  await editor.getByRole('button', { name: 'Revert edit' }).click();
  assert.notEqual(await text.inputValue(), '23px');
  assert.deepEqual(errors, []);
  console.log(
    known.size +
      ' Bootstrap tokens, 256 generated palettes, five style profiles in both modes, scoped resets, interactive admin and Lite website previews, exports, draft migration, undo/redo and responsive layouts passed.'
  );
} finally {
  await browser?.close();
  await server.stop();
}
