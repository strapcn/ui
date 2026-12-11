const root = document.querySelector('#range-rtl-example');
const language = root.querySelector('#range-rtl-language');
const group = root.querySelector('[data-range-rtl]');
const range = StrapCN.Range.getOrCreateInstance('#range-rtl');
const translations = {
  en: { dir: 'ltr', label: 'Price range', value: '25 - 50' },
  ar: { dir: 'rtl', label: 'نطاق السعر', value: '25 - 50' },
  he: { dir: 'rtl', label: 'טווח מחירים', value: '25 - 50' }
};
language.addEventListener('change', () => {
  const text = translations[language.value];
  group.dir = text.dir;
  group.lang = language.value;
  group.querySelectorAll('[data-rtl-text]').forEach((element) => {
    element.textContent = text[element.dataset.rtlText];
  });
  range.update();
});
language.disabled = false;
