const form = document.querySelector('#form-calendar-range');
const host = form.querySelector('#calendar-range-host');
const start = form.querySelector('[data-range-start]');
const end = form.querySelector('[data-range-end]');
const picker = StrapCN.Datepicker.getOrCreateInstance(host, {
  inline: true,
  selectionMode: 'multiple-ranged',
  displayMonthsCount: 2
});
const syncA11y = () => {
  host.querySelectorAll('[data-vc-date-selected]').forEach((cell) => cell.setAttribute('aria-selected', 'true'));
  host.querySelectorAll('[data-vc="grid"]').forEach((grid) => {
    const labels = [...grid.querySelectorAll('[data-vc="column"]')]
      .map((column) => column.getAttribute('aria-label'))
      .filter(Boolean);
    if (labels.length) {
      grid.setAttribute('role', 'grid');
      grid.setAttribute('aria-label', labels.join(' – '));
    }
  });
};
const syncRange = (dates) => {
  start.value = dates[0] || '';
  end.value = dates[1] || '';
  syncA11y();
};
host.addEventListener('change.bs.datepicker', (event) => syncRange(event.dates || []));
host.addEventListener(
  'click',
  (event) => {
    const button = event.target.closest('[data-vc-date-btn]');
    const date = button?.closest('[data-vc-date]')?.getAttribute('data-vc-date');
    const selected = picker.getSelectedDates();
    if (!button || button.matches(':disabled') || !/^\\d{4}-\\d{2}-\\d{2}$/.test(date || '') || selected.length !== 2)
      return;
    if (date === selected[0] || date === selected[1]) return;
    const next = date < selected[0] ? [date, selected[1]] : [selected[0], date];
    event.preventDefault();
    event.stopPropagation();
    picker.setSelectedDates(next);
    syncRange(next);
  },
  true
);
// Bootstrap's ranged picker does not emit change for the first endpoint.
host.addEventListener('click', (event) => {
  if (!event.target.closest('[data-vc-date]')) return;
  window.requestAnimationFrame(() => syncRange(picker._calendar?.context?.selectedDates || []));
});
new MutationObserver(syncA11y).observe(host, { childList: true, subtree: true, characterData: true });
syncA11y();
