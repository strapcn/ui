// A template keeps external requests inert until we know whether this page was opened from disk.
(() => {
  const assets = document.currentScript.previousElementSibling;
  const online = location.protocol !== 'file:' && navigator.onLine;
  function source(node, key, online) {
    if (!online && node.dataset.local) {
      node.removeAttribute('crossorigin');
      node.removeAttribute('integrity');
      node[key] = node.dataset.local;
    }
  }
  for (const link of assets.content.querySelectorAll('link')) {
    const style = link.cloneNode();
    source(style, 'href', online);
    if (online) style.addEventListener('error', () => source(style, 'href', false), { once: true });
    assets.before(style);
  }
  function load(script, remote) {
    const tag = document.createElement('script');
    if (remote && script.integrity) {
      tag.integrity = script.integrity;
      tag.crossOrigin = 'anonymous';
    }
    tag.src = remote || !script.dataset.local ? script.getAttribute('src') : script.dataset.local;
    return new Promise((resolve, reject) => {
      tag.onload = resolve;
      tag.onerror = () => {
        tag.remove();
        if (remote && script.dataset.local) resolve(load(script, false));
        else reject(new Error('Could not load ' + tag.src));
      };
      assets.before(tag);
    });
  }
  document.addEventListener(
    'DOMContentLoaded',
    async () => {
      // The template's own scripts can depend on strapcn and on each other.
      for (const script of assets.content.querySelectorAll('script')) await load(script, online);
      assets.remove();
    },
    { once: true }
  );
})();
