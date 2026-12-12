document.addEventListener('click', (event) => {
  const action = event.target.closest('[data-demo-action],[data-special-action]');
  if (!action) return;
  const shell = action.closest('[data-workspace-block],[data-special-block]');
  const status = shell?.querySelector('[data-workspace-status],[data-special-status]');
  if (status)
    status.textContent =
      (action.dataset.demoAction ?? action.dataset.specialAction) + ' is available in a connected application.';
});
document.querySelector('[data-sidebar-newsletter]')?.addEventListener('submit', (event) => {
  event.preventDefault();
  event.currentTarget.querySelector('[data-newsletter-status]').textContent =
    'Demo only. No subscription was submitted.';
});

// Present the initially open example after the production runtime has mounted.
window.addEventListener(
  'DOMContentLoaded',
  () => {
    document.querySelector('[data-special-block][data-variant="10"] .special-popup-trigger')?.click();
    document.querySelector('[data-settings-open]')?.click();
  },
  { once: true }
);
