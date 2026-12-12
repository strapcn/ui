const root = document.querySelector('#form-control-rtl-example');
const language = root.querySelector('#form-control-rtl-language');
const group = root.querySelector('[data-form-control-rtl]');
const translations = {
  en: { dir: 'ltr', label: 'Email', description: 'We will never share your email with anyone.' },
  ar: { dir: 'rtl', label: 'البريد الإلكتروني', description: 'لن نشارك بريدك الإلكتروني مع أي شخص.' },
  he: { dir: 'rtl', label: 'כתובת אימייל', description: 'לעולם לא נשתף את כתובת האימייל שלך.' }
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
