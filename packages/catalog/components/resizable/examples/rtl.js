const root = document.querySelector('#resizable-rtl-example');
const language = root.querySelector('#resizable-rtl-language');
const group = root.querySelector('#resizable-rtl');
const status = root.querySelector('#resizable-rtl-status');
const translations = {
  en: {
    dir: 'ltr',
    status: 'First pane',
    first: 'First pane',
    firstBody: 'Drag the handle or use the arrow keys.',
    second: 'Second pane',
    secondBody: 'The selected record details appear here.',
    handle: 'Resize panes'
  },
  ar: {
    dir: 'rtl',
    status: 'اللوحة الأولى',
    first: 'اللوحة الأولى',
    firstBody: 'اسحب المقبض أو استخدم مفاتيح الأسهم.',
    second: 'اللوحة الثانية',
    secondBody: 'تظهر تفاصيل السجل المحدد هنا.',
    handle: 'تغيير حجم اللوحات'
  },
  he: {
    dir: 'rtl',
    status: 'החלונית הראשונה',
    first: 'החלונית הראשונה',
    firstBody: 'גרור את הידית או השתמש במקשי החצים.',
    second: 'החלונית השנייה',
    secondBody: 'פרטי הרשומה הנבחרת מופיעים כאן.',
    handle: 'שינוי גודל החלוניות'
  }
};
let percent = 50;
const renderStatus = () => {
  status.textContent = translations[language.value].status + ': ' + percent.toFixed(1) + '%';
};
strapcn.Resizable.getOrCreateInstance(group);
group.addEventListener('resize.bs.resizable', (event) => {
  percent = event.percent;
  renderStatus();
});
language.addEventListener('change', () => {
  const text = translations[language.value];
  group.dir = text.dir;
  group.lang = language.value;
  root.querySelectorAll('[data-rtl-text]').forEach((element) => {
    element.textContent = text[element.dataset.rtlText];
  });
  root.querySelectorAll('[data-rtl-aria]').forEach((element) => {
    element.setAttribute('aria-label', text[element.dataset.rtlAria]);
  });
  renderStatus();
});
language.disabled = false;
