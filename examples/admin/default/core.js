import { demoState, defaults, ui, workspaceName } from './shared.mjs';

export function setup(adminIcons) {
  const { page: route, base } = document.body.dataset;
  const helpers = ui(adminIcons, base);
  const { iconButton } = helpers;
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  const feedback = $('#feedback');
  let hideFeedback;
  function notify(message) {
    clearTimeout(hideFeedback);
    feedback.textContent = message;
    hideFeedback = setTimeout(() => {
      feedback.textContent = '';
    }, 3500);
  }

  const preview = window.frameElement?.matches('[data-theme-frame]') ? window.frameElement : null;
  if (preview) {
    const style = document.createElement('link');
    style.rel = 'stylesheet';
    style.href = new URL('./theme.css', document.currentScript.src).href;
    document.head.append(style);
    document.addEventListener('designer-mode', () => Admin.change({ theme: document.documentElement.dataset.bsTheme }));
  }
  const key = 'strapcn-admin-v1';

  // A designer iframe keeps its own demo edits between pages without changing the standalone demo.
  const demo = demoState();
  function stored() {
    try {
      return preview ? preview.adminDraft : localStorage.getItem(key);
    } catch {
      return null;
    }
  }
  let saved = stored();
  const state = demoState();
  if (preview) state.preferences.theme = 'light';
  try {
    if (saved) Object.assign(state, JSON.parse(saved));
  } catch {
    // A corrupted local copy should not prevent the default demo from loading.
  }
  // Leave the pre-rendered elements in place unless this browser has different data.
  function changed(...keys) {
    return keys.some((key) => JSON.stringify(state[key]) !== JSON.stringify(demo[key]));
  }
  function save() {
    saved = JSON.stringify(state);
    if (preview) {
      preview.adminDraft = saved;
      return;
    }
    try {
      localStorage.setItem(key, saved);
    } catch {
      notify('Storage unavailable. Changes will last for this page.');
    }
  }
  addEventListener('pageshow', (event) => {
    if (event.persisted && stored() !== saved) location.reload();
  });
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

  const Admin = {
    ...helpers,
    route,
    $,
    $$,
    notify,
    save,
    changed,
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
    actions: {}
  };
  return Admin;
}
