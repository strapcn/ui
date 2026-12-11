const root = document.querySelector('#empty-rtl-example');
const language = root.querySelector('#empty-rtl-language');
const group = root.querySelector('#empty-rtl');
const translations = {
  en: {
    dir: 'ltr',
    title: 'No projects yet',
    description: 'You have not created a project yet. Start with a new project or import one.',
    primary: 'Create project',
    secondary: 'Import project'
  },
  ar: {
    dir: 'rtl',
    title: 'لا توجد مشاريع بعد',
    description: 'لم تنشئ مشروعًا بعد. ابدأ بمشروع جديد أو استورد نسخة.',
    primary: 'إنشاء مشروع',
    secondary: 'استيراد مشروع'
  },
  he: {
    dir: 'rtl',
    title: 'אין פרויקטים עדיין',
    description: 'עדיין לא יצרת פרויקט. התחל בפרויקט חדש או ייבא אחד.',
    primary: 'צור פרויקט',
    secondary: 'ייבא פרויקט'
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
