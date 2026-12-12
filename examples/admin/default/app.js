(() => {
  const {
    $,
    $$,
    state,
    save,
    html,
    icon,
    iconButton,
    avatar,
    notify,
    actions,
    pages,
    menu,
    modal,
    popup,
    dialog,
    editor,
    field,
    mobile
  } = Admin;
  const dashboardViews = ['dashboard', 'analytics', 'reports', 'notifications'];
  const links = [
    ['dashboard', 'Dashboard', 'layout-dashboard'],
    ['tasks', 'Tasks', 'list-checks'],
    ['apps', 'Apps', 'package'],
    ['chats', 'Chats', 'messages-square'],
    ['users', 'Users', 'users']
  ];
  const top = [
    ['dashboard', 'Overview', 'layout-dashboard'],
    ['customers', 'Customers', 'contact'],
    ['products', 'Products', 'shopping-bag'],
    ['settings', 'Settings', 'settings']
  ];
  const auth = [
    ['sign-in', 'Sign In'],
    ['sign-in-2', 'Sign In (Two Columns)'],
    ['sign-up', 'Sign Up'],
    ['forgot-password', 'Forgot Password'],
    ['otp', 'OTP']
  ];
  const errors = Object.keys(Admin.errors).map((code) => [code, `${code} – ${Admin.errors[code][0]}`]);
  const help = ['help', 'Help Center', 'circle-help'];
  const commands = [
    ...links,
    ...top.slice(1, 3),
    ...Admin.sections,
    help,
    ...auth,
    ...errors,
    ...dashboardViews.slice(1).map((id) => [id, pages[id].title, 'chart-no-axes-column'])
  ];
  const current = () => location.hash.slice(1) || 'dashboard';
  function navLink([route, label, glyph], active = current() === route) {
    return `<a href="#${route}" ${active ? 'aria-current="page"' : ''} title="${label}">${glyph ? icon(glyph) : ''}<span>${label}</span>${route === 'chats' && state.unread.length ? `<b class="count">${state.unread.length}</b>` : ''}</a>`;
  }
  function group(label, glyph, items) {
    const open = items.some(([id]) => id === current());
    return `<details ${open ? 'open' : ''}><summary data-group="${label}" title="${label}">${icon(glyph)}<span>${label}</span>${icon('chevron-right')}</summary>
      <div>${items.map((item) => navLink(item)).join('')}</div></details>`;
  }
  function profile() {
    return `${avatar(state.profile.name)}<span class="identity"><strong>${html(state.profile.username)}</strong><span>${html(state.profile.email)}</span></span>`;
  }
  function sidebar() {
    const visible = ([, label]) => !state.hidden.includes(label);
    return `<aside class="rail" aria-label="Workspace">
      <button type="button" data-action="team" class="team" aria-label="Switch workspace" title="Switch workspace">
        <img src="${Admin.logo}" alt="" width="32" height="32">
        <span class="identity"><strong>${html(state.team)}</strong><span>Bootstrap 6 + strapcn</span></span>${icon('chevrons-up-down')}
      </button>
      <nav aria-label="Main navigation">
        <section><h2>General</h2>${links
          .filter(visible)
          .map((item) =>
            navLink(item, item[0] === 'dashboard' ? dashboardViews.includes(current()) : item[0] === current())
          )
          .join('')}</section>
        <section><h2>Pages</h2>${group('Auth', 'shield-check', auth)}${group('Errors', 'bug', errors)}</section>
        <section><h2>Other</h2>${group('Settings', 'settings', Admin.sections)}${visible(help) ? navLink(help) : ''}</section>
      </nav>
      <section class="resource"><h2>Resources</h2><a href="https://strapcn.com/blocks/" target="_blank" rel="noopener" title="strapcn blocks">${icon('package')}<span>strapcn blocks</span>${icon('arrow-up-right', 14)}</a></section>
      <button type="button" data-action="profile" class="account" title="My account" aria-label="My account">${profile()}${icon('chevrons-up-down')}</button>
    </aside>`;
  }
  function topLinks() {
    return top
      .map((item) =>
        navLink(item, item[0] === 'dashboard' ? dashboardViews.includes(current()) : item[0] === current())
      )
      .join('');
  }
  function header() {
    const withTop = dashboardViews.includes(current()) || ['customers', 'products'].includes(current());
    return `<header class="topbar"><div class="bar-inner">
      ${iconButton('panel-left', 'Toggle Sidebar', 'sidebar', 'panel-button')}<span class="separator"></span>
      ${withTop ? `<nav aria-label="Dashboard navigation">${topLinks()}</nav>${iconButton('menu', 'Dashboard navigation', 'navigation', 'mobile-nav')}` : ''}
      <button type="button" class="search-btn" data-action="search" aria-label="Search">${icon('search')}Search<kbd>${icon('command', 12)} K</kbd></button>
      <div class="tools">${iconButton('sun', 'Toggle theme', 'theme-menu')}${iconButton('settings', 'Open theme settings', 'appearance')}
        <button type="button" class="profile" data-action="profile" aria-label="Open profile menu">${avatar(state.profile.name)}</button></div>
    </div></header>`;
  }
  function render() {
    const page = pages[current()] || pages['404'];
    popup.close();
    modal.close();
    document.title = page.title + ' | strapcn Admin';
    const content = `<main id="main" tabindex="-1">${page.render()}</main>`;
    $('#app').innerHTML = page.standalone
      ? content
      : `<div class="rail-wrap">${sidebar()}</div><div class="surface">${header()}${content}</div>`;
    Admin.apply();
    page.mount?.();
  }
  Admin.render = render;
  actions.close = () => modal.close();
  actions.sidebar = () => {
    if (!mobile.matches && state.preferences.layout !== 'full') {
      Admin.change({ layout: state.preferences.layout === 'default' ? 'compact' : 'default' });
    } else {
      dialog('Navigation', sidebar(), 'nav-sheet');
    }
  };
  actions.navigation = (trigger) => menu(trigger, 'Dashboard navigation', topLinks());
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
      `<div class="popup-profile">${profile()}</div><hr>
    ${navLink(Admin.sections[0])}${navLink(['settings/account', 'Account', 'user-round'])}${navLink(Admin.sections[3])}
    <hr><button data-choice="sign-out" class="danger">${icon('log-out')}Sign out</button>`,
      () => {
        editor(
          'Sign out',
          'Return to the demo sign-in screen? Your sample data stays in this browser.',
          '',
          'Sign out',
          () => {
            location.hash = 'sign-in';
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
          render();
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
              `<a id="result-${i}" tabindex="-1" role="option" href="#${id}">${icon(glyph || 'file-text')}${label}</a>`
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
    if (event.target.closest('a[href^="#"]')) {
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
  addEventListener('hashchange', () => {
    render();
    scrollTo(0, 0);
    $('#main').focus({ preventScroll: true });
  });
  render();
})();
