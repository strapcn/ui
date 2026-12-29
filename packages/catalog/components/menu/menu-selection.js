const initialized = new WeakSet();
export function initializeMenuSelection(root) {
  const menus = [...(root.matches?.('.menu') ? [root] : []), ...root.querySelectorAll('.menu')];
  for (const menu of menus) {
    if (initialized.has(menu)) continue;
    initialized.add(menu);
    menu.addEventListener('click', (event) => {
      const item = event.target.closest?.('[data-check-item],[data-radio-item]');
      if (!item || item.closest('.menu') !== menu || item.disabled || item.getAttribute('aria-disabled') === 'true')
        return;
      const set = (option, value) => {
        option.setAttribute('aria-checked', String(value));
        option.classList.toggle('selected', value);
      };
      if (item.hasAttribute('data-radio-item')) {
        for (const other of menu.querySelectorAll('[data-radio-item]'))
          if (other.closest('.menu') === menu && other.dataset.radioGroup === item.dataset.radioGroup)
            set(other, other === item);
      } else {
        set(item, item.getAttribute('aria-checked') !== 'true');
      }
    });
  }
}
