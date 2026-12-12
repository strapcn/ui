const carousel = document.querySelector('#event-carousel');
const status = document.querySelector('#carousel-event-status');
const count = carousel.querySelectorAll('.carousel-item').length;
strapcn.Carousel.getOrCreateInstance(carousel);
carousel.addEventListener('slid.bs.carousel', (event) => {
  status.textContent = 'Showing slide ' + (event.to + 1) + ' of ' + count + '.';
});
