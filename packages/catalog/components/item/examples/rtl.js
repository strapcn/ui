const root = document.querySelector('#item-rtl-example');
const language = root.querySelector('#item-rtl-language');
const item = root.querySelector('#item-rtl');
const translations = {
  en: { dir: 'ltr', title: 'Harbor loop', description: 'A 6 km waterfront route.', action: 'Open' },
  ar: { dir: 'rtl', title: 'مسار الميناء', description: 'مسار ساحلي بطول ٦ كم.', action: 'فتح' },
  he: { dir: 'rtl', title: 'מסלול הנמל', description: 'מסלול חוף באורך 6 ק״מ.', action: 'פתח' }
};
language.addEventListener('change', () => {
  const text = translations[language.value];
  item.dir = text.dir;
  item.lang = language.value;
  root.querySelectorAll('[data-rtl-text]').forEach((element) => {
    element.textContent = text[element.dataset.rtlText];
  });
});
language.disabled = false;
