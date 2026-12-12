const root = document.querySelector('#button-group-follow');
root.addEventListener('pointerover', (event) => {
  const item = event.target.closest('.menu-item');
  if (item && event.pointerType !== 'touch' && !item.contains(event.relatedTarget)) item.focus({ preventScroll: true });
});
