import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { phases } from '../../catalog/catalog.mjs';

const pkg = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const root = path.resolve(pkg, '../..');
const portable = (p) => p.split(path.sep).join('/');
const core = [
  ['_surface-tokens', 'foundation', 10],
  ['form-focus', 'controls', 220],
  ['_overlay-tokens', 'states', 300],
  ['_disclosure-motion', 'components', 530]
].map(([name, phase, order]) => ({
  file: path.join(pkg, 'src/scss/core', name + '.scss'),
  emit: [{ phase, order, mixins: ['apply'] }]
}));

const bootstrapOrder = [
  'content',
  'layout',
  'forms/labels',
  'forms/form-text',
  'forms/form-control',
  'forms/check',
  'forms/radio',
  'forms/switch',
  'forms/floating-labels',
  'forms/input-group',
  'forms/form-adorn',
  'forms/form-field',
  'forms/validation',
  'buttons',
  'accordion',
  'alert',
  'avatar',
  'badge',
  'breadcrumb',
  'card',
  'carousel',
  'dialog',
  'menu',
  'list-group',
  'nav',
  'navbar',
  'drawer',
  'pagination',
  'popover',
  'spinner',
  'tooltip',
  'transitions',
  'helpers',
  'utilities/api'
];
const foundation = ['content', 'layout', 'transitions', 'helpers', 'utilities/api'];

export function sassEntry(profile) {
  const modules = new Set([...foundation, ...profile.bootstrap]);
  const use = (module) => "@use '" + module + "';";
  const bootstrapUse = (module) =>
    ['badge', 'carousel', 'drawer'].includes(module)
      ? "@use 'bootstrap/scss/" + module + "' with ($" + module + '-tokens: foundation.$' + module + '-tokens);'
      : use('bootstrap/scss/' + module);
  const upstream =
    profile.name === 'lite'
      ? [use('foundation'), ...bootstrapOrder.filter((m) => modules.has(m)).map(bootstrapUse)]
      : [use('bootstrap')];
  if (profile.name === 'lite')
    for (const module of modules) {
      if (!bootstrapOrder.includes(module)) throw new Error('Unknown Bootstrap Sass partial: ' + module);
    }
  const imports = [],
    calls = [];
  for (const [index, style] of [...core, ...profile.styles].entries()) {
    const file = portable(path.relative(root, style.file));
    const alias = 'feature' + index;
    imports.push('@use ' + JSON.stringify(file) + ' as ' + alias + ';');
    for (const { phase, order, mixins } of style.emit) {
      for (const mixin of mixins) {
        let args = '';
        if (file.endsWith('/core/form-focus.scss')) {
          if (!profile.focus.length) continue;
          const selectors = (kind) =>
            [...new Set(profile.focus.map((f) => (typeof f === 'string' ? f + ':focus-visible' : f[kind])))].join(', ');
          args = [selectors('normal'), selectors('forced')].map((s) => JSON.stringify(s)).join(', ');
        }
        if (file.endsWith('/shared/styles/selection.scss'))
          args = JSON.stringify(['.check', '.radio', '.switch', ...profile.selection, '.btn-check'].join(', '));
        calls.push({
          phase: phases.indexOf(phase),
          order,
          file,
          code: '@include ' + alias + '.' + mixin + '(' + args + ');'
        });
      }
    }
  }
  calls.sort((a, b) => a.phase - b.phase || a.order - b.order || a.file.localeCompare(b.file, 'en'));
  return [...upstream, ...imports, ...calls.map((c) => c.code)].join('\n');
}

const pluginFiles = {
  Alert: 'alert',
  Button: 'button',
  Carousel: 'carousel',
  Chips: 'chips',
  Collapse: 'collapse',
  Combobox: 'combobox',
  Datepicker: 'datepicker',
  Dialog: 'dialog',
  Drawer: 'drawer',
  Menu: 'menu',
  NavOverflow: 'nav-overflow',
  OtpInput: 'otp-input',
  Popover: 'popover',
  Range: 'range',
  ScrollSpy: 'scrollspy',
  Strength: 'strength',
  Tab: 'tab',
  Toast: 'toast',
  Toggler: 'toggler',
  Tooltip: 'tooltip'
};
export function jsEntry(profile) {
  for (const name of profile.plugins.keys())
    if (!Object.hasOwn(pluginFiles, name)) throw new Error('Unknown Bootstrap plugin: ' + name);
  const plugins = profile.name === 'lite' ? [...profile.plugins.keys()] : Object.keys(pluginFiles);
  const lines = ["import { start } from './src/js/strapcn.js';"];
  const globals = [],
    adapters = [],
    mounts = [],
    hooks = [];
  const constructors = new Set(profile.behavior.map((b) => b.global).filter(Boolean));
  for (const name of plugins) {
    const alias = 'Bs' + name;
    lines.push('import ' + alias + ' from ' + JSON.stringify('bootstrap/js/dist/' + pluginFiles[name] + '.js') + ';');
    (name === 'Chips' ? adapters : globals).push(name + ':' + alias);
    const selector = profile.plugins.get(name)?.selector;
    if (selector && !constructors.has(name))
      mounts.push('[' + JSON.stringify(selector) + ', el => ' + alias + '.getOrCreateInstance(el)]');
  }
  const behaviors = [
    ...profile.behavior,
    ...profile.families.filter((f) => f.behavior).map((f) => ({ file: f.behavior }))
  ];
  for (const [index, b] of behaviors.entries()) {
    const alias = 'feature' + index;
    lines.push(
      'import ' +
        (b.export ? '{' + b.export + ' as ' + alias + '}' : alias) +
        ' from ' +
        JSON.stringify(portable(path.relative(pkg, b.file))) +
        ';'
    );
    if (b.global) {
      adapters.push(b.global + ':' + alias);
      mounts.push(
        '[' +
          JSON.stringify(b.selector) +
          ', el => ' +
          alias +
          '.getOrCreateInstance(el)' +
          (b.refresh ? '.' + b.refresh + '()' : '') +
          ']'
      );
    } else if (b.selector) mounts.push('[' + JSON.stringify(b.selector) + ',' + alias + ']');
    else hooks.push(alias);
  }
  lines.push(
    'start({' +
      globals.join(',') +
      '},{' +
      adapters.join(',') +
      '},[' +
      mounts.join(',') +
      '],[' +
      hooks.join(',') +
      ']);'
  );
  return lines.join('\n');
}
