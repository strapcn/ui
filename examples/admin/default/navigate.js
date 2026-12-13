import { commands } from './navigation.mjs';

// Keep the live workspace, including open groups and scroll position, while replacing page content.
// Auth and error pages temporarily take its place. They can also be the first page opened.
function workspace(admin) {
  const { $, $$ } = admin;
  let rail = $('.rail-wrap');
  let surface = $('.surface');
  let railTop = 0;

  return (page) => {
    const main = page.getElementById('main');
    const incoming = $('.topbar', page);
    const previous = $('#main');
    const tabsLeft = $('.settings-body nav')?.scrollLeft;
    if (rail?.isConnected) railTop = $('nav', rail).scrollTop;
    previous.remove();
    if (!incoming) {
      rail?.remove();
      surface?.remove();
      $('.skip').after(main);
      return;
    }

    const active = new Set(
      $$('.rail a[aria-current], .topbar a[aria-current]', page).map((a) => a.getAttribute('href'))
    );
    rail ??= $('.rail-wrap', page);
    surface ??= $('.surface', page);
    const attach = !rail.isConnected || rail.ownerDocument !== document;
    if (attach) $('.skip').after(rail, surface);
    $('.topbar', surface).toggleAttribute('data-dashboard', incoming.hasAttribute('data-dashboard'));
    for (const link of $$('.rail-wrap a, .topbar a')) {
      if (active.has(link.getAttribute('href'))) {
        link.setAttribute('aria-current', 'page');
        const group = link.closest('details');
        if (group) group.open = true;
      } else link.removeAttribute('aria-current');
    }
    surface.append(main);
    if (attach) {
      admin.apply();
      admin.syncWorkspace();
    }
    $('nav', rail).scrollTop = railTop;
    const tabs = $('.settings-body nav');
    if (tabs && tabsLeft) tabs.scrollLeft = tabsLeft;
  };
}

export function setupNavigation(admin, mount) {
  let leave = mount();
  addEventListener('pagehide', () => leave?.());
  admin.navigate = (id) => location.assign(admin.url(id));
  // Local files cannot fetch sibling HTML or push a different file URL into history.
  if (!['http:', 'https:'].includes(location.protocol) || !window.fetch) return;

  const show = workspace(admin);
  const initial = location.href;
  const first = admin.route;
  const address = (id) => new URL(admin.url(id), initial).href;
  const pages = new Map(commands.map(([id]) => [address(id), id]));
  // Only cache the original HTML of the 26 static pages. Never cache form values or edited DOM.
  const cache = new Map();
  function load(href) {
    if (!cache.has(href)) {
      const request = fetch(href, { mode: 'same-origin' })
        .then((response) => {
          if (response.ok && !response.redirected && response.headers.get('content-type')?.includes('text/html'))
            return response.text();
        })
        .catch(() => null);
      cache.set(href, request);
    }
    return cache.get(href);
  }

  history.scrollRestoration = 'manual';
  const scroll = new Map();
  let entry = history.state?.adminEntry ?? 0;
  let nextEntry = Date.now();
  let visit = 0;
  async function navigate(id, back = false) {
    const ticket = ++visit;
    const href = address(id);
    if (!back && href === location.href && admin.route === id) {
      scrollTo({ top: 0, behavior: 'instant' });
      return;
    }
    const html = await load(href);
    // A newer click or history traversal always wins, even when the first request finishes last.
    if (ticket !== visit) return;
    const page = html && new DOMParser().parseFromString(html, 'text/html');
    if (!page || page.body.dataset.page !== id || !page.querySelector('main#main')) {
      if (back) location.reload();
      else location.assign(href);
      return;
    }
    scroll.set(entry, scrollY);
    if (!back) history.pushState({ adminEntry: ++nextEntry }, '', href);
    entry = history.state?.adminEntry ?? 0;
    leave?.();
    admin.modal.close();
    admin.popup.close();
    admin.$('#feedback').textContent = '';
    document.title = page.title;
    document.body.dataset.page = admin.route = id;
    show(page);
    leave = mount();
    admin.$('#main').focus({ preventScroll: true });
    scrollTo({ top: scroll.get(entry) ?? 0, behavior: 'instant' });
    window.frameElement?.dispatchEvent(new Event('template-navigate'));
  }
  admin.navigate = navigate;

  function destination(event) {
    const link = event.target.closest('a[href]');
    if (!link || link.target || link.hasAttribute('download')) return;
    return pages.get(link.href);
  }
  function warm(event) {
    const id = destination(event);
    if (id && id !== admin.route) load(address(id));
  }
  if (!navigator.connection?.saveData) {
    document.addEventListener('pointerover', warm);
    document.addEventListener('focusin', warm);
  }
  document.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return;
    const id = destination(event);
    if (!id) return;
    event.preventDefault();
    navigate(id);
  });
  addEventListener('popstate', () => {
    // A static server may serve index.html at the folder URL. Return to that exact entry.
    const id = location.href === initial ? first : pages.get(location.href);
    if (id) navigate(id, true);
  });
}
