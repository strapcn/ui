import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { writeChanged } from '../apps/docs/build/files.mjs';
import { validateHistory } from '../apps/docs/build/releases.mjs';
import {
  addChange,
  changelogPage,
  formatChangelog,
  parseChangelog,
  prepareRelease,
  releaseNotes
} from '../apps/docs/build/changelog.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const source = path.join(root, 'CHANGELOG.md');
const page = path.join(root, 'apps/docs/src/content/docs/resources/changelog.md');
const read = async (file) => (await readFile(file, 'utf8')).replaceAll('\r\n', '\n');
const json = async (name) => JSON.parse(await read(path.join(root, name)));
const [command, ...args] = process.argv.slice(2);
const original = await read(source);
const log = parseChangelog(original);
const { version } = await json('packages/strapcn/package.json');
const history = validateHistory(await json('releases/history.json'));

if (command === 'check' || command === 'prepare') {
  for (const name of ['package.json', 'apps/docs/package.json', 'packages/catalog/package.json']) {
    if ((await json(name)).version !== version) throw new Error(name + ' must match strapcn ' + version);
  }
}

if (command === 'check') {
  if (log.releases[0].version !== version)
    throw new Error('The latest changelog release must match strapcn ' + version);
  const versions = new Set(history.map((r) => r.version));
  if (versions.size !== log.releases.length || log.releases.some((r) => !versions.has(r.version)))
    throw new Error('CHANGELOG.md and releases/history.json must cover the same releases.');
  if (original !== formatChangelog(log) || (await read(page)) !== changelogPage(log))
    throw new Error('Changelog links or documentation are stale. Run bun run changelog:sync.');
  console.log('Verified changelog, documentation and recorded releases through ' + version + '.');
} else if (command === 'notes') {
  const target = args[0] ?? version;
  const notes = releaseNotes(log, target, history.find((r) => r.version === target)?.sha256);
  const output = path.join(root, '.cache/release', 'strapcn-' + target + '.md');
  await writeChanged(output, notes);
  console.log('Use the complete GitHub release body in ' + output);
} else {
  if (command === 'add') {
    addChange(log, args[0], args.slice(1).join(' '));
  } else if (command === 'prepare') {
    const date = args[0] ?? new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Kolkata' }).format(new Date());
    prepareRelease(log, version, date);
  } else if (command !== 'sync') {
    throw new Error('Expected add <category> <description>, sync, check, prepare [YYYY-MM-DD] or notes [version].');
  }
  const updated = formatChangelog(log);
  parseChangelog(updated);
  await writeChanged(source, updated);
  await writeChanged(page, changelogPage(log));
  console.log('Updated CHANGELOG.md and the documentation. Latest release ' + log.releases[0].version + '.');
}
