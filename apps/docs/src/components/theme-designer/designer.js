import { baseValues, fromPreset, fromSeed, modes, themeName } from './theme.mjs';
import { restoreTheme, scopedValue, setTokenEdits, themeCss, validValue } from './stylesheet.mjs';
import { editLabel, tokenLibrary } from './token-library.js';
import { editingPanels } from './panels.js';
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
  const template = get('template');
  const choices = [...template.options];
  const requested = new URLSearchParams(location.search).get('template');
  const selected =
    choices.find((option) => option.value === '/' + requested + '/') ??
    choices.find((option) => option.value === saved?.template) ??
    (saved?.website && choices.find((option) => option.value === '/website/forma/'));
  if (selected) selected.selected = true;
  const panels = editingPanels(root);
  let name = '--bs-primary-base',
    css = '',
    base = {};
  const past = [],
    future = [];
  const preview = livePreview(root, setMode, syncTemplate);
  const preset = get('preset'),
    exportTarget = get('export-target'),
    scope = get('edit-mode');
  const value = get('value'),
    picker = get('picker'),
    dialog = root.querySelector('dialog');
  const list = tokenLibrary(root, catalog, chooseToken);
  let stagedValue = '';
  function save() {
    try {
      localStorage.setItem(storageKey, JSON.stringify({ ...theme, mode, template: template.value }));
    } catch {
      /* Private browsing may disable storage. */
    }
  }
  function updateAddress() {
    const url = new URL(location.href);
    url.searchParams.set('template', template.value.slice(1, -1));
    window.history.replaceState(window.history.state, '', url);
  }
  // Back and Forward can change the frame without a change event on the picker.
  function syncTemplate(pathname) {
    const match = choices.find((option) => pathname.startsWith(option.value));
    if (match && !match.selected) {
      match.selected = true;
      updateAddress();
      save();
    }
    return match;
  }
  function chooseToken(key, forMode = false) {
    name = key;
    const edits = theme.edits[name];
    const editedScope = edits?.both ? 'both' : modes.find((entry) => edits?.[entry]);
    scope.value = forMode || edits?.[mode] ? mode : (editedScope ?? 'both');
    panels.inspect();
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
    css = themeCss(theme, catalog, 'strapcn');
    preview.update({ css, mode, source: template.value });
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
    if (control.name === 'designer-mode') setMode(control.value);
  });
  preset.addEventListener('change', () => {
    if (preset.value !== 'generated') commit(fromPreset(preset.value));
  });
  template.addEventListener('change', () => {
    panels.preview();
    updateAddress();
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
  function prepareExport() {
    const choice = template.selectedOptions[0];
    const lite = choice.dataset.edition === 'lite';
    const bootstrap = exportTarget.value === 'bootstrap';
    const format = bootstrap ? 'bootstrap' : lite ? 'strapcn-lite' : 'strapcn';
    const download = get('download');
    const source = get('css');
    source.value = bootstrap ? themeCss(theme, catalog, 'bootstrap') : css;
    download.href = 'data:text/css;charset=utf-8,' + encodeURIComponent(source.value);
    download.download =
      themeName(theme)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-') +
      '-' +
      format +
      '.css';
    get('export-help').textContent = bootstrap
      ? 'Load this CSS after Bootstrap 6 in projects that use Bootstrap on its own.'
      : lite
        ? 'Load this CSS after website.css on every page of ' + choice.text + '.'
        : 'Load the included theme.css after admin.css, then load this CSS last.';
    get('copy-status').textContent = '';
  }
  exportTarget.addEventListener('change', prepareExport);
  get('export').addEventListener('click', () => {
    if (!apply()) {
      panels.inspect();
      value.focus();
      return;
    }
    const choice = template.selectedOptions[0];
    exportTarget.options[0].textContent =
      choice.text + ' · ' + (choice.dataset.edition === 'lite' ? 'strapcn Lite' : 'strapcn');
    exportTarget.value = 'strapcn';
    prepareExport();
    dialog.showModal();
  });
  get('copy').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(get('css').value);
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
