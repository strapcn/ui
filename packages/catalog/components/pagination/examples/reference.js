(() => {
  const rows = [
    'Parcel P-301 · reception',
    'Parcel P-302 · workshop',
    'Parcel P-303 · library',
    'Parcel P-304 · studio',
    'Parcel P-305 · archive'
  ];
  const pager = document.getElementById('manifest-pagination');
  const previous = pager.querySelector('[data-previous]');
  const next = pager.querySelector('[data-next]');
  const numbers = pager.querySelectorAll('[data-page]');
  const [before, after] = pager.querySelectorAll('[data-more]');
  let current = 2;

  function showPage(page) {
    current = page;
    const first = current <= 3 ? 1 : 3;
    const last = first + 2;
    numbers.forEach((button) => {
      const number = Number(button.dataset.page);
      button.parentElement.hidden = number < first || number > last;
      if (number === current) button.setAttribute('aria-current', 'page');
      else button.removeAttribute('aria-current');
    });
    before.hidden = first === 1;
    after.hidden = last === rows.length;
    const active = document.activeElement;
    previous.disabled = current === 1;
    next.disabled = current === rows.length;
    if ((active === previous && previous.disabled) || (active === next && next.disabled))
      numbers[current - 1].focus({ preventScroll: true });
    document.getElementById('manifest-page').textContent = rows[current - 1];
  }
  previous.addEventListener('click', () => showPage(current - 1));
  next.addEventListener('click', () => showPage(current + 1));
  numbers.forEach((button) => button.addEventListener('click', () => showPage(Number(button.dataset.page))));
})();
