import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import JSZip from 'jszip';

function itemEntries(item) {
  const entries = [];
  for (const example of item.examples) {
    entries.push({ path: `examples/${example.id}.html`, contents: example.html });
    if (example.css) entries.push({ path: `examples/${example.id}.css`, contents: example.css });
    if (example.js) entries.push({ path: `examples/${example.id}.js`, contents: example.js });
  }
  if (item.readme) entries.push({ path: 'README.md', contents: item.readme });
  return entries;
}

async function walkFiles(dir, base = dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...(await walkFiles(full, base)));
    else if (entry.isFile()) files.push(path.relative(base, full).split(path.sep).join('/'));
  }
  return files.sort();
}

export async function fullDownload(items, { distDir, rootDir, publicDir, version }) {
  const zip = new JSZip();

  const put = (name, contents) =>
    zip.file(name, contents, { date: new Date('2000-01-01T00:00:00Z'), createFolders: false });

  for (const relative of await walkFiles(distDir)) {
    put(`dist/${relative}`, await readFile(path.join(distDir, relative)));
  }

  for (const item of items) {
    const folder = item.type === 'block' ? 'blocks' : 'components';
    for (const entry of itemEntries(item)) {
      put(`${folder}/${item.name}/${entry.path}`, entry.contents);
    }
  }

  for (const file of ['LICENSE', 'THIRD_PARTY_NOTICES.md', 'README.md']) {
    put(file, await readFile(path.join(rootDir, file)));
  }

  const fixtureDir = path.join(rootDir, 'examples/plain-html');
  for (const relative of await walkFiles(fixtureDir)) {
    const contents = await readFile(path.join(fixtureDir, relative));
    put(
      'examples/plain-html/' + relative,
      relative === 'index.html'
        ? contents.toString().replaceAll('../../packages/strapcn/dist/', '../../dist/')
        : contents
    );
  }

  // Keep the sample media paths usable when the archive is served from its root.
  const imagesDir = path.join(publicDir, 'assets/images');
  for (const relative of await walkFiles(imagesDir))
    put('assets/images/' + relative, await readFile(path.join(imagesDir, relative)));

  put(
    'README-BUNDLE.md',
    `# strapcn ${version} full bundle\n\n- \`dist/\` compiled CSS and JavaScript\n- \`components/\` component examples and notes\n- \`blocks/\` block examples and notes\n- \`examples/plain-html/\` no-build fixture\n\nLicense: MIT.\n`
  );

  return zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
}
