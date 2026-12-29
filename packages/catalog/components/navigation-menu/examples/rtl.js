const root = document.querySelector('#nav-rtl-example');
const language = root.querySelector('#nav-rtl-language');
const nav = root.querySelector('.navbar');
const menus = root.querySelectorAll('.menu');
const translations = {
  en: {
    typeInfo: 'Label a form control.',
    installInfo: 'Add Strapcn to your project.',
    introInfo: 'Explore the library.',
    withIcon: 'With icon',
    dir: 'ltr',
    brand: 'Strapcn',
    start: 'Getting started',
    intro: 'Introduction',
    install: 'Installation',
    type: 'Label',
    components: 'Components',
    dialogs: 'Dialogs',
    tooltips: 'Tooltips',
    tabs: 'Tabs',
    docs: 'Documentation',
    nav: 'Site navigation'
  },
  ar: {
    typeInfo: 'أضف تسمية إلى حقل.',
    installInfo: 'أضف المكونات إلى مشروعك.',
    introInfo: 'استكشف المكتبة.',
    withIcon: 'مع أيقونة',
    dir: 'rtl',
    brand: 'ستراب سي إن',
    start: 'البدء',
    intro: 'مقدمة',
    install: 'التثبيت',
    type: 'التسميات',
    components: 'المكوّنات',
    dialogs: 'الحوارات',
    tooltips: 'التلميحات',
    tabs: 'علامات التبويب',
    docs: 'التوثيق',
    nav: 'التنقل في الموقع'
  },
  he: {
    typeInfo: 'הוספת תווית לשדה.',
    installInfo: 'הוספת רכיבים לפרויקט.',
    introInfo: 'סיור בספרייה.',
    withIcon: 'עם סמל',
    dir: 'rtl',
    brand: 'סטראפ CN',
    start: 'תחילת עבודה',
    intro: 'מבוא',
    install: 'התקנה',
    type: 'תווית',
    components: 'רכיבים',
    dialogs: 'דיאלוגים',
    tooltips: 'תיאורי כלים',
    tabs: 'לשוניות',
    docs: 'תיעוד',
    nav: 'ניווט באתר'
  }
};
language.addEventListener('change', () => {
  const text = translations[language.value];
  nav.dir = text.dir;
  nav.lang = language.value;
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
