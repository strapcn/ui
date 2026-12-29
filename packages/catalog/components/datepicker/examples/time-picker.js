const trigger = document.getElementById('picker-meeting');
const field = document.getElementById('meeting-date');
const picker = strapcn.Datepicker.getOrCreateInstance(trigger);
trigger.addEventListener('change.bs.datepicker', () => {
  field.value = picker.getSelectedDates()[0] || '';
});
document.addEventListener(
  'reset',
  (event) => {
    if (event.target !== field.form) return;
    setTimeout(() => {
      if (!event.defaultPrevented) {
        field.value = '';
        picker.setSelectedDates([]);
      }
    }, 0);
  },
  { capture: true }
);
