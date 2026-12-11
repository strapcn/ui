import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { materializeReleases } from '../apps/docs/build/releases.mjs';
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
  const host = createServer((req, res) => {
    requests.push(req.url);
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
  } finally {
    await new Promise((resolve) => host.close(resolve));
  }
  await writeFile(path.join(publicDir, 'downloads', name), 'corrupt');
  await assert.rejects(materializeReleases(opts), /checksum mismatch/);
  await writeFile(path.join(publicDir, 'downloads', name), old);
  await writeFile(historyFile, JSON.stringify([{ version: '1.1.0', sha256: sha256(old) }]));
  await assert.rejects(materializeReleases(opts), /has changed/);
  console.log('Fresh two-version deployment, archived block URLs and immutable ZIP checks passed.');
} finally {
  await rm(root, { recursive: true, force: true });
}
