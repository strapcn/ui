import { readFile, readdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { format } from 'prettier';
import JSZip from 'jszip';
import { templateAssets } from './cdn.mjs';
import { websites } from './templates.mjs';
import { prune, writeChanged } from './files.mjs';

const require = createRequire(import.meta.url);

export async function buildWebsite({ rootDir, publicDir, distDir, baseUrl, integrity }) {
  const cdn = {
    baseUrl,
    integrity: Object.fromEntries(Object.entries(integrity).filter(([file]) => file.startsWith('strapcn.lite.min.')))
  };
  const loader = await readFile(new URL('./load-bundle.js', import.meta.url));
  const keep = new Set();
  for (const {
    slug,
    archive,
    routes,
    renderSite,
    bundle,
    favicon,
    fonts = ['inter'],
    shared,
    photos = true,
    extraFiles = [],
    archiveModules = []
  } of websites) {
    const source = path.join(rootDir, 'examples/website', slug);
    const target = path.join(publicDir, 'website', slug);
    const zip = new JSZip();
    async function add(name, bytes, publish = true) {
      zip.file(name, bytes, { date: new Date('2000-01-01T00:00:00Z'), createFolders: false });
      if (publish) {
        const file = path.join(target, name);
        keep.add(file);
        await writeChanged(file, bytes);
      }
    }
    // Keep the same pinned assets in both generated pages and subsequent offline rebuilds.
    await add('assets/load-bundle.js', loader);
    for (const route of routes) {
      const html = await format(templateAssets(renderSite(route), cdn, true), {
        parser: 'html',
        printWidth: 110,
        htmlWhitespaceSensitivity: 'ignore'
      });
      await add(path.posix.join(route, 'index.html'), html, false);
    }
    for (const name of ['website.css', 'website.js']) {
      const common = shared ? await readFile(path.join(source, '../shared', name), 'utf8') : '';
      await add(name, common + (await readFile(path.join(source, name), 'utf8')));
    }
    for (const name of extraFiles) await add(name, await readFile(path.join(source, name)));
    // Keep editable templates and operator tools out of the public site. Rebase the
    // shared renderer so an extracted archive can be rebuilt without the monorepo.
    if (archiveModules.length) {
      const helper = await readFile(new URL('./cdn.mjs', import.meta.url), 'utf8');
      await add('shared/cdn.mjs', helper + '\nexport const assets = ' + JSON.stringify(cdn, null, 2) + ';\n', false);
      await add('shared/site.mjs', await readFile(path.join(source, '../shared/site.mjs')), false);
      for (const name of archiveModules) {
        let code = await readFile(path.join(source, name), 'utf8');
        if (name === 'build.mjs') {
          code =
            "import { templateAssets, assets } from './shared/cdn.mjs';\n" +
            code.replace('site.renderSite(route)', 'templateAssets(site.renderSite(route), assets, true)');
        }
        await add(name, code.replaceAll("'../shared/site.mjs'", "'./shared/site.mjs'"), false);
      }
    }
    for (const name of photos ? (await readdir(path.join(source, 'images'))).sort() : []) {
      if (name.endsWith('.webp')) await add('images/' + name, await readFile(path.join(source, 'images', name)));
    }
    for (const name of [`${bundle}.css`, `${bundle}.js`, 'remixicon-LICENSE.txt']) {
      await add('assets/' + name, await readFile(path.join(distDir, name)));
    }
    await add('assets/mark.svg', favicon);
    for (const font of fonts) {
      const directory = path.dirname(require.resolve(`@fontsource-variable/${font}/package.json`));
      await add(`assets/${font}.woff2`, await readFile(path.join(directory, `files/${font}-latin-wght-normal.woff2`)));
      await add(`assets/${font}-LICENSE.txt`, await readFile(path.join(directory, 'LICENSE')));
    }
    await add('README.md', await readFile(path.join(source, 'README.md')), false);
    for (const name of ['LICENSE', 'THIRD_PARTY_NOTICES.md'])
      await add(name, await readFile(path.join(rootDir, name)), false);
    await writeChanged(
      path.join(publicDir, 'downloads', archive),
      await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' })
    );
  }
  await prune(path.join(publicDir, 'website'), keep);
}
