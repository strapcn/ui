const root = document.querySelector('#label-rtl-example');
const language = root.querySelector('#label-rtl-language');
const group = root.querySelector('#label-rtl');
const translations = {
  en: { dir: 'ltr', label: 'Accept terms and conditions' },
  ar: { dir: 'rtl', label: 'أوافق على الشروط والأحكام' },
  he: { dir: 'rtl', label: 'אני מסכים לתנאים ולהגבלות' }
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
