import { setup } from './core.js';
import { setupNavigation } from './navigate.js';
import { commands, sections } from './navigation.mjs';
import { mountDashboard } from './dashboard.js';
import { mountTable } from './tables.js';
import { mountWorkspace } from './workspace.js';
import { mountSettings, setupAppearance } from './settings.js';

const Admin = setup(adminIcons);
window.Admin = Admin;
const {
  $,
  $$,
  state,
  save,
  html,
  icon,
  avatar,
  notify,
  actions,
  url,
  navLink,
  profile,
  menu,
  modal,
  popup,
  dialog,
  editor,
  field,
  mobile
} = Admin;

function syncWorkspace() {
  if (!$('.rail-wrap')) return;
  $('.team .identity strong').textContent = state.team;
  $('.account strong').textContent = state.profile.username;
  $('.account .identity span').textContent = state.profile.email;
  for (const item of $$('.account .portrait, .profile .portrait')) item.outerHTML = avatar(state.profile.name);
  for (const item of $$('.rail nav a')) item.hidden = state.hidden.includes(item.title);
  const badge = $('.rail .count');
  if (badge) {
    badge.hidden = !state.unread.length;
    badge.textContent = state.unread.length;
  }
}
Admin.syncWorkspace = syncWorkspace;
actions.close = () => modal.close();
actions.sidebar = () => {
  if (!mobile.matches && state.preferences.layout !== 'full') {
    Admin.change({ layout: state.preferences.layout === 'default' ? 'compact' : 'default' });
  } else {
    dialog('Navigation', $('.rail-wrap .rail').outerHTML, 'nav-sheet');
  }
};
actions.navigation = (trigger) => menu(trigger, 'Dashboard navigation', $('.topbar nav').innerHTML);
actions['theme-menu'] = (trigger) =>
  menu(
    trigger,
    'Theme',
    [
      ['light', 'sun', 'Light'],
      ['dark', 'moon', 'Dark'],
      ['system', 'monitor', 'System']
    ]
      .map(
        ([key, glyph, label]) =>
          `<button data-choice="${key}">${icon(glyph)}${label}${state.preferences.theme === key ? icon('check') : ''}</button>`
      )
      .join(''),
    (theme) => Admin.change({ theme })
  );
actions.profile = (trigger) =>
  menu(
    trigger,
    'My account',
    `<div class="popup-profile">${profile(state)}</div><hr>
    ${navLink(sections[0], Admin.route === 'settings')}${navLink(['settings/account', 'Account', 'user-round'], Admin.route === 'settings/account')}${navLink(sections[3], Admin.route === 'settings/notifications')}
    <hr><button data-choice="sign-out" class="danger">${icon('log-out')}Sign out</button>`,
    () => {
      editor(
        'Sign out',
        'Return to the demo sign-in screen? Your sample data stays in this browser.',
        '',
        'Sign out',
        () => {
          Admin.navigate('sign-in');
        }
      );
    }
  );
actions.team = (trigger) =>
  menu(
    trigger,
    'Switch workspace',
    `<small>Workspaces</small>${state.teams.map((label, i) => `<button data-choice="${i}">${icon('briefcase-business')}${html(label)}${label === state.team ? icon('check') : ''}</button>`).join('')}<hr><button data-choice="add">${icon('plus')}Add workspace</button>`,
    (choice) => {
      function select(name) {
        state.team = name;
        save();
        syncWorkspace();
        notify(`Workspace set to ${name}. Demo data is shared.`);
      }
      if (choice === 'add')
        editor(
          'Add workspace',
          'Choose a display name for this demo workspace.',
          field('team', 'Workspace name'),
          'Create',
          (values) => {
            const team = Admin.workspaceName(values.team);
            if (!state.teams.includes(team)) state.teams.push(team);
            select(team);
          }
        );
      else select(state.teams[choice]);
    }
  );
actions.search = () => {
  dialog(
    'Search',
    `<label class="palette-input">${icon('search', 19)}<input type="search" autofocus autocomplete="off" aria-label="Search pages" placeholder="Type a command or search…" role="combobox" aria-expanded="true" aria-controls="results"></label><div id="results" role="listbox" aria-label="Pages"></div>`,
    'palette'
  );
  const input = $('input', modal);
  const results = $('#results');
  let active = 0;
  function select(index) {
    const items = $$('a', results);
    if (!items.length) {
      input.removeAttribute('aria-activedescendant');
      return;
    }
    active = (index + items.length) % items.length;
    items.forEach((node, i) => node.setAttribute('aria-selected', String(i === active)));
    input.setAttribute('aria-activedescendant', items[active].id);
    items[active].scrollIntoView({ block: 'nearest' });
  }
  input.oninput = () => {
    results.innerHTML =
      commands
        .filter(([key, label]) => (key + ' ' + label).toLowerCase().includes(input.value.toLowerCase().trim()))
        .map(
          ([id, label, glyph], i) =>
            `<a id="result-${i}" tabindex="-1" role="option" href="${url(id)}">${icon(glyph || 'file-text')}${label}</a>`
        )
        .join('') || '<p>No results found.</p>';
    select(0);
  };
  input.onkeydown = (event) => {
    if (!['Enter', 'ArrowUp', 'ArrowDown'].includes(event.key)) return;
    event.preventDefault();
    if (event.key === 'Enter') $('a[aria-selected="true"]', results)?.click();
    else select(active + (event.key === 'ArrowUp' ? -1 : 1));
  };
  input.oninput();
  input.focus();
};
document.addEventListener('click', (event) => {
  const button = event.target.closest('[data-action]');
  if (button) {
    actions[button.dataset.action]?.(button);
  }
  const summary = event.target.closest('summary[data-group]');
  if (summary && !mobile.matches && state.preferences.layout === 'compact') {
    event.preventDefault();
    menu(summary, summary.dataset.group, summary.nextElementSibling.innerHTML);
  }
  if (event.target.closest('a[href]')) {
    modal.close();
    popup.close();
  }
});
$('.skip').onclick = (event) => {
  event.preventDefault();
  $('#main').focus();
};
document.addEventListener('keydown', (event) => {
  if (!(event.ctrlKey || event.metaKey) || event.altKey || modal.open || popup.open || !$('.surface')) return;
  const key = event.key.toLowerCase();
  if (key === 'k' || key === 'b') {
    event.preventDefault();
    actions[key === 'k' ? 'search' : 'sidebar']();
  }
});
mobile.addEventListener('change', () => {
  if (modal.matches('.nav-sheet[open]')) modal.close();
  popup.close();
  Admin.apply();
});

function mount() {
  mountSettings(Admin);
  mountDashboard(Admin);
  mountWorkspace(Admin);
  return mountTable(Admin);
}
setupAppearance(Admin);
Admin.apply();
if (Admin.changed('team', 'profile', 'hidden', 'unread')) syncWorkspace();
setupNavigation(Admin, mount);
if (window.frameElement?.matches('[data-theme-frame]')) window.frameElement.dispatchEvent(new Event('template-ready'));
