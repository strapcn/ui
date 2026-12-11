// Live example. Run from the strapcn checkout so dependencies resolve even from Skills Manager.
import { mkdir, mkdtemp } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { compareParts } from './compare-parts.mjs';

const fromCheckout = createRequire(resolve('package.json'));
const { chromium } = fromCheckout('playwright');
const upstream = 'https://ui.shadcn.com/docs/components/base/button-group';
const monorepo = existsSync(resolve('packages/catalog'));
const localPath = monorepo ? '/previews/components/button-group/select.html' : '/docs/components/button-group';
const target = process.argv[2] || localPath;
const base = process.env.DOCS_BASE_URL || (monorepo ? undefined : 'http://localhost:9001');
if (!base && !/^https?:\/\//i.test(target)) {
  throw new Error('Set DOCS_BASE_URL to the verified local server origin or pass an absolute preview URL');
}
const preview = new URL(target, base).href;
const viewport = { width: 390, height: 844 };
const cache = resolve('.cache');
await mkdir(cache, { recursive: true });
const output = await mkdtemp(join(cache, 'parity-currency-'));
console.log('Evidence directory', output);
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });

async function settle(part) {
  await part.waitFor({ state: 'visible' });
  const handle = await part.elementHandle();
  try {
    await part.page().waitForFunction(
      (el) => {
        if (!el?.isConnected) return false;
        const running = (a) =>
          (a.pending || a.playState === 'running') && a.effect?.getComputedTiming().endTime !== Infinity;
        if (document.fonts.status !== 'loaded' || el.getAnimations({ subtree: true }).some(running)) return false;
        for (let node = el.parentElement; node; node = node.parentElement) {
          if (node.getAnimations().some(running)) return false;
        }
        return true;
      },
      handle,
      { timeout: 10000 }
    );
  } finally {
    await handle?.dispose();
  }
}

async function prepare(url, popupSelector) {
  const page = await browser.newPage({ viewport, deviceScaleFactor: 1, colorScheme: 'light', locale: 'en-US' });
  page.setDefaultTimeout(10000);
  const res = await page.goto(url);
  if (!res?.ok()) throw new Error('Could not load ' + url + ' (' + res?.status() + ')');
  // The trigger can become aria-hidden while the popup is open. It remains a visible anchor.
  const trigger = page.getByPlaceholder('10.00', { exact: true }).locator('..').locator('button[role="combobox"]');
  const panel = page.locator(popupSelector);
  const pound = panel.getByRole('option', { name: /British Pound/ });
  await trigger.waitFor({ state: 'visible' });
  assert.ok((await trigger.textContent()).includes('$'), 'Currency trigger starts with US dollars');
  await trigger.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await settle(trigger);
  return { page, trigger, panel, pound };
}

try {
  const [reference, local] = await Promise.all([
    prepare(upstream, '[data-slot="select-content"]:visible'),
    prepare(preview, '#button-group-payment .strapcn-select-popup:visible')
  ]);
  async function record(key, stage, anchor) {
    const pair = await compareParts({
      reference: reference[key],
      local: local[key],
      anchors: anchor ? { reference: reference[anchor], local: local[anchor] } : undefined,
      directory: join(output, stage)
    });
    console.log(
      stage,
      JSON.stringify({
        widths: [pair.reference.rect.width, pair.local.rect.width],
        placement: pair.diff.placement,
        pixels: pair.pixels,
        warnings: pair.warnings
      })
    );
    return pair;
  }
  await record('trigger', 'closed');
  for (const side of [reference, local]) {
    await side.trigger.click();
    await side.pound.waitFor({ state: 'visible' });
    await settle(side.panel);
  }
  const panel = await record('panel', 'open', 'trigger');
  for (const side of [reference, local]) {
    await side.pound.hover();
    await settle(side.pound);
  }
  const option = await record('pound', 'option-hover', 'panel');
  for (const side of [reference, local]) {
    await side.pound.click();
    await side.panel.waitFor({ state: 'hidden' });
    assert.ok((await side.trigger.textContent()).includes('£'), 'Currency trigger displays the selected pound');
  }
  assert.equal(await local.page.locator('#button-group-payment select[name="currency"]').inputValue(), '£');
  assert.equal(panel.local.rect.width, panel.reference.rect.width, 'Open panel width in CSS pixels');
  for (const side of [option.reference, option.local]) {
    assert.equal(side.state.hover, true, 'British Pound option hovered');
    const fragments = side.textFragments;
    assert.ok(fragments.length > 0);
    for (const { x, y, width, height } of fragments) {
      assert.ok(x >= 0 && x + width <= side.rect.width, 'Text lies within the option horizontally');
      assert.ok(y >= 0 && y + height <= side.rect.height, 'Text lies within the option vertically');
    }
    // Inline spans on the same row share a vertical interval.
    assert.ok(
      Math.max(...fragments.map((f) => f.y)) < Math.min(...fragments.map((f) => f.y + f.height)),
      'British Pound fits on one line'
    );
  }
  console.log(
    'Popup width, label bounds, hover and selection verified. Inspect the reports and crops for remaining differences.'
  );
} finally {
  await browser.close();
}
