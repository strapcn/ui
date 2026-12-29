import Carousel from 'bootstrap/js/dist/carousel.js';

const initialized = new WeakSet();

export function initializeCarouselDrag(carousel) {
  const viewport = carousel.querySelector(':scope > .carousel-inner');
  if (!viewport || carousel.classList.contains('carousel-fade') || initialized.has(viewport)) return;
  initialized.add(viewport);
  Carousel.getOrCreateInstance(carousel);

  let drag = null;
  let suppressClick = false;

  viewport.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary || event.pointerType !== 'mouse' || event.button !== 0) return;
    suppressClick = false;
    if (event.target.closest('.carousel') !== carousel || viewport.scrollWidth <= viewport.clientWidth) return;
    if (event.target.closest('button, input, select, textarea, [contenteditable], [role="button"]')) return;

    const items = [...viewport.querySelectorAll(':scope > .carousel-item:not(.carousel-item-clone)')];
    const index = items.findIndex((item) => item.classList.contains('active'));
    drag = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startLeft: viewport.scrollLeft,
      index,
      items,
      moving: false
    };
  });

  viewport.addEventListener('pointermove', (event) => {
    if (drag?.pointerId !== event.pointerId) return;
    const distance = drag.startX - event.clientX;
    if (!drag.moving && Math.abs(distance) < 5) return;

    if (!drag.moving) {
      drag.moving = true;
      viewport.setPointerCapture(event.pointerId);
      viewport.setAttribute('data-strapcn-carousel-dragging', '');
    }

    viewport.scrollTo({ left: drag.startLeft + distance, behavior: 'instant' });
  });

  const finish = (event) => {
    if (drag?.pointerId !== event.pointerId) return;
    const { moving, startLeft, index, items } = drag;
    drag = null;
    if (!moving) return;

    suppressClick = event.type === 'pointerup';
    const distance = viewport.scrollLeft - startLeft;
    const slideWidth = items[index]?.getBoundingClientRect().width ?? 0;
    // Start the transition before restoring scroll snap. WebKit otherwise
    // snaps back to the starting item during a deliberate short drag.
    if (suppressClick && Math.abs(distance) >= 40 && Math.abs(distance) < slideWidth / 2) {
      const direction = Math.sign(distance) * (viewport.matches(':dir(rtl)') ? -1 : 1);
      const next = index + direction;
      if (next >= 0 && next < items.length) Carousel.getOrCreateInstance(carousel).to(next);
    }
    viewport.removeAttribute('data-strapcn-carousel-dragging');
  };

  viewport.addEventListener('pointerleave', (event) => {
    if (!drag?.moving) finish(event);
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    viewport.addEventListener(type, finish);
  }
  for (const type of ['dragstart', 'selectstart']) {
    viewport.addEventListener(type, (event) => {
      if (drag) event.preventDefault();
    });
  }
  viewport.addEventListener(
    'click',
    (event) => {
      if (!suppressClick || !event.detail) return;
      suppressClick = false;
      event.preventDefault();
      event.stopImmediatePropagation();
    },
    true
  );
}
