const root = document.querySelector('#table-rtl-example');
const language = root.querySelector('#table-rtl-language');
const table = root.querySelector('#table-rtl');
const translations = {
  en: {
    dir: 'ltr',
    caption: "Today's reception collections",
    parcel: 'Parcel',
    destination: 'Destination',
    status: 'Status',
    library: 'Library desk',
    ready: 'Label ready',
    workshop: 'Workshop',
    seal: 'Awaiting seal'
  },
  ar: {
    dir: 'rtl',
    caption: 'مجموعات الاستقبال اليوم',
    parcel: 'الطرد',
    destination: 'الوجهة',
    status: 'الحالة',
    library: 'مكتب المكتبة',
    ready: 'الملصق جاهز',
    workshop: 'الورشة',
    seal: 'بانتظار الختم'
  },
  he: {
    dir: 'rtl',
    caption: 'אוספי הקבלה היום',
    parcel: 'חבילה',
    destination: 'יעד',
    status: 'סטטוס',
    library: 'שולחן הספרייה',
    ready: 'תווית מוכנה',
    workshop: 'סדנה',
    seal: 'ממתין לאיטום'
  }
};
language.addEventListener('change', () => {
  const text = translations[language.value];
  table.dir = text.dir;
  table.lang = language.value;
  root.querySelectorAll('[data-rtl-text]').forEach((element) => {
    element.textContent = text[element.dataset.rtlText];
  });
});
language.disabled = false;
