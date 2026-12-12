import Menu from 'bootstrap/js/dist/menu.js';
import { getUID } from 'bootstrap/js/dist/util/index.js';

const initialized = new WeakSet();
const configuredMenus = new WeakSet();
const configuredDocuments = new WeakSet();
const itemSelector = ':scope > .menu-item, :scope > .submenu > .menu-item, :scope > .menu-back > .menu-item';

// Bootstrap reads the document direction. An embedded menu can override it.
// Handle the horizontal keys before the delegated document handler does.
function navigateSubmenu(event) {
  const { target, key } = event;
  if (event.defaultPrevented || event.isComposing || event.altKey || event.metaKey || event.ctrlKey) return;
  if (!target.matches?.('.menu-item') || !target.closest('.submenu')) return;
  const menu = target.closest('.menu');
  if (!configuredMenus.has(menu)) return;
  const rtl = getComputedStyle(menu).direction === 'rtl';
  const trigger = target.matches('.submenu > .menu-item');
  const open = trigger && target.getAttribute('aria-expanded') === 'true';
  const enter = trigger && [rtl ? 'ArrowLeft' : 'ArrowRight', 'Enter', ' '].includes(key);
  const back = key === (rtl ? 'ArrowRight' : 'ArrowLeft');
  if (!enter && !back && !(open && key === 'Escape')) return;
  const parent = open ? target : menu.closest('.submenu')?.querySelector(':scope > .menu-item');
  // A top-level "back" arrow may still belong to the surrounding menubar.
  if (back && !parent && rtl === (menu.ownerDocument.documentElement.dir === 'rtl')) return;
  event.preventDefault();
  event.stopPropagation();
  if (enter) {
    if (!open) target.click();
    const child = target.nextElementSibling;
    if (child?.matches('.menu.show')) getAvailableItems(child)[0]?.focus({ preventScroll: true });
  } else {
    parent?.click();
    parent?.focus({ preventScroll: true });
  }
}

export function configureMenuRoles(trigger, menu) {
  if (!trigger.id) trigger.id = getUID('menu-trigger-');
  if (!menu.id) menu.id = getUID('action-menu-');
  if (!trigger.hasAttribute('aria-expanded')) trigger.setAttribute('aria-expanded', 'false');
  trigger.setAttribute('aria-haspopup', 'menu');
  trigger.setAttribute('aria-controls', menu.id);
  menu.setAttribute('role', 'menu');
  if (!menu.hasAttribute('aria-label') && !menu.hasAttribute('aria-labelledby')) {
    menu.setAttribute('aria-labelledby', trigger.id);
  }

  for (const item of menu.querySelectorAll(itemSelector)) {
    const role = item.hasAttribute('data-check-item')
      ? 'menuitemcheckbox'
      : item.hasAttribute('data-radio-item')
        ? 'menuitemradio'
        : 'menuitem';
    if (!item.hasAttribute('role')) item.setAttribute('role', role);
    item.tabIndex = -1;
  }
  for (const divider of menu.querySelectorAll(':scope > .menu-divider')) divider.setAttribute('role', 'separator');
  for (const wrapper of menu.querySelectorAll(':scope > .submenu')) {
    const button = wrapper.querySelector(':scope > .menu-item');
    const submenu = wrapper.querySelector(':scope > .menu');
    if (!button || !submenu) continue;
    wrapper.setAttribute('role', 'none');
    configureMenuRoles(button, submenu);
  }
  if (configuredMenus.has(menu)) return;
  configuredMenus.add(menu);
  if (!configuredDocuments.has(menu.ownerDocument)) {
    configuredDocuments.add(menu.ownerDocument);
    menu.ownerDocument.defaultView.addEventListener('keydown', navigateSubmenu, true);
  }
  menu.addEventListener('focusin', (event) => {
    const back = event.target.closest('.menu-back > .menu-item');
    if (back?.closest('.menu') === menu) {
      back.parentElement.setAttribute('role', 'none');
      back.setAttribute('role', 'menuitem');
      back.tabIndex = -1;
    }
  });
  menu.addEventListener('keydown', (event) => {
    if (
      event.target.closest('.menu') !== menu ||
      event.defaultPrevented ||
      event.key.length !== 1 ||
      event.key.trim() === '' ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey
    )
      return;
    const items = getAvailableItems(menu);
    const index = items.indexOf(event.target) + 1;
    const key = event.key.toLocaleLowerCase();
    const next = [...items.slice(index), ...items.slice(0, index)].find((item) =>
      (item.getAttribute('aria-label') || item.textContent).trim().toLocaleLowerCase().startsWith(key)
    );
    if (!next) return;
    event.preventDefault();
    next.focus({ preventScroll: true });
  });
}

function getAvailableItems(menu) {
  return [...menu.querySelectorAll(itemSelector)].filter(
    (item) => item.checkVisibility() && !item.matches(':disabled, .disabled, [aria-disabled="true"]')
  );
}

export function initializeMenuKeyboardFocus(trigger) {
  if (initialized.has(trigger)) return;
  const menu = trigger.nextElementSibling;
  if (!menu?.matches('.menu')) return;
  initialized.add(trigger);

  const isOpen = () => trigger.getAttribute('aria-expanded') === 'true';
  trigger.addEventListener('click', (event) => {
    if (event.detail === 0 && isOpen()) getAvailableItems(menu)[0]?.focus({ preventScroll: true });
  });

  if (
    trigger.hasAttribute('data-strapcn-menu') ||
    trigger.closest('[data-sidebar-block], [data-workspace-block], [data-special-block]')
  ) {
    configureMenuRoles(trigger, menu);
  }
  if (!trigger.hasAttribute('data-strapcn-menu')) return;
  const onTab = (event) => {
    if (event.key !== 'Tab' || !isOpen()) return;
    trigger.focus({ preventScroll: true });
    Menu.getInstance(trigger)?.hide();
  };
  trigger.addEventListener('keydown', onTab);
  menu.addEventListener('keydown', onTab);
  trigger.addEventListener('hide.bs.menu', (event) => {
    const target = event.clickEvent?.target;
    if (!target || !menu.contains(target) || !menu.contains(document.activeElement)) return;
    queueMicrotask(() => {
      if (!isOpen()) trigger.focus({ preventScroll: true });
    });
  });
}
