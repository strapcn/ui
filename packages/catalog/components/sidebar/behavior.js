const initialized = new WeakSet();

export function initializeSidebarRail(rail) {
  if (initialized.has(rail)) return;
  const controls = rail.getAttribute('aria-controls');
  if (!controls) return;
  const selector = `button[aria-controls="${CSS.escape(controls)}"]:not([data-strapcn-sidebar-rail])`;
  const toggle = rail.parentElement.querySelector(selector);
  if (!toggle) return;

  initialized.add(rail);
  const sync = () => rail.setAttribute('aria-expanded', toggle.getAttribute('aria-expanded') || 'false');
  rail.addEventListener('click', () => toggle.click());
  const observer = new MutationObserver(sync);
  observer.observe(toggle, { attributeFilter: ['aria-expanded'] });
  sync();
}
