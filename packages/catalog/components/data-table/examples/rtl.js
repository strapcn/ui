const filter = document.getElementById('orders-filter');
const table = filter.closest('[data-strapcn-data-table]');
const count = document.getElementById('orders-results');
const format = new Intl.NumberFormat('ar');
function announce() {
  const total = table.querySelectorAll('tbody tr:not([hidden], [data-table-empty])').length;
  const sorted = table.querySelector('th[aria-sort="ascending"], th[aria-sort="descending"]');
  const direction = sorted?.getAttribute('aria-sort') === 'ascending' ? 'تصاعدي' : 'تنازلي';
  count.textContent = 'عدد النتائج ' + format.format(total) + (sorted ? '، ترتيب ' + direction : '');
}
table.addEventListener('input', () => queueMicrotask(announce));
table.addEventListener('click', (event) => {
  if (event.target.closest('[data-sort]')) queueMicrotask(announce);
});
