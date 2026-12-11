const root = document.querySelector('#checkbox-rtl-example');
const language = root.querySelector('#checkbox-rtl-language');
const group = root.querySelector('[data-checkbox-rtl]');
const translations = {
  en: {
    dir: 'ltr',
    unchecked: 'Accept terms and conditions',
    checked: 'Accept terms and conditions',
    description: 'By clicking this checkbox, you agree to the terms.',
    disabled: 'Enable notifications'
  },
  ar: {
    dir: 'rtl',
    unchecked: 'قبول الشروط والأحكام',
    checked: 'قبول الشروط والأحكام',
    description: 'بالنقر على مربع الاختيار هذا، فإنك توافق على الشروط.',
    disabled: 'تفعيل الإشعارات'
  },
  he: {
    dir: 'rtl',
    unchecked: 'קבלת התנאים וההגבלות',
    checked: 'קבלת התנאים וההגבלות',
    description: 'בלחיצה על תיבת הסימון הזו, אתה מסכים לתנאים.',
    disabled: 'הפעלת התראות'
  }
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
