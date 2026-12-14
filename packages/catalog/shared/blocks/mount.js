// The legacy block script and Full may both be present on an existing page.
export function bindBlocks(root, selector, mount) {
  const key = Symbol.for('strapcn.block.' + selector);
  const elements = [...(root.matches?.(selector) ? [root] : []), ...root.querySelectorAll(selector)];
  for (const element of elements) {
    if (element[key]) continue;
    mount(element);
    element[key] = true;
  }
}

export function ownsShortcut(shell, event) {
  if (!shell.isConnected) return false;
  const selector = '[data-sidebar-block],[data-workspace-block],[data-special-block]';
  const owner = event.target.closest?.(selector) ?? document.querySelector(selector);
  return owner === shell;
}

export function sameDocument(link) {
  return link.origin === window.location.origin && link.pathname === window.location.pathname;
}

// Sample sidebar links keep their selection in history without a navigation target.
// An application that supplies a real href keeps its own URL and query string.
export function sidebarUrl(link) {
  const url = new URL(link.href);
  if (link.getAttribute('href') === '#' && link.dataset.sidebarQuery) {
    url.search = link.dataset.sidebarQuery;
    url.hash = '';
  }
  return url;
}
