const host = document.querySelector('#calendar-limits-host');
const iso = (date) =>
  [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
const min = new Date();
min.setDate(min.getDate() + 3);
const max = new Date();
max.setDate(max.getDate() + 16);
StrapCN.Datepicker.getOrCreateInstance(host, { inline: true, dateMin: iso(min), dateMax: iso(max) });

host.setAttribute('data-strapcn-calendar', '');
StrapCN.CalendarPresentation.getOrCreateInstance(host);
