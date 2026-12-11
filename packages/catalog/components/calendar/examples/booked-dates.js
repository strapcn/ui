const host = document.querySelector('#calendar-limits-host');
const iso = (date) => date.toISOString().slice(0, 10);
const min = new Date();
min.setDate(min.getDate() + 3);
const max = new Date();
max.setDate(max.getDate() + 16);
StrapCN.Datepicker.getOrCreateInstance(host, { inline: true, dateMin: iso(min), dateMax: iso(max) });
