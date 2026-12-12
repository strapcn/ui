import {
  baseValues,
  fromPreset,
  fromSeed,
  generatorVersion,
  maxRadius,
  modes,
  normalizeHex,
  presets,
  roles
} from './theme.mjs';

export const scopes = ['both', ...modes];

// The inspector and stored overrides must agree on what each mode inherits.
export function scopedValue(value, scope) {
  if (scope === 'both') return value;
  const pair = value?.match(/^light-dark\(\s*(#[\da-f]{3,8})\s*,\s*(#[\da-f]{3,8})\s*\)$/i);
  return pair ? pair[scope === 'light' ? 1 : 2] : value;
}

function sameValue(a, b) {
  if (a === b) return true;
  if (!a || !b) return false;
  const color = (value) => (value.startsWith('#') && normalizeHex(value)) || value;
  return modes.every((mode) => color(scopedValue(a, mode)) === color(scopedValue(b, mode)));
}

export function setTokenEdits(edits, name, values, fallback) {
  const next = {};
  for (const scope of scopes) {
    const inherited = scopedValue(next.both ?? fallback, scope);
    if (values[scope] && !sameValue(values[scope], inherited)) next[scope] = values[scope];
  }
  if (Object.keys(next).length) edits[name] = next;
  else delete edits[name];
}

// Keep a value inside one CSS declaration, while allowing quoted data URLs,
// functions, lists and native variable fallbacks.
export function validValue(name, value) {
  if (typeof value !== 'string' || !value.trim() || /\/\*|!\s*important\s*$/i.test(value)) return false;
  const stack = [];
  let quote = '';
  for (let i = 0; i < value.length; i++) {
    const c = value[i];
    if (c === '\\') {
      if (++i === value.length) return false;
      continue;
    }
    if (quote) {
      if (c === quote) quote = '';
      continue;
    }
    if (c === '"' || c === "'") {
      quote = c;
      continue;
    }
    if (c === '(' || c === '[') stack.push(c === '(' ? ')' : ']');
    else if (c === ')' || c === ']') {
      if (stack.pop() !== c) return false;
    } else if (c === '{' || c === '}' || (c === ';' && !stack.length)) return false;
  }
  return !quote && !stack.length && (typeof CSS === 'undefined' || CSS.supports(name, value));
}

export function restoreTheme(saved, index) {
  if (!saved || typeof saved !== 'object') return;
  let theme;
  if (Number.isInteger(saved.seed) && saved.seed >= 0 && saved.seed <= 0xffffffff) {
    // Existing drafts predate versioned style profiles and reproduce their original CSS.
    const version = saved.generatorVersion;
    const supported = Number.isInteger(version) && version >= 1 && version <= generatorVersion;
    theme = fromSeed(saved.seed, supported ? version : 1);
    if (typeof saved.name === 'string' && saved.name.trim()) theme.name = saved.name.trim();
  } else if (Object.hasOwn(presets, saved.preset)) {
    theme = fromPreset(saved.preset);
    if (Number.isInteger(saved.radius) && saved.radius >= 0 && saved.radius <= maxRadius) theme.radius = saved.radius;
    for (const role of Object.keys(roles)) {
      for (const mode of modes) {
        const color = saved.colors?.[role]?.[mode];
        if (typeof color === 'string' && /^#[0-9a-f]{6}$/i.test(color)) theme.colors[role][mode] = color.toLowerCase();
      }
    }
  } else return;
  theme.edits = {};
  const base = baseValues(theme);
  for (const [name, values] of Object.entries(saved.edits ?? {})) {
    if (!index.has(name)) continue;
    const valid = {};
    for (const scope of scopes) {
      if (validValue(name, values?.[scope])) valid[scope] = values[scope].trim();
    }
    setTokenEdits(theme.edits, name, valid, base[name] ?? index.get(name).value);
  }
  return theme;
}

function indent(css) {
  return css
    .split('\n')
    .map((line) => (line ? '  ' + line : line))
    .join('\n');
}

function wrap(rule, content) {
  return rule + ' {\n' + indent(content) + '\n}';
}

function renderRules(values, catalog, target, inMode) {
  const rules = new Map();
  function assign(id, name, value) {
    if (!rules.has(id)) rules.set(id, new Map());
    rules.get(id).set(name, value);
  }
  for (const [name, value] of Object.entries(values)) {
    const token = catalog.index.get(name);
    if (!token) continue;
    assign(0, name, value);
    for (const id of token.scopes) assign(id, name, value);
    if (target === 'strapcn') {
      for (const id of token.aliases ?? []) assign(id, '--' + name.slice(5), 'var(' + name + ')');
    }
  }
  // Several utilities and states often share one declaration. Emit their
  // selectors together and retain Bootstrap's media and container conditions.
  const groups = new Map();
  for (const [id, declarations] of rules) {
    let [selector, conditions] = catalog.scopes[id];
    if (selector === ':root, :host') selector = inMode ? ':scope' : ':root, :host, [data-bs-theme]';
    const body = [...declarations].map(([name, value]) => '  ' + name + ': ' + value + ';').join('\n');
    const key = JSON.stringify([conditions, body]);
    if (!groups.has(key)) groups.set(key, { conditions, body, selectors: [] });
    groups.get(key).selectors.push(selector);
  }
  return [...groups.values()]
    .map(({ conditions, body, selectors }) => {
      let rule = selectors.join(',\n') + ' {\n' + body + '\n}';
      for (const condition of conditions.toReversed()) rule = wrap(condition, rule);
      return rule;
    })
    .join('\n\n');
}

// Released strapcn editions also style these components with fixed CSS properties.
// Use their per-component variables so size variants and manual edits still apply.
const strapcnComponentRules = `:where(.card) {
  --card-spacing: var(--bs-card-spacer-y);
  border: var(--bs-card-border-width) solid var(--bs-theme-bg, var(--bs-card-border-color));
  box-shadow: var(--bs-card-box-shadow);
}
:where(.card-sm) {
  --card-spacing: calc(var(--bs-card-spacer-y) * 0.75);
}
:where(.card:not(.card-sm) > .card-body) {
  padding-inline: var(--bs-card-spacer-x);
}
:where(.btn-solid, .btn-outline, .btn-text):where(:not(.btn-icon, .btn-link-style)) {
  height: auto;
  min-height: var(--btn-min-height);
  padding: var(--btn-padding-y) var(--btn-padding-x);
  font-size: var(--btn-font-size);
  font-weight: var(--btn-font-weight);
  line-height: var(--btn-line-height);
}
:where(.btn-solid:hover:not(:active, .active, :disabled, .disabled, [aria-disabled=true], .btn-check:has(input:checked))) {
  background-color: var(--btn-hover-bg, var(--btn-bg));
  color: var(--btn-hover-color, var(--btn-color));
}
:where(.btn-solid:is(:active, .active, .btn-check:has(input:checked)):not(:disabled, .disabled, [aria-disabled=true])) {
  background-color: var(--btn-active-bg, var(--btn-bg));
  color: var(--btn-active-color, var(--btn-color));
}
:where(input.form-control, select.form-control):where(:not([type=file], [multiple], [size], .form-control-plaintext, .form-floating > *, .form-adorn *)) {
  height: auto;
  min-height: var(--control-min-height);
  padding-block: var(--control-padding-y);
  padding-inline-start: var(--control-padding-x);
  font-size: var(--control-font-size);
  line-height: var(--control-line-height);
}
:where(input.form-control:not([type=file], .form-control-plaintext, .form-floating > *, .form-adorn *)) {
  padding-inline-end: var(--control-padding-x);
}
:where(.form-control:not(:focus, :disabled, [readonly], .form-control-plaintext, .is-valid, .is-invalid, [aria-invalid=true], [data-bs-validate] *)) {
  background-color: var(--control-bg);
  border-color: var(--control-border-color);
}
:where(.badge) {
  border-radius: var(--bs-badge-border-radius);
}
:where(.badge:is(.theme-success, .theme-danger):not(.badge-outline, .badge-subtle, .badge-ghost, .badge-link)) {
  background-color: var(--bs-theme-bg);
  color: var(--bs-theme-contrast);
}`;

export function themeCss(theme, catalog, target = 'bootstrap') {
  const layers = { both: baseValues(theme), light: {}, dark: {} };
  for (const [name, values] of Object.entries(theme.edits ?? {})) {
    for (const scope of scopes) if (values[scope]) layers[scope][name] = values[scope];
  }
  const parts = [renderRules(layers.both, catalog, target, false)];
  for (const mode of modes) {
    if (!Object.keys(layers[mode]).length) continue;
    const rules = renderRules(layers[mode], catalog, target, true);
    const end = ' to ([data-bs-theme])';
    parts.push(
      wrap(
        '@media (prefers-color-scheme: ' + mode + ')',
        wrap('@scope (:root:not([data-bs-theme]), :host(:not([data-bs-theme])))' + end, rules)
      )
    );
    parts.push(wrap('@scope ([data-bs-theme="' + mode + '"])' + end, rules));
  }
  if (target === 'strapcn' && theme.generatorVersion === 2) parts.push(strapcnComponentRules);
  return parts.join('\n\n') + '\n';
}
