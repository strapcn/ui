const root = document.querySelector('#resizable-rtl-example');
const language = root.querySelector('#resizable-rtl-language');
const group = root.querySelector('#resizable-rtl');
const status = root.querySelector('#resizable-rtl-status');
const translations = {
  en: {
    dir: 'ltr',
    status: 'First pane',
    first: 'One',
    second: 'Two',
    third: 'Three',
    horizontal: 'Resize upper and lower panes',
    handle: 'Resize panes'
  },
  ar: {
    dir: 'rtl',
    status: 'اللوحة الأولى',
    first: 'واحد',
    second: 'اثنان',
    third: 'ثلاثة',
    horizontal: 'تغيير حجم اللوحتين العلوية والسفلية',
    handle: 'تغيير حجم اللوحات'
  },
  he: {
    dir: 'rtl',
    status: 'החלונית הראשונה',
    first: 'אחד',
    second: 'שניים',
    third: 'שלושה',
    horizontal: 'שינוי גודל החלונית העליונה והתחתונה',
    handle: 'שינוי גודל החלוניות'
  }
};
let percent = 50;
const renderStatus = () => {
  status.dir = group.dir;
  status.lang = group.lang;
  status.querySelector('span').textContent = translations[language.value].status;
  status.querySelector('bdi').textContent = percent.toFixed(1) + '%';
};
strapcn.Resizable.getOrCreateInstance(group);
group.addEventListener('resize.bs.resizable', (event) => {
  if (event.target !== group) return;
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
