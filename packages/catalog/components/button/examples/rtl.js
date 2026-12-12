const root = document.querySelector('#button-rtl-example');
const language = root.querySelector('#button-rtl-language');
const controls = root.querySelector('[data-rtl-controls]');
const labels = {
  en: { dir: 'ltr', button: 'Button', delete: 'Delete', submit: 'Submit', add: 'Add', loading: 'Loading' },
  ar: { dir: 'rtl', button: 'زر', delete: 'حذف', submit: 'إرسال', add: 'إضافة', loading: 'جاري التحميل' },
  he: { dir: 'rtl', button: 'כפתור', delete: 'מחק', submit: 'שלח', add: 'הוסף', loading: 'טוען' }
};

language.addEventListener('change', () => {
  const text = labels[language.value];
  controls.dir = text.dir;
  controls.lang = language.value;
  controls.querySelectorAll('[data-rtl-label]').forEach((element) => {
    element.textContent = text[element.dataset.rtlLabel];
  });
  controls.querySelector('[data-rtl-add]').setAttribute('aria-label', text.add);
});
language.disabled = false;
