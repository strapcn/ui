export function start(bootstrap, adapters, bindings, enhancements) {
  function init(root = document) {
    for (const [selector, mount] of bindings) {
      if (root.matches?.(selector)) mount(root);
      for (const element of root.querySelectorAll(selector)) mount(element);
    }
    for (const enhance of enhancements) enhance(root);
  }
  if (bootstrap.Tooltip) bootstrap.Tooltip.Default.offset = [0, 4];
  window.bootstrap = bootstrap;
  window.strapcn = { ...bootstrap, ...adapters, init };
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => init(), { once: true });
  } else {
    init();
  }
}
