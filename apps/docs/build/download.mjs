import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import JSZip from 'jszip';
import { templateAssets } from './cdn.mjs';

// Both pages/ and examples/ sit three levels below the extracted archive root.
function localImages(html) {
  return html.replaceAll('/assets/images/', '../../../assets/images/');
}

function itemEntries(item) {
  const entries = [];
  for (const example of item.examples) {
    entries.push({ path: `examples/${example.id}.html`, contents: localImages(example.html) });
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

function examplePage(item, example, { coverage, baseUrl, integrity }) {
  const edition = coverage.examples[item.id + '/' + example.id];
  const { stem } = coverage.editions[edition];
  const css = example.css ? '<link rel="stylesheet" href="../examples/' + example.id + '.css">' : '';
  const js = example.js ? '<script defer src="../examples/' + example.id + '.js"></script>' : '';
  const title = (item.title + ' · ' + example.title).replaceAll('&', '&amp;').replaceAll('<', '&lt;');
  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${title}</title>
  <link rel="stylesheet" href="../../../dist/${stem}.min.css">
  ${css}
  <script defer src="../../../dist/${stem}.min.js"></script>
  ${js}
</head>
<body>
${localImages(example.html)}
</body>
</html>
`;
  return templateAssets(html, { baseUrl, integrity, localWithoutJs: true }, true);
}

export async function fullDownload(items, options) {
  const { distDir, rootDir, publicDir, version, baseUrl } = options;
  const zip = new JSZip();

  const put = (name, contents) =>
    zip.file(name, contents, { date: new Date('2000-01-01T00:00:00Z'), createFolders: false });

  for (const relative of await walkFiles(distDir)) {
    put(`dist/${relative}`, await readFile(path.join(distDir, relative)));
  }

  put('dist/load-bundle.js', await readFile(new URL('./load-bundle.js', import.meta.url)));
  for (const item of items) {
    for (const example of item.examples) {
      put(item.id + '/pages/' + example.id + '.html', examplePage(item, example, options));
    }
    const folder = item.type === 'block' ? 'blocks' : 'components';
    for (const entry of itemEntries(item)) {
      put(`${folder}/${item.name}/${entry.path}`, entry.contents);
    }
  }

  for (const file of ['LICENSE', 'THIRD_PARTY_NOTICES.md', 'README.md']) {
    put(file, await readFile(path.join(rootDir, file)));
  }

  // Keep the sample media paths usable when the archive is served from its root.
  const imagesDir = path.join(publicDir, 'assets/images');
  for (const relative of await walkFiles(imagesDir))
    put('assets/images/' + relative, await readFile(path.join(imagesDir, relative)));

  put(
    'README-BUNDLE.md',
    `# Strapcn ${version} full bundle

Extract the whole ZIP and open the HTML files in each \`pages/\` folder to use the examples offline. When served, these pages load Strapcn from ${baseUrl}/ with integrity checks.

The \`examples/\` folders contain copyable fragments. Their image paths are relative to the extracted folders. When copying a fragment into your site, copy its images from \`assets/images/\` and adjust the paths to match.

- \`dist/\` compiled CSS and JavaScript
- \`assets/images/\` example images
- \`components/\` component examples and notes
- \`blocks/\` block examples and notes

License: MIT.
`
  );

  return zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
}
