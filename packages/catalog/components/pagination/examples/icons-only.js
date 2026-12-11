const pager = document.getElementById('rows-pager');
const size = pager.querySelector('select');
const previous = pager.querySelector('[data-previous]');
const next = pager.querySelector('[data-next]');
const total = 128;
let page = 2;
function showPage(n) {
  const count = Number(size.value);
  page = Math.max(1, Math.min(n, Math.ceil(total / count)));
  const start = (page - 1) * count;
  document.getElementById('rows-results').textContent =
    'Rows ' + (start + 1) + '–' + Math.min(start + count, total) + ' of ' + total;
  const active = document.activeElement;
  previous.disabled = page === 1;
  next.disabled = start + count >= total;
  if (active === previous && previous.disabled) next.focus();
  if (active === next && next.disabled) previous.focus();
}
size.addEventListener('change', () => showPage(1));
previous.addEventListener('click', () => showPage(page - 1));
next.addEventListener('click', () => showPage(page + 1));
