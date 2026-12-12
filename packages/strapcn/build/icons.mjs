import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
export const iconDirectory = path.dirname(require.resolve('remixicon/package.json'));

export async function readIcons(catalogDir, manifests) {
  const sources = new Map();
  const available = new Map();
  const root = path.join(iconDirectory, 'icons');
  for (const group of await readdir(root, { withFileTypes: true })) {
    if (!group.isDirectory()) continue;
    for (const filename of await readdir(path.join(root, group.name))) {
      if (filename.endsWith('.svg'))
        available.set('ri-' + filename.slice(0, -4), path.join(root, group.name, filename));
    }
  }
  const glyphs = new Map();
  for (const [id, { manifest: m }] of manifests) {
    const names = new Set();
    const files = [
      ...(m.files ?? []).filter((f) => f.type === 'html' || f.type === 'js').map((f) => f.path),
      ...(m.examples ?? []).flatMap((e) => [e.html, e.js].filter(Boolean))
    ];
    for (const file of files) {
      const text = await readFile(path.join(catalogDir, id, file), 'utf8');
      for (const [name] of text.matchAll(/\bri-[\w-]+-(?:line|fill)\b/g)) {
        if (!available.has(name)) throw new Error('Missing catalog icon ' + name + ' in ' + id);
        names.add(name);
        if (!glyphs.has(name))
          glyphs.set(
            name,
            encodeURIComponent((await readFile(available.get(name), 'utf8')).trim()).replaceAll("'", '%27')
          );
      }
    }
    sources.set(id, [...names]);
  }
  return function css(items, baseItems = []) {
    const baseIcons = new Set(baseItems.flatMap((id) => sources.get(id)));
    const names = [...new Set(items.flatMap((id) => sources.get(id)))].filter((name) => !baseIcons.has(name)).sort();
    if (!names.length) return '';
    const selectors = names.map((name) => '.' + name).join(',');
    return (
      ':is(' +
      selectors +
      ')::before{content:"";display:inline-block;width:1em;height:1em;vertical-align:-.125em;background:currentColor;mask:var(--strapcn-icon) center/contain no-repeat}\n' +
      names.map((name) => '.' + name + '{--strapcn-icon:url("data:image/svg+xml,' + glyphs.get(name) + '")}').join('\n')
    );
  };
}
