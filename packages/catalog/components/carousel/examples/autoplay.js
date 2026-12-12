const pauseAutoplay = (root) => {
  const instance = strapcn.Carousel.getInstance(root);
  if (!instance) return;
  instance.pause();
  instance._playing = false;
  instance._updatePlayPauseControl?.();
};
const initAutoplay = () => {
  document.querySelectorAll('.carousel[data-bs-autoplay="true"]').forEach((root) => {
    const instance = strapcn.Carousel.getOrCreateInstance(root);
    const control = root.querySelector('.carousel-control-play-pause');
    const syncState = () => {
      const paused = !root.classList.contains('carousel-playing');
      control?.setAttribute('aria-pressed', String(paused));
      control?.classList.toggle('paused', paused);
    };
    const scheduleSync = () => {
      syncState();
      window.setTimeout(syncState, 40);
      window.setTimeout(syncState, 160);
    };
    control?.addEventListener('click', scheduleSync);
    root.addEventListener('focusin', scheduleSync);
    root.addEventListener('focusout', scheduleSync);
    root.addEventListener('pointerenter', scheduleSync);
    root.addEventListener('pointerleave', scheduleSync);
    syncState();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) pauseAutoplay(root);
    scheduleSync();
  });
};
initAutoplay();
document.addEventListener('focusin', (event) => {
  const root = event.target.closest('.carousel[data-bs-autoplay="true"]');
  if (!root || !event.target.matches(':focus-visible')) return;
  pauseAutoplay(root);
});
