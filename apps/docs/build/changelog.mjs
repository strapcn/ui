import semver from 'semver';
import { site } from '../src/site.mjs';

export const categories = ['Added', 'Changed', 'Deprecated', 'Removed', 'Fixed', 'Security'];
// Self-hosted documentation may disable repository controls. The upstream releases still exist.
const repository = site.repository ?? 'https://github.com/strapcn/ui';

function check(ok, message) {
  if (!ok) throw new Error('CHANGELOG.md: ' + message);
}

function checkDate(value) {
  const time = Date.parse(value);
  check(Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === value, 'invalid date ' + value);
}

function checkVersion(value) {
  check(semver.valid(value) === value, 'expected a semantic version without a v prefix, got ' + value);
}

// Preserve the Markdown in each entry, including indented migration steps.
export function parseChangelog(source) {
  const text = source.replaceAll('\r\n', '\n').trimEnd();
  const [body, ...references] = text.split(/^\[Unreleased\]: /m);
  check(
    references.length === 1 &&
      references[0]
        .split('\n')
        .every((line, i) => (i === 0 ? /^https?:\/\/\S+$/ : /^\[[^\]]+\]: https?:\/\/\S+$/).test(line)),
    'keep the version links together at the end of the file'
  );
  const [intro, ...blocks] = body.split(/^## /m);
  check(intro.startsWith('# Changelog\n') && blocks.length >= 2, 'expected Unreleased followed by the release history');
  let previous;
  const [pending, ...releases] = blocks.map((block, index) => {
    const [heading, ...sections] = block.trimEnd().split(/^### /m);
    const match = /^\[([^\]]+)\](?: - (\d{4}-\d{2}-\d{2}))?$/.exec(heading.trimEnd());
    check(match, 'invalid heading or uncategorized changes near ' + heading.slice(0, 50));
    const [, version, date] = match;
    if (index === 0) {
      check(version === 'Unreleased' && !date, 'the first heading must be ## [Unreleased]');
    } else {
      checkVersion(version);
      checkDate(date);
      check(
        !previous || (semver.lt(version, previous.version) && date <= previous.date),
        'duplicate or out-of-order release ' + version
      );
      check(sections.length, 'empty release ' + version);
      previous = { version, date };
    }
    const groups = new Map();
    const seen = new Set();
    for (const section of sections) {
      const [title, ...lines] = section.trimEnd().split('\n');
      check(categories.includes(title) && !groups.has(title), 'unknown or repeated category ' + title);
      const items = lines.join('\n').trim();
      check(items.startsWith('- '), 'expected a bullet under ' + title);
      for (const line of items.split('\n')) {
        if (!line || line.startsWith('  ')) continue;
        check(/^- \S/.test(line), 'use a bullet or indent continuation lines under ' + title);
        check(!seen.has(line.trimEnd()), 'duplicate change in ' + version + ' ' + line);
        seen.add(line.trimEnd());
      }
      groups.set(title, items);
    }
    return { version, date, groups };
  });
  return { intro: intro.trimEnd(), pending, releases };
}

function changes({ groups }) {
  return categories
    .filter((name) => groups.has(name))
    .map((name) => '### ' + name + '\n\n' + groups.get(name))
    .join('\n\n');
}

function releaseLink(version) {
  // The first release predates Git tags.
  return version === '0.1.0' ? site.url + '/downloads/strapcn-0.1.0.zip' : repository + '/releases/tag/v' + version;
}

export function formatChangelog({ intro, pending, releases }) {
  const lines = [intro, '## [Unreleased]', changes(pending)];
  for (const release of releases) {
    lines.push(`## [${release.version}] - ${release.date}`, changes(release));
  }
  const links = [
    `[Unreleased]: ${repository}/compare/v${releases[0].version}...HEAD`,
    ...releases.map(({ version }) => `[${version}]: ${releaseLink(version)}`)
  ];
  return lines.filter(Boolean).join('\n\n') + '\n\n' + links.join('\n') + '\n';
}

export function addChange(log, category, description) {
  check(categories.includes(category), 'choose one of ' + categories.join(', '));
  check(description?.trim() && !/[\r\n]/.test(description), 'provide a single change');
  const groups = log.pending.groups;
  const bullet = '- ' + description.trim();
  for (const items of groups.values()) check(!items.split('\n').includes(bullet), 'change already recorded');
  groups.set(category, [groups.get(category), bullet].filter(Boolean).join('\n'));
}

export function prepareRelease(log, version, date) {
  checkVersion(version);
  const latest = log.releases[0];
  // Retrying a failed build must not create a second entry or change the original date.
  if (latest.version === version && !log.pending.groups.size) return;
  check(semver.gt(version, latest.version), 'bump the package version before releasing pending changes');
  checkDate(date);
  check(date >= latest.date, 'date is earlier than the previous release');
  check(log.pending.groups.size, 'no Unreleased changes to publish');
  log.releases.unshift({ version, date, groups: log.pending.groups });
  log.pending.groups = new Map();
}

export function changelogPage({ pending, releases }) {
  const lines = [
    `---
title: Changelog
description: Release dates, changes and downloads for Strapcn.
editUrl: ${site.repository ? repository + '/edit/main/CHANGELOG.md' : 'false'}
lastUpdated: false
tableOfContents:
  maxHeadingLevel: 2
---

<!-- Generated from CHANGELOG.md. Edit the root changelog and run bun run changelog:sync. -->

All 0.x versions of Strapcn are beta releases.`
  ];
  if (pending.groups.size)
    lines.push('## Unreleased', 'These changes are planned for the next release.', changes(pending));
  for (const release of releases) {
    const { version, date } = release;
    const label = version === '0.1.0' ? 'First public snapshot · [Download ZIP]' : '[GitHub release]';
    lines.push('## ' + version, `${date} · ${label}(${releaseLink(version)})`, changes(release));
  }
  return lines.join('\n\n') + '\n';
}

export function releaseNotes(log, version, sha256) {
  const entry = log.releases.find((r) => r.version === version);
  check(entry, 'no release entry for ' + version);
  check(/^[0-9a-f]{64}$/.test(sha256), 'missing recorded ZIP checksum for ' + version);
  const links = [`[Install Strapcn](${site.url}/guide/installation/)`];
  if (version !== '0.1.0') links.push(`[npm](https://www.npmjs.com/package/strapcn/v/${version})`);
  links.push(`[Changelog](${site.url}/resources/changelog/)`);
  return (
    [
      `Strapcn ${version} · ${entry.date}`,
      changes(entry),
      links.join(' · '),
      'SHA-256 for `strapcn-' + version + '.zip`',
      '    ' + sha256
    ].join('\n\n') + '\n'
  );
}
