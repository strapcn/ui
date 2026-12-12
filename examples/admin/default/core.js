// The scripts are classic scripts so that the unzipped example also works over file://.
const Admin = (() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const html = (value) =>
    String(value ?? '').replace(
      /[&<>"']/g,
      (ch) =>
        ({
          '&': '&amp;',
          '<': '&lt;',
          '>': '&gt;',
          '"': '&quot;',
          "'": '&#39;'
        })[ch]
    );
  const icon = (name, size = 16, logo = false) => {
    if (!Object.hasOwn(adminIcons, name)) throw new Error(`Unknown icon ${name}`);
    return `<svg aria-hidden="true" viewBox="0 0 24 24" width="${size}" height="${size}" fill="${logo ? 'currentColor' : 'none'}" stroke="${logo ? 'none' : 'currentColor'}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${adminIcons[name]}</svg>`;
  };
  const avatar = (name) =>
    `<span class="portrait" aria-hidden="true">${html(
      name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((word) => word[0])
        .join('')
        .toUpperCase()
    )}</span>`;
  const iconButton = (name, label, action, extra = '') =>
    `<button type="button" class="icon-btn ${extra}" data-action="${action}" aria-label="${html(label)}" title="${html(label)}">${icon(name)}</button>`;
  const heading = (title, description = '', actions = '') =>
    `<div class="page-heading"><div><h1>${title}</h1>${description ? `<p>${description}</p>` : ''}</div>${actions ? `<div class="inline-actions">${actions}</div>` : ''}</div>`;
  const field = (name, label, value = '', options = {}) => {
    const attrs = `class="form-control" name="${name}" ${options.optional ? '' : 'required'}`;
    const choices = options.choices;
    const control = choices
      ? `<select ${attrs}>${choices.map((choice) => `<option ${value === choice ? 'selected' : ''}>${html(choice)}</option>`).join('')}</select>`
      : options.multiline
        ? `<textarea ${attrs} rows="3" maxlength="600">${html(value)}</textarea>`
        : `<input ${attrs} type="${options.type || 'text'}" ${(options.type || 'text') === 'text' ? 'pattern=".*\\S.*"' : ''} maxlength="120" ${options.extra || ''} placeholder="${html(options.placeholder)}" value="${html(value)}">`;
    return `<label class="form-field"><span class="form-label">${label}</span>${control}${options.hint ? `<small>${options.hint}</small>` : ''}</label>`;
  };
  const feedback = $('#feedback');
  let hideFeedback;
  function notify(message) {
    clearTimeout(hideFeedback);
    feedback.textContent = message;
    hideFeedback = setTimeout(() => {
      feedback.textContent = '';
    }, 3500);
  }
  const logo = new URL('./assets/strapcn.svg', document.currentScript.src).href;
  const preview = window.frameElement?.hasAttribute('data-theme-frame');
  if (preview) {
    const style = document.createElement('link');
    style.rel = 'stylesheet';
    style.href = new URL('./theme.css', document.currentScript.src).href;
    document.head.append(style);
    document.addEventListener('designer-mode', () => Admin.change({ theme: document.documentElement.dataset.bsTheme }));
  }
  const key = 'strapcn-admin-v1';
  const adminName = 'strapcn Admin';
  const workspaceName = (team) => (/^strapcn admin$/i.test(team) ? adminName : team);
  const defaults = { theme: 'system', sidebar: 'inset', layout: 'default', direction: 'ltr' };
  const demo = {
    preferences: { ...defaults, theme: preview ? 'light' : defaults.theme },
    profile: {
      name: 'Alex Morgan',
      username: 'alex',
      email: 'alex@example.com',
      bio: 'Building accessible interfaces with Bootstrap.'
    },
    font: 'Inter',
    team: adminName,
    teams: [adminName, 'Acme Inc.', 'Northwind'],
    hidden: [],
    connected: ['GitHub', 'Slack'],
    unread: ['Olivia Martin', 'Jackson Lee', 'Isabella Nguyen'],
    messages: {},
    notifications: ['Project updates', 'Security alerts'],
    archived: []
  };
  let state = demo;
  try {
    if (!preview) state = { ...demo, ...JSON.parse(localStorage.getItem(key)) };
  } catch {
    /* Session-only mode. */
  }
  function save() {
    if (preview) return;
    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch {
      notify('Storage unavailable. Changes will last for this session.');
    }
  }
  // Stored workspaces predate the lowercase brand. Keep the user's active team and all other demo data.
  if (!preview) {
    const teams = Array.isArray(state.teams) ? state.teams : demo.teams;
    if (teams.some((team) => workspaceName(team) !== team) || workspaceName(state.team) !== state.team) {
      state.teams = [...new Set(teams.map(workspaceName))];
      state.team = workspaceName(state.team);
      save();
    }
  }
  const system = matchMedia('(prefers-color-scheme: dark)');
  const mobile = matchMedia('(max-width: 767px)');
  function apply() {
    const p = state.preferences;
    const root = document.documentElement;
    const theme = p.theme === 'system' ? (system.matches ? 'dark' : 'light') : p.theme;
    if (root.dataset.bsTheme !== theme) {
      root.dataset.bsTheme = theme;
      if (preview) document.dispatchEvent(new Event('template-mode'));
    }
    root.dataset.font = state.font;
    root.dataset.sidebar = p.sidebar;
    root.dataset.layout = p.layout;
    root.dir = p.direction;
    if ($('#rtl')) {
      $('#ltr').disabled = root.dir === 'rtl';
      $('#rtl').disabled = root.dir !== 'rtl';
    }
    const quick = $('[data-action="theme-menu"]');
    if (quick) quick.innerHTML = icon(theme === 'dark' ? 'moon' : 'sun', 18);
    const toggle = $('[data-action="sidebar"]');
    if (toggle) toggle.setAttribute('aria-expanded', String(!mobile.matches && p.layout === 'default'));
  }
  system.addEventListener('change', apply);
  const modal = $('#modal'),
    popup = $('#popup');
  for (const panel of [modal, popup]) {
    // Keep keyboard navigation inside short dialogs, even at the browser's tab boundary.
    panel.addEventListener('keydown', (event) => {
      if (event.key !== 'Tab') return;
      const items = $$('a[href],button,summary,input,select,textarea,[tabindex]', panel).filter(
        (el) => el.tabIndex >= 0 && !el.disabled && el.getClientRects().length && (el.type !== 'radio' || el.checked)
      );
      const first = items[0],
        last = items.at(-1);
      if (first && document.activeElement === (event.shiftKey ? first : last)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      }
    });
    panel.addEventListener('click', (event) => {
      if (event.target !== panel) return;
      const r = panel.getBoundingClientRect();
      if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom)
        panel.close();
    });
    panel.addEventListener('close', () => {
      if (!panel.open) panel.replaceChildren();
    });
  }
  function dialog(title, content, style = '') {
    popup.close();
    if (modal.open) modal.close();
    modal.className = style;
    modal.innerHTML = `<div class="modal-heading"><h2 id="modal-title">${title}</h2>${iconButton('x', 'Close', 'close')}</div>${content}`;
    modal.showModal();
    modal.scrollTop = 0;
    return modal;
  }
  function editor(title, desc, fields, label, onSubmit, options = {}) {
    dialog(
      title,
      `<p class="subtle">${desc}</p><form class="form-stack">${fields}
      <footer class="inline-actions"><button class="btn-outline" type="button" data-action="close">Cancel</button>
      <button class="btn-solid ${options.danger ? 'theme-danger' : 'theme-primary'}" type="submit">${label}</button></footer></form>`,
      options.style
    );
    const form = $('form', modal);
    form.querySelector('input, select, textarea')?.focus();
    form.onsubmit = async (event) => {
      event.preventDefault();
      const values = Object.fromEntries(
        [...new FormData(form)].map(([k, v]) => [k, typeof v === 'string' ? v.trim() : v])
      );
      if ((await onSubmit(values, form)) !== false && form.isConnected) modal.close();
    };
  }
  // Menus share native dialog dismissal, keyboard focus and viewport clamping.
  function menu(trigger, label, contents, onChoice) {
    popup.setAttribute('aria-label', label);
    popup.innerHTML = contents;
    popup.showModal();
    const rect = trigger.getBoundingClientRect();
    const { width, height } = popup.getBoundingClientRect();
    const start = document.dir === 'rtl' ? rect.left : rect.right - width;
    popup.style.left = Math.max(8, Math.min(start, innerWidth - width - 8)) + 'px';
    popup.style.top =
      Math.max(
        8,
        Math.min(
          rect.bottom + height + 12 <= innerHeight ? rect.bottom + 5 : rect.top - height - 5,
          innerHeight - height - 8
        )
      ) + 'px';
    popup.onclick = (event) => {
      const choice = event.target.closest('[data-choice],a');
      if (!choice) return;
      if (!choice.hasAttribute('data-keep')) popup.close();
      if (choice.hasAttribute('data-choice')) onChoice(choice.dataset.choice, choice);
    };
    popup.onkeydown = (event) => {
      const items = $$('button:not(:disabled),a', popup);
      if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      const index = items.indexOf(document.activeElement);
      const next =
        event.key === 'Home'
          ? 0
          : event.key === 'End'
            ? items.length - 1
            : index + (event.key === 'ArrowDown' ? 1 : -1);
      items[(next + items.length) % items.length]?.focus();
    };
  }
  function download(name, rows) {
    const escape = (value) => {
      const text = String(value).replaceAll('"', '""');
      return `"${/^\s*[=+@-]/.test(text) ? "'" : ''}${text}"`;
    };
    const data = rows.map((row) => row.map(escape).join(',')).join('\r\n');
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([data], { type: 'text/csv;charset=utf-8' }));
    link.download = name + '.csv';
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }
  return {
    $,
    $$,
    html,
    logo,
    icon,
    avatar,
    iconButton,
    heading,
    field,
    notify,
    save,
    workspaceName,
    state,
    apply,
    defaults,
    mobile,
    modal,
    popup,
    dialog,
    editor,
    menu,
    download,
    pages: {},
    actions: {}
  };
})();
