const root = document.querySelector('#button-group-follow');
root.querySelector('[data-bs-toggle="menu"]').addEventListener('shown.bs.menu', () => {
  root.querySelector('.menu > .menu-item').focus();
});
root.addEventListener('pointerover', (event) => {
  const item = event.target.closest('.menu-item');
  if (item && event.pointerType !== 'touch' && !item.contains(event.relatedTarget)) item.focus({ preventScroll: true });
});
