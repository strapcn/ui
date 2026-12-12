import assert from 'node:assert/strict';
import { baseValues, contrastRatio, fromSeed, modes } from '../apps/docs/src/components/theme-designer/theme.mjs';
import { themeCss } from '../apps/docs/src/components/theme-designer/stylesheet.mjs';

const markup = `<article class="card"><div class="card-body">
  <h1>Project overview</h1><a href="#activity">Activity</a>
  <button class="btn-solid theme-primary">Save</button>
  <button class="btn-solid btn-sm theme-primary">Small</button>
  <button class="btn-solid btn-lg theme-primary">Large</button>
  <input class="form-control" aria-label="Project" placeholder="Project name">
  <input class="form-control is-invalid" aria-label="Invalid">
  <div class="alert theme-info">Review in progress</div>
  <span class="badge theme-success">Approved</span>
  <span id="focus-ink" style="color:var(--bs-focus-ring-color)"></span>
</div></article>`;

// Read resolved pixels; Bootstrap can return light-dark(), color-mix() and translucent surfaces.
function measure(mode) {
  document.documentElement.dataset.bsTheme = mode;
  const el = (selector) => document.querySelector(selector);
  const style = (selector) => getComputedStyle(el(selector));
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  function pixel(...colors) {
    ctx.clearRect(0, 0, 1, 1);
    for (const color of colors) {
      ctx.fillStyle = color;
      ctx.fillRect(0, 0, 1, 1);
    }
    return (
      '#' +
      [...ctx.getImageData(0, 0, 1, 1).data]
        .slice(0, 3)
        .map((c) => c.toString(16).padStart(2, '0'))
        .join('')
    );
  }
  const paper = pixel(
    mode === 'light' ? '#fff' : '#000',
    style('body').backgroundColor,
    style('.card').backgroundColor
  );
  const pairs = {};
  for (const selector of ['h1', 'a', '.btn-solid', '.form-control', '.alert', '.badge']) {
    const s = style(selector);
    const bg = pixel(paper, s.backgroundColor);
    pairs[selector] = [pixel(bg, s.color), bg];
  }
  const input = el('.form-control');
  const field = style('.form-control');
  const fieldBg = pixel(paper, field.backgroundColor);
  const boundary = [pixel(fieldBg, field.borderTopColor), fieldBg];
  const ring = [pixel(paper, style('#focus-ink').color), paper];
  const invalid = style('.is-invalid').borderTopColor;
  const normal = field.borderTopColor;
  input.focus();
  const focusVisible = field.outlineStyle !== 'none' || field.boxShadow !== 'none';
  input.blur();
  return {
    pairs,
    boundary,
    ring,
    focusVisible,
    invalid,
    normal,
    cardBorder: style('.card').borderTopWidth,
    radius: style('.card').borderTopLeftRadius,
    shadow: style('.card').boxShadow,
    padding: style('.card-body').paddingLeft,
    typeSize: style('h1').fontSize,
    buttonPadding: style('.btn-solid').paddingLeft,
    heights: ['.btn-sm', '.btn-solid', '.btn-lg'].map((s) => el(s).getBoundingClientRect().height)
  };
}

export async function checkShuffledStyles(context, origin, site, catalog) {
  const themes = new Map();
  for (let seed = 0; seed < 256; seed++) {
    const theme = fromSeed(seed);
    if (!themes.has(theme.font[0])) themes.set(theme.font[0], theme);
  }
  assert.equal(themes.size, 5);
  // Seed 50 previously lost text contrast when the strapcn hover background became translucent.
  const samples = [...themes.values(), fromSeed(50)];
  const fixture = await context.newPage();
  const paths = [
    '/theme-designer/bootstrap.css',
    ...Object.values(site.editions).map((e) => '/cdn/' + site.version + '/' + e.stem + '.min.css')
  ];
  try {
    for (const path of paths) {
      const target = path.startsWith('/cdn/') ? 'strapcn' : 'bootstrap';
      await fixture.setContent(
        '<!doctype html><link rel="stylesheet" href="' +
          origin +
          path +
          '"><style id="generated"></style><style>*{transition:none!important;animation:none!important}</style>' +
          markup
      );
      const variants = {
        radius: new Set(),
        shadow: new Set(),
        padding: new Set(),
        typeSize: new Set(),
        buttonPadding: new Set()
      };
      for (const theme of samples) {
        const profile = theme.font[0];
        const vars = baseValues(theme);
        await fixture.locator('#generated').evaluate(
          (el, css) => {
            el.textContent = css;
          },
          themeCss(theme, catalog, target)
        );
        for (const mode of modes) {
          await fixture.mouse.move(0, 0);
          const sample = await fixture.evaluate(measure, mode);
          const label = [path, profile, mode].join(' ');
          for (const [selector, pair] of Object.entries(sample.pairs)) {
            assert.ok(parseFloat(contrastRatio(...pair)) >= 4.5, label + ' text ' + selector + ' ' + pair);
          }
          for (const pair of [sample.boundary, sample.ring]) {
            assert.ok(parseFloat(contrastRatio(...pair)) >= 3, label + ' field or focus ' + pair);
          }
          const button = fixture.locator('button').first();
          await button.hover();
          const hover = await fixture.evaluate(measure, mode);
          assert.ok(parseFloat(contrastRatio(...hover.pairs['.btn-solid'])) >= 4.5, label + ' hovered button');
          await fixture.mouse.down();
          try {
            const pressed = await fixture.evaluate(measure, mode);
            assert.ok(parseFloat(contrastRatio(...pressed.pairs['.btn-solid'])) >= 4.5, label + ' pressed button');
          } finally {
            await fixture.mouse.up();
          }
          assert.ok(sample.focusVisible, label + ' focus indicator');
          assert.notEqual(sample.invalid, sample.normal, label + ' validation border');
          assert.equal(sample.cardBorder, vars['--bs-card-border-width'], label + ' card stroke');
          assert.equal(sample.shadow === 'none', profile === 'Editorial', label + ' elevation');
          const [small, regular, large] = sample.heights;
          assert.ok(small < regular && regular < large, label + ' button sizes ' + sample.heights);
          if (mode === 'light') for (const [key, set] of Object.entries(variants)) set.add(sample[key]);
        }
      }
      for (const [key, set] of Object.entries(variants))
        assert.ok(set.size >= 3, path + ' needs visible variation in ' + key);
    }
  } finally {
    await fixture.close();
  }
}
