const root = document.querySelector('#kbd-rtl-example');
const language = root.querySelector('#kbd-rtl-language');
const group = root.querySelector('#kbd-rtl');
const translations = {
  en: { dir: 'ltr', before: 'Search the documentation with', after: '.', keys: 'Control plus K' },
  ar: { dir: 'rtl', before: 'ابحث في التوثيق باستخدام', after: '.', keys: 'Control مع K' },
  he: { dir: 'rtl', before: 'חפש בתיעוד באמצעות', after: '.', keys: 'Control עם K' }
};
language.addEventListener('change', () => {
  const text = translations[language.value];
  group.dir = text.dir;
  group.lang = language.value;
  root.querySelectorAll('[data-rtl-text]').forEach((element) => {
    element.textContent = text[element.dataset.rtlText];
  });
  root.querySelectorAll('[data-rtl-aria]').forEach((element) => {
    element.setAttribute('aria-label', text[element.dataset.rtlAria]);
  });
});
language.disabled = false;
