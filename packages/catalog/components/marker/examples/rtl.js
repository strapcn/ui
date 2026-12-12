const root = document.querySelector('#marker-rtl-example');
const language = root.querySelector('#marker-rtl-language');
const group = root.querySelector('#marker-rtl');
const translations = {
  en: { dir: 'ltr', status: 'Reviewing the latest changes', reviewed: 'Three files reviewed', today: 'Today' },
  ar: { dir: 'rtl', status: 'جارٍ مراجعة آخر التغييرات', reviewed: 'تمت مراجعة ثلاثة ملفات', today: 'اليوم' },
  he: { dir: 'rtl', status: 'בודק את השינויים האחרונים', reviewed: 'שלושה קבצים נבדקו', today: 'היום' }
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
