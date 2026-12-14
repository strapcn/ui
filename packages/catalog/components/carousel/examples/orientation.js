for (const track of document.querySelectorAll('[data-vertical-track]')) {
  const previous = track.previousElementSibling;
  const next = track.nextElementSibling;
  const status = track.parentElement.querySelector('[aria-live]');
  const slides = track.children;
  const step = () => slides[1].offsetTop - slides[0].offsetTop;
  const last = slides.length - 2;
  const index = () => Math.max(0, Math.min(last, Math.round(track.scrollTop / step())));
  // Count repeated key presses from the requested card while smooth scrolling catches up.
  let target;
  const current = () => target ?? index();

  function sync() {
    const first = index();
    if (first === target) target = undefined;
    previous.disabled = first <= 0;
    next.disabled = first >= last;
    const message = `Slides ${first + 1} and ${first + 2} of ${slides.length}`;
    if (status.textContent !== message) status.textContent = message;
  }

  function goTo(first) {
    target = Math.max(0, Math.min(last, first));
    track.scrollTo({ top: target * step() });
    sync();
  }

  previous.addEventListener('click', () => goTo(current() - 1));
  next.addEventListener('click', () => goTo(current() + 1));
  track.addEventListener('scroll', sync);
  track.addEventListener(
    'wheel',
    () => {
      target = undefined;
    },
    { passive: true }
  );
  track.addEventListener('keydown', (event) => {
    const first = current();
    const positions = {
      ArrowUp: first - 1,
      ArrowDown: first + 1,
      ArrowLeft: first - 1,
      ArrowRight: first + 1,
      Home: 0,
      End: last
    };
    if (!Object.hasOwn(positions, event.key)) return;
    event.preventDefault();
    goTo(positions[event.key]);
  });

  // Touch uses native scrolling. Temporarily release the snap points for a mouse drag.
  let drag;
  track.addEventListener('pointerdown', (event) => {
    target = undefined;
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    drag = { y: event.clientY, top: track.scrollTop };
    track.setPointerCapture(event.pointerId);
    track.setAttribute('data-dragging', '');
  });
  track.addEventListener('pointermove', (event) => {
    if (drag) track.scrollTop = drag.top + drag.y - event.clientY;
  });
  track.addEventListener('lostpointercapture', () => {
    if (!drag) return;
    const first = index();
    drag = null;
    track.removeAttribute('data-dragging');
    goTo(first);
  });
  sync();
}
