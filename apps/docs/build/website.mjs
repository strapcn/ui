import { readFile, readdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { format } from 'prettier';
import JSZip from 'jszip';
import { bundle, favicon, renderSite, routes } from '../../../examples/website/site.mjs';
import { prune, writeChanged } from './files.mjs';

const require = createRequire(import.meta.url);
const inter = path.dirname(require.resolve('@fontsource-variable/inter/package.json'));

export async function buildWebsite({ rootDir, publicDir, distDir }) {
  const source = path.join(rootDir, 'examples/website');
  const target = path.join(publicDir, 'website');
  const zip = new JSZip();
  const keep = new Set();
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
  await add('assets/inter.woff2', await readFile(path.join(inter, 'files/inter-latin-wght-normal.woff2')));
  await add('assets/inter-LICENSE.txt', await readFile(path.join(inter, 'LICENSE')));
  await add('README.md', await readFile(path.join(source, 'README.md')), false);
  for (const name of ['LICENSE', 'THIRD_PARTY_NOTICES.md'])
    await add(name, await readFile(path.join(rootDir, name)), false);
  await prune(target, keep);
  await writeChanged(
    path.join(publicDir, 'downloads/strapcn-website.zip'),
    await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' })
  );
}
