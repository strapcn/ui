import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import {
  addChange,
  categories,
  changelogPage,
  formatChangelog,
  parseChangelog,
  prepareRelease,
  releaseNotes
} from '../apps/docs/build/changelog.mjs';

const fixture = `# Changelog

## [Unreleased]

### Changed

- **Breaking** Use the new theme setting.
  Replace the old key in your configuration.

## [0.9.0] - 2026-01-01

### Added

- Earlier feature.

[Unreleased]: https://github.com/strapcn/ui/compare/v0.9.0...HEAD
[0.9.0]: https://github.com/strapcn/ui/releases/tag/v0.9.0
`;
const digest = 'a'.repeat(64);

test('all six categories move once, preserving migration details and release boundaries', () => {
  const log = parseChangelog(fixture.replaceAll('\n', '\r\n'));
  for (const name of [...categories].reverse()) addChange(log, name, name + ' entry.');
  prepareRelease(log, '0.10.0', '2026-01-02');
  const text = formatChangelog(log);
  assert.match(text, /## \[Unreleased\]\n\n## \[0\.10\.0\] - 2026-01-02/);
  assert.ok(text.includes('compare/v0.10.0...HEAD'));
  const retry = parseChangelog(text);
  prepareRelease(retry, '0.10.0', '2026-01-03');
  assert.equal(formatChangelog(retry), text);
  assert.doesNotMatch(changelogPage(retry), /## Unreleased/);
  addChange(retry, 'Fixed', 'Future fix.');
  const body = releaseNotes(retry, '0.10.0', digest);
  assert.doesNotMatch(body, /Earlier feature|Future fix/);
  assert.ok(body.includes('  Replace the old key in your configuration.'));
  assert.ok(body.includes(digest));
  for (const name of categories) {
    assert.equal(body.split(name + ' entry.').length, 2);
    assert.ok(changelogPage(retry).includes(name + ' entry.'));
  }
  assert.doesNotMatch(releaseNotes(retry, '0.9.0', digest), /Breaking|Future fix/);
});

test('invalid versions, dates, headings and duplicate or empty changes fail before release', () => {
  for (const [from, to] of [
    ['0.9.0', 'v0.9.0'],
    ['2026-01-01', '2026-02-30'],
    ['### Changed', '### Bugfixes'],
    ['### Changed', '### Changed\n\n- First.\n\n### Changed'],
    ['- Earlier feature.', ''],
    ['- Earlier feature.', '- Earlier feature.\n- Earlier feature.']
  ])
    assert.throws(() => parseChangelog(fixture.replace(from, to)), /CHANGELOG.md/);
  const log = parseChangelog(fixture);
  assert.throws(() => addChange(log, 'Fixed', '**Breaking** Use the new theme setting.'), /already recorded/);
  assert.throws(() => prepareRelease(log, '0.8.0', '2026-01-02'), /bump/);
  assert.throws(() => prepareRelease(log, '0.9.0', '2026-01-02'), /bump/);
  assert.throws(() => releaseNotes(log, '0.10.0', digest), /no release/);
  assert.throws(() => releaseNotes(log, '0.9.0', undefined), /checksum/);
  log.pending.groups.clear();
  assert.throws(() => prepareRelease(log, '0.10.0', '2026-01-02'), /no Unreleased/);
});

test('the release recorder and the standalone command produce identical GitHub notes', (t) => {
  // Keep the fixture below the docs workspace so the build helpers resolve its dependencies.
  const cache = path.resolve('apps/docs/.cache');
  mkdirSync(cache, { recursive: true });
  const root = mkdtempSync(path.join(cache, 'changelog-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const read = (file) => readFileSync(path.join(root, file), 'utf8');
  const write = (file, content) => {
    mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    writeFileSync(path.join(root, file), content);
  };
  for (const file of [
    'scripts/changelog.mjs',
    'scripts/record-release.mjs',
    'apps/docs/build/changelog.mjs',
    'apps/docs/build/files.mjs',
    'apps/docs/build/releases.mjs',
    'apps/docs/src/site.mjs'
  ]) {
    mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    copyFileSync(file, path.join(root, file));
  }
  const run = (script, ...args) =>
    execFileSync(process.execPath, ['scripts/' + script + '.mjs', ...args], {
      cwd: root,
      stdio: 'pipe',
      env: { ...process.env, STRAPCN_RELEASE_STORE: '', STRAPCN_BUILD_CHANNEL: 'release' }
    });
  const docs = 'apps/docs/src/content/docs/resources/changelog.md';
  const notes = '.cache/release/strapcn-0.10.0.md';
  write('CHANGELOG.md', fixture);
  write('releases/history.json', JSON.stringify([{ version: '0.9.0', sha256: digest }]));
  for (const dir of ['', 'apps/docs/', 'packages/strapcn/', 'packages/catalog/'])
    write(dir + 'package.json', JSON.stringify({ version: '0.10.0', type: 'module' }));
  write('apps/docs/public/downloads/strapcn-0.10.0.zip', 'test archive');
  run('changelog', 'add', 'Fixed', 'Fixed the focus ring.');
  assert.ok(read(docs).includes('Fixed the focus ring.'));
  assert.throws(() => run('record-release'), /changelog:prepare/);
  run('changelog', 'prepare', '2026-01-02');
  run('record-release');
  run('changelog', 'check');
  const generated = read(notes);
  assert.ok(generated.includes('Fixed the focus ring.'));
  assert.ok(generated.includes('**Breaking**'));
  assert.ok(generated.includes(createHash('sha256').update('test archive').digest('hex')));
  write(notes, 'stale');
  run('changelog', 'notes', '0.10.0');
  assert.equal(read(notes), generated);
  write(docs, 'stale');
  assert.throws(() => run('changelog', 'check'), /stale/);
  run('changelog', 'sync');
  run('changelog', 'check');
});
