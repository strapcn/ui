const root = document.querySelector('#toasts-rtl-example');
const language = root.querySelector('#toasts-rtl-language');
const toastElement = root.querySelector('#rtl-toast');
const translations = {
  en: {
    dir: 'ltr',
    trigger: 'Show message',
    title: 'Saved',
    body: 'Your changes were saved to the workspace.',
    dismiss: 'Dismiss message'
  },
  ar: {
    dir: 'rtl',
    trigger: 'إظهار الرسالة',
    title: 'تم الحفظ',
    body: 'تم حفظ التغييرات في مساحة العمل.',
    dismiss: 'إغلاق الرسالة'
  },
  he: { dir: 'rtl', trigger: 'הצג הודעה', title: 'נשמר', body: 'השינויים נשמרו בסביבת העבודה.', dismiss: 'סגור הודעה' }
};
language.addEventListener('change', () => {
  const text = translations[language.value];
  toastElement.dir = text.dir;
  root.dir = toastElement.dir;
  root.lang = language.value;
  toastElement.lang = language.value;
  root.querySelectorAll('[data-rtl-text]').forEach((element) => {
    element.textContent = text[element.dataset.rtlText];
  });
  root.querySelectorAll('[data-rtl-aria]').forEach((element) => {
    element.setAttribute('aria-label', text[element.dataset.rtlAria]);
  });
});
language.disabled = false;
