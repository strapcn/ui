const table = document.querySelector('#checkbox-table');
const status = document.querySelector('#checkbox-table-status');
const all = table.querySelector('[data-check-all]');
const rows = [...table.querySelectorAll('[data-check-row]')];
const sync = () => {
  const selected = rows.filter((row) => row.checked);
  all.checked = selected.length === rows.length;
  all.indeterminate = selected.length > 0 && selected.length < rows.length;
  rows.forEach((row) => row.closest('tr').classList.toggle('is-selected', row.checked));
  status.textContent = selected.length + ' contact' + (selected.length === 1 ? '' : 's') + ' selected.';
};
all.addEventListener('change', () => {
  rows.forEach((row) => {
    row.checked = all.checked;
  });
  sync();
});
rows.forEach((row) => row.addEventListener('change', sync));
document.addEventListener(
  'reset',
  (event) => {
    if (event.target !== all.form) return;
    setTimeout(() => {
      if (!event.defaultPrevented) sync();
    }, 0);
  },
  { capture: true }
);
sync();
