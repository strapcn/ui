const root = document.querySelector('#breadcrumb-dropdown');
const menu = root.querySelector('[role="menu"]');
root.querySelector('[data-bs-toggle="menu"]').addEventListener('shown.bs.menu', () => {
  menu.focus({ preventScroll: true });
});
menu.addEventListener('keydown', (event) => {
  if (event.target !== menu || !['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
  event.preventDefault();
  const items = menu.querySelectorAll('[role="menuitem"]');
  items[event.key === 'ArrowUp' || event.key === 'End' ? items.length - 1 : 0]?.focus();
});
