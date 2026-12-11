import { createHash } from 'node:crypto';
import { brotliCompressSync, gzipSync } from 'node:zlib';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build, transform } from 'esbuild';
import postcss from 'postcss';
import prefixCustomProperties from 'postcss-prefix-custom-properties';
import rtlcss from 'rtlcss';
import { compileString } from 'sass';
import { minimumEdition, editionNames, readCatalog, resolveEdition, upstreamCoverage } from '../catalog/catalog.mjs';
import { jsEntry, sassEntry } from './build/entries.mjs';
import { readIcons, iconDirectory } from './build/icons.mjs';

const packageDir = path.dirname(fileURLToPath(import.meta.url));
const dist = path.join(packageDir, 'dist');
const catalogDir = path.resolve(packageDir, '../catalog');
const root = path.resolve(packageDir, '../..');
const { version } = JSON.parse(await readFile(path.join(packageDir, 'package.json'), 'utf8'));
const manifests = await readCatalog(catalogDir);
const iconCss = await readIcons(catalogDir, manifests);
const integrity = {};
const report = { version, editions: {}, shadcn: upstreamCoverage(manifests) };
const format = (object) => JSON.stringify(object, null, 2) + '\n';

function sizes(bytes) {
  return {
    bytes: Buffer.byteLength(bytes),
    gzip: gzipSync(bytes, { level: 9 }).length,
    brotli: brotliCompressSync(bytes).length
  };
}
async function emit(name, bytes) {
  await writeFile(path.join(dist, name), bytes);
  integrity[name] = 'sha384-' + createHash('sha384').update(bytes).digest('base64');
}
async function bundle(contents, minify = true) {
  return build({
    absWorkingDir: packageDir,
    stdin: { contents, resolveDir: packageDir, sourcefile: 'edition.js' },
    bundle: true,
    minify,
    format: 'iife',
    target: ['es2020'],
    legalComments: 'none',
    logLevel: 'silent',
    write: false,
    metafile: true
  });
}
async function standaloneScript(file, exported, minify = true) {
  const binding = exported ? '{ ' + exported + ' as init }' : 'init';
  const entry = file
    ? 'import ' +
      binding +
      ' from ' +
      JSON.stringify(file) +
      '; if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",()=>init(document),{once:true});else init(document);'
    : '';
  return (await bundle(entry, minify)).outputFiles[0].contents;
}

const readCss = (file) => readFile(file, 'utf8').then((s) => s.replaceAll('\r\n', '\n'));
const familyStyles = async (families) => Promise.all([...new Set(families.flatMap((f) => f.styles))].map(readCss));

const sassOptions = {
  loadPaths: [
    root,
    path.join(packageDir, 'src/scss'),
    path.join(packageDir, 'node_modules'),
    path.resolve(packageDir, '../../node_modules')
  ],
  quietDeps: true,
  style: 'expanded'
};

// Bootstrap adds the bs- prefix after compiling Sass. Use the same names for
// palette tokens and theme modifiers, keeping other custom properties intact.
const paletteToken =
  '(?:accent|primary|secondary|theme)-(?:base|bg(?:-subtle|-muted)?|fg(?:-emphasis)?|border|focus-ring|contrast)';
const surfaceToken = '(?:bg|fg)-(?:body|1|2)|fg-3|border-color';
const themeTokens = postcss([
  prefixCustomProperties({
    prefix: 'bs-',
    ignore: [new RegExp('^--(?!(?:' + paletteToken + '|' + surfaceToken + ')$)')]
  })
]);
const prefixThemeTokens = (css) => themeTokens.process(css, { from: undefined }).css;

await rm(dist, { recursive: true, force: true });
await mkdir(path.join(dist, 'blocks'), { recursive: true });
for (const edition of editionNames) {
  const profile = resolveEdition(manifests, edition);
  const { stem, items } = profile;
  const compiled = compileString(sassEntry(profile), sassOptions);
  const css = prefixThemeTokens([compiled.css, iconCss(items), ...(await familyStyles(profile.families))].join('\n'));
  const minify = async (source) =>
    (await transform(source, { loader: 'css', minify: true, legalComments: 'none' })).code;
  const minCss = await minify(css);
  const rtl = rtlcss.process(css);
  await emit(stem + '.css', css);
  await emit(stem + '.min.css', minCss);
  await emit(stem + '.rtl.css', rtl);
  const minRtl = await minify(rtl);
  await emit(stem + '.rtl.min.css', minRtl);
  const js = await bundle(jsEntry(profile));
  // Inspect the actual Sass and esbuild inputs. An accidental transitive import must fail even when it emits no rules.
  const loaded = [
    ...compiled.loadedUrls.filter((u) => u.protocol === 'file:').map((u) => fileURLToPath(u)),
    ...Object.keys(js.metafile.inputs).map((p) => path.resolve(packageDir, p))
  ];
  for (const input of loaded) {
    const relative = path.relative(catalogDir, input).split(path.sep).join('/');
    if (relative.startsWith('shared/blocks/') && !profile.families.length)
      throw new Error(edition + ' imported block runtime: ' + relative);
    const match = /^(components|blocks)\/([^/]+)\//.exec(relative);
    if (match && !items.includes(match[1] + '/' + match[2]))
      throw new Error(edition + ' imported an excluded feature: ' + relative);
  }
  const bytes = js.outputFiles[0].contents;
  await emit(stem + '.min.js', bytes);
  if (edition === 'lite') {
    const unwanted = Object.keys(js.metafile.inputs).filter((p) =>
      /vanilla-calendar-pro|[/\\](?:datepicker|command|resizable|questionnaire|message-scroller)\.js$/.test(p)
    );
    if (unwanted.length) throw new Error('Unexpected Lite dependencies: ' + unwanted.join(', '));
  }
  report.editions[edition] = { stem, items, css: sizes(minCss), rtlCss: sizes(minRtl), js: sizes(bytes) };
}
const copyableBlocks = [...manifests.values()].filter(({ manifest }) => manifest.runtime.liteCopy);
const copyableIds = copyableBlocks.map(({ id }) => id);
const liteItems = report.editions.lite.items;
const marketingCopy = { items: copyableIds, css: 'blocks/marketing.css', scripts: {} };
const marketingCss = compileString(
  '@use "packages/catalog/shared/styles/marketing.scss" as marketing; @include marketing.base();',
  sassOptions
).css;
await emit(
  marketingCopy.css,
  prefixThemeTokens([marketingCss, iconCss(copyableIds, liteItems)].filter(Boolean).join('\n'))
);
for (const { id, manifest, requires, behavior } of copyableBlocks) {
  const dependencies = [...requires, ...manifest.examples.flatMap((example) => example.requires ?? [])];
  if (manifest.type !== 'block' || liteItems.includes(id) || dependencies.some((dep) => !liteItems.includes(dep))) {
    throw new Error('Block copy assets require an unbundled block with Lite dependencies: ' + id);
  }

  const scripted = manifest.examples.filter((example) => example.liteScript);
  if (!scripted.length) continue;
  const [initializer] = behavior;
  if (behavior.length !== 1 || !initializer.export || initializer.selector) {
    throw new Error('Copyable block JavaScript needs a document initializer: ' + id);
  }
  const file = 'blocks/' + manifest.name + '.js';
  await emit(file, await standaloneScript(initializer.file, initializer.export, false));
  for (const example of scripted) marketingCopy.scripts[id + '/' + example.id] = file;
}
report.marketingCopy = marketingCopy;

const legacyScripts = new Map();
report.examples = {};
for (const [id, item] of manifests) {
  if (item.manifest.runtime.legacyAssets) {
    const { family, manifest } = item;
    if (!legacyScripts.has(family)) {
      legacyScripts.set(family, await standaloneScript(family.behavior));
    }
    const legacyCss = await Promise.all(
      family.styles.map(async (file) => {
        const css = await readCss(file);
        const scope = family.legacyScopes.get(file);
        return scope ? css.replace(/^@scope [^{]+\{/, () => '@scope (' + scope + ') {') : css;
      })
    );
    await emit('blocks/' + manifest.name + '.css', prefixThemeTokens(legacyCss.join('\n')));
    await emit('blocks/' + manifest.name + '.js', legacyScripts.get(family));
  }
  for (const example of item.manifest.examples)
    report.examples[id + '/' + example.id] = minimumEdition(manifests, [id, ...(example.requires ?? [])]);
}
await emit('remixicon-LICENSE.txt', await readFile(path.join(iconDirectory, 'License')));
await emit('editions.json', format(report));
await writeFile(path.join(dist, 'integrity.json'), format(integrity));
for (const [name, { css, js }] of Object.entries(report.editions))
  console.log(name + ': ' + css.gzip + ' CSS bytes, ' + js.gzip + ' JS bytes (gzip)');
