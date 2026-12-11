const trigger = document.querySelector('#date-range-trigger');
StrapCN.Datepicker.getOrCreateInstance(trigger, {
  selectedDates: ['2026-01-20', '2026-02-09'],
  dateFormat: { month: 'short', day: '2-digit', year: 'numeric' }
});
