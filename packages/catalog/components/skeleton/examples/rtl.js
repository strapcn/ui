const root = document.querySelector('#skeleton-rtl-example');
const language = root.querySelector('#skeleton-rtl-language');
const card = root.querySelector('#skeleton-rtl');
const translations = {
  en: { dir: 'ltr', title: 'Loading collection summary', status: 'Loading collection summary…' },
  ar: { dir: 'rtl', title: 'جارٍ تحميل ملخص المجموعة', status: 'جارٍ تحميل ملخص المجموعة…' },
  he: { dir: 'rtl', title: 'טוען סיכום אוסף', status: 'טוען סיכום אוסף…' }
};
language.addEventListener('change', () => {
  const text = translations[language.value];
  card.dir = text.dir;
  card.lang = language.value;
  root.querySelectorAll('[data-rtl-text]').forEach((element) => {
    element.textContent = text[element.dataset.rtlText];
  });
});
language.disabled = false;
