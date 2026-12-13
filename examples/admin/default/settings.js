import { sections } from './navigation.mjs';
const groups = {
  theme: { title: 'Theme', options: { system: 'System', light: 'Light', dark: 'Dark' } },
  sidebar: { title: 'Sidebar', options: { inset: 'Inset', floating: 'Floating', sidebar: 'Sidebar' } },
  layout: { title: 'Layout', options: { default: 'Default', compact: 'Compact', full: 'Full layout' } },
  direction: { title: 'Direction', options: { ltr: 'Left to Right', rtl: 'Right to Left' } }
};
// Small, color-independent diagrams keep each choice visible in both themes.
function diagram(group, value) {
  const box = (x, y, w, h, opacity = 1, r = 2) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" opacity="${opacity}"/>`;
  const dot = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}"/>`;
  const nav = `${dot(10, 13, 4)}${box(15, 10, 10, 2.5)}${box(15, 14, 8, 2, 0.6)}${box(6, 21, 19, 3)}${box(6, 26, 15, 2.5, 0.55)}${box(6, 31, 17, 2.5, 0.75)}`;
  const pie = `<g transform="translate(84 22)">${box(-11, -11, 22, 22, 0.42, 11)}<path d="M0 0 6-10Q12-6 12 0Z" opacity=".64"/></g>`;
  const bars = (x, y) => [8, 5, 12, 17].map((h, i) => box(x + i * 6, y - h, 4, h, 0.55 + i * 0.13, 1)).join('');
  let drawing;
  if (group === 'theme') {
    drawing =
      box(0, 0, 106, 68, 0.1, 0) +
      box(0, 0, 31, 68, 0.21, 0) +
      `<g fill="var(--sample-paper)">${nav}</g>` +
      pie +
      bars(40, 31) +
      box(40, 37, 55, 24, 0.32);
  } else if (group === 'sidebar') {
    drawing =
      value === 'floating'
        ? box(7, 7, 28, 54) +
          `<g transform="translate(5,2)" fill="var(--sample-paper)">${nav}</g>` +
          box(39, 10, 11, 4, 0.7) +
          box(39, 17, 36, 5, 0.5) +
          box(39, 25, 59, 36, 0.38)
        : nav + (value === 'inset' ? box(31, 7, 68, 54, 0.26, 3) : box(31, 0, 75, 68, 0.25, 0));
  } else if (group === 'layout') {
    const x = { default: 39, compact: 19, full: 7 }[value];
    drawing =
      (value === 'default'
        ? box(7, 7, 27, 54) + `<g transform="translate(4,1)" fill="var(--sample-paper)">${nav}</g>`
        : value === 'compact'
          ? box(7, 7, 7, 54) + `<g fill="var(--sample-paper)">${[12, 17, 22].map((y) => dot(10.5, y, 2)).join('')}</g>`
          : '') +
      box(x, 7, 99 - x, 5) +
      box(x, 17, 14, 4, 0.9) +
      box(x, 24, 67 - x, 5, 0.55) +
      box(x, 32, 69 - x, 28, 0.45, 3) +
      pie +
      bars(75, 56);
  } else {
    drawing =
      nav +
      box(31, 0, 75, 68, 0.13, 0) +
      box(38, 8, 11, 4, 0.7) +
      box(38, 14, 36, 5, 0.6) +
      box(38, 22, 60, 19, 0.44) +
      box(38, 44, 60, 7, 0.28) +
      box(38, 54, 50, 8, 0.46);
  }
  return `<svg class="diagram sample-${value}" viewBox="0 0 106 68" aria-hidden="true" fill="currentColor"><g ${value === 'rtl' ? 'transform="translate(106 0) scale(-1 1)"' : ''}>${drawing}</g></svg>`;
}

function tiles({ state, iconButton, icon }, key, reset = true) {
  const group = groups[key];
  return `<fieldset class="choices group-${key}"><legend>${group.title} ${reset ? iconButton('rotate-ccw', 'Reset ' + group.title, 'reset-' + key, 'undo') : ''}</legend>
      <div>${Object.entries(group.options)
        .map(
          ([value, label]) => `<label class="tile">
        <input type="radio" name="${key}" value="${value}" aria-label="Select ${label}" ${state.preferences[key] === value ? 'checked' : ''}>
        ${diagram(key, value)}<span class="choice-mark">${icon('check', 11)}</span>${label}
      </label>`
        )
        .join('')}</div></fieldset>`;
}

export function renderSettings(admin) {
  const { route: path, heading, field, state, url, icon } = admin;
  const section = sections.find(([key]) => key === path);
  if (!section) return;
  const [, title, , description] = section;
  const checks = (name, items, checked) =>
    items
      .map(
        (item) =>
          `<label class="check-line"><input type="checkbox" class="check" name="${name}" value="${item}" ${checked(item) ? 'checked' : ''}>${item}</label>`
      )
      .join('');
  function controls(section) {
    const p = state.profile;
    switch (section) {
      case 'settings':
        return (
          field('username', 'Username', p.username, { hint: 'Your public display name in this workspace.' }) +
          field('email', 'Email', p.email, { type: 'email', hint: 'Use a sample address for this local demo.' }) +
          field('bio', 'Bio', p.bio, { multiline: true, optional: true })
        );
      case 'settings/account':
        return (
          field('name', 'Name', p.name) +
          field('language', 'Language', p.language, { choices: ['English', 'French', 'German', 'Hindi', 'Spanish'] }) +
          field('zone', 'Time zone', p.zone, {
            choices: ['UTC', 'America/New_York', 'Asia/Kolkata', 'Europe/London', 'Asia/Tokyo']
          })
        );
      case 'settings/appearance':
        return (
          field('font', 'Font', state.font, { choices: ['Inter', 'System', 'Monospace'] }) +
          tiles(admin, 'theme', false) +
          '<button type="button" class="btn-outline" data-action="appearance">Open theme settings</button>'
        );
      case 'settings/notifications':
        return checks('updates', ['Project updates', 'Security alerts', 'Product releases'], (item) =>
          state.notifications.includes(item)
        );
      case 'settings/display':
        return checks(
          'links',
          ['Tasks', 'Apps', 'Chats', 'Users', 'Help Center'],
          (item) => !state.hidden.includes(item)
        );
    }
  }

  return {
    title,
    content: `${heading('Settings', 'Manage your account settings and e-mail preferences.')}
        <div class="settings-body">
          <nav aria-label="Settings sections">${sections.map(([key, label, glyph]) => `<a href="${url(key)}" ${path === key ? 'aria-current="page"' : ''}>${icon(glyph)}${label}</a>`).join('')}</nav>
          <section><h2>${title}</h2><p class="subtle">${description}</p>
          <form id="preferences" method="dialog" class="form-stack">${controls(path)}
          <button type="submit" class="btn-solid theme-primary">Update ${title === 'Appearance' ? 'preferences' : title.toLowerCase()}</button></form></section>
        </div>`
  };
}
export function setupAppearance(Admin) {
  const { $, state, defaults, dialog, modal, save, apply } = Admin;
  function sync() {
    for (const [key, value] of Object.entries(state.preferences)) {
      const radio = $(`input[name="${key}"][value="${value}"]`, modal);
      if (!radio) continue;
      radio.checked = true;
      $(`[data-action="reset-${key}"]`, modal).hidden = value === defaults[key];
    }
  }
  function change(patch) {
    Object.assign(state.preferences, patch);
    save();
    apply();
    if (modal.matches('.theme-sheet[open]')) sync();
    const selected = $(`main .group-theme [value="${state.preferences.theme}"]`);
    if (selected) selected.checked = true;
  }
  Admin.change = change;
  Admin.actions.appearance = () => {
    dialog(
      'Theme Settings',
      `<p class="subtle">Adjust the appearance and layout to suit your preferences.</p>
      <div class="preference-groups">${Object.keys(groups)
        .map((key) => tiles(Admin, key))
        .join('')}</div>
      <div class="reset-area"><button type="button" class="btn-solid theme-danger" data-action="reset-all">Reset</button></div>`,
      'theme-sheet'
    );
    $('.preference-groups', modal).onchange = ({ target }) => change({ [target.name]: target.value });
    sync();
    $('input:checked', modal).focus({ preventScroll: true });
  };
  for (const key of Object.keys(groups))
    Admin.actions['reset-' + key] = () => {
      change({ [key]: defaults[key] });
      $(`input[name="${key}"]:checked`, modal).focus();
    };
  Admin.actions['reset-all'] = () => change(defaults);
}

export function mountSettings(Admin) {
  const { $, $$, route: path, state, save, apply, notify } = Admin;
  const form = $('#preferences');
  if (!form) return;
  const [, title] = sections.find(([key]) => key === path);
  for (const control of form.elements) {
    if (!control.name) continue;
    if (control.name === 'updates' && Admin.changed('notifications'))
      control.checked = state.notifications.includes(control.value);
    else if (control.name === 'links' && Admin.changed('hidden'))
      control.checked = !state.hidden.includes(control.value);
    else if (control.name === 'theme' && Admin.changed('preferences'))
      control.checked = state.preferences.theme === control.value;
    else if (control.name === 'font' && Admin.changed('font')) control.value = state.font;
    else if (Object.hasOwn(state.profile, control.name) && Admin.changed('profile'))
      control.value = state.profile[control.name];
  }
  // Inter changes the tab widths. Position the selected tab after the font settles.
  const active = $('.settings-body [aria-current]');
  document.fonts.ready.then(() => {
    if (!active.isConnected) return;
    const nav = active.parentElement;
    const tab = active.getBoundingClientRect();
    const bounds = nav.getBoundingClientRect();
    nav.scrollLeft += Math.min(0, tab.left - bounds.left) + Math.max(0, tab.right - bounds.right);
  });
  form.onsubmit = (e) => {
    e.preventDefault();
    const data = new FormData(e.target);
    const values = Object.fromEntries([...data].map(([k, v]) => [k, v.trim()]));
    if (path === 'settings/appearance') {
      state.font = values.font;
      state.preferences.theme = values.theme;
    } else if (path === 'settings/notifications') state.notifications = data.getAll('updates');
    else if (path === 'settings/display') state.hidden = $$('input:not(:checked)', e.target).map((el) => el.value);
    else Object.assign(state.profile, values);
    save();
    apply();
    Admin.syncWorkspace();
    notify(`${title} settings updated.`);
  };
}
