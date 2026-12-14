import { createHash } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import JSZip from 'jszip';
import { prune, writeChanged } from './files.mjs';

const digest = (bytes) => createHash('sha256').update(bytes).digest('hex');
const safeVersion = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/;
const filename = (version) => 'strapcn-' + version + '.zip';
const readOptional = (file) =>
  readFile(file).catch((e) => {
    if (e.code !== 'ENOENT') throw e;
  });

export function validateHistory(entries) {
  const seen = new Set();
  for (const { version, sha256 } of entries) {
    if (!safeVersion.test(version) || !/^[0-9a-f]{64}$/.test(sha256) || seen.has(version))
      throw new Error('Invalid release history: ' + version);
    seen.add(version);
  }
  return entries;
}

async function mirror(dir, entries) {
  const keep = new Set();
  for (const [relative, bytes] of entries) {
    const target = path.join(dir, relative);
    keep.add(target);
    await writeChanged(target, bytes);
  }
  await prune(dir, keep);
}

async function downloadArchive(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(45000) });
  if (!res.ok) throw new Error('Could not restore ' + url + ' (HTTP ' + res.status + ')');
  return Buffer.from(await res.arrayBuffer());
}

async function restore({ version, sha256 }, { rootDir, publicDir, store, repository, siteUrl }) {
  const file = filename(version);
  const archivePath = path.join(publicDir, 'downloads', file);
  // The original beta predates npm and has no GitHub release.
  let bytes = await readOptional(path.join(rootDir, 'releases/archives', file));
  if (!bytes) bytes = await readOptional(archivePath);
  if (!bytes && store) bytes = await readOptional(path.join(store, file));
  if (!bytes) {
    if (!repository) {
      throw new Error('Set strapcn.site.repository or provide STRAPCN_RELEASE_STORE to restore ' + file + '.');
    }
    const url = repository + '/releases/download/v' + version + '/' + file;
    try {
      bytes = await downloadArchive(url);
    } catch (error) {
      if (!siteUrl) throw error;
      const mirror = new URL('/downloads/' + file, siteUrl);
      console.warn('GitHub download unavailable for ' + file + '. Checking ' + mirror + '.');
      bytes = await downloadArchive(mirror);
    }
  }
  // Reject a checksum mismatch from any source before unpacking or mirroring the ZIP.
  if (digest(bytes) !== sha256) throw new Error('Archive checksum mismatch: ' + file);
  const zip = await JSZip.loadAsync(bytes);
  const assets = [];
  for (const entry of Object.values(zip.files)) {
    if (entry.dir || !entry.name.startsWith('dist/')) continue;
    const name = entry.name.slice(5);
    if (
      name.includes('\\') ||
      name.includes(':') ||
      name.split('/').some((p) => !p || p === '.' || p === '..') ||
      (entry.unsafeOriginalName && entry.unsafeOriginalName !== entry.name)
    )
      throw new Error('Invalid archived path: ' + name);
    assets.push([name, await entry.async('nodebuffer')]);
  }
  if (!assets.some(([name]) => name === 'strapcn.min.css') || !assets.some(([name]) => name === 'strapcn.min.js'))
    throw new Error('Missing Full pair in archive: ' + file);
  await mirror(path.join(publicDir, 'cdn', version), assets);
  await writeChanged(archivePath, bytes);
}

async function writeBundle({ version, publicDir, distDir }, bytes) {
  const entries = [];
  for (const e of await readdir(distDir, { recursive: true, withFileTypes: true })) {
    if (e.isFile()) {
      const file = path.join(e.parentPath, e.name);
      entries.push([path.relative(distDir, file), await readFile(file)]);
    }
  }
  await writeChanged(path.join(publicDir, 'downloads', filename(version)), bytes);
  await mirror(path.join(publicDir, 'cdn', version), entries);
}

// Nightly never restores or replaces published archives. A release commit can
// arrive on main before its GitHub download is available.
export async function materializeNightly(options) {
  if (!/^nightly-[0-9a-f]{7,10}$/i.test(options.version)) throw new Error('Invalid nightly build ID.');
  await writeBundle(options, await options.buildZip());
}

export async function materializeReleases({
  version,
  rootDir,
  publicDir,
  distDir,
  dev = false,
  buildZip,
  historyFile = path.join(rootDir, 'releases/history.json'),
  store = process.env.STRAPCN_RELEASE_STORE,
  repository,
  siteUrl
}) {
  if (!safeVersion.test(version)) throw new Error('Invalid package version: ' + version);
  const history = validateHistory(JSON.parse(await readFile(historyFile, 'utf8')));
  if (!dev) {
    for (const release of history.filter((r) => r.version !== version))
      await restore(release, { rootDir, publicDir, store, repository, siteUrl });
  }
  const active = history.find((r) => r.version === version);
  // A recorded version is immutable. Production generation must agree byte-for-byte.
  const bytes = await buildZip();
  if (active && digest(bytes) !== active.sha256)
    throw new Error('Release ' + version + ' has changed. Bump the package version.');
  await writeBundle({ version, publicDir, distDir }, bytes);
}
