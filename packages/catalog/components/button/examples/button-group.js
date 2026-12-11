const root = document.querySelector('#button-group-example');
const trigger = root.querySelector('[data-bs-toggle="menu"]');
const menu = root.querySelector('.menu');
let keyboardOpen = false;
let interactionVersion = 0;
trigger.addEventListener('pointerdown', () => {
  keyboardOpen = false;
});
trigger.addEventListener('keydown', (event) => {
  if (['Enter', ' ', 'ArrowDown', 'ArrowUp'].includes(event.key)) keyboardOpen = true;
});
trigger.addEventListener('click', (event) => {
  keyboardOpen = event.detail === 0;
});
trigger.addEventListener('show.bs.menu', () => {
  // Bootstrap adds the open class and applies its own initial focus after the
  // show event. Do this immediately afterward, not after the transition: a
  // visitor may already have moved into a submenu by then.
  queueMicrotask(() => {
    if (!menu.classList.contains('show') || document.activeElement !== trigger) return;
    if (keyboardOpen) menu.querySelector('.menu-item').focus();
    else menu.focus();
  });
});
window.addEventListener(
  'pointerdown',
  () => {
    interactionVersion += 1;
  },
  { capture: true }
);
window.addEventListener(
  'keydown',
  (event) => {
    interactionVersion += 1;
    const submenuTrigger = event.target.closest?.('.submenu > .menu-item');
    if (!submenuTrigger || !root.contains(submenuTrigger)) return;
    const enterKey = getComputedStyle(root).direction === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
    if ([enterKey, 'Enter', ' '].includes(event.key) && !event.isComposing) {
      event.preventDefault();
      event.stopPropagation();
      // Open and focus in the same task so a rapid next arrow key cannot act
      // on the parent menu while Bootstrap waits for an animation frame.
      if (submenuTrigger.getAttribute('aria-expanded') !== 'true') submenuTrigger.click();
      submenuTrigger.nextElementSibling?.querySelector('[role="menuitemradio"]')?.focus();
    }
  },
  { capture: true }
);
root.addEventListener('keydown', (event) => {
  if (event.key !== 'Tab' || !event.target.closest('.menu')) return;
  trigger.focus({ preventScroll: true });
  StrapCN.Menu.getInstance(trigger)?.hide();
});
root.addEventListener('pointerover', (event) => {
  const item = event.target.closest('.menu-item');
  if (item && event.pointerType !== 'touch' && !item.contains(event.relatedTarget)) item.focus({ preventScroll: true });
});
root.addEventListener(
  'click',
  (event) => {
    const trigger = event.target.closest('.submenu > .menu-item');
    if (event.pointerType === 'mouse' && trigger?.getAttribute('aria-expanded') === 'true') {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    const item = event.target.closest('[role="menuitemradio"]');
    if (!item) return;
    item.parentElement.querySelectorAll('[role="menuitemradio"]').forEach((option) => {
      option.setAttribute('aria-checked', String(option === item));
    });
  },
  { capture: true }
);
root.addEventListener('click', (event) => {
  if (event.target.closest('[role="menuitemradio"]')) {
    event.stopPropagation();
    return;
  }
  const item = event.target.closest('.menu-item');
  if (!item || !menu.contains(item)) return;
  const restoreVersion = interactionVersion;
  // The data API closes the menu at the document listener. Restore focus on
  // the next task only if another interaction has not selected a new target.
  setTimeout(() => {
    // Hiding a menu immediately can move focus to the body before this runs.
    const focus = document.activeElement;
    if (
      restoreVersion === interactionVersion &&
      !menu.classList.contains('show') &&
      (focus === item || focus === document.body)
    ) {
      trigger.focus({ preventScroll: true });
    }
  });
});
