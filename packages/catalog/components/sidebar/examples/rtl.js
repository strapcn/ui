const root = document.querySelector('#sidebar-rtl-example');
const language = root.querySelector('#sidebar-rtl-language');
const group = root.querySelector('#sidebar-rtl');
const translations = {
  en: {
    dir: 'ltr',
    brand: 'Parcel desk',
    workspace: 'Workspace',
    overview: 'Overview',
    requests: 'Requests',
    manifests: 'Manifests',
    pageBody: 'The sidebar keeps primary destinations visible while the page content changes.',
    aside: 'Workspace sidebar',
    nav: 'Workspace'
  },
  ar: {
    dir: 'rtl',
    brand: 'مكتب الطرود',
    workspace: 'مساحة العمل',
    overview: 'نظرة عامة',
    requests: 'الطلبات',
    manifests: 'البيانات',
    pageBody: 'يبقي الشريط الجانبي الوجهات الأساسية ظاهرة أثناء تغيير محتوى الصفحة.',
    aside: 'الشريط الجانبي',
    nav: 'مساحة العمل'
  },
  he: {
    dir: 'rtl',
    brand: 'שולחן חבילות',
    workspace: 'סביבת עבודה',
    overview: 'סקירה',
    requests: 'בקשות',
    manifests: 'מניפסטים',
    pageBody: 'סרגל הצד מציג את היעדים הראשיים בזמן שתוכן העמוד משתנה.',
    aside: 'סרגל צד של סביבת העבודה',
    nav: 'סביבת עבודה'
  }
};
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
});
language.disabled = false;
