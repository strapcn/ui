import Menu from 'bootstrap/js/dist/menu.js';

const initialized = new WeakSet();
const triggerSelector = 'button.nav-link[data-bs-toggle="menu"]';
const hoverDelay = 150;

export function initializeNavigationMenu(nav) {
  const list = nav.querySelector('.navbar-nav');
  if (!list || initialized.has(list)) return;
  initialized.add(list);
  let timer;

  const links = () =>
    [...list.querySelectorAll(':scope > .nav-link')].filter(
      (link) => !link.matches(':disabled, [aria-disabled="true"]') && link.checkVisibility()
    );
  const openTrigger = () => list.querySelector(triggerSelector + '[aria-expanded="true"]');
  const close = (trigger) => Menu.getInstance(trigger)?.hide();
  const onEscape = (event) => {
    if (event.key !== 'Escape' || event.defaultPrevented) return;
    const trigger = openTrigger();
    if (!trigger || list.contains(event.target)) return;
    event.preventDefault();
    window.clearTimeout(timer);
    close(trigger);
    trigger.focus({ preventScroll: true });
  };
  list.addEventListener('show.bs.menu', () => document.addEventListener('keydown', onEscape));
  list.addEventListener('hide.bs.menu', () => document.removeEventListener('keydown', onEscape));
  const show = (trigger) => {
    const current = openTrigger();
    if (current && current !== trigger) close(current);
    Menu.getOrCreateInstance(trigger).show();
  };

  list.addEventListener('pointerover', (event) => {
    if (event.pointerType !== 'mouse') return;
    const trigger = event.target.closest(triggerSelector);
    const menu = event.target.closest('.menu');
    const related = event.relatedTarget;
    if ((trigger || menu)?.contains(related)) return;
    window.clearTimeout(timer);
    if (menu) return;
    timer = window.setTimeout(() => {
      if (!nav.isConnected) return;
      if (!trigger) {
        const current = openTrigger();
        if (current && !current.nextElementSibling.contains(document.activeElement)) close(current);
        return;
      }
      const focused = document.activeElement;
      show(trigger);
      if (focused !== trigger && document.activeElement === trigger) {
        if (focused === document.body) trigger.blur();
        else focused?.focus({ preventScroll: true });
      }
    }, hoverDelay);
  });

  list.addEventListener('pointerleave', (event) => {
    if (event.pointerType !== 'mouse') return;
    window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      const current = openTrigger();
      if (current && !current.nextElementSibling.contains(document.activeElement)) close(current);
    }, hoverDelay);
  });

  list.addEventListener('keydown', (event) => {
    window.clearTimeout(timer);
    const current = event.target.closest('.nav-link');
    if (!current || current.parentElement !== list || event.altKey || event.ctrlKey || event.metaKey) return;
    const nextKey = getComputedStyle(list).direction === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
    const previousKey = nextKey === 'ArrowLeft' ? 'ArrowRight' : 'ArrowLeft';
    if (![nextKey, previousKey, 'Home', 'End'].includes(event.key)) return;
    const items = links();
    const index = items.indexOf(current);
    if (index < 0 || items.length < 2) return;
    const step = event.key === nextKey ? 1 : -1;
    const next =
      event.key === 'Home'
        ? items[0]
        : event.key === 'End'
          ? items.at(-1)
          : items[(index + step + items.length) % items.length];
    event.preventDefault();
    const opened = openTrigger();
    if (opened && opened !== next) {
      if (next.matches(triggerSelector)) show(next);
      else close(opened);
    }
    next.focus({ preventScroll: true });
  });

  list.addEventListener('click', (event) => {
    window.clearTimeout(timer);
    const trigger = event.target.closest(triggerSelector);
    if (trigger && !event.detail && trigger === openTrigger()) {
      trigger.nextElementSibling.querySelector('.menu-item:not(:disabled, .disabled, [aria-disabled="true"])')?.focus();
    }
  });
}
