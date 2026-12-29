const root = document.querySelector('#numbered-carousel');
const items = [...root.querySelectorAll('.carousel-item')];
const prev = root.querySelector('[data-bs-slide="prev"]');
const next = root.querySelector('[data-bs-slide="next"]');
const sync = () => {
  const active = items.indexOf(root.querySelector('.carousel-item.active'));
  prev.disabled = active <= 0;
  next.disabled = active === items.length - 1;
};
root.addEventListener('slid.bs.carousel', sync);
sync();
strapcn.Carousel.getOrCreateInstance(root);
