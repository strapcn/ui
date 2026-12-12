import Drawer from 'bootstrap/js/dist/drawer.js';

export { initializeModalFocus } from '../../shared/modal-focus.js';

const initialized = new WeakSet();
const motionsReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
const dragThreshold = 20;

export function initializeDrawerDrag(panel) {
  const header = panel.querySelector('.drawer-header:has(.drawer-handle)');
  if (!header || initialized.has(header)) return;
  initialized.add(header);

  let drag = null;
  let snapBack = null;
  let dismissing = false;

  header.addEventListener(
    'pointerdown',
    (event) => {
      if (!event.isPrimary || !['touch', 'pen'].includes(event.pointerType) || !panel.open || dismissing) return;
      if (event.target.closest('button, a, input, select, textarea, [contenteditable]')) return;

      // This header owns the gesture. Bootstrap still handles opening, closing and focus.
      event.stopImmediatePropagation();
      snapBack?.cancel();
      const vertical = panel.matches('.drawer-top, .drawer-bottom');
      const positive = vertical
        ? panel.classList.contains('drawer-bottom')
        : panel.classList.contains('drawer-end') !== panel.matches(':dir(rtl)');
      drag = {
        pointerId: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        vertical,
        sign: positive ? 1 : -1,
        distance: 0
      };
      header.setPointerCapture(event.pointerId);
    },
    true
  );

  header.addEventListener('pointermove', (event) => {
    if (drag?.pointerId !== event.pointerId) return;
    const x = event.clientX - drag.x;
    const y = event.clientY - drag.y;
    const delta = drag.vertical ? y : x;
    const crossAxis = drag.vertical ? x : y;
    drag.distance = Math.abs(delta) >= Math.abs(crossAxis) ? Math.max(0, delta * drag.sign - dragThreshold) : 0;
    const movement = `${drag.distance * drag.sign}px`;
    panel.style.setProperty('--strapcn-drawer-translate', drag.vertical ? `0px ${movement}` : `${movement} 0px`);
  });

  const finish = async (event) => {
    if (drag?.pointerId !== event.pointerId) return;
    const { vertical, distance } = drag;
    drag = null;
    const size = vertical ? panel.offsetHeight : panel.offsetWidth;

    if (event.type === 'pointerup' && size > 0 && distance >= size * 0.4) {
      dismissing = true;
      await Drawer.getOrCreateInstance(panel).hide();
      dismissing = false;
    }

    const translate = panel.style.getPropertyValue('--strapcn-drawer-translate');
    panel.style.removeProperty('--strapcn-drawer-translate');
    if (panel.open && distance && !motionsReduced.matches && !panel.classList.contains('drawer-instant')) {
      snapBack = panel.animate([{ translate }, { translate: '0px 0px' }], { duration: 180, easing: 'ease-out' });
    }
  };

  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    header.addEventListener(type, finish);
  }
  panel.addEventListener('close', () => {
    drag = null;
    snapBack?.cancel();
    panel.style.removeProperty('--strapcn-drawer-translate');
  });
}
