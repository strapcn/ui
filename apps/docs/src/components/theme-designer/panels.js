// The iframe stays mounted while either panel is hidden. In compact layouts only
// one editor is open at a time, leaving the full viewport available on demand.
export function editingPanels(root) {
  const desktop = matchMedia('(min-width: 60rem)');
  const toggles = [...root.querySelectorAll('[data-panel-toggle]')];
  const expand = root.querySelector('[data-expand]');
  const panels = toggles.map((button) => document.getElementById(button.getAttribute('aria-controls')));
  const all = toggles.map((button) => button.dataset.panelToggle);
  let visible = desktop.matches ? all : [];
  let previous = all;

  function show(next) {
    visible = next;
    for (const [index, button] of toggles.entries()) {
      const open = visible.includes(button.dataset.panelToggle);
      panels[index].hidden = !open;
      button.setAttribute('aria-expanded', String(open));
      button.title = (open ? 'Hide ' : 'Show ') + button.getAttribute('aria-label').toLowerCase();
    }
    expand.setAttribute('aria-pressed', String(!visible.length));
    expand.title = visible.length ? 'Expand preview' : 'Show editing panels';
    if (desktop.matches && visible.length) previous = visible;
  }

  function open(name) {
    if (visible.includes(name)) return;
    show(desktop.matches ? [...visible, name] : [name]);
  }

  for (const button of toggles) {
    button.addEventListener('click', () => {
      const name = button.dataset.panelToggle;
      if (visible.includes(name)) show(visible.filter((item) => item !== name));
      else open(name);
      button.focus({ preventScroll: true });
    });
  }
  expand.addEventListener('click', () => {
    show(visible.length ? [] : previous);
    expand.focus({ preventScroll: true });
  });
  root.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || event.isComposing || event.defaultPrevented || root.querySelector('dialog[open]'))
      return;
    if (desktop.matches && !visible.length) {
      show(previous);
      expand.focus();
    } else if (!desktop.matches && visible.length) {
      const active = toggles.find((button) => button.dataset.panelToggle === visible[0]);
      show([]);
      active.focus();
    }
  });
  desktop.addEventListener('change', () => show(desktop.matches ? previous : []));
  show(visible);
  return {
    inspect: () => open('inspector'),
    preview: () => {
      if (!desktop.matches) show([]);
    }
  };
}
