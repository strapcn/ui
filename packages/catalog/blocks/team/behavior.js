const mounted = Symbol.for('strapcn.teamCarousel');

function initializeTeamCarousel(carousel) {
  if (carousel[mounted]) return;
  const track = carousel.querySelector('.team-carousel-track');
  const previous = carousel.querySelector('[data-team-previous]');
  const next = carousel.querySelector('[data-team-next]');
  if (!track || !previous || !next) return;
  const [first, second] = track.children;
  if (!second) {
    previous.disabled = true;
    next.disabled = true;
    return;
  }
  carousel[mounted] = true;

  const syncButtons = () => {
    const position = Math.abs(track.scrollLeft);
    previous.disabled = position < 1;
    next.disabled = position >= track.scrollWidth - track.clientWidth - 1;
  };

  const move = (direction) => {
    const distance = second.getBoundingClientRect().left - first.getBoundingClientRect().left;
    track.scrollBy({ left: direction * distance });
  };

  previous.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  track.addEventListener('scroll', syncButtons, { passive: true });
  new ResizeObserver(syncButtons).observe(track);
  syncButtons();
}

export function initializeTeamCarousels(root) {
  const selector = '[data-team-carousel]';
  if (root.matches?.(selector)) initializeTeamCarousel(root);
  root.querySelectorAll(selector).forEach(initializeTeamCarousel);
}
