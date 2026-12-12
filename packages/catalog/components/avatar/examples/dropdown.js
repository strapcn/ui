const root = document.querySelector('#avatar-dropdown');
const menu = root.querySelector('.menu');
const trigger = root.querySelector('[data-bs-toggle="menu"]');
let keyboardOpen = false;
trigger.addEventListener('pointerdown', () => {
  keyboardOpen = false;
});
trigger.addEventListener('keydown', (event) => {
  if (['Enter', ' ', 'ArrowDown', 'ArrowUp'].includes(event.key)) keyboardOpen = true;
});
trigger.addEventListener('click', (event) => {
  if (event.detail === 0) keyboardOpen = true;
});
trigger.addEventListener('show.bs.menu', () => {
  queueMicrotask(() => {
    if (!menu.classList.contains('show') || document.activeElement !== trigger) return;
    if (keyboardOpen) menu.querySelector('.menu-item').focus();
    else menu.focus();
  });
});
trigger.addEventListener('hide.bs.menu', (event) => {
  const item = event.clickEvent?.target.closest('.menu-item');
  if (item && menu.contains(item) && document.activeElement === item) trigger.focus({ preventScroll: true });
});
menu.addEventListener('keydown', (event) => {
  if (event.key === 'Tab') {
    trigger.focus({ preventScroll: true });
    strapcn.Menu.getInstance(trigger)?.hide();
    return;
  }
  if (event.target !== menu || !['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
  event.preventDefault();
  const items = menu.querySelectorAll('.menu-item');
  items[event.key === 'ArrowUp' || event.key === 'End' ? items.length - 1 : 0]?.focus();
});
menu.addEventListener('pointerover', (event) => {
  const item = event.target.closest('.menu-item');
  if (item && event.pointerType !== 'touch' && !item.contains(event.relatedTarget)) item.focus({ preventScroll: true });
});
