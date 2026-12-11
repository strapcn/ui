const root = document.querySelector('#spinner-rtl-example');
const language = root.querySelector('#spinner-rtl-language');
const group = root.querySelector('#spinner-rtl');
const message = root.querySelector('[data-rtl-text="message"]');
const translations = {
  en: { dir: 'ltr', message: 'Preparing the collection preview…' },
  ar: { dir: 'rtl', message: 'جارٍ تجهيز معاينة المجموعة…' },
  he: { dir: 'rtl', message: 'מכין את תצוגת האוסף…' }
};
language.addEventListener('change', () => {
  const text = translations[language.value];
  group.dir = text.dir;
  group.lang = language.value;
  message.textContent = text.message;
});
language.disabled = false;
