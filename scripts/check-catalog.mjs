import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readCatalog, resolveEdition, minimumEdition, editionNames } from '../packages/catalog/catalog.mjs';
import { jsEntry, sassEntry } from '../packages/strapcn/build/entries.mjs';
import { docsItems } from '../apps/docs/build/items.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const pkg = path.join(root, 'packages/strapcn');
const require = createRequire(path.join(pkg, 'package.json'));
const live = readCatalog();
const snapshot = JSON.parse(await readFile(new URL('./fixtures/edition-membership.json', import.meta.url)));
for (const name of editionNames)
  for (const id of snapshot[name]) assert.equal(live.get(id)?.edition, name, id + ' changed its supported edition');
await mkdir(path.join(root, '.cache'), { recursive: true });
const dir = await mkdtemp(path.join(root, '.cache/catalog-fixture-'));
try {
  for (const d of ['shared', 'blocks', 'components/sample', 'components/extra'])
    await mkdir(path.join(dir, d), { recursive: true });
  await writeFile(path.join(dir, 'shared/styles.json'), '{}');
  const manifest = (name, runtime) => ({
    name,
    type: 'component',
    title: name,
    description: name,
    categories: [],
    runtime,
    examples: [{ id: 'demo', html: 'demo.html' }]
  });
  const sample = manifest('sample', {
    edition: 'lite',
    styles: ['styles.scss'],
    behavior: [{ file: 'behavior.js', export: 'mount', selector: '.fixture' }]
  });
  const extra = manifest('extra', { edition: 'full', requires: ['components/sample'], styles: ['styles.scss'] });
  const save = async (m) => writeFile(path.join(dir, 'components', m.name, 'manifest.json'), JSON.stringify(m));
  for (const m of [sample, extra]) {
    await save(m);
    await writeFile(path.join(dir, 'components', m.name, 'demo.html'), '<div class="fixture"></div>');
    await writeFile(
      path.join(dir, 'components', m.name, 'styles.scss'),
      '@mixin base { .' + m.name + '-fixture { color: red } }'
    );
  }
  await writeFile(
    path.join(dir, 'components/sample/behavior.js'),
    'export function mount(el) { el.dataset.mounted = "yes"; }'
  );
  const catalog = readCatalog(dir);
  const lite = resolveEdition(catalog, 'lite');
  assert.deepEqual(lite.items, ['components/sample']);
  assert.equal(minimumEdition(catalog, ['components/extra', 'components/sample']), 'full');
  assert.equal(
    (await docsItems(catalog)).find((i) => i.name === 'sample').examples[0].preview,
    '/previews/components/sample/demo.html'
  );
  const css = require('sass').compileString(sassEntry(lite), {
    quietDeps: true,
    loadPaths: [root, path.join(pkg, 'src/scss'), path.join(pkg, 'node_modules')]
  });
  assert.match(css.css, /\.sample-fixture/);
  assert.ok(!css.loadedUrls.some((u) => u.pathname.includes('/extra/')));
  const js = await require('esbuild').build({
    stdin: { contents: jsEntry(lite), resolveDir: pkg },
    bundle: true,
    write: false,
    metafile: true
  });
  assert.ok(Object.keys(js.metafile.inputs).some((f) => f.replaceAll('\\', '/').endsWith('/sample/behavior.js')));
  sample.runtime.requires = ['components/extra'];
  await save(sample);
  assert.throws(() => readCatalog(dir), /Invalid lite dependency/);
  sample.runtime.requires = ['components/sample'];
  await save(sample);
  assert.throws(() => readCatalog(dir), /Invalid lite dependency/);
  delete sample.runtime.requires;
  sample.examples[0].requires = ['blocks/missing'];
  await save(sample);
  assert.throws(() => readCatalog(dir), /Unknown catalog dependency/);
  console.log(
    'Historical edition membership and a new one-folder feature passed Sass, JS, docs and dependency checks.'
  );
} finally {
  await rm(dir, { recursive: true, force: true });
}
