const root = document.querySelector('#progress-rtl-example');
const language = root.querySelector('#progress-rtl-language');
const group = root.querySelector('#progress-rtl');
const label = root.querySelector('#progress-rtl-label');
const translations = {
  en: { dir: 'ltr', label: 'Upload progress', value: '56%' },
  ar: { dir: 'rtl', label: 'تقدم الرفع', value: '٥٦%' },
  he: { dir: 'rtl', label: 'התקדמות ההעלאה', value: '56%' }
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
