const root = document.querySelector('#calendar-rtl-example');
const language = root.querySelector('#calendar-rtl-language');
const region = root.querySelector('#calendar-rtl-region');
const label = root.querySelector('#calendar-rtl-label');
const host = root.querySelector('#calendar-rtl-host');
const translations = {
  en: { dir: 'ltr', label: 'Collection date' },
  ar: { dir: 'rtl', label: 'تاريخ الاستلام' },
  he: { dir: 'rtl', label: 'תאריך איסוף' }
};
let instance = null;
const render = () => {
  const text = translations[language.value];
  region.dir = text.dir;
  region.lang = language.value;
  host.dir = text.dir;
  host.lang = language.value;
  label.textContent = text.label;
  const dates = instance ? instance.getSelectedDates() : [];
  strapcn.CalendarPresentation.getInstance(host)?.dispose();
  instance?.dispose();
  instance = strapcn.Datepicker.getOrCreateInstance(host, {
    inline: true,
    locale: language.value,
    firstWeekday: 0
  });
  host.setAttribute('data-strapcn-calendar', '');
  strapcn.CalendarPresentation.getOrCreateInstance(host);
  if (dates.length) instance.setSelectedDates(dates);
};
language.addEventListener('change', render);
render();
language.disabled = false;
