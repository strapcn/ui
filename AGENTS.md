# Project conventions

Write the project name as `Strapcn` in titles, prose, screenshots and accessible labels. Keep technical identifiers lowercase, including the npm package `strapcn`, URLs, filenames, CSS classes and the browser API `window.strapcn`. Examples can use the shorthand `strapcn`. Keep environment variable names uppercase.

Run `bun run verify:brand` after changing copy or examples. Regenerate previews when the text shown in them changes.

## Maintaining the changelog

- Update [CHANGELOG.md](CHANGELOG.md) in the same change as any notable behavior, API, component, template, installation or documentation change. Review the diff before handoff. Skip internal refactors, test-only edits and formatting unless they affect users.
- Follow [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). Add a concise bullet under `Unreleased` using `bun run changelog:add Fixed "Describe the user-visible fix."` with the appropriate category. Use `Added`, `Changed`, `Deprecated`, `Removed`, `Fixed` or `Security`. Omit empty categories.
- Describe the effect on users. Combine related edits, update an existing bullet when appropriate and preserve other agents' entries. For breaking changes, lead with **Breaking** and give the migration steps. Keep undisclosed security details private. Use absolute links that work on GitHub and the docs site.
- For manual edits, use one Markdown bullet per change and indent continuation lines by two spaces. Run `bun run changelog:sync` afterwards. The public page at `apps/docs/src/content/docs/resources/changelog.md` is generated. Include it with the source, leave released entries intact and run `bun run verify:changelog` and `bun run verify:brand`.

## Releasing Strapcn

Use the release command when the user asks to publish a version. A push to `main` runs CI. **Dokploy deploys from a new release tag** on `strapcn/ui`. Keep ordinary changes on the normal Git history. The original history reset was a one-time migration.

### One-command release

1. Review `git status -sb`, the changes since the last tag, and `Unreleased` in `CHANGELOG.md`. Reconcile the entries with the changes as described below. Include just the intended changes. Start from committed `main` or stage the reviewed files explicitly and append `--staged`. Unstaged tracked edits block the command. Untracked files stay out of the build and commit.
2. Run **`bun run release <version> --publish`** in an interactive terminal. Accept either `vX.Y.Z` or `X.Y.Z` for a public release. When the npm trusted publisher below is configured, use **`bun run release <version> --publish --trusted`** instead. Do not run both. If npm requests browser approval in the local flow, open its prompt, alert the user promptly and leave codes and temporary links private.
3. Monitor the command through the final production checks. Share the commit, CI, npm, GitHub release and site links. On failure report the last completed step. After checking the failure, rerun the same version from the same commit. The command checks existing npm bytes, drafts, uploads and tags before resuming. Never overwrite a mismatched artifact, move a tag or force-push.

For a rehearsal use `bun run release <version> --dry-run` (also the default without `--publish`). It builds an isolated copy of the Git tree, updates the version, readmes, changelog, lockfile and ledger there, runs the verification suite, checks the npm tarball and tests the production Docker image. It does not commit, push, publish, tag or deploy. A real release repeats these checks and backs up the ZIP to `STRAPCN_RELEASE_STORE` or `~/Documents/GitHub-Backups/strapcn-releases`. Use Node 24, the pinned Bun version, Git, tar, Docker and Playwright Chromium. On Windows the command can use an installed Node 24 from NVM without switching the user's global version.

### Optional unattended npm publishing

The regular command uses the existing npm login and GitHub credentials from Git or `GH_TOKEN`. Trusted publishing removes the npm browser step without storing an npm token. Configure it once near a planned release, with the repository owner's authorization.

- Protect the GitHub environment `npm` so deployments can come only from `main`. Use a GitHub login that can dispatch Actions and push releases.
- In the npm settings for `strapcn`, add a [GitHub trusted publisher](https://docs.npmjs.com/trusted-publishers/) for owner `strapcn`, repository `ui`, workflow filename `npm-publish.yml`, environment `npm`. Enable direct `npm publish`. No separate dist-tag permission is needed. Complete the first real publish within npm's two-day setup window.
- The manually dispatched workflow checks the successful CI run, commit, version and locally expected SHA-512. It publishes the CI tarball with OIDC. It never checks out or runs project code. The local command verifies the registry and jsDelivr before it creates a GitHub release and the Dokploy tag. Ordinary pushes cannot dispatch the publisher.

### Release details and recovery

The command performs the following steps. Use these details to investigate an interruption or recover a missing step. Keep the same verification gates when recovering manually.

Use the version without a leading `v` for npm, jsDelivr and filenames. Substitute that number for `<version>` below. Only the Git tag gets the `v` prefix.

### 1. Prepare the version

- Check `git status -sb`, `git remote -v`, `git fetch origin --tags` and `git ls-remote --heads --tags origin`. Confirm the target is `https://github.com/strapcn/ui.git` and preserve unrelated local work.
- Check `npm whoami`, `npm view strapcn versions --json`, `npm view strapcn dist-tags --json`, GitHub releases and `releases/history.json`. If this version already exists anywhere, verify its contents and resume only the missing steps. Never replace a published artifact or move a release tag.
- Before bumping, compare `Unreleased` with `git log --oneline v<previous>..HEAD`, `git diff --stat v<previous>` and untracked release files. Add missed changes and remove entries for reverted work. Use [Semantic Versioning](https://semver.org/spec/v2.0.0.html) and flag breaking changes even during beta.
- Update the versions in the root, `apps/docs`, `packages/catalog` and `packages/strapcn` package manifests. Update the pinned examples in both READMEs. Run `bun install` to refresh `bun.lock`, then `bun install --frozen-lockfile`. Use the Node and Bun versions in `.github/workflows/ci.yml`.

### 2. Build, record and check

- Run `bun run release:record` from the root. It moves all pending entries to the new version with the release date in India, keeps an empty `Unreleased` heading, builds the site, records the SHA-256 of `apps/docs/public/downloads/strapcn-<version>.zip` in `releases/history.json` and writes `.cache/release/strapcn-<version>.md`. For a scheduled date run `bun run changelog:prepare YYYY-MM-DD` first. Set `STRAPCN_RELEASE_STORE` before recording to retain an external backup. Keep historical ZIPs and integrity hashes intact.
- When an earlier ZIP is missing locally, the build checks GitHub, then the published site's `/downloads/` directory if the request fails. A checksum mismatch stops the build. Recover the original ZIP from the backup and keep the recorded digest unchanged.
- On Windows, if Bun fails to launch Astro, run `bun run changelog:prepare`, `bun run build:assets` and `bun run generate` at the root, then `node node_modules/astro/bin/astro.mjs build` from `apps/docs`. After a successful build, return to the root and run `node scripts/record-release.mjs`.
- After `release:record`, run `bun run verify:source`, `bun run release:pack` and `bun run verify:site` with Playwright Chromium installed. This reuses the built site. CI and resumed releases run `bun run verify` with a fresh build. The pack step installs the tarball in an isolated consumer and writes `.cache/release/strapcn-<version>.tgz` and its `.sha512` receipt. Check the production Docker build and test the gallery, downloads, search and offline examples.
- Review `git diff --check` and the staged changes. Include the version ledger, lockfile and tracked generated docs. Exclude secrets, build caches and unrelated files. Push the release commit to `main` normally and wait for GitHub CI to pass on that exact commit. Record its SHA for the release.

### 3. Publish npm and verify jsDelivr

- Confirm the tarball's SHA-512 matches its receipt. For a public release run `npm publish .cache/release/strapcn-<version>.tgz --access public --tag latest`. The repository's `bun run release:publish` uses `next` and is for preview releases. Publish only the verified tarball.
- Let the user complete npm login or two-factor approval in their browser. Never request tokens or one-time codes in chat. After an expired prompt or timeout, check the registry before retrying. Verify `npm view strapcn@<version> dist.integrity`, the intended dist-tag and a fresh exact-version install against the local tarball and `dist/` files.
- jsDelivr serves npm automatically. Check `https://cdn.jsdelivr.net/npm/strapcn@<version>/dist/` with the actual filenames from `packages/strapcn/dist/editions.json`. Verify Full, Components and Lite CSS, RTL CSS and JS, the manifest and marketing assets. Require HTTP 200, cross-origin access and matching SHA-384 values from `dist/integrity.json`. Retry temporary propagation misses before tagging. Keep docs, previews and downloads pinned to the exact version with offline copies in the ZIPs.

### 4. Tag, deploy and verify

- Run `bun run release:notes <version>` on the tested commit and review `.cache/release/strapcn-<version>.md`. Use the entire file as the GitHub draft body via `--notes-file` or the GitHub API's `body` field. Include every category, migration step and the ZIP checksum. Avoid summaries and automatically generated commit lists.
- Target the checked commit with `v<version>`. Attach the exact recorded `strapcn-<version>.zip` and verify its SHA-256. Compare the draft body to the generated file, confirm the remote tag is still unused and check that `origin/main` still points to the tested commit.
- Run `git tag -a v<version> <commit-sha> -m "strapcn <version>"` and `git push origin refs/tags/v<version>`. Publish the draft for that same tag. Verify the tag resolves to the tested commit and the public GitHub ZIP matches the ledger. Future builds restore older releases from this asset.
- Watch Dokploy and check `https://strapcn.com/` directly. Allow time for the build and Bunny cache refresh. Compare `/resources/changelog/` and the published GitHub release with the new changelog section. Verify the homepage, `/guide/installation/`, `/guide/cdn/`, `/guide/templates/`, the search index, template previews and downloads. Compare the live ZIP to the ledger, check legacy versioned assets and test a real browser loading jsDelivr and a downloaded page offline.
- If the site stays stale, compare normal and cache-busted requests and inspect Dokploy's deployment logs. Report any blocker without retagging or republishing. Only call the release live after public verification. Share the npm, GitHub release, CI and site links.
