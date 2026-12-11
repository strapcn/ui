const root = document.querySelector('#separator-rtl-example');
const language = root.querySelector('#separator-rtl-language');
const group = root.querySelector('#separator-rtl');
const translations = {
  en: {
    dir: 'ltr',
    title: 'Strap CN',
    subtitle: 'The foundation for your design system.',
    first: 'Blog',
    second: 'Docs',
    third: 'Source'
  },
  ar: {
    dir: 'rtl',
    title: 'ستراب سي إن',
    subtitle: 'الأساس لنظام التصميم الخاص بك.',
    first: 'المدونة',
    second: 'التوثيق',
    third: 'المصدر'
  },
  he: {
    dir: 'rtl',
    title: 'סטראפ CN',
    subtitle: 'הבסיס למערכת העיצוב שלך.',
    first: 'בלוג',
    second: 'תיעוד',
    third: 'מקור'
  }
};
language.addEventListener('change', () => {
  const text = translations[language.value];
  group.dir = text.dir;
  group.lang = language.value;
  root.querySelectorAll('[data-rtl-text]').forEach((element) => {
    element.textContent = text[element.dataset.rtlText];
  });
});
language.disabled = false;
