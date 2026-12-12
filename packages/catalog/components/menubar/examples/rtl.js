const root = document.querySelector('#menubar-rtl-example');
const language = root.querySelector('#menubar-rtl-language');
const menubar = root.querySelector('.menubar');
const menus = root.querySelectorAll('.menu');
const translations = {
  en: {
    view: 'View',
    zoom: 'Zoom in',
    profiles: 'Profiles',
    personal: 'Personal',
    work: 'Work',
    label: 'Editor menubar',
    dir: 'ltr',
    file: 'File',
    newDraft: 'New draft',
    open: 'Open…',
    print: 'Print',
    edit: 'Edit',
    undo: 'Undo',
    redo: 'Redo'
  },
  ar: {
    view: 'عرض',
    zoom: 'تكبير',
    profiles: 'الملفات الشخصية',
    personal: 'شخصي',
    work: 'العمل',
    label: 'قائمة المحرر',
    dir: 'rtl',
    file: 'ملف',
    newDraft: 'مسودة جديدة',
    open: 'فتح…',
    print: 'طباعة',
    edit: 'تحرير',
    undo: 'تراجع',
    redo: 'إعادة'
  },
  he: {
    view: 'תצוגה',
    zoom: 'הגדלה',
    profiles: 'פרופילים',
    personal: 'אישי',
    work: 'עבודה',
    label: 'סרגל תפריטים של העורך',
    dir: 'rtl',
    file: 'קובץ',
    newDraft: 'טיוטה חדשה',
    open: 'פתח…',
    print: 'הדפס',
    edit: 'עריכה',
    undo: 'בטל',
    redo: 'בצע שוב'
  }
};
language.addEventListener('change', () => {
  const text = translations[language.value];
  menubar.dir = text.dir;
  menubar.lang = language.value;
  menus.forEach((menu) => {
    menu.dir = text.dir;
    menu.lang = language.value;
  });
  root.querySelectorAll('[data-rtl-text]').forEach((element) => {
    element.textContent = text[element.dataset.rtlText];
  });
  root.querySelectorAll('[data-rtl-aria]').forEach((element) => {
    element.setAttribute('aria-label', text[element.dataset.rtlAria]);
  });
});
language.disabled = false;
