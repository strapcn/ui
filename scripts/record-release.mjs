import { createHash } from 'node:crypto';
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateHistory } from '../apps/docs/build/releases.mjs';
import { parseChangelog, releaseNotes } from '../apps/docs/build/changelog.mjs';
import { writeChanged } from '../apps/docs/build/files.mjs';

if (process.env.STRAPCN_BUILD_CHANNEL === 'nightly') throw new Error('A nightly build cannot record a release.');
const root = fileURLToPath(new URL('../', import.meta.url));
const { version } = JSON.parse(await readFile(path.join(root, 'packages/strapcn/package.json')));
const name = 'strapcn-' + version + '.zip';
const file = path.join(root, 'apps/docs/public/downloads', name);
const sha256 = createHash('sha256')
  .update(await readFile(file))
  .digest('hex');
const ledger = path.join(root, 'releases/history.json');
const history = validateHistory(JSON.parse(await readFile(ledger)));
const log = parseChangelog(await readFile(path.join(root, 'CHANGELOG.md'), 'utf8'));
if (log.releases[0].version !== version || log.pending.groups.size)
  throw new Error('Run bun run changelog:prepare before building the release.');
const notes = releaseNotes(log, version, sha256);
const existing = history.find((r) => r.version === version);
if (existing && existing.sha256 !== sha256)
  throw new Error('Release ' + version + ' was already recorded with different bytes.');
if (process.env.STRAPCN_RELEASE_STORE) {
  await mkdir(process.env.STRAPCN_RELEASE_STORE, { recursive: true });
  const target = path.join(process.env.STRAPCN_RELEASE_STORE, name);
  const old = await readFile(target).catch((e) => {
    if (e.code !== 'ENOENT') throw e;
  });
  if (old && createHash('sha256').update(old).digest('hex') !== sha256)
    throw new Error('Archive store checksum conflict: ' + name);
  if (!old) await copyFile(file, target);
}
if (!existing)
  await writeFile(ledger, JSON.stringify(validateHistory([...history, { version, sha256 }]), null, 2) + '\n');
const notesPath = path.join(root, '.cache/release', 'strapcn-' + version + '.md');
await writeChanged(notesPath, notes);
console.log('GitHub release body written to ' + notesPath);
console.log(
  'Recorded ' + name + ' at SHA-256 ' + sha256 + '. Attach this exact ZIP to the v' + version + ' GitHub release.'
);
