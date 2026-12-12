import { capture, check, git, hash, poll, repository, response, run } from './common.mjs';

const api = 'https://api.github.com/repos/strapcn/ui';
const upload = 'https://uploads.github.com/repos/strapcn/ui/releases/';

export function github() {
  // Reuse the same GitHub account as Git for Windows. Never put credentials in command arguments or URLs.
  const token =
    process.env.GH_TOKEN ||
    process.env.GITHUB_TOKEN ||
    capture('git', ['credential', 'fill'], {
      input: 'protocol=https\nhost=github.com\npath=strapcn/ui.git\n\n',
      env: { ...process.env, GIT_TERMINAL_PROMPT: '0', GCM_INTERACTIVE: 'Never' }
    }).match(/^password=(.+)$/m)?.[1];
  check(token, 'GitHub authentication unavailable. Sign in to Git or set GH_TOKEN.');
  return async (route, method = 'GET', data) => {
    const binary = Buffer.isBuffer(data);
    const url = binary ? upload + route : api + route;
    const res = await response(url, {
      redirect: 'error',
      method,
      headers: {
        Authorization: 'Bearer ' + token,
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2026-03-10',
        'Content-Type': binary ? 'application/zip' : 'application/json'
      },
      body: binary ? data : JSON.stringify(data)
    });
    return res.json();
  };
}

export function remoteTag(tag) {
  const refs = git('ls-remote', '--tags', 'origin', 'refs/tags/' + tag, 'refs/tags/' + tag + '^{}');
  if (!refs) return null;
  const peeled = refs.split('\n').find((line) => line.endsWith('^{}'));
  check(peeled, 'Expected an annotated tag for ' + tag);
  return peeled.split(/\s/)[0];
}

export async function findRelease(gh, tag) {
  for (let page = 1; ; page++) {
    const rows = await gh('/releases?per_page=100&page=' + page);
    const matches = rows.filter((r) => r.tag_name === tag);
    check(matches.length <= 1, 'Multiple releases for ' + tag + '. Resolve duplicate drafts first.');
    if (matches.length || rows.length < 100) return matches[0];
  }
}

export function validateCI(run, sha) {
  check(
    run.head_sha === sha &&
      run.head_branch === 'main' &&
      run.event === 'push' &&
      run.path === '.github/workflows/ci.yml',
    'CI is not the main push for the release commit.'
  );
  if (run.status !== 'completed') return false;
  check(run.conclusion === 'success', 'CI failed. Check ' + run.html_url + ' before resuming.');
  return true;
}

export async function checkMain(gh, sha) {
  check((await gh('/git/ref/heads/main')).object.sha === sha, 'origin/main changed during release.');
}

export async function passedCI(gh, sha) {
  let shown;
  const run = await poll(
    'CI on ' + sha,
    async () => {
      const { workflow_runs: runs } = await gh('/actions/workflows/ci.yml/runs?event=push&branch=main&head_sha=' + sha);
      const run = runs[0];
      if (!run) return;
      if (!shown) console.log('CI ' + (shown = run.html_url));
      if (validateCI(run, sha)) return run;
    },
    30
  );
  await checkMain(gh, sha);
  return run;
}

export async function trustedPublish(gh, version, ci, sha512) {
  const workflow = 'npm-publish.yml';
  const inputs = { version, run_id: String(ci.id), sha512 };
  const result = await gh('/actions/workflows/' + workflow + '/dispatches', 'POST', { ref: 'main', inputs });
  check(Number.isSafeInteger(result.workflow_run_id), 'Check the dispatched npm workflow in GitHub before resuming.');
  console.log('npm trusted publishing ' + result.html_url);
  await poll(
    'npm trusted publishing',
    async () => {
      const job = await gh('/actions/runs/' + result.workflow_run_id);
      check(
        job.head_sha === ci.head_sha && job.path === '.github/workflows/' + workflow,
        'Unexpected npm publishing workflow.'
      );
      if (job.status !== 'completed') return false;
      check(job.conclusion === 'success', 'Check npm and the publisher run at ' + job.html_url);
      return true;
    },
    12
  );
}

const normalize = (s) => s.replaceAll('\r\n', '\n').trimEnd();

export function validateRelease(rel, spec) {
  check(
    rel.tag_name === spec.tag &&
      rel.target_commitish === spec.sha &&
      !rel.prerelease &&
      normalize(rel.body ?? '') === normalize(spec.body),
    'GitHub release target or notes differ from ' + spec.tag + '. Inspect the existing release.'
  );
  const [asset] = rel.assets;
  check(rel.assets.length <= 1, 'Unexpected release assets.');
  if (!asset) {
    check(rel.draft, 'Missing ZIP on a published release.');
    return false;
  }
  check(
    asset.state === 'uploaded' && asset.name === spec.name && asset.digest === 'sha256:' + spec.digest,
    'Existing ZIP is incomplete or has a different checksum.'
  );
  return true;
}

// The tag is Dokploy's deployment trigger. Create it only after verifying the uploaded asset, notes and commit.
export function pushTag({ tag, sha, version }) {
  const remote = remoteTag(tag);
  if (remote) {
    check(remote === sha, 'Remote tag already points to another commit.');
    return;
  }
  if (!git('tag', '--list', tag)) run('git', ['tag', '-a', tag, sha, '-m', 'strapcn ' + version]);
  check(
    git('cat-file', '-t', tag) === 'tag' && git('rev-parse', tag + '^{commit}') === sha,
    'Local tag conflicts with the release.'
  );
  run('git', ['push', '--no-follow-tags', 'origin', 'refs/tags/' + tag + ':refs/tags/' + tag]);
  check(remoteTag(tag) === sha, 'Release tag did not resolve to the tested commit.');
}

export async function releaseGithub(gh, spec, zip, tagger = pushTag) {
  const { tag, sha, version, body, name, digest } = spec;
  check(hash(zip) === digest, 'Release ZIP has changed.');
  let rel = await findRelease(gh, tag);
  if (!rel)
    rel = await gh('/releases', 'POST', {
      tag_name: tag,
      target_commitish: sha,
      name: 'strapcn ' + version,
      body,
      draft: true,
      prerelease: false,
      generate_release_notes: false
    });
  const route = '/releases/' + rel.id;
  if (!validateRelease(rel, spec)) {
    await gh(rel.id + '/assets?name=' + name, 'POST', zip);
  }
  rel = await gh(route);
  check(validateRelease(rel, spec), 'ZIP upload not confirmed.');
  await checkMain(gh, sha);
  tagger(spec);
  if (rel.draft) rel = await gh(route, 'PATCH', { draft: false, prerelease: false, make_latest: 'true' });
  check(!rel.draft && validateRelease(rel, spec), 'GitHub release verification failed.');
  console.log('GitHub release ' + rel.html_url);
}

export async function verifyPublicRelease(spec) {
  const rel = await (await response(api + '/releases/tags/' + spec.tag)).json();
  check(!rel.draft && validateRelease(rel, spec), 'Release is not public.');
  const download = await response(repository + '/releases/download/' + spec.tag + '/' + spec.name);
  check(hash(Buffer.from(await download.arrayBuffer())) === spec.digest, 'Public GitHub ZIP differs from the ledger.');
}
