const panel = document.getElementById('snap-drawer');
const handle = panel.querySelector('[data-snap-handle]');
const compact = 60;
const expanded = 90;
let current = compact;
let drag = null;
let moved = false;

function snap(height) {
  current = height;
  panel.style.setProperty('--bs-drawer-height', height + 'dvh');
  handle.setAttribute('aria-label', height === compact ? 'Expand drawer' : 'Collapse drawer');
}

panel.addEventListener('show.bs.drawer', () => snap(compact));
panel.addEventListener('close', () => {
  drag = null;
});
handle.addEventListener('click', (event) => {
  if (moved && event.detail) return;
  snap(current === compact ? expanded : compact);
});
handle.addEventListener('pointerdown', (event) => {
  if (!event.isPrimary || event.button !== 0) return;
  // Leave the rest of the header to Bootstrap's swipe-to-dismiss handler.
  event.stopPropagation();
  moved = false;
  drag = { id: event.pointerId, y: event.clientY, unit: panel.offsetHeight / current };
  handle.setPointerCapture(event.pointerId);
});
handle.addEventListener('pointermove', (event) => {
  if (event.pointerId !== drag?.id) return;
  const delta = drag.y - event.clientY;
  if (!moved && Math.abs(delta) < 5) return;
  moved = true;
  const height = Math.max(10, Math.min(expanded, current + delta / drag.unit));
  panel.style.setProperty('--bs-drawer-height', height + 'dvh');
});
function finish(event) {
  if (event.pointerId !== drag?.id) return;
  const height = current + (drag.y - event.clientY) / drag.unit;
  drag = null;
  if (!moved || event.type !== 'pointerup') {
    snap(current);
  } else if (height < compact / 2) {
    strapcn.Drawer.getOrCreateInstance(panel).hide();
  } else {
    snap(height >= (compact + expanded) / 2 ? expanded : compact);
  }
}
for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) handle.addEventListener(type, finish);
