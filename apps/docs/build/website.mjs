import { readFile, readdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { format } from 'prettier';
import JSZip from 'jszip';
import { websites } from './templates.mjs';
import { prune, writeChanged } from './files.mjs';

const require = createRequire(import.meta.url);

export async function buildWebsite({ rootDir, publicDir, distDir }) {
  const keep = new Set();
  for (const { slug, archive, routes, renderSite, bundle, favicon, fonts = ['inter'] } of websites) {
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
    // Astro renders the hosted pages. The download gets readable HTML and relative links.
    for (const route of routes) {
      const html = await format(renderSite(route), {
        parser: 'html',
        printWidth: 110,
        htmlWhitespaceSensitivity: 'ignore'
      });
      await add(path.posix.join(route, 'index.html'), html, false);
    }
    for (const name of ['website.css', 'website.js']) await add(name, await readFile(path.join(source, name)));
    for (const name of (await readdir(path.join(source, 'images'))).sort()) {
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
