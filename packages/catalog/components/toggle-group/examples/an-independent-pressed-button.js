const pin = document.querySelector('#pin-action');
pin.addEventListener('toggled.bs.toggler', () => {
  const active = pin.hasAttribute('data-pinned');
  pin.setAttribute('aria-pressed', String(active));
  document.querySelector('#pin-status').textContent = active ? 'Pinned in this preview.' : 'Not pinned.';
});
