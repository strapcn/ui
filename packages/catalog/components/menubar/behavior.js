import Menu from 'bootstrap/js/dist/menu.js';
import { configureMenuRoles } from '../menu/behavior.js';

const initialized = new WeakSet();
const defaultOffset = Menu.Default.offset;

// Bootstrap initializes menus before the menubar. Apply the rail inset and gap as a placement default.
Menu.Default.offset = (_, trigger) =>
  trigger.matches('[data-strapcn-menubar] > .btn-group > [data-bs-toggle="menu"]:has(+ .menu)')
    ? [-4, 8]
    : defaultOffset;

export function initializeMenubar(root) {
  if (initialized.has(root)) return;
  const entries = [...root.querySelectorAll(':scope > .btn-group > [data-bs-toggle="menu"]')]
    .filter((trigger) => trigger.nextElementSibling?.matches('.menu'))
    .map((trigger) => ({ trigger, menu: trigger.nextElementSibling }));
  if (!entries.length) return;
  initialized.add(root);
  root.setAttribute('role', 'menubar');
  const setTabStop = (selected) => {
    for (const entry of entries) entry.trigger.tabIndex = entry === selected ? 0 : -1;
  };
  const isOpen = ({ trigger }) => trigger.getAttribute('aria-expanded') === 'true';

  for (const entry of entries) {
    const { trigger, menu } = entry;
    trigger.parentElement.setAttribute('role', 'none');
    trigger.setAttribute('role', 'menuitem');
    configureMenuRoles(trigger, menu);

    trigger.addEventListener('focus', () => setTabStop(entry));
    trigger.addEventListener('pointerenter', (event) => {
      if (event.pointerType === 'touch' || trigger.matches(':disabled, [aria-disabled="true"]')) return;
      const current = entries.find(isOpen);
      if (!current || current === entry) return;
      Menu.getInstance(current.trigger)?.hide();
      if (isOpen(current)) return;
      trigger.focus({ preventScroll: true });
      Menu.getOrCreateInstance(trigger).show();
    });
    trigger.addEventListener('hide.bs.menu', (event) => {
      const item = event.clickEvent?.target.closest('.menu-item');
      if (item && menu.contains(item) && menu.contains(document.activeElement)) {
        queueMicrotask(() => {
          if (!isOpen(entry)) trigger.focus({ preventScroll: true });
        });
      }
    });
  }
  setTabStop(entries.find(({ trigger }) => !trigger.disabled));

  root.addEventListener('keydown', (event) => {
    if (event.defaultPrevented || event.target.closest('input, select, textarea, [contenteditable="true"]')) return;
    const current = entries.find(({ trigger, menu }) => trigger === event.target || menu.contains(event.target));
    if (!current) return;
    const onTrigger = current.trigger === event.target;
    if (event.key === 'Tab' && isOpen(current)) {
      current.trigger.focus({ preventScroll: true });
      Menu.getInstance(current.trigger)?.hide();
      return;
    }

    const left = event.key === 'ArrowLeft';
    const right = event.key === 'ArrowRight';
    if (
      (!left && !right && !(onTrigger && ['Home', 'End'].includes(event.key))) ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey
    )
      return;
    if (!onTrigger && event.target.closest('.menu') !== current.menu) return;
    const available = entries.filter(({ trigger }) => !trigger.matches(':disabled, [aria-disabled="true"]'));
    if (available.length < 2) return;
    const direction = getComputedStyle(root).direction;
    const step = right === (direction === 'ltr') ? 1 : -1;
    const index = available.indexOf(current);
    const next =
      event.key === 'Home'
        ? available[0]
        : event.key === 'End'
          ? available.at(-1)
          : available[(index + step + available.length) % available.length];
    event.preventDefault();
    if (next === current) return;
    const wasOpen = isOpen(current);
    if (wasOpen) Menu.getInstance(current.trigger)?.hide();
    next.trigger.focus({ preventScroll: true });
    if (wasOpen) {
      Menu.getOrCreateInstance(next.trigger).show();
      if (!onTrigger && isOpen(next)) {
        next.menu.querySelector('.menu-item:not(:disabled, .disabled, [aria-disabled="true"])')?.focus();
      }
    }
  });
}
