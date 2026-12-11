const root = document.querySelector('#input-group-rtl-example');
const language = root.querySelector('#input-group-rtl-language');
const group = root.querySelector('[data-input-group-rtl]');
const translations = {
  en: { dir: 'ltr', label: 'Email address' },
  ar: { dir: 'rtl', label: 'البريد الإلكتروني' },
  he: { dir: 'rtl', label: 'כתובת אימייל' }
};
language.addEventListener('change', () => {
  const text = translations[language.value];
  group.dir = text.dir;
  group.lang = language.value;
  group.querySelector('[data-rtl-text="label"]').textContent = text.label;
});
language.disabled = false;
