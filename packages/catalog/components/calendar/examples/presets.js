const picker = strapcn.Datepicker.getOrCreateInstance(document.getElementById('calendar-presets'));
for (const button of document.querySelectorAll('#date-presets [data-days]')) {
  button.addEventListener('click', () => {
    const day = new Date();
    day.setDate(day.getDate() + Number(button.dataset.days));
    const date = [
      day.getFullYear(),
      String(day.getMonth() + 1).padStart(2, '0'),
      String(day.getDate()).padStart(2, '0')
    ].join('-');
    picker.setSelectedDates([date]);
  });
}
