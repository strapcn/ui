import { existsSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import semver from 'semver';
import {
  check,
  git,
  json,
  options,
  production,
  registry,
  repository,
  retryRead,
  run,
  temporary,
  capture
} from './release/common.mjs';
import { candidate, commitRelease, exportSource, prepare, snapshot } from './release/prepare.mjs';
import {
  checkMain,
  findRelease,
  github,
  passedCI,
  releaseGithub,
  remoteTag,
  trustedPublish,
  validateRelease,
  verifyPublicRelease
} from './release/github.mjs';
import { matchesRegistry, npm, npmState, receipt, verifyCdn, verifyInstall, verifyRegistry } from './release/npm.mjs';
import { deployment } from './release/site.mjs';

const usage = 'bun run release <version> [--dry-run | --publish [--trusted]] [--staged]';

async function preflight(gh, plan, start, args) {
  const { version, trusted } = args;
  run('git', ['fetch', 'origin', '--tags']);
  git('merge-base', '--is-ancestor', 'origin/main', start.head);
  git('merge-base', '--is-ancestor', 'v' + plan.previous, start.head);
  const tag = 'v' + version;
  const remote = remoteTag(tag);
  const existing = await findRelease(gh, tag);
  const state = await npmState(version);
  check(
    state.latest === plan.previous || state.latest === version,
    'Unexpected latest version on npm: ' + state.latest
  );
  if (plan.resume) {
    check(
      !start.changed && (!remote || remote === start.head),
      'Resume the exact release commit without staged changes.'
    );
    check(!remote || existing, 'Remote tag without the expected draft. Inspect GitHub first.');
    check(
      !existing || existing.draft || remote,
      'Published GitHub release without a remote tag. Inspect GitHub first.'
    );
    check(!existing || existing.target_commitish === start.head, 'GitHub release targets another commit.');
  } else {
    check(
      !existing && !remote && !git('tag', '--list', tag) && !state.entry,
      'That version already exists. Do not overwrite a release.'
    );
  }
  if (!trusted && !state.entry) npm(['whoami', '--registry=' + registry], process.cwd());
  const info = await gh('');
  check(info.full_name === 'strapcn/ui' && info.permissions?.push, 'GitHub write access is required.');
}

async function publish(gh, release, start, args, previous) {
  const { version, trusted } = args;
  const { archive, root, spec, zip, integrity, sha512 } = release;
  const sha = commitRelease(start, release);
  spec.sha = sha;
  run('git', ['push', '--no-follow-tags', 'origin', sha + ':refs/heads/main']);
  const ci = await passedCI(gh, sha);
  const existing = await findRelease(gh, spec.tag);
  if (existing) validateRelease(existing, spec);
  const remote = remoteTag(spec.tag);
  check(!remote || remote === sha, 'The remote tag targets another commit.');
  const state = await npmState(version);
  if (!state.entry) {
    check(state.latest === previous, 'npm latest changed during release. Inspect the registry.');
    check(!remote && !existing, 'GitHub already has this release. Check the npm registry before continuing.');
    check(receipt(archive).integrity === integrity, 'Package changed after verification.');
    await checkMain(gh, sha);
    if (trusted) await trustedPublish(gh, version, ci, sha512);
    else {
      console.log('Approve npm in the browser if prompted. Keep one-time codes private.');
      npm(
        ['publish', archive, '--access', 'public', '--tag', 'latest', '--registry=' + registry, '--ignore-scripts'],
        path.dirname(archive)
      );
    }
  } else {
    matchesRegistry(state, version, integrity);
    console.log('Matching npm package found. Skipping publish.');
  }
  await retryRead('npm latest and public tarball', () => verifyRegistry(version, integrity), 8);
  const dir = path.join(root, 'packages/strapcn');
  await verifyInstall('strapcn@' + version, dir);
  await retryRead('jsDelivr', () => verifyCdn(dir, version), 8);
  await releaseGithub(gh, spec, zip);
  await retryRead('public GitHub release', () => verifyPublicRelease(spec));
  await deployment(root, version);
  console.log(
    `Verified strapcn ${version} at ${sha}\n${ci.html_url}\nhttps://www.npmjs.com/package/strapcn/v/${version}\n${repository}/releases/tag/${spec.tag}\n${production}/resources/changelog/`
  );
}

async function main(argv) {
  if (argv.length === 1 && argv[0] === '--help') return console.log(usage);
  const args = options(argv);
  const { version } = args;
  if (process.versions.node.split('.')[0] !== '24') {
    // Use the installed CI toolchain for this process only. Do not change the user's global Node version.
    const nvm = process.env.NVM_HOME;
    const selected =
      nvm &&
      existsSync(nvm) &&
      readdirSync(nvm)
        .filter((v) => /^v24\.\d+\.\d+$/.test(v))
        .sort(semver.rcompare)[0];
    check(selected, 'Use Node 24 as in CI.');
    const dir = path.join(nvm, selected);
    return run(path.join(dir, 'node.exe'), [fileURLToPath(import.meta.url), ...argv], {
      env: { ...process.env, PATH: dir + path.delimiter + process.env.PATH }
    });
  }
  check(
    'bun@' + capture('bun', ['--version']) === json('package.json').packageManager,
    'Use the Bun version pinned in package.json.'
  );
  check(!args.publish || !process.env.GIT_INDEX_FILE, 'Publish from the normal Git index.');
  const start = snapshot(args.staged);
  console.log((args.publish ? 'Public release ' : 'Rehearsal ') + version + '. Untracked files are excluded.');
  run('git', ['status', '-sb']);
  capture('docker', ['version', '--format', '{{.Server.Version}}']);
  await temporary(async (dir) => {
    const source = exportSource(dir, start.tree);
    const plan = candidate(source, version);
    const gh = args.publish ? github() : null;
    if (gh) await preflight(gh, plan, start, args);
    run('git', ['log', '--oneline', 'v' + plan.previous + '..HEAD']);
    run('git', ['diff', '--stat', '--cached', 'v' + plan.previous]);
    const release = await prepare(source, plan, version);
    if (!args.publish) return console.log('Rehearsal passed. No commit, push, publication or deployment.');
    await publish(gh, release, start, args, plan.previous);
  });
}

try {
  await main(process.argv.slice(2));
} catch (error) {
  console.error(error.message);
  console.error(usage);
  process.exitCode = 1;
}
