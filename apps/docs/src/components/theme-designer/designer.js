import { baseValues, fromPreset, fromSeed, modes, themeName } from './theme.mjs';
import { restoreTheme, scopedValue, setTokenEdits, themeCss, validValue } from './stylesheet.mjs';
import { editLabel, tokenLibrary } from './token-library.js';
import { livePreview } from './live-preview.js';

const storageKey = 'strapcn:theme-designer:v2';
function savedDraft() {
  try {
    return JSON.parse(localStorage.getItem(storageKey) ?? localStorage.getItem('strapcn:theme-designer:v1'));
  } catch {
    return null;
  }
}

function start(root, catalog) {
  catalog.index = new Map(catalog.tokens.map((token) => [token.name, token]));
  const get = (attr) => root.querySelector('[data-' + attr + ']');
  const saved = savedDraft();
  let theme = restoreTheme(saved, catalog.index) ?? fromPreset();
  let mode = modes.includes(saved?.mode)
    ? saved.mode
    : document.documentElement.dataset.theme === 'dark'
      ? 'dark'
      : 'light';
  let target = saved?.target === 'strapcn' ? 'strapcn' : 'bootstrap';
  let website = saved?.website === true;
  let name = '--bs-primary-base',
    css = '',
    base = {};
  const past = [],
    future = [];
  const preview = livePreview(root, setMode);
  const preset = get('preset'),
    framework = get('framework'),
    scope = get('edit-mode');
  const value = get('value'),
    picker = get('picker'),
    dialog = root.querySelector('dialog');
  const list = tokenLibrary(root, catalog, chooseToken);
  let stagedValue = '';
  const expand = get('expand');
  function expandPreview(open) {
    root.toggleAttribute('data-expanded', open);
    expand.setAttribute('aria-pressed', String(open));
    expand.title = open ? 'Show editing panels' : 'Expand preview';
  }
  expand.addEventListener('click', () => {
    expandPreview(!root.hasAttribute('data-expanded'));
    // Keep keyboard control of the preview in browsers that don't focus buttons on click.
    expand.focus({ preventScroll: true });
  });
  matchMedia('(min-width: 60rem)').addEventListener('change', () => expandPreview(false));
  root.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !event.isComposing && !dialog.open && root.hasAttribute('data-expanded')) {
      expandPreview(false);
      expand.focus();
    }
  });
  function save() {
    try {
      localStorage.setItem(storageKey, JSON.stringify({ ...theme, mode, target, website }));
    } catch {
      /* Private browsing may disable storage. */
    }
  }
  function panel(id) {
    expandPreview(false);
    root.dataset.panel = id;
    root.querySelector('[name="designer-panel"][value="' + id + '"]').checked = true;
  }
  function chooseToken(key, forMode = false) {
    name = key;
    const edits = theme.edits[name];
    const editedScope = edits?.both ? 'both' : modes.find((entry) => edits?.[entry]);
    scope.value = forMode || edits?.[mode] ? mode : (editedScope ?? 'both');
    panel('inspector');
    list(name, theme.edits, base);
    inspector();
    const box = root.querySelector('.td-inspector');
    if (box.getBoundingClientRect().top > window.innerHeight - 100) box.scrollIntoView({ block: 'nearest' });
    value.focus({ preventScroll: true });
  }
  function colorToken(token) {
    return (
      token.properties?.some((prop) => prop === 'color' || prop.endsWith('-color')) ||
      token.group === 'Color scales' ||
      /-(?:base|contrast|fg|fg-(?:body|[1-3]|emphasis)|bg|bg-(?:body|[1-3]|subtle|muted)|focus-ring-color)$/.test(
        token.name
      )
    );
  }
  function inspector() {
    const token = catalog.index.get(name);
    const overrides = theme.edits[name] ?? {};
    const key = scope.value;
    const own = overrides[key];
    const inherited = overrides.both ?? base[name] ?? token.value;
    stagedValue = own ?? scopedValue(inherited, key) ?? '';
    value.value = stagedValue;
    value.placeholder = 'Enter a CSS value';
    value.removeAttribute('aria-invalid');
    get('feedback').textContent = '';
    get('token-name').textContent = name;
    for (const swatch of root.querySelectorAll('[data-swatch]')) {
      swatch.setAttribute('aria-current', String(swatch.dataset.swatch === name));
    }
    get('selected-group').textContent = token.group;
    get('pin-state').textContent = editLabel(overrides);
    get('default').textContent = token.value || 'Inherited from the component or browser';
    get('selectors').textContent = [...new Set(token.scopes.map((id) => catalog.scopes[id][0]))].join('\n');
    get('token-note').textContent = name.startsWith('--bs-breakpoint-')
      ? 'Used by Bootstrap JavaScript. Media-query widths are compiled into the stylesheet.'
      : 'Applied edits stay when you shuffle.';
    const hasOtherEdits = Object.keys(overrides).some((entry) => entry !== key);
    get('clear').disabled = own === undefined;
    get('clear').hidden = !own && hasOtherEdits;
    get('reset-token').hidden = !hasOtherEdits;
    picker.hidden = !colorToken(token);
    updatePicker();
  }
  function updatePicker() {
    if (picker.hidden) return;
    const color = scopedValue(value.value.trim(), mode);
    if (/^#[\da-f]{6}$/i.test(color)) picker.value = color;
    else if (value.value === stagedValue) picker.value = preview.color(name)?.hex ?? picker.value;
    get('color-code').textContent = picker.value;
  }
  get('theme-frame').addEventListener('load', updatePicker);
  function renderPreview() {
    css = themeCss(theme, catalog, website ? 'strapcn' : target);
    framework.hidden = website;
    framework.value = target;
    get('lite').hidden = !website;
    const layout = website ? 'website' : 'admin';
    root.querySelector('[name="designer-layout"][value="' + layout + '"]').checked = true;
    preview.update({ css, mode, target: website ? 'lite' : target });
    save();
  }
  function setMode(next) {
    if (mode === next || !modes.includes(next)) return;
    mode = next;
    refresh();
  }
  function refresh() {
    theme.edits ??= {};
    base = baseValues(theme);
    root.dataset.mode = mode;
    root.querySelector('[name="designer-mode"][value="' + mode + '"]').checked = true;
    preset.querySelector('[value="generated"]')?.remove();
    if (theme.seed !== undefined) preset.add(new Option(themeName(theme), 'generated'));
    preset.value = theme.preset ?? 'generated';
    get('undo').disabled = !past.length;
    get('redo').disabled = !future.length;
    renderPreview();
    list(name, theme.edits, base);
    inspector();
  }
  function commit(next) {
    past.push(theme);
    if (past.length > 30) past.shift();
    future.length = 0;
    theme = next;
    refresh();
  }
  function history(from, to) {
    if (!from.length) return;
    to.push(theme);
    theme = from.pop();
    refresh();
  }
  function updateEdit(input) {
    const next = structuredClone(theme);
    const values = { ...next.edits[name], [scope.value]: input };
    setTokenEdits(next.edits, name, values, base[name] ?? catalog.index.get(name).value);
    commit(next);
    get('feedback').textContent = next.edits[name]?.[scope.value] ? 'Value applied.' : 'Edit reverted.';
  }
  function apply() {
    const input = value.value.trim();
    if (input === stagedValue) return true;
    const token = catalog.index.get(name);
    const valid =
      validValue(name, input) &&
      (!token.properties?.length || token.properties.some((prop) => CSS.supports(prop, input)));
    if (!valid) {
      value.setAttribute('aria-invalid', 'true');
      get('feedback').textContent = 'Enter a valid CSS value for this token.';
      return false;
    }
    updateEdit(input);
    return true;
  }
  get('apply').addEventListener('click', apply);
  value.addEventListener('input', () => {
    value.removeAttribute('aria-invalid');
    get('feedback').textContent = '';
    updatePicker();
  });
  value.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      apply();
    }
  });
  picker.addEventListener('input', () => {
    value.value = picker.value;
    get('color-code').textContent = picker.value;
  });
  picker.addEventListener('change', () => {
    value.value = picker.value;
    apply();
  });
  get('clear').addEventListener('click', () => updateEdit());
  get('reset-token').addEventListener('click', () => {
    const next = structuredClone(theme);
    delete next.edits[name];
    commit(next);
    get('feedback').textContent = 'Token reset in both modes.';
  });
  scope.addEventListener('change', inspector);
  root.addEventListener('change', ({ target: control }) => {
    if (control.name === 'designer-panel') panel(control.value);
    if (control.name === 'designer-layout') {
      website = control.value === 'website';
      renderPreview();
    }
    if (control.name === 'designer-mode') setMode(control.value);
  });
  preset.addEventListener('change', () => {
    if (preset.value !== 'generated') commit(fromPreset(preset.value));
  });
  framework.addEventListener('change', () => {
    target = framework.value;
    renderPreview();
  });
  for (const swatch of root.querySelectorAll('[data-swatch]'))
    swatch.addEventListener('click', () => chooseToken(swatch.dataset.swatch, true));
  get('shuffle').addEventListener('click', () => {
    const random = new Uint32Array(1);
    let next;
    do {
      crypto.getRandomValues(random);
      next = fromSeed(random[0]);
    } while (next.seed === theme.seed || next.name === theme.name);
    commit({ ...next, edits: structuredClone(theme.edits) });
    get('boot-status').textContent = themeName(theme) + ' generated.';
  });
  get('undo').addEventListener('click', () => history(past, future));
  get('redo').addEventListener('click', () => history(future, past));
  get('export').addEventListener('click', () => {
    if (!apply()) {
      panel('inspector');
      value.focus();
      return;
    }
    const source = get('css'),
      download = get('download');
    source.value = css;
    download.href = 'data:text/css;charset=utf-8,' + encodeURIComponent(css);
    download.download =
      themeName(theme)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-') +
      '-' +
      (website ? 'strapcn-lite' : target) +
      '.css';
    get('export-help').textContent = website
      ? 'In Forma, load this CSS after website.css on each page. For other sites, load it after strapcn Lite.'
      : target === 'bootstrap'
        ? 'Load this CSS after Bootstrap 6. It uses the native Bootstrap variable names.'
        : 'Load this CSS after a strapcn edition. The export connects Bootstrap variables to the edition’s component styles.';
    get('copy-status').textContent = '';
    dialog.showModal();
  });
  get('copy').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(css);
      get('copy-status').textContent = 'CSS copied.';
    } catch {
      get('css').focus();
      get('css').select();
      get('copy-status').textContent = 'CSS selected. Use your copy shortcut.';
    }
  });
  refresh();
  root.setAttribute('aria-busy', 'false');
  get('shuffle').disabled = false;
  get('export').disabled = false;
  get('boot-status').classList.add('td-sr');
  get('boot-status').textContent = 'Bootstrap ' + catalog.version;
}

async function load(root) {
  root.querySelector('[data-boot-status]').textContent = 'Loading variables…';
  try {
    const response = await fetch('/theme-designer/tokens.json');
    if (!response.ok) throw new Error('Catalog unavailable');
    start(root, await response.json());
  } catch (error) {
    console.error('Theme designer initialization failed.', error);
    const status = root.querySelector('[data-boot-status]');
    status.textContent = 'The token library could not load. ';
    const retry = document.createElement('button');
    retry.type = 'button';
    retry.className = 'td-text-action';
    retry.textContent = 'Retry';
    retry.addEventListener('click', () => location.reload());
    status.append(retry);
    root.setAttribute('aria-busy', 'false');
  }
}
const root = document.querySelector('strapcn-theme-designer');
if (root) load(root);
