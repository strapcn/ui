const root = document.querySelector('#field-rtl-example');
const language = root.querySelector('#field-rtl-language');
const group = root.querySelector('[data-field-rtl]');
const translations = {
  en: { dir: 'ltr', label: 'Name', description: 'This name appears on the collection record.' },
  ar: { dir: 'rtl', label: 'الاسم', description: 'سيظهر هذا الاسم في سجل الاستلام.' },
  he: { dir: 'rtl', label: 'שם', description: 'השם הזה יופיע ברישום האיסוף.' }
};
language.addEventListener('change', () => {
  const text = translations[language.value];
  group.dir = text.dir;
  group.lang = language.value;
  group.querySelectorAll('[data-rtl-text]').forEach((element) => {
    element.textContent = text[element.dataset.rtlText];
  });
});
language.disabled = false;
