import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const catalogDir = path.dirname(fileURLToPath(import.meta.url));
export const editionNames = ['lite', 'components', 'full'];
export const phases = ['foundation', 'controls', 'states', 'overlays', 'components', 'details', 'overrides'];
export const assetStem = (name) => (name === 'full' ? 'strapcn' : 'strapcn.' + name);
const json = (file) => JSON.parse(readFileSync(file, 'utf8'));
const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const symbol = /^[A-Za-z_$][\w$]*$/;

function source(dir, file, ext) {
  if (
    typeof file !== 'string' ||
    file.includes('\\') ||
    file.split('/').some((p) => !p || p === '.' || p === '..') ||
    path.isAbsolute(file) ||
    (ext && path.extname(file) !== ext)
  )
    throw new Error('Invalid source path in ' + dir + ': ' + file);
  const absolute = path.join(dir, file);
  if (!statSync(absolute).isFile()) throw new Error('Expected file: ' + absolute);
  return absolute;
}

function style(dir, descriptor) {
  const { file, emit = [{ phase: 'components', order: 500 }] } =
    typeof descriptor === 'string' ? { file: descriptor } : descriptor;
  const entries = emit.map(({ phase, order = 500, mixins = ['base'] }) => {
    if (!phases.includes(phase) || !Number.isFinite(order) || !mixins.length || !mixins.every((n) => slug.test(n)))
      throw new Error('Invalid Sass cascade in ' + path.join(dir, file));
    return { phase, order, mixins };
  });
  return { file: source(dir, file, '.scss'), emit: entries };
}

export function readCatalog(directory = catalogDir) {
  const items = new Map();
  const shared = path.join(directory, 'shared');
  const sharedStyles = Object.fromEntries(
    Object.entries(json(path.join(shared, 'styles.json'))).map(([key, value]) => [
      'shared/' + key,
      style(shared, value)
    ])
  );
  const families = new Map();
  function blockAssets(dir, value) {
    return {
      styles: value.styles.map((f) => source(dir, f, '.css')),
      legacyScopes: new Map(
        Object.entries(value.legacyScopes ?? {}).map(([f, selector]) => [source(dir, f, '.css'), selector])
      ),
      behavior: value.behavior && source(dir, value.behavior, '.js')
    };
  }
  function family(dir, spec) {
    if (typeof spec === 'object') return blockAssets(dir, spec);
    if (!slug.test(spec)) throw new Error('Invalid block family: ' + spec);
    if (!families.has(spec)) {
      const base = path.join(shared, 'blocks');
      families.set(spec, blockAssets(base, json(source(base, spec + '/manifest.json', '.json'))));
    }
    return families.get(spec);
  }
  for (const collection of ['components', 'blocks']) {
    for (const entry of readdirSync(path.join(directory, collection), { withFileTypes: true }).sort((a, b) =>
      a.name.localeCompare(b.name, 'en')
    )) {
      if (!entry.isDirectory()) continue;
      const id = collection + '/' + entry.name;
      const dir = path.join(directory, id);
      const manifest = json(path.join(dir, 'manifest.json'));
      const { runtime, examples } = manifest;
      if (
        entry.name === 'index' ||
        !slug.test(entry.name) ||
        manifest.name !== entry.name ||
        manifest.type + 's' !== collection ||
        !editionNames.includes(runtime?.edition)
      )
        throw new Error('Invalid catalog identity or edition: ' + id);
      if (!examples?.length || new Set(examples.map((e) => e.id)).size !== examples.length)
        throw new Error('Invalid examples: ' + id);
      for (const e of examples) {
        if (typeof e.id !== 'string' || !slug.test(e.id)) throw new Error('Invalid example id in ' + id);
        source(dir, e.html, '.html');
        if (e.css) source(dir, e.css, '.css');
        if (e.js) source(dir, e.js, '.js');
        if (e.preview?.legacyPath && examples.length !== 1) throw new Error('Ambiguous legacy preview: ' + id);
      }
      if (manifest.page) source(dir, manifest.page, '.mdx');
      for (const f of manifest.files ?? []) source(dir, f.path);
      const styles = (runtime.styles ?? []).map((s) => {
        if (typeof s === 'string' && s.startsWith('shared/')) {
          if (!Object.hasOwn(sharedStyles, s)) throw new Error(id + ': unknown style ' + s);
          return sharedStyles[s];
        }
        return style(dir, s);
      });
      const behavior = (runtime.behavior ?? []).map((b) => {
        if (
          !symbol.test(b.global ?? b.export ?? '') ||
          Boolean(b.global) === Boolean(b.export) ||
          (b.global && !b.selector) ||
          (b.refresh && !symbol.test(b.refresh))
        )
          throw new Error('Invalid behavior in ' + id);
        return { ...b, file: source(dir, b.file, '.js') };
      });
      const blockFamily = runtime.family && family(dir, runtime.family);
      if ((blockFamily && collection !== 'blocks') || (runtime.legacyAssets && !blockFamily))
        throw new Error('Invalid block assets: ' + id);
      items.set(id, {
        id,
        dir,
        manifest,
        edition: runtime.edition,
        requires: runtime.requires ?? [],
        styles,
        behavior,
        family: blockFamily
      });
    }
  }
  // Traverse once per tier so cycles and upwards dependencies fail at the point of definition.
  for (const name of editionNames) resolveEdition(items, name);
  for (const item of items.values())
    for (const e of item.manifest.examples) minimumEdition(items, [item.id, ...(e.requires ?? [])]);
  return items;
}

export function minimumEdition(items, ids) {
  return editionNames[
    Math.max(
      ...ids.map((id) => {
        if (!items.has(id)) throw new Error('Unknown catalog dependency: ' + id);
        return editionNames.indexOf(items.get(id).edition);
      })
    )
  ];
}

export function resolveEdition(catalog, name) {
  const rank = editionNames.indexOf(name);
  if (rank < 0) throw new Error('Unknown edition: ' + name);
  const ordered = new Map(),
    visiting = new Set();
  function include(id) {
    if (ordered.has(id)) return;
    const item = catalog.get(id);
    if (!item || visiting.has(id) || editionNames.indexOf(item.edition) > rank)
      throw new Error('Invalid ' + name + ' dependency: ' + [...visiting, id].join(' -> '));
    visiting.add(id);
    for (const dep of item.requires) include(dep);
    visiting.delete(id);
    ordered.set(id, item);
  }
  for (const item of catalog.values()) if (editionNames.indexOf(item.edition) <= rank) include(item.id);
  const features = [...ordered.values()];
  const collect = (key) => features.flatMap((i) => i.manifest.runtime[key] ?? []);
  const plugins = new Map();
  for (const spec of collect('plugins')) {
    const p = typeof spec === 'string' ? { name: spec } : spec;
    const old = plugins.get(p.name);
    if (old?.selector && p.selector && old.selector !== p.selector) throw new Error('Conflicting mounts for ' + p.name);
    if (!old || p.selector) plugins.set(p.name, p);
  }
  return {
    name,
    stem: assetStem(name),
    items: [...ordered.keys()].sort(),
    styles: [...new Map(features.flatMap((i) => i.styles).map((s) => [s.file, s])).values()],
    families: [...new Set(features.map((i) => i.family).filter(Boolean))],
    behavior: features.flatMap((i) => i.behavior),
    plugins,
    bootstrap: [...new Set(collect('bootstrap'))],
    focus: collect('focus'),
    selection: [...new Set(collect('selection'))]
  };
}

export function upstreamCoverage(catalog) {
  const coverage = {};
  for (const { id, manifest } of catalog.values()) {
    const key = manifest.runtime.shadcn;
    if (!key) continue;
    if (Object.hasOwn(coverage, key)) throw new Error('Duplicate shadcn mapping: ' + key);
    coverage[key] = id;
  }
  return coverage;
}
