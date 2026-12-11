const root = document.querySelector('#switch-rtl-example');
const language = root.querySelector('#switch-rtl-language');
const group = root.querySelector('[data-switch-rtl]');
const translations = {
  en: {
    dir: 'ltr',
    unchecked: 'Airplane mode',
    description: 'Turns off all wireless connections.',
    checked: 'Share across devices',
    disabled: 'Enable notifications'
  },
  ar: {
    dir: 'rtl',
    unchecked: 'وضع الطيران',
    description: 'يوقف جميع الاتصالات اللاسلكية.',
    checked: 'مشاركة عبر الأجهزة',
    disabled: 'تفعيل الإشعارات'
  },
  he: {
    dir: 'rtl',
    unchecked: 'מצב טיסה',
    description: 'מכבה את כל החיבורים האלחוטיים.',
    checked: 'שיתוף בין מכשירים',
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
