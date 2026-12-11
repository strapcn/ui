import { bindBlocks } from '../../shared/blocks/mount.js';
export default function init(root = document) {
  const desktop = window.matchMedia('(min-width: 600px)');
  bindBlocks(root, '[data-app-sidebar]', (shell) => {
    const sidebar = shell.querySelector('.app-sidebar');
    let panel = shell.querySelector('.app-sidebar-dialog');
    const toggle = shell.querySelector('[data-sidebar-toggle]');
    if (!sidebar || !toggle) return;
    if (!panel) {
      panel = document.createElement('dialog');
      panel.className = 'app-sidebar-dialog';
      panel.setAttribute('aria-label', sidebar.getAttribute('aria-label') || 'Navigation');
      sidebar.after(panel);
    }

    const restoreInlineSidebar = () => {
      if (sidebar.parentElement === panel) panel.before(sidebar);
      sidebar.inert = !desktop.matches;
      toggle.setAttribute('aria-expanded', String(desktop.matches));
    };

    toggle.addEventListener('click', () => {
      if (desktop.matches || panel.open) return;
      panel.append(sidebar);
      sidebar.inert = false;
      panel.showModal();
      toggle.setAttribute('aria-expanded', 'true');
    });

    sidebar.addEventListener('click', (event) => {
      if (panel.open && event.target.closest('a, [data-sidebar-close]')) panel.close();
    });

    // Native dialog backdrop events target the dialog itself.
    const onBackdrop = (event) => {
      if (event.target !== panel) return false;
      const { left, top, right, bottom } = panel.getBoundingClientRect();
      return event.clientX < left || event.clientX >= right || event.clientY < top || event.clientY >= bottom;
    };
    let pressedBackdrop = false;
    panel.addEventListener('pointerdown', (event) => {
      pressedBackdrop = onBackdrop(event);
    });
    panel.addEventListener('click', (event) => {
      if (pressedBackdrop && onBackdrop(event)) panel.close();
      pressedBackdrop = false;
    });

    panel.addEventListener('close', () => {
      if (panel.open) return;
      restoreInlineSidebar();
      if (!desktop.matches) toggle.focus({ preventScroll: true });
    });

    desktop.addEventListener('change', () => {
      const focused = sidebar.contains(document.activeElement) ? document.activeElement : null;
      if (panel.open) panel.close();
      restoreInlineSidebar();
      if (focused) (desktop.matches ? focused : toggle).focus({ preventScroll: true });
    });

    restoreInlineSidebar();
  });
}
