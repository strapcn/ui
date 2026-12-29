import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { editionNames, minimumEdition } from '../../../packages/catalog/catalog.mjs';
import { format } from 'prettier';
import { highlightExample } from './code-block.mjs';

// Consumers can paste several examples as ordinary scripts in the same document.
async function componentScript(source, setup) {
  if (!source) return '';
  // Inline the shared driver so a copied script also works outside the guide.
  if (setup) source = setup + '\n' + source;
  // The installation snippet defers the bundle. Inline scripts at the end of
  // the body still run before deferred scripts, including automatic mounting.
  const script = `(() => {
  function start() {
${source}
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }
})();`;
  return (
    await format(script, { parser: 'babel', singleQuote: true, printWidth: 110, trailingComma: 'none' })
  ).trimEnd();
}

function installationNotes(examples) {
  const minimum = editionNames.findLast((id) => examples.some((example) => example.edition === id));
  const label = minimum[0].toUpperCase() + minimum.slice(1);
  const files = (ext) => examples.filter((example) => example[ext]).map((example) => `\`${example.id}.${ext}\``);
  const styles = files('css');
  const scripts = files('js');
  return [
    '## Copying the examples',
    `Use ${label}${minimum === 'full' ? '' : ' or higher'} for all examples on this page. Load one matching CSS and JavaScript pair from the archive’s \`dist/\` folder. Bootstrap is included.`,
    'Copy the HTML from `examples/`. Change repeated IDs and their label, toggle and accessibility references together.',
    styles.length &&
      `Load the matching CSS file after the main stylesheet. Available styles include ${styles.join(', ')}.`,
    scripts.length &&
      `Load the matching JavaScript file after the markup and the bundle. If you defer the bundle, defer the example script too. Available scripts include ${scripts.join(', ')}.`,
    examples.some((example) => example.demo) &&
      'Preview responses only run in the guide. Connect forms and application actions before publishing.'
  ]
    .filter(Boolean)
    .join('\n\n');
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
        html: id === 'components/code-block' ? await highlightExample(await read(e.html)) : await read(e.html),
        css: await read(e.css),
        js:
          manifest.type === 'component'
            ? await componentScript(
                await read(e.js),
                e.replay
                  ? await readFile(new URL('../../../packages/catalog/shared/replay.js', import.meta.url), 'utf8')
                  : await read(e.setup)
              )
            : await read(e.js),
        preview: '/previews/' + id + (e.preview?.legacyPath ? '' : '/' + e.id) + '.html',
        previewHeight: e.preview?.height ?? null,
        previewAlign: e.preview?.align ?? 'start',
        demo: e.preview?.demo
      }))
    );
    const { name, type, title, description, categories = [], overview, meta, runtime } = manifest;
    const readme = await read(manifest.files?.find((f) => f.type === 'readme')?.path);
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
      readme: type === 'component' ? readme + '\n\n' + installationNotes(examples) : readme,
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
