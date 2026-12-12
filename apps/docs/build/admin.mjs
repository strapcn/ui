import { templateAssets } from './cdn.mjs';
import { defaultAdmin } from './templates.mjs';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import JSZip from 'jszip';
import { iconDirectory } from '../../../packages/strapcn/build/icons.mjs';
import { prune, writeChanged } from './files.mjs';

const require = createRequire(import.meta.url);
const lucide = path.dirname(require.resolve('lucide-static/package.json'));
const inter = path.dirname(require.resolve('@fontsource-variable/inter/package.json'));

// Keep the download usable over file://, including its icons and font.
async function iconSet() {
  const names = `layout-dashboard list-checks package messages-square users shield-check bug settings
    circle-help chevrons-up-down chevron-right chevron-left chevrons-right chevrons-left panel-left
    sun moon monitor search x check rotate-ccw dollar-sign credit-card activity command arrow-up-right
    user-round user-round-cog wrench palette bell log-out circle-plus plus ellipsis download
    arrow-down arrow-right arrow-up sliders-horizontal pencil trash-2 circle circle-check
    circle-dashed circle-off timer send arrow-left menu external-link file-text
    shopping-bag chart-no-axes-column mail eye eye-off panel-top clock contact briefcase-business`.split(/\s+/);
  const logos = 'github gitlab discord figma notion slack dropbox trello google'.split(' ');
  const entries = await Promise.all(
    [...names, ...logos].map(async (name) => {
      const file = logos.includes(name)
        ? path.join(iconDirectory, 'icons/Logos', name + '-fill.svg')
        : path.join(lucide, 'icons', name + '.svg');
      const svg = await readFile(file, 'utf8');
      return [name, svg.match(/<svg[^>]*>([\s\S]*?)<\/svg>/)[1].trim()];
    })
  );
  return (
    '/* Lucide and Remix Icon. See the licenses in assets. */\nconst adminIcons = ' +
    JSON.stringify(Object.fromEntries(entries)) +
    ';\n'
  );
}

export async function buildAdmin({ rootDir, publicDir, distDir, baseUrl, integrity }) {
  const source = path.join(rootDir, 'examples/admin', defaultAdmin.slug);
  const target = path.join(publicDir, 'admin', defaultAdmin.slug);
  const zip = new JSZip();
  const keep = new Set();
  async function add(name, contents, publish = true) {
    zip.file(name, contents, { date: new Date('2000-01-01T00:00:00Z'), createFolders: false });
    if (publish) {
      const dest = path.join(target, name);
      keep.add(dest);
      await writeChanged(dest, contents);
    }
  }
  // Astro supplies the HTML entry point on the docs site.
  for (const name of [
    'index.html',
    'admin.css',
    'theme.css',
    'core.js',
    'dashboard.js',
    'tables.js',
    'workspace.js',
    'settings.js',
    'app.js',
    'README.md',
    'LICENSE-shadcn-admin.txt'
  ]) {
    const data = await readFile(path.join(source, name));
    if (name === 'index.html') await add(name, templateAssets(data.toString(), { baseUrl, integrity }, true), false);
    else await add(name, data, name !== 'README.md');
  }
  for (const name of ['strapcn.min.css', 'strapcn.rtl.min.css', 'strapcn.min.js', 'remixicon-LICENSE.txt']) {
    await add('assets/' + name, await readFile(path.join(distDir, name)));
  }
  await add('assets/load-bundle.js', await readFile(new URL('./load-bundle.js', import.meta.url)));
  await add('assets/icons.js', await iconSet());
  await add('assets/strapcn.svg', await readFile(path.join(publicDir, 'favicon.svg')));
  await add('assets/inter.woff2', await readFile(path.join(inter, 'files/inter-latin-wght-normal.woff2')));
  await add('assets/inter-LICENSE.txt', await readFile(path.join(inter, 'LICENSE')));
  await add('assets/lucide-LICENSE.txt', await readFile(path.join(lucide, 'LICENSE')));
  for (const file of ['LICENSE', 'THIRD_PARTY_NOTICES.md'])
    await add(file, await readFile(path.join(rootDir, file)), false);
  await prune(target, keep);
  await writeChanged(
    path.join(publicDir, 'downloads', defaultAdmin.archive),
    await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' })
  );
}
