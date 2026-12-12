import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { basename, join, relative } from 'node:path';
import { editionNames } from '../packages/catalog/catalog.mjs';
import { pageTitle, site } from '../apps/docs/src/site.mjs';

const failures = [];
const root = process.argv[2] ?? 'apps/docs/dist';
const catalog = JSON.parse(readFileSync(new URL('../apps/docs/src/data/catalog.json', import.meta.url), 'utf8'));
const catalogPages = new Map(
  [...catalog.components, ...catalog.blocks].map((item) => [`${item.type}s/${item.name}/index.html`, item])
);
const htmlFiles = readdirSync(root, { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile() && entry.name.endsWith('.html'))
  .map((entry) => join(entry.parentPath ?? entry.path, entry.name));
const pages = htmlFiles
  .filter((path) => basename(path) === 'index.html')
  .filter((path) => {
    const route = relative(root, path).replaceAll('\\', '/');
    return (
      route !== 'index.html' &&
      route !== 'admin/index.html' &&
      !route.startsWith('website/') &&
      !route.startsWith('preview/') &&
      route !== 'theme-designer/index.html' &&
      !route.startsWith('theme-designer/preview/') &&
      !route.startsWith('404/') &&
      !route.startsWith('showcase/')
    );
  });

const brandTitle = pageTitle();
for (const path of htmlFiles) {
  const route = relative(root, path);
  const [head] = readFileSync(path, 'utf8').split('</head>', 1);
  const titles = [...head.matchAll(/<title\b[^>]*>([^<]*)<\/title>/gi)];
  const title = titles[0]?.[1];
  const branded = route === 'index.html' ? title === brandTitle : title?.endsWith(' | ' + brandTitle);
  if (titles.length !== 1 || !branded) {
    failures.push(`${path}: expected one page title with the site tagline`);
  }
}

for (const path of pages) {
  const html = readFileSync(path, 'utf8');
  const bar = html.match(/<div class="docs-page-meta">[\s\S]*?<\/div>/);

  if (!bar) {
    failures.push(`${path}: missing docs page meta bar`);
    continue;
  }

  if (!/<\/h1>\s*$/.test(html.slice(0, bar.index))) {
    failures.push(`${path}: expected the metadata bar directly below the page title`);
  }

  const route = relative(root, path).replaceAll('\\', '/');
  const item = catalogPages.get(route);
  const minimumEdition =
    editionNames.findLast((edition) => item?.examples.some((example) => example.edition === edition)) ?? item?.edition;
  const expectedBadges = item
    ? [...editionNames.slice(editionNames.indexOf(minimumEdition)).reverse(), ...item.sources]
    : [route.split('/')[0]];
  const badges = [...bar[0].matchAll(/<(a|button)\b([^>]*\bdata-meta-badge="([^"]+)"[^>]*)>/g)];
  if (badges.map((badge) => badge[3]).join(',') !== expectedBadges.join(',')) {
    failures.push(`${path}: expected these title badges in order: ${expectedBadges.join(', ')}`);
  }
  for (const [, tag, attributes, badgeId] of badges) {
    const tooltipId = `page-meta-tooltip-${badgeId}`;
    const tooltipTag = `<span id="${tooltipId}" class="docs-page-meta-tooltip" role="tooltip" popover="manual">`;
    if (!attributes.includes(`aria-describedby="${tooltipId}"`) || !bar[0].includes(tooltipTag)) {
      failures.push(`${path}: missing the tooltip for ${badgeId}`);
    }
    if (item && editionNames.includes(badgeId)) {
      if (tag !== 'a' || !attributes.includes(`href="/guide/cdn/#${badgeId}"`)) {
        failures.push(`${path}: expected ${badgeId} to link to the matching CDN guide section`);
      }
    } else if (tag !== 'button') {
      failures.push(`${path}: expected ${badgeId} to have a button for its tooltip`);
    }
  }
  if (html.includes('class="docs-edition"')) {
    failures.push(`${path}: example cards still show edition labels`);
  }

  const end = bar.index + bar[0].length;
  const editLinks = site.repository
    ? [...html.matchAll(/href="([^"]+)"/g)].filter(([, href]) => href.startsWith(`${site.repository}/edit/main/`))
    : [];
  const timestamps = html.matchAll(/Last updated:\s*<time\b/g);
  for (const entry of [...editLinks, ...timestamps]) {
    if (entry.index < bar.index || entry.index >= end) {
      failures.push(`${path}: edit link or updated date appears outside the title bar`);
    }
  }

  if (!site.repository) {
    if (bar[0].includes('docs-page-meta-links')) failures.push(`${path}: source controls require a repository URL`);
    continue;
  }
  const prefix = site.repository + '/';
  const sourceLinks = [...bar[0].matchAll(/href="([^"]+)"/g)]
    .map(([, href]) => href)
    .filter((href) => href.startsWith(prefix))
    .map((href) => href.slice(prefix.length).match(/^(?:blob|tree)\/main\/(.+)$/))
    .filter(Boolean);
  if (sourceLinks.length !== 1) {
    failures.push(`${path}: expected one source link, found ${sourceLinks.length}`);
    continue;
  }

  const target = decodeURIComponent(sourceLinks[0][1]);
  if (!existsSync(target)) {
    failures.push(`${path}: source target does not exist: ${target}`);
  }
}

if (failures.length) {
  console.error(failures.slice(0, 20).join('\n'));
  if (failures.length > 20) console.error(`...and ${failures.length - 20} more`);
  process.exit(1);
}

console.log(`docs title: ${htmlFiles.length} pages use the site tagline`);
console.log(`docs meta: ${pages.length} pages have valid title metadata, edition badges and source links`);
