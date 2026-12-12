import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';

const library = createRequire(new URL('../../../packages/strapcn/package.json', import.meta.url));
const postcss = library('postcss');
const cssDirectory = dirname(library.resolve('bootstrap/dist/css/bootstrap.css'));
export const bootstrapVersion = library(resolve(cssDirectory, '../../package.json')).version;
export const bootstrapAsset = (name) => readFileSync(library.resolve('bootstrap/dist/' + name), 'utf8');
const tokenPattern = /--bs-[\w-]+/g;
const rootSelector = ':root, :host';

function groupFor(name) {
  const part = name.slice(5);
  const prefix = part.split('-')[0];
  if (
    /^(blue|indigo|violet|purple|pink|red|orange|amber|yellow|lime|green|teal|cyan|brown|gray|pewter|black|white)$/.test(
      prefix
    )
  )
    return 'Color scales';
  if (/^(primary|secondary|accent|danger|warning|success|info|inverse|theme)$/.test(prefix)) return 'Theme colors';
  if (
    /^body-(?:font|line|text)|^(heading|font|line|hr|link|code|paragraph|legend|mark|kbd|blockquote|label|dt|initialism|small|sub|list-inline)/.test(
      part
    )
  )
    return 'Typography';
  if (/^(spacer|gap|gutter|columns|rows|breakpoint|stack|ratio|z)$/.test(prefix)) return 'Spacing & layout';
  if (/^(bg|fg|border|radius|focus|shadow|box|gradient|transition|rounded|bc|sc|so|underline)$/.test(prefix))
    return 'Surfaces & effects';
  if (/^(btn|control)$/.test(prefix)) return 'Buttons & controls';
  if (/^(form|check|radio|switch|range|input|strength|otp|combobox|chip|datepicker|vc)$/.test(prefix)) return 'Forms';
  if (/^(nav|navbar|breadcrumb|pagination|tab|stepper|list)$/.test(prefix)) return 'Navigation';
  if (/^(drawer|dialog|popover|tooltip|menu|hover|toast)$/.test(prefix)) return 'Overlays';
  if (/^(alert|badge|progress|spinner|placeholder)$/.test(prefix)) return 'Feedback';
  if (/^(card|accordion|avatar|table|carousel|figure|thumbnail|content)$/.test(prefix)) return 'Content components';
  return 'Utilities';
}

// Only a whole var() expression supplies a reliable property grammar.
function firstVariable(value) {
  const start = /^var\((--bs-[\w-]+)\s*/.exec(value);
  if (!start) return;
  let depth = 1;
  let quote = '';
  for (let i = start[0].length; i < value.length; i++) {
    const c = value[i];
    if (c === '\\') {
      i++;
      continue;
    }
    if (quote) {
      if (c === quote) quote = '';
      continue;
    }
    if (c === '"' || c === "'") quote = c;
    else if (c === '(') depth++;
    else if (c === ')' && --depth === 0) {
      const tail = value.slice(start[0].length, i);
      return {
        name: start[1],
        whole: i === value.length - 1,
        fallback: tail.startsWith(',') ? tail.slice(1).trim() : ''
      };
    }
  }
}

export function buildTokenCatalog() {
  const bootstrap = postcss.parse(bootstrapAsset('css/bootstrap.css'));
  const strapcn = postcss.parse(
    readFileSync(new URL('../../../packages/strapcn/dist/strapcn.css', import.meta.url), 'utf8')
  );
  const entries = new Map();
  const scopes = [];
  const indices = new Map();
  function scope(selector, conditions = []) {
    const key = JSON.stringify([selector, conditions]);
    if (!indices.has(key)) {
      indices.set(key, scopes.length);
      scopes.push([selector, conditions]);
    }
    return indices.get(key);
  }
  const root = scope(rootSelector);
  function scopeOf(declaration) {
    const rule = declaration.parent;
    if (rule.type !== 'rule') return root;
    const conditions = [];
    for (let node = rule.parent; node && node.type !== 'root'; node = node.parent) {
      if (node.type === 'atrule' && node.name !== 'layer') {
        if (node.name.endsWith('keyframes')) return null;
        conditions.unshift('@' + node.name + (node.params ? ' ' + node.params : ''));
      }
    }
    return scope(rule.selector.replace(/\s*\n\s*/g, ' ').trim(), conditions);
  }
  function token(name) {
    if (!entries.has(name))
      entries.set(name, {
        name,
        group: groupFor(name),
        value: '',
        rank: -1,
        contexts: new Set(),
        uses: new Set(),
        aliases: new Set(),
        properties: new Set(),
        readsAlias: false,
        inherits: true
      });
    return entries.get(name);
  }
  bootstrap.walkAtRules('property', (rule) => {
    if (!rule.params.startsWith('--bs-')) return;
    const item = token(rule.params);
    rule.walkDecls('inherits', (decl) => {
      item.inherits = decl.value !== 'false';
    });
    rule.walkDecls('initial-value', (decl) => {
      item.value = decl.value;
    });
  });
  bootstrap.walkDecls((decl) => {
    const names = decl.value.match(tokenPattern) ?? [];
    const isToken = decl.prop.startsWith('--bs-');
    if (!isToken && !names.length) return;
    const id = scopeOf(decl);
    if (id === null) return;
    if (isToken) {
      const item = token(decl.prop);
      item.contexts.add(id);
      const selector = scopes[id][0];
      const rank =
        id === root
          ? 4
          : selector === '.btn-solid' || selector === '.' + decl.prop.split('-')[3]
            ? 3
            : /^\.[\w-]+$/.test(selector)
              ? 2
              : 1;
      if (rank > item.rank) {
        item.rank = rank;
        item.value = decl.value;
      }
    }
    const reference = firstVariable(decl.value);
    for (const name of names) {
      const item = token(name);
      item.uses.add(id);
      if (reference?.name === name) {
        if (!isToken && reference.whole) item.properties.add(decl.prop);
        if (!item.value) item.value = reference.fallback;
      }
    }
  });
  // The strapcn Sass build still consumes some pre-prefix hooks. Record only
  // hooks the bundle actually reads so stock Bootstrap exports stay portable.
  strapcn.walkDecls((decl) => {
    const asOfficial = (raw) => entries.get('--bs-' + raw.slice(2));
    for (const match of decl.value.matchAll(/var\(\s*(--[\w-]+)/g)) {
      const item = asOfficial(match[1]);
      if (item) item.readsAlias = true;
    }
    if (!decl.prop.startsWith('--')) return;
    const item = asOfficial(decl.prop);
    if (!item) return;
    const id = scopeOf(decl);
    if (id !== null) item.aliases.add(id);
  });
  const tokens = [...entries.values()]
    .sort((a, b) => a.name.localeCompare(b.name, 'en'))
    .map((item) => {
      if (!item.inherits) for (const id of item.uses) item.contexts.add(id);
      if (!item.contexts.size) item.contexts.add(root);
      const result = { name: item.name, group: item.group, value: item.value, scopes: [...item.contexts] };
      if (item.properties.size) result.properties = [...item.properties];
      if (item.readsAlias) result.aliases = item.aliases.size ? [...item.aliases] : [...item.contexts];
      return result;
    });
  const used = new Set([root]);
  for (const token of tokens) for (const id of [...token.scopes, ...(token.aliases ?? [])]) used.add(id);
  const remap = new Map([...used].map((id, index) => [id, index]));
  for (const token of tokens) {
    token.scopes = token.scopes.map((id) => remap.get(id));
    if (token.aliases) token.aliases = token.aliases.map((id) => remap.get(id));
  }
  return { version: bootstrapVersion, scopes: [...used].map((id) => scopes[id]), tokens };
}
