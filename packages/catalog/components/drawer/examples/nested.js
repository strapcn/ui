const compact = window.matchMedia('(max-width: 767.98px)');
function placeDrawers() {
  for (const drawer of document.querySelectorAll('.nested-drawers > .drawer')) {
    drawer.classList.toggle('drawer-bottom', compact.matches);
    drawer.classList.toggle('drawer-end', !compact.matches);
  }
}
placeDrawers();
compact.addEventListener('change', placeDrawers);

for (const trigger of document.querySelectorAll('.nested-drawers .drawer [aria-controls]')) {
  const panel = document.getElementById(trigger.getAttribute('aria-controls'));
  trigger.addEventListener('click', () => {
    strapcn.Drawer.getOrCreateInstance(panel).show(trigger);
  });
}
