import { tabs, links, topLinks, auth, errorLinks, sections, help, commands } from './navigation.mjs';
import { demoState, ui } from './shared.mjs';
import { renderDashboard } from './dashboard.js';
import { renderTable } from './tables.js';
import { renderWorkspace } from './workspace.js';
import { renderSettings } from './settings.js';

// One document per page. Only the hosted demo uses directory paths.
export function renderSite(path, { icons, base = '', title = (name) => name + ' | strapcn Admin' }) {
  const route = path || 'dashboard';
  const root = base || './';
  const admin = { ...ui(icons, base), route, state: demoState(), root };
  const { state, icon, iconButton, avatar, html, navLink, profile, url } = admin;
  const page = renderDashboard(admin) || renderTable(admin) || renderSettings(admin) || renderWorkspace(admin);
  const link = (item) =>
    navLink(item, item[0] === 'dashboard' ? Object.hasOwn(tabs, route) : item[0] === route, state.unread.length);

  function group(label, glyph, items) {
    const open = items.some(([id]) => id === route);
    return `<details ${open ? 'open' : ''}><summary data-group="${label}" title="${label}">${icon(glyph)}<span>${label}</span>${icon('chevron-right')}</summary>
      <div>${items.map(link).join('')}</div></details>`;
  }
  function sidebar() {
    return `<aside class="rail" aria-label="Workspace">
      <button type="button" data-action="team" class="team" aria-label="Switch workspace" title="Switch workspace">
        <img src="${root}assets/strapcn.svg" alt="" width="32" height="32">
        <span class="identity"><strong>${html(state.team)}</strong><span>Bootstrap 6 + strapcn</span></span>${icon('chevrons-up-down')}
      </button>
      <nav aria-label="Main navigation">
        <section><h2>General</h2>${links.map(link).join('')}</section>
        <section><h2>Pages</h2>${group('Auth', 'shield-check', auth)}${group('Errors', 'bug', errorLinks)}</section>
        <section><h2>Other</h2>${group('Settings', 'settings', sections)}${link(help)}</section>
      </nav>
      <section class="resource"><h2>Resources</h2><a href="https://strapcn.com/blocks/" target="_blank" rel="noopener" title="strapcn blocks">${icon('package')}<span>strapcn blocks</span>${icon('arrow-up-right', 14)}</a></section>
      <button type="button" data-action="profile" class="account" title="My account" aria-label="My account">${profile(state)}${icon('chevrons-up-down')}</button>
    </aside>`;
  }
  function header() {
    const withTop = Object.hasOwn(tabs, route) || ['customers', 'products'].includes(route);
    return `<header class="topbar" ${withTop ? 'data-dashboard' : ''}><div class="bar-inner">
      <noscript><details class="page-menu"><summary>Pages</summary><div>${commands
        .map(
          ([id, label]) =>
            `<a href="${url(id)}">${id === 'settings/notifications' ? 'Notification preferences' : label}</a>`
        )
        .join('')}</div></details></noscript>
      ${iconButton('panel-left', 'Toggle Sidebar', 'sidebar', 'panel-button')}<span class="separator"></span>
      <nav aria-label="Dashboard navigation">${topLinks.map(link).join('')}</nav>${iconButton('menu', 'Dashboard navigation', 'navigation', 'mobile-nav')}
      <button type="button" class="search-btn" data-action="search" aria-label="Search">${icon('search')}Search<kbd>${icon('command', 12)} K</kbd></button>
      <div class="tools"><button type="button" class="icon-btn" data-action="theme-menu" aria-label="Toggle theme" title="Toggle theme">${icon('sun', 18)}${icon('moon', 18)}</button>${iconButton('settings', 'Open theme settings', 'appearance')}
        <button type="button" class="profile" data-action="profile" aria-label="Open profile menu">${avatar(state.profile.name)}</button></div>
    </div></header>`;
  }

  const content = `<main id="main" tabindex="-1">${page.content}</main>`;
  // A file:// click loads a new document. Restore the rail as soon as its markup is parsed.
  const restoreRail = base
    ? ''
    : `<script>
    if (location.protocol === 'file:') {
      const nav = document.querySelector('.rail > nav');
      addEventListener('pagehide', () => {
        const groups = [...nav.querySelectorAll('details[open] summary')].map(item => item.dataset.group);
        try {
          sessionStorage.setItem('strapcn-admin-rail', JSON.stringify({ groups, top: nav.scrollTop }));
        } catch {}
      });
      try {
        const saved = JSON.parse(sessionStorage.getItem('strapcn-admin-rail'));
        if (saved) {
          for (const item of nav.querySelectorAll('summary')) {
            if (saved.groups.includes(item.dataset.group)) item.parentElement.open = true;
          }
          nav.scrollTop = saved.top;
        }
      } catch {}
    }
  </script>`;
  const body = page.standalone
    ? content
    : `<div class="rail-wrap">${sidebar()}</div>${restoreRail}<div class="surface">${header()}${content}</div>`;
  // Resolve legacy bookmarks before the dashboard starts loading fonts and scripts.
  const bookmarks = path
    ? ''
    : `<script>
    (() => {
      const pages = ${JSON.stringify(Object.fromEntries(commands.map(([id]) => [id, url(id)])))};
      function redirectBookmark() {
        const id = location.hash.slice(1);
        if (Object.hasOwn(pages, id)) location.replace(pages[id] + location.search);
      }
      addEventListener('hashchange', redirectBookmark);
      redirectBookmark();
    })();
  </script>`;
  return `<!doctype html>
<html lang="en" dir="ltr" data-font="Inter" data-layout="default" data-sidebar="inset">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="description" content="A responsive, standalone Bootstrap 6 admin template built with strapcn." />
    <title>${html(title(page.title))}</title>
    ${bookmarks}
    <link rel="icon" href="${root}assets/strapcn.svg" />
    ${base ? `<link rel="preload" href="${root}assets/inter.woff2" as="font" type="font/woff2" crossorigin />` : ''}
    <link rel="stylesheet" href="${root}assets/strapcn.min.css" id="ltr" />
    <link rel="stylesheet" href="${root}assets/strapcn.rtl.min.css" id="rtl" disabled />
    <script>
      // Restore the layout before the browser can paint the first page, even on disk.
      (() => {
        const root = document.documentElement;
        const designer = window.frameElement?.matches('[data-theme-frame]');
        let saved;
        try {
          saved = JSON.parse(designer ? window.frameElement.adminDraft : localStorage.getItem('strapcn-admin-v1'));
        } catch {}
        const prefs = saved?.preferences || {};
        const theme = prefs.theme || (designer ? 'light' : 'system');
        root.dataset.bsTheme = theme === 'system' ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : theme;
        if (saved?.font) root.dataset.font = saved.font;
        if (prefs.layout) root.dataset.layout = prefs.layout;
        if (prefs.sidebar) root.dataset.sidebar = prefs.sidebar;
        if (prefs.direction === 'rtl') {
          root.dir = 'rtl';
          document.getElementById('ltr').disabled = true;
          document.getElementById('rtl').disabled = false;
        }
      })();
    </script>
    <link rel="stylesheet" href="${root}admin.css" />
    <script defer src="${root}assets/strapcn.min.js"></script>
    <script defer src="${root}assets/icons.js"></script>
    <script defer src="${root}app.js"></script>
  </head>
  <body class="strapcn" data-page="${route}" data-base="${base}">
    <a class="skip" href="#main">Skip to main content</a>
    ${body}
    <dialog id="popup"></dialog>
    <dialog id="modal" aria-labelledby="modal-title"></dialog>
    <div id="feedback" role="status"></div>
  </body>
</html>
`;
}
