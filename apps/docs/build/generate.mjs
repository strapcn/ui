import { cp, readdir, readFile, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readCatalog } from '../../../packages/catalog/catalog.mjs';
import { materializeNightly, materializeReleases } from './releases.mjs';
import { buildChannel, publicAssets } from './channel.mjs';
import { changelogPage, parseChangelog } from './changelog.mjs';
import { fullDownload } from './download.mjs';
import { buildAdmin } from './admin.mjs';
import { buildWebsite } from './website.mjs';
import { docsItems, indexItem } from './items.mjs';
import { highlightStylesheet } from './code-block.mjs';
import { writeChanged, prune } from './files.mjs';
import { previewHtml, previewCss } from './previews.mjs';
import { pageMdx } from './pages.mjs';
import { writeLlms } from './llms.mjs';
import { launchDashboard } from './launch-dashboard.mjs';
import { bootstrapAsset, buildTokenCatalog } from './theme-tokens.mjs';
import { site } from '../src/site.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const docsDir = path.resolve(here, '..');
const rootDir = path.resolve(docsDir, '../..');
const { version } = JSON.parse(await readFile(path.join(rootDir, 'packages/strapcn/package.json'), 'utf8'));
const build = buildChannel(version, site.url);
const dev = process.argv.includes('--dev');
const publicDir = path.join(docsDir, build.nightly ? '.cache/nightly' : 'public');
if (build.nightly) {
  // Never overwrite tracked release metadata or copy old ZIPs into a nightly image.
  if (!dev) await prune(publicDir, new Set());
  for (const name of publicAssets)
    await cp(path.join(docsDir, 'public', name), path.join(publicDir, name), { recursive: true });
}
const contentDir = path.join(docsDir, 'src/content/docs');
const changelog = parseChangelog(await readFile(path.join(rootDir, 'CHANGELOG.md'), 'utf8'));
await writeChanged(path.join(contentDir, 'resources/changelog.md'), changelogPage(changelog));
const dataDir = path.join(docsDir, 'src/data');
const distDir = path.join(rootDir, 'packages/strapcn/dist');
const json = async (f) => JSON.parse(await readFile(f, 'utf8'));
const format = (o) => JSON.stringify(o, null, 2) + '\n';
const coverage = await json(path.join(distDir, 'editions.json'));
if (coverage.version !== version) throw new Error('Rebuild assets before generating the catalog.');
const integrity = await json(path.join(distDir, 'integrity.json'));
const readAsset = async (file) => (await readFile(path.join(distDir, file), 'utf8')).trimEnd();
const { items: copyableBlocks, css: copyCss, scripts: copyScripts } = coverage.marketingCopy;
const demoDir = path.join(here, 'demos');
const demoScripts = Object.fromEntries(
  await Promise.all(
    (await readdir(demoDir))
      .filter((f) => f.endsWith('.js'))
      .map(async (f) => [path.basename(f, '.js'), await readFile(path.join(demoDir, f), 'utf8')])
  )
);
const options = {
  ...build,
  coverage,
  rootDir,
  publicDir,
  distDir,
  integrity,
  demoScripts,
  siteName: site.name,
  siteDescription: site.description
};
const items = await docsItems(readCatalog());
const previous = await json(path.join(dataDir, 'catalog.json')).catch((e) => {
  if (e.code !== 'ENOENT') throw e;
  return {};
});
const keep = new Set();
async function output(file, content) {
  keep.add(file);
  await writeChanged(file, content);
}
await output(path.join(publicDir, 'theme-designer/tokens.json'), JSON.stringify(buildTokenCatalog()));
const bootstrapCss = bootstrapAsset('css/bootstrap.min.css').replace(/\/\*# sourceMappingURL=[^*]+\*\//g, '');
await output(path.join(publicDir, 'theme-designer/bootstrap.css'), bootstrapCss);
await prune(path.join(publicDir, 'theme-designer'), keep);
const fontDir = path.dirname(fileURLToPath(import.meta.resolve('@fontsource-variable/geist-mono/package.json')));
await output(
  path.join(publicDir, 'previews/geist-mono.woff2'),
  await readFile(path.join(fontDir, 'files/geist-mono-latin-wght-normal.woff2'))
);
await output(path.join(publicDir, 'previews/geist-mono-LICENSE.txt'), await readFile(path.join(fontDir, 'LICENSE')));
const codeFont = await readFile(path.join(docsDir, 'src/styles/code-font.css'), 'utf8');
await output(path.join(publicDir, 'previews/preview.css'), codeFont + previewCss);
await output(path.join(publicDir, 'previews/launch-dashboard.html'), launchDashboard(options));
await output(path.join(publicDir, 'previews/marketing.css.html'), await highlightStylesheet(await readAsset(copyCss)));
for (const item of items) {
  for (const example of item.examples) {
    if (
      coverage.examples[item.id + '/' + example.id] !== example.edition ||
      (example.demo && !Object.hasOwn(demoScripts, example.demo))
    )
      throw new Error('Stale coverage or unknown demo for ' + item.id + '/' + example.id);
    await output(path.join(publicDir, example.preview.slice(1)), previewHtml(item, example, options));
  }
  await output(path.join(contentDir, item.id + '.mdx'), item.page || pageMdx(item));
  await output(path.join(dataDir, 'items', item.id + '.json'), format(item.examples));
}
const index = {
  ...build,
  bundle: '/downloads/strapcn-' + build.version + '.zip',
  integrity,
  editions: coverage.editions
};
for (const kind of ['components', 'blocks']) {
  index[kind] = items.filter((i) => i.type + 's' === kind).map(indexItem);
  // Only remove pages listed in the previous generated index. Guides may live alongside them.
  for (const { name } of previous[kind] ?? []) {
    if (name === 'index' || !/^[a-z0-9-]+$/.test(name)) continue;
    const file = path.join(contentDir, kind, name + '.mdx');
    if (!keep.has(file)) await rm(file, { force: true });
  }
}
await prune(path.join(dataDir, 'items'), keep);
await prune(path.join(publicDir, 'previews'), keep);
await output(path.join(dataDir, 'catalog.json'), format(index));
await output(path.join(dataDir, 'integrity.json'), format(integrity));
await output(
  path.join(dataDir, 'marketing.json'),
  format({
    items: copyableBlocks,
    cssFile: copyCss,
    css: await readAsset(copyCss),
    scripts: Object.fromEntries(
      await Promise.all(Object.entries(copyScripts).map(async ([id, file]) => [id, await readAsset(file)]))
    )
  })
);
await output(
  path.join(publicDir, 'robots.txt'),
  build.nightly
    ? 'User-agent: *\nDisallow: /\n'
    : 'User-agent: *\nAllow: /\n\nSitemap: ' + site.url + '/sitemap-index.xml\n'
);
await writeLlms(items, options);
await buildAdmin({ ...options, dataDir });
await buildWebsite(options);
const buildZip = () => fullDownload(items, options);
if (build.nightly) await materializeNightly({ ...options, buildZip });
else await materializeReleases({ ...options, dev, repository: site.repository, buildZip });
for (const file of ['LICENSE', 'THIRD_PARTY_NOTICES.md']) {
  await output(
    path.join(publicDir, 'downloads', file === 'LICENSE' ? 'LICENSE.txt' : file),
    await readFile(path.join(rootDir, file), 'utf8')
  );
}
console.log(`Generated ${index.components.length} components and ${index.blocks.length} blocks for ${build.version}.`);
