import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { minimumEdition } from '../../../packages/catalog/catalog.mjs';

// Consumers can paste several examples as ordinary scripts in the same document.
function componentScript(source) {
  if (!source || source.startsWith('(() => {')) return source;
  const body = source
    .split(/\r?\n/)
    .map((line) => line && '  ' + line)
    .join('\n');
  return `(() => {\n${body}\n})();`;
}

export async function docsItems(catalog) {
  const items = [];
  for (const { id, dir, edition, manifest } of catalog.values()) {
    const read = async (file) => (file ? (await readFile(path.join(dir, file), 'utf8')).trimEnd() : '');
    const examples = await Promise.all(
      manifest.examples.map(async (e) => ({
        id: e.id,
        title: e.title ?? e.id,
        edition: minimumEdition(catalog, [id, ...(e.requires ?? [])]),
        html: await read(e.html),
        css: await read(e.css),
        js: manifest.type === 'component' ? componentScript(await read(e.js)) : await read(e.js),
        preview: '/previews/' + id + (e.preview?.legacyPath ? '' : '/' + e.id) + '.html',
        previewHeight: e.preview?.height ?? null,
        previewAlign: e.preview?.align ?? 'start',
        demo: e.preview?.demo
      }))
    );
    const { name, type, title, description, categories = [], overview, meta, runtime } = manifest;
    const sources = [];
    if (type === 'component') {
      if (meta?.bootstrap || runtime.bootstrap?.length || runtime.plugins?.length) sources.push('bootstrap');
      if (runtime.shadcn) sources.push('shadcn');
    }
    items.push({
      id,
      name,
      type,
      title,
      description,
      categories,
      overview,
      edition,
      sources,
      order: meta?.order ?? 999,
      preview: examples[0].preview,
      examples,
      readme: await read(manifest.files?.find((f) => f.type === 'readme')?.path),
      page: await read(manifest.page)
    });
  }
  return items.sort(
    (a, b) => b.type.localeCompare(a.type, 'en') || a.order - b.order || a.name.localeCompare(b.name, 'en')
  );
}

export function indexItem({ readme, page, examples, ...info }) {
  return { ...info, examples: examples.map(({ id, edition, preview }) => ({ id, edition, preview })) };
}
