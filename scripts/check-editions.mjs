import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { brotliCompressSync, gzipSync } from 'node:zlib';

const JSZip = createRequire(new URL('../apps/docs/package.json', import.meta.url))('jszip');
const read = (file) => readFileSync('packages/strapcn/dist/' + file);
const coverage = JSON.parse(read('editions.json'));
const integrity = JSON.parse(read('integrity.json'));
const catalog = JSON.parse(readFileSync('apps/docs/src/data/catalog.json', 'utf8'));
const zip = await JSZip.loadAsync(readFileSync('apps/docs/dist' + catalog.bundle));
const marketing = JSON.parse(readFileSync('apps/docs/src/data/marketing.json', 'utf8'));
const { items: copyableBlocks, css: copyCss, scripts: copyScripts } = coverage.marketingCopy;
// Lite includes the shared modal keyboard-focus behavior in Dialog and Drawer.
const budgets = { lite: { css: 72, js: 41 }, components: { css: 85, js: 94 }, full: { css: 102, js: 104 } };
let previous = [];
for (const name of ['lite', 'components', 'full']) {
  const { stem, items, ...sizes } = coverage.editions[name];
  for (const id of previous) assert.ok(items.includes(id), name + ' dropped ' + id);
  previous = items;
  for (const ext of ['.css', '.min.css', '.rtl.css', '.rtl.min.css', '.min.js']) {
    const file = stem + ext;
    assert.ok(integrity[file], file);
    assert.deepEqual(await zip.file('dist/' + file).async('nodebuffer'), read(file), file + ' ZIP mismatch');
    assert.deepEqual(
      readFileSync('apps/docs/dist/cdn/' + catalog.version + '/' + file),
      read(file),
      file + ' mirror mismatch'
    );
  }
  for (const [type, ext] of Object.entries({ css: '.min.css', rtlCss: '.rtl.min.css', js: '.min.js' })) {
    const bytes = read(stem + ext);
    assert.deepEqual(sizes[type], {
      bytes: bytes.length,
      gzip: gzipSync(bytes, { level: 9 }).length,
      brotli: brotliCompressSync(bytes).length
    });
    assert.ok(
      sizes[type].gzip <= budgets[name][type === 'rtlCss' ? 'css' : type] * 1024,
      name + ' ' + type + ' exceeds ' + budgets[name][type === 'rtlCss' ? 'css' : type] + ' KiB gzip'
    );
  }
}
assert.deepEqual(
  [...previous].sort(),
  [...catalog.components.map((c) => 'components/' + c.name), ...catalog.blocks.map((b) => 'blocks/' + b.name)].sort()
);
assert.deepEqual(await zip.file('dist/editions.json').async('nodebuffer'), read('editions.json'));
assert.deepEqual(marketing.items, copyableBlocks);
assert.equal(marketing.cssFile, copyCss);
assert.equal(marketing.css, read(copyCss).toString().trimEnd());
assert.deepEqual(
  marketing.scripts,
  Object.fromEntries(Object.entries(copyScripts).map(([id, file]) => [id, read(file).toString().trimEnd()]))
);
for (const file of new Set([copyCss, ...Object.values(copyScripts)])) {
  assert.ok(integrity[file], file);
  assert.deepEqual(await zip.file('dist/' + file).async('nodebuffer'), read(file), file + ' ZIP mismatch');
  assert.deepEqual(readFileSync('apps/docs/dist/cdn/' + catalog.version + '/' + file), read(file));
}
for (const block of copyableBlocks) {
  assert.ok(!coverage.editions.lite.items.includes(block), block + ' should be opt-in for Lite');
  assert.ok(coverage.editions.components.items.includes(block), block + ' must be available in Components');
}
assert.ok(!read('strapcn.lite.min.js').includes('data-team-carousel'), 'Lite includes Team carousel JavaScript');
const [dialog] = JSON.parse(readFileSync('apps/docs/src/data/items/components/dialog.json', 'utf8'));
assert.ok(dialog.html.includes('data-bs-toggle="dialog"'));
for (const ext of ['html', 'js']) {
  const file = 'components/dialog/examples/' + dialog.id + '.' + ext;
  assert.ok(dialog[ext], file);
  assert.equal(await zip.file(file).async('string'), dialog[ext], file + ' ZIP mismatch');
}
assert.ok(zip.file('assets/images/avatars/avatar1.png'));
for (const [name, profile] of Object.entries(coverage.editions)) {
  const css = read(profile.stem + '.min.css').toString();
  assert.equal(css.includes('.command{'), name !== 'lite', name + ' Command styles');
  for (const ext of ['.min.css', '.rtl.min.css']) {
    const file = profile.stem + ext;
    assert.equal(read(file).includes('.mk-section{'), name !== 'lite', file + ' marketing styles');
  }
  for (const selector of [
    '.combobox-toggle:focus-visible',
    '.otp-input:focus-visible',
    '.form-range-input:focus-visible',
    '.chip-dismiss:focus-visible'
  ]) {
    assert.equal(css.includes(selector), name !== 'lite', name + ' ' + selector);
  }
  for (const selector of ['.strapcn-trace{', '.sidebar-block{', '.app-shell{']) {
    assert.equal(css.includes(selector), name === 'full', name + ' ' + selector);
  }
}
for (const [kind, entries] of Object.entries({ components: catalog.components, blocks: catalog.blocks })) {
  for (const item of entries) {
    assert.ok(item.examples.length, kind + '/' + item.name);
    for (const example of item.examples) {
      const edition = coverage.examples[kind + '/' + item.name + '/' + example.id];
      assert.equal(example.edition, edition);
      const { stem } = coverage.editions[edition];
      const html = readFileSync('apps/docs/dist' + example.preview, 'utf8');
      const page = await zip.file(kind + '/' + item.name + '/pages/' + example.id + '.html').async('string');
      const fallback = page.match(/<noscript>([\s\S]*?)<\/noscript>/)?.[1];
      assert.ok(
        fallback?.includes('href="../../../dist/' + stem + '.min.css"'),
        example.preview + ' ZIP must use bundled CSS without JavaScript'
      );
      for (const type of ['css', 'js']) {
        const file = stem + '.min.' + type;
        for (const [document, base] of [
          [html, catalog.previewUrl],
          [page, catalog.baseUrl]
        ]) {
          const url = base + '/' + file;
          assert.ok(document.includes(url), example.preview + ' must load ' + url);
          assert.ok(document.includes(integrity[file]), example.preview + ' integrity for ' + file);
        }
        assert.ok(page.includes('data-local="../../../dist/' + file + '"'));
      }
      const fragment = zip.file(kind + '/' + item.name + '/examples/' + example.id + '.html');
      assert.ok(fragment, example.preview + ' missing from ZIP');
      // Both files have the same directory depth, so the offline page must use the copyable markup verbatim.
      assert.ok(page.includes(await fragment.async('string')), example.preview + ' ZIP fragment differs from page');
    }
  }
}
console.log(
  'Edition coverage, marketing copy assets, preview pairs, mirrored files, ZIP contents and gzip budgets passed.'
);
