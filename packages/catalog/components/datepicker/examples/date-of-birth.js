const today = new Date();
const dateMax = [
  today.getFullYear(),
  String(today.getMonth() + 1).padStart(2, '0'),
  String(today.getDate()).padStart(2, '0')
].join('-');
const input = document.getElementById('picker-birth');
const dateMin = '1900-01-01';
const picker = strapcn.Datepicker.getOrCreateInstance(input, { dateMin, dateMax, toggleElement: '#open-picker-birth' });
input.setAttribute('data-strapcn-calendar', '');
strapcn.CalendarPresentation.getOrCreateInstance(input);
