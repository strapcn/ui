const root = document.querySelector('#calendar-rtl-example');
const language = root.querySelector('#calendar-rtl-language');
const region = root.querySelector('#calendar-rtl-region');
const label = root.querySelector('#calendar-rtl-label');
const host = root.querySelector('#calendar-rtl-host');
const translations = {
  en: { dir: 'ltr', label: 'Collection date' },
  ar: {
    dir: 'rtl',
    label: 'تاريخ الاستلام',
    labels: {
      application: 'التقويم',
      navigation: 'التنقل في التقويم',
      arrowNext: { month: 'الشهر التالي', year: 'السنوات التالية' },
      arrowPrev: { month: 'الشهر السابق', year: 'السنوات السابقة' },
      month: 'اختر الشهر، الشهر الحالي',
      months: 'قائمة الأشهر',
      year: 'اختر السنة، السنة الحالية',
      years: 'قائمة السنوات',
      week: 'أيام الأسبوع',
      dates: 'أيام الشهر الحالي'
    }
  },
  he: {
    dir: 'rtl',
    label: 'תאריך איסוף',
    labels: {
      application: 'לוח שנה',
      navigation: 'ניווט בלוח השנה',
      arrowNext: { month: 'החודש הבא', year: 'השנים הבאות' },
      arrowPrev: { month: 'החודש הקודם', year: 'השנים הקודמות' },
      month: 'בחירת חודש, החודש הנוכחי',
      months: 'רשימת חודשים',
      year: 'בחירת שנה, השנה הנוכחית',
      years: 'רשימת שנים',
      week: 'ימי השבוע',
      dates: 'ימי החודש הנוכחי'
    }
  }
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
    vcpOptions: { labels: text.labels ?? {} },
    firstWeekday: 0
  });
  host.setAttribute('data-strapcn-calendar', '');
  strapcn.CalendarPresentation.getOrCreateInstance(host);
  if (dates.length) instance.setSelectedDates(dates);
};
language.addEventListener('change', render);
render();
language.disabled = false;
