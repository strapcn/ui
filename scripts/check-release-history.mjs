import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { materializeNightly, materializeReleases } from '../apps/docs/build/releases.mjs';
import { buildChannel } from '../apps/docs/build/channel.mjs';
import { createRequire } from 'node:module';

const JSZip = createRequire(new URL('../apps/docs/package.json', import.meta.url))('jszip');
const root = await mkdtemp(path.join(tmpdir(), 'strapcn-release-history-'));
try {
  const distDir = path.join(root, 'dist'),
    store = path.join(root, 'archive'),
    publicDir = path.join(root, 'fresh-deployment');
  await Promise.all([mkdir(distDir), mkdir(store)]);
  const createZip = async (value) => {
    const zip = new JSZip();
    for (const f of ['strapcn.min.css', 'strapcn.min.js', 'blocks/example.css']) zip.file('dist/' + f, value);
    return zip.generateAsync({ type: 'nodebuffer' });
  };
  const old = await createZip('old'),
    current = await createZip('current');
  const name = 'strapcn-1.0.0.zip',
    historyFile = path.join(root, 'history.json');
  const sha256 = (buf) => createHash('sha256').update(buf).digest('hex');
  await writeFile(path.join(store, name), old);
  await writeFile(historyFile, JSON.stringify([{ version: '1.0.0', sha256: sha256(old) }]));
  await writeFile(path.join(distDir, 'strapcn.min.css'), 'current');
  await writeFile(path.join(distDir, 'strapcn.min.js'), 'current');
  const opts = { rootDir: root, version: '1.1.0', historyFile, distDir, publicDir, store, buildZip: () => current };
  await materializeReleases(opts);
  assert.deepEqual(await readFile(path.join(publicDir, 'downloads', name)), old);
  assert.deepEqual(await readFile(path.join(publicDir, 'downloads', 'strapcn-1.1.0.zip')), current);
  assert.equal(await readFile(path.join(publicDir, 'cdn/1.0.0/blocks/example.css'), 'utf8'), 'old');
  assert.equal(await readFile(path.join(publicDir, 'cdn/1.1.0/strapcn.min.css'), 'utf8'), 'current');
  const remoteOutput = path.join(root, 'fresh-hosted-deployment');
  const requests = [];
  let corruptMirror = false;
  const host = createServer((req, res) => {
    requests.push(req.url);
    if (req.url.startsWith('/unavailable/')) return res.writeHead(503).end();
    if (req.url.startsWith('/wrong/') || (corruptMirror && req.url.startsWith('/downloads/')))
      return res.writeHead(200).end('wrong bytes');
    res.writeHead(200, { 'content-type': 'application/zip' }).end(old);
  });
  await new Promise((resolve, reject) => host.once('error', reject).listen(0, '127.0.0.1', resolve));
  try {
    await materializeReleases({
      ...opts,
      publicDir: remoteOutput,
      store: null,
      repository: 'http://127.0.0.1:' + host.address().port
    });
    assert.deepEqual(requests, ['/releases/download/v1.0.0/' + name]);
    assert.deepEqual(await readFile(path.join(remoteOutput, 'downloads', name)), old);
    assert.equal(await readFile(path.join(remoteOutput, 'cdn/1.0.0/strapcn.min.js'), 'utf8'), 'old');
    const siteUrl = 'http://127.0.0.1:' + host.address().port;
    const fallback = { ...opts, store: null, siteUrl, repository: siteUrl + '/unavailable' };
    const mirrored = path.join(root, 'mirror');
    await materializeReleases({ ...fallback, publicDir: mirrored });
    assert.deepEqual(requests.slice(1), ['/unavailable/releases/download/v1.0.0/' + name, '/downloads/' + name]);
    assert.deepEqual(await readFile(path.join(mirrored, 'downloads', name)), old);
    await assert.rejects(
      materializeReleases({ ...fallback, repository: siteUrl + '/wrong', publicDir: path.join(root, 'bad-primary') }),
      /checksum mismatch/
    );
    assert.equal(requests.at(-1), '/wrong/releases/download/v1.0.0/' + name);
    corruptMirror = true;
    await assert.rejects(
      materializeReleases({ ...fallback, publicDir: path.join(root, 'bad-mirror') }),
      /checksum mismatch/
    );
  } finally {
    await new Promise((resolve) => host.close(resolve));
  }
  await writeFile(path.join(publicDir, 'downloads', name), 'corrupt');
  await assert.rejects(materializeReleases(opts), /checksum mismatch/);
  await writeFile(path.join(publicDir, 'downloads', name), old);
  await writeFile(historyFile, JSON.stringify([{ version: '1.1.0', sha256: sha256(old) }]));
  await assert.rejects(materializeReleases(opts), /has changed/);
  const production = 'https://strapcn.com';
  const env = { STRAPCN_BUILD_CHANNEL: 'nightly', STRAPCN_NIGHTLY_URL: 'https://nightly.example.org/' };
  const release = buildChannel(opts.version, production, {});
  assert.equal(release.baseUrl, 'https://cdn.jsdelivr.net/npm/strapcn@1.1.0/dist');
  assert.throws(() => buildChannel(opts.version, production, { STRAPCN_BUILD_CHANNEL: 'preview' }));
  assert.throws(() => buildChannel(opts.version, production, { ...env, STRAPCN_BUILD_ID: '../cdn/' }));
  assert.throws(() => buildChannel(opts.version, production, { ...env, STRAPCN_NIGHTLY_URL: production }));
  await assert.rejects(materializeNightly(opts), /Invalid nightly/);
  const ledger = await readFile(historyFile);
  for (const sha of ['abcde12345', 'abcde98765']) {
    const nightly = buildChannel(opts.version, production, { ...env, GITHUB_SHA: sha });
    assert.equal(nightly.baseUrl, 'https://nightly.example.org/cdn/nightly-' + sha);
    assert.equal(nightly.previewUrl, '/cdn/nightly-' + sha);
    await materializeNightly({ ...opts, ...nightly });
    assert.deepEqual(await readFile(path.join(publicDir, 'downloads/strapcn-nightly-' + sha + '.zip')), current);
    assert.equal(await readFile(path.join(publicDir, nightly.previewUrl, 'strapcn.min.js'), 'utf8'), 'current');
  }
  assert.deepEqual(await readFile(historyFile), ledger);
  assert.deepEqual(await readFile(path.join(publicDir, 'downloads', name)), old);
  await assert.rejects(materializeReleases(opts), /has changed/);
  console.log('Verified isolated nightly builds, GitHub and mirror downloads, archived blocks and immutable releases.');
} finally {
  await rm(root, { recursive: true, force: true });
}
