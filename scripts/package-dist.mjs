import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { assetStem, editionNames, readCatalog } from '../packages/catalog/catalog.mjs';

export const packageDir = fileURLToPath(new URL('../packages/strapcn/', import.meta.url));
export function verifyPackage(dir) {
  const dist = path.join(dir, 'dist');
  const read = (f) => readFileSync(path.join(dist, f));
  const manifest = JSON.parse(readFileSync(path.join(dir, 'package.json')));
  const hashes = JSON.parse(read('integrity.json'));
  const report = JSON.parse(read('editions.json'));
  assert.equal(report.version, manifest.version);
  const { css, scripts } = report.marketingCopy;
  const required = ['editions.json', 'remixicon-LICENSE.txt', css, ...new Set(Object.values(scripts))];
  for (const e of editionNames) {
    assert.equal(report.editions[e].stem, assetStem(e));
    for (const ext of ['.css', '.min.css', '.rtl.css', '.rtl.min.css', '.min.js']) required.push(assetStem(e) + ext);
  }
  for (const { manifest: m } of readCatalog().values()) {
    if (m.runtime.legacyAssets) required.push('blocks/' + m.name + '.css', 'blocks/' + m.name + '.js');
  }
  for (const f of required) assert.ok(Object.hasOwn(hashes, f), 'Missing required asset: ' + f);
  const files = readdirSync(dist, { withFileTypes: true, recursive: true })
    .filter((e) => e.isFile())
    .map((e) => path.relative(dist, path.join(e.parentPath, e.name)).split(path.sep).join('/'))
    .sort();
  assert.deepEqual(
    files,
    [...Object.keys(hashes), 'integrity.json'].sort(),
    'Integrity inventory must match packaged files'
  );
  for (const f of files.filter((f) => f !== 'integrity.json')) {
    const bytes = read(f);
    assert.equal(hashes[f], 'sha384-' + createHash('sha384').update(bytes).digest('base64'), f);
    if (!f.startsWith('blocks/')) assert.ok(bytes.length, f + ' is empty');
  }
  return files;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url))
  console.log('Verified ' + verifyPackage(packageDir).length + ' package assets.');
