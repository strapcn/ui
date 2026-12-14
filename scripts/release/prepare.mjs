import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import path from 'node:path';
import semver from 'semver';
import { parseChangelog, releaseNotes } from '../../apps/docs/build/changelog.mjs';
import { capture, check, git, hash, json, read, repository, run, poll } from './common.mjs';
import { checkPack } from './npm.mjs';
import { checkSite } from './site.mjs';

const manifests = [
  'package.json',
  'apps/docs/package.json',
  'packages/catalog/package.json',
  'packages/strapcn/package.json'
];
const pins = ['README.md', 'packages/strapcn/README.md'];
const ledger = 'releases/history.json';
const generated = [
  ...manifests,
  ...pins,
  ledger,
  'bun.lock',
  'CHANGELOG.md',
  'apps/docs/src/content/docs/resources/changelog.md',
  'apps/docs/public/llms.txt',
  'apps/docs/public/llms-full.txt'
];

export function updateVersion(root, previous, version) {
  check(semver.gt(version, previous), 'The requested version must be newer than ' + previous);
  for (const name of manifests) {
    const file = path.join(root, name);
    const data = json(file);
    check(data.version === previous, 'Version drift in ' + name);
    data.version = version;
    writeFileSync(file, JSON.stringify(data, null, 2) + '\n');
  }
  for (const name of pins) {
    const file = path.join(root, name),
      text = read(file);
    const matches = text.match(/strapcn@\d+\.\d+\.\d+(?:-[\w.-]+)?/g) ?? [];
    check(
      matches.length > 0 && matches.every((m) => m === 'strapcn@' + previous),
      'Unexpected installation pins in ' + name
    );
    writeFileSync(file, text.replaceAll('strapcn@' + previous, 'strapcn@' + version));
  }
}

export function snapshot(staged) {
  check(git('branch', '--show-current') === 'main', 'Release only from main.');
  for (const args of [[], ['--push']])
    check(
      git('remote', 'get-url', ...args, '--all', 'origin') === repository + '.git',
      'Check origin before releasing.'
    );
  check(!git('diff', '--name-only'), 'Review and stage or commit outstanding tracked edits before releasing.');
  const head = git('rev-parse', 'HEAD');
  const tree = git('write-tree');
  const changed = tree !== git('rev-parse', 'HEAD^{tree}');
  check(!changed || staged, 'Review the staged changes. Pass --staged to include them in the release commit.');
  git('diff', '--cached', '--check');
  return { head, tree, changed };
}

export function exportSource(dir, tree) {
  // Archive the reviewed index only. The scratch repository lets verify:brand run without other local projects.
  const archive = path.join(dir, 'source.tar'),
    root = path.join(dir, 'source');
  mkdirSync(root);
  run('git', ['archive', '--format=tar', '--output=' + archive, tree]);
  run('tar', ['-xf', archive, '-C', root]);
  const env = { ...process.env, ASTRO_TELEMETRY_DISABLED: '1', STRAPCN_BUILD_CHANNEL: 'release' };
  for (const key of [
    'GIT_INDEX_FILE',
    'GIT_DIR',
    'GIT_WORK_TREE',
    'GITHUB_TOKEN',
    'GH_TOKEN',
    'NODE_AUTH_TOKEN',
    'NPM_TOKEN',
    'STRAPCN_RELEASE_STORE'
  ])
    delete env[key];
  const opts = { cwd: root, env };
  const localGit = (...args) => capture('git', args, opts);
  localGit('init', '--quiet');
  localGit('add', '--all');
  check(localGit('write-tree') === tree, 'The isolated source differs from the reviewed Git tree.');
  return { root, opts, localGit, tree };
}

export function candidate(source, version) {
  const { root } = source;
  const current = json(path.join(root, 'package.json')).version;
  const log = parseChangelog(read(path.join(root, 'CHANGELOG.md')));
  const history = json(path.join(root, ledger));
  check(
    current === log.releases[0].version && current === history.at(-1).version,
    'Current version, changelog and release ledger must agree.'
  );
  if (version === current) {
    check(!log.pending.groups.size, 'New changes need a new version.');
    return { resume: true, previous: history.at(-2).version };
  }
  check(
    semver.gt(version, current) && log.pending.groups.size > 0,
    'Choose a higher version with Unreleased changelog entries.'
  );
  return { resume: false, previous: current };
}

export async function dockerCheck(root, version) {
  const image = capture('docker', ['build', '--quiet', '.'], { cwd: root, stdio: ['ignore', 'pipe', 'inherit'] });
  check(/^sha256:[a-f0-9]{64}$/.test(image), 'Docker did not return the release image ID.');
  const container = capture('docker', ['run', '--rm', '-d', '-p', '127.0.0.1::8080', image]);
  try {
    const endpoint = capture('docker', ['port', container, '8080/tcp']);
    check(/^127\.0\.0\.1:\d+$/.test(endpoint), 'Unexpected container port.');
    const base = 'http://' + endpoint;
    await poll(
      'nginx',
      async () =>
        fetch(base, { method: 'HEAD' })
          .then((r) => r.ok)
          .catch(() => false),
      1,
      1000
    );
    await checkSite(base, root, version);
  } finally {
    run('docker', ['stop', '-t', '5', container]);
  }
}

export async function prepare(source, plan, version) {
  const { root, opts, localGit } = source;
  const bun = (...args) => run('bun', args, opts);
  const file = (relative) => path.join(root, relative);
  const packDir = file('.cache/release');
  const base = 'strapcn-' + version;
  if (!plan.resume) {
    updateVersion(root, plan.previous, version);
    bun('install');
  }
  bun('install', '--frozen-lockfile');
  if (plan.resume) bun('run', 'verify');
  else {
    // release:record already built the docs. Use the same source and site checks as CI on that output.
    bun('run', 'release:record');
    bun('run', 'verify:source');
    bun('run', 'release:pack');
    bun('run', 'verify:site');
  }
  bun('run', 'release:notes', version);
  const spec = {
    version,
    tag: 'v' + version,
    name: base + '.zip',
    digest: json(file(ledger)).at(-1).sha256,
    body: read(path.join(packDir, base + '.md'))
  };
  const zip = readFileSync(file('apps/docs/public/downloads/' + spec.name));
  check(
    hash(zip) === spec.digest &&
      spec.body === releaseNotes(parseChangelog(read(file('CHANGELOG.md'))), version, spec.digest),
    'ZIP or release notes differ from the changelog and ledger.'
  );
  const archive = path.join(packDir, base + '.tgz');
  const verified = checkPack(archive, version);
  const diff = localGit('diff', '--name-only').split('\n').filter(Boolean);
  check(
    diff.every((f) => generated.includes(f)) && (!plan.resume || !diff.length),
    'Unexpected generated changes: ' + diff.join(', ')
  );
  localGit('diff', '--check');
  localGit('add', '--', ...generated);
  const tree = localGit('write-tree');
  console.log(spec.body);
  console.log(localGit('diff', '--cached', '--stat', source.tree));
  console.log('Testing the production Docker image.');
  await dockerCheck(root, version);
  return { root, tree, diff, spec, archive, zip, ...verified };
}

export function commitRelease(start, release) {
  const { root, tree, diff, spec, archive, zip } = release;
  const now = snapshot(true);
  check(now.head === start.head && now.tree === start.tree, 'Local checkout changed during release.');
  const backup = process.env.STRAPCN_RELEASE_STORE || path.join(homedir(), 'Documents/GitHub-Backups/strapcn-releases');
  const cache = path.resolve('.cache/release');
  mkdirSync(backup, { recursive: true });
  mkdirSync(cache, { recursive: true });
  const stored = path.join(backup, spec.name);
  if (!existsSync(stored)) writeFileSync(stored, zip, { flag: 'wx' });
  check(hash(readFileSync(stored)) === spec.digest, 'ZIP backup checksum conflict.');
  for (const f of [archive, archive + '.sha512', archive.replace(/\.tgz$/, '.md')])
    copyFileSync(f, path.join(cache, path.basename(f)));
  if (diff.length) {
    for (const f of diff) copyFileSync(path.join(root, f), f);
    run('git', ['add', '--', ...diff]);
    check(git('write-tree') === tree, 'Unexpected staged files. Inspect the release diff.');
    git('diff', '--cached', '--check');
    run('git', ['commit', '-m', 'Release strapcn ' + spec.version]);
    check(git('rev-parse', 'HEAD^') === start.head, 'Unexpected release parent.');
  }
  check(
    git('rev-parse', 'HEAD^{tree}') === tree && !git('status', '--porcelain', '--untracked-files=no'),
    'Checkout differs from the tested release.'
  );
  return git('rev-parse', 'HEAD');
}
