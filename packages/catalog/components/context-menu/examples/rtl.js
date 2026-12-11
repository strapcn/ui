const root = document.querySelector('#context-menu-rtl-example');
const language = root.querySelector('#context-menu-rtl-language');
const menu = root.querySelector('#ctx-rtl');
const translations = {
  en: {
    dir: 'ltr',
    area: 'Harbor loop',
    hint: 'Right-click here, or press Shift+F10.',
    open: 'Open route',
    duplicate: 'Duplicate',
    archive: 'Archive'
  },
  ar: {
    dir: 'rtl',
    area: 'مسار الميناء',
    hint: 'انقر بزر الفأرة الأيمن هنا، أو اضغط Shift+F10.',
    open: 'فتح المسار',
    duplicate: 'تكرار',
    archive: 'أرشفة'
  },
  he: {
    dir: 'rtl',
    area: 'מסלול הנמל',
    hint: 'לחץ כאן לחיצה ימנית, או הקש Shift+F10.',
    open: 'פתח מסלול',
    duplicate: 'שכפל',
    archive: 'ארכיון'
  }
};
language.addEventListener('change', () => {
  const text = translations[language.value];
  menu.dir = text.dir;
  root.dir = menu.dir;
  root.lang = language.value;
  menu.lang = language.value;
  root.querySelectorAll('[data-rtl-text]').forEach((element) => {
    element.textContent = text[element.dataset.rtlText];
  });
});
language.disabled = false;
