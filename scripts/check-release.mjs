import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { hash, json, options, read, temporary } from './release/common.mjs';
import { releaseGithub, trustedPublish, validateCI, validateRelease } from './release/github.mjs';
import { matchesRegistry, receipt } from './release/npm.mjs';
import { updateVersion } from './release/prepare.mjs';

test('rehearsal is the default and only explicit stable releases can publish', () => {
  assert.deepEqual(options(['v1.2.3']), { version: '1.2.3', publish: false, staged: false, trusted: false });
  assert.equal(options(['1.2.3', '--publish', '--trusted']).trusted, true);
  for (const args of [
    [],
    ['next'],
    ['--publish'],
    ['1.0.1+test'],
    ['1.2.3-rc.1'],
    ['1.2.3', '--trusted'],
    ['1.2.3', '--publish', '--dry-run'],
    ['1.2.3', '--force']
  ])
    assert.throws(() => options(args));
});

test('all manifests and only the pinned install examples advance together', () =>
  temporary((dir) => {
    const files = [
      'package.json',
      'apps/docs/package.json',
      'packages/catalog/package.json',
      'packages/strapcn/package.json'
    ];
    for (const name of files) {
      mkdirSync(path.dirname(path.join(dir, name)), { recursive: true });
      writeFileSync(path.join(dir, name), '{"version":"0.2.1","other":"0.2.1"}');
    }
    const pins = ['README.md', 'packages/strapcn/README.md'];
    for (const name of pins) writeFileSync(path.join(dir, name), '0.2.1 strapcn@0.2.1/dist strapcn@0.2.1');
    updateVersion(dir, '0.2.1', '0.3.0');
    for (const name of files) assert.deepEqual(json(path.join(dir, name)), { version: '0.3.0', other: '0.2.1' });
    for (const name of pins) assert.equal(read(path.join(dir, name)), '0.2.1 strapcn@0.3.0/dist strapcn@0.3.0');
    assert.throws(() => updateVersion(dir, '0.3.0', '0.2.0'), /newer/);
  }));

test('matching npm uploads resume, while checksum or CI conflicts stop a release', () =>
  temporary((dir) => {
    const file = path.join(dir, 'archive.tgz');
    writeFileSync(file, 'bytes');
    writeFileSync(file + '.sha512', hash('bytes', 'sha512'));
    const { integrity } = receipt(file);
    writeFileSync(file, 'changed');
    assert.throws(() => receipt(file), /checksum/);
    const entry = { name: 'strapcn', version: '0.3.0', dist: { integrity } };
    assert.equal(matchesRegistry({ entry, latest: '0.3.0' }, '0.3.0', integrity), true);
    assert.equal(matchesRegistry({ entry, latest: '0.2.0' }, '0.3.0', integrity), false);
    assert.throws(() => matchesRegistry({ entry }, '0.3.0', 'wrong'), /checksum/);
    const ci = {
      head_branch: 'main',
      head_sha: 'tested',
      event: 'push',
      path: '.github/workflows/ci.yml',
      status: 'completed',
      conclusion: 'success'
    };
    assert.ok(validateCI(ci, 'tested'));
    for (const change of [
      { head_sha: 'other' },
      { event: 'pull_request' },
      { conclusion: 'cancelled' },
      { path: 'other.yml' }
    ])
      assert.throws(() => validateCI({ ...ci, ...change }, 'tested'));
  }));

const zip = Buffer.from('verified ZIP');
const spec = {
  name: 'strapcn-0.3.0.zip',
  sha: 'tested',
  tag: 'v0.3.0',
  version: '0.3.0',
  digest: hash(zip),
  body: '### Added\n\n- All release notes.\n'
};
function fakeHub() {
  const events = [];
  let release;
  const gh = async (route, method = 'GET', data) => {
    if (method === 'GET') {
      if (route.startsWith('/releases?')) return release ? [release] : [];
      if (route === '/git/ref/heads/main') return { object: { sha: 'tested' } };
      if (route === '/releases/1') return release;
    }
    if (method === 'POST' && route === '/releases') {
      events.push('draft');
      assert.equal(data.body, spec.body);
      release = { ...data, id: 1, assets: [], html_url: 'https://example.test/releases/1' };
      return release;
    }
    if (method === 'POST' && route === '1/assets?name=' + spec.name) {
      events.push('upload');
      release.assets.push({ name: spec.name, digest: 'sha256:' + hash(data), state: 'uploaded' });
      return release.assets[0];
    }
    if (method === 'PATCH' && route === '/releases/1') {
      events.push('publish');
      return Object.assign(release, data);
    }
    assert.fail('Unexpected request: ' + method + ' ' + route);
  };
  return { gh, events, get: () => release };
}

test('a draft with a verified ZIP precedes the tag, interrupted runs resume without another upload', async () => {
  const { gh, events, get } = fakeHub();
  await assert.rejects(
    releaseGithub(gh, spec, zip, () => {
      throw new Error('interruption');
    }),
    /interruption/
  );
  assert.deepEqual(events, ['draft', 'upload']);
  const tag = () => {
    assert.equal(validateRelease(get(), spec), true);
    events.push('tag');
  };
  await releaseGithub(gh, spec, zip, tag);
  assert.deepEqual(events, ['draft', 'upload', 'tag', 'publish']);
  await releaseGithub(gh, spec, zip, () => {});
  assert.deepEqual(events, ['draft', 'upload', 'tag', 'publish']);
  for (const change of [{ body: 'wrong' }, { sha: 'another' }])
    await assert.rejects(releaseGithub(gh, { ...spec, ...change }, zip, tag), /differ/);
  get().assets[0].digest = 'wrong';
  await assert.rejects(releaseGithub(gh, spec, zip, tag), /checksum/);
  assert.deepEqual(events, ['draft', 'upload', 'tag', 'publish']);
});

test('an intervening push prevents the deployment tag and leaves a recoverable draft', async () => {
  const { gh, events } = fakeHub();
  const changed = (path, ...args) =>
    path === '/git/ref/heads/main' ? { object: { sha: 'different' } } : gh(path, ...args);
  await assert.rejects(
    releaseGithub(changed, spec, zip, () => assert.fail('must not tag')),
    /main changed/
  );
  assert.deepEqual(events, ['draft', 'upload']);
});

test('trusted publishing dispatches only the selected CI run and rejects a different commit', async () => {
  const ci = { id: 123, head_sha: 'tested' };
  const sha512 = hash('tarball', 'sha512');
  const gh = async (path, method, data) => {
    if (method === 'POST') {
      assert.equal(path, '/actions/workflows/npm-publish.yml/dispatches');
      assert.deepEqual(data, { ref: 'main', inputs: { version: spec.version, run_id: '123', sha512 } });
      return { workflow_run_id: 456, html_url: 'https://example.test/actions/456' };
    }
    assert.equal(path, '/actions/runs/456');
    return {
      head_sha: 'different',
      path: '.github/workflows/npm-publish.yml',
      status: 'completed',
      conclusion: 'success'
    };
  };
  await assert.rejects(trustedPublish(gh, spec.version, ci, sha512), /Unexpected npm publishing workflow/);
});
