// The viewport keeps native scrolling, keyboard behavior and touch inertia.
for (const frame of document.querySelectorAll('[data-scroll-frame]')) {
  if (frame.querySelector('.scroll-thumb')) continue;
  const view = frame.querySelector('[role=region]');
  const horizontal = view.classList.contains('scroll-area-horizontal');
  const thumb = document.createElement('span');
  thumb.className = 'scroll-thumb';
  thumb.setAttribute('aria-hidden', 'true');
  frame.append(thumb);
  frame.classList.toggle('scroll-inline', horizontal);
  let scale = 0;
  let idle;
  function sync() {
    const size = horizontal ? view.clientWidth : view.clientHeight;
    const extent = horizontal ? view.scrollWidth : view.scrollHeight;
    const offset = horizontal ? view.scrollLeft : view.scrollTop;
    const travel = size - 2;
    const length = Math.max(24, Math.round((travel * size) / extent));
    thumb.hidden = extent <= size || travel <= length;
    if (thumb.hidden) return;
    scale = (travel - length) / (extent - size);
    thumb.dir = getComputedStyle(view).direction;
    thumb.style[horizontal ? 'width' : 'height'] = length + 'px';
    thumb.style.transform = (horizontal ? 'translateX(' : 'translateY(') + offset * scale + 'px)';
  }
  const observer = new ResizeObserver(sync);
  observer.observe(view);
  for (const child of view.children) observer.observe(child);
  const direction = new MutationObserver(sync);
  direction.observe(view.closest('[dir]') || frame, { attributes: true, attributeFilter: ['dir'] });
  view.addEventListener(
    'scroll',
    () => {
      sync();
      clearTimeout(idle);
      frame.classList.add('scroll-active');
      idle = setTimeout(() => frame.classList.remove('scroll-active'), 700);
    },
    { passive: true }
  );
  thumb.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary || event.button !== 0) return;
    event.preventDefault();
    thumb.setPointerCapture(event.pointerId);
    const start = horizontal ? event.clientX : event.clientY;
    const initial = horizontal ? view.scrollLeft : view.scrollTop;
    thumb.onpointermove = (move) => {
      if (move.pointerId !== event.pointerId) return;
      const current = horizontal ? move.clientX : move.clientY;
      view[horizontal ? 'scrollLeft' : 'scrollTop'] = initial + (current - start) / scale;
    };
    thumb.onlostpointercapture = () => {
      thumb.onpointermove = null;
    };
  });
  sync();
}
