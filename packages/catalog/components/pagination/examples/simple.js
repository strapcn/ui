const pager = document.getElementById('number-pages');
pager.addEventListener('click', (event) => {
  const button = event.target.closest('[data-page]');
  if (!button) return;
  pager.querySelector('[aria-current]').removeAttribute('aria-current');
  button.setAttribute('aria-current', 'page');
  const end = Number(button.dataset.page) * 10;
  document.getElementById('number-results').textContent = 'Results ' + (end - 9) + '–' + end + ' of 50';
});
