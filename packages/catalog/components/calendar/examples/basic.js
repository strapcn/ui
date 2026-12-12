const host = document.querySelector('#form-calendar [data-bs-toggle="datepicker"]');
const year = new Date().getFullYear();
StrapCN.Datepicker.getOrCreateInstance(host, {
  inline: true,
  dateMin: String(year - 100) + '-01-01',
  dateMax: String(year) + '-12-31'
});

host.setAttribute('data-strapcn-calendar', '');
StrapCN.CalendarPresentation.getOrCreateInstance(host);
