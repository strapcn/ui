const root = document.querySelector('#context-menu-rtl-example');
const language = root.querySelector('#context-menu-rtl-language');
const menu = root.querySelector('#ctx-rtl');
const translations = {
  en: {
    dir: 'ltr',
    area: 'Harbor loop',
    hint: 'Right-click here, or press Shift+F10.',
    navigate: 'Navigation',
    back: 'Back',
    forward: 'Forward',
    reload: 'Reload',
    tools: 'More Tools',
    save: 'Save page',
    print: 'Print',
    bookmarks: 'Show bookmarks',
    urls: 'Show full URLs',
    people: 'People'
  },
  ar: {
    dir: 'rtl',
    area: 'مسار الميناء',
    hint: 'انقر بزر الفأرة الأيمن هنا، أو اضغط Shift+F10.',
    navigate: 'التنقل',
    back: 'رجوع',
    forward: 'تقدم',
    reload: 'إعادة تحميل',
    tools: 'المزيد من الأدوات',
    save: 'حفظ الصفحة',
    print: 'طباعة',
    bookmarks: 'إظهار الإشارات المرجعية',
    urls: 'إظهار عناوين URL الكاملة',
    people: 'الأشخاص'
  },
  he: {
    dir: 'rtl',
    area: 'מסלול הנמל',
    hint: 'לחץ כאן לחיצה ימנית, או הקש Shift+F10.',
    navigate: 'ניווט',
    back: 'חזרה',
    forward: 'קדימה',
    reload: 'טעינה מחדש',
    tools: 'כלים נוספים',
    save: 'שמירת הדף',
    print: 'הדפסה',
    bookmarks: 'הצגת סימניות',
    urls: 'הצגת כתובות מלאות',
    people: 'אנשים'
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
